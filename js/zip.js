/*
 * Reading and writing ZIP packages (Word and OpenDocument files), with the browser's own DecompressionStream and
 * CompressionStream. Writing changes only the entries replaced: every other entry is copied byte for byte, its local
 * header, data, and data descriptor as they were, so that what is not converted stays exactly as it was. Where the
 * browser has no CompressionStream, a replaced entry is stored uncompressed, which every reader accepts.
 * ZIP64 packages (over 4 GB, or with 65,535 entries or more) are not read.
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
  async function pipe(bytes, transform) {
    return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(transform)).arrayBuffer());
  }
  const canInflate = typeof DecompressionStream !== "undefined";
  const canDeflate = typeof CompressionStream !== "undefined";

  // The entries of a package, in their order: { name, method, flags, crc, csize, usize, local, central, end, data() }.
  function read(bytes) {
    let eocd = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) if (u32(bytes, i) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new ZipError("corrupt", "no end of central directory");
    const count = u16(bytes, eocd + 10), size = u32(bytes, eocd + 12), start = u32(bytes, eocd + 16);
    if (count === 0xFFFF || start === 0xFFFFFFFF) throw new ZipError("corrupt", "ZIP64 is not read");
    if (start + size > eocd) throw new ZipError("corrupt", "central directory out of bounds");
    const entries = [];
    let p = start;
    for (let k = 0; k < count; k++) {
      if (u32(bytes, p) !== 0x02014b50) throw new ZipError("corrupt", "bad central header");
      const flags = u16(bytes, p + 8), method = u16(bytes, p + 10), crc = u32(bytes, p + 16), csize = u32(bytes, p + 20), usize = u32(bytes, p + 24);
      const n = u16(bytes, p + 28), e = u16(bytes, p + 30), c = u16(bytes, p + 32), local = u32(bytes, p + 42);
      const name = new TextDecoder(flags & 0x800 ? "utf-8" : "latin1").decode(bytes.subarray(p + 46, p + 46 + n));
      const central = bytes.subarray(p, p + 46 + n + e + c);
      p += 46 + n + e + c;
      if (u32(bytes, local) !== 0x04034b50) throw new ZipError("corrupt", "bad local header");
      const dataStart = local + 30 + u16(bytes, local + 26) + u16(bytes, local + 28);
      let end = dataStart + csize;
      if (end > bytes.length) throw new ZipError("corrupt", "entry out of bounds");
      if (flags & 8) end += u32(bytes, end) === 0x08074b50 ? 16 : 12;
      const entry = { name, method, flags, crc, csize, usize, local, central, end, encrypted: !!(flags & 1) };
      entry.raw = () => bytes.subarray(dataStart, dataStart + csize);
      entry.whole = () => bytes.subarray(local, end);
      entry.data = async () => {
        if (entry.encrypted) throw new ZipError("password", "encrypted entry");
        let out;
        if (method === 0) out = entry.raw();
        else if (method === 8) {
          if (!canInflate) throw new ZipError("browser", "this browser cannot decompress");
          try { out = await pipe(entry.raw(), new DecompressionStream("deflate-raw")); } catch { throw new ZipError("corrupt", "bad compressed data in " + name); }
        } else throw new ZipError("corrupt", "unknown compression in " + name);
        if (crc32(out) !== crc) throw new ZipError("corrupt", "checksum of " + name);
        return out;
      };
      entries.push(entry);
    }
    return { entries, comment: bytes.subarray(eocd + 22, eocd + 22 + u16(bytes, eocd + 20)), get: name => entries.find(x => x.name === name) };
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
      put32(central, 42, offset);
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

  // A package made anew, for the tests: [[name, bytes or text, stored?]].
  async function make(files) {
    const entries = [];
    let offset = 0;
    const parts = [], centrals = [];
    for (const [name, content, stored] of files) {
      const data = typeof content === "string" ? new TextEncoder().encode(content) : content;
      const packed = stored || !canDeflate ? data : await pipe(data, new CompressionStream("deflate-raw")), method = stored || !canDeflate ? 0 : 8;
      const nb = new TextEncoder().encode(name), crc = crc32(data);
      const head = new Uint8Array(30 + nb.length);
      put32(head, 0, 0x04034b50); put16(head, 4, 20); put16(head, 6, 0x800); put16(head, 8, method); put16(head, 12, 0x5B95);
      put32(head, 14, crc); put32(head, 18, packed.length); put32(head, 22, data.length); put16(head, 26, nb.length); head.set(nb, 30);
      const central = new Uint8Array(46 + nb.length);
      put32(central, 0, 0x02014b50); put16(central, 4, 20); put16(central, 6, 20); put16(central, 8, 0x800); put16(central, 10, method); put16(central, 14, 0x5B95);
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
