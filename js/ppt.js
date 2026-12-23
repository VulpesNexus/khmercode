/* Read PowerPoint 97–2003 presentations (.ppt), and write the converted text back. No native Office, macros, or links are
 * run. cfb.js supplies the streams. MS-PPT §2.1.2 says how the live records are found: the last edit names a directory
 * of records, and each edit before it adds those it left as they were.
 *
 * Writing works as PowerPoint's own full save does: the live records one after the other, those with converted text and
 * the list of fonts anew and every other byte for byte, then one directory and one edit. Records that earlier edits left
 * behind are dropped, and the old text with them. Pictures, sounds, and macros are other streams, which stay as they are.
 *
 * Text is held in atoms: the letters, then runs of paragraph and character properties counted in letters, then marks at
 * places in the text (links, slide numbers). A piece of text never crosses a run or a mark, so that each can be counted
 * again after the conversion.
 */
(function (root) {
  "use strict";
  const { compound, u16, u32, word } = typeof module !== "undefined" && module.exports ? require("./cfb.js") : root.KhmercodeCFB;
  const T = {
    document: 0x03E8, documentAtom: 0x03E9, handout: 0x0FC9, slide: 0x03EE, slideAtom: 0x03EF, notes: 0x03F0, persist: 0x03F3, master: 0x03F8, environment: 0x03F2,
    drawing: 0x040C, fonts: 0x07D5, placeholder: 0x0BC3, outline: 0x0F9E, header: 0x0F9F, chars: 0x0FA0, style: 0x0FA1, masterStyle: 0x0FA3,
    defaults: 0x0FA4, bookmark: 0x0FA7, bytes: 0x0FA8, special: 0x0FAA, font: 0x0FB7, link: 0x0FDF, list: 0x0FF0, edit: 0x0FF5, user: 0x0FF6,
    directory: 0x1772, footers: 0x0FD9, string: 0x0FBA, options: 0xF00B, shape: 0xF004, clientData: 0xF011, textbox: 0xF00D
  };
  // The containers that lead to text. Others are left closed: some hold what only their maker reads, a ZIP file even.
  const OPEN = new Set([T.document, T.slide, T.notes, T.master, T.handout, T.footers, T.environment, T.fonts, T.list, T.drawing, 0xF002, 0xF003, T.shape, T.clientData, T.textbox]);
  // Marks at one place of the text: slide numbers, dates, headers, and footers, each standing on one letter.
  const MARKS = new Set([0x0FD8, 0x0FF7, 0x0FF8, 0x0FF9, 0x0FFA, 0x1015]);
  const CP1252 = new TextDecoder("windows-1252").decode(Uint8Array.from({ length: 256 }, (_, i) => i));
  const bits = n => { let c = 0; for (; n; n &= n - 1) c++; return c; };

  function read(bytes, name, DocError, K, { REPLACEMENT }) {
    const fail = (kind, message) => { throw new DocError(kind, message, { format: "ppt" }); };
    const check = (ok, message) => { if (!ok) fail("corrupt", message); };
    const file = compound(bytes, fail, check, "powerpoint document", "compound file contains no PowerPoint 97 document");
    const data = file.stream("PowerPoint Document"), user = file.stream("Current User");

    // ---- Records ----
    let seen = 0;
    function record(at, end, depth = 0) {
      check(at + 8 <= end && depth < 64, "record outside its container");
      if (++seen > 2000000) fail("limit", "too many records");
      const r = { type: u16(data, at + 2), inst: u16(data, at) >> 4, at, body: at + 8, end: at + 8 + u32(data, at + 4), kids: null };
      check(r.end <= end, "record runs past its container");
      if ((data[at] & 15) === 15 && OPEN.has(r.type)) {
        r.kids = [];
        for (let p = r.body; p < r.end; p = r.kids.at(-1).end) r.kids.push(record(p, r.end, depth + 1));
      }
      return r;
    }
    const kids = (r, type) => (r?.kids || []).filter(k => k.type === type);

    // ---- The last edit, and where the live records are ----
    if (user.length < 20 || u16(user, 2) !== T.user) throw new DocError("unsupported", "requires a PowerPoint 97 or later presentation", { format: "ppt95" });
    if (u32(user, 12) === 0xF3D1C4DF) fail("password", "protected presentation");
    const last = u32(user, 16), places = new Map();
    let docId = null, edit = last;
    const directories = new Set();
    for (const edits = new Set(); ;) {
      check(!edits.has(edit) && edit + 36 <= data.length && u16(data, edit + 2) === T.edit, "bad edit");
      edits.add(edit);
      if (u32(data, edit + 4) >= 32 && u32(data, edit + 36)) fail("password", "protected presentation");
      docId ??= u32(data, edit + 24);
      const dir = u32(data, edit + 20);
      check(dir + 8 <= data.length && u16(data, dir + 2) === T.directory && !directories.has(dir), "bad directory");
      directories.add(dir);
      const end = dir + 8 + u32(data, dir + 4);
      check(end <= data.length, "directory runs past the stream");
      for (let p = dir + 8; p + 4 <= end;) {
        const from = u32(data, p) & 0xFFFFF, count = u32(data, p) >>> 20;
        check(p + 4 + 4 * count <= end, "directory entry runs past its end");
        for (let k = 0; k < count; k++) if (!places.has(from + k)) places.set(from + k, u32(data, p + 4 + 4 * k));
        p += 4 + 4 * count;
      }
      edit = u32(data, edit + 16);
      if (!edit) break;
    }
    const objects = new Map();
    function object(id, ...types) {
      if (!objects.has(id)) {
        check(places.has(id), "missing record " + id);
        const r = record(places.get(id), data.length);
        check(types.includes(r.type), "unexpected record " + r.type);
        objects.set(id, r);
      }
      return objects.get(id);
    }
    const doc = object(docId, T.document), env = kids(doc, T.environment)[0], fontList = kids(env, T.fonts)[0], fonts = new Map();
    check(fontList?.kids?.length, "no list of fonts");
    for (const f of kids(fontList, T.font)) { check(f.end - f.body >= 64, "short font"); fonts.set(f.inst, word(data, f.body, 64).split("\0")[0]); }

    // ---- Properties of text ----
    // The length of the paragraph properties at p, and of the character ones with the font they set.
    function paragraphLength(p, end) {
      const m = u32(data, p);
      let n = 4 + (m & 0xF ? 2 : 0) + 2 * bits(m & 0x00D0) + (m & 0x20 ? 4 : 0) + 2 * bits(m & 0xFD00);
      if (m & 0x100000) { check(p + n + 2 <= end, "short tabs"); n += 2 + 4 * u16(data, p + n); }
      return n + 2 * bits(m & 0x210000) + (m & 0xE0000 ? 2 : 0);
    }
    function characters(p) {
      const m = u32(data, p), fontAt = p + 4 + (m & 0x3EB7 ? 2 : 0);
      return { mask: m, length: fontAt - p + 2 * bits(m & 0x00EB0000) + (m & 0x40000 ? 4 : 0), fontAt, font: m & 0x10000 ? u16(data, fontAt) : null, symbol: m & 0x800000 ? u16(data, fontAt + 2 * bits(m & 0x610000)) : null };
    }
    // The fonts a master gives each kind of text, level by level: Map of the kind to a list of fonts.
    function masterFonts(r) {
      const out = new Map();
      for (const a of kids(r, T.masterStyle)) {
        const levels = [];
        let p = a.body + 2;
        for (let k = u16(data, a.body); k > 0 && p + 8 <= a.end; k--) {
          if (a.inst >= 5) p += 2;
          p += paragraphLength(p, a.end);
          if (p + 4 > a.end) break;
          const c = characters(p);
          levels.push(c.font); p += c.length;
        }
        out.set(a.inst, levels);
      }
      return out;
    }
    const base = kind => kind === 6 ? 0 : kind === 5 || kind === 7 || kind === 8 ? 1 : kind;
    const common = masterFonts(env), plain = kids(env, T.defaults)[0], plainFont = plain ? characters(plain.body).font : null;
    function inherited(master, kind, level) {
      for (const styles of [master, common]) for (const k of new Set([kind, base(kind)])) {
        const levels = styles?.get(k) || [];
        for (let l = Math.min(level, levels.length - 1); l >= 0; l--) if (levels[l] !== null && levels[l] !== undefined) return levels[l];
      }
      return plainFont ?? 0;
    }

    // ---- Texts ----
    const pieces = [], texts = [], warnings = new Set();
    let para = 0;
    // One text: its records, taken apart into pieces.
    function readText(owner, atoms, master, story, unseen) {
      const kind = u32(data, atoms[0].body), find = type => atoms.find(a => a.type === type);
      const letters = find(T.chars) || find(T.bytes);
      if (!letters) return;
      if (letters.end - letters.body > 8000000) fail("limit", "too much text in one box");
      const wide = letters.type === T.chars;
      const text = wide ? word(data, letters.body, (letters.end - letters.body) & ~1) : [...data.subarray(letters.body, letters.end)].map(b => b >= 128 && b < 160 ? CP1252[b] : String.fromCharCode(b)).join("");
      const style = find(T.style), n = text.length, paras = [], runs = [];
      // A box with nothing in it but spaces would only leave a hole in the preview.
      unseen ||= !text.trim();
      let sound = true;
      if (style) {
        let p = style.body;
        for (let at = 0; at < n + 1 && p + 10 <= style.end;) {
          const count = u32(data, p), size = paragraphLength(p + 6, style.end);
          paras.push({ from: at, to: at + count, level: u16(data, p + 4), at: p + 4, end: p + 6 + size });
          at += count; p += 6 + size;
        }
        for (let at = 0; at < n + 1 && p + 8 <= style.end;) {
          const count = u32(data, p), c = characters(p + 4);
          runs.push({ from: at, to: at + count, ...c, at: p + 4, end: p + 4 + c.length });
          at += count; p += 4 + c.length;
        }
        sound = p <= style.end && paras.at(-1)?.to >= n && runs.at(-1)?.to >= n && [...paras, ...runs].every(r => r.to > r.from);
      }
      if (!sound || !runs.length) runs.splice(0, runs.length, { from: 0, to: n + 1, mask: 0, font: null, symbol: null, at: 0, end: 0 });
      if (!sound || !paras.length) paras.splice(0, paras.length, { from: 0, to: n + 1, level: 0, at: 0, end: 0 });
      // Where a piece must end: at every run, line, mark, and end of a link.
      const cuts = new Set(), marks = new Set();
      for (const r of runs) cuts.add(r.from);
      for (const r of paras) cuts.add(r.from);
      const hard = new Set();
      for (const a of atoms) {
        if (MARKS.has(a.type)) { const p = u32(data, a.body); marks.add(p); cuts.add(p).add(p + 1); hard.add(p).add(p + 1); }
        else if ((a.type === T.link || a.type === T.bookmark) && a.end - a.body >= 8) for (const p of [u32(data, a.body), u32(data, a.body + 4)]) { cuts.add(p); hard.add(p); }
      }
      for (let i = 0; i < n; i++) if (text[i] === "\r" || text[i] === "\x0B") cuts.add(i).add(i + 1);
      const block = { owner, atoms, letters, text, runs, paras, pieces: [], sound }, at = [...cuts].filter(p => p > 0 && p < n).sort((a, b) => a - b);
      let run = 0, part = 0, id = story + ":" + ++para, before = false;
      for (const [k, from] of [0, ...at].entries()) {
        const to = at[k] ?? n, s = text.slice(from, to);
        while (runs[run + 1]?.from <= from) run++;
        while (paras[part + 1]?.from <= from) part++;
        const p = { from, to, run: runs[run], text: s, para: id, soft: before && !hard.has(from), unseen: unseen || marks.has(from) };
        if (s === "\r") { p.fixed = p.unseen = true; p.text = ""; id = story + ":" + ++para; }
        else if (s === "\x0B") { p.fixed = true; p.text = "\n"; }
        else if (marks.has(from) || !sound) p.fixed = true;
        else {
          const own = /^[\uF020-\uF0FF\s]+$/.test(s) && runs[run].symbol !== null ? runs[run].symbol : runs[run].font;
          p.index = own ?? inherited(master, kind, paras[part].level);
          p.font = fonts.get(p.index) || "";
        }
        before = !p.fixed;
        if (to > from) { block.pieces.push(p); pieces.push(p); }
      }
      if (!sound) warnings.add("Some text has damaged formatting and was left as it is.");
      texts.push(block);
    }
    // The texts among some records: each begins with an atom that says what kind it is.
    function group(list) {
      const out = [];
      for (const r of list) if (r.type === T.header) out.push([r]); else if (out.length) out.at(-1).push(r);
      return out;
    }
    // Every shape of a slide with text of its own, or with the place of its text in the outline.
    function shapes(r, found) {
      for (const k of r.kids || []) {
        if (k.type === T.shape) found.push(k);
        else shapes(k, found);
      }
      return found;
    }
    // Words this reader leaves as they are: those of WordArt, which are a property of its shape, and those of headers and
    // footers, which are kept apart from the boxes that show them.
    const kept = text => { if (K.suggestsLegacy(text.replace(/[\uF020-\uF0FF]/g, c => CP1252[c.charCodeAt(0) - 0xF000]))) warnings.add("WordArt, or a header or footer, may hold legacy text. It is left as it is: type it again in PowerPoint."); };
    function wordArt(s) {
      for (const o of kids(s, T.options)) {
        let at = o.body + 6 * o.inst;
        for (let p = o.body; p + 6 <= o.end && p < o.body + 6 * o.inst; p += 6) {
          const id = u16(data, p), long = u32(data, p + 2);
          if (!(id & 0x8000)) continue;
          if ((id & 0x3FFF) === 0x00C0 && at + long <= o.end) kept(word(data, at, long & ~1).split("\0")[0]);
          at += long;
        }
      }
    }
    function footers(r) { for (const f of kids(r, T.footers)) for (const c of kids(f, T.string)) kept(word(data, c.body, (c.end - c.body) & ~1)); }
    const gap = () => { if (pieces.length) pieces.push({ text: "", fixed: true, para: "gap:" + ++para }); };
    function readSlide(id, story, outline, master, template) {
      const r = object(id, T.slide, T.notes, T.master, T.handout), used = new Set();
      footers(r);
      for (const s of shapes({ kids: kids(r, T.drawing) }, [])) {
        wordArt(s);
        // What a master says in a placeholder is an invitation to type, which no slide shows.
        if (template && kids(s, T.clientData).some(c => kids(c, T.placeholder).length)) continue;
        for (const box of kids(s, T.textbox)) {
          const ref = kids(box, T.outline)[0];
          if (ref) { const n = u32(data, ref.body); if (outline[n] && !used.has(n)) { used.add(n); readText(docId, outline[n], master, story, false); } }
          for (const atoms of group(box.kids || [])) readText(id, atoms, master, story, false);
        }
      }
      outline.forEach((atoms, n) => { if (!used.has(n)) readText(docId, atoms, master, story, true); });
    }
    const listing = new Set();
    // A list of the document: its slides, its masters, or its notes, each with the texts the outline holds for it.
    function listed(inst) {
      const out = [];
      let one = null;
      for (const l of kids(doc, T.list)) if (l.inst === inst) for (const r of l.kids) {
        if (r.type === T.persist) {
          const id = u32(data, r.body);
          // A record listed twice would be read and written twice.
          one = listing.has(id) ? null : { id, slide: u32(data, r.body + 12), rest: [] };
          if (one) { listing.add(id); out.push(one); }
        } else one?.rest.push(r);
      }
      for (const s of out) s.texts = group(s.rest);
      return out;
    }
    const masters = new Map(listed(1).map(m => [m.slide, m])), slides = listed(0), notes = listed(2);
    const styleOf = new Map();
    // A slide follows a master, by way of a title master where it has one.
    function mastersFonts(id) {
      for (let r = object(id, T.slide, T.notes, T.master), k = 0; k < 4; k++) {
        if (r.type === T.master) { if (!styleOf.has(r)) styleOf.set(r, masterFonts(r)); return styleOf.get(r); }
        const a = kids(r, T.slideAtom)[0], m = a && a.end - a.body >= 16 && masters.get(u32(data, a.body + 12));
        if (!m) break;
        r = object(m.id, T.slide, T.master);
      }
      const first = [...masters.values()][0];
      return first ? masterFonts(object(first.id, T.slide, T.master)) : null;
    }
    const chief = [...masters.values()][0], chiefFonts = chief ? mastersFonts(chief.id) : null;
    footers(doc);
    slides.forEach((s, k) => { if (k) gap(); readSlide(s.id, "slide " + (k + 1), s.texts, mastersFonts(s.id), false); });
    notes.forEach((s, k) => { gap(); readSlide(s.id, "notes " + (k + 1), s.texts, chiefFonts, false); });
    [...masters.values()].forEach((s, k) => { gap(); readSlide(s.id, "master " + (k + 1), s.texts, mastersFonts(s.id), true); });
    // The masters of notes and handouts stand in no list: the document names them. Their styles are those of the first master.
    const about = kids(doc, T.documentAtom)[0];
    if (about && about.end - about.body >= 32) for (const [at, story] of [[24, "notes master"], [28, "handout master"]]) {
      const id = u32(data, about.body + at);
      if (!id || listing.has(id) || !places.has(id)) continue;
      listing.add(id); gap(); readSlide(id, story, [], chiefFonts, true);
    }

    // ---- Writing ----
    const le16 = n => [n & 255, n >>> 8 & 255], le32 = n => [n & 255, n >>> 8 & 255, n >>> 16 & 255, n >>> 24 & 255];
    const wideText = s => { const b = new Uint8Array(s.length * 2); for (let i = 0; i < s.length; i++) { b[2 * i] = s.charCodeAt(i); b[2 * i + 1] = s.charCodeAt(i) >> 8; } return b; };
    function join(parts) {
      const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
      let at = 0;
      for (const p of parts) { out.set(p, at); at += p.length; }
      return out;
    }
    const atom = (type, body, head = 0) => join([Uint8Array.from([...le16(head), ...le16(type), ...le32(body.length)]), body]);
    // The records of a text again: null takes one out.
    function rewrite(block, font, into) {
      // Where each old place now is, at the ends of the pieces.
      const place = new Map([[0, 0]]), n = block.text.length;
      let text = "";
      for (const p of block.pieces) { text += p.out != null && !p.fixed ? p.out : block.text.slice(p.from, p.to); place.set(p.to, text.length); }
      const now = p => p > n ? text.length + 1 : place.get(p) ?? text.length;
      into.set(block.letters, atom(T.chars, wideText(text)));
      const runs = [];
      for (const p of block.pieces) {
        const long = now(p.to) - now(p.from), old = runs.at(-1), turned = p.fixed && old?.run === p.run ? old.turned : p.out != null && !p.fixed && !!p.out.trim();
        if (!long) continue;
        if (old?.run === p.run && old.turned === turned) old.count += long; else runs.push({ run: p.run, turned, count: long, was: p.index });
      }
      // The end of the text counts as one letter more.
      if (runs.length) runs.at(-1).count++;
      const props = ({ run, turned, was }) => {
        if (!run.end) return turned ? [...le32(0x610000), ...le16(font), ...le16(font), ...le16(font)] : [0, 0, 0, 0];
        const b = [...data.subarray(run.at, run.end)];
        if (!turned) return b;
        // The font goes into three slots, as PowerPoint does for a run in one font: it takes the one of complex script,
        // which Khmer is drawn with, from the last of them. The slot for symbols keeps its own, unless it was the same.
        const symbol = run.symbol === was ? font : run.symbol;
        return [...le32((run.mask | 0x610000) >>> 0), ...b.slice(4, run.fontAt - run.at), ...le16(font), ...le16(font), ...le16(font),
          ...(run.symbol === null ? [] : le16(symbol)), ...b.slice(run.fontAt - run.at + 2 * bits(run.mask & 0xE10000))];
      };
      const old = block.paras.map(p => [...le32(now(Math.min(p.to, n + 1)) - now(p.from)), ...(p.end ? data.subarray(p.at, p.end) : [0, 0, 0, 0, 0, 0])]);
      const style = atom(T.style, Uint8Array.from([...old, ...runs.map(r => [...le32(r.count), ...props(r)])].flat()));
      const had = block.atoms.find(a => a.type === T.style);
      if (had) into.set(had, style); else into.set(block.letters, join([into.get(block.letters), style]));
      for (const a of block.atoms) {
        // Languages and spelling marks, counted in letters: PowerPoint makes them again.
        if (a.type === T.special) into.set(a, null);
        else if (MARKS.has(a.type) || a.type === T.link || a.type === T.bookmark) {
          const b = data.slice(a.at, a.end), ends = MARKS.has(a.type) ? 1 : 2;
          for (let k = 0; k < ends && 12 + 4 * k <= b.length; k++) b.set(le32(now(u32(b, 8 + 4 * k))), 8 + 4 * k);
          into.set(a, b);
        }
      }
    }
    function emit(r, into) {
      if (into.has(r)) return into.get(r) || new Uint8Array();
      if (!r.kids) return data.subarray(r.at, r.end);
      const inside = r.kids.map(k => emit(k, into));
      if (inside.every((b, i) => b.length === r.kids[i].end - r.kids[i].at && b.buffer === data.buffer)) return data.subarray(r.at, r.end);
      const body = join(inside);
      return join([data.subarray(r.at, r.at + 4), Uint8Array.from(le32(body.length)), body]);
    }
    async function save() {
      const changed = texts.filter(b => b.pieces.some(p => p.out != null && !p.fixed && p.out !== p.text));
      if (!changed.length) return bytes;
      const into = new Map();
      let font = [...fonts].find(([, f]) => f === REPLACEMENT)?.[0];
      if (font === undefined) {
        font = Math.max(-1, ...fonts.keys()) + 1;
        const body = new Uint8Array(68);
        body.set(wideText(REPLACEMENT).subarray(0, 62)); body[66] = 4;
        const list = fontList.kids.at(-1);
        // A record is added after the last of the list, the drawings of an embedded font included.
        into.set(list, join([data.subarray(list.at, list.end), atom(T.font, body, font << 4)]));
      }
      for (const b of changed) rewrite(b, font, into);
      const parts = [], placed = [];
      let at = 0;
      const add = b => { parts.push(b); at += b.length; return at - b.length; };
      // In the order they had. A number that leads nowhere is of a record taken out, and gets no place.
      for (const [id, from] of [...places].sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
        if (from + 8 > data.length || from + 8 + u32(data, from + 4) > data.length || !from && u16(data, 2) === 0) continue;
        // A slide or a page of notes that no list names was deleted, and is dropped as in any full save.
        if ((u16(data, from + 2) === T.slide || u16(data, from + 2) === T.notes) && !listing.has(id)) continue;
        placed.push([id, add(objects.has(id) ? emit(objects.get(id), into) : data.subarray(from, from + 8 + u32(data, from + 4)))]);
      }
      placed.sort((a, b) => a[0] - b[0]);
      // The directory: runs of numbers that follow one another, each with its places.
      const entries = [];
      for (let k = 0; k < placed.length;) {
        let n = 1;
        while (n < 4095 && placed[k + n]?.[0] === placed[k][0] + n) n++;
        entries.push(...le32(placed[k][0] | n << 20));
        for (let j = 0; j < n; j++) entries.push(...le32(placed[k + j][1]));
        k += n;
      }
      const directory = add(atom(T.directory, Uint8Array.from(entries))), newest = data.slice(last, last + 8 + u32(data, last + 4));
      newest.set(le32(0), 16); newest.set(le32(directory), 20);
      const here = add(newest);
      return file.replace("PowerPoint Document", join(parts), [["Current User", 16, Uint8Array.from(le32(here))]]);
    }
    return { pieces, save, slides: slides.length, warnings: [...warnings] };
  }

  const api = { read };
  root.KhmercodePPT = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
