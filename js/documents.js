/*
 * Documents typed with legacy Khmer fonts, read and written back in their own format: Word (.docx), OpenDocument (.odt),
 * RTF, and plain text. A document names the font of every run of its text, so each font is converted by its own
 * layout: the layout its name stands for (Khmercode.layoutOfFont), else the one its text reads best in (detection,
 * restricted to the layouts the name may stand for where it is ambiguous). Fonts that are not legacy Khmer fonts are
 * left alone, as is text already in Unicode.
 *
 * Writing replaces the text of the converted runs and the name of their font, and nothing else: styles, tables,
 * footnotes, headers and footers, images, fields, tracked changes, and every part of a package that holds no converted
 * text are kept as they were, byte for byte. Text that a document splits into several runs inside a word is joined
 * before it is converted, and put back into the first of those runs.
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
  // A start tag with an attribute set, or added.
  function setAttr(tag, name, value) {
    const re = new RegExp(`(\\s${name.replace(/[.:]/g, "\\$&")}\\s*=\\s*)("[^"]*"|'[^']*')`);
    return re.test(tag) ? tag.replace(re, `$1"${escapeAttr(value)}"`) : tag.replace(/\s*(\/?)>$/, ` ${name}="${escapeAttr(value)}"$1>`);
  }
  const dropAttr = (tag, name) => tag.replace(new RegExp(`\\s${name.replace(/[.:]/g, "\\$&")}\\s*=\\s*("[^"]*"|'[^']*')`), "");
  // Splices replacements [start, end, text] into a source.
  function splice(src, edits) {
    edits.sort((a, b) => a[0] - b[0]);
    let out = "", at = 0;
    for (const [s, e, t] of edits) { out += src.slice(at, s) + t; at = e; }
    return out + src.slice(at);
  }

  // ---- Conversion of the pieces of text, whatever the format ----
  // A piece: { text, font, para, soft (joined to the piece before it, with no break between), write (out => edits) }.
  // Pieces of one paragraph, one layout, and no break between are converted together; they are cut where a piece ends
  // or starts with a space the layout keeps as a space, and each part goes into its first piece.
  function convertPieces(K, pieces, layoutOf) {
    let i = 0;
    while (i < pieces.length) {
      const layout = layoutOf(pieces[i].font);
      if (!layout) { pieces[i].out = null; i++; continue; }
      const table = K.layouts.get(layout).table, keeps = c => /\s/.test(c) && (table[c] === undefined || /^\s$/.test(table[c]));
      let j = i + 1;
      while (j < pieces.length && pieces[j].soft && pieces[j].para === pieces[i].para && layoutOf(pieces[j].font) === layout) j++;
      let start = i;
      for (let k = i + 1; k <= j; k++) {
        const clean = k === j || keeps(pieces[k - 1].text.slice(-1)) || keeps(pieces[k].text[0] || "");
        if (!clean) continue;
        const joined = pieces.slice(start, k).map(p => p.text).join(""), out = K.toUnicode(legacyText(joined), layout);
        // Into the first piece that can take text (spaces written as an element cannot).
        const first = pieces.slice(start, k).findIndex(p => !p.fixed);
        for (let n = start; n < k; n++) pieces[n].out = first >= 0 && n === start + first ? out : pieces[n].fixed ? pieces[n].text : "";
        start = k;
      }
      i = j;
    }
  }

  // ---- Fonts: which layout each one is in ----
  // The decision for a font: { layout, kind, rivals, candidates }. kind: "named" (by the font's name), "candidates" (the
  // name stands for several layouts, the text chose among them), a kind of Khmercode.verdict for the text, or "none".
  function decide(K, name, text) {
    const sample = text.length > 200000 ? text.slice(0, 200000) : text, legacy = legacyText(sample);
    if (!legacy.trim()) return { layout: null, kind: "empty", rivals: [], candidates: [] };
    if (K.isKhmerUnicode(legacy)) return { layout: null, kind: "unicode", rivals: [], candidates: [] };
    const info = name ? K.fontInfo(name) : null, named = name ? K.layoutOfFont(name) : null;
    if (named) return { layout: named, kind: "named", rivals: [], candidates: [named] };
    if (info && info.layouts && info.layouts.length) {
      const only = new Set(info.layouts.filter(id => K.layouts.has(id)));
      const found = K.detect(legacy.slice(0, 1500), K.knownShare).filter(d => only.has(d.id) && d.score > 0);
      if (found.length) return { layout: found[0].id, kind: "candidates", rivals: found.slice(1, 3).map(d => d.id), candidates: found.map(d => d.id), ambiguous: info.ambiguous };
    }
    const v = K.verdict(legacy);
    const converts = ["likely", "close", "draft", "short", "mixed"].includes(v.kind);
    return { layout: converts ? v.layout : null, kind: v.kind, reason: v.reason, rivals: v.rivals, candidates: v.candidates };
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
      if ((t.name === "a:majorFont" || t.name === "a:minorFont")) group = t.close ? null : t.name === "a:majorFont" ? "major" : "minor";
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
  const HARD_W = new Set(["w:tab", "w:br", "w:cr", "w:sym", "w:fldChar", "w:instrText", "w:footnoteReference", "w:endnoteReference", "w:drawing", "w:object", "w:pict", "w:ptab", "w:commentReference", "mc:AlternateContent"]);
  function docxPieces(xml, part, ctx) {
    const pieces = [], paraStyles = [];
    let para = 0, run = null, runs = [], inRPr = 0, inT = null, hard = true, inPPr = false;
    for (const t of scan(xml)) {
      if (t.text) {
        if (inT && run) {
          const text = xmlText(xml.slice(t.start, t.end));
          pieces.push({ part, text, run, para: paraStyles.length ? paraStyles.at(-1).id : -1, soft: !hard, start: t.start, end: t.end, tag: inT });
          hard = false;
        }
        continue;
      }
      const n = t.name;
      if (n === "w:p") {
        if (!t.close && !t.empty) paraStyles.push({ id: ++para, style: null });
        else if (t.close) paraStyles.pop();
        hard = true;
      } else if (n === "w:pPr") inPPr = !t.close && !t.empty;
      else if (n === "w:pStyle" && inPPr && paraStyles.length) paraStyles.at(-1).style = attrsOf(t.attrs)["w:val"];
      else if (n === "w:r") {
        if (!t.close && !t.empty) { run = { fonts: null, style: null, flags: {}, pStyle: paraStyles.length ? paraStyles.at(-1).style : null }; runs.push(run); }
        else if (t.close) { runs.pop(); run = runs.at(-1) || null; }
      } else if (n === "w:rPr" && run) inRPr += t.close ? -1 : t.empty ? 0 : 1;
      else if (run && inRPr === 1 && !t.close) {
        if (n === "w:rFonts") run.fonts = fontsOf(t.attrs);
        else if (n === "w:rStyle") run.style = attrsOf(t.attrs)["w:val"];
        else if (n === "w:cs" || n === "w:rtl") { const v = attrsOf(t.attrs)["w:val"]; run.flags[n.slice(2)] = v !== "0" && v !== "false"; }
      } else if ((n === "w:t" || n === "w:delText") && run) {
        if (!t.close && !t.empty) inT = { start: t.start, end: t.end, attrs: t.attrs };
        else inT = null;
      } else if (HARD_W.has(n) && !t.close) hard = true;
    }
    for (const p of pieces) p.font = docxFont(ctx, p.run.pStyle, p.run.style, p.run.fonts, p.run.flags, p.text);
    return pieces;
  }
  // The runs' and styles' fonts renamed: every font slot naming a converted font now names the replacement, the
  // complex-script slot (Word sets Khmer with it) too, and bold, italic, and size are given to complex script as well.
  function docxRename(xml, converted, everywhere) {
    const edits = [];
    let rPr = null, depth = 0;
    const toks = [...scan(xml)];
    for (let k = 0; k < toks.length; k++) {
      const t = toks[k];
      if (t.text) continue;
      if (t.name === "w:rPr") {
        if (!t.close && !t.empty) { depth++; if (depth === 1) rPr = { renamed: false, children: [] }; }
        else if (t.close) {
          if (depth === 1 && rPr && (rPr.renamed || everywhere)) {
            const has = n => rPr.children.some(c => c.name === n);
            for (const c of rPr.children) {
              if (c.name === "w:b" && !has("w:bCs")) edits.push([c.end, c.end, "<w:bCs" + (attrsOf(c.attrs)["w:val"] ? ` w:val="${escapeAttr(attrsOf(c.attrs)["w:val"])}"` : "") + "/>"]);
              if (c.name === "w:i" && !has("w:iCs")) edits.push([c.end, c.end, "<w:iCs" + (attrsOf(c.attrs)["w:val"] ? ` w:val="${escapeAttr(attrsOf(c.attrs)["w:val"])}"` : "") + "/>"]);
              if (c.name === "w:sz" && !has("w:szCs")) edits.push([c.end, c.end, `<w:szCs w:val="${escapeAttr(attrsOf(c.attrs)["w:val"] || "")}"/>`]);
            }
          }
          depth--; if (!depth) rPr = null;
        }
        continue;
      }
      if (rPr && depth === 1 && !t.close) rPr.children.push(t);
      if (t.name === "w:rFonts" && !t.close) {
        const a = attrsOf(t.attrs);
        if (!SLOTS.some(s => converted.has(a["w:" + s]))) continue;
        let tag = xml.slice(t.start, t.end);
        for (const s of SLOTS) if (converted.has(a["w:" + s])) { tag = setAttr(tag, "w:" + s, REPLACEMENT); tag = dropAttr(tag, "w:" + THEMES[s]); }
        tag = setAttr(dropAttr(tag, "w:cstheme"), "w:cs", REPLACEMENT);
        edits.push([t.start, t.end, tag]);
        if (rPr && depth === 1) rPr.renamed = true;
      }
    }
    return edits.length ? splice(xml, edits) : xml;
  }
  function themeRename(xml, converted) {
    const edits = [];
    let group = null;
    for (const t of scan(xml)) {
      if (t.text) continue;
      if (t.name === "a:majorFont" || t.name === "a:minorFont") { group = t.close ? null : { latin: null, cs: null }; continue; }
      if (!group || t.close || !/^a:(latin|cs)$/.test(t.name)) continue;
      group[t.name.slice(2)] = t;
      if (group.latin && group.cs && converted.has(attrsOf(group.latin.attrs).typeface)) {
        edits.push([group.latin.start, group.latin.end, setAttr(xml.slice(group.latin.start, group.latin.end), "typeface", REPLACEMENT)]);
        edits.push([group.cs.start, group.cs.end, setAttr(xml.slice(group.cs.start, group.cs.end), "typeface", REPLACEMENT)]);
        group.latin = group.cs = { attrs: "" };
      }
    }
    return edits.length ? splice(xml, edits) : xml;
  }
  async function readDocx(zip, K) {
    const text = async name => { const e = zip.get(name); return e ? new TextDecoder().decode(await e.data()) : null; };
    if (!zip.get("word/document.xml")) throw new DocError("corrupt", "no word/document.xml");
    const parts = new Map();
    for (const e of zip.entries) if (W_PARTS.test(e.name)) parts.set(e.name, await text(e.name));
    const st = docxStyles(await text("word/styles.xml")), themeXml = await text("word/theme/theme1.xml");
    const ctx = { ...st, theme: docxTheme(themeXml), known: f => !!K.fontInfo(f) };
    const pieces = [];
    // Body first, then headers and footers, then notes and comments, as a reader meets them.
    const order = n => n === "word/document.xml" ? 0 : /header|footer/.test(n) ? 1 : 2;
    for (const [name, xml] of [...parts].sort((a, b) => order(a[0]) - order(b[0]))) pieces.push(...docxPieces(xml, name, ctx).map(p => ({ ...p, para: name + ":" + p.para })));
    return {
      pieces,
      async save(converted) {
        const replaced = new Map(), byPart = new Map();
        for (const p of pieces) if (p.out != null) (byPart.get(p.part) || byPart.set(p.part, []).get(p.part)).push(p);
        for (const [name, xml] of parts) {
          const edits = [];
          for (const p of byPart.get(name) || []) {
            edits.push([p.start, p.end, escapeXml(p.out)]);
            // Spaces at either end are kept only where the element says so.
            if (/^\s|\s$/.test(p.out) && !/xml:space/.test(p.tag.attrs)) edits.push([p.tag.start, p.tag.end, setAttr(xml.slice(p.tag.start, p.tag.end), "xml:space", "preserve")]);
          }
          // Bold, italic, and size are given to complex script in every run of a part that holds converted text, since a
          // run may take its font from a style and its bold from itself; in a run with no Khmer, that changes nothing.
          const out = docxRename(edits.length ? splice(xml, edits) : xml, converted, edits.length > 0);
          if (out !== xml) replaced.set(name, new TextEncoder().encode(out));
        }
        const styles = await text("word/styles.xml");
        if (styles) { const out = docxRename(styles, converted, false); if (out !== styles) replaced.set("word/styles.xml", new TextEncoder().encode(out)); }
        if (themeXml) { const out = themeRename(themeXml, converted); if (out !== themeXml) replaced.set("word/theme/theme1.xml", new TextEncoder().encode(out)); }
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
      }
    }
  }
  const HARD_O = new Set(["text:tab", "text:line-break", "text:note", "draw:frame", "text:note-citation", "office:annotation"]);
  function odtPieces(xml, part, ctx) {
    const pieces = [], stack = [];
    let para = 0, hard = true, skip = 0;
    const font = () => {
      for (let k = stack.length - 1; k >= 0; k--) {
        for (let s = ctx.styles.get(stack[k].style), seen = 0; s && seen < 20; s = ctx.styles.get(s.parent), seen++) {
          if (s.family) return s.family; if (s.face) return ctx.faces.get(s.face) || s.face;
        }
        if (stack[k].para) break;
      }
      const d = ctx.styles.get("default:paragraph");
      return d ? d.family || ctx.faces.get(d.face) || d.face || "" : "";
    };
    for (const t of scan(xml)) {
      if (t.text) {
        if (!skip && stack.length && /^(text:p|text:h|text:span|text:a)$/.test(stack.at(-1).name)) {
          const text = xmlText(xml.slice(t.start, t.end));
          if (text) { pieces.push({ part, text, font: font(), para: part + ":" + stack.filter(s => s.para).at(-1)?.id, soft: !hard, start: t.start, end: t.end }); hard = false; }
        }
        continue;
      }
      const n = t.name;
      if (n === "text:note-citation" || n === "office:annotation") { if (!t.empty) skip += t.close ? -1 : 1; hard = true; continue; }
      if (/^(text:p|text:h|text:span|text:a)$/.test(n)) {
        if (!t.close && !t.empty) stack.push({ name: n, style: attrsOf(t.attrs)["text:style-name"], para: n === "text:p" || n === "text:h", id: ++para });
        else if (t.close) stack.pop();
        if (n === "text:p" || n === "text:h") hard = true;
      } else if (n === "text:s" && !t.close) {
        // Spaces written as an element: a break between words, not text to replace.
        const c = +(attrsOf(t.attrs)["text:c"] || 1);
        if (stack.length) pieces.push({ part, text: " ".repeat(c), font: font(), para: part + ":" + stack.filter(s => s.para).at(-1)?.id, soft: !hard, fixed: true });
      } else if (HARD_O.has(n) && !t.close) hard = true;
    }
    return pieces;
  }
  // The faces of the converted fonts name the replacement, and every style that uses one uses it for complex script too,
  // with its size, weight, and slant.
  function odtRename(xml, converted, ctx) {
    const edits = [], faces = new Set([...ctx.faces].filter(([, f]) => converted.has(f)).map(([n]) => n));
    for (const t of scan(xml)) {
      if (t.text || t.close) continue;
      let tag = xml.slice(t.start, t.end);
      const a = attrsOf(t.attrs);
      if (t.name === "style:font-face" && faces.has(a["style:name"])) tag = setAttr(tag, "svg:font-family", `'${REPLACEMENT}'`);
      else if (t.name === "style:text-properties") {
        const family = (a["fo:font-family"] || "").replace(/^['"]|['"]$/g, "");
        if (faces.has(a["style:font-name"])) tag = setAttr(tag, "style:font-name-complex", a["style:font-name"]);
        else if (converted.has(family)) { tag = setAttr(tag, "fo:font-family", `'${REPLACEMENT}'`); tag = setAttr(tag, "style:font-family-complex", `'${REPLACEMENT}'`); }
        else continue;
        for (const [w, c] of [["fo:font-size", "style:font-size-complex"], ["fo:font-weight", "style:font-weight-complex"], ["fo:font-style", "style:font-style-complex"]])
          if (a[w] && !a[c]) tag = setAttr(tag, c, a[w]);
      } else continue;
      if (tag !== xml.slice(t.start, t.end)) edits.push([t.start, t.end, tag]);
    }
    return edits.length ? splice(xml, edits) : xml;
  }
  // Text for ODF: runs of spaces after the first are written as <text:s/>, which ODF does not collapse.
  const odtEscape = s => escapeXml(s).replace(/ {2,}/g, m => " " + `<text:s text:c="${m.length - 1}"/>`);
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
      async save(converted) {
        const replaced = new Map();
        for (const [name, xml] of parts) {
          const edits = pieces.filter(p => p.part === name && p.out != null && !p.fixed).map(p => [p.start, p.end, odtEscape(p.out)]);
          const out = odtRename(edits.length ? splice(xml, edits) : xml, converted, ctx);
          if (out !== xml) replaced.set(name, new TextEncoder().encode(out));
        }
        return Zip.write(zip, replaced);
      }
    };
  }

  // ---- RTF ----
  // Groups whose text is not part of the document's text.
  const SKIP_RTF = new Set(["fonttbl", "colortbl", "stylesheet", "info", "pict", "object", "themedata", "colorschememapping", "latentstyles", "datastore", "xmlnstbl", "listtable", "listoverridetable", "rsidtbl", "generator", "fldinst", "filetbl", "revtbl", "pgdsctbl", "mmathPr", "listtext", "pntext", "pntxta", "pntxtb", "bkmkstart", "bkmkend", "template", "operator", "title", "author"]);
  const HARD_RTF = new Set(["par", "sect", "page", "line", "cell", "row", "tab", "column", "lbr", "nestcell", "nestrow"]);
  function readRtf(bytes) {
    // One character a byte, so that the file is written back byte for byte where nothing changes.
    let src = "";
    for (let i = 0; i < bytes.length; i += 8192) src += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    if (!/^\s*\{\\rtf/.test(src)) throw new DocError("corrupt", "not RTF");
    const fonts = new Map(), pieces = [], renames = [];
    let state = { font: null, uc: 1, skip: false, table: false }, stack = [], deff = null, para = 0, hard = true, pending = null, skipChars = 0;
    // The font table: {\fN ... Name;}
    const flush = () => { if (pending) { pieces.push(pending); pending = null; } };
    const add = (ch, start, end) => {
      if (state.skip || state.table) return;
      // The characters a reader of \u skips belong to the piece, so that they go with it when it is replaced.
      if (skipChars > 0) { skipChars--; if (pending && pending.end === start) pending.end = end; return; }
      if (pending && pending.font === state.font && pending.end === start) { pending.text += ch; pending.end = end; return; }
      flush();
      pending = { text: ch, font: state.font, para, soft: !hard, start, end };
      hard = false;
    };
    let fontEntry = null;
    const RE = /\\([a-zA-Z]+)(-?\d+)? ?|\\'([0-9a-fA-F]{2})|\\([^a-zA-Z])|([{}])|([\r\n]+)|([^\\{}\r\n]+)/g;
    let m, firstInGroup = false;
    while ((m = RE.exec(src))) {
      const start = m.index, end = RE.lastIndex;
      if (m[5] === "{") { stack.push(state); state = { ...state }; firstInGroup = true; continue; }
      if (m[5] === "}") {
        // A font entry is ended by its ";", not by a group inside it (\panose, \falt).
        state = stack.pop() || state; firstInGroup = false; continue;
      }
      if (m[6]) continue;
      if (m[4] !== undefined) {
        if (m[4] === "*") { state.skip = true; firstInGroup = false; continue; }
        if (m[4] === "~") add("\u00A0", start, end); else if (m[4] === "\\" || m[4] === "{" || m[4] === "}") add(m[4], start, end);
        else if (m[4] === "_") add("-", start, end);
        firstInGroup = false; continue;
      }
      if (m[1]) {
        const w = m[1], v = m[2] === undefined ? null : +m[2];
        if (firstInGroup && SKIP_RTF.has(w) && w !== "fonttbl") state.skip = true;
        if (w === "fonttbl") { state.table = "table"; state.skip = false; }
        else if (state.table && w === "f") { state.table = "entry"; fontEntry = { id: v, name: "", nameStart: -1, nameEnd: -1 }; }
        else if (state.table === "entry" && w === "fcharset" && fontEntry) { fontEntry.charset = v; fontEntry.charsetAt = [start, end]; }
        else if (w === "f" && !state.table) state.font = v;
        else if (w === "deff") deff = v;
        else if (w === "plain") state.font = deff;
        else if (w === "uc") state.uc = v;
        else if (w === "u") {
          const code = v < 0 ? v + 65536 : v;
          add(String.fromCharCode(code), start, end);
          skipChars = state.skip || state.table ? 0 : state.uc;
          firstInGroup = false; continue;
        } else if (HARD_RTF.has(w)) { flush(); hard = true; if (w === "par" || w === "sect" || w === "row" || w === "cell") para++; }
        firstInGroup = false; continue;
      }
      if (m[3]) { add(CP1252[parseInt(m[3], 16)], start, end); firstInGroup = false; continue; }
      if (m[7]) {
        firstInGroup = false;
        if (state.table === "entry" && fontEntry && !state.skip) {
          const semi = m[7].indexOf(";");
          if (fontEntry.nameStart < 0) fontEntry.nameStart = start;
          if (semi >= 0) { fontEntry.name += m[7].slice(0, semi); fontEntry.nameEnd = start + semi; fonts.set(fontEntry.id, { ...fontEntry, name: fontEntry.name.trim() }); state.table = "table"; }
          else fontEntry.name += m[7];
          continue;
        }
        for (let k = 0; k < m[7].length; k++) { const c = m[7].charCodeAt(k); add(c < 256 ? CP1252[c] : m[7][k], start + k, start + k + 1); }
      }
    }
    flush();
    if (state.font === null && deff === null) { /* no font at all: one font, unnamed */ }
    for (const p of pieces) { p.fontId = p.font ?? deff; p.font = fonts.get(p.fontId)?.name || ""; }
    return {
      pieces,
      async save(converted) {
        const edits = [];
        for (const p of pieces) if (p.out != null) {
          const text = [...p.out].map(c => c === "\\" || c === "{" || c === "}" ? "\\" + c : c.charCodeAt(0) < 0x80 ? c : `\\u${c.charCodeAt(0) > 32767 ? c.charCodeAt(0) - 65536 : c.charCodeAt(0)}?`).join("");
          // In a group of its own, so that the count of fallback characters it sets ends with it.
          edits.push([p.start, p.end, text ? `{\\uc1 ${text}}` : ""]);
        }
        for (const f of fonts.values()) if (converted.has(f.name) && f.nameStart >= 0) {
          edits.push([f.nameStart, f.nameEnd, REPLACEMENT]);
          if (f.charsetAt) edits.push([f.charsetAt[0], f.charsetAt[1], "\\fcharset0 "]);
        }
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
  // What a file is, by its first bytes and its name: docx, odt, rtf, or the name of a format that is not read.
  function kindOf(bytes, name) {
    const e = ext(name);
    if (starts(bytes, 0x50, 0x4B, 0x03, 0x04) || starts(bytes, 0x50, 0x4B, 0x05, 0x06)) return e === "odt" ? "odt" : e === "docx" || e === "docm" || e === "dotx" ? "docx" : "zip";
    if (starts(bytes, 0xD0, 0xCF, 0x11, 0xE0)) {
      // An encrypted Word or OpenDocument file is a compound file holding an EncryptedPackage stream.
      const probe = new TextDecoder("utf-16le").decode(bytes.subarray(0, Math.min(bytes.length, 1 << 20)));
      return probe.includes("EncryptedPackage") ? "password" : "doc";
    }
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
    // The fonts, with the text each carries.
    const fonts = new Map();
    for (const p of doc.pieces) {
      if (p.fixed) continue;
      const f = fonts.get(p.font) || fonts.set(p.font, { name: p.font, chars: 0, parts: [] }).get(p.font);
      f.chars += p.text.length;
      if (f.chars < 400000) f.parts.push(p.text);
    }
    for (const f of fonts.values()) { f.text = f.parts.join(" "); delete f.parts; f.decision = decide(K, f.name, f.text); f.layout = f.decision.layout; }
    doc.fonts = [...fonts.values()].sort((a, b) => b.chars - a.chars);
    // Converts with the layout now chosen for each font ("" leaves a font as it is), and gives the text for a preview.
    doc.convert = () => {
      const lay = new Map(doc.fonts.map(f => [f.name, f.layout || null]));
      convertPieces(K, doc.pieces, f => lay.get(f) || null);
      let out = "", para = null;
      for (const p of doc.pieces) { if (para !== null && p.para !== para) out += "\n"; para = p.para; out += p.out ?? p.text; }
      return out;
    };
    doc.write = async () => { doc.convert(); return doc.save(new Set(doc.fonts.filter(f => f.layout && f.name).map(f => f.name))); };
    doc.outputName = name.replace(/(\.[^.]+)?$/, m => "-unicode" + (kind === "text" ? ".txt" : m || "." + kind));
    return doc;
  }

  const api = { open, kindOf, decide, convertPieces, legacyText, scan, REPLACEMENT, DocError };
  root.KhmercodeDocuments = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
