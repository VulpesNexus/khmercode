/* A corrected copy of a PDF: every page as it was drawn, with Khmer Unicode under it to search, copy, and read aloud.
 *
 * The file is kept byte for byte and only added to (an incremental update). On each page to correct, the fonts are swapped
 * for copies whose character map reads as spaces, so that the legacy characters are no longer found, and an invisible
 * layer spells the whole text of the page in reading order, each word over its place. The whole text, and not the Khmer
 * alone: otherwise a line that mixes Khmer and Latin would be copied out of order. The drawing instructions, the font
 * programs, and the pictures are not touched.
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

  async function pump(stream, data, keep) {
    const w = stream.writable.getWriter(), r = stream.readable.getReader(), chunks = [];
    w.write(data).catch(() => {}); w.close().catch(() => {});
    let n = 0;
    // Some writers count a line end as part of the stream: what was read before the error stands.
    try { for (;;) { const { done, value } = await r.read(); if (done) break; chunks.push(value); if ((n += value.length) > 256 * 1024 * 1024) throw new WriteError("limit"); } }
    catch (e) { if (!keep || !n || e instanceof WriteError) throw e instanceof WriteError ? e : new WriteError("damaged", "stream"); }
    const out = new Uint8Array(n); let at = 0;
    for (const c of chunks) { out.set(c, at); at += c.length; }
    return out;
  }
  const inflate = data => pump(new DecompressionStream("deflate"), data, true);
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
      this.size = Math.max(number(this.trailer.get("Size")), 1 + Math.max(0, ...[...this.table.keys()].slice(0, 100000)));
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
    // What of a page is seen: its crop box within its media box.
    async view(box, crop) {
      const read = async v => { v = await this.get(v); if (!Array.isArray(v) || v.length !== 4) return null; const n = []; for (const x of v) n.push(parseFloat((await this.get(x)).raw)); return n.every(Number.isFinite) ? [Math.min(n[0], n[2]), Math.min(n[1], n[3]), Math.max(n[0], n[2]), Math.max(n[1], n[3])] : null; };
      const m = await read(box) || [0, 0, 612, 792], c = await read(crop) || m, v = [Math.max(m[0], c[0]), Math.max(m[1], c[1]), Math.min(m[2], c[2]), Math.min(m[3], c[3])];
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
  // A cluster is one code, whose reading is the whole cluster in its spoken order. Its font holds one empty glyph.
  const CLUSTER = /[\u1780-\u17b3](?:\u17d2[\u1780-\u17b3]|[\u17b4-\u17d3\u17dd\u200b-\u200d])*|[^]\p{M}*/gu;
  const clusters = s => s.match(CLUSTER) || [];
  const hex4 = n => n.toString(16).padStart(4, "0").toUpperCase();
  const utf16 = s => { let o = ""; for (let i = 0; i < s.length; i++) o += hex4(s.charCodeAt(i)); return o; };
  const cmap = (space, rows) => "/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo <</Registry (Adobe) /Ordering (UCS) /Supplement 0>> def\n" +
    "/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n" + space + "\nendcodespacerange\n" + rows + "endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n";
  const chunked = (rows, name) => { let o = ""; for (let i = 0; i < rows.length; i += 100) o += Math.min(100, rows.length - i) + " begin" + name + "\n" + rows.slice(i, i + 100).join("\n") + "\nend" + name + "\n"; return o; };
  const pad = n => n.toString(16).padStart(2, "0").toUpperCase();
  const blankOne = () => cmap("<00> <FF>", chunked(Array.from({ length: 256 }, (_, i) => `<${pad(i)}> <0020>`), "bfchar"));
  const blankTwo = () => cmap("<0000> <FFFF>", chunked(Array.from({ length: 256 }, (_, i) => `<${pad(i)}00> <${pad(i)}FF> [${"<0020>".repeat(256)}]`), "bfrange"));

  // A TrueType font whose one glyph has the box of a line of Khmer and no ink: its outline goes along a diagonal and back,
  // enclosing nothing, and is never painted anyway (text mode 3). The box matters: PDFium drops text of no height on a
  // turned page, and takes two words that start at the same place on two lines for one word printed twice.
  function emptyFont() {
    const be = (...xs) => xs.flatMap(([v, n]) => Array.from({ length: n }, (_, i) => Math.floor(v / 256 ** (n - 1 - i)) & 255)), s = v => [v & 0xFFFF, 2], u = v => [v, 4];
    const T = {
      "OS/2": be(s(4), s(1000), s(400), s(5), ...Array(12).fill(s(0)), ...Array(5).fill(s(0)), ...Array(4).fill(u(0)), u(0x4B435458), s(64), s(0), s(0xFFFF), s(900), s(-300), s(0), s(900), s(300), u(0), u(0), s(500), s(700), s(0), s(32), s(1)),
      cmap: be(s(0), s(1), s(1), s(0), u(12), s(6), s(10), s(0), s(0), s(0)),
      glyf: be(s(1), s(0), s(-300), s(1000), s(900), s(2), s(0), [0x01, 1], [0x01, 1], [0x01, 1], s(0), s(1000), s(-500), s(-300), s(1200), s(-600), [0, 1], [0, 2]),
      head: be(u(0x10000), u(0x10000), u(0), u(0x5F0F3CF5), s(0), s(1000), u(0), u(0), u(0), u(0), s(0), s(-300), s(1000), s(900), s(0), s(8), s(2), s(0), s(0)),
      hhea: be(u(0x10000), s(900), s(-300), s(0), s(1000), s(0), s(0), s(1000), s(1), ...Array(7).fill(s(0)), s(1)),
      hmtx: be(s(1000), s(0), s(0)),
      loca: be(s(0), s(0), s(16)),
      maxp: be(u(0x10000), s(2), s(3), s(1), ...Array(11).fill(s(0))),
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
  // The words of a run with the place of each one: where it begins and ends along the baseline, and how high it stands
  // over the first. A run knows where its characters are (marks); conversion changes their number, so words are matched
  // to words, or else to their share of the run.
  function places(run, text) {
    const words = s => [...s.matchAll(/\S+/g)].map(m => [m.index, m.index + m[0].length]);
    const { marks } = run, length = run.source.length || 1;
    const find = at => { let lo = 0, hi = marks.length - 1; while (lo < hi) { const mid = lo + hi + 1 >> 1; if (marks[mid][0] <= at) lo = mid; else hi = mid - 1; } return lo; };
    const along = (k, at) => { const [from, a, b] = marks[k], to = k + 1 < marks.length ? marks[k + 1][0] : length; return a + (b - a) * Math.min(1, Math.max(0, at - from) / Math.max(1, to - from)); };
    const place = (s, e) => {
      if (!marks?.length) return { from: run.width * s / length, to: run.width * e / length, up: 0 };
      const k = find(s), [, , , up, size] = marks[k];
      // A word that runs over to another line stays on the one it begins on.
      let z = find(e - 1e-6), end;
      if (Math.abs(marks[z][3] - up) > size * 0.5) { while (z > k && Math.abs(marks[z][3] - up) > size * 0.5) z--; end = marks[z][2]; } else end = along(z, e);
      return { from: along(k, s), to: end, up, size };
    };
    const whole = words(text), src = words(run.source), same = marks && whole.length === src.length, share = i => i / (text.length || 1) * length;
    const out = [], at = [];
    whole.forEach(([s, e], i) => {
      let [a, b] = same ? src[i] : [share(s), share(e)];
      // Two printed lines can meet with no space between them: the word is cut where the line changes, near enough.
      if (marks) for (let k = find(a) + 1; k < marks.length && marks[k][0] < b; k++) {
        if (Math.abs(marks[k][3] - marks[k - 1][3]) <= marks[k][4] * 0.5) continue;
        const wish = (e - s) * (marks[k][0] - a) / (b - a);
        let cut = 0;
        for (const c of clusters(text.slice(s, e))) { if (cut + c.length / 2 > wish) break; cut += c.length; }
        if (cut && cut < e - s) { out.push([s, s + cut]); at.push(place(a, marks[k][0])); s += cut; }
        a = marks[k][0];
      }
      out.push([s, e]); at.push(place(a, b));
    });
    return out.map(([s, e], i) => {
      const next = at[i + 1], space = (next ? out[i + 1][0] : text.length) > e;
      return { ...at[i], text: text.slice(s, e), to: Math.max(at[i].to, at[i].from), space, next: next && next.up === at[i].up && next.from > at[i].from ? next.from : null, lead: !i && s > 0 };
    });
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
    const put = (ref, value, stream) => { added.set(ref.ref, { gen: ref.gen, value, stream }); return ref; };
    const stream = async (data, dict = []) => { const packed = await deflate(typeof data === "string" ? bytesOf(data) : data); return put(reserve(), new Map([...dict, ["Filter", { raw: "/FlateDecode" }], ["Length", { raw: String(packed.length) }]]), packed); };

    // One copy of each font, and of each form that holds text, for the corrected pages alone.
    const blanks = {}, copies = new Map(), forms = new Map();
    const blank = async two => blanks[two] ||= await stream(two ? blankTwo() : blankOne());
    const silent = async font => {
      // A composite font with no program of its own is drawn through its character map: silenced, it would draw blanks.
      if (isName(await file.get(font.get("Subtype")), "Type0")) {
        const inner = await file.get((await file.get(font.get("DescendantFonts")))?.[0]), about = inner instanceof Map && await file.get(inner.get("FontDescriptor"));
        if (!(about instanceof Map) || !["FontFile", "FontFile2", "FontFile3"].some(k => about.has(k))) throw new WriteError("font", "font not embedded");
      }
      const copy = new Map(font); copy.set("ToUnicode", await blank(isName(await file.get(font.get("Subtype")), "Type0"))); return copy; };
    async function quiet(resources, depth = 0) {
      const res = await file.get(resources);
      if (!(res instanceof Map)) return new Map();
      if (depth > 12) damaged("forms");
      const out = new Map(res), fonts = await file.get(res.get("Font")), objects = await file.get(res.get("XObject"));
      if (fonts instanceof Map) {
        const set = new Map();
        for (const [k, v] of fonts) {
          const font = await file.get(v);
          if (!(font instanceof Map)) { set.set(k, v); continue; }
          if (v.ref === undefined) { set.set(k, await silent(font)); continue; }
          if (!copies.has(v.ref)) copies.set(v.ref, put(reserve(), await silent(font)));
          set.set(k, copies.get(v.ref));
        }
        out.set("Font", set);
      }
      if (objects instanceof Map) {
        const set = new Map();
        for (const [k, v] of objects) {
          const o = v.ref !== undefined && await file.object(v);
          if (!o || o.stream === undefined || !isName(await file.get(o.value.get("Subtype")), "Form")) { set.set(k, v); continue; }
          if (!forms.has(v.ref)) {
            const ref = reserve(); forms.set(v.ref, ref);
            const dict = new Map(o.value), data = await file.raw(o);
            // A form with no resources of its own takes the page's.
            if (dict.has("Resources")) dict.set("Resources", await quiet(dict.get("Resources"), depth + 1));
            dict.set("Length", { raw: String(data.length) });
            put(ref, dict, data);
          }
          set.set(k, forms.get(v.ref));
        }
        out.set("XObject", set);
      }
      return out;
    }

    const codes = new Map(), code = c => { if (!codes.has(c)) { if (codes.size >= 65000) throw new WriteError("limit"); codes.set(c, codes.size + 1); } return codes.get(c); };
    const layerFont = reserve(), MARK = "KhmercodeLayer";
    for (const { page, runs } of corrections) {
      const p = pages[page - 1] || damaged("page " + page);
      if (added.has(p.ref)) damaged("shared page");
      const ops = ["q\nBT\n3 Tr\n/KcLayer 1 Tf"];
      const view = await file.view(p.box, p.crop);
      for (const run of runs) {
        const [a, b, c, d, x, y] = run.at, size = Math.hypot(c, d) || Math.hypot(a, b) || 1, wide = Math.hypot(a, b) || 1;
        const ux = a / wide, uy = b / wide, show = (text, from, to, up, own) => {
          const cl = clusters(text), big = own || size, k = big / size, ox = x - uy * up, oy = y + ux * up;
          if (!cl.length) return;
          // A line can run off the page. PDF.js skips what starts outside, so the layer keeps to what is seen.
          let low = -Infinity, high = Infinity;
          for (const [u, o, min, max] of [[ux, ox, view[0], view[2]], [uy, oy, view[1], view[3]]]) if (Math.abs(u) > 1e-6) {
            const t = [(min + 0.5 - o) / u, (max - 0.5 - o) / u]; low = Math.max(low, Math.min(...t)); high = Math.min(high, Math.max(...t));
          }
          if (low > high) { low = -Infinity; high = Infinity; }
          from = Math.min(Math.max(from, low), high); to = Math.min(Math.max(to, from), high);
          const w = Math.max(to - from, Math.min(big * 0.05 * cl.length, high - low)) / cl.length;
          from = Math.max(low, Math.min(from, high - w * cl.length));
          ops.push([ux * w, uy * w, (c || d ? c : -uy * size) * k, (c || d ? d : ux * size) * k, ox + ux * from, oy + uy * from].map(num).join(" ") + " Tm <" + cl.map(s => hex4(code(s))).join("") + "> Tj");
        };
        for (const w of places(run, run.text)) {
          if (w.lead) show(" ", 0, w.from, w.up, w.size);
          show(w.text, w.from, w.to, w.up, w.size);
          if (w.space) show(" ", w.to, w.next ?? w.to + (w.size || size) * 0.25, w.up, w.size);
        }
      }
      ops.push("ET\nQ\n");
      // The layer comes before the page's own drawing, which then runs as it always did, with nothing put around it: some
      // files close more states or marks than they open, or leave some open, and would undo or displace what follows.
      const dict = new Map(p.dict), contents = await file.get(p.dict.get("Contents")), resources = await quiet(p.resources || new Map()), own = [];
      for (const c of Array.isArray(contents) ? contents : p.dict.has("Contents") && contents instanceof Map ? [p.dict.get("Contents")] : [])
        // A copy corrected before gives up its former layer.
        if (!((await file.get(c)) instanceof Map && (await file.get(c)).has(MARK))) own.push(c);
      const fonts = new Map(resources.get("Font") instanceof Map ? resources.get("Font") : []);
      fonts.set("KcLayer", layerFont);
      resources.set("Font", fonts);
      dict.set("Resources", resources);
      dict.set("Contents", [await stream(ops.join("\n"), [[MARK, { raw: "true" }]]), ...own]);
      put({ ref: p.ref, gen: p.gen }, dict);
    }

    const name = { raw: "/KhmerLayer" }, dict = o => new Map(Object.entries(o).map(([k, v]) => [k, typeof v === "string" ? { raw: v } : v]));
    const program = emptyFont(), gids = new Uint8Array(2 * (codes.size + 1)).map((_, i) => i & 1);
    const descriptor = put(reserve(), dict({ Type: "/FontDescriptor", FontName: name, Flags: "5", FontBBox: "[0 -300 1000 900]", ItalicAngle: "0", Ascent: "900", Descent: "-300", CapHeight: "700", StemV: "80", FontFile2: await stream(program, [["Length1", { raw: String(program.length) }]]) }));
    const inner = put(reserve(), dict({ Type: "/Font", Subtype: "/CIDFontType2", BaseFont: name, CIDSystemInfo: "<</Registry (Adobe) /Ordering (Identity) /Supplement 0>>", FontDescriptor: descriptor, DW: "1000", CIDToGIDMap: await stream(gids) }));
    put(layerFont, dict({ Type: "/Font", Subtype: "/Type0", BaseFont: name, Encoding: "/Identity-H", DescendantFonts: [inner],
      ToUnicode: await stream(cmap("<0000> <FFFF>", chunked([...codes].map(([c, i]) => `<${hex4(i)}> <${utf16(c.isWellFormed?.() === false ? "\ufffd" : c)}>`), "bfchar"))) }));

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

  const api = { correct, clusters, WriteError };
  root.KhmercodePDFWrite = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
