/*
 * Reading and writing ZIP packages (Word, PowerPoint, and OpenDocument files), with the browser's own DecompressionStream
 * and CompressionStream. Writing changes only the entries replaced: every other entry is copied byte for byte, its local
 * header, data, and data descriptor as they were, so that what is not converted stays exactly as it was. Where the
 * browser has no CompressionStream, a replaced entry is stored uncompressed, which every reader accepts.
 * ZIP64 packages are read, and written back without a ZIP64 end record.
 */
(function (root) {
  "use strict";
  const CRC = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(b) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  class ZipError extends Error { constructor(kind, message) { super(message); this.kind = kind; } }
  const u16 = (b, i) => b[i] | b[i + 1] << 8, u32 = (b, i) => (b[i] | b[i + 1] << 8 | b[i + 2] << 16 | b[i + 3] << 24) >>> 0;
  const put16 = (b, i, v) => { b[i] = v & 0xFF; b[i + 1] = v >>> 8 & 0xFF; };
  const put32 = (b, i, v) => { b[i] = v & 0xFF; b[i + 1] = v >>> 8 & 0xFF; b[i + 2] = v >>> 16 & 0xFF; b[i + 3] = v >>> 24 & 0xFF; };
  async function pipe(bytes, transform, most = Infinity) {
    const r = new Blob([bytes]).stream().pipeThrough(transform).getReader(), chunks = [];
    let n = 0;
    for (;;) {
      const { done, value } = await r.read();
      if (done) break;
      if ((n += value.length) > most) { r.cancel().catch(() => {}); throw new ZipError("limit", "too much data"); }
      chunks.push(value);
    }
    const out = new Uint8Array(n);
    let at = 0;
    for (const c of chunks) { out.set(c, at); at += c.length; }
    return out;
  }
  // Some browsers have the streams and not this format.
  const can = Stream => { try { new Stream("deflate-raw"); return true; } catch { return false; } };
  const canInflate = typeof DecompressionStream !== "undefined" && can(DecompressionStream);
  const canDeflate = typeof CompressionStream !== "undefined" && can(CompressionStream);
  // What the entries of one package may hold in all, unpacked: a small file can be made to unpack to anything.
  const MOST = 256 * 1024 * 1024;

  // The entries of a package, in their order: { name, method, flags, crc, csize, usize, local, central, end, data() }.
  const u64 = (b, i) => u32(b, i) + u32(b, i + 4) * 0x100000000;
  // The ZIP64 extra field of a header: the sizes and offset that the header leaves at 0xFFFFFFFF, in this order.
  function zip64(extra, want) {
    for (let i = 0; i + 4 <= extra.length;) {
      const id = u16(extra, i), size = u16(extra, i + 2);
      if (id === 1) {
        const out = {}; let at = i + 4;
        for (const k of want) { if (at + 8 <= i + 4 + size) { out[k] = u64(extra, at); out[k + "At"] = at; at += 8; } }
        return out;
      }
      i += 4 + size;
    }
    return {};
  }
  function read(bytes) {
    let eocd = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) if (u32(bytes, i) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new ZipError("corrupt", "no end of central directory");
    let count = u16(bytes, eocd + 10), size = u32(bytes, eocd + 12), start = u32(bytes, eocd + 16), z64 = null;
    // ZIP64: a locator just before the end record points to an end record of 64 bits.
    if (eocd >= 20 && u32(bytes, eocd - 20) === 0x07064b50) {
      const at = u64(bytes, eocd - 12);
      if (at + 56 <= bytes.length && u32(bytes, at) === 0x06064b50) { z64 = { at, end: eocd - 20 }; count = u64(bytes, at + 32); size = u64(bytes, at + 40); start = u64(bytes, at + 48); }
    }
    if (count === 0xFFFF || start === 0xFFFFFFFF) throw new ZipError("corrupt", "ZIP64 fields with no ZIP64 record");
    if (start + size > bytes.length) throw new ZipError("corrupt", "central directory out of bounds");
    const entries = [];
    let p = start, unpacked = 0;
    for (let k = 0; k < count; k++) {
      if (u32(bytes, p) !== 0x02014b50) throw new ZipError("corrupt", "bad central header");
      const flags = u16(bytes, p + 8), method = u16(bytes, p + 10), crc = u32(bytes, p + 16);
      let csize = u32(bytes, p + 20), usize = u32(bytes, p + 24), local = u32(bytes, p + 42);
      const n = u16(bytes, p + 28), e = u16(bytes, p + 30), c = u16(bytes, p + 32);
      const name = new TextDecoder(flags & 0x800 ? "utf-8" : "latin1").decode(bytes.subarray(p + 46, p + 46 + n));
      const central = bytes.subarray(p, p + 46 + n + e + c);
      // Fields left at 0xFFFFFFFF are in the ZIP64 extra, in the order: size, compressed size, offset.
      const want = [usize === 0xFFFFFFFF && "usize", csize === 0xFFFFFFFF && "csize", local === 0xFFFFFFFF && "local"].filter(Boolean);
      const big = want.length ? zip64(central.subarray(46 + n, 46 + n + e), want) : {};
      if (big.usize !== undefined) usize = big.usize;
      if (big.csize !== undefined) csize = big.csize;
      if (big.local !== undefined) local = big.local;
      p += 46 + n + e + c;
      if (u32(bytes, local) !== 0x04034b50) throw new ZipError("corrupt", "bad local header");
      const localExtra = bytes.subarray(local + 30 + u16(bytes, local + 26), local + 30 + u16(bytes, local + 26) + u16(bytes, local + 28));
      const dataStart = local + 30 + u16(bytes, local + 26) + u16(bytes, local + 28);
      let end = dataStart + csize;
      if (end > bytes.length) throw new ZipError("corrupt", "entry out of bounds");
      // A data descriptor: an optional signature, the CRC, and both sizes, of 32 bits or, for a ZIP64 entry, of 64.
      if (flags & 8) {
        const signed = u32(bytes, end) === 0x08074b50 ? 4 : 0, wide = Object.keys(zip64(localExtra, ["usize", "csize"])).length > 0 || big.csize !== undefined || big.usize !== undefined;
        end += signed + 4 + (wide ? 16 : 8);
      }
      if (end > (z64 ? z64.at : eocd) && end > start) throw new ZipError("corrupt", "entry runs into the directory");
      const entry = { name, method, flags, crc, csize, usize, local, central, end, encrypted: !!(flags & 1), localOffsetAt: big.localAt !== undefined ? 46 + n + big.localAt : 42, wideOffset: big.localAt !== undefined };
      entry.raw = () => bytes.subarray(dataStart, dataStart + csize);
      entry.whole = () => bytes.subarray(local, end);
      entry.data = async () => {
        if (entry.encrypted) throw new ZipError("password", "encrypted entry");
        let out;
        if (usize > MOST - unpacked || csize > MOST - unpacked) throw new ZipError("limit", "too much data in " + name);
        if (method === 0) out = entry.raw();
        else if (method === 8) {
          if (!canInflate) throw new ZipError("browser", "this browser cannot decompress");
          try { out = await pipe(entry.raw(), new DecompressionStream("deflate-raw"), MOST - unpacked); } catch (e) { throw e.kind ? e : new ZipError("corrupt", "bad compressed data in " + name); }
        } else throw new ZipError("corrupt", "unknown compression in " + name);
        unpacked += out.length;
        if (crc32(out) !== crc) throw new ZipError("corrupt", "checksum of " + name);
        return out;
      };
      entries.push(entry);
    }
    return { entries, z64: !!z64, comment: bytes.subarray(eocd + 22, eocd + 22 + u16(bytes, eocd + 20)), get: name => entries.find(x => x.name === name) };
  }

  // The package again, with the entries named in "replaced" (name -> bytes) written anew and every other one copied.
  async function write(zip, replaced) {
    const parts = [], centrals = [];
    let offset = 0;
    for (const e of zip.entries) {
      const data = replaced.get(e.name);
      let local, central;
      if (data === undefined) {
        local = e.whole();
        central = e.central.slice();
      } else {
        const packed = canDeflate ? await pipe(data, new CompressionStream("deflate-raw")) : data, method = canDeflate ? 8 : 0;
        const name = e.central.subarray(46, 46 + u16(e.central, 28)), flags = e.flags & 0x800;
        const head = new Uint8Array(30 + name.length);
        put32(head, 0, 0x04034b50); put16(head, 4, 20); put16(head, 6, flags); put16(head, 8, method);
        head.set(e.central.subarray(12, 16), 10);                                    // time and date as they were
        put32(head, 14, crc32(data)); put32(head, 18, packed.length); put32(head, 22, data.length);
        put16(head, 26, name.length); put16(head, 28, 0); head.set(name, 30);
        local = new Uint8Array(head.length + packed.length); local.set(head); local.set(packed, head.length);
        const c = u16(e.central, 32), comment = e.central.subarray(e.central.length - c);
        central = new Uint8Array(46 + name.length + c);
        central.set(e.central.subarray(0, 46));
        put16(central, 8, flags); put16(central, 10, method); put32(central, 16, crc32(data)); put32(central, 20, packed.length); put32(central, 24, data.length);
        put16(central, 30, 0); central.set(name, 46); central.set(comment, 46 + name.length);
      }
      if (data === undefined && e.wideOffset) { put32(central, e.localOffsetAt, offset); put32(central, e.localOffsetAt + 4, Math.floor(offset / 0x100000000)); }
      else put32(central, 42, offset);
      parts.push(local); centrals.push(central);
      offset += local.length;
    }
    const cdSize = centrals.reduce((n, c) => n + c.length, 0), end = new Uint8Array(22 + zip.comment.length);
    put32(end, 0, 0x06054b50); put16(end, 8, centrals.length); put16(end, 10, centrals.length);
    put32(end, 12, cdSize); put32(end, 16, offset); put16(end, 20, zip.comment.length); end.set(zip.comment, 22);
    const out = new Uint8Array(offset + cdSize + end.length);
    let at = 0;
    for (const b of [...parts, ...centrals, end]) { out.set(b, at); at += b.length; }
    return out;
  }

  // A package made anew, for a new Word document, for a document with its log, and for the tests: [[name, bytes or text, stored?]].
  // Dated so that the same files always give the same bytes, unless a date is given.
  async function make(files, when) {
    const day = when ? Math.max(0, when.getFullYear() - 1980) << 9 | when.getMonth() + 1 << 5 | when.getDate() : 0x5B95;
    const time = when ? when.getHours() << 11 | when.getMinutes() << 5 | when.getSeconds() >> 1 : 0;
    const entries = [];
    let offset = 0;
    const parts = [], centrals = [];
    for (const [name, content, stored] of files) {
      const data = typeof content === "string" ? new TextEncoder().encode(content) : content;
      const packed = stored || !canDeflate ? data : await pipe(data, new CompressionStream("deflate-raw")), method = stored || !canDeflate ? 0 : 8;
      const nb = new TextEncoder().encode(name), crc = crc32(data);
      const head = new Uint8Array(30 + nb.length);
      put32(head, 0, 0x04034b50); put16(head, 4, 20); put16(head, 6, 0x800); put16(head, 8, method); put16(head, 10, time); put16(head, 12, day);
      put32(head, 14, crc); put32(head, 18, packed.length); put32(head, 22, data.length); put16(head, 26, nb.length); head.set(nb, 30);
      const central = new Uint8Array(46 + nb.length);
      put32(central, 0, 0x02014b50); put16(central, 4, 20); put16(central, 6, 20); put16(central, 8, 0x800); put16(central, 10, method); put16(central, 12, time); put16(central, 14, day);
      put32(central, 16, crc); put32(central, 20, packed.length); put32(central, 24, data.length); put16(central, 28, nb.length); put32(central, 42, offset); central.set(nb, 46);
      parts.push(head, packed); centrals.push(central); offset += head.length + packed.length;
      entries.push(name);
    }
    const cdSize = centrals.reduce((n, c) => n + c.length, 0), end = new Uint8Array(22);
    put32(end, 0, 0x06054b50); put16(end, 8, centrals.length); put16(end, 10, centrals.length); put32(end, 12, cdSize); put32(end, 16, offset);
    const out = new Uint8Array(offset + cdSize + 22);
    let at = 0;
    for (const b of [...parts, ...centrals, end]) { out.set(b, at); at += b.length; }
    return out;
  }

  const api = { read, write, make, crc32, ZipError, canInflate, canDeflate };
  root.KhmercodeZip = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
