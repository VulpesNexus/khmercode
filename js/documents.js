/*
 * Documents typed with legacy Khmer fonts, read and written back in their own format: Word (.docx), OpenDocument (.odt),
 * RTF, and plain text. A document names the font of every run of its text, so each font is converted by its own
 * layout: the layout its name stands for (Khmercode.layoutOfFont), else the one its text reads best in. A name that
 * stands for several layouts restricts the choice to them, and never forces a conversion: text that is not legacy text
 * (English set in a font named Battambang, say) is left as it is, as is text already in Unicode.
 *
 * Text never moves between runs, containers, or stories. Runs are joined only to compute the conversion (a word split
 * across runs is converted as one word), and each run gets back its own share of the result, so that formatting, links,
 * and tracked changes keep the text they had. Where a Khmer cluster crosses a run boundary (a vowel written before its
 * consonant, typed in another run), the whole cluster goes to the run nearest the boundary that can take it, and the
 * summary counts such clusters. These are never crossed: tracked insertions, deletions, and moves; hyperlinks and
 * fields; footnotes, endnotes, comments, text boxes, table cells, headers, and footers; bookmarks; and any change of
 * font. Text inside a tracked deletion is converted in place and stays deleted.
 *
 * Writing changes the text of the converted runs, and sets the replacement font on those runs only: a font is renamed
 * nowhere else, so text left unconverted keeps its font. Styles, the theme, and every part of a package that holds no
 * converted text are kept as they were, byte for byte.
 *
 * The converted text is set in REPLACEMENT, a font name and not an embedded font: a computer without that font shows
 * the text in another Khmer font, or as boxes where it has none.
 */
(function (root) {
  "use strict";
  const REPLACEMENT = "Khmer OS Battambang";
  const Zip = root.KhmercodeZip || (typeof require !== "undefined" ? require("./zip.js") : null);
  class DocError extends Error { constructor(kind, message, more) { super(message); this.kind = kind; Object.assign(this, more); } }

  // ---- Text as a legacy font holds it ----
  // Symbol fonts keep their characters in the private area F020 to F0FF, or as bytes: both are the characters the bytes
  // are in Windows-1252, which is how the layouts are keyed.
  const CP1252 = new TextDecoder("windows-1252").decode(Uint8Array.from({ length: 256 }, (_, i) => i));
  const legacyText = s => s.replace(/[\uF020-\uF0FF]/g, c => CP1252[c.charCodeAt(0) - 0xF000]);
  const xmlText = s => s.replace(/&(lt|gt|amp|quot|apos|#\d+|#x[0-9a-fA-F]+);/g, (m, e) => e === "lt" ? "<" : e === "gt" ? ">" : e === "amp" ? "&" : e === "quot" ? '"' : e === "apos" ? "'" : String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : +e.slice(1)));
  const escapeXml = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const escapeAttr = s => escapeXml(s).replace(/"/g, "&quot;");

  // ---- A small XML scanner: tags and the text between them, with their places in the source ----
  const TAG = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<!DOCTYPE[^>]*>|<(\/?)([A-Za-z_][\w:.-]*)((?:\s+[^\s=>/]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g;
  function* scan(xml) {
    TAG.lastIndex = 0;
    let at = 0, m;
    while ((m = TAG.exec(xml))) {
      if (m.index > at) yield { text: true, start: at, end: m.index };
      if (m[2]) yield { name: m[2], close: !!m[1], empty: !!m[4], attrs: m[3], start: m.index, end: TAG.lastIndex };
      at = TAG.lastIndex;
    }
    if (at < xml.length) yield { text: true, start: at, end: xml.length };
  }
  const attrsOf = s => { const o = {}; for (const m of (s || "").matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) o[m[1]] = xmlText(m[2] ?? m[3]); return o; };
  function setAttr(tag, name, value) {
    const re = new RegExp(`(\\s${name.replace(/[.:]/g, "\\$&")}\\s*=\\s*)("[^"]*"|'[^']*')`);
    return re.test(tag) ? tag.replace(re, `$1"${escapeAttr(value)}"`) : tag.replace(/\s*(\/?)>$/, ` ${name}="${escapeAttr(value)}"$1>`);
  }
  const dropAttr = (tag, name) => tag.replace(new RegExp(`\\s${name.replace(/[.:]/g, "\\$&")}\\s*=\\s*("[^"]*"|'[^']*')`), "");
  // Splices replacements [start, end, text] into a source; at one place, in the order given.
  function splice(src, edits) {
    edits = edits.map((e, i) => [...e, i]).sort((a, b) => a[0] - b[0] || a[3] - b[3]);
    let out = "", at = 0;
    for (const [s, e, t] of edits) { out += src.slice(at, s) + t; at = Math.max(at, e); }
    return out + src.slice(at);
  }

  // ---- Conversion of the pieces of text, whatever the format ----
  // A piece: { text, font, para, soft (no boundary between it and the piece before) }. Pieces of one paragraph, one
  // font, and no boundary are converted together, and each gets its own share: the text is cut at the pieces' own
  // boundaries where converting the two sides apart gives what converting them together does; elsewhere (a cluster
  // across the boundary) at the nearest place inside the word where it does. Returns the number of clusters so moved.
  function convertPieces(K, pieces, layoutOf, from = 0, until = pieces.length, state = { moved: 0 }) {
    let moved = 0, i = from;
    for (; i < until;) {
      const layout = pieces[i].fixed ? null : layoutOf(pieces[i].font);
      if (!layout) { pieces[i].out = null; i++; continue; }
      let j = i + 1;
      while (j < pieces.length && pieces[j].soft && !pieces[j].fixed && pieces[j].para === pieces[i].para && pieces[j].font === pieces[i].font) j++;
      const seg = pieces.slice(i, j), texts = seg.map(p => legacyText(p.text)), joined = texts.join("");
      const conv = s => s ? K.toUnicode(s, layout) : "";
      const wordAround = q => { let s = q, e = q; while (s > 0 && !/\s/.test(joined[s - 1])) s--; while (e < joined.length && !/\s/.test(joined[e])) e++; return [s, e]; };
      const clean = q => { const [s, e] = wordAround(q); return s === q || e === q || conv(joined.slice(s, q)) + conv(joined.slice(q, e)) === conv(joined.slice(s, e)); };
      const cuts = [0];
      let at = 0;
      for (let k = 0; k < seg.length - 1; k++) {
        at += texts[k].length;
        let q = at;
        if (!clean(q)) {
          const [s, e] = wordAround(q);
          q = s;                                              // the whole word, failing a closer place
          for (let d = 1; d < 12; d++) { if (q !== s) break; if (at - d > s && clean(at - d)) q = at - d; else if (at + d < e && clean(at + d)) q = at + d; }
          moved++;
        }
        cuts.push(Math.max(cuts[cuts.length - 1], q));
      }
      cuts.push(joined.length);
      seg.forEach((p, k) => { p.out = conv(joined.slice(cuts[k], cuts[k + 1])); });
      i = j;
    }
    state.moved += moved; state.next = i;
    return state.moved;
  }
  // The same, a few hundred pieces at a time, the page free in between, for a large document.
  async function convertPiecesAsync(K, pieces, layoutOf) {
    const state = { moved: 0, next: 0 };
    while (state.next < pieces.length) {
      convertPieces(K, pieces, layoutOf, state.next, Math.min(pieces.length, state.next + 400), state);
      await new Promise(r => setTimeout(r));
    }
    return state.moved;
  }

  // ---- Fonts: which layout each one is in ----
  // { layout, kind, rivals, candidates }. kind: "named" (by the font's name), "candidates" (the name stands for several
  // layouts and the text chose among them), or the kind of Khmercode.verdict for the text. A name never forces a
  // conversion: what the verdict calls no legacy text stays as it is, whatever the name.
  const CONVERTS = new Set(["likely", "close", "draft", "short", "mixed"]);
  // The share of known words above which a short text in a font named for one layout is converted (headers: 1.00; English: 0.50 or less).
  const NAMED_SHORT = 0.8;
  function decide(K, name, text) {
    const sample = text.length > 200000 ? text.slice(0, 200000) : text, legacy = legacyText(sample);
    if (!legacy.trim()) return { layout: null, kind: "empty", rivals: [], candidates: [] };
    const v = K.verdict(legacy), info = name ? K.fontInfo(name) : null, named = name ? K.layoutOfFont(name) : null;
    if (!CONVERTS.has(v.kind)) {
      // A font whose name gives one layout, and whose text is too short for the verdict (a header, a caption), is converted
      // when nearly all of what its layout reads is known Khmer: English typed in it reads as broken words (Word 2013, 2026-12-21).
      if (named && v.kind !== "unicode" && K.knownShare(K.toUnicode(legacy, named), 2) >= NAMED_SHORT)
        return { layout: named, kind: "named", rivals: [], candidates: [named] };
      return { layout: null, kind: v.kind, reason: v.reason, rivals: v.rivals, candidates: v.candidates };
    }
    if (named) return { layout: named, kind: "named", rivals: [], candidates: [named, ...v.candidates.filter(id => id !== named)] };
    if (info && info.layouts && info.layouts.length) {
      const only = new Set(info.layouts.filter(id => K.layouts.has(id)));
      const found = K.detect(legacy.slice(v.from || 0, (v.from || 0) + 1500), K.knownShare).filter(d => only.has(d.id) && d.score > 0);
      if (found.length) return { layout: found[0].id, kind: "candidates", rivals: found.slice(1, 3).map(d => d.id), candidates: found.map(d => d.id), ambiguous: info.ambiguous };
    }
    return { layout: v.layout, kind: v.kind, reason: v.reason, rivals: v.rivals, candidates: v.candidates };
  }

  // ---- Word (.docx) ----
  const W_PARTS = /^word\/(document|header\d*|footer\d*|footnotes|endnotes|comments)\.xml$/;
  const SLOTS = ["ascii", "hAnsi", "eastAsia", "cs"], THEMES = { ascii: "asciiTheme", hAnsi: "hAnsiTheme", eastAsia: "eastAsiaTheme", cs: "cstheme" };
  const fontsOf = attrs => { const a = attrsOf(attrs), o = {}; for (const s of SLOTS) { if (a["w:" + s] !== undefined) o[s] = a["w:" + s]; if (a["w:" + THEMES[s]] !== undefined) o[THEMES[s]] = a["w:" + THEMES[s]]; } if (a["w:hint"]) o.hint = a["w:hint"]; return o; };
  function docxStyles(xml) {
    const styles = new Map(), defaults = {};
    let cur = null, inDefaults = false;
    for (const t of scan(xml || "")) {
      if (t.text) continue;
      if (t.name === "w:rPrDefault") inDefaults = !t.close;
      else if (t.name === "w:style" && !t.close) { const a = attrsOf(t.attrs); cur = { id: a["w:styleId"], type: a["w:type"], isDefault: a["w:default"] === "1" || a["w:default"] === "true", fonts: {} }; styles.set(cur.id, cur); if (t.empty) cur = null; }
      else if (t.name === "w:style" && t.close) cur = null;
      else if (t.name === "w:basedOn" && cur) cur.basedOn = attrsOf(t.attrs)["w:val"];
      else if (t.name === "w:rFonts" && !t.close) Object.assign(inDefaults ? defaults : cur ? cur.fonts : {}, fontsOf(t.attrs));
    }
    return { styles, defaults, normal: [...styles.values()].find(s => s.type === "paragraph" && s.isDefault)?.id };
  }
  function docxTheme(xml) {
    const fonts = {};
    let group = null;
    for (const t of scan(xml || "")) {
      if (t.text) continue;
      if (t.name === "a:majorFont" || t.name === "a:minorFont") group = t.close ? null : t.name === "a:majorFont" ? "major" : "minor";
      else if (group && !t.close && /^a:(latin|ea|cs)$/.test(t.name)) fonts[group + t.name.slice(2)] = attrsOf(t.attrs).typeface || "";
    }
    return fonts;
  }
  const THEME_FONT = { majorAscii: "majorlatin", majorHAnsi: "majorlatin", majorEastAsia: "majorea", majorBidi: "majorcs", minorAscii: "minorlatin", minorHAnsi: "minorlatin", minorEastAsia: "minorea", minorBidi: "minorcs" };
  function docxFont(ctx, pStyle, rStyle, direct, flags, text) {
    const chain = (id, seen = new Set()) => { const s = ctx.styles.get(id); if (!s || seen.has(id)) return []; seen.add(id); return [...chain(s.basedOn, seen), s.fonts]; };
    const layers = [ctx.defaults, ...chain(pStyle || ctx.normal), ...chain(rStyle), direct || {}], slot = {};
    let hint = null;
    for (const l of layers) {
      for (const s of SLOTS) { if (l[THEMES[s]]) slot[s] = ctx.theme[THEME_FONT[l[THEMES[s]]]] || slot[s]; else if (l[s] !== undefined) slot[s] = l[s]; }
      if (l.hint) hint = l.hint;
    }
    // The slot Word draws these characters with: the complex-script one for a run marked so, the East Asian one where
    // the run asks for it, otherwise the ASCII one for ASCII characters and the high-ANSI one for the others. Where the
    // ASCII and high-ANSI fonts differ, the one a layout is known for is the one the text was typed in.
    if ((flags.cs || flags.rtl) && slot.cs) return slot.cs;
    if (hint === "eastAsia" && slot.eastAsia) return slot.eastAsia;
    const a = slot.ascii, h = slot.hAnsi, known = f => f && ctx.known(f);
    if (a && h && a !== h) return known(h) && !known(a) ? h : known(a) && !known(h) ? a : /[^\x00-\x7F]/.test(text) ? h : a;
    return a || h || slot.eastAsia || slot.cs || "";
  }
  // Elements that end a run of joined text: breaks and marks inside runs, and every container never crossed.
  const HARD_W = new Set(["w:tab", "w:br", "w:cr", "w:sym", "w:noBreakHyphen", "w:softHyphen", "w:fldChar", "w:instrText", "w:footnoteReference", "w:endnoteReference",
    "w:drawing", "w:object", "w:pict", "w:ptab", "w:commentReference", "mc:AlternateContent", "w:ins", "w:del", "w:moveFrom", "w:moveTo", "w:hyperlink",
    "w:fldSimple", "w:bookmarkStart", "w:bookmarkEnd", "w:commentRangeStart", "w:commentRangeEnd", "w:txbxContent", "w:tc", "w:sdt", "w:smartTag", "w:customXml"]);
  function docxPieces(xml, part, ctx) {
    const pieces = [], paras = [];
    let para = 0, run = null, runs = [], inRPr = 0, inT = null, hard = true, inPPr = false, rPr = null;
    for (const t of scan(xml)) {
      if (t.text) {
        if (inT && run) {
          pieces.push({ part, text: xmlText(xml.slice(t.start, t.end)), run, para: paras.length ? paras.at(-1).id : -1, soft: !hard, start: t.start, end: t.end, tag: inT });
          run.pieces.push(pieces.at(-1));
          hard = false;
        }
        continue;
      }
      const n = t.name;
      if (n === "w:p") {
        if (!t.close && !t.empty) paras.push({ id: ++para, style: null });
        else if (t.close) paras.pop();
        hard = true;
      } else if (n === "w:pPr") inPPr = !t.close && !t.empty;
      else if (n === "w:pStyle" && inPPr && paras.length) paras.at(-1).style = attrsOf(t.attrs)["w:val"];
      else if (n === "w:r") {
        if (!t.close && !t.empty) { run = { fonts: null, style: null, flags: {}, pStyle: paras.length ? paras.at(-1).style : null, openEnd: t.end, rPr: null, rFonts: null, children: [], pieces: [] }; runs.push(run); }
        else if (t.close) { runs.pop(); run = runs.at(-1) || null; }
      } else if (n === "w:rPr" && run) {
        if (!t.close && !t.empty) { inRPr++; if (inRPr === 1) run.rPr = { start: t.start, openEnd: t.end, end: null }; }
        else if (t.close) { if (inRPr === 1 && run.rPr) run.rPr.end = t.start; inRPr--; }
      } else if (run && inRPr === 1 && !t.close) {
        run.children.push(t);
        if (n === "w:rFonts") { run.fonts = fontsOf(t.attrs); run.rFonts = t; }
        else if (n === "w:rStyle") run.style = attrsOf(t.attrs)["w:val"];
        else if (n === "w:cs" || n === "w:rtl") { const v = attrsOf(t.attrs)["w:val"]; run.flags[n.slice(2)] = v !== "0" && v !== "false"; }
      } else if ((n === "w:t" || n === "w:delText") && run) {
        if (!t.close && !t.empty) inT = { start: t.start, end: t.end, attrs: t.attrs }; else inT = null;
      }
      if (HARD_W.has(n)) hard = true;
    }
    for (const p of pieces) p.font = docxFont(ctx, p.run.pStyle, p.run.style, p.run.fonts, p.run.flags, p.text);
    return pieces;
  }
  // The replacement font set on a run whose text was converted: in its rFonts (the slots that held the legacy font, and
  // the complex-script slot, which Word sets Khmer with), and bold, italic, and size given to complex script too.
  function docxRunEdits(xml, run, font) {
    const edits = [], rf = run.rFonts;
    if (rf) {
      const a = attrsOf(rf.attrs);
      let tag = xml.slice(rf.start, rf.end);
      for (const s of SLOTS) if (a["w:" + s] === font || !a["w:" + s] && (s === "ascii" || s === "hAnsi")) { tag = setAttr(tag, "w:" + s, REPLACEMENT); tag = dropAttr(tag, "w:" + THEMES[s]); }
      tag = setAttr(dropAttr(tag, "w:cstheme"), "w:cs", REPLACEMENT);
      edits.push([rf.start, rf.end, tag]);
    }
    const tag = `<w:rFonts w:ascii="${escapeAttr(REPLACEMENT)}" w:hAnsi="${escapeAttr(REPLACEMENT)}" w:cs="${escapeAttr(REPLACEMENT)}"/>`;
    if (!run.rPr) edits.push([run.openEnd, run.openEnd, `<w:rPr>${tag}</w:rPr>`]);
    else {
      if (!rf) { const st = run.children.find(c => c.name === "w:rStyle"); edits.push(st ? [st.end, st.end, tag] : [run.rPr.openEnd, run.rPr.openEnd, tag]); }
      const has = name => run.children.some(c => c.name === name), val = c => attrsOf(c.attrs)["w:val"];
      for (const c of run.children) {
        if (c.name === "w:b" && !has("w:bCs")) edits.push([c.end, c.end, "<w:bCs" + (val(c) ? ` w:val="${escapeAttr(val(c))}"` : "") + "/>"]);
        if (c.name === "w:i" && !has("w:iCs")) edits.push([c.end, c.end, "<w:iCs" + (val(c) ? ` w:val="${escapeAttr(val(c))}"` : "") + "/>"]);
        if (c.name === "w:sz" && !has("w:szCs")) edits.push([c.end, c.end, `<w:szCs w:val="${escapeAttr(val(c) || "")}"/>`]);
      }
    }
    return edits;
  }
  async function readDocx(zip, K) {
    const text = async name => { const e = zip.get(name); return e ? new TextDecoder().decode(await e.data()) : null; };
    if (!zip.get("word/document.xml")) throw new DocError("corrupt", "no word/document.xml");
    const parts = new Map();
    for (const e of zip.entries) if (W_PARTS.test(e.name)) parts.set(e.name, await text(e.name));
    const st = docxStyles(await text("word/styles.xml"));
    const ctx = { ...st, theme: docxTheme(await text("word/theme/theme1.xml")), known: f => !!K.fontInfo(f) };
    const pieces = [];
    const order = n => n === "word/document.xml" ? 0 : /header|footer/.test(n) ? 1 : 2;
    for (const [name, xml] of [...parts].sort((a, b) => order(a[0]) - order(b[0]))) pieces.push(...docxPieces(xml, name, ctx).map(p => Object.assign(p, { para: name + ":" + p.para })));
    return {
      pieces,
      async save() {
        const replaced = new Map();
        for (const [name, xml] of parts) {
          const edits = [], runs = new Set();
          for (const p of pieces) {
            if (p.part !== name || p.out == null) continue;
            edits.push([p.start, p.end, escapeXml(p.out)]);
            if (/^\s|\s$/.test(p.out) && !/xml:space/.test(p.tag.attrs)) edits.push([p.tag.start, p.tag.end, setAttr(xml.slice(p.tag.start, p.tag.end), "xml:space", "preserve")]);
            if (p.out.trim()) runs.add(p.run);
          }
          for (const r of runs) edits.push(...docxRunEdits(xml, r, r.pieces[0].font));
          if (edits.length) replaced.set(name, new TextEncoder().encode(splice(xml, edits)));
        }
        return Zip.write(zip, replaced);
      }
    };
  }

  // ---- OpenDocument (.odt) ----
  function odtFaces(xml) {
    const faces = new Map();
    for (const t of scan(xml || "")) if (!t.text && !t.close && t.name === "style:font-face") { const a = attrsOf(t.attrs); faces.set(a["style:name"], (a["svg:font-family"] || a["style:name"] || "").replace(/^['"]|['"]$/g, "")); }
    return faces;
  }
  function odtStyles(xml, into) {
    let cur = null;
    for (const t of scan(xml || "")) {
      if (t.text) continue;
      if ((t.name === "style:style" || t.name === "style:default-style") && !t.close) {
        const a = attrsOf(t.attrs);
        cur = { name: t.name === "style:default-style" ? "default:" + a["style:family"] : a["style:name"], parent: a["style:parent-style-name"], kind: a["style:family"] };
        into.set(cur.name, cur);
        if (t.empty) cur = null;
      } else if ((t.name === "style:style" || t.name === "style:default-style") && t.close) cur = null;
      else if (cur && t.name === "style:text-properties" && !t.close) {
        const a = attrsOf(t.attrs);
        if (a["style:font-name"]) cur.face = a["style:font-name"];
        if (a["fo:font-family"]) cur.family = a["fo:font-family"].replace(/^['"]|['"]$/g, "");
        for (const k of ["fo:font-size", "fo:font-weight", "fo:font-style"]) if (a[k]) cur[k] = a[k];
      }
    }
  }
  const TEXT_O = /^(text:p|text:h|text:span|text:a)$/;
  const HARD_O = new Set(["text:tab", "text:line-break", "text:note", "draw:frame", "text:note-citation", "office:annotation", "office:annotation-end", "text:a", "text:change-start",
    "text:change-end", "text:change", "text:bookmark", "text:bookmark-start", "text:bookmark-end", "text:soft-page-break", "text:s"]);
  function odtPieces(xml, part, ctx) {
    const pieces = [], stack = [];
    let para = 0, hard = true, skip = 0;
    const look = key => {
      for (let k = stack.length - 1; k >= 0; k--) {
        for (let s = ctx.styles.get(stack[k].style), seen = 0; s && seen < 20; s = ctx.styles.get(s.parent), seen++) {
          if (key === "font") { if (s.family) return s.family; if (s.face) return ctx.faces.get(s.face) || s.face; }
          else if (s[key]) return s[key];
        }
        if (stack[k].para) break;
      }
      const d = ctx.styles.get("default:paragraph");
      return !d ? "" : key === "font" ? d.family || ctx.faces.get(d.face) || d.face || "" : d[key] || "";
    };
    for (const t of scan(xml)) {
      if (t.text) {
        if (!skip && stack.length && TEXT_O.test(stack.at(-1).name)) {
          const text = xmlText(xml.slice(t.start, t.end));
          if (text) {
            pieces.push({ part, text, font: look("font"), size: look("fo:font-size"), weight: look("fo:font-weight"), slant: look("fo:font-style"), para: part + ":" + stack.filter(s => s.para).at(-1)?.id, soft: !hard, start: t.start, end: t.end });
            hard = false;
          }
        }
        continue;
      }
      const n = t.name;
      if (n === "text:note-citation") { if (!t.empty) skip += t.close ? -1 : 1; hard = true; continue; }
      if (TEXT_O.test(n)) {
        if (!t.close && !t.empty) stack.push({ name: n, style: attrsOf(t.attrs)["text:style-name"], para: n === "text:p" || n === "text:h", id: ++para });
        else if (t.close) stack.pop();
        if (n !== "text:span") hard = true;
      } else if (HARD_O.has(n)) hard = true;
    }
    return pieces;
  }
  // The converted text of a text node is wrapped in a span of an automatic style that sets the replacement font, for
  // Western and complex script alike, with the size, weight, and slant the text had: nothing else changes.
  async function readOdt(zip) {
    const text = async name => { const e = zip.get(name); return e ? new TextDecoder().decode(await e.data()) : null; };
    const content = await text("content.xml");
    if (content === null) throw new DocError("corrupt", "no content.xml");
    const stylesXml = await text("styles.xml");
    const ctx = { faces: new Map([...odtFaces(stylesXml), ...odtFaces(content)]), styles: new Map() };
    odtStyles(stylesXml, ctx.styles); odtStyles(content, ctx.styles);
    const parts = new Map([["content.xml", content], ...(stylesXml ? [["styles.xml", stylesXml]] : [])]);
    const pieces = [...odtPieces(content, "content.xml", ctx), ...(stylesXml ? odtPieces(stylesXml, "styles.xml", ctx) : [])];
    return {
      pieces,
      async save() {
        const replaced = new Map();
        for (const [name, xml] of parts) {
          const edits = [], styles = new Map(), prefix = name === "content.xml" ? "KcU" : "KcUs";
          for (const p of pieces) {
            if (p.part !== name || p.out == null) continue;
            if (!p.out.trim()) { edits.push([p.start, p.end, odtEscape(p.out)]); continue; }
            const key = [p.size, p.weight, p.slant].join("|");
            if (!styles.has(key)) styles.set(key, prefix + (styles.size + 1));
            edits.push([p.start, p.end, `<text:span text:style-name="${styles.get(key)}">${odtEscape(p.out)}</text:span>`]);
          }
          if (!edits.length) continue;
          const props = key => { const [size, weight, slant] = key.split("|"); let s = ""; for (const [k, v] of [["font-size", size], ["font-weight", weight], ["font-style", slant]]) if (v) s += ` fo:${k}="${v}" style:${k}-complex="${v}" style:${k}-asian="${v}"`; return s; };
          const defs = [...styles].map(([key, n]) => `<style:style style:name="${n}" style:family="text"><style:text-properties style:font-name="${escapeAttr(REPLACEMENT)}" style:font-name-asian="${escapeAttr(REPLACEMENT)}" style:font-name-complex="${escapeAttr(REPLACEMENT)}"${props(key)}/></style:style>`).join("");
          const face = `<style:font-face style:name="${escapeAttr(REPLACEMENT)}" svg:font-family="&apos;${escapeAttr(REPLACEMENT)}&apos;"/>`;
          const has = re => re.exec(xml);
          let m;
          if ((m = has(/<office:automatic-styles\s*\/>/))) edits.push([m.index, m.index + m[0].length, `<office:automatic-styles>${defs}</office:automatic-styles>`]);
          else if ((m = has(/<\/office:automatic-styles>/))) edits.push([m.index, m.index, defs]);
          else if ((m = has(/<office:(body|master-styles)[\s>]/))) edits.push([m.index, m.index, `<office:automatic-styles>${defs}</office:automatic-styles>`]);
          if (![...ctx.faces.keys()].includes(REPLACEMENT)) {
            if ((m = has(/<office:font-face-decls\s*\/>/))) edits.push([m.index, m.index + m[0].length, `<office:font-face-decls>${face}</office:font-face-decls>`]);
            else if ((m = has(/<\/office:font-face-decls>/))) edits.push([m.index, m.index, face]);
            else if ((m = has(/<office:(automatic-styles|styles|body|master-styles)[\s>/]/))) edits.push([m.index, m.index, `<office:font-face-decls>${face}</office:font-face-decls>`]);
          }
          replaced.set(name, new TextEncoder().encode(splice(xml, edits)));
        }
        return Zip.write(zip, replaced);
      }
    };
  }
  // Text for ODF: runs of spaces after the first are written as <text:s/>, which ODF does not collapse.
  const odtEscape = s => escapeXml(s).replace(/ {2,}/g, m => " " + `<text:s text:c="${m.length - 1}"/>`);

  // ---- RTF ----
  // A tokenizer, character by character: groups, control words with their parameter and the space that ends them,
  // control symbols, \'hh, \uN with \ucN fallback characters, and \binN, whose N bytes are data and never text.
  // Destinations whose text is the document's own each form a story of their own (body, footnote, header, comment, text
  // box, the Unicode copy \ud of a \upr pair), and text never moves from one to another.
  const SKIP_RTF = new Set(["fonttbl", "colortbl", "stylesheet", "info", "pict", "object", "objdata", "themedata", "colorschememapping", "latentstyles", "datastore", "xmlnstbl",
    "listtable", "listoverridetable", "rsidtbl", "generator", "fldinst", "filetbl", "revtbl", "pgdsctbl", "mmathPr", "listtext", "pntext", "pntxta", "pntxtb", "bkmkstart",
    "bkmkend", "template", "operator", "title", "author", "atnid", "atnauthor", "atntime", "atnref", "atndate", "atnicn", "sp", "sn", "sv", "shprslt", "nonshppict", "falt", "panose"]);
  const STORY_RTF = new Set(["footnote", "header", "headerl", "headerr", "headerf", "footer", "footerl", "footerr", "footerf", "annotation", "shptxt", "ud", "upr", "txe", "xe", "tc"]);
  const READ_STARRED = new Set(["annotation", "ud", "shptxt"]);
  const HARD_RTF = new Set(["par", "sect", "page", "line", "cell", "row", "tab", "column", "lbr", "nestcell", "nestrow", "chftn", "chatn", "field", "fldrslt", "-", "_", "~", "bkmkstart", "bkmkend"]);
  const SYMBOL_RTF = { lquote: "\u2018", rquote: "\u2019", ldblquote: "\u201C", rdblquote: "\u201D", bullet: "\u2022", endash: "\u2013", emdash: "\u2014",
    enspace: "\u2002", emspace: "\u2003", qmspace: "\u2005", zwj: "\u200D", zwnj: "\u200C", ltrmark: "\u200E", rtlmark: "\u200F" };
  function readRtf(bytes) {
    let src = "";
    for (let i = 0; i < bytes.length; i += 8192) src += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    if (!/^\s*\{\\rtf/.test(src)) throw new DocError("corrupt", "not RTF");
    const fonts = new Map(), pieces = [];
    let state = { font: null, uc: 1, skip: false, table: null, story: 0, deleted: false }, stack = [], deff = null, para = 0, stories = 0;
    let hard = true, pending = null, skipChars = 0, fontEntry = null, firstInGroup = false, tableEnd = -1, depth = 0, tableDepth = -1;
    const uprs = [];
    const flush = () => { if (pending) { pieces.push(pending); pending = null; } };
    const where = () => state.story + ":" + para;
    const add = (ch, start, end) => {
      if (state.skip || state.table) return;
      if (skipChars > 0) { skipChars--; if (pending && pending.end === start) pending.end = end; return; }
      if (pending && pending.font === state.font && pending.end === start && pending.deleted === state.deleted && pending.para === where()) { pending.text += ch; pending.end = end; return; }
      if (pending && (pending.deleted !== state.deleted || pending.para !== where())) hard = true;
      flush();
      pending = { text: ch, font: state.font, para: where(), soft: !hard, start, end, deleted: state.deleted, upr: state.upr, ud: state.ud };
      hard = false;
    };
    const n = src.length;
    let i = 0;
    while (i < n) {
      const c = src[i], start = i;
      if (c === "{") { stack.push(state); state = { ...state, open: i, owns: false }; firstInGroup = true; depth++; i++; continue; }
      if (c === "}") {
        if (depth === tableDepth) { tableEnd = i; tableDepth = -1; }
        const was = state;
        if (was.owns && was.upr) was.upr.end = i + 1;
        state = stack.pop() || state; depth--;
        if (was.story !== state.story) { flush(); hard = true; }
        firstInGroup = false; i++; continue;
      }
      if (c === "\r" || c === "\n") { i++; continue; }
      if (c !== "\\") {
        let j = i;
        while (j < n && src[j] !== "\\" && src[j] !== "{" && src[j] !== "}" && src[j] !== "\r" && src[j] !== "\n") j++;
        const run = src.slice(i, j);
        firstInGroup = false;
        if (state.table === "entry" && fontEntry && !state.skip) {
          const semi = run.indexOf(";");
          if (fontEntry.nameStart < 0) fontEntry.nameStart = i;
          if (semi >= 0) { fontEntry.name += run.slice(0, semi); fontEntry.nameEnd = i + semi; fonts.set(fontEntry.id, { ...fontEntry, name: fontEntry.name.trim() }); state.table = "table"; }
          else fontEntry.name += run;
        } else for (let k = 0; k < run.length; k++) add(CP1252[run.charCodeAt(k) & 0xFF], i + k, i + k + 1);
        i = j; continue;
      }
      // A backslash: a control word, \'hh, or a control symbol.
      const d = src[i + 1];
      if (d === "'") { const h = parseInt(src.substr(i + 2, 2), 16); i += 4; firstInGroup = false; if (!isNaN(h)) add(CP1252[h], start, i); continue; }
      if (!/[a-zA-Z]/.test(d || "")) {
        i += 2; const sym = d;
        if (sym === "*") { state.skip = true; state.starred = true; continue; }
        firstInGroup = false;
        if (sym === "~") add("\u00A0", start, i); else if (sym === "\\" || sym === "{" || sym === "}") add(sym, start, i);
        else if (HARD_RTF.has(sym)) { flush(); hard = true; }
        continue;
      }
      let j = i + 1;
      while (j < n && j - i <= 32 && /[a-zA-Z]/.test(src[j])) j++;
      const w = src.slice(i + 1, j);
      let v = null;
      const num = /^-?\d{1,10}/.exec(src.slice(j, j + 11));
      if (num) { v = +num[0]; j += num[0].length; }
      if (src[j] === " ") j++;
      i = j;
      if (w === "bin") { i += Math.max(0, v || 0); firstInGroup = false; continue; }      // raw bytes: data, not text
      const first = firstInGroup;
      firstInGroup = false;
      if (first && STORY_RTF.has(w) && (!state.starred || READ_STARRED.has(w))) {
        flush(); hard = true; state.skip = false; state.starred = false; state.story = ++stories;
        // \upr holds one text twice, in ANSI and, in \ud, in Unicode: the two are written back as one (below).
        if (w === "upr") { state.upr = { start: state.open, end: -1 }; state.owns = true; uprs.push(state.upr); }
        if (w === "ud") state.ud = true;
      } else if (first && SKIP_RTF.has(w)) state.skip = true;
      if (w === "fonttbl") { state.table = "table"; state.skip = false; tableDepth = depth; continue; }
      if (state.table && w === "f") { state.table = "entry"; fontEntry = { id: v, name: "", nameStart: -1, nameEnd: -1, at: start }; continue; }
      if (state.table === "entry" && w === "fcharset" && fontEntry) { fontEntry.charset = v; continue; }
      if (state.table) continue;
      if (w === "f") state.font = v;
      else if (w === "deff") deff = v;
      else if (w === "plain") { state.font = deff; state.deleted = false; }
      else if (w === "uc") state.uc = v;
      else if (w === "deleted") { state.deleted = v !== 0; }
      else if (w === "u") { const code = v < 0 ? v + 65536 : v; add(String.fromCharCode(code), start, i); if (!state.skip && !state.table) skipChars = state.uc; }
      else if (SYMBOL_RTF[w]) add(SYMBOL_RTF[w], start, i);
      else if (HARD_RTF.has(w)) { flush(); hard = true; if (w === "par" || w === "sect" || w === "row" || w === "cell" || w === "nestcell") para++; }
    }
    flush();
    for (const p of pieces) { p.fontId = p.font ?? deff; p.font = fonts.get(p.fontId)?.name || ""; }
    return {
      pieces,
      // The converted text of each piece in a group of its own that sets a new font entry for the replacement font, so
      // that the entries of the legacy fonts, and the text left in them, stay as they were.
      async save() {
        const edits = [], used = pieces.some(p => p.out != null && p.out.trim());
        const id = Math.max(-1, ...fonts.keys()) + 1;
        const escape = t => [...t].map(c => c === "\\" || c === "{" || c === "}" ? "\\" + c : c.charCodeAt(0) < 0x80 ? c : `\\u${c.charCodeAt(0) > 32767 ? c.charCodeAt(0) - 65536 : c.charCodeAt(0)}?`).join("");
        // The complex-script font is set as Word writes it (\rtlch\fcs1 \afN \ltrch\fcs0): a bare \afN inside a tracked
        // change makes Word 2013 drop the change and keep its text as ordinary text (Word 2013, 2026-12-21).
        const wrap = t => t ? `{\\rtlch\\fcs1 \\af${id} \\ltrch\\fcs0 \\f${id}\\uc1 ${escape(t)}}` : "";
        // A \upr group whose text was all converted becomes that text alone: Word 2013 shows both copies of a \upr in the
        // body, and the Unicode one as question marks (Word 2013, 2026-12-21).
        const whole = new Set();
        for (const u of uprs) {
          const inside = pieces.filter(p => p.upr === u), chosen = inside.some(p => p.ud) ? inside.filter(p => p.ud) : inside;
          if (u.end < 0 || !chosen.length || !chosen.every(p => p.out != null)) continue;
          edits.push([u.start, u.end, wrap(chosen.map(p => p.out).join(""))]);
          for (const p of inside) whole.add(p);
        }
        for (const p of pieces) if (p.out != null && !whole.has(p))
          edits.push([p.start, p.end, wrap(p.out)]);
        if (used && tableEnd >= 0) edits.push([tableEnd, tableEnd, `{\\f${id}\\fnil\\fcharset0 ${REPLACEMENT};}`]);
        return new Uint8Array([...splice(src, edits)].map(c => c.charCodeAt(0) & 0xFF));
      }
    };
  }

  // ---- Plain text ----
  function readText(text) {
    const pieces = [{ text, font: "", para: 0, soft: false, start: 0, end: text.length }];
    return { pieces, plain: true, async save() { return new TextEncoder().encode("\uFEFF" + (pieces[0].out ?? text)); } };
  }

  // ---- Opening a document ----
  const starts = (b, ...xs) => xs.every((x, i) => b[i] === x);
  const ext = name => ((name.match(/\.([^.]+)$/) || [])[1] || "").toLowerCase();
  function holds(bytes, text) {
    const pat = new Uint8Array([...text].flatMap(c => [c.charCodeAt(0), 0]));
    outer: for (let i = 0; i + pat.length <= bytes.length; i++) {
      if (bytes[i] !== pat[0]) continue;
      for (let k = 1; k < pat.length; k++) if (bytes[i + k] !== pat[k]) continue outer;
      return true;
    }
    return false;
  }
  // What a file is, by its first bytes and, for a package, by the parts it holds; its name only where the bytes say
  // nothing: docx, odt, rtf, text, or the kind of a file that is not read (doc, password, pdf, zip).
  function kindOf(bytes, name) {
    const e = ext(name);
    if (starts(bytes, 0x50, 0x4B, 0x03, 0x04) || starts(bytes, 0x50, 0x4B, 0x05, 0x06)) {
      try {
        const zip = Zip.read(bytes);
        if (zip.get("word/document.xml")) return "docx";
        if (zip.get("content.xml") && zip.get("mimetype")) return "odt";
      } catch { return e === "odt" ? "odt" : e === "docx" || e === "docm" || e === "dotx" ? "docx" : "zip"; }
      return "zip";
    }
    if (starts(bytes, 0xD0, 0xCF, 0x11, 0xE0)) return holds(bytes, "EncryptedPackage") || holds(bytes, "EncryptionInfo") ? "password" : "doc";
    if (starts(bytes, 0x7B, 0x5C, 0x72, 0x74, 0x66)) return "rtf";
    if (starts(bytes, 0x25, 0x50, 0x44, 0x46)) return "pdf";
    return e === "doc" ? "doc" : e === "pdf" ? "pdf" : "text";
  }
  async function open(K, bytes, name, decodeText) {
    const kind = kindOf(bytes, name);
    let doc;
    if (kind === "docx" || kind === "odt") {
      let zip;
      try { zip = Zip.read(bytes); } catch (e) { throw new DocError("corrupt", e.message); }
      if (zip.entries.some(e => e.encrypted)) throw new DocError("password", "encrypted entries");
      if (kind === "odt" && zip.get("META-INF/manifest.xml")) {
        const manifest = new TextDecoder().decode(await zip.get("META-INF/manifest.xml").data());
        if (/manifest:encryption-data/.test(manifest)) throw new DocError("password", "encrypted OpenDocument");
      }
      try { doc = kind === "docx" ? await readDocx(zip, K) : await readOdt(zip); }
      catch (e) { throw e instanceof DocError ? e : new DocError(e.kind === "password" ? "password" : "corrupt", e.message); }
    } else if (kind === "rtf") doc = readRtf(bytes);
    else if (kind === "text") {
      const read = decodeText(bytes);
      if (!read) throw new DocError("nottext", "no text");
      doc = readText(read.text); doc.encoding = read.encoding;
    } else throw new DocError(kind === "password" ? "password" : "unsupported", kind, { format: kind });
    doc.format = kind;
    const fonts = new Map();
    for (const p of doc.pieces) {
      if (p.fixed) continue;
      const f = fonts.get(p.font) || fonts.set(p.font, { name: p.font, chars: 0, parts: [] }).get(p.font);
      f.chars += p.text.length;
      if (f.chars < 400000) f.parts.push(p.text);
    }
    for (const f of fonts.values()) { f.text = f.parts.join("\n"); delete f.parts; f.decision = decide(K, f.name, f.text); f.layout = f.decision.layout; await new Promise(r => setTimeout(r)); }
    doc.fonts = [...fonts.values()].sort((a, b) => b.chars - a.chars);
    // Converts with the layout now chosen for each font (null leaves a font as it is); gives the text for a preview.
    doc.convert = () => {
      const lay = new Map(doc.fonts.map(f => [f.name, f.layout || null]));
      doc.moved = convertPieces(K, doc.pieces, f => lay.get(f) || null);
      let out = "", para = null;
      for (const p of doc.pieces) { if (para !== null && p.para !== para) out += "\n"; para = p.para; out += p.out ?? p.text; }
      return out;
    };
    doc.convertAsync = async () => {
      const lay = new Map(doc.fonts.map(f => [f.name, f.layout || null]));
      doc.moved = await convertPiecesAsync(K, doc.pieces, f => lay.get(f) || null);
      let out = "", para = null;
      for (const p of doc.pieces) { if (para !== null && p.para !== para) out += "\n"; para = p.para; out += p.out ?? p.text; }
      return out;
    };
    doc.write = async () => { await doc.convertAsync(); return doc.save(); };
    doc.outputName = name.replace(/(\.[^.]+)?$/, m => "-unicode" + (kind === "text" ? ".txt" : m || "." + kind));
    return doc;
  }

  const api = { open, kindOf, decide, convertPieces, legacyText, scan, REPLACEMENT, DocError };
  root.KhmercodeDocuments = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
