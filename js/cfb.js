/* Read Microsoft's compound files (MS-CFB), the containers of Word and PowerPoint 97–2003: their streams, and the names
 * of those at the root. Nothing in them is run. A stream can be written anew, longer or shorter, with every other one left
 * where it is.
 */
(function (root) {
  "use strict";
  const END = 0xFFFFFFFE, FREE = 0xFFFFFFFF, MB = 1024 * 1024;
  const u16 = (a, i) => a[i] | (a[i + 1] << 8);
  const u32 = (a, i) => (u16(a, i) | (u16(a, i + 2) << 16)) >>> 0;
  const utf16 = new TextDecoder("utf-16le", { ignoreBOM: true });
  const word = (a, i, n) => utf16.decode(a.subarray(i, i + n));

  // main: the stream a file of the wanted kind has, in lower case; none: what to say where it is missing.
  function compound(bytes, fail, check, main, none) {
    if (bytes.length < 8 || ![208, 207, 17, 224, 161, 177, 26, 225].every((v, i) => bytes[i] === v)) fail("unsupported", "not a compound file");
    check(bytes.length >= 512, "truncated compound file header");
    if (bytes.length > 256 * MB) fail("unsupported", "compound file exceeds 256 MiB");
    const version = u16(bytes, 26), shift = u16(bytes, 30);
    check((version === 3 && shift === 9 || version === 4 && shift === 12) && u16(bytes, 28) === 0xFFFE &&
      u16(bytes, 32) === 6 && u32(bytes, 56) === 4096, "invalid compound file header");
    const size = 1 << shift, sectors = Math.floor(bytes.length / size) - 1;
    const sector = n => {
      check(n < sectors, "sector outside the file");
      return bytes.subarray((n + 1) * size, (n + 2) * size);
    };
    const fatCount = u32(bytes, 44), difCount = u32(bytes, 72);
    check(fatCount > 0 && fatCount <= sectors && difCount <= sectors, "invalid allocation table length");
    const fat = [], reserved = new Set();
    const reserve = n => {
      check(!reserved.has(n), "repeated allocation sector");
      reserved.add(n);
      return sector(n);
    };
    const tables = [], indexes = [];
    const collect = a => {
      for (let i = 0; i < a.length && fat.length < fatCount; i += 4) { tables.push(u32(a, i)); fat.push(reserve(u32(a, i))); }
    };
    collect(bytes.subarray(76, 512));
    let next = u32(bytes, 68);
    for (let i = 0; i < difCount; i++) {
      const a = reserve(next);
      indexes.push(next);
      collect(a.subarray(0, size - 4));
      next = u32(a, size - 4);
    }
    check(fat.length === fatCount, "incomplete allocation table");
    const advance = n => {
      const index = Math.floor(4 * n / size);
      check(index < fat.length, "missing allocation entry");
      return u32(fat[index], 4 * n % size);
    };
    // Check the entire chain before allocating. A cycle or an early end must never yield partial text.
    const walk = (first, length, unit, step, limit) => {
      if (length > limit) fail("unsupported", "compound stream too large");
      const ids = new Set();
      for (let n = first; n !== END; n = step(n)) {
        check(n < sectors * (size / unit) && !ids.has(n) && !(unit === size && reserved.has(n)), "invalid sector chain");
        if (ids.size * unit >= limit) fail("unsupported", "compound stream too large");
        check(length == null || ids.size * unit < length, "oversized sector chain");
        ids.add(n);
      }
      check(length == null || ids.size * unit >= length, "truncated sector chain");
      return ids;
    };
    const chain = (first, length, unit, step, chunk, limit) => {
      if (length === 0) return new Uint8Array();
      const ids = walk(first, length, unit, step, limit);
      const out = new Uint8Array(length ?? ids.size * unit);
      let at = 0;
      for (const n of ids) {
        out.set(chunk(n).subarray(0, out.length - at), at);
        at += unit;
      }
      return out;
    };
    const normal = (start, length, cap = 128 * MB) => chain(start, length, size, advance, sector, cap);
    const dir = normal(u32(bytes, 48), null, 16 * MB);
    check(dir.length >= 128 && dir[66] === 5, "missing root storage");
    const entries = new Map(), todo = [u32(dir, 76)], seen = new Set();
    let embedded = false;
    while (todo.length) {
      const n = todo.pop();
      if (n === FREE) continue;
      const i = n * 128;
      check(i + 128 <= dir.length && !seen.has(n) && n !== 0, "invalid directory tree");
      seen.add(n);
      todo.push(u32(dir, i + 68), u32(dir, i + 72));
      if (dir[i + 66] === 1) { embedded = true; continue; }
      check(dir[i + 66] === 2, "invalid directory entry");
      const len = u16(dir, i + 64);
      check(len >= 2 && len <= 64 && len % 2 === 0, "bad stream name");
      const name = word(dir, i, len - 2).toLowerCase();
      check(!entries.has(name), "duplicate stream");
      entries.set(name, i);
    }
    if (entries.has("encryptedpackage") || entries.has("encryptioninfo")) fail("password", "protected Office document");
    if (!main) throw { names: [...entries.keys()] };
    if (!entries.has(main)) fail("unsupported", none);
    const streamSize = i => u32(dir, i + 120) + (version === 4 ? u32(dir, i + 124) * 4294967296 : 0);
    let miniFat, mini;
    function stream(name) {
      const i = entries.get(name.toLowerCase());
      check(i != null, "missing " + name + " stream");
      const start = u32(dir, i + 116), length = streamSize(i);
      if (length >= 4096 || !length) return normal(start, length);
      if (!miniFat) {
        miniFat = normal(u32(bytes, 60), u32(bytes, 64) * size, 16 * MB);
        mini = normal(u32(dir, 116), streamSize(0), 64 * MB);
      }
      return chain(start, length, 64, n => {
        check(4 * n + 4 <= miniFat.length && 64 * n + 64 <= mini.length, "mini sector outside the stream");
        return u32(miniFat, 4 * n);
      }, n => mini.subarray(n * 64, n * 64 + 64), 4096);
    }
    // The file again, with a stream replaced and "patches" [[stream, place, bytes], ...] written over what was there. Every
    // other stream stays where it is. A longer one goes on at the end of the file, and the allocation tables grow with it;
    // what a shorter one leaves is blanked and freed.
    function replace(name, content, patches) {
      const i = entries.get(name.toLowerCase()), start = u32(dir, i + 116), length = streamSize(i), ids = [...walk(start, length, size, advance, 128 * MB)];
      check(length >= 4096, "short main stream");
      // Under 4,096 bytes a stream would belong among the small ones.
      if (content.length < 4096) { const b = new Uint8Array(4096); b.set(content); content = b; }
      const per = size / 4, first = Math.ceil(bytes.length / size) - 1, need = Math.ceil(content.length / size), more = Math.max(0, need - ids.length);
      let newTables = 0, newIndexes = 0;
      for (;;) {
        const all = tables.length + newTables;
        if (all * per < first + more + newTables + newIndexes) newTables++;
        else if (all > 109 + (indexes.length + newIndexes) * (per - 1)) newIndexes++;
        else break;
      }
      const out = new Uint8Array((first + more + newTables + newIndexes + 1) * size), at = n => (n + 1) * size;
      const put = (p, v) => { out[p] = v; out[p + 1] = v >>> 8; out[p + 2] = v >>> 16; out[p + 3] = v >>> 24; };
      out.set(bytes);
      const tableIds = [...tables], indexIds = [...indexes];
      for (let k = 0; k < newIndexes; k++) {
        const n = first + more + newTables + k, before = indexIds.at(-1);
        out.fill(0xFF, at(n), at(n) + size); put(at(n) + size - 4, END);
        put(before === undefined ? 68 : at(before) + size - 4, n);
        indexIds.push(n);
      }
      for (let k = 0; k < newTables; k++) {
        const n = first + more + k, place = tableIds.length;
        out.fill(0xFF, at(n), at(n) + size);
        put(place < 109 ? 76 + 4 * place : at(indexIds[Math.floor((place - 109) / (per - 1))]) + 4 * ((place - 109) % (per - 1)), n);
        tableIds.push(n);
      }
      put(44, tableIds.length); put(72, indexIds.length);
      const link = (n, v) => put(at(tableIds[Math.floor(n / per)]) + 4 * (n % per), v);
      for (let k = 0; k < more; k++) { link(ids.at(-1), first + k); ids.push(first + k); }
      for (const n of ids) out.fill(0, at(n), at(n) + size);
      for (const n of ids.splice(need)) link(n, FREE);
      link(ids.at(-1), END);
      for (let k = 0; k < newTables; k++) link(first + more + k, 0xFFFFFFFD);
      for (let k = 0; k < newIndexes; k++) link(first + more + newTables + k, 0xFFFFFFFC);
      const write = (ids, unit, place, data, where) => { for (let k = 0; k < data.length; k++) out[where(ids[Math.floor((place + k) / unit)]) + (place + k) % unit] = data[k]; };
      write(ids, size, 0, content, at);
      const dirIds = [...walk(u32(bytes, 48), null, size, advance, 16 * MB)];
      put(at(dirIds[Math.floor(i / size)]) + i % size + 120, content.length);
      for (const [name, place, data] of patches) {
        const e = entries.get(name.toLowerCase()), own = u32(dir, e + 116), long = streamSize(e);
        check(place + data.length <= long, "patch outside the stream");
        if (long >= 4096) { write([...walk(own, long, size, advance, 128 * MB)], size, place, data, at); continue; }
        stream(name);
        const box = [...walk(u32(dir, 116), streamSize(0), size, advance, 64 * MB)], small = [...walk(own, long, 64, n => u32(miniFat, 4 * n), 4096)];
        write(small, 64, place, data, n => at(box[Math.floor(n * 64 / size)]) + n * 64 % size);
      }
      return out;
    }
    return { stream, embedded, replace };
  }
  // The names of the streams at the root, in lower case, for telling the programs of Office apart. None where the file is damaged.
  function names(bytes) {
    const found = [];
    try { compound(bytes, () => { throw 0; }, ok => { if (!ok) throw 0; }, "", ""); } catch (e) { if (e?.names) found.push(...e.names); }
    return found;
  }

  const api = { compound, names, u16, u32, word };
  root.KhmercodeCFB = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
