/* A corrected copy of a PDF: every page as it was drawn, with Khmer Unicode under it to search, copy, and read aloud.
 *
 * The file is kept byte for byte and only added to (an incremental update). On each page to correct, the text moves,
 * instruction for instruction and with its own fonts, into glyphs of a Type 3 font: a viewer paints what is in such a
 * glyph, at any size, but does not take it for text. So the legacy characters are painted as before, and are no longer
 * found or selected. Lines, pictures, and backgrounds stay where they are, in the same order. An invisible layer spells
 * the whole text of the page in reading order, each word over its place.
 *
 * Forms tried before, and why they were given up (2026-12-23). The legacy characters kept as text that reads as spaces: a
 * selection could start in one text and end in the other, and take in everything between them. The page in a tiling
 * pattern: PDF.js 5 caps a tile at 3,000 pixels, and shows the wrong part of the page when zoomed in. The whole page in one
 * glyph: PDFium smooths rules there that it otherwise snaps to whole pixels. It serves where a page cannot be taken apart.
 *
 * What cannot be done safely is refused (WriteError) and never half done: an encrypted or damaged file. The page also
 * reads the copy back and compares it before saving it (documents.js). */
(function (root) {
  "use strict";
  class WriteError extends Error { constructor(kind, detail) { super(detail || kind); this.kind = kind; } }
  const damaged = why => { throw new WriteError("damaged", why); };

  // ---- Reading objects ----
  // Values: Map for a dictionary (keys without the slash), Array, { ref, gen }, and { raw } for the rest, as written.
  const SPACE = new Uint8Array(256), DELIM = new Uint8Array(256);
  for (const c of [0, 9, 10, 12, 13, 32]) SPACE[c] = 1;
  for (const c of "()<>[]{}/%") DELIM[c.charCodeAt(0)] = 1;
  const latin = (b, s, e) => { let o = ""; for (let i = s; i < e; i += 8192) o += String.fromCharCode.apply(null, b.subarray(i, Math.min(e, i + 8192))); return o; };
  const bytesOf = s => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
  // A name can spell any of its characters as #xx.
  const plain = s => s.includes("#") ? s.replace(/#([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))) : s;
  const named = s => "/" + s.replace(/[^\x21-\x7e]|[#()<>[\]{}/%]/g, c => "#" + c.charCodeAt(0).toString(16).padStart(2, "0"));
  class Lexer {
    constructor(b, at) { this.b = b; this.at = at; }
    space() {
      const { b } = this;
      for (;;) {
        while (SPACE[b[this.at]] && this.at < b.length) this.at++;
        if (b[this.at] !== 0x25) return;
        while (this.at < b.length && b[this.at] !== 10 && b[this.at] !== 13) this.at++;
      }
    }
    word() { this.space(); const s = this.at; while (this.at < this.b.length && !SPACE[this.b[this.at]] && !DELIM[this.b[this.at]]) this.at++; return latin(this.b, s, this.at); }
    value(depth = 0) {
      const { b } = this;
      if (depth > 200) damaged("nesting");
      this.space();
      const s = this.at, c = b[s];
      if (s >= b.length) damaged("end of file");
      if (c === 0x2F) { this.at++; while (this.at < b.length && !SPACE[b[this.at]] && !DELIM[b[this.at]]) this.at++; return { raw: latin(b, s, this.at) }; }
      if (c === 0x28) {
        let open = 0;
        do { const x = b[this.at++]; if (x === 0x5C) this.at++; else if (x === 0x28) open++; else if (x === 0x29) open--; if (this.at > b.length) damaged("string"); } while (open);
        return { raw: latin(b, s, this.at) };
      }
      if (c === 0x5B) {
        const out = [];
        for (this.at++;;) { this.space(); if (b[this.at] === 0x5D) { this.at++; return out; } out.push(this.value(depth + 1)); }
      }
      if (c === 0x3C && b[s + 1] === 0x3C) {
        const out = new Map();
        for (this.at += 2;;) {
          this.space();
          if (b[this.at] === 0x3E && b[this.at + 1] === 0x3E) { this.at += 2; return out; }
          const k = this.value(depth + 1);
          if (!k.raw || k.raw[0] !== "/") damaged("dictionary key");
          out.set(plain(k.raw.slice(1)), this.value(depth + 1));
        }
      }
      if (c === 0x3C) { while (this.at < b.length && b[this.at] !== 0x3E) this.at++; return { raw: latin(b, s, ++this.at) }; }
      const word = this.word();
      if (!word) damaged("token");
      if (/^\d+$/.test(word)) {
        const back = this.at, gen = this.word();
        if (/^\d+$/.test(gen) && this.word() === "R") return { ref: +word, gen: +gen };
        this.at = back;
      }
      return { raw: word };
    }
  }
  const number = v => v && v.raw !== undefined && /^[+-]?\d+$/.test(v.raw) ? +v.raw : damaged("number");
  const isName = (v, name) => typeof v?.raw === "string" && plain(v.raw) === "/" + name;
  function print(v) {
    if (v instanceof Map) return "<<" + [...v].map(([k, x]) => named(k) + " " + print(x)).join(" ") + ">>";
    if (Array.isArray(v)) return "[" + v.map(print).join(" ") + "]";
    return v.ref !== undefined ? `${v.ref} ${v.gen} R` : v.raw;
  }

  async function pump(stream, data) {
    const w = stream.writable.getWriter(), r = stream.readable.getReader(), chunks = [];
    w.write(data).catch(() => {}); w.close().catch(() => {});
    let n = 0;
    try { for (;;) { const { done, value } = await r.read(); if (done) break; chunks.push(value); if ((n += value.length) > 256 * 1024 * 1024) throw new WriteError("limit"); } }
    catch (e) { throw e instanceof WriteError ? e : new WriteError("damaged", "stream"); }
    const out = new Uint8Array(n); let at = 0;
    for (const c of chunks) { out.set(c, at); at += c.length; }
    return out;
  }
  // Stray bytes after the end of a stream are common, and a browser may then drop what it had read. Such a stream is read
  // here, up to its end, and has to agree with its checksum.
  async function inflate(data) {
    try { return await pump(new DecompressionStream("deflate"), data); }
    catch (e) { if (e.kind === "limit") throw e; return unzip(data); }
  }
  function unzip(d) {
    const bad = () => damaged("compressed data"), LIMIT = 256 * 1024 * 1024;
    if (d.length < 2 || (d[0] & 15) !== 8 || (d[0] << 8 | d[1]) % 31 || d[1] & 32) bad();
    let at = 2, hold = 0, held = 0, out = new Uint8Array(Math.max(1024, d.length * 4)), n = 0;
    const need = k => { if (n + k > LIMIT) throw new WriteError("limit"); if (n + k > out.length) { const b = new Uint8Array(Math.min(LIMIT, Math.max(out.length * 2, n + k))); b.set(out); out = b; } };
    const bits = k => { while (held < k) { if (at >= d.length) bad(); hold |= d[at++] << held; held += 8; } const v = hold & (1 << k) - 1; hold >>>= k; held -= k; return v; };
    const tree = lens => { const count = new Uint16Array(16), first = new Uint16Array(16), sym = []; for (const l of lens) count[l]++; count[0] = 0; for (let l = 1; l < 16; l++) first[l] = first[l - 1] + count[l - 1]; const next = first.slice(); lens.forEach((l, i) => { if (l) sym[next[l]++] = i; }); return { count, sym }; };
    const read = t => { let code = 0, first = 0, index = 0; for (let l = 1; l < 16; l++) { code |= bits(1); const c = t.count[l]; if (code - c < first) return t.sym[index + code - first]; index += c; first = first + c << 1; code <<= 1; } return bad(); };
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    for (let last = 0; !last;) {
      last = bits(1);
      const kind = bits(2);
      if (kind === 0) { hold = held = 0; if (at + 4 > d.length) bad(); const k = d[at] | d[at + 1] << 8; at += 4; if (at + k > d.length) bad(); need(k); out.set(d.subarray(at, at + k), n); n += k; at += k; continue; }
      if (kind === 3) bad();
      let lit, dist;
      if (kind === 1) { lit = tree(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); dist = tree(Array(30).fill(5)); }
      else {
        const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, cl = Array(19).fill(0), lens = [];
        for (let i = 0; i < nc; i++) cl[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3);
        const ct = tree(cl);
        while (lens.length < nl + nd) { const c = read(ct); if (c < 16) lens.push(c); else { const v = c === 16 ? lens.at(-1) ?? bad() : 0; for (let k = c === 16 ? 3 + bits(2) : c === 17 ? 3 + bits(3) : 11 + bits(7); k; k--) lens.push(v); } }
        lit = tree(lens.slice(0, nl)); dist = tree(lens.slice(nl, nl + nd));
      }
      for (;;) {
        const c = read(lit);
        if (c < 256) { if (n === out.length) need(1); out[n++] = c; continue; }
        if (c === 256) break;
        const k = LB[c - 257] + bits(LX[c - 257] ?? bad()), e = read(dist), back = DB[e] + bits(DX[e] ?? bad());
        if (back > n) bad();
        need(k);
        for (let i = 0; i < k; i++, n++) out[n] = out[n - back];
      }
    }
    // Whole bytes still held belong to the checksum.
    at -= held >> 3;
    let a = 1, b = 0;
    for (let i = 0; i < n;) { for (const end = Math.min(n, i + 3800); i < end; i++) { a += out[i]; b += a; } a %= 65521; b %= 65521; }
    if (at + 4 > d.length || d[at] !== b >> 8 || d[at + 1] !== (b & 255) || d[at + 2] !== a >> 8 || d[at + 3] !== (a & 255)) bad();
    return out.slice(0, n);
  }
  const WHITE = c => c === 0 || c === 9 || c === 10 || c === 12 || c === 13 || c === 32;
  function hexData(d) { const o = []; let h = -1; for (const c of d) { if (c === 0x3E) break; if (WHITE(c)) continue; const v = parseInt(String.fromCharCode(c), 16); if (Number.isNaN(v)) damaged("hex data"); if (h < 0) h = v; else { o.push(h * 16 + v); h = -1; } } if (h >= 0) o.push(h * 16); return new Uint8Array(o); }
  // Bytes added one at a time, held to the same limit as everything unpacked here.
  function sink(guess) {
    const LIMIT = 256 * 1024 * 1024;
    let b = new Uint8Array(Math.max(1024, guess)), n = 0;
    return { push(x) { if (n === b.length) { if (n >= LIMIT) throw new WriteError("limit"); const c = new Uint8Array(Math.min(LIMIT, n * 2)); c.set(b); b = c; } b[n++] = x; }, done: () => b.slice(0, n) };
  }
  function base85(d) {
    const o = sink(d.length); let g = [];
    const flush = n => { let v = 0; for (let i = 0; i < 5; i++) v = v * 85 + (i < g.length ? g[i] : 84); if (v > 0xFFFFFFFF) damaged("base 85"); for (let i = 0; i < n; i++) o.push(Math.floor(v / 256 ** (3 - i)) & 255); g = []; };
    for (const c of d) { if (c === 0x7E) break; if (WHITE(c)) continue; if (c === 0x7A && !g.length) { for (let i = 0; i < 4; i++) o.push(0); continue; } if (c < 33 || c > 117) damaged("base 85"); g.push(c - 33); if (g.length === 5) flush(4); }
    if (g.length === 1) damaged("base 85");
    if (g.length) flush(g.length - 1);
    return o.done();
  }
  function runs(d) { const o = sink(d.length * 2); for (let i = 0; i < d.length;) { const n = d[i++]; if (n === 128) break; if (n < 128) { for (let k = 0; k <= n && i < d.length; k++) o.push(d[i++]); } else { for (let k = 0; k < 257 - n; k++) o.push(d[i]); i++; } } return o.done(); }
  function lzw(d, early) {
    const o = sink(d.length * 4); let bits = 0, n = 0, size = 9, dict = [], last = null, i = 0;
    const reset = () => { dict = Array.from({ length: 258 }, (_, k) => k < 256 ? [k] : []); size = 9; last = null; };
    reset();
    for (;;) {
      while (n < size) { if (i >= d.length) return o.done(); bits = (bits << 8 | d[i++]) & 0xFFFFFF; n += 8; }
      const code = bits >> n - size & (1 << size) - 1; n -= size;
      if (code === 257) return o.done();
      if (code === 256) { reset(); continue; }
      const word = dict[code] || (code === dict.length && last ? [...last, last[0]] : damaged("LZW"));
      for (const x of word) o.push(x);
      if (last && dict.length < 4096) dict.push([...last, word[0]]);
      last = word;
      const next = dict.length + early; size = next >= 2048 ? 12 : next >= 1024 ? 11 : next >= 512 ? 10 : 9;
    }
  }
  const deflate = data => pump(new CompressionStream("deflate"), data);

  class File {
    constructor(bytes) { this.b = bytes; this.table = new Map(); this.cache = new Map(); this.packs = new Map(); }
    async open() {
      const { b } = this, tail = latin(b, Math.max(0, b.length - 2048), b.length), m = [...tail.matchAll(/startxref\s+(\d+)/g)].at(-1);
      if (!m) damaged("no cross-reference");
      this.last = +m[1];
      const seen = new Set();
      for (let next = [this.last]; next.length;) {
        const at = next.shift();
        if (seen.has(at)) continue;
        seen.add(at);
        const t = await this.section(at);
        if (!this.trailer) { this.trailer = t.dict; this.stream = t.stream; }
        if (t.dict.has("Encrypt")) throw new WriteError("encrypted");
        if (t.dict.has("XRefStm")) next.push(number(t.dict.get("XRefStm")));
        if (t.dict.has("Prev")) next.push(number(t.dict.get("Prev")));
      }
      this.size = Math.max(number(this.trailer.get("Size")), 1);
      for (const k of this.table.keys()) if (k >= this.size) this.size = k + 1;
      return this;
    }
    async section(at) {
      const lex = new Lexer(this.b, at);
      const back = lex.at, first = lex.word();
      if (first !== "xref") {
        lex.at = back;
        const o = this.objectAt(at);
        if (!(o.value instanceof Map) || !isName(o.value.get("Type"), "XRef") || o.stream === undefined) damaged("cross-reference stream");
        const data = await this.decode(o), w = o.value.get("W").map(number), size = number(o.value.get("Size"));
        const index = o.value.has("Index") ? o.value.get("Index").map(number) : [0, size], step = w[0] + w[1] + w[2];
        if (w.length !== 3 || step < 1 || step > 24) damaged("cross-reference widths");
        const read = (p, n) => { let v = 0; for (let i = 0; i < n; i++) v = v * 256 + data[p + i]; return v; };
        let p = 0;
        for (let i = 0; i + 1 < index.length; i += 2) for (let k = 0; k < index[i + 1] && p + step <= data.length; k++, p += step) {
          const type = w[0] ? read(p, w[0]) : 1;
          this.add(index[i] + k, type === 1 ? { at: read(p + w[0], w[1]) } : type === 2 ? { pack: read(p + w[0], w[1]) } : null);
        }
        return { dict: o.value, stream: true };
      }
      for (;;) {
        const back = lex.at, a = lex.word();
        if (a === "trailer") break;
        const n = lex.word();
        if (!/^\d+$/.test(a) || !/^\d+$/.test(n)) { lex.at = back; damaged("cross-reference table"); }
        for (let k = 0; k < +n; k++) { const o = lex.word(), g = lex.word(), use = lex.word(); if (use !== "n" && use !== "f") damaged("cross-reference entry"); this.add(+a + k, use === "n" ? { at: +o, gen: +g } : null); }
      }
      const dict = lex.value();
      if (!(dict instanceof Map)) damaged("trailer");
      return { dict, stream: false };
    }
    add(num, entry) { if (!this.table.has(num)) this.table.set(num, entry); }
    objectAt(at, num) {
      const lex = new Lexer(this.b, at), n = lex.word(), gen = lex.word();
      if (lex.word() !== "obj" || !/^\d+$/.test(n) || num !== undefined && +n !== num) damaged("object " + num);
      const value = lex.value(), o = { value, gen: +gen };
      if (lex.word() === "stream") { let s = lex.at; if (this.b[s] === 13) s++; if (this.b[s] === 10) s++; o.stream = s; }
      return o;
    }
    async object(ref) {
      if (this.cache.has(ref.ref)) return this.cache.get(ref.ref);
      const e = this.table.get(ref.ref);
      let o = { value: { raw: "null" }, gen: 0 };
      if (e && e.pack === undefined) o = this.objectAt(e.at, ref.ref);
      else if (e) {
        if (!this.packs.has(e.pack)) {
          const p = this.objectAt(this.table.get(e.pack)?.at ?? damaged("object stream"), e.pack), data = await this.decode(p);
          const lex = new Lexer(data, 0), n = number(p.value.get("N")), first = number(await this.get(p.value.get("First"))), at = new Map();
          if (n * 2 > data.length) damaged("object stream count");
          for (let i = 0; i < n; i++) { const k = +lex.word(); at.set(k, first + +lex.word()); }
          this.packs.set(e.pack, { data, at });
        }
        const { data, at } = this.packs.get(e.pack);
        if (!at.has(ref.ref)) damaged("object " + ref.ref);
        o = { value: new Lexer(data, at.get(ref.ref)).value(), gen: 0 };
      }
      this.cache.set(ref.ref, o);
      return o;
    }
    async get(v) { for (let i = 0; v && v.ref !== undefined; i++) { if (i > 20) damaged("references"); v = (await this.object(v)).value; } return v; }
    async raw(o) {
      const n = number(await this.get(o.value.get("Length")));
      if (o.stream + n > this.b.length || !/^\s*endstream/.test(latin(this.b, o.stream + n, o.stream + n + 20))) damaged("stream length");
      return this.b.subarray(o.stream, o.stream + n);
    }
    async decode(o) {
      let filter = await this.get(o.value.get("Filter")), parms = await this.get(o.value.get("DecodeParms"));
      if (Array.isArray(filter)) { if (filter.length > 1) damaged("filters"); filter = filter[0]; if (Array.isArray(parms)) parms = await this.get(parms[0]); }
      const raw = await this.raw(o);
      if (!filter) return raw;
      if (!isName(filter, "FlateDecode")) damaged("filter");
      const data = await inflate(raw), p = parms instanceof Map && parms.has("Predictor") ? number(parms.get("Predictor")) : 1;
      if (p < 10) return p === 1 ? data : damaged("predictor");
      const cols = parms.has("Columns") ? number(parms.get("Columns")) : 1, rows = Math.floor(data.length / (cols + 1)), out = new Uint8Array(rows * cols);
      for (let r = 0; r < rows; r++) {
        const kind = data[r * (cols + 1)];
        for (let c = 0; c < cols; c++) {
          const x = data[r * (cols + 1) + 1 + c], a = c ? out[r * cols + c - 1] : 0, up = r ? out[(r - 1) * cols + c] : 0, d = r && c ? out[(r - 1) * cols + c - 1] : 0;
          const q = a + up - d, pa = Math.abs(q - a), pb = Math.abs(q - up), pc = Math.abs(q - d);
          out[r * cols + c] = x + (kind === 0 ? 0 : kind === 1 ? a : kind === 2 ? up : kind === 3 ? a + up >> 1 : pa <= pb && pa <= pc ? a : pb <= pc ? up : d);
        }
      }
      return out;
    }
    // The instructions of a page, whole, whatever they are packed with.
    async content(ref) {
      const o = await this.object(ref);
      if (!(o.value instanceof Map) || o.stream === undefined) return new Uint8Array(0);
      const list = async v => { v = await this.get(v); return v === undefined || v.raw === "null" ? [] : Array.isArray(v) ? Promise.all(v.map(x => this.get(x))) : [v]; };
      const filters = await list(o.value.get("Filter") ?? o.value.get("F")), parms = await list(o.value.get("DecodeParms") ?? o.value.get("DP"));
      let data = await this.raw(o);
      for (const [i, f] of filters.entries()) {
        const p = parms[i] instanceof Map ? parms[i] : new Map(), is = (...names) => names.some(n => isName(f, n));
        if (is("FlateDecode", "Fl")) data = await inflate(data);
        else if (is("LZWDecode", "LZW")) data = lzw(data, p.has("EarlyChange") ? number(await this.get(p.get("EarlyChange"))) : 1);
        else if (is("ASCII85Decode", "A85")) data = base85(data);
        else if (is("ASCIIHexDecode", "AHx")) data = hexData(data);
        else if (is("RunLengthDecode", "RL")) data = runs(data);
        else damaged("filter");
        if (is("FlateDecode", "Fl", "LZWDecode", "LZW") && p.has("Predictor") && number(await this.get(p.get("Predictor"))) !== 1) damaged("predictor");
      }
      return data;
    }
    // What of a page is seen: its crop box within its media box.
    async view(box, crop, whole) {
      const read = async v => { v = await this.get(v); if (!Array.isArray(v) || v.length !== 4) return null; const n = []; for (const x of v) n.push(parseFloat((await this.get(x)).raw)); return n.every(Number.isFinite) ? [Math.min(n[0], n[2]), Math.min(n[1], n[3]), Math.max(n[0], n[2]), Math.max(n[1], n[3])] : null; };
      let m = await read(box);
      if (!m || m[2] <= m[0] || m[3] <= m[1]) m = [0, 0, 612, 792];
      if (whole) return m;
      const c = await read(crop) || m, v = [Math.max(m[0], c[0]), Math.max(m[1], c[1]), Math.min(m[2], c[2]), Math.min(m[3], c[3])];
      return v[2] > v[0] && v[3] > v[1] ? v : m;
    }
    // The pages in order, each with what it inherits.
    async pages() {
      const out = [], seen = new Set(), root = await this.get(this.trailer.get("Root"));
      const walk = async (v, resources, box, crop) => {
        if (!v || v.ref === undefined || seen.has(v.ref) || out.length > 5000) damaged("page tree");
        seen.add(v.ref);
        const { value, gen } = await this.object(v);
        if (!(value instanceof Map)) damaged("page");
        const own = value.get("Resources") || resources, media = value.get("MediaBox") || box, cut = value.get("CropBox") || crop, kids = await this.get(value.get("Kids"));
        if (Array.isArray(kids)) for (const k of kids) await walk(k, own, media, cut);
        else out.push({ ref: v.ref, gen, dict: value, resources: own, box: media, crop: cut });
      };
      await walk((root instanceof Map && root.get("Pages")) || damaged("no pages"));
      return out;
    }
  }

  // ---- The layer ----
  // One code for each character, in the order they are spoken, as the text a scanner puts under a page: viewers are made
  // for that. A code for a whole cluster is as good on paper, but PDF-XChange then marks more than the word (2026-12-23).
  // The letters of a cluster share its width, so that a selection goes by what is seen, and its marks have none, as in the
  // fonts of Khmer: PDF.js gives them none in any case. The font holds two empty glyphs, one for each.
  const FLAT = /^[\p{Mn}\p{Cf}]$/u, onlyFlat = s => ![...s].some(c => !FLAT.test(c));
  const CLUSTER = /[\u1780-\u17b3](?:\u17d2[\u1780-\u17b3]|[\u17b4-\u17d3\u17dd\u200b-\u200d])*|[^]\p{M}*/gu;
  const clusters = s => s.match(CLUSTER) || [];
  const hex4 = n => n.toString(16).padStart(4, "0").toUpperCase();
  const utf16 = s => { let o = ""; for (let i = 0; i < s.length; i++) o += hex4(s.charCodeAt(i)); return o; };
  const cmap = (space, rows) => "/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo <</Registry (Adobe) /Ordering (UCS) /Supplement 0>> def\n" +
    "/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n" + space + "\nendcodespacerange\n" + rows + "endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n";
  const chunked = (rows, name) => { let o = ""; for (let i = 0; i < rows.length; i += 100) o += Math.min(100, rows.length - i) + " begin" + name + "\n" + rows.slice(i, i + 100).join("\n") + "\nend" + name + "\n"; return o; };
  const pad = n => n.toString(16).padStart(2, "0").toUpperCase();
  // A TrueType font whose glyphs have the box of a line of Khmer, one as wide as a letter and one with no width that ends
  // where the letter before it does, and no ink: its outline goes along a diagonal and back,
  // enclosing nothing, and is never painted anyway (text mode 3). The box matters: PDFium drops text of no height on a
  // turned page, and takes two words that start at the same place on two lines for one word printed twice.
  function emptyFont() {
    const be = (...xs) => xs.flatMap(([v, n]) => Array.from({ length: n }, (_, i) => Math.floor(v / 256 ** (n - 1 - i)) & 255)), s = v => [v & 0xFFFF, 2], u = v => [v, 4];
    const T = {
      "OS/2": be(s(4), s(500), s(400), s(5), ...Array(12).fill(s(0)), ...Array(5).fill(s(0)), ...Array(4).fill(u(0)), u(0x4B435458), s(64), s(0), s(0xFFFF), s(900), s(-300), s(0), s(900), s(300), u(0), u(0), s(500), s(700), s(0), s(32), s(1)),
      cmap: be(s(0), s(1), s(1), s(0), u(12), s(6), s(10), s(0), s(0), s(0)),
      glyf: be(s(1), s(0), s(-300), s(500), s(900), s(2), s(0), [0x01, 1], [0x01, 1], [0x01, 1], s(0), s(500), s(-250), s(-300), s(1200), s(-600), [0, 1], [0, 2],
        s(1), s(-20), s(-300), s(0), s(900), s(2), s(0), [0x01, 1], [0x01, 1], [0x01, 1], s(-20), s(20), s(-10), s(-300), s(1200), s(-600), [0, 1], [0, 2]),
      head: be(u(0x10000), u(0x10000), u(0), u(0x5F0F3CF5), s(0), s(1000), u(0), u(0), u(0), u(0), s(-20), s(-300), s(500), s(900), s(0), s(8), s(2), s(0), s(0)),
      hhea: be(u(0x10000), s(900), s(-300), s(0), s(500), s(0), s(0), s(500), s(1), ...Array(7).fill(s(0)), s(3)),
      hmtx: be(s(500), s(0), s(500), s(0), s(0), s(-20)),
      loca: be(s(0), s(0), s(16), s(32)),
      maxp: be(u(0x10000), s(3), s(3), s(1), ...Array(11).fill(s(0))),
      name: be(s(0), s(1), s(18), s(3), s(1), s(0x409), s(6), s(20), s(0)).concat([..."KhmerLayer"].flatMap(c => [0, c.charCodeAt(0)])),
      post: be(u(0x30000), ...Array(7).fill(u(0)))
    };
    const tags = Object.keys(T).sort((a, b) => a < b ? -1 : 1), n = tags.length;
    const sum = b => { let t = 0; for (let i = 0; i < b.length; i += 4) t = (t + ((b[i] << 24 >>> 0) + ((b[i + 1] || 0) << 16) + ((b[i + 2] || 0) << 8) + (b[i + 3] || 0))) % 0x100000000; return t; };
    let at = 12 + n * 16;
    const dir = be(u(0x10000), s(n), s(128), s(3), s(n * 16 - 128)), body = [];
    for (const t of tags) { const b = T[t], full = b.concat(Array(-b.length & 3).fill(0)); dir.push(...[...t].map(c => c.charCodeAt(0)), ...be(u(sum(b)), u(at), u(b.length))); body.push(...full); at += full.length; }
    const out = dir.concat(body), head = 12 + n * 16 + tags.slice(0, tags.indexOf("head")).reduce((k, t) => k + (T[t].length + 3 & ~3), 0);
    be(u((0xB1B0AFBA - sum(out) + 0x100000000) % 0x100000000)).forEach((x, i) => { out[head + 8 + i] = x; });
    return new Uint8Array(out);
  }

  const num = v => { const s = (Math.abs(v) < 1e-5 ? 0 : v).toFixed(4); return s.includes(".") ? s.replace(/\.?0+$/, "") : s; };
  // The words of a run, each with its clusters and their places: where one begins and ends along the baseline, and how
  // high the word stands over the first. The run knows where the characters it was typed with are drawn (xs to ends, and
  // marks for what it does not know), its words (words), and which characters each cluster comes from (starts).
  function places(run, text) {
    const words = s => [...s.matchAll(/\S+/g)].map(m => [m.index, m.index + m[0].length]);
    const { marks, xs, ends } = run, length = run.source.length || 1, starts = new Map(run.starts || []);
    const find = at => { let lo = 0, hi = marks.length - 1; while (lo < hi) { const mid = lo + hi + 1 >> 1; if (marks[mid][0] <= at) lo = mid; else hi = mid - 1; } return lo; };
    // A part of a line can be drawn after what stands to its right: where the text jumps back, another stretch begins.
    const stretch = [0];
    for (let k = 1; k < (marks?.length || 0); k++) {
      const [, x, , , size] = marks[k], [, from, to] = marks[k - 1];
      stretch.push(stretch[k - 1] + (x < from - size * 0.5 || x < to - size * 2 ? 1 : 0));
    }
    const line = (k, m) => stretch[k] === stretch[m] && Math.abs(marks[k][3] - marks[m][3]) <= marks[m][4] * 0.5;
    const along = at => {
      if (!marks?.length) return run.width * at / length;
      const k = find(at);
      if (at < length && xs && Number.isFinite(xs[at])) return xs[at];
      const [from, a, b] = marks[k], to = k + 1 < marks.length ? marks[k + 1][0] : length;
      return a + (b - a) * Math.min(1, Math.max(0, at - from) / Math.max(1, to - from));
    };
    // The end of what is typed up to a place: where its last letter ends. If that is not known, where the next character
    // begins, if it stands on the same line after it.
    const until = (s, e) => {
      if (!marks?.length) return along(e);
      let end = -Infinity;
      for (let q = s, k = find(s); q < e && ends; q++) if (ends[q] > end && line(find(q), k)) end = ends[q];
      // A sign drawn over its neighbor has no width, and ends where it begins.
      if (end > -Infinity) return Math.max(end, along(s));
      const k = find(s), z = find(Math.max(s, e - 1)), last = line(z, k) ? marks[z][2] : marks[k][2], next = e < length && line(find(e), k) ? along(e) : last;
      return next > along(s) ? next : last;
    };
    // Where in the text, between two places, the cluster stands that was typed with a key or with one after it.
    const order = run.starts || [];
    const clusterAt = (s, e, at) => {
      let lo = 0, hi = order.length;
      while (lo < hi) { const mid = lo + hi >> 1; if (order[mid][1] < at) lo = mid + 1; else hi = mid; }
      const t = order[lo]?.[0];
      return t > s && t < e ? t : s;
    };
    const whole = words(text), src = run.words || words(run.source), same = marks && whole.length === src.length, share = i => i / (text.length || 1) * length;
    const out = [];
    whole.forEach(([s, e], i) => {
      let [a, b] = same ? src[i] : [share(s), share(e)].map(Math.round);
      // Two printed lines can meet with no space between them: the word is cut where the line changes, near enough.
      if (marks) for (let k = find(a) + 1; k < marks.length && marks[k][0] < b; k++) {
        if (line(k, k - 1)) continue;
        // The cluster typed with the first key there, or if that is not known, the one as far into the word.
        let cut = (starts.size && clusterAt(s, e, marks[k][0])) - s || 0;
        if (cut <= 0) {
          const wish = (e - s) * (marks[k][0] - a) / (b - a);
          cut = 0;
          for (const c of clusters(text.slice(s, e))) { if (cut + c.length / 2 > wish) break; cut += c.length; }
        }
        if (cut && cut < e - s) { out.push([s, s + cut, a, marks[k][0]]); s += cut; }
        a = marks[k][0];
      }
      out.push([s, e, a, b]);
    });
    return out.flatMap(([s, e, a, b], i) => {
      const m = marks?.length ? marks[find(a)] : null, from = along(a), to = Math.max(until(a, Math.max(a + 1, b)), from), next = out[i + 1], list = [];
      // Clusters with a place, and between two of them the others in equal parts. A subscript that takes no room begins
      // where the next letter does, or a hair after it.
      const slack = (m?.[4] || 0) * 0.35;
      let at = s;
      for (const c of clusters(text.slice(s, e))) { const p = at === s ? a : starts.get(at); list.push({ text: c, key: p, x: at === s ? from : p !== undefined && p > a && p < b ? along(p) : NaN }); at += c.length; }
      for (let k = 0; k < list.length;) {
        let z = k + 1;
        while (z < list.length && !(list[z].x >= list[k].x - slack && list[z].x <= to)) z++;
        const end = z < list.length ? list[z].x : to;
        for (let q = k + 1; q < z; q++) list[q].x = list[k].x + (end - list[k].x) * (q - k) / (z - k);
        k = z;
      }
      const up = m ? m[3] : 0, follows = next && (!marks?.length || line(find(next[2]), find(a))) ? along(next[2]) : null;
      // A word is as high as its largest letters: some files put a hidden dot of one point before the first.
      let high = m?.[4];
      if (m) for (let k = find(a) + 1; k < marks.length && marks[k][0] < b; k++) high = Math.max(high, marks[k][4]);
      const word = { clusters: list, to, up, size: high, space: (next ? next[0] : text.length) > e, next: follows !== null && follows > to ? follows : null, lead: !i && s > 0 }, parts = [];
      // A word can hold a gap: a tab, or a break with no width that the page draws as a space. What follows starts afresh.
      const size = high || Infinity;
      for (let k = list.length - 1; k > 0; k--) {
        // The letters before it: a break has no end of its own.
        let j = k - 1;
        while (j > 0 && onlyFlat(list[j].text)) j--;
        const p = list[j].key, q = list[k].key;
        if (!(q > p) || !Number.isFinite(xs?.[q]) || onlyFlat(list[k].text)) continue;
        const end = until(p, list[j + 1].key > p ? list[j + 1].key : q);
        if (list[k].x - end < size * 0.2) continue;
        parts.unshift({ ...word, clusters: list.splice(k), lead: false });
        Object.assign(word, { to: end, space: false, next: null });
      }
      return [word, ...parts];
    });
  }

  // ---- Taking the text of a page apart from the rest ----
  const set = s => new Set(s.split(" "));
  const PATH = set("m l c v y h re"), PAINT = set("f F f* B B* b b* S s"), FILL = set("g rg k sc scn cs"), STROKE = set("G RG K SC SCN CS");
  const LOOK = set("w J j M d ri i gs"), STYLE = set("Tf Tc Tw Tz TL Ts Tr"), MOVE = set("Td TD Tm T*"), SHOW = set("Tj TJ ' \""), MARK = set("BMC BDC EMC MP DP BX EX");
  class Odd extends Error {}
  const KNOWN = set("q Q cm BT ET Do sh BI ID EI n W W* d0 d1 " + [PATH, PAINT, FILL, STROKE, LOOK, STYLE, MOVE, SHOW, MARK].map(x => [...x].join(" ")).join(" "));
  // The operators of a content stream with their operands: { op, s, e, args }, end to end, so that they cover the stream.
  // args are the places of the operands, without the comments and spaces between them.
  function operators(d) {
    const out = [];
    let i = 0, s = 0, args = [];
    const word = () => { while (i < d.length && !SPACE[d[i]] && !DELIM[d[i]]) i++; };
    // The next operator, its operands passed over, or null at the end.
    const next = () => {
      args = [];
      for (;;) {
        for (;;) { while (i < d.length && SPACE[d[i]]) i++; if (d[i] !== 0x25) break; while (i < d.length && d[i] !== 10 && d[i] !== 13) i++; }
        if (i >= d.length) return null;
        const c = d[i], from = i;
        if (c === 0x28) { let open = 0; do { const x = d[i++]; if (x === 0x5C) i++; else if (x === 0x28) open++; else if (x === 0x29) open--; if (i > d.length) throw new Odd("string"); } while (open); }
        else if (c === 0x3C && d[i + 1] !== 0x3C) { while (i < d.length && d[i] !== 0x3E) i++; i++; }
        else if (c === 0x3C || c === 0x3E) i += 2;
        else if (c === 0x5B || c === 0x5D) i++;
        else if (c === 0x2F) { i++; word(); }
        else {
          word();
          if (i === from) throw new Odd("character");
          if (!(c === 0x2B || c === 0x2D || c === 0x2E || c >= 0x30 && c <= 0x39)) {
            const op = i - from > 12 ? "?" : latin(d, from, i);
            if (op !== "true" && op !== "false" && op !== "null") return op;
          }
        }
        args.push([from, i]);
      }
    };
    // Whether instructions follow, and not picture data that happens to hold the letters EI.
    const sound = at => { const keep = [i, args]; i = at; try { for (let k = 0; k < 3; k++) { const op = next(); if (op === null) return true; if (!KNOWN.has(op) || args.length > 40) return false; if (op === "BI") return true; } return true; } catch (e) { if (!(e instanceof Odd)) throw e; return false; } finally { [i, args] = keep; } };
    // The size of an inline image that nothing packs, by its own words.
    const size = () => {
      const w = new Map(), say = ([a, b]) => plain(latin(d, a, b));
      for (let k = 0; k + 1 < args.length; k += 2) w.set(say(args[k]), say(args[k + 1]));
      const at = (...names) => names.map(n => w.get(n)).find(v => v !== undefined), parts = { G: 1, DeviceGray: 1, RGB: 3, DeviceRGB: 3, CMYK: 4, DeviceCMYK: 4 }[(at("/CS", "/ColorSpace") || "").slice(1)];
      const mask = at("/IM", "/ImageMask") === "true", wide = +at("/W", "/Width"), high = +at("/H", "/Height"), bits = mask ? 1 : +at("/BPC", "/BitsPerComponent");
      return at("/F", "/Filter") === undefined && (mask || parts) && wide > 0 && high > 0 && bits > 0 ? Math.ceil(wide * bits * (mask ? 1 : parts) / 8) * high : 0;
    };
    for (let op; (op = next()) !== null;) {
      if (op === "BI") {
        if (next() !== "ID") throw new Odd("inline image");
        const from = i + 1;
        for (i = from + size(); ; i++) {
          if (i + 1 >= d.length) throw new Odd("inline image");
          if (d[i] === 0x45 && d[i + 1] === 0x49 && (i + 2 >= d.length || SPACE[d[i + 2]]) && sound(i + 2)) break;
        }
        i += 2; op = "EI"; args = [];
      }
      out.push({ op, s, e: i, args }); s = i;
    }
    return out;
  }
  // The operators as a tree: a block of text, a path with what is done to it, a group between q and Q, or one operator.
  // What does not fit in is odd, and the page is then left in one piece.
  function tree(ops) {
    let k = 0;
    const list = depth => {
      const out = [];
      while (k < ops.length) {
        const o = ops[k];
        // A Q that closes nothing stays where it is: some viewers pass over it, and MuPDF does not.
        if (o.op === "Q") { if (depth) return out; k++; out.push({ kind: "stray", ...o }); continue; }
        k++;
        if (o.op === "q") { if (depth > 60) throw new Odd("depth"); const kids = list(depth + 1), end = ops[k++]; out.push({ kind: "group", s: o.s, e: end ? end.e : ops.at(-1).e, open: o, close: end, kids }); continue; }
        if (o.op === "BT") {
          const t = { kind: "text", s: o.s, ops: [] };
          for (;;) { const x = ops[k++]; if (!x) throw new Odd("BT"); if (x.op === "ET") { t.e = x.e; break; } if (!(FILL.has(x.op) || STROKE.has(x.op) || LOOK.has(x.op) || STYLE.has(x.op) || MOVE.has(x.op) || SHOW.has(x.op) || MARK.has(x.op))) throw new Odd(x.op + " in text"); t.ops.push(x); }
          t.shows = t.ops.some(x => SHOW.has(x.op));
          out.push(t); continue;
        }
        if (PATH.has(o.op)) {
          let x = o;
          while (PATH.has(x.op) || x.op === "W" || x.op === "W*") { x = ops[k++]; if (!x) throw new Odd("path"); }
          if (x.op !== "n" && !PAINT.has(x.op)) throw new Odd(x.op + " in path");
          out.push({ kind: x.op === "n" ? "clip" : "paint", s: o.s, e: x.e }); continue;
        }
        if (o.op === "Do") out.push({ kind: "do", ...o });
        else if (o.op === "sh" || o.op === "EI" || PAINT.has(o.op)) out.push({ kind: "paint", s: o.s, e: o.e });
        else if (FILL.has(o.op) || STROKE.has(o.op) || LOOK.has(o.op) || STYLE.has(o.op)) out.push({ kind: "state", ...o });
        else if (o.op === "cm" || o.op === "n" || MARK.has(o.op)) out.push({ kind: "keep", ...o });
        else throw new Odd(o.op);
      }
      return out;
    };
    return list(0);
  }
  // about(kind, name): what a name stands for in the page's resources, or null where it stands for nothing: { text } for a
  // form that holds text, { pattern } where that uses one, { mask } for a state that sets or ends a soft mask.
  // Gives the page's instructions without its text, and the pieces of text, each with the state it starts in.
  const LIMIT = 48 * 1024 * 1024;
  function apart(d, about, show) {
    const nodes = tree(operators(d)), pieces = [], raw = n => latin(d, n.s, n.e);
    const word = (n, k) => { const a = n.args?.at(k); return a ? latin(d, a[0], a[1]) : ""; }, name = (n, k = -1) => { const w = word(n, k); return w[0] === "/" ? plain(w.slice(1)) : null; };
    // An instruction in few words: its operands and itself, without the comments a file can put between them.
    const text = n => n.args ? [...n.args.map(([a, b]) => latin(d, a, b)), n.op].join(" ") : raw(n);
    // A name that stands for nothing is passed over on a page. In a glyph it can cost the whole glyph (PDF.js).
    const KIND = { Do: "Do", gs: "gs", Tf: "font", cs: "space", CS: "space", scn: "pattern", SCN: "pattern" }, GIVEN = set("DeviceGray DeviceRGB DeviceCMYK Pattern");
    const found = n => { if (n.found === undefined) { const k = KIND[n.op], w = k && name(n, n.op === "Tf" ? 0 : -1); n.about = w === null || w === undefined ? {} : k === "space" && GIVEN.has(w) ? {} : about(k, w); n.found = n.about !== null; } return n.found; };
    const form = n => found(n) ? n.about : {};
    const paints = n => n.kind === "paint" || n.kind === "do" && found(n) && !form(n).text || n.kind === "group" && n.kids.some(paints);
    const shows = n => n.kind === "text" ? n.shows : n.kind === "do" ? !!form(n).text : n.kind === "group" && n.kids.some(shows);
    // Later instructions of a kind replace earlier ones, and stand in the order they came.
    const put = (st, key, value) => { st.delete(key); st.set(key, value); };
    const note = (st, o) => {
      if (!found(o)) return;
      const f = FILL.has(o.op) ? "fill" : STROKE.has(o.op) ? "stroke" : null;
      // rg says a color and its space at once, and a later sc speaks of that space.
      if (f) { if (/^sc/i.test(o.op)) { put(st, f, text(o)); if (name(o) !== null) put(st, f + " pattern", ""); else st.delete(f + " pattern"); } else { st.delete(f); st.delete(f + " pattern"); put(st, f + " space", text(o)); } }
      else if (o.op === "gs") { put(st, "gs " + name(o), text(o)); if (o.about.mask !== undefined) put(st, "mask", o.about.mask); }
      else if (LOOK.has(o.op) || STYLE.has(o.op)) put(st, o.op, text(o));
      else if (o.op === "TD") put(st, "TL", `${num(-parseFloat(word(o, -1)) || 0)} TL`);
      else if (o.op === '"' && o.args.length > 2) { put(st, "Tw", word(o, 0) + " Tw"); put(st, "Tc", word(o, 1) + " Tc"); }
    };
    const mode = o => parseInt(word(o, -1), 10) || 0;
    const clips = (st, n) => { let m = parseInt(st.get("Tr") || "0", 10); return n.ops.some(o => { if (o.op === "Tr") m = mode(o); return m > 3 && SHOW.has(o.op); }); };
    // A pattern is laid out from the page itself. In a glyph, MuPDF and PDFium lay it out from the glyph, which is the
    // same until the page has been moved or scaled.
    const patterned = n => n.kind === "text" ? n.ops.some(o => /^scn$/i.test(o.op) && name(o) !== null) : n.kind === "do" ? !!form(n).pattern : n.kind === "group" ? n.kids.some(patterned) : n.kind === "state" && /^scn$/i.test(n.op) && name(n) !== null;
    // Marks do not go into a glyph: one that closes there would close the mark around the glyph. Those of optional content
    // decide what is seen, so they do, and stand between two runs where they are not inside one.
    const optional = o => o.op === "BDC" && name(o, 0) === "OC" && name(o) !== null && about("mark", name(o)) !== null, open = [];
    let total = 0;
    const drawn = run => {
      const parts = [], held = [];
      const mark = o => {
        if (o.op === "BMC" || o.op === "BDC") { held.push(optional(o)); if (held.at(-1)) parts.push(text(o)); }
        else if (o.op === "EMC") { if (held.length) { if (held.pop()) parts.push("EMC"); } else if (open.at(-1)) throw new Odd("optional content"); }
      };
      const emit = n => {
        if (n.kind === "text") { parts.push("BT"); for (const o of n.ops) if (MARK.has(o.op)) mark(o); else if (found(o)) parts.push(text(o)); else if (o.op === "Tf") throw new Odd("font"); parts.push("ET"); }
        else if (n.kind === "group") { parts.push("q"); n.kids.forEach(emit); parts.push("Q"); }
        else if (MARK.has(n.op)) mark(n); else if (found(n)) parts.push(text(n)); else if (n.op === "Tf") throw new Odd("font");
      };
      run.forEach(emit);
      if (held.some(Boolean)) throw new Odd("optional content");
      // MuPDF paints a glyph shown in a hidden layer all the same, so the glyph says itself which layer it is in.
      const layers = open.filter(Boolean);
      if (layers.length > 16) throw new Odd("optional content");
      return bytesOf([...layers, ...parts, ...layers.map(() => "EMC")].join("\n"));
    };
    const out = [];
    const walk = (list, state) => {
      let run = [], start = new Map(state);
      const flush = () => {
        if (run.some(shows)) {
          if (start.get("mask")) throw new Odd("text under a mask");
          if (start.get("moved") && (start.has("fill pattern") || start.has("stroke pattern") || run.some(patterned))) throw new Odd("text in a pattern");
          const st = [...start].filter(([k]) => !/^(?:mask|moved)$| pattern$/.test(k)).map(x => x[1]).join("\n"), bytes = drawn(run);
          if ((total += st.length + bytes.length) > LIMIT || st.length > 20000) throw new WriteError("limit");
          pieces.push([st, [bytes]]);
          out.push(show(pieces.length - 1));
          for (const n of run) {
            if (n.kind === "text") out.push(...n.ops.filter(o => FILL.has(o.op) || STROKE.has(o.op) || LOOK.has(o.op) || MARK.has(o.op)).map(o => text(o) + "\n"));
            else if (n.kind !== "group" && !(n.kind === "do" && shows(n))) out.push(raw(n) + "\n");
          }
        } else for (const n of run) out.push(raw(n) + "\n");
        run = [];
      };
      for (const n of list) {
        if (n.kind === "keep" && MARK.has(n.op)) {
          // The run before a layer begins or ends is finished in the layer it stands in.
          const opens = n.op === "BMC" || n.op === "BDC", layer = opens ? optional(n) : n.op === "EMC" && !!open.at(-1);
          if (layer) flush();
          if (opens) open.push(layer && text(n)); else if (n.op === "EMC") open.pop();
          if (layer) { out.push(raw(n) + "\n"); start = new Map(state); continue; }
        }
        if (n.kind === "stray" || paints(n)) {
          flush();
          if (n.kind === "group" && shows(n)) { out.push("q\n"); walk(n.kids, new Map(state)); if (n.close) out.push("Q\n"); } else out.push(raw(n) + "\n");
          start = new Map(state);
          continue;
        }
        if (n.kind === "text") { if (clips(state, n)) throw new Odd("text as a clip"); for (const o of n.ops) note(state, o); }
        else if (n.kind === "state") note(state, n);
        else if (n.op === "cm") state.set("moved", true);
        // A run begins with its first text. What comes before it is of the page.
        if (!run.length && !shows(n)) { out.push(raw(n) + "\n"); start = new Map(state); continue; }
        run.push(n);
      }
      flush();
    };
    walk(nodes, new Map());
    return { page: out.join(""), pieces };
  }
  // The instructions of a page that goes whole into one glyph, less those that name what is not there.
  function unsplit(d, about) {
    let ops;
    try { ops = operators(d); } catch (e) { if (e instanceof Odd) return d; throw e; }
    const KIND = { Do: "Do", gs: "gs", Tf: "font", cs: "space", CS: "space", scn: "pattern", SCN: "pattern", sh: "shading", BDC: "mark" }, GIVEN = set("DeviceGray DeviceRGB DeviceCMYK Pattern"), marks = [], parts = [];
    for (const o of ops) {
      const a = o.args.at(o.op === "Tf" ? 0 : -1), w = a ? latin(d, a[0], a[1]) : "", kind = KIND[o.op];
      let keep = !kind || w[0] !== "/" || kind === "space" && GIVEN.has(w.slice(1)) || about(kind, plain(w.slice(1))) !== null;
      if (o.op === "Tf" && !keep) throw new WriteError("font", "missing font");
      if (o.op === "BMC" || o.op === "BDC") marks.push(keep); else if (o.op === "EMC") keep = marks.length ? marks.pop() : true;
      if (keep) parts.push(d.subarray(o.s, o.e));
    }
    return parts;
  }

  // lines: for each page to correct, { page, runs: [{ at, width, marks, source, text }] } in reading order, at being the
  // text matrix of the run's first character as PDF.js gives it.
  async function correct(whole, corrections, { pageCount } = {}) {
    if (typeof DecompressionStream === "undefined" || typeof CompressionStream === "undefined") throw new WriteError("browser");
    // Some files begin with stray bytes. Their offsets count from the header, or else from the first byte.
    const head = latin(whole, 0, Math.min(1024, whole.length)).indexOf("%PDF-"), points = b => {
      const m = [...latin(b, Math.max(0, b.length - 2048), b.length).matchAll(/startxref\s+(\d+)/g)].at(-1);
      return !!m && /^\s*(?:xref|\d+\s+\d+\s+obj)/.test(latin(b, +m[1], +m[1] + 40));
    };
    if (head < 0) damaged("no header");
    const bytes = head && !points(whole) ? whole.subarray(head) : whole;
    const file = await new File(bytes).open(), pages = await file.pages();
    if (pageCount !== undefined && pages.length !== pageCount) damaged("page count");
    let next = file.size;
    const added = new Map(), reserve = () => ({ ref: next++, gen: 0 });
    let written = 0;
    const put = (ref, value, stream) => { added.set(ref.ref, { gen: ref.gen, value, stream }); if ((written += stream?.length || 0) > 400 * 1024 * 1024) throw new WriteError("limit"); return ref; };
    const stream = async (data, dict = []) => { const packed = await deflate(typeof data === "string" ? bytesOf(data) : data); return put(reserve(), new Map([...dict, ["Filter", { raw: "/FlateDecode" }], ["Length", { raw: String(packed.length) }]]), packed); };

    const sub = async (map, key) => { const v = await file.get(map.get(key)); return v instanceof Map ? v : new Map(); };
    const join = parts => { const b = new Uint8Array(parts.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of parts) { b.set(x, i); i += x.length; } return b; };
    // Whether a form shows text, itself or through a form it uses, and whether patterns have a part in it. A form with no
    // resources of its own takes those of the page.
    const holds = new Map(), NOTHING = { text: false, pattern: false };
    async function looks(ref, page, depth = 0) {
      if (ref?.ref === undefined || depth > 12) return { text: true, pattern: true };
      if (holds.has(ref.ref)) return holds.get(ref.ref);
      holds.set(ref.ref, NOTHING);
      let out = { text: true, pattern: true }, shared = false;
      try {
        const { value } = await file.object(ref);
        if (!(value instanceof Map) || !isName(await file.get(value.get("Subtype")), "Form")) out = NOTHING;
        else {
          const own = await file.get(value.get("Resources")), res = own instanceof Map ? own : page, body = await file.content(ref), code = latin(body, 0, body.length);
          shared = !(own instanceof Map);
          out = { text: /(?:^|[\s>\])}])BT(?=[\s/(<[%]|$)/.test(code), pattern: (await sub(res, "Pattern")).size > 0 };
          for (const [k, x] of await sub(res, "XObject")) if (!shared || code.includes("/" + k) || code.includes("#")) { const in_ = await looks(x, page, depth + 1); out = { text: out.text || in_.text, pattern: out.pattern || in_.pattern }; }
        }
      } catch (e) { if (!(e instanceof WriteError)) throw e; }
      // What depends on the page is asked again on the next one.
      if (shared) holds.delete(ref.ref); else holds.set(ref.ref, out);
      return out;
    }
    // The page's instructions with each run of text as one glyph. The glyph carries the resources of the page, starts in
    // the state the text had, and is shown in a neutral one, since some viewers hand the state on and others do not.
    const spaces = {};
    async function redraw(data, resources, fonts, own, box) {
      const forms = new Map(), states = new Map(), there = {};
      for (const [k, v] of await sub(resources, "XObject")) if (await file.get(v) instanceof Map) forms.set(k, await looks(v, resources));
      for (const [k, v] of await sub(resources, "ExtGState")) { const g = await file.get(v); if (!(g instanceof Map)) continue; const m = g.has("SMask") ? await file.get(g.get("SMask")) : undefined; states.set(k, m === undefined ? {} : { mask: !isName(m, "None") }); }
      for (const [kind, key] of [["font", "Font"], ["space", "ColorSpace"], ["pattern", "Pattern"], ["shading", "Shading"], ["mark", "Properties"]]) { there[kind] = new Set(); for (const [k, v] of await sub(resources, key)) { const x = await file.get(v); if (x && x.raw !== "null") there[kind].add(k); } }
      const about = (kind, k) => kind === "Do" ? forms.get(k) ?? null : kind === "gs" ? states.get(k) ?? null : there[kind].has(k) ? {} : null;
      let free = 0;
      const name = () => { while (fonts.has("KcText" + free)) free++; return "KcText" + free++; }, names = [], reset = (() => { let k = "KcPlain"; while (states.has(k)) k += "0"; return k; })();
      const show = i => { names[i >> 7] ||= name(); return `q\n/${reset} gs\nBT\n0 Tc 0 Tw 100 Tz 0 Ts 0 Tr\n/${names[i >> 7]} 1 Tf\n<${pad((i & 127) + 1)}> Tj\nET\nQ\n`; };
      let page, pieces;
      try { ({ page, pieces } = apart(data, about, show)); }
      catch (e) { if (!(e instanceof Odd)) throw e; pieces = [[null, [unsplit(data, about)].flat()]]; page = show(0); }
      if (!pieces.length) return stream(page, [["KhmercodeDrawing", yes]]);
      for (const [f, key] of names.entries()) {
        const some = pieces.slice(f * 128, f * 128 + 128), procs = new Map();
        // The mark says that the glyph spells nothing, and the empty path takes the color the glyph is shown in: MuPDF then
        // paints the glyph as it paints a page, and not through a picture of it. The first colors are given in words:
        // PDFium paints with the color of the glyph where none is.
        for (const [k, [state, bytes]] of some.entries()) procs.set("g" + (k + 1), await stream(join([bytesOf("0 0 d0\n-9 -9 m\nf\n/Span <</ActualText ()>> BDC\n0 g\n0 G\n" + (state ?? "") + "\n"), ...bytes, bytesOf("\nEMC\n")])));
        fonts.set(key, put(reserve(), new Map(Object.entries({ Type: "/Font", Subtype: "/Type3", FontBBox: "[" + box.map(num).join(" ") + "]", FontMatrix: "[1 0 0 1 0 0]", FirstChar: "1", LastChar: String(some.length),
          Widths: "[" + "0 ".repeat(some.length).trim() + "]", Encoding: "<</Type /Encoding /Differences [1 " + some.map((_, k) => "/g" + (k + 1)).join(" ") + "]>>" }).map(([k, v]) => [k, { raw: v }]).concat([["CharProcs", procs], ["Resources", own],
          ["ToUnicode", spaces.map ||= await stream(cmap("<00> <FF>", chunked(Array.from({ length: 128 }, (_, k) => `<${pad(k + 1)}> <0020>`), "bfchar")))]]))));
      }
      const gs = new Map(await sub(resources, "ExtGState"));
      gs.set(reset, spaces.plain ||= put(reserve(), new Map([["Type", { raw: "/ExtGState" }], ["ca", { raw: "1" }], ["CA", { raw: "1" }], ["BM", { raw: "/Normal" }], ["SMask", { raw: "/None" }]])));
      resources.set("ExtGState", gs);
      return stream(page, [["KhmercodeDrawing", yes]]);
    }

    const highs = new Set([0]), flat = new Set(), far = new Map();
    // A code is the character itself. One outside the first plane, as an emoji is, takes a code that no character has, and
    // that is mapped to it: half of a pair is no character.
    const codes = text => {
      let out = "";
      for (const c of text) {
        const lone = c.length === 1 && c >= "\ud800" && c <= "\udfff";
        let code = c.length === 1 && !lone ? c : "\ufffd";
        if (c.length === 2) { if (!far.has(c) && far.size < 2048) far.set(c, String.fromCharCode(0xD800 + far.size)); code = far.get(c) || code; }
        if (c.length === 1) highs.add(code.charCodeAt(0) >> 8);
        if (FLAT.test(c)) flat.add(code.charCodeAt(0));
        out += code;
      }
      return out;
    };
    const layerFont = reserve(), yes = { raw: "true" };
    for (const { page, runs } of corrections) {
      const p = pages[page - 1] || damaged("page " + page);
      if (added.has(p.ref)) damaged("shared page");
      const ops = ["q\nBT\n3 Tr"];
      let font = null, scale = null;
      const view = await file.view(p.box, p.crop);
      for (const run of runs) {
        const [a, b, c, d, x, y] = run.at, size = Math.hypot(c, d) || Math.hypot(a, b) || 1, wide = Math.hypot(a, b) || 1;
        const ux = a / wide, uy = b / wide;
        for (const w of places(run, run.text)) {
          const big = w.size || size, ox = x - uy * w.up, oy = y + ux * w.up, list = [...w.clusters];
          let to = w.to;
          if (w.space) { list.push({ text: " ", x: to }); to = w.next ?? to + big * 0.25; }
          if (w.lead && list[0].x > 0) list.unshift({ text: " ", x: 0 });
          // A line can run off the page. PDF.js skips what starts outside, so the layer keeps to what is seen.
          let low = -Infinity, high = Infinity;
          for (const [u, o, min, max] of [[ux, ox, view[0], view[2]], [uy, oy, view[1], view[3]]]) if (Math.abs(u) > 1e-6) {
            const t = [(min + 0.5 - o) / u, (max - 0.5 - o) / u]; low = Math.max(low, Math.min(...t)); high = Math.min(high, Math.max(...t));
          }
          if (low > high) { low = -Infinity; high = Infinity; }
          // Every cluster has some width, and begins where the one before it ends.
          for (const c of list) c.letters = [...c.text].filter(x => !FLAT.test(x)).length;
          const count = list.reduce((n, c) => n + c.letters, 0) || 1, least = Math.min(big * 0.03, (high - low) / count);
          let end = Math.min(Math.max(to, low), high), pos = end;
          for (let k = list.length - 1; k >= 0; k--) { const c = list[k], n = c.letters; c.end = pos; pos = c.start = Math.min(Math.max(c.x, low), pos - least * n); }
          if (pos < low) { const shift = low - pos; for (const c of list) { c.start += shift; c.end += shift; } }
          if (font !== big) ops.push(`/KcLayer ${num(font = big)} Tf`);
          const vx = c || d ? c / size : -uy, vy = c || d ? d / size : ux, start = list[0].start;
          ops.push([ux, uy, vx, vy, ox + ux * start, oy + uy * start].map(num).join(" ") + " Tm");
          let here = start;
          for (const { text: t, end: stop, letters } of list) {
            // Whole percents, which every viewer reads alike, but for a word squeezed into almost nothing.
            const s = codes(t), share = letters ? (stop - here) / (letters * big * 0.5) * 100 : 0;
            const z = !letters ? scale ?? 100 : share >= 1.5 ? Math.round(share) : Math.max(0.01, Math.round(share * 100) / 100);
            // What a rounded scale leaves over goes to the next cluster.
            if (z === scale && ops.at(-1).endsWith("> Tj")) ops.push(ops.pop().slice(0, -4) + utf16(s) + "> Tj");
            else ops.push((z === scale ? "" : (scale = z) + " Tz ") + "<" + utf16(s) + "> Tj");
            here += z / 100 * letters * big * 0.5;
          }
        }
      }
      ops.push("ET\nQ\n");
      const dict = new Map(p.dict), contents = await file.get(p.dict.get("Contents")), own = [];
      let resources = await file.get(p.resources), done = false;
      resources = resources instanceof Map ? new Map(resources) : new Map();
      for (const c of Array.isArray(contents) ? contents : p.dict.has("Contents") && contents instanceof Map ? [p.dict.get("Contents")] : []) {
        const about = await file.get(c);
        // A copy corrected before gives up its former layer, and keeps its drawing. Anything another program has added
        // since is taken in with it.
        if (about instanceof Map && about.has("KhmercodeLayer")) continue;
        done = about instanceof Map && about.has("KhmercodeDrawing") && !own.length;
        own.push(c);
      }
      const fonts = new Map(await sub(resources, "Font"));
      let drawing = own[0];
      if (!done || own.length > 1) {
        const parts = [];
        // The parts of a page's content are read as one.
        let all = 0;
        for (const c of own) { const part = await file.content(c); if ((all += part.length) > LIMIT) throw new WriteError("limit"); parts.push(part, bytesOf("\n")); }
        drawing = await redraw(join(parts), resources, fonts, p.resources || new Map(), await file.view(p.box, p.crop, true));
      }
      fonts.set("KcLayer", layerFont);
      resources.set("Font", fonts);
      dict.set("Resources", resources);
      // The layer comes first: some pages leave a scale or a clip open, which would move or hide what follows.
      dict.set("Contents", [await stream(ops.join("\n"), [["KhmercodeLayer", yes]]), drawing]);
      put({ ref: p.ref, gen: p.gen }, dict);
    }

    const name = { raw: "/KhmerLayer" }, dict = o => new Map(Object.entries(o).map(([k, v]) => [k, typeof v === "string" ? { raw: v } : v]));
    const program = emptyFont(), gids = new Uint8Array(131072).map((_, i) => i & 1);
    for (const c of flat) gids[2 * c + 1] = 2;
    const descriptor = put(reserve(), dict({ Type: "/FontDescriptor", FontName: name, Flags: "5", FontBBox: "[0 -300 500 900]", ItalicAngle: "0", Ascent: "900", Descent: "-300", CapHeight: "700", StemV: "80", FontFile2: await stream(program, [["Length1", { raw: String(program.length) }]]) }));
    const inner = put(reserve(), dict({ Type: "/Font", Subtype: "/CIDFontType2", BaseFont: name, CIDSystemInfo: "<</Registry (Adobe) /Ordering (Identity) /Supplement 0>>", FontDescriptor: descriptor, DW: "500", W: "[" + [...flat].sort((a, b) => a - b).map(c => c + " [0]").join(" ") + "]", CIDToGIDMap: await stream(gids) }));
    put(layerFont, dict({ Type: "/Font", Subtype: "/Type0", BaseFont: name, Encoding: "/Identity-H", DescendantFonts: [inner],
      ToUnicode: await stream(cmap("<0000> <FFFF>", chunked([...highs].sort((a, b) => a - b).map(h => `<${pad(h)}00> <${pad(h)}FF> <${pad(h)}00>`), "bfrange") + chunked([...far].map(([c, code]) => `<${utf16(code)}> <${utf16(c)}>`), "bfchar"))) }));

    // ---- The update: the new objects, and a cross-reference of the kind the file already has ----
    const parts = [bytes], offsets = new Map();
    let at = bytes.length;
    const write = x => { const b = typeof x === "string" ? bytesOf(x) : x; parts.push(b); at += b.length; };
    write("\n");
    const order = [...added].sort((a, b) => a[0] - b[0]);
    for (const [ref, o] of order) {
      offsets.set(ref, at);
      write(`${ref} ${o.gen} obj\n${print(o.value)}\n`);
      if (o.stream) { write("stream\n"); write(o.stream); write("\nendstream\n"); }
      write("endobj\n");
    }
    const trailer = new Map([["Prev", { raw: String(file.last) }]]);
    for (const k of ["Root", "Info", "ID"]) if (file.trailer.has(k)) trailer.set(k, file.trailer.get(k));
    const start = at, groups = [];
    if (file.stream) { offsets.set(next, start); order.push([next, { gen: 0 }]); next++; }
    for (const [ref, o] of order) { const g = groups.at(-1); if (g && g[0] + g[1].length === ref) g[1].push(o.gen); else groups.push([ref, [o.gen]]); }
    trailer.set("Size", { raw: String(next) });
    if (file.stream) {
      const rows = new Uint8Array(order.length * 7);
      order.forEach(([ref, o], i) => { const p = offsets.get(ref); rows.set([1, p >>> 24, p >>> 16 & 255, p >>> 8 & 255, p & 255, o.gen >> 8, o.gen & 255], i * 7); });
      const dict = new Map([["Type", { raw: "/XRef" }], ["W", { raw: "[1 4 2]" }], ["Index", { raw: "[" + groups.map(([a, g]) => a + " " + g.length).join(" ") + "]" }], ...trailer, ["Length", { raw: String(rows.length) }]]);
      write(`${next - 1} 0 obj\n${print(dict)}\nstream\n`); write(rows); write("\nendstream\nendobj\n");
    } else {
      write("xref\n" + groups.map(([a, g]) => `${a} ${g.length}\n` + g.map((gen, i) => String(offsets.get(a + i)).padStart(10, "0") + " " + String(gen).padStart(5, "0") + " n \n").join("")).join("") + "trailer\n" + print(trailer) + "\n");
    }
    write(`startxref\n${start}\n%%EOF\n`);
    if (bytes !== whole) { parts.unshift(whole.subarray(0, head)); at += head; }
    const out = new Uint8Array(at); at = 0;
    for (const p of parts) { out.set(p, at); at += p.length; }
    return out;
  }

  const api = { correct, clusters, apart, inflate, WriteError };
  root.KhmercodePDFWrite = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
