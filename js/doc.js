/* Read the main story of a Word 97–2003 binary document. No native Office, OLE objects, macros, or links are run.
 * MS-CFB supplies the streams. MS-DOC §2.4.1 maps character positions through the CLX piece table to byte
 * offsets in WordDocument. The formatting indexes use those physical offsets, even after an incremental save.
 */
(function (root) {
  "use strict";
  const END = 0xFFFFFFFE, FREE = 0xFFFFFFFF, MB = 1024 * 1024;
  const u16 = (a, i) => a[i] | (a[i + 1] << 8);
  const u32 = (a, i) => (u16(a, i) | (u16(a, i + 2) << 16)) >>> 0;
  const utf16 = new TextDecoder("utf-16le", { ignoreBOM: true });
  const word = (a, i, n) => utf16.decode(a.subarray(i, i + n));
  // FcCompressed lists exceptions to the one-byte Unicode mapping. The gaps remain C1 characters.
  const c1 = "\x80\x81‚ƒ„…†‡ˆ‰Š‹Œ\x8d\x8e\x8f\x90‘’“”•–—˜™š›œ\x9d\x9eŸ";
  const byteChar = b => b >= 128 && b < 160 ? c1[b - 128] : String.fromCharCode(b);

  function compound(bytes, fail, check) {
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
    const collect = a => {
      for (let i = 0; i < a.length && fat.length < fatCount; i += 4) fat.push(reserve(u32(a, i)));
    };
    collect(bytes.subarray(76, 512));
    let next = u32(bytes, 68);
    for (let i = 0; i < difCount; i++) {
      const a = reserve(next);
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
    const chain = (first, length, unit, step, chunk, limit) => {
      if (length === 0) return new Uint8Array();
      if (length > limit) fail("unsupported", "compound stream too large");
      const ids = new Set();
      for (let n = first; n !== END; n = step(n)) {
        check(n < sectors * (size / unit) && !ids.has(n) && !(unit === size && reserved.has(n)), "invalid sector chain");
        if (ids.size * unit >= limit) fail("unsupported", "compound stream too large");
        check(length == null || ids.size * unit < length, "oversized sector chain");
        ids.add(n);
      }
      check(length == null || ids.size * unit >= length, "truncated sector chain");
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
    if (!entries.has("worddocument")) fail("unsupported", "compound file contains no Word document");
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
    return { stream, embedded };
  }

  function read(bytes, name, DocError) {
    const fail = (kind, message) => { throw new DocError(kind, message, { format: "doc" }); };
    const check = (ok, message) => { if (!ok) fail("corrupt", message); };
    const warnings = new Set();
    const file = compound(bytes, fail, check), data = file.stream("WordDocument");
    check(data.length >= 32, "truncated Word header");
    if (u16(data, 0) !== 0xA5EC || u16(data, 2) < 0xC1) fail("unsupported", "requires a Word 97 or later document");
    const flags = u16(data, 10);
    if (flags & 0x8100) fail("password", "protected Word document");
    const table = file.stream(flags & 0x200 ? "1Table" : "0Table");
    check(data.length >= 154 && u16(data, 32) === 14 && u16(data, 62) === 22, "invalid Word header");
    const count = u16(data, 152), chars = u32(data, 76);
    check(count >= 34 && 154 + count * 8 <= data.length, "incomplete Word offsets");
    if (!chars) fail("nottext", "empty Word main story");
    if (chars > 12000000) fail("unsupported", "Word main story exceeds 12 million characters");
    if (file.embedded) warnings.add("Embedded objects and macros are omitted.");
    if ([80, 84, 92, 96, 100, 104].some(i => u32(data, i))) warnings.add("Only the main text is imported. Notes, comments, headers, footers and text boxes are omitted.");
    const part = n => {
      const i = 154 + 8 * n, start = u32(data, i), len = u32(data, i + 4);
      if (!len) return new Uint8Array();
      check(start + len <= table.length, "Word table outside the stream");
      return table.subarray(start, start + len);
    };

    // FFN contains a UTF-16 font name followed by an optional alternate name.
    const names = [], fonts = part(15);
    if (fonts.length) {
      check(fonts.length >= 4 && u16(fonts, 2) === 0, "invalid font table");
      let at = 4;
      for (let i = 0; i < u16(fonts, 0); i++) {
        const len = fonts[at] + 1;
        check(len >= 42 && at + len <= fonts.length, "truncated font record");
        names.push(word(fonts, at + 40, len - 40).split("\0")[0]);
        at += len;
      }
    }

    // Interpret only the character properties needed for text extraction. Other operands are skipped by spra size.
    const slots = { 0x4A4F: "ascii", 0x4A50: "east", 0x4A51: "other", 0x4A5E: "complex", 0x4A30: "style" };
    const sizes = [1, 1, 2, 4, 2, 2, 0, 3];
    function properties(a, start, end) {
      let out = {};
      for (let i = start; i < end;) {
        check(i + 2 <= end, "short Word character property");
        const op = u16(a, i); i += 2;
        const len = sizes[op >>> 13] || a[i++];
        check(i + len <= end, "truncated Word character property");
        if (slots[op]) out[slots[op]] = u16(a, i);
        else if (op === 0x6A09) out.symbol = { font: u16(a, i), code: u16(a, i + 2) };
        else if ((op === 0x083C || op === 0x0800) && a[i] !== 0x80) out[op === 0x083C ? "hidden" : "deleted"] = !!(a[i] & 1);
        else if (op === 0x2A33) out = {};
        i += len;
      }
      return out;
    }

    const sheet = part(1), styles = [], defaults = { ascii: 0 };
    if (sheet.length) {
      const header = u16(sheet, 0), n = u16(sheet, 2), base = u16(sheet, 4);
      check(header >= 18 && header + 2 <= sheet.length && base >= 10 && n <= 4095, "invalid Word style table");
      defaults.ascii = u16(sheet, 14); defaults.east = u16(sheet, 16); defaults.other = u16(sheet, 18);
      if (header >= 20) defaults.complex = u16(sheet, 20);
      let at = 2 + header;
      for (let j = 0; j < n; j++) {
        check(at + 2 <= sheet.length, "incomplete style table");
        const size = u16(sheet, at); at += 2;
        if (!size) continue;
        const end = at + size;
        check(size >= base + 2 && end <= sheet.length, "truncated Word style");
        const type = u16(sheet, at + 2), kind = type & 15, groups = sheet[at + 4] & 15;
        if (kind === 1 || kind === 2) {
          const style = styles[j] = { parent: type >>> 4, props: {} };
          let p = at + base;
          p += 4 + u16(sheet, p) * 2;   // Xstz style name, including its zero terminator
          for (let g = 0; g < groups; g++) {
            check(p + 2 <= end, "incomplete style properties");
            const len = u16(sheet, p); p += 2;
            check(p + len <= end, "truncated style properties");
            if (g === (kind === 1 ? 1 : 0)) { style.props = properties(sheet, p, p + len); break; }
            p += len + (len & 1);
          }
        }
        at = end;
      }
    }
    const inherited = id => {
      const child = styles[id];
      if (!child) return null;
      if (child.resolved) return child.resolved;
      const chain = [];
      for (let s = child; s; s = styles[s.parent]) {
        check(chain.length < 128, "cyclic Word styles");
        chain.push(s.props);
      }
      return child.resolved = Object.assign({}, ...chain.reverse());
    };

    // Both PlcBte tables index 512-byte formatting pages by file offset. CHPX uses one-byte word offsets,
    // PAPX uses 13-byte BxPap entries. The last byte of a page is its run count.
    function formatting(index, paragraph) {
      const bte = part(index), runs = (bte.length - 4) / 8, stride = paragraph ? 13 : 1;
      if (!bte.length) {
        warnings.add("Some font or paragraph formatting was unavailable.");
        return () => ({ end: Infinity });
      }
      check(Number.isInteger(runs) && runs >= 0 && runs <= 262144, "bad formatting index");
      const lookup = (a, base, count, fc) => {
        let first = 0, last = count;
        while (first < last) {
          const k = (first + last) >>> 1;
          if (u32(a, base + k * 4 + 4) <= fc) first = k + 1;
          else last = k;
        }
        return first;
      };
      let previous;
      return fc => {
        if (previous && previous.start <= fc && fc < previous.end) return previous;
        const j = lookup(bte, 0, runs, fc);
        if (j === runs || fc < u32(bte, j * 4)) return { end: j === runs ? Infinity : u32(bte, j * 4) };
        const page = (u32(bte, (runs + 1 + j) * 4) & 0x3FFFFF) * 512;
        check(page + 512 <= data.length, "formatting page outside WordDocument");
        const n = data[page + 511], offsets = page + 4 * (n + 1);
        check(n > 0 && offsets + n * stride <= page + 511, "invalid Word formatting page");
        const r = lookup(data, page, n, fc);
        check(r < n && u32(data, page + 4 * r) <= fc, "missing formatting run");
        const start = u32(data, page + 4 * r), end = u32(data, page + 4 * r + 4);
        const at = page + 2 * data[offsets + r * stride];
        const record = { start, end };
        if (at !== page) {
          check(at >= offsets + n * stride && at < page + 511, "bad property offset");
          if (paragraph) {
            const pos = at + (data[at] ? 1 : 2);
            check(pos + 2 <= page + 511, "truncated paragraph properties");
            record.style = u16(data, pos);
          } else {
            const limit = at + 1 + data[at];
            check(limit <= page + 511, "truncated character properties");
            record.props = properties(data, at + 1, limit);
          }
        }
        return previous = record;
      };
    }
    const chp = formatting(12, false), pap = formatting(13, true);

    const clx = part(33), modifiers = [];
    let offset = 0;
    while (clx[offset] === 1) {
      const len = u16(clx, offset + 1); offset += 3;
      check(offset + len <= clx.length && modifiers.length < 32768, "bad piece properties");
      modifiers.push(properties(clx, offset, offset + len));
      offset += len;
    }
    check(clx[offset] === 2 && offset + 5 <= clx.length, "missing Word piece table");
    const length = u32(clx, offset + 1), n = (length - 4) / 12, cp = offset + 5;
    check(cp + length <= clx.length && Number.isInteger(n) && n > 0 && n <= 500000 && u32(clx, cp) === 0 &&
      u32(clx, cp + n * 4) >= chars, "invalid Word piece table");

    const pieces = [], fields = [];
    let para = 0, hard = true, instructions = 0, pending = null, runs = 0;
    const emit = (text, font, fixed = false) => {
      if (!hard && !fixed && pending && pending.font === font) { pending.text += text; return; }
      if (pieces.length >= 250000) fail("unsupported", "too many Word text runs");
      pending = { text, font, para, soft: !hard && !fixed };
      if (fixed) pending.fixed = true;
      pieces.push(pending);
      hard = fixed;
    };
    const character = (code, fmt) => {
      if (code === 0x13 || code === 0x14 || code === 0x15) {
        // Keep the displayed result of a field. Never expose or evaluate instructions or link targets.
        if (code === 0x13) {
          check(fields.length < 128, "too many nested fields");
          fields.push(true); instructions++;
        } else if (code === 0x14 && fields.at(-1)) { fields[fields.length - 1] = false; instructions--; }
        else if (code === 0x15 && fields.pop()) instructions--;
        warnings.add("Field instructions are omitted. Only stored results are imported.");
        hard = true; return;
      }
      if (instructions) return;
      if (fmt.hidden || fmt.deleted) { hard = true; warnings.add("Hidden text and tracked deletions are omitted."); return; }
      if (code < 32) {
        hard = true;
        if (code === 9) { emit("\t", "", true); return; }
        if ([7, 10, 11, 12, 13, 14].includes(code)) { para++; return; }
        if (code === 30 || code === 31) { emit(code === 30 ? "\u2011" : "\u00AD", "", true); return; }
        warnings.add("Non-text markers, pictures and reference marks are omitted.");
        return;
      }
      const symbol = fmt.symbol && code === 0x28;
      if (symbol) code = fmt.symbol.code;
      let index = fmt.ascii;
      if (symbol) index = fmt.symbol.font;
      else if (code >= 0x80 && !(code >= 0xF020 && code <= 0xF0FF)) {
        if (code >= 0x2E80 && code <= 0xD7FF || code >= 0xF900 && code <= 0xFAFF) index = fmt.east ?? index;
        else if (code >= 0x590 && code < 0x1100 || code >= 0x1780 && code <= 0x17FF) index = fmt.complex ?? index;
        else index = fmt.other ?? index;
      }
      const font = names[index] ?? "";
      if (!font) warnings.add("Some characters have no resolved font.");
      emit(String.fromCharCode(code), font);
    };
    for (let i = 0; i < n; i++) {
      const first = u32(clx, cp + 4 * i), last = u32(clx, cp + 4 * i + 4);
      if (first >= chars) break;
      check(last >= first, "unordered Word pieces");
      if (last === first) continue;
      const pcd = cp + 4 * (n + 1) + i * 8;
      const raw = u32(clx, pcd + 2), step = raw & 0x40000000 ? 1 : 2;
      let fc = (raw & 0x3FFFFFFF) / (step === 1 ? 2 : 1);
      const limit = fc + (Math.min(chars, last) - first) * step;
      check(Number.isInteger(fc) && fc >= 154 + count * 8 && limit <= data.length, "text outside WordDocument");
      const prm = u16(clx, pcd + 6);
      const mod = prm & 1 ? modifiers[prm >>> 1] : null;
      if (prm && !mod) warnings.add("Some piece formatting was unavailable.");
      while (fc < limit) {
        if (++runs > 750000) fail("unsupported", "too many Word formatting runs");
        const ch = chp(fc), paragraph = pap(fc), end = Math.min(limit, ch.end, paragraph.end);
        check(end > fc && (end - fc) % step === 0, "misaligned Word formatting");
        const style = mod?.style ?? ch.props?.style;
        const fmt = Object.assign({}, defaults, inherited(paragraph.style ?? 0), inherited(style), ch.props, mod);
        for (; fc < end; fc += step) {
          const code = step === 1 ? byteChar(data[fc]).charCodeAt(0) : u16(data, fc);
          character(code, fmt);
        }
      }
    }
    if (!pieces.some(p => p.text.trim())) fail("nottext", "no visible Word text");
    warnings.add("Main text only. Page layout and formatting are omitted. Check font choices before converting.");
    return { pieces, warnings: [...warnings], encoding: "Word 97–2003" };
  }

  const api = { read };
  root.KhmercodeDOC = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
