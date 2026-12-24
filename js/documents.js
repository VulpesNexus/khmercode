/*
 * Read and write Word (.docx), PowerPoint (.pptx and .ppt, in pptx.js and ppt.js), OpenDocument Text (.odt), RTF, and
 * plain text.
 * Extract text from PDF, HTML, XHTML, and binary Word (.doc). Convert each font with its own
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
  // What is not a tag is passed over by its end, looked for once: a file made to never end one is refused, not scanned again
  // from each place where one could begin.
  const TAG = /<(\/?)([A-Za-z_][\w:.-]*)((?:\s+[^\s=>/]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/y, ASIDE = [["<!--", "-->"], ["<![CDATA[", "]]>"], ["<?", "?>"], ["<!DOCTYPE", ">"]];
  function* scan(xml) {
    let at = 0, from = 0;
    for (let i; (i = xml.indexOf("<", from)) >= 0;) {
      const aside = ASIDE.find(([open]) => xml.startsWith(open, i));
      let m = null, end;
      if (aside) {
        end = xml.indexOf(aside[1], i + aside[0].length);
        if (end < 0) throw new DocError("corrupt", "unended " + aside[0]);
        end += aside[1].length;
      } else {
        TAG.lastIndex = i;
        if (!(m = TAG.exec(xml))) { from = i + 1; continue; }
        end = TAG.lastIndex;
      }
      if (i > at) yield { text: true, start: at, end: i };
      if (m) yield { name: m[2], close: !!m[1], empty: !!m[4], attrs: m[3], start: i, end };
      at = from = end;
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

  // A part of a package as text. One in UTF-16 is written back in UTF-8, and what stands in CDATA as plain text.
  async function partText(zip, name) {
    const e = zip.get(name);
    if (!e) return null;
    const b = await e.data(), wide = b[0] === 0xFF && b[1] === 0xFE ? "utf-16le" : b[0] === 0xFE && b[1] === 0xFF ? "utf-16be" : null;
    let xml = new TextDecoder(wide || "utf-8").decode(b), out = "";
    if (wide) xml = xml.replace(/^(<\?xml[^>]*encoding\s*=\s*["'])[^"']*/i, "$1UTF-8");
    for (let at = 0; ;) {
      const i = xml.indexOf("<![CDATA[", at), end = i < 0 ? -1 : xml.indexOf("]]>", i);
      if (end < 0) return out + xml.slice(at);
      out += xml.slice(at, i) + escapeXml(xml.slice(i + 9, end)); at = end + 3;
    }
  }

  // ---- Conversion of the pieces of text, whatever the format ----
  // A piece: { text, font, para, soft (no boundary between it and the piece before) }. Pieces of one paragraph, one
  // font, and no boundary, all shown or all hidden, are converted together, and each gets its own share: the text is cut at the pieces' own
  // boundaries where converting the two sides apart gives what converting them together does; elsewhere (a cluster
  // across the boundary) at the nearest place inside the word where it does. Returns the number of clusters so moved.
  function convertPieces(K, pieces, layoutOf, from = 0, until = pieces.length, state = { moved: 0 }) {
    let moved = 0, i = from;
    for (; i < until;) {
      const layout = pieces[i].fixed || pieces[i].preserve ? null : layoutOf(pieces[i].font);
      if (!layout) { pieces[i].out = null; i++; continue; }
      let j = i + 1;
      while (j < pieces.length && j < i + 2000 && pieces[j].soft && !pieces[j].fixed && !pieces[j].preserve && pieces[j].para === pieces[i].para && pieces[j].font === pieces[i].font && !pieces[j].unseen === !pieces[i].unseen) j++;
      const seg = pieces.slice(i, j), texts = seg.map(p => legacyText(p.text)), joined = texts.join("");
      const conv = s => s ? K.toUnicode(s, layout, null, pieces[i].font) : "";
      // The word around a place, or as much of it as a cluster could reach.
      const wordAround = q => { let s = q, e = q; while (s > Math.max(0, q - 64) && !/\s/.test(joined[s - 1])) s--; while (e < joined.length && e < q + 64 && !/\s/.test(joined[e])) e++; return [s, e]; };
      const clean = q => { const [s, e] = wordAround(q); return s === q || e === q || conv(joined.slice(s, q)) + conv(joined.slice(q, e)) === conv(joined.slice(s, e)); };
      const cuts = [0];
      let at = 0;
      for (let k = 0; k < seg.length - 1; k++) {
        at += texts[k].length;
        let q = at;
        if (!clean(q)) {
          const [s, e] = wordAround(q);
          const word = s === 0 || /\s/.test(joined[s - 1]) ? s : at;
          q = word;                                           // the whole word, failing a closer place
          for (let d = 1; d < 12; d++) { if (q !== word) break; if (at - d > s && clean(at - d)) q = at - d; else if (at + d < e && clean(at + d)) q = at + d; }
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
      if (named && v.kind !== "unicode" && K.knownShare(K.toUnicode(legacy, named, null, name), 2) >= NAMED_SHORT)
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

  // A family name is a hint, never evidence of the actual glyph coverage of
  // an embedded subset. Prefer the script in the text and registered layouts.
  const ordinary = /^(?:times(?:newroman)?|palatino(?:linotype|viet)?|thai(?:italic|chhor)siksacakr|skt(?:pali(?:palatino)?|palitalic)|arial(?:unicode|narrow)?|helvetica(?:neue)?|courier(?:new)?|calibri|cambria|aptos|georgia|garamond|verdana|tahoma|angsana(?:new)?|engravers|symbol|(?:web|wing)dings|segoeui|noto(?:sans|serif)[a-z]*)(?:ps|mt|ms|regular|light|medium|bold|italic|oblique|roman|book|black|\d)*$/;
  const khmerScript = /[\u1780-\u17ff\u19e0-\u19ff]/;
  const otherScript = /[^\p{Script=Latin}\p{Script=Inherited}\p{Script=Common}\s\u0080-\u009f\uF020-\uF0FF]/u;
  function classify(K, font) {
    const { name, text, protectedScript } = font;
    const family = (name || "").replace(/^[A-Z]{6}\+/, "").replace(/[^a-z0-9]/gi, "").toLowerCase();
    const known = name && K.fontInfo(name);
    const modern = /^(?:khmeros|khmerui|notosanskhmer|notoserifkhmer|daunpenh|leelawadeeui|khmerunicode)/.test(family);
    const expected = modern ? "modern-khmer" : ordinary.test(family) ? "ordinary" : null;
    const skip = (category, kind) => {
      font.category = category;
      return { layout: null, kind, rivals: [], candidates: [] };
    };
    if (protectedScript && !text.trim()) return skip(protectedScript, protectedScript === "unicode-khmer" ? "unicode" : "not-khmer");
    // A default face can also be a substitute for a missing legacy font.
    // Require both legacy patterns and a strong dictionary reading in that case.
    if (!known && expected && !K.suggestsLegacy(legacyText(text))) return skip(expected, "not-khmer");
    let choice = decide(K, name, text);
    if (choice.layout && !known) choice = checkReading(K, font, choice);
    if (!choice.layout && !known && expected) return skip(expected, "not-khmer");
    const possible = !choice.layout && (choice.kind === "unknown" || choice.kind === "unconfirmed") &&
      (known || K.suggestsLegacy(legacyText(text)));
    font.category = choice.layout ? "legacy" : possible ? "possible-legacy" : protectedScript || "other";
    return choice;
  }

  // An unknown face on a page can carry English headings, strings of bullets,
  // music, or another script. A few repeated signs can have a high score.
  // For an ambiguous short run, also compare the actual candidate readings.
  function checkReading(K, font, decision) {
    const probe = legacyText(font.text.slice(0, 1500));
    const uncertain = { ...decision, layout: null, kind: "unconfirmed" };
    if (/[^\p{Script=Latin}\p{Script=Inherited}\p{Script=Common}\u0080-\u009f\uF020-\uF0FF]/u.test(probe)) return uncertain;
    const readings = new Map();
    const candidates = decision.kind === "short" ? decision.candidates : [decision.layout];
    for (const layout of candidates) {
      const text = K.toUnicode(probe, layout, null, font.name);
      const bases = text.match(/[\u1780-\u17b3]/g) || [], words = text.replace(/[។.\s\u200b]+/g, "");
      // Readings that differ in full stops and spaces alone (Limon's ។ is . in the UT fonts) are one reading.
      if (bases.length < 10 || new Set(bases).size < 6 || readings.has(words)) continue;
      const share = K.knownShare(text, 2);
      if (share >= 0.9) readings.set(words, { layout, share });
    }
    const [best, second] = [...readings.values()].sort((a, b) => b.share - a.share);
    if (!best || second && best.share - second.share < 0.04) return uncertain;
    return { ...decision, layout: best.layout };
  }

  // ---- Word (.docx) ----
  const W_PARTS = /^word\/(document\d*|header\d*|footer\d*|footnotes\d*|endnotes\d*|comments\d*)\.xml$/;
  const W_MAIN = /^word\/document\d*\.xml$/, P_MAIN = /^ppt\/presentation\d*\.xml$/;
  const FAMILY = { docx: /^\.(?:docx|docm|dotx|dotm)$/i, pptx: /^\.(?:pptx|pptm|ppsx|ppsm|potx|potm)$/i, ppt: /^\.(?:ppt|pps|pot)$/i };
  const SLOTS = ["ascii", "hAnsi", "eastAsia", "cs"], THEMES = { ascii: "asciiTheme", hAnsi: "hAnsiTheme", eastAsia: "eastAsiaTheme", cs: "cstheme" };
  const fontsOf = attrs => { const a = attrsOf(attrs), o = {}; for (const s of SLOTS) { if (a["w:" + s] !== undefined) o[s] = a["w:" + s]; if (a["w:" + THEMES[s]] !== undefined) o[THEMES[s]] = a["w:" + THEMES[s]]; } if (a["w:hint"]) o.hint = a["w:hint"]; return o; };
  const isOn = attrs => !/^(?:0|false|off)$/.test(attrsOf(attrs)["w:val"]);
  // Bold, slant, and size, each with its twin for complex script, which is what Word sets Khmer with.
  const LOOKS = { "w:b": "w:bCs", "w:i": "w:iCs", "w:sz": "w:szCs" }, LOOK = new Set(Object.entries(LOOKS).flat());
  const lookOf = t => /^w:sz/.test(t.name) ? attrsOf(t.attrs)["w:val"] : isOn(t.attrs) ? "1" : "0";
  // What the format lets stand after each twin in the properties of a run. What newer versions add (w14:) comes after all of it.
  const AFTER_SIZE = ["w:highlight", "w:u", "w:effect", "w:bdr", "w:shd", "w:fitText", "w:vertAlign", "w:rtl", "w:cs", "w:em", "w:lang", "w:eastAsianLayout", "w:specVanish", "w:oMath", "w:rPrChange"];
  const AFTER_SLANT = ["w:caps", "w:smallCaps", "w:strike", "w:dstrike", "w:outline", "w:shadow", "w:emboss", "w:imprint", "w:noProof", "w:snapToGrid", "w:vanish", "w:webHidden", "w:color", "w:spacing", "w:w", "w:kern", "w:position", "w:sz", "w:szCs", ...AFTER_SIZE];
  const AFTER = { "w:szCs": AFTER_SIZE, "w:iCs": AFTER_SLANT, "w:bCs": ["w:i", "w:iCs", ...AFTER_SLANT] };
  function docxStyles(xml) {
    const styles = new Map(), defaults = { looks: {} };
    let cur = null, inDefaults = false, was = 0;
    for (const t of scan(xml || "")) {
      if (t.text) continue;
      // A tracked change of a style holds the properties it had before.
      if (t.name === "w:rPrChange" && !t.empty) was += t.close ? -1 : 1;
      else if (was) continue;
      else if (t.name === "w:rPrDefault") inDefaults = !t.close && !t.empty;
      else if (t.name === "w:style" && !t.close) { const a = attrsOf(t.attrs); cur = { id: a["w:styleId"], type: a["w:type"], isDefault: a["w:default"] === "1" || a["w:default"] === "true", fonts: { looks: {} } }; styles.set(cur.id, cur); if (t.empty) cur = null; }
      else if (t.name === "w:style" && t.close) cur = null;
      else if (t.name === "w:basedOn" && cur) cur.basedOn = attrsOf(t.attrs)["w:val"];
      else if (t.name === "w:vanish" && !t.close) (inDefaults ? defaults : cur ? cur.fonts : {}).vanish = isOn(t.attrs);
      else if (t.name === "w:rFonts" && !t.close) Object.assign(inDefaults ? defaults : cur ? cur.fonts : {}, fontsOf(t.attrs));
      else if (LOOK.has(t.name) && !t.close && (inDefaults || cur)) (inDefaults ? defaults : cur.fonts).looks[t.name] = lookOf(t);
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
  // What a style sets, after what the styles it is based on set.
  function docxChain(ctx, id, seen = new Set()) {
    const s = ctx.styles.get(id);
    if (!s || seen.has(id)) return [];
    seen.add(id);
    return [...docxChain(ctx, s.basedOn, seen), s.fonts];
  }
  // Whether the styles of a run hide it. The format makes hiding a switch: where the style of the paragraph and that of
  // the characters both hide, the text shows again.
  function docxHidden(ctx, pStyle, rStyle) {
    const hides = id => docxChain(ctx, id).reduce((v, l) => l.vanish ?? v, false);
    return !!ctx.defaults.vanish || hides(pStyle || ctx.normal) !== hides(rStyle);
  }
  // The bold, slant, and size of a run, and those of its complex script. Bold and slant are switches, as hiding is.
  function docxLooks(ctx, run) {
    const of = id => Object.assign({}, ...docxChain(ctx, id).map(l => l.looks));
    const p = of(run.pStyle || ctx.normal), r = of(run.style), looks = { ...ctx.defaults.looks, ...p, ...r };
    for (const k of LOOK) if (!/^w:sz/.test(k)) looks[k] = ctx.defaults.looks[k] === "1" || (p[k] === "1") !== (r[k] === "1") ? "1" : "0";
    for (const c of run.children) if (LOOK.has(c.name)) looks[c.name] = lookOf(c);
    return looks;
  }
  function docxFont(ctx, pStyle, rStyle, direct, flags, text) {
    const layers = [ctx.defaults, ...docxChain(ctx, pStyle || ctx.normal), ...docxChain(ctx, rStyle), direct || {}], slot = {};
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
    // What Word does not show: deleted or moved text, hidden text, and the copy of a drawing kept for older programs.
    let unseen = 0;
    for (const t of scan(xml)) {
      if (t.text) {
        if (inT && run) {
          pieces.push({ part, text: xmlText(xml.slice(t.start, t.end)), run, para: paras.length ? paras.at(-1).id : -1, soft: !hard, start: t.start, end: t.end, tag: inT, unseen: unseen > 0 });
          run.pieces.push(pieces.at(-1));
          hard = false;
        }
        continue;
      }
      const n = t.name;
      if (!t.empty && (n === "w:del" || n === "w:moveFrom" || n === "mc:Fallback")) unseen += t.close ? -1 : 1;
      if (n === "w:p") {
        if (!t.close && !t.empty) paras.push({ id: ++para, style: null });
        else if (t.close) paras.pop();
        hard = true;
      } else if (n === "w:txbxContent" && !t.empty) {
        // What stands in a text box between its own runs is no part of the run that holds the box.
        if (!t.close) runs.push(run = null); else { runs.pop(); run = runs.at(-1) || null; }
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
        else if (n === "w:cs" || n === "w:rtl" || n === "w:vanish") run.flags[n.slice(2)] = isOn(t.attrs);
      } else if ((n === "w:t" || n === "w:delText") && run) {
        if (!t.close && !t.empty) inT = { start: t.start, end: t.end, attrs: t.attrs }; else inT = null;
      }
      if (run && !t.close && !inRPr && (n === "w:tab" || n === "w:ptab" || n === "w:br" || n === "w:cr" || n === "w:noBreakHyphen"))
        pieces.push({ part, text: n === "w:noBreakHyphen" ? "\u2011" : n === "w:br" || n === "w:cr" ? "\n" : "\t", run, para: paras.at(-1)?.id ?? -1, fixed: true, unseen: unseen > 0 });
      if (HARD_W.has(n)) hard = true;
    }
    for (const p of pieces) {
      p.unseen ||= p.run.flags.vanish ?? docxHidden(ctx, p.run.pStyle, p.run.style);
      if (!p.fixed) p.font = docxFont(ctx, p.run.pStyle, p.run.style, p.run.fonts, p.run.flags, p.text);
    }
    return pieces;
  }
  // The replacement font set on a run whose text was converted: in its rFonts (the slots that held the legacy font, and
  // the complex-script slot, which Word sets Khmer with), and the bold, slant, and size the text had, its styles' included, given to
  // complex script where they differ there.
  function docxRunEdits(xml, run, font, ctx) {
    const edits = [], rf = run.rFonts, looks = docxLooks(ctx, run);
    // A run marked as complex script was seen with those already.
    const dress = run.flags.cs || run.flags.rtl ? [] : Object.entries(LOOKS).filter(([own, cs]) => looks[own] !== undefined && looks[own] !== looks[cs])
      .map(([own, cs]) => [cs, `<${cs}${looks[own] === "1" && cs !== "w:szCs" ? "" : ` w:val="${escapeAttr(looks[own])}"`}/>`]);
    if (rf) {
      const a = attrsOf(rf.attrs);
      let tag = xml.slice(rf.start, rf.end);
      for (const s of SLOTS) if (a["w:" + s] === font || !a["w:" + s] && (s === "ascii" || s === "hAnsi")) { tag = setAttr(tag, "w:" + s, REPLACEMENT); tag = dropAttr(tag, "w:" + THEMES[s]); }
      tag = setAttr(dropAttr(tag, "w:cstheme"), "w:cs", REPLACEMENT);
      edits.push([rf.start, rf.end, tag]);
    }
    const tag = `<w:rFonts w:ascii="${escapeAttr(REPLACEMENT)}" w:hAnsi="${escapeAttr(REPLACEMENT)}" w:cs="${escapeAttr(REPLACEMENT)}"/>`;
    if (!run.rPr) edits.push([run.openEnd, run.openEnd, `<w:rPr>${tag}${dress.map(d => d[1]).join("")}</w:rPr>`]);
    else {
      if (!rf) { const st = run.children.find(c => c.name === "w:rStyle"); edits.push(st ? [st.end, st.end, tag] : [run.rPr.openEnd, run.rPr.openEnd, tag]); }
      for (const [name, text] of dress) {
        const c = run.children.find(c => c.name === name), next = run.children.find(c => AFTER[name].includes(c.name) || !c.name.startsWith("w:")), at = next ? next.start : run.rPr.end;
        edits.push(c ? [c.start, c.end, c.empty ? text : text.replace("/>", ">")] : [at, at, text]);
      }
    }
    return edits;
  }
  async function readDocx(zip, K) {
    const text = name => partText(zip, name);
    if (!zip.entries.some(e => W_MAIN.test(e.name))) throw new DocError("corrupt", "no word/document.xml");
    const parts = new Map();
    for (const e of zip.entries) if (W_PARTS.test(e.name)) parts.set(e.name, await text(e.name));
    // Some programs number these parts as they do the document: styles2.xml, theme11.xml.
    const named = (whole, any) => (zip.get(whole) || zip.entries.find(e => any.test(e.name)))?.name;
    const st = docxStyles(await text(named("word/styles.xml", /^word\/styles\d*\.xml$/)));
    const ctx = { ...st, theme: docxTheme(await text(named("word/theme/theme1.xml", /^word\/theme\/theme\d*\.xml$/))), known: f => !!K.fontInfo(f) };
    const pieces = [];
    const order = n => W_MAIN.test(n) ? 0 : /header|footer/.test(n) ? 1 : 2;
    for (const [name, xml] of [...parts].sort((a, b) => order(a[0]) - order(b[0]))) for (const p of docxPieces(xml, name, ctx)) pieces.push(Object.assign(p, { para: name + ":" + p.para }));
    // XML allows any prefix for the names of the format. Word writes w:, and no other is read.
    if (![...parts].some(([name, xml]) => W_MAIN.test(name) && /<w:document[\s/>]/.test(xml))) throw new DocError("unsupported", "another form of WordprocessingML", { format: "docx" });
    // Charts, diagrams, and characters inserted as symbols are not converted. Say so where they may hold legacy text: a
    // label is mostly too short to tell by itself, and the font named beside it tells.
    const warnings = [];
    let left = [...parts.values()].some(xml => [...scan(xml)].some(t => t.name === "w:sym" && !t.close && ctx.known(attrsOf(t.attrs)["w:font"] || "")));
    for (const e of zip.entries) if (!left && /^word\/(?:charts\/chart|diagrams\/data)[^/]*\.xml$/.test(e.name)) {
      const xml = await text(e.name);
      left = [...xml.matchAll(/ typeface="([^"]+)"/g)].some(m => K.layoutOfFont(xmlText(m[1]))) || K.suggestsLegacy(xmlText(xml.replace(/<[^>]+>/g, " ")));
    }
    if (left) warnings.push("A chart, a diagram, or a character inserted as a symbol may hold legacy text. It is left as it is.");
    return {
      pieces, warnings,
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
          for (const r of runs) edits.push(...docxRunEdits(xml, r, r.pieces[0].font, ctx));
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
        // A paragraph, a character, and a frame style can have one name.
        into.set(t.name === "style:default-style" ? cur.name : cur.kind + ":" + cur.name, cur);
        if (t.empty) cur = null;
      } else if ((t.name === "style:style" || t.name === "style:default-style") && t.close) cur = null;
      else if (cur && t.name === "style:text-properties" && !t.close) {
        const a = attrsOf(t.attrs);
        if (a["style:font-name"]) cur.face = a["style:font-name"];
        if (a["fo:font-family"]) cur.family = a["fo:font-family"].replace(/^['"]|['"]$/g, "");
        for (const k of ["fo:font-size", "fo:font-weight", "fo:font-style", "text:display"]) if (a[k]) cur[k] = a[k];
      }
    }
  }
  const TEXT_O = /^(text:p|text:h|text:span|text:a)$/;
  const HARD_O = new Set(["text:tab", "text:line-break", "text:note", "draw:frame", "text:note-citation", "office:annotation", "office:annotation-end", "text:a", "text:change-start",
    "text:change-end", "text:change", "text:bookmark", "text:bookmark-start", "text:bookmark-end", "text:soft-page-break", "text:s"]);
  // Words that stand inside a paragraph and are no text of it: the number of a note, who wrote a comment and when, what a
  // picture is called, the bytes of a picture, a formula, and a script.
  const ASIDE_O = new Set(["text:note-citation", "dc:creator", "dc:date", "meta:creator-initials", "loext:sender-initials", "meta:date-string", "svg:title", "svg:desc", "office:binary-data", "math:math", "math", "text:script"]);
  // Fields hold plain text and take no span. The program writes the text of most of them anew.
  const FIELD_O = /^text:(?:number|page-(?:number|count|continuation|variable-get|variable-set)|(?:paragraph|word|character|table|image|object)-count|(?:creation-|modification-|print-)?(?:date|time)|editing-(?:duration|cycles)|author-(?:name|initials)|sender-[a-z-]+|creator|initial-creator|printed-by|title|subject|keywords|description|file-name|template-name|sheet-name|chapter|placeholder|conditional-text|hidden-(?:text|paragraph)|variable-(?:set|get|input)|user-(?:field-get|field-input|defined)|sequence|sequence-ref|reference-ref|bookmark-ref|note-ref|bibliography-mark|expression|text-input|database-(?:display|name|row-number)|table-formula|dde-connection|execute-macro|measure|ruby-text)$/;
  function odtPieces(xml, part, ctx) {
    const pieces = [], stack = [];
    let para = 0, hard = true, skip = 0, unseen = 0, field = 0, spaces = 0;
    const look = key => {
      // A size in percent is of the size above it.
      let scale = 1;
      const size = v => scale === 1 ? v : v.replace(/^[\d.]+/, n => String(+(n * scale).toFixed(4)));
      for (let k = stack.length - 1; k >= 0; k--) {
        const kind = stack[k].para ? "paragraph:" : "text:";
        for (let s = ctx.styles.get(kind + stack[k].style), seen = 0; s && seen < 20; s = ctx.styles.get(kind + s.parent), seen++) {
          if (key === "font") { if (s.family) return s.family; if (s.face) return ctx.faces.get(s.face) || s.face; }
          else if (key === "fo:font-size" && /^[\d.]+%$/.test(s[key])) scale *= parseFloat(s[key]) / 100;
          else if (s[key]) return key === "fo:font-size" ? size(s[key]) : s[key];
        }
        if (stack[k].para) break;
      }
      const d = ctx.styles.get("default:paragraph");
      return !d ? "" : key === "font" ? d.family || ctx.faces.get(d.face) || d.face || "" : key === "fo:font-size" ? /^[\d.]+[a-z]+$/.test(d[key]) ? size(d[key]) : "" : d[key] || "";
    };
    const hidden = () => unseen > 0 || look("text:display") === "none";
    for (const t of scan(xml)) {
      if (t.text) {
        if (!skip && stack.length && TEXT_O.test(stack.at(-1).name)) {
          const text = xmlText(xml.slice(t.start, t.end));
          if (text && field) pieces.push({ part, text, fixed: true, soft: false, para: part + ":" + stack.filter(s => s.para).at(-1)?.id, unseen: hidden() });
          else if (text) {
            pieces.push({ part, text, font: look("font"), size: look("fo:font-size"), weight: look("fo:font-weight"), slant: look("fo:font-style"), para: part + ":" + stack.filter(s => s.para).at(-1)?.id, soft: !hard, start: t.start, end: t.end, unseen: hidden() });
            hard = false;
          }
        }
        continue;
      }
      const n = t.name;
      if (ASIDE_O.has(n)) { if (!t.empty) skip += t.close ? -1 : 1; hard = true; continue; }
      if (FIELD_O.test(n)) { if (!t.empty) field += t.close ? -1 : 1; hard = true; continue; }
      if (n === "text:tracked-changes") { if (!t.empty) unseen += t.close ? -1 : 1; continue; }
      if (!skip && !t.close && stack.length && (n === "text:s" || n === "text:tab" || n === "text:line-break")) {
        // Keep explicit spacing in the text preview. The source elements are
        // already correct in the package and must never be rewritten as runs.
        const count = n === "text:s" ? Number(attrsOf(t.attrs)["text:c"] ?? 1) : 1;
        if (!Number.isSafeInteger(count) || count < 1) throw new DocError("corrupt", "Invalid space count");
        if ((spaces += count) > 1000000) throw new DocError("limit", "Too many spacing characters");
        const text = n === "text:s" ? " ".repeat(count) : n === "text:tab" ? "\t" : "\n";
        pieces.push({ part, text, fixed: true, soft: false, para: part + ":" + stack.filter(s => s.para).at(-1)?.id, unseen: hidden() });
        hard = true;
        continue;
      }
      if (TEXT_O.test(n)) {
        if (!t.close && !t.empty) stack.push({ name: n, style: attrsOf(t.attrs)["text:style-name"], para: n === "text:p" || n === "text:h", id: ++para });
        else if (t.close) stack.pop();
        if (n !== "text:span") hard = true;
      } else if (HARD_O.has(n)) hard = true;
    }
    return pieces;
  }
  // Presentations, spreadsheets, and templates also have content.xml. ODF stores its media type uncompressed.
  const ODT_TYPE = "application/vnd.oasis.opendocument.text";
  function isOdt(zip) {
    const type = zip.get("mimetype");
    return !!zip.get("content.xml") && type?.method === 0 && type.usize === ODT_TYPE.length &&
      type.csize === ODT_TYPE.length && type.raw().every((byte, i) => byte === ODT_TYPE.charCodeAt(i));
  }
  function hasTextBody(xml) {
    let depth = 0, body = false, text = false;
    for (const t of scan(xml)) {
      if (t.text) continue;
      if (t.close) { if (--depth === 1) body = false; continue; }
      if (depth === 0 && t.name !== "office:document-content") return false;
      if (depth === 1) body = t.name === "office:body" && !t.empty;
      if (depth === 2 && body) {
        if (t.name !== "office:text" || text) return false;
        text = true;
      }
      if (!t.empty) depth++;
    }
    return text;
  }
  // The converted text of a text node is wrapped in a span of an automatic style that sets the replacement font, for
  // Western and complex script alike, with the size, weight, and slant the text had: nothing else changes.
  async function readOdt(zip) {
    const text = name => partText(zip, name);
    const content = await text("content.xml");
    if (content === null) throw new DocError("corrupt", "no content.xml");
    if (!hasTextBody(content)) throw new DocError("unsupported", "no OpenDocument text body", { format: "odf" });
    const stylesXml = await text("styles.xml");
    // Both parts can name an automatic style P1 of their own: a header is read with the styles of its part alone.
    const above = { faces: odtFaces(stylesXml), styles: new Map() };
    odtStyles(stylesXml, above.styles);
    const ctx = { faces: new Map([...above.faces, ...odtFaces(content)]), styles: new Map(above.styles) };
    odtStyles(content, ctx.styles);
    const parts = new Map([["content.xml", content], ...(stylesXml ? [["styles.xml", stylesXml]] : [])]);
    const pieces = [...odtPieces(content, "content.xml", ctx), ...(stylesXml ? odtPieces(stylesXml, "styles.xml", above) : [])];
    return {
      pieces,
      async save() {
        const replaced = new Map();
        for (const [name, xml] of parts) {
          const edits = [], styles = new Map(), prefix = name === "content.xml" ? "KcU" : "KcUs";
          // A file converted before holds such styles already.
          let last = 0;
          for (const p of pieces) {
            if (p.part !== name || p.out == null) continue;
            if (!p.out.trim()) { edits.push([p.start, p.end, odtEscape(p.out)]); continue; }
            const key = [p.size, p.weight, p.slant].join("|");
            if (!styles.has(key)) { do last++; while (ctx.styles.has("text:" + prefix + last)); styles.set(key, prefix + last); }
            edits.push([p.start, p.end, `<text:span text:style-name="${styles.get(key)}">${odtEscape(p.out)}</text:span>`]);
          }
          if (!edits.length) continue;
          const props = key => { const [size, weight, slant] = key.split("|"); let s = ""; for (const [k, v] of [["font-size", size], ["font-weight", weight], ["font-style", slant]]) if (v) s += ` fo:${k}="${escapeAttr(v)}" style:${k}-complex="${escapeAttr(v)}" style:${k}-asian="${escapeAttr(v)}"`; return s; };
          const defs = [...styles].map(([key, n]) => `<style:style style:name="${n}" style:family="text"><style:text-properties style:font-name="${escapeAttr(REPLACEMENT)}" style:font-name-asian="${escapeAttr(REPLACEMENT)}" style:font-name-complex="${escapeAttr(REPLACEMENT)}"${props(key)}/></style:style>`).join("");
          const face = `<style:font-face style:name="${escapeAttr(REPLACEMENT)}" svg:font-family="&apos;${escapeAttr(REPLACEMENT)}&apos;"/>`;
          const has = re => re.exec(xml);
          let m;
          if ((m = has(/<office:automatic-styles\s*\/>/))) edits.push([m.index, m.index + m[0].length, `<office:automatic-styles>${defs}</office:automatic-styles>`]);
          else if ((m = has(/<\/office:automatic-styles>/))) edits.push([m.index, m.index, defs]);
          else if ((m = has(/<office:(body|master-styles)[\s>]/))) edits.push([m.index, m.index, `<office:automatic-styles>${defs}</office:automatic-styles>`]);
          if (!odtFaces(xml).has(REPLACEMENT)) {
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
  const SKIP_RTF = new Set(["fonttbl", "colortbl", "stylesheet", "info", "pict", "objdata", "objclass", "objname", "objalias", "objsect", "themedata", "colorschememapping", "latentstyles", "datastore", "xmlnstbl",
    "listtable", "listoverridetable", "rsidtbl", "generator", "fldinst", "filetbl", "revtbl", "pgdsctbl", "mmathPr", "listtext", "pntext", "pntxta", "pntxtb", "bkmkstart",
    "bkmkend", "template", "operator", "title", "author", "atnid", "atnauthor", "atntime", "atnref", "atndate", "atnicn", "sp", "sn", "sv", "shprslt", "nonshppict", "falt", "panose"]);
  const STORY_RTF = new Set(["footnote", "header", "headerl", "headerr", "headerf", "footer", "footerl", "footerr", "footerf", "annotation", "shptxt", "ud", "upr", "txe", "xe", "tc"]);
  const READ_STARRED = new Set(["annotation", "ud", "shptxt"]);
  // Old text boxes and the text shown for an object. Word 2013 reads no Unicode in either, and showed Khmer there as
  // question marks, however it was written (2026-12-24). They are left as they are, with a warning.
  const APART_RTF = new Set(["dptxbxtext", "result"]);
  const HARD_RTF = new Set(["par", "sect", "page", "line", "cell", "row", "tab", "column", "lbr", "nestcell", "nestrow", "chftn", "chatn", "field", "fldrslt", "-", "_", "~", "bkmkstart", "bkmkend"]);
  const SYMBOL_RTF = { lquote: "\u2018", rquote: "\u2019", ldblquote: "\u201C", rdblquote: "\u201D", bullet: "\u2022", endash: "\u2013", emdash: "\u2014",
    enspace: "\u2002", emspace: "\u2003", qmspace: "\u2005", zwj: "\u200D", zwnj: "\u200C", ltrmark: "\u200E", rtlmark: "\u200F" };
  // The document supplies a default code page. A font can select another one by charset or explicitly by \cpg.
  const RTF_CHARSET = { 0: 1252, 2: 1252, 77: 10000, 128: 932, 129: 949, 130: 1361, 134: 936, 136: 950,
    161: 1253, 162: 1254, 163: 1258, 177: 1255, 178: 1256, 186: 1257, 204: 1251, 222: 874, 238: 1250, 254: 437 };
  const RTF_CODEPAGE = { 932: "shift_jis", 936: "gbk", 949: "euc-kr", 950: "big5", 10000: "macintosh",
    10007: "x-mac-cyrillic", 65001: "utf-8" };
  function readRtf(bytes, K) {
    let src = "";
    for (let i = 0; i < bytes.length; i += 8192) src += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    if (!/^\s*\{\\rtf/.test(src)) throw new DocError("corrupt", "not RTF");
    const fonts = new Map(), pieces = [], apart = [];
    let state = { font: null, page: 1252, uc: 1, skip: false, table: null, story: 0, deleted: false, hidden: false }, stack = [], deff = null, para = 0, stories = 0;
    let hard = true, pending = null, skipChars = 0, fontEntry = null, firstInGroup = false, tableEnd = -1, depth = 0, tableDepth = -1;
    const decoders = new Map();
    const pageOf = font => font?.cpg ?? RTF_CHARSET[font?.charset] ?? state.page;
    const decode = (raw, page) => {
      if (page === 1252) return raw.replace(/[\x80-\x9f]/g, ch => CP1252[ch.charCodeAt(0)]);
      if (!/[^\x00-\x7f]/.test(raw)) return raw;
      if (!decoders.has(page)) {
        try { decoders.set(page, new TextDecoder(RTF_CODEPAGE[page] || "windows-" + page, { fatal: true, ignoreBOM: true })); }
        catch { throw new DocError("unsupported", "RTF code page " + page, { format: "rtf" }); }
      }
      try { return decoders.get(page).decode(Uint8Array.from(raw, c => c.charCodeAt(0))); }
      catch { throw new DocError("corrupt", "invalid RTF bytes for code page " + page); }
    };
    // Literal bytes and \'hh escapes can form a single multibyte character. Keep the source offsets in RTF units.
    let raw = "", page = 1252;
    // Text that is left as it is does not refuse the file, whatever its bytes.
    const flushBytes = () => { if (raw) { try { pending.text += decode(raw, page); } catch (e) { if (!pending.apart) throw e; } raw = ""; } };
    const flush = () => { if (pending) { flushBytes(); (pending.apart ? apart : pieces).push(pending); pending = null; } };
    const where = () => state.story + ":" + para;
    // A fallback unit may also be one complete control word or symbol, including the payload of \bin.
    const fallback = (start, end) => {
      if (!skipChars) return false;
      skipChars--;
      if (pending && (pending.end === start || /^[\r\n]*$/.test(src.slice(pending.end, start)))) pending.end = end;
      return true;
    };
    const add = (ch, start, end, byte = false) => {
      if (state.skip || state.table) return;
      if (fallback(start, end)) return;
      const unseen = state.deleted || state.hidden, added = !!state.added;
      if (!pending || pending.font !== state.font || pending.end !== start || pending.unseen !== unseen || pending.added !== added || pending.para !== where()) {
        if (pending && (pending.unseen !== unseen || pending.added !== added || pending.para !== where())) hard = true;
        flush();
        const font = fonts.get(state.font ?? deff);
        // Khmer layout keys and symbol fonts preserve each byte, even in a document with a different language. So does a
        // font whose name stands for several layouts, unless the font table gives it a character set or a code page.
        page = font?.legacy || font?.charset === 2 || font?.known && font.charset == null && font.cpg == null ? 1252 : pageOf(font);
        pending = { text: "", font: state.font, para: where(), soft: !hard, start, end, unseen, added, apart: state.apart, upr: state.upr, ud: state.ud, look: [state.bold, state.slant, state.size] };
        hard = false;
      }
      if (byte) raw += ch;
      else { flushBytes(); pending.text += ch; }
      pending.end = end;
    };
    // A tab, a line break, or a non-breaking hyphen, for the preview alone: the control word stays as it is.
    const sign = text => { if (!state.skip && !state.table && !state.apart) pieces.push({ text, font: "", para: where(), fixed: true, soft: false, unseen: state.deleted || state.hidden, upr: state.upr, ud: state.ud }); };
    const n = src.length;
    let i = 0;
    while (i < n) {
      const c = src[i], start = i;
      if (c === "{") { if (depth > 5000) throw new DocError("limit", "RTF nesting"); skipChars = 0; stack.push(state); state = { ...state, open: i }; firstInGroup = true; depth++; i++; continue; }
      if (c === "}") {
        skipChars = 0;
        if (depth === tableDepth) { tableEnd = i; tableDepth = -1; }
        const was = state;
        state = stack.pop() || state; depth--;
        if (was.ud && !state.ud && was.upr) was.upr.close = i;
        if (was.story !== state.story || was.field !== state.field) { flush(); hard = true; }
        firstInGroup = false; i++; continue;
      }
      // A line end in the source says nothing, not even between the two bytes of one character.
      if (c === "\r" || c === "\n") { i++; if (raw && pending?.end === start) pending.end = i; continue; }
      if (c !== "\\") {
        let j = i;
        while (j < n && src[j] !== "\\" && src[j] !== "{" && src[j] !== "}" && src[j] !== "\r" && src[j] !== "\n") j++;
        const run = src.slice(i, j);
        firstInGroup = false;
        if (state.table === "entry" && fontEntry && !state.skip) {
          const semi = run.indexOf(";");
          if (fontEntry.nameStart < 0) fontEntry.nameStart = i;
          if (semi >= 0) {
            const name = decode(fontEntry.name + run.slice(0, semi), pageOf(fontEntry)).trim();
            fontEntry.nameEnd = i + semi;
            fonts.set(fontEntry.id, { ...fontEntry, name, legacy: !!K.layoutOfFont(name), known: !!K.fontInfo(name) });
            state.table = "table";
          }
          else fontEntry.name += run;
        } else if (!state.skip && !state.table) for (let k = 0; k < run.length; k++) add(run[k], i + k, i + k + 1, true);
        i = j; continue;
      }
      // A backslash: a control word, \'hh, or a control symbol.
      const d = src[i + 1];
      if (d === "'") {
        const h = parseInt(src.substr(i + 2, 2), 16); i += 4; firstInGroup = false;
        if (!isNaN(h)) {
          const ch = String.fromCharCode(h);
          if (state.table === "entry" && fontEntry && !state.skip) fontEntry.name += ch;
          else add(ch, start, i, true);
        }
        continue;
      }
      if (!/[a-zA-Z]/.test(d || "")) {
        i += 2; const sym = d;
        if (fallback(start, i)) { firstInGroup = false; continue; }
        if (sym === "*") { state.skip = true; state.starred = true; continue; }
        firstInGroup = false;
        if (sym === "~") add("\u00A0", start, i); else if (sym === "\\" || sym === "{" || sym === "}") add(sym, start, i, true);
        else if (HARD_RTF.has(sym)) { flush(); hard = true; if (sym === "_") sign("\u2011"); }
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
      if (w === "bin") i += Math.max(0, v || 0);
      if (fallback(start, i) || w === "bin") { firstInGroup = false; continue; }
      const first = firstInGroup;
      firstInGroup = false;
      if (first && STORY_RTF.has(w) && (!state.starred || READ_STARRED.has(w))) {
        // A \upr pair inside what is not read (the properties of the document) is not read either.
        flush(); hard = true; state.skip = (w === "upr" || w === "ud") && !!stack.at(-1)?.skip; state.starred = false; state.story = ++stories;
        // \upr holds one text twice, in ANSI and, in \ud, in Unicode: the second alone is written back (below). A pair
        // inside the ANSI copy of another goes with that copy.
        if (w === "upr") { state.upr = { start: state.open, outer: state.ud ? null : state.upr }; }
        if (w === "ud" && !state.ud && state.upr) { state.ud = true; state.upr.unicode = i; }
      } else if (first && APART_RTF.has(w) && !state.old) { flush(); hard = true; state.skip = state.starred = false; state.apart = true; state.story = ++stories; }
      else if (first && SKIP_RTF.has(w)) state.skip = true;
      // The copy of a shape for older programs says what the shape says, so nothing in it needs a warning.
      if (first && w === "shprslt") state.old = true;
      if (w === "field") state.field = start;
      if (w === "fonttbl") { state.table = "table"; state.skip = false; tableDepth = depth; continue; }
      if (state.table && w === "f") { state.table = "entry"; fontEntry = { id: v, name: "", nameStart: -1, nameEnd: -1, at: start }; continue; }
      if (state.table === "entry" && w === "fcharset" && fontEntry) { fontEntry.charset = v; continue; }
      if (state.table === "entry" && w === "cpg" && fontEntry) { fontEntry.cpg = v; continue; }
      if (state.table) continue;
      if (w === "f") state.font = v;
      else if (w === "ansicpg" && v > 0) state.page = v;
      else if (w === "mac") state.page = 10000;
      else if (w === "pc" || w === "pca") state.page = w === "pc" ? 437 : 850;
      else if (w === "deff") deff = v;
      else if (w === "plain") { state.font = deff; state.deleted = state.hidden = state.added = false; state.bold = state.slant = 0; state.size = 24; }
      else if (w === "b") state.bold = v === 0 ? 0 : 1;
      else if (w === "i") state.slant = v === 0 ? 0 : 1;
      else if (w === "fs" && v > 0) state.size = v;
      else if (w === "uc" && v >= 0) state.uc = v;
      else if (w === "deleted") { state.deleted = v !== 0; }
      else if (w === "v") state.hidden = v !== 0;
      else if (w === "revised") state.added = v !== 0;
      else if (w === "u") { const code = v < 0 ? v + 65536 : v; add(String.fromCharCode(code), start, i); if (!state.skip && !state.table) skipChars = state.uc; }
      else if (Object.hasOwn(SYMBOL_RTF, w)) add(SYMBOL_RTF[w], start, i);
      else if (HARD_RTF.has(w)) { flush(); hard = true; if (w === "tab") sign("\t"); else if (w === "line" || w === "lbr") sign("\n"); if (w === "par" || w === "sect" || w === "row" || w === "cell" || w === "nestcell") para++; }
    }
    flush();
    // Preserve both branches for write-back. Show only the Unicode branch
    // when present, including for an unconverted file in the romanizer.
    const paired = new Set(pieces.filter(p => p.upr && p.ud).map(p => p.upr));
    for (const p of pieces) {
      p.fontId = p.font ?? deff;
      p.font = fonts.get(p.fontId)?.name || "";
      if (paired.has(p.upr) && !p.ud) p.fallback = true;
    }
    const warnings = [];
    if (apart.some(p => fonts.get(p.font ?? deff)?.known && p.text.trim() && !/[\u1780-\u17ff]/.test(p.text)) || K.suggestsLegacy(apart.map(p => p.text).join("")))
      warnings.push("An old text box, or the text shown for an object, may hold legacy text. It is left as it is.");
    return {
      pieces, warnings,
      // The converted text of each piece in a group of its own that sets a new font entry for the replacement font, so
      // that the entries of the legacy fonts, and the text left in them, stay as they were.
      async save() {
        const edits = [], used = pieces.some(p => p.out != null && p.out.trim());
        const id = [...fonts.keys()].reduce((a, b) => Math.max(a, b), -1) + 1;
        const escape = t => t.split("").map(c => c === "\\" || c === "{" || c === "}" ? "\\" + c : c.charCodeAt(0) < 0x80 ? c : `\\u${c.charCodeAt(0) > 32767 ? c.charCodeAt(0) - 65536 : c.charCodeAt(0)}?`).join("");
        // The complex-script font is set as Word writes it (\rtlch\fcs1 \afN \ltrch\fcs0): a bare \afN inside a tracked
        // change makes Word 2013 drop the change and keep its text as ordinary text (Word 2013, 2026-12-21).
        // The bold, slant, and size set for Latin letters are set for complex script too, which Khmer is.
        const as = (word, v) => v === undefined ? "" : word + v;
        const wrap = (t, [bold, slant, size]) => t ? `{\\rtlch\\fcs1 \\af${id}${as("\\ab", bold)}${as("\\ai", slant)}${as("\\afs", size)} \\ltrch\\fcs0 \\f${id}\\uc1 ${escape(t)}}` : "";
        // A \upr pair with converted text becomes its Unicode copy alone, as text of the place it stands in, with its tabs,
        // notes, and formatting: Word 2013 shows both copies of a \upr in the body, and the Unicode one as question marks
        // (Word 2013, 2026-12-21).
        const single = new Set(pieces.filter(p => p.out != null && p.ud && p.upr?.close).map(p => p.upr));
        for (const u of single) edits.push([u.start + 1, u.unicode, ""], [u.close, u.close + 1, ""]);
        const gone = p => { if (single.has(p.upr) && !p.ud) return true; for (let u = p.upr?.outer; u; u = u.outer) if (single.has(u)) return true; return false; };
        for (const p of pieces) if (p.out != null && !gone(p))
          edits.push([p.start, p.end, wrap(p.out, p.look)]);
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
  // nothing. Distinguish editable formats, text-only imports, and unsupported containers.
  function kindOf(bytes, name) {
    const e = ext(name);
    if (starts(bytes, 0x50, 0x4B, 0x03, 0x04) || starts(bytes, 0x50, 0x4B, 0x05, 0x06)) {
      try {
        const zip = Zip.read(bytes);
        if (zip.entries.some(x => W_MAIN.test(x.name))) return "docx";
        if (zip.entries.some(x => P_MAIN.test(x.name))) return "pptx";
        if (isOdt(zip)) return "odt";
      } catch { return e === "odt" ? "odt" : FAMILY.docx.test("." + e) ? "docx" : FAMILY.pptx.test("." + e) ? "pptx" : "zip"; }
      return "zip";
    }
    if (starts(bytes, 0xD0, 0xCF, 0x11, 0xE0)) {
      // The streams at the root tell. Only where they cannot be listed, as in a protected or damaged file, are the names searched for.
      const names = library("cfb").names(bytes);
      if (!names.length && (holds(bytes, "EncryptedPackage") || holds(bytes, "EncryptionInfo"))) return "password";
      return names.includes("powerpoint document") || FAMILY.ppt.test("." + e) ? "ppt" : "doc";
    }
    if (starts(bytes, 0x7B, 0x5C, 0x72, 0x74, 0x66)) return "rtf";
    const probe = bytes.subarray(0, 4096);
    const encoding = starts(bytes, 0xff, 0xfe) ? "utf-16le" : starts(bytes, 0xfe, 0xff) ? "utf-16be" : "utf-8";
    const head = new TextDecoder(encoding).decode(probe).trimStart();
    if (/^%PDF/.test(head) || e === "pdf" || /%PDF-\d\.\d/.test(head.slice(0, 1024))) return "pdf";
    if (/^(?:mht|mhtml|epub)$/.test(e) || /^MIME-Version:[\s\S]*?\bmultipart\/related/im.test(head)) return "unsupported";
    const markup = head.replace(/^(?:(?:<\?xml[^>]*>|<!--[\s\S]*?-->)\s*)*/i, "");
    if (/^(?:html?|xhtml|xht)$/.test(e) || /^<(?:!doctype\s+html\b|html\b|head\b|body\b)/i.test(markup))
      return /^(?:xhtml|xht)$/.test(e) || /^<\?xml\b/i.test(head) ? "xhtml" : "html";
    if (/^(?:xml|svg|xsl|xsd|od[sp]|ot[pt]|xlsx)$/.test(e) || /^<\?xml\b/i.test(head)) return "unsupported";
    return (e === "doc" || e === "dot") && probe.includes(0) ? "doc" : "text";
  }
  function decodePlain(bytes) {
    const encoding = starts(bytes, 0xff, 0xfe) ? "utf-16le" : starts(bytes, 0xfe, 0xff) ? "utf-16be" : "utf-8";
    let text, used = encoding;
    try { text = new TextDecoder(encoding, { fatal: true }).decode(bytes); }
    catch { text = new TextDecoder(used = "windows-1252").decode(bytes); }
    return text.includes("\0") ? null : { text, encoding: used };
  }
  const imports = new Set(["pdf", "html", "xhtml", "doc"]);
  // The readers of single formats are files of their own, asked for by the first document that needs one.
  const LIBRARIES = { pdf: "PDF", doc: "DOC", html: "HTML", cfb: "CFB", ppt: "PPT", pptx: "PPTX" };
  function library(name) {
    const found = typeof module !== "undefined" && module.exports ? require("./" + name + ".js") : root["Khmercode" + LIBRARIES[name]];
    if (!found) throw new DocError("library", "Missing document reader");
    return found;
  }
  async function imported(K, bytes, name, kind) {
    const reader = library(kind === "xhtml" ? "html" : kind);
    const doc = await reader.read(bytes, name, DocError, K);
    if (!doc.pieces.some(p => p.text.trim())) throw new DocError("nottext", "No visible text");
    doc.importOnly = true;
    doc.warnings ||= [];
    return doc;
  }
  // ---- The corrected copy of a PDF (pdf-write.js) ----
  // What a reader may drop without a word: spaces, and signs that show nothing.
  const bare = s => s.replace(/[\s\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff\ufff9-\ufffb]+/g, "");
  // Each line of an edited text on the line it stands for. Lines that stand once in both texts, in the same order, hold
  // the rest in place, however many lines were added or taken out. Between two of them the lines go one to one. One too
  // many joins the line before it, so that no word is lost, and only its place can be off.
  // Where every line is repeated: the longest run of lines the two passages share, of all ways to match them.
  function common(old, i0, i1, now, j0, j1) {
    const w = j1 - j0 + 1, t = new Uint16Array((i1 - i0 + 1) * w), out = [];
    for (let i = i1 - 1; i >= i0; i--) for (let j = j1 - 1; j >= j0; j--) {
      const k = (i - i0) * w + j - j0;
      t[k] = old[i] === now[j] && old[i].trim() ? t[k + w + 1] + 1 : Math.max(t[k + w], t[k + 1]);
    }
    for (let i = i0, j = j0; i < i1 && j < j1;) {
      const k = (i - i0) * w + j - j0;
      if (old[i] === now[j] && old[i].trim()) out.push([i++, j++]); else if (t[k + w] >= t[k + 1]) i++; else j++;
    }
    return out;
  }
  function placeLines(old, now) {
    const out = old.map(() => []), todo = [[0, old.length, 0, now.length]];
    while (todo.length) {
      let [i0, i1, j0, j1] = todo.pop();
      while (i0 < i1 && j0 < j1 && old[i0] === now[j0]) { out[i0++].push([now[j0], j0]); j0++; }
      const tail = [];
      while (i0 < i1 && j0 < j1 && old[i1 - 1] === now[j1 - 1]) tail.push([--i1, --j1]);
      for (const [i, j] of tail) out[i].push([now[j], j]);
      if (j0 === j1) continue;
      const once = (a, s, e) => { const m = new Map(); for (let k = s; k < e; k++) if (a[k].trim()) m.set(a[k], m.has(a[k]) ? -1 : k); return m; };
      const there = once(now, j0, j1);
      let pairs = [...once(old, i0, i1)].filter(([l, i]) => i >= 0 && there.get(l) >= 0).map(([l, i]) => [i, there.get(l)]);
      if (!pairs.length && (i1 - i0) * (j1 - j0) <= 250000) pairs = common(old, i0, i1, now, j0, j1);
      // The longest run of them that keeps the order.
      const ends = [], from = [];
      pairs.forEach(([, j], k) => {
        let lo = 0, hi = ends.length;
        while (lo < hi) { const mid = lo + hi >> 1; if (pairs[ends[mid]][1] < j) lo = mid + 1; else hi = mid; }
        from[k] = lo ? ends[lo - 1] : -1; ends[lo] = k;
      });
      if (!ends.length) {
        for (let j = j0; j < j1; j++) out[Math.max(0, i1 > i0 ? Math.min(i0 + j - j0, i1 - 1) : i0 - 1)].push([now[j], j]);
        continue;
      }
      let i2 = i1, j2 = j1;
      for (let k = ends.at(-1); k >= 0; k = from[k]) {
        const [i, j] = pairs[k];
        todo.push([i + 1, i2, j + 1, j2]); out[i].push([now[j], j]); i2 = i; j2 = j;
      }
      todo.push([i0, i2, j0, j2]);
    }
    return out.map(l => l.sort((a, b) => a[1] - b[1]).map(x => x[0]).join(" "));
  }
  // The reader can take two printed lines for one run, the second under the first or beside it. Each gets its own part of
  // the text: what stands on each is converted alone, and must be what the whole has there.
  function printedLines(run, convert) {
    const { marks, source, text } = run, cuts = [[0, 0]];
    for (let k = 1; k < (marks?.length || 0); k++) {
      if (Math.abs(marks[k][3] - marks[k - 1][3]) <= marks[k][4] * 0.5) continue;
      const [s, t] = cuts.at(-1), before = convert(source.slice(s, marks[k][0]));
      if (before === null || !text.startsWith(before, t)) return [run];
      cuts.push([marks[k][0], t + before.length]);
    }
    return cuts.map(([s, t], i) => {
      const [s1, t1] = cuts[i + 1] || [source.length, text.length], own = marks?.filter(m => m[0] >= s && (m[0] < s1 || i === cuts.length - 1)).map(m => [m[0] - s, ...m.slice(1)]);
      return { ...run, source: source.slice(s, s1), text: text.slice(t, t1), marks: own?.length ? own : marks, xs: run.xs?.slice(s, s1), ends: run.ends?.slice(s, s1) };
    });
  }
  // The words of a source, [start, end] each. What parts them is a key that gives a space. In some layouts another key
  // does, and the space bar gives a break with no width, but only between Khmer letters: the way to cut that gives as many
  // words as the text has is taken.
  function typedWords({ source, text }, convert) {
    const gaps = new Map(), count = (text.match(/\S+/g) || []).length;
    for (const c of source) if (!gaps.has(c)) gaps.set(c, /^\s+$/.test(convert(c) ?? c));
    const cut = gap => {
      const out = [];
      let from = -1;
      for (let k = 0; k <= source.length; k++) {
        if (k === source.length || gap(source[k])) { if (from >= 0) out.push([from, k]); from = -1; }
        else if (from < 0) from = k;
      }
      return out;
    };
    const ways = [c => gaps.get(c), c => c !== " " && gaps.get(c), c => /\s/.test(c)].map(cut);
    return ways.find(w => w.length === count) || ways[0];
  }
  // Which characters of the source each cluster of the text was typed with: [place in the text, place in the source], one
  // after the other. A cluster is converted alone, and must come out as it stands in the text. Where that fails, the
  // rest of the word is left out, and shares the room there is.
  function clusterStarts({ source, text, words }, clusters, convert) {
    const b = [...text.matchAll(/\S+/g)], out = [];
    if (words.length !== b.length) return out;
    b.forEach((word, i) => {
      const typed = source.slice(...words[i]), end = typed.length;
      let from = 0, at = 0;
      for (const c of clusters(word[0])) {
        // A break with no width comes from the space bar, which gives a space here, where no letter follows it.
        const open = s => s?.replace(/[\s\u200b]+$/, ""), want = open(c);
        if (want) while (typed[from] === " ") from++;
        out.push([word.index + at, words[i][0] + from]);
        let k = 1;
        while (from + k <= end && k <= 16 && open(convert(typed.slice(from, from + k))) !== want) k++;
        if (from + k > end || k > 16) return;
        if (want !== c) while (typed[from + k] === " ") k++;
        from += k; at += c.length;
      }
    });
    return out;
  }
  // What the layer of each page to correct spells. A page needs one where a font was converted or a line edited.
  function corrections(pieces, text, convert, clusters) {
    const lines = [], said = p => (p.out ?? p.text).replace(/[\r\n]+/g, " ");
    for (const p of pieces) {
      if (!lines.length || lines.at(-1).para !== p.para) lines.push({ para: p.para, page: p.page, pieces: [] });
      lines.at(-1).pieces.push(p);
    }
    const old = lines.map(l => l.pieces.map(said).join(""));
    const now = text === undefined || text === old.join("\n") ? old : placeLines(old, text.replace(/[\ud800-\udfff]/gu, "\ufffd").split("\n"));
    const pages = new Map();
    lines.forEach((l, k) => {
      const page = pages.get(l.page) || pages.set(l.page, { page: l.page, runs: [], needed: false }).get(l.page);
      if (now[k] !== old[k]) {
        const { at } = l.pieces[0], wide = Math.hypot(at[0], at[1]) || 1;
        const width = Math.max(...l.pieces.map(p => ((p.at[4] - at[4]) * at[0] + (p.at[5] - at[5]) * at[1]) / wide + p.width));
        page.needed = true;
        page.runs.push({ at, width, marks: null, source: now[k], text: now[k] });
        return;
      }
      let before = null;
      const first = page.runs.length;
      for (const p of l.pieces) {
        page.needed ||= p.out != null || !!p.mode;
        const run = { at: p.at, width: p.width, marks: p.marks, xs: p.xs, ends: p.ends, source: p.source ?? p.text, text: said(p) };
        // A sign drawn apart from its letter joins it: PDFium sorts what overlaps by its place, and would part them.
        const sign = before && /[\u1780-\u17d3]$/.test(before.text) && run.text.match(/^(?:\u17d2[\u1780-\u17b3]|[\u17b4-\u17d1\u17dd])+/);
        if (sign) { before.text += sign[0]; run.text = run.text.slice(sign[0].length); }
        const alone = s => p.mode ? null : p.out == null ? s.replace(/[\r\n]+/g, " ") : convert(p.font, s), parts = printedLines(run, alone);
        for (const part of parts) { part.words = typedWords(part, alone); part.starts = clusterStarts(part, clusters, alone); }
        page.runs.push(...parts);
        if (run.text) before = parts.at(-1);
      }
      // Spaces that end a printed line show nothing, and a selection would run on past the words.
      let end = true;
      for (let k = page.runs.length - 1; k >= first; k--) {
        const run = page.runs[k], up = m => m ? m[3] : 0;
        if (k < page.runs.length - 1 && page.runs[k + 1].at === run.at && up(run.marks?.at(-1)) !== up(page.runs[k + 1].marks?.[0])) end = true;
        if (end) run.text = run.text.trimEnd();
        if (run.text) end = false;
      }
    });
    return [...pages.values()].filter(p => p.needed);
  }
  async function correctPDF(K, doc, bytes, name, text) {
    const node = typeof module !== "undefined" && module.exports;
    const writer = node ? require("./pdf-write.js") : root.KhmercodePDFWrite, reader = node ? require("./pdf.js") : root.KhmercodePDF;
    const layouts = new Map(doc.fonts.map(f => [f.name, f.layout]));
    // The same few letters are converted again and again to find which key each came from.
    const known = new Map();
    const convert = (font, s) => {
      if (!layouts.get(font)) return null;
      if (!known.has(font)) known.set(font, new Map());
      const mine = known.get(font);
      let out = mine.get(s);
      if (out === undefined) { out = K.toUnicode(legacyText(s), layouts.get(font), null, font); if (s.length <= 16 && mine.size < 100000) mine.set(s, out); }
      return out;
    };
    const pages = corrections(doc.pieces, text, convert, writer.clusters);
    if (!pages.length) throw new DocError("nothing");
    let copy, back;
    try { copy = await writer.correct(bytes, pages, { pageCount: doc.pages }); }
    catch (e) { throw new DocError(e instanceof writer.WriteError ? e.kind : "damaged", e.message); }
    // Nothing is saved on trust: the copy is read as any PDF is, and must say what was meant, page by page.
    try { back = await reader.read(copy, name, DocError, K); }
    catch (e) {
      // With all of its text taken out, a document reads as a scan.
      if (e.kind !== "scan" || pages.some(p => p.runs.some(r => bare(r.text)))) throw new DocError("check", e.message);
      back = { pieces: [], leaks: 0, pages: doc.pages };
    }
    const got = new Map();
    for (const p of back.pieces) got.set(p.page, (got.get(p.page) || "") + p.text);
    // The reader turns letters written from right to left, which stray codes can be: they are compared without their order.
    const same = (a, b) => a === b || /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/.test(a) && [...a].sort().join("") === [...b].sort().join("");
    const off = pages.find(p => !same(bare(p.runs.map(r => r.text).join("")), bare(got.get(p.page) || "")));
    if (off || back.leaks || back.pages !== doc.pages) throw new DocError("check", off ? "page " + off.page : back.leaks + " characters left");
    return copy;
  }
  const TOOLS = { partText, scan, attrsOf, xmlText, escapeXml, escapeAttr, splice, DocError, REPLACEMENT, Zip };
  const refused = e => e instanceof DocError ? e : new DocError(["password", "limit", "browser"].includes(e.kind) ? e.kind : "corrupt", e.message);
  async function open(K, bytes, name, decodeText) {
    if (bytes.length > 50 * 1024 * 1024) throw new DocError("limit", "Document exceeds 50 MB");
    const kind = kindOf(bytes, name);
    let doc;
    if (kind === "docx" || kind === "odt" || kind === "pptx") {
      let zip;
      try { zip = Zip.read(bytes); } catch (e) { throw new DocError("corrupt", e.message); }
      if (zip.entries.some(e => e.encrypted)) throw new DocError("password", "encrypted entries");
      if (kind === "odt" && zip.get("META-INF/manifest.xml")) {
        let manifest;
        try { manifest = new TextDecoder().decode(await zip.get("META-INF/manifest.xml").data()); } catch (e) { throw refused(e); }
        if (/manifest:encryption-data/.test(manifest)) throw new DocError("password", "encrypted OpenDocument");
      }
      try { doc = kind === "docx" ? await readDocx(zip, K) : kind === "pptx" ? await library("pptx").read(zip, K, TOOLS) : await readOdt(zip); }
      catch (e) { throw refused(e); }
    } else if (kind === "ppt") doc = library("ppt").read(bytes, name, DocError, K, TOOLS);
    else if (kind === "rtf") doc = readRtf(bytes, K);
    else if (imports.has(kind)) doc = await imported(K, bytes, name, kind);
    else if (kind === "text") {
      const read = (decodeText || decodePlain)(bytes);
      if (!read) throw new DocError("nottext", "no text");
      doc = readText(read.text); doc.encoding = read.encoding;
    } else throw new DocError(kind === "password" ? "password" : "unsupported", kind, { format: kind });
    doc.format = kind;
    const fonts = new Map();
    let before = null;
    for (const p of doc.pieces) {
      // A word can be split over several runs: they are judged as one text.
      const joined = p.soft && before && !before.fixed && !before.preserve && before.font === p.font && before.para === p.para;
      before = p;
      if (p.fixed) continue;
      const f = fonts.get(p.font) || fonts.set(p.font, { name: p.font, chars: 0, parts: [] }).get(p.font);
      if (fonts.size > 512) throw new DocError("limit", "Too many different fonts");
      // Some documents use one default family for several scripts. Keep
      // Unicode runs out of both the evidence and the subsequent rewrite.
      if (kind !== "text" && (khmerScript.test(p.text) || otherScript.test(p.text) && !K.fontInfo(p.font))) {
        p.preserve = true;
        if (khmerScript.test(p.text)) f.protectedScript = "unicode-khmer";
        else f.protectedScript ||= "other-script";
        continue;
      }
      if (f.chars < 400000) f.parts.push((joined || !f.parts.length ? "" : "\n") + p.text.slice(0, 400000 - f.chars));
      f.chars += p.text.length;
    }
    for (const f of fonts.values()) {
      f.text = f.parts.join("");
      delete f.parts;
      f.decision = kind === "text" ? decide(K, f.name, f.text) : classify(K, f);
      f.layout = f.decision.layout;
      await new Promise(r => setTimeout(r));
    }
    const rank = f => f.layout ? 0 : f.category === "possible-legacy" ? 1 : 2;
    doc.fonts = [...fonts.values()].sort((a, b) => rank(a) - rank(b) || b.chars - a.chars);
    // Converts with the layout now chosen for each font (null leaves a font as it is); gives the text for a preview.
    function preview() {
      let out = "", para = null;
      for (const p of doc.pieces) {
        if (p.fallback || p.unseen) continue;
        if (para !== null && p.para !== para) out += "\n";
        para = p.para;
        out += p.out ?? p.text;
      }
      return out;
    }
    doc.convert = () => {
      const lay = new Map(doc.fonts.map(f => [f.name, f.layout || null]));
      doc.moved = convertPieces(K, doc.pieces, f => lay.get(f) || null);
      return preview();
    };
    doc.convertAsync = async () => {
      const lay = new Map(doc.fonts.map(f => [f.name, f.layout || null]));
      doc.moved = await convertPiecesAsync(K, doc.pieces, f => lay.get(f) || null);
      return preview();
    };
    doc.write = async () => {
      const text = await doc.convertAsync();
      return doc.importOnly ? new TextEncoder().encode("\uFEFF" + text) : doc.save();
    };
    if (kind === "pdf") {
      doc.correctable = () => doc.pieces.some(p => p.out != null || p.mode);
      doc.correct = text => correctPDF(K, doc, bytes, name, text);
    }
    // The name keeps its own ending where the format has several: a file with macros, a template, or a show.
    doc.outputName = name.replace(/(\.[^.]+)?$/, m => "-unicode" + (doc.importOnly || kind === "text" ? ".txt" : (FAMILY[kind] || new RegExp("^\\." + kind + "$", "i")).test(m) ? m : "." + kind));
    return doc;
  }

  const api = { open, kindOf, decide, convertPieces, legacyText, scan, placeLines, REPLACEMENT, DocError, imports };
  root.KhmercodeDocuments = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
