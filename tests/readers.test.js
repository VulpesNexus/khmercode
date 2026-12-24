// What the readers must keep apart, leave alone, or not show, each case on a small file made here. A saved file is read
// again, and compared with its source: with the converted passages put back, it must be the source to the byte.
const test = require("node:test"), assert = require("node:assert/strict");
const K = require("../js/khmercode.js"), D = require("../js/documents.js"), Zip = require("../js/zip.js");
const { KH, legacy, rtfText } = require("./fixtures.js");
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const LANGUAGE = esc(legacy("language", "limon")), MARKET = esc(legacy("market", "limon")), NEW = "Khmer OS Battambang";
const part = async (bytes, name) => new TextDecoder().decode(await Zip.read(bytes).get(name).data());
const styleNames = xml => [...xml.matchAll(/<style:style style:name="([^"]+)"/g)].map(m => m[1]);
// Saves a document, checks that every part but the changed ones is copied byte for byte and that the copy reads as the
// preview did, and gives the copy.
async function saved(doc, bytes, changed) {
  const shown = doc.convert(), out = await doc.write(), old = Zip.read(bytes), now = Zip.read(out);
  assert.deepEqual(now.entries.map(e => e.name), old.entries.map(e => e.name));
  for (const e of old.entries) if (!changed.includes(e.name)) assert.deepEqual(now.get(e.name).whole(), e.whole(), e.name);
  assert.equal((await D.open(K, out, "again." + doc.format)).convert(), shown);
  return out;
}

// ---- OpenDocument ----
const by = ["<", "</"].map(b => b + "dc:creator>").join("Sok Dara");
const faces = `<office:font-face-decls><style:font-face style:name="Limon S1" svg:font-family="'Limon S1'"/><style:font-face style:name="Arial" svg:font-family="Arial"/></office:font-face-decls>`;
const P = (name, font, more = "") => `<style:style style:name="${name}" style:family="paragraph"><style:text-properties style:font-name="${font}"${more}/></style:style>`;
const contentXml = (auto, body) => `<office:document-content>${faces}<office:automatic-styles>${auto}</office:automatic-styles><office:body><office:text>${body}</office:text></office:body></office:document-content>`;
const stylesXml = (named, auto = "", footer = "") => `<office:document-styles>${faces}<office:styles>${named}</office:styles><office:automatic-styles>${auto}</office:automatic-styles><office:master-styles><style:master-page><style:footer>${footer}</style:footer></style:master-page></office:master-styles></office:document-styles>`;
const odt = (content, styles) => Zip.make([["mimetype", "application/vnd.oasis.opendocument.text", true], ["meta.xml", "<office:document-meta/>"], ["content.xml", content], ...(styles ? [["styles.xml", styles]] : [])]);
// The source again: the converted passages in the keys they were typed with, without the styles and the font added.
const undone = xml => xml.replace(/<text:span text:style-name="KcUs?\d+">([^<]*)<\/text:span>/g, (all, t) => t === KH.language ? LANGUAGE : t === KH.market ? MARKET : all)
  .replace(/<style:style style:name="KcUs?\d+".*?<\/style:style>/g, "").replace(/<style:font-face style:name="Khmer OS Battambang"[^>]*>/, "");

test("ODT: a footer is read with the styles of its own part, where the body has a style of the same name", async () => {
  const footer = `<text:p text:style-name="P1">Annual report of the Ministry</text:p>`;
  let content = contentXml(P("P1", "Limon S1"), `<text:p text:style-name="P1">${LANGUAGE}</text:p>`), styles = stylesXml("", P("P1", "Arial"), footer);
  let bytes = await odt(content, styles), d = await D.open(K, bytes, "a.odt");
  assert.deepEqual(d.fonts.map(f => f.name).sort(), ["Arial", "Limon S1"]);
  assert.equal(d.convert(), KH.language + "\nAnnual report of the Ministry");
  assert.equal(undone(await part(await saved(d, bytes, ["content.xml"]), "content.xml")), content);
  // The other way round: a legacy footer under a body in Latin letters.
  content = contentXml(P("P1", "Arial"), `<text:p text:style-name="P1">Plain</text:p>`); styles = stylesXml("", P("P1", "Limon S1"), `<text:p text:style-name="P1">${LANGUAGE}</text:p>`);
  bytes = await odt(content, styles); d = await D.open(K, bytes, "a.odt");
  const out = await part(await saved(d, bytes, ["styles.xml"]), "styles.xml");
  assert.ok(out.includes(KH.language)); assert.equal(undone(out), styles);
  // Each part that uses the new font declares it.
  bytes = await odt(contentXml(P("P1", "Limon S1"), `<text:p text:style-name="P1">${MARKET}</text:p>`), styles);
  const both = await saved(await D.open(K, bytes, "a.odt"), bytes, ["content.xml", "styles.xml"]);
  for (const name of ["content.xml", "styles.xml"]) assert.equal((await part(both, name)).split(`<style:font-face style:name="${NEW}"`).length, 2, name);
  // Also where the other part declares it already.
  const declared = xml => xml.replace("</office:font-face-decls>", `<style:font-face style:name="${NEW}" svg:font-family="'${NEW}'"/>$&`);
  for (const [c, s, name] of [[declared(content), styles, "styles.xml"], [contentXml(P("P1", "Limon S1"), `<text:p text:style-name="P1">${MARKET}</text:p>`), declared(stylesXml("", P("P1", "Arial"), footer)), "content.xml"]]) {
    bytes = await odt(c, s);
    assert.equal((await part(await saved(await D.open(K, bytes, "a.odt"), bytes, [name]), name)).split(`<style:font-face style:name="${NEW}"`).length, 2, name);
  }
});

test("ODT: who wrote a comment and when, and the title, description, and bytes of a picture, stay as they are", async () => {
  const note = `<office:annotation>${by}<dc:date>2010-05-04T10:00:00</dc:date><meta:creator-initials>SD</meta:creator-initials><loext:sender-initials>SD</loext:sender-initials><meta:date-string>May 4</meta:date-string>`;
  const frame = `<draw:frame><draw:image><office:binary-data>iVBORw0KGgoAAAANSUhEUgAA</office:binary-data></draw:image><svg:title>Picture one</svg:title><svg:desc>Some words</svg:desc></draw:frame>`;
  const content = contentXml(P("P1", "Limon S1"), `<text:p text:style-name="P1">${LANGUAGE}${note}<text:p text:style-name="P1">${MARKET}</text:p></office:annotation>${frame}${MARKET}</text:p>`);
  const bytes = await odt(content), d = await D.open(K, bytes, "a.odt");
  assert.equal(d.pieces.length, 3);
  const out = await part(await saved(d, bytes, ["content.xml"]), "content.xml");
  assert.ok(out.includes(note)); assert.ok(out.includes(frame)); assert.equal(undone(out), content);
});

test("ODT: the text of a field and a formula take no span, and stay as they are", async () => {
  const fields = `<text:page-number text:select-page="current">12</text:page-number><text:date text:fixed="true">4 May</text:date><text:bookmark-ref text:ref-name="a">${MARKET}</text:bookmark-ref><text:bibliography-mark text:identifier="b">[Ch 1]</text:bibliography-mark>`;
  const formula = "<draw:frame><draw:object><math:math><math:mi>mass</math:mi><math:mo>=</math:mo></math:math></draw:object></draw:frame>";
  const content = contentXml(P("P1", "Limon S1"), `<text:p text:style-name="P1">${LANGUAGE}${fields}${formula}${LANGUAGE}</text:p><text:h text:style-name="P1"><text:number>1.</text:number>${MARKET}</text:h>`);
  const bytes = await odt(content), d = await D.open(K, bytes, "a.odt");
  // A field shows in the preview as it is typed. A formula does not.
  assert.equal(d.convert(), `${KH.language}124 May${legacy("market", "limon")}[Ch 1]${KH.language}\n1.${KH.market}`);
  const out = await part(await saved(d, bytes, ["content.xml"]), "content.xml");
  assert.ok(out.includes(fields) && out.includes(formula));
  assert.equal(undone(out), content);
});

test("ODT: a file converted twice gets new style names", async () => {
  const content = contentXml(P("P1", "Limon S1", ' fo:font-size="22pt"') + P("P2", "Limon R1", ' fo:font-size="40pt"'), `<text:p text:style-name="P1">${LANGUAGE}</text:p><text:p text:style-name="P2">${MARKET}</text:p>`);
  let bytes = await odt(content), d = await D.open(K, bytes, "a.odt");
  d.fonts.find(f => f.name === "Limon R1").layout = null;
  bytes = await d.write(); d = await D.open(K, bytes, "b.odt");
  const out = await part(await saved(d, bytes, ["content.xml"]), "content.xml");
  assert.deepEqual(styleNames(out), ["P1", "P2", "KcU1", "KcU2"]);
  assert.ok(out.includes(`"KcU1">${KH.language}`)); assert.ok(out.includes(`"KcU2">${KH.market}`));
  assert.match(out, /"KcU1"[^>]*><style:text-properties[^>]* fo:font-size="22pt"/); assert.match(out, /"KcU2"[^>]*><style:text-properties[^>]* fo:font-size="40pt"/);
  assert.equal(undone(out), content);
});

test("ODT: a size in percent is worked out from the size above it", async () => {
  const size = v => ` fo:font-size="${v}"`, under = (name, parent, v) => P(name, "Limon S1", size(v)).replace(' style:family="paragraph"', `$& style:parent-style-name="${parent}"`);
  const written = async (named, style) => {
    const content = contentXml("", `<text:h text:style-name="${style}">${LANGUAGE}</text:h>`), bytes = await odt(content, stylesXml(named));
    const out = await part(await saved(await D.open(K, bytes, "a.odt"), bytes, ["content.xml"]), "content.xml");
    assert.equal(undone(out), content);
    return [...out.matchAll(/ (?:fo:font-size|style:font-size-complex|style:font-size-asian)="([^"]+)"/g)].map(m => m[1]).join(" ");
  };
  const base = `<style:default-style style:family="paragraph"><style:text-properties${size("12pt")}/></style:default-style>${P("H", "Arial", size("14pt"))}`;
  assert.equal(await written(base + under("H1", "H", "130%"), "H1"), "18.2pt 18.2pt 18.2pt");
  assert.equal(await written(base + under("H1", "H", "200%") + under("H2", "H1", "50%"), "H2"), "14pt 14pt 14pt");
  assert.equal(await written(base + P("Q", "Limon S1", size("150%")), "Q"), "18pt 18pt 18pt");
  // With no size to work it out from, none is written: the text keeps that of its paragraph.
  assert.equal(await written(P("Q", "Limon S1", size("150%")), "Q"), "");
});

test("ODT: deleted and hidden text is kept, and not shown", async () => {
  const hides = `<style:style style:name="T9" style:family="text"><style:text-properties text:display="none"/></style:style>`;
  const content = contentXml(P("P1", "Limon S1") + hides, `<text:tracked-changes><text:changed-region><text:deletion><office:change-info>${by}</office:change-info><text:p text:style-name="P1">${MARKET}<text:tab/><text:s text:c="3"/></text:p></text:deletion></text:changed-region></text:tracked-changes>`
    + `<text:p text:style-name="P1">${LANGUAGE}<text:span text:style-name="T9">${MARKET}<text:line-break/></text:span></text:p>`);
  const bytes = await odt(content), d = await D.open(K, bytes, "a.odt");
  assert.equal(d.convert(), KH.language);
  const out = await part(await saved(d, bytes, ["content.xml"]), "content.xml");
  assert.equal(out.split(KH.market).length - 1, 2); assert.equal(undone(out), content);
});

test("ODT: a paragraph style and a frame style can have one name", async () => {
  const styles = stylesXml(P("Body", "Limon S1", ' fo:font-size="20pt"') + `<style:style style:name="Body" style:family="graphic"><style:text-properties fo:font-size="9pt"/></style:style>`);
  const content = contentXml("", `<text:p text:style-name="Body">${LANGUAGE}</text:p>`), bytes = await odt(content, styles), d = await D.open(K, bytes, "a.odt");
  assert.deepEqual(d.fonts.map(f => [f.name, f.decision.kind]), [["Limon S1", "named"]]);
  const out = await part(await saved(d, bytes, ["content.xml"]), "content.xml");
  assert.ok(out.includes(' fo:font-size="20pt"')); assert.equal(undone(out), content);
});

// ---- Word ----
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const documentXml = body => `<w:document ${W}><w:body>${body}</w:body></w:document>`;
const word = (xml, styles) => Zip.make([["[Content_Types].xml", "<Types/>"], ["word/document.xml", xml], ...(styles ? [["word/styles.xml", `<w:styles ${W}>${styles}</w:styles>`]] : [])]);
const props = (font, first = "", last = "") => `<w:rPr>${first}<w:rFonts w:ascii="${font}" w:hAnsi="${font}"${font === NEW ? ` w:cs="${NEW}"` : ""}/>${last}</w:rPr>`;
// A document with passages in Limon, and the same as it must be saved: [key, more...] gives a run, or its converted copy.
const twice = make => [make((k, ...more) => [props("Limon S1", ...more), esc(legacy(k, "limon"))]), make((k, ...more) => [props(NEW, ...more), KH[k]])];

test("Word: a text box in a run leaves that run its own font", async () => {
  // The mark of a paragraph and a content control in the box name fonts too, and its tab stops are no tabs of the run.
  const box = (font, text) => `<w:pict><v:shape><v:textbox><w:txbxContent><w:sdt><w:sdtPr>${props(font === "Arial" ? "Tahoma" : "Limon R1")}</w:sdtPr><w:sdtContent><w:p><w:pPr><w:tabs><w:tab w:val="left" w:pos="720"/></w:tabs>${props(font)}</w:pPr><w:r>${text}</w:r></w:p></w:sdtContent></w:sdt></w:txbxContent></v:textbox></v:shape></w:pict>`;
  for (const [source, want, shown] of [
    [...twice(limon => { const [p, t] = limon("language"); return documentXml(`<w:p><w:r>${p}<w:t>${t}</w:t>${box("Arial", props("Arial") + "<w:t>Box</w:t>")}</w:r></w:p>`); }), KH.language + "\nBox"],
    [...twice(limon => { const [p, t] = limon("market"); return documentXml(`<w:p><w:r>${props("Arial")}<w:t>Plain English words here as well</w:t>${box("Limon S1", p + `<w:t>${t}</w:t>`)}</w:r></w:p>`); }), "Plain English words here as well\n" + KH.market]
  ]) {
    const bytes = await word(source), d = await D.open(K, bytes, "a.docx");
    assert.equal(d.convert(), shown);
    assert.equal(await part(await saved(d, bytes, ["word/document.xml"]), "word/document.xml"), want);
  }
});

test("Word: text hidden by a style is kept, and not shown", async () => {
  const styles = `<w:style w:type="character" w:styleId="Hid"><w:rPr><w:vanish/></w:rPr></w:style><w:style w:type="character" w:styleId="Sub"><w:basedOn w:val="Hid"/></w:style>`
    + `<w:style w:type="character" w:styleId="Not"><w:basedOn w:val="Hid"/><w:rPr><w:vanish w:val="off"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="HP"><w:rPr><w:vanish w:val="1"/></w:rPr></w:style>`;
  const style = id => `<w:rStyle w:val="${id}"/>`, under = '<w:pPr><w:pStyle w:val="HP"/></w:pPr>';
  const [source, want] = twice(limon => {
    const run = (...a) => { const [p, t] = limon(...a); return `<w:r>${p}<w:t>${t}</w:t></w:r>`; }, tabbed = (...a) => run(...a).replace("</w:r>", "<w:tab/></w:r>");
    return documentXml(`<w:p>${run("language")}${tabbed("market", style("Hid"))}${tabbed("market", style("Sub"))}</w:p><w:p>${run("thanks", style("Not"))}</w:p>`
      + `<w:p>${under}${tabbed("market")}${run("language", "", '<w:vanish w:val="0"/>')}</w:p><w:p>${under}${run("school", style("Hid"))}</w:p>`);
  });
  const bytes = await word(source, styles), d = await D.open(K, bytes, "a.docx");
  // Two styles that hide, one of the paragraph and one of the characters, undo each other.
  assert.equal(d.convert(), [KH.language, KH.thanks, KH.language, KH.school].join("\n"));
  assert.equal(await part(await saved(d, bytes, ["word/document.xml"]), "word/document.xml"), want);
  // Hiding set for the whole document, or by the style of the paragraphs that name none: a run can still say otherwise.
  for (const all of ["<w:docDefaults><w:rPrDefault><w:rPr><w:vanish/></w:rPr></w:rPrDefault></w:docDefaults>", '<w:style w:type="paragraph" w:default="1" w:styleId="N"><w:rPr><w:vanish/></w:rPr></w:style>']) {
    const [from, to] = twice(limon => documentXml("<w:p>" + [limon("language"), limon("market", "", '<w:vanish w:val="off"/>')].map(([p, t]) => `<w:r>${p}<w:t>${t}</w:t></w:r>`).join("") + "</w:p>"));
    const file = await word(from, all), e = await D.open(K, file, "a.docx");
    assert.equal(e.convert(), KH.market);
    assert.equal(await part(await saved(e, file, ["word/document.xml"]), "word/document.xml"), to);
  }
});

test("Word and ODT: no part of a word passes from hidden text to shown text, or back", async () => {
  // Cut inside សាលារៀន after the key of េ, which is typed before its letter. Read as one, the sign would leave its side.
  const typed = legacy("school", "limon"), cut = typed.indexOf("salae") + 5, sides = [typed.slice(0, cut), typed.slice(cut)], alone = sides.map(s => K.toUnicode(s, "limon", null, "Limon S1"));
  assert.notEqual(K.toUnicode(typed, "limon").indexOf(alone[1]), -1); assert.notEqual(alone.join(""), KH.school);
  for (const hides of [0, 1]) {
    const more = i => i === hides ? ["", "<w:vanish/>"] : ["", ""];
    const body = documentXml("<w:p>" + sides.map((s, i) => `<w:r>${props("Limon S1", ...more(i))}<w:t>${esc(s)}</w:t></w:r>`).join("") + "</w:p>");
    const d = await D.open(K, await word(body), "a.docx");
    d.fonts[0].layout = "limon";
    assert.equal(d.convert(), alone[1 - hides], "Word " + hides);
    const o = await D.open(K, await odt(contentXml(P("P1", "Limon S1") + '<style:style style:name="H" style:family="text"><style:text-properties text:display="none"/></style:style><style:style style:name="S" style:family="text"/>',
      '<text:p text:style-name="P1">' + sides.map((s, i) => `<text:span text:style-name="${i === hides ? "H" : "S"}">${esc(s)}</text:span>`).join("") + "</text:p>")), "a.odt");
    o.fonts[0].layout = "limon";
    assert.equal(o.convert(), alone[1 - hides], "ODT " + hides);
  }
});

test("parts in UTF-16 or with CDATA are read, and another prefix for the names of Word is refused", async () => {
  const [source, want] = twice(limon => { const [p, t] = limon("language"); return documentXml(`<w:p><w:r>${p}<w:t>${t}</w:t></w:r></w:p>`); });
  const declared = '<?xml version="1.0" encoding="UTF-16" standalone="yes"?>', cdata = xml => xml.replace(LANGUAGE, `<![CDATA[${legacy("language", "limon")}]]>`);
  const wide = (xml, big) => { const b = Buffer.from("\uFEFF" + declared + xml, "utf16le"); return new Uint8Array(big ? b.swap16() : b); };
  for (const [body, start] of [[wide(source), declared.replace("16", "8")], [wide(source, true), declared.replace("16", "8")], [cdata(source), ""]]) {
    const bytes = await word(body), d = await D.open(K, bytes, "a.docx");
    assert.equal(d.convert(), KH.language);
    assert.equal(await part(await saved(d, bytes, ["word/document.xml"]), "word/document.xml"), start + want);
  }
  // A file with nothing to convert keeps its encoding, to the byte.
  const plain = await word(wide(documentXml("<w:p><w:r><w:t>Plain English words</w:t></w:r></w:p>"))), d = await D.open(K, plain, "a.docx");
  assert.equal(d.convert(), "Plain English words"); await saved(d, plain, []);
  await assert.rejects(D.open(K, await word(source.replaceAll("w:", "ns0:").replace("xmlns:w=", "xmlns:ns0=")), "a.docx"), { kind: "unsupported" });
  const content = contentXml(P("P1", "Limon S1"), `<text:p text:style-name="P1">${LANGUAGE}</text:p>`);
  for (const [body, start] of [[wide(content), declared.replace("16", "8")], [cdata(content), ""]]) {
    const bytes = await odt(body), e = await D.open(K, bytes, "a.odt");
    assert.equal(e.convert(), KH.language);
    assert.equal(undone(await part(await saved(e, bytes, ["content.xml"]), "content.xml")), start + content);
  }
});

test("Word: a package with numbered parts is read with its styles and its notes", async () => {
  const styles = `<w:styles ${W}><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:rPr><w:rFonts w:asciiTheme="minorHAnsi" w:hAnsiTheme="minorHAnsi"/></w:rPr></w:style></w:styles>`;
  const theme = '<a:theme><a:minorFont><a:latin typeface="Limon S1"/></a:minorFont></a:theme>';
  const notes = kind => `<w:${kind}s ${W}><w:${kind} w:id="1"><w:p><w:r>${props("Limon S1")}<w:t>${MARKET}</w:t></w:r></w:p></w:${kind}></w:${kind}s>`, kinds = ["footnote", "endnote", "comment"];
  const bytes = await Zip.make([["[Content_Types].xml", "<Types/>"], ["word/document2.xml", documentXml(`<w:p><w:r><w:t>${LANGUAGE}</w:t></w:r></w:p>`)], ["word/styles2.xml", styles], ["word/theme/theme11.xml", theme],
    ...kinds.map(kind => [`word/${kind}s2.xml`, notes(kind)])]);
  const d = await D.open(K, bytes, "a.docx");
  assert.deepEqual(d.fonts.map(f => [f.name, f.layout]), [["Limon S1", "limon"]]);
  assert.equal(d.convert(), [KH.language, KH.market, KH.market, KH.market].join("\n"));
  const out = await saved(d, bytes, ["word/document2.xml", ...kinds.map(kind => `word/${kind}s2.xml`)]);
  assert.ok((await part(out, "word/document2.xml")).includes(KH.language));
  for (const kind of kinds) assert.ok((await part(out, `word/${kind}s2.xml`)).includes(KH.market), kind);
});

test("Word: a chart, a diagram, or a symbol that may hold legacy text is named in a warning, and left as it is", async () => {
  const plain = `<w:p><w:r>${props("Limon S1")}<w:t>${LANGUAGE}</w:t>*</w:r></w:p>`, sym = font => `<w:sym w:font="${font}" w:char="F06B"/>`;
  const chart = (label, face = "Arial") => ["word/charts/chart1.xml", `<c:chart><a:latin typeface="${face}"/><c:v>${label}</c:v><c:formatCode>#,##0.00</c:formatCode></c:chart>`];
  for (const [symbol, extra, n] of [["", [], 0], [sym("Wingdings"), [], 0], [sym("Limon S1"), [], 1], ["", [chart("Annual sales by region")], 0], ["", [chart(LANGUAGE)], 1],
    ["", [chart(esc(legacy("thanks", "limon")), "Limon S1")], 1], ["", [["word/diagrams/data1.xml", `<dgm:t>${LANGUAGE}</dgm:t>`]], 1]]) {
    const bytes = await Zip.make([["[Content_Types].xml", "<Types/>"], ["word/document.xml", documentXml(plain.replace("*", symbol))], ...extra]), d = await D.open(K, bytes, "a.docx");
    assert.equal(d.warnings.length, n, symbol + JSON.stringify(extra));
    const out = await part(await saved(d, bytes, ["word/document.xml"]), "word/document.xml");
    assert.ok(out.includes(KH.language) && out.includes(symbol));
  }
});

test("Word: converted text keeps the bold, the slant, and the size it had, also from a style", async () => {
  const styles = '<w:docDefaults><w:rPrDefault><w:rPr><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:styleId="Head"><w:rPr><w:b/><w:sz w:val="56"/></w:rPr></w:style>'
    + '<w:style w:type="character" w:styleId="Strong"><w:rPr><w:b/><w:i/></w:rPr></w:style><w:style w:type="character" w:styleId="Same"><w:rPr><w:sz w:val="40"/><w:szCs w:val="40"/></w:rPr></w:style>';
  for (const [under, before, after, want] of [
    ["", "", "", ["", ""]],
    ["Head", "", "", ["", '<w:bCs/><w:szCs w:val="56"/>']],
    // Bold by the paragraph and again by the characters is no bold: the format makes it a switch.
    ["Head", '<w:rStyle w:val="Strong"/>', "", ['<w:rStyle w:val="Strong"/>', '<w:iCs/><w:szCs w:val="56"/>']],
    ["", '<w:rStyle w:val="Same"/>', "", ['<w:rStyle w:val="Same"/>', ""]],
    ["", "", '<w:sz w:val="44"/><w:szCs w:val="24"/>', ["", '<w:sz w:val="44"/><w:szCs w:val="44"/>']],
    ["Head", "", '<w:b w:val="0"/><w:color w:val="FF0000"/><w:sz w:val="30"/><w:lang w:val="en-US"/>', ["", '<w:b w:val="0"/><w:color w:val="FF0000"/><w:sz w:val="30"/><w:szCs w:val="30"/><w:lang w:val="en-US"/>']],
    ["", "", '<w:bCs/><w:i/><w:u w:val="single"/>', ["", '<w:bCs w:val="0"/><w:i/><w:iCs/><w:u w:val="single"/>']],
    // An element may be written with an end tag of its own, and what newer versions of Word add stays last.
    ["", "", '<w:sz w:val="44"/><w:szCs w:val="24"></w:szCs>', ["", '<w:sz w:val="44"/><w:szCs w:val="44"></w:szCs>']],
    ["", "", '<w:sz w:val="44"/><w14:ligatures w14:val="standard"/>', ["", '<w:sz w:val="44"/><w:szCs w:val="44"/><w14:ligatures w14:val="standard"/>']],
    // A run marked as complex script was seen with that bold and size already.
    ["Head", "", '<w:cs/>', ["", '<w:cs/>']]
  ]) {
    const [source, saved1] = [["Limon S1", before, after, LANGUAGE], [NEW, ...want, KH.language]].map(([font, a, b, t]) =>
      documentXml(`<w:p>${under ? `<w:pPr><w:pStyle w:val="${under}"/></w:pPr>` : ""}<w:r>${props(font, a, b)}<w:t>${t}</w:t></w:r></w:p>`));
    const bytes = await word(source, styles), d = await D.open(K, bytes, "a.docx");
    assert.equal(await part(await saved(d, bytes, ["word/document.xml"]), "word/document.xml"), saved1);
  }
});

test("Word: the font a style had before a tracked change is not the font of its text", async () => {
  const styles = `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:rPr><w:rFonts w:ascii="Limon S1" w:hAnsi="Limon S1"/><w:rPrChange w:id="1" w:author="A"><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:vanish/></w:rPr></w:rPrChange></w:rPr></w:style>`;
  const d = await D.open(K, await word(documentXml(`<w:p><w:r><w:t>${LANGUAGE}</w:t></w:r></w:p>`), styles), "a.docx");
  assert.deepEqual(d.fonts.map(f => [f.name, f.layout]), [["Limon S1", "limon"]]);
  assert.equal(d.convert(), KH.language);
});

test("Word: an empty rPrDefault does not make the styles after it the defaults of the document", async () => {
  const styles = `<w:docDefaults><w:rPrDefault/><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/></w:rPr></w:style><w:style w:type="character" w:styleId="Hid"><w:rPr><w:rFonts w:ascii="Limon S1" w:hAnsi="Limon S1"/><w:vanish/></w:rPr></w:style>`;
  const d = await D.open(K, await word(documentXml("<w:p><w:r><w:t>Plain English words here</w:t></w:r></w:p>"), styles), "a.docx");
  assert.deepEqual(d.fonts.map(f => f.name), ["Arial"]);
  assert.equal(d.convert(), "Plain English words here");
});

// ---- RTF ----
test("RTF: a text written both in ANSI and in Unicode is saved once, with its tab, its note, its paragraphs, and its formatting", async () => {
  const L = rtfText(legacy("language", "limon")), M = rtfText(legacy("market", "limon")), rtf = s => new Uint8Array(Buffer.from(s, "latin1"));
  const both = `${L}\\tab {\\b ${M}}{\\footnote ${M}}\\par ${L}`, source = (a, b) => `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Limon S1;}}\\pard\\f0 ${a}${both}${b}\\par}`;
  // The same text without a pair is saved the same way, but for the group that held the pair.
  const pair = await D.open(K, rtf(source(`{\\upr{${both}}{\\*\\ud\\uc0{`, "}}}")), "a.rtf"), plain = await D.open(K, rtf(source("{\\uc0{", "}}")), "a.rtf");
  assert.equal(pair.convert(), `${KH.language}\t${KH.market}\n${KH.market}\n${KH.language}`);
  plain.convert();
  assert.equal(Buffer.from(await pair.write()).toString("latin1"), Buffer.from(await plain.write()).toString("latin1"));
  assert.equal((await D.open(K, await pair.write(), "b.rtf")).convert(), pair.convert());
  // A pair inside the ANSI copy goes with it, and a pair with nothing to convert stays.
  const nested = await D.open(K, rtf(source(`{\\upr{{\\upr{${M}}{\\*\\ud{${M}}}}}{\\*\\ud{`, "}}}")), "c.rtf"); nested.convert();
  assert.equal(Buffer.from(await nested.write()).toString("latin1"), Buffer.from(await plain.write()).toString("latin1").replace("{\\uc0{", "{{"));
  const latin = `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Limon S1;}{\\f1 Arial;}}\\pard\\f0 ${L}\\f1{\\upr{Name}{\\*\\ud{Name}}}\\par}`;
  assert.ok(Buffer.from(await (async d => { d.convert(); return d.write(); })(await D.open(K, rtf(latin), "d.rtf"))).toString("latin1").includes("{\\upr{Name}{\\*\\ud{Name}}}"));
});

test("RTF: converted text keeps the bold, the slant, and the size it had", async () => {
  const L = rtfText(legacy("language", "limon"));
  const source = `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Limon S1;}}\\f0 ${L}\\par\\b\\fs56 ${L}\\par\\b0\\i ${L}\\par\\rtlch\\fcs1 \\af0\\afs24 \\ltrch\\fcs0 \\fs32 ${L}\\par\\plain ${L}}`;
  const d = await D.open(K, new Uint8Array(Buffer.from(source, "latin1")), "a.rtf"); d.convert();
  const out = Buffer.from(await d.write()).toString("latin1");
  assert.deepEqual([...out.matchAll(/\{\\rtlch\\fcs1 \\af1(\S*) \\ltrch\\fcs0 \\f1\\uc1 /g)].map(m => m[1]), ["", "\\ab1\\afs56", "\\ab0\\ai1\\afs56", "\\ab0\\ai1\\afs32", "\\ab0\\ai0\\afs24"]);
});

test("RTF: hidden text is kept, and not shown", async () => {
  const L = rtfText(legacy("language", "limon")), M = rtfText(legacy("market", "limon")), text = b => Buffer.from(b).toString("latin1");
  const source = `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Limon S1;}}\\f0 ${L}{\\v ${M}}\\par\\v ${M}\\v0 ${L}\\par\\v ${M}\\plain ${L}}`;
  const d = await D.open(K, new Uint8Array(Buffer.from(source, "latin1")), "a.rtf"), shown = [KH.language, KH.language, KH.language].join("\n");
  assert.equal(d.convert(), shown);
  const out = await d.write(), again = await D.open(K, out, "b.rtf"), typed = [L, M, M, L, M, L];
  assert.equal(again.convert(), shown);
  assert.equal(again.pieces.map(p => p.text).join("").split(KH.market).length - 1, 3);
  assert.equal(text(out).replace(/\{\\rtlch\\fcs1 \\af1(?:\\ab0\\ai0\\afs24)? \\ltrch\\fcs0 \\f1\\uc1 [^}]*\}/g, () => typed.shift()).replace(`{\\f1\\fnil\\fcharset0 ${NEW};}`, ""), source);
  assert.equal(typed.length, 0);
});

test("RTF: tabs, line breaks, and non-breaking hyphens show in the text, and stay as they are in the file", async () => {
  const L = rtfText(legacy("language", "limon")), M = rtfText(legacy("market", "limon")), rtf = s => new Uint8Array(Buffer.from(s, "latin1"));
  const source = `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Limon S1;}{\\f1 Arial;}}\\f0 ${L}\\tab ${M}\\line ${L}\\par\\f1 Name:\\tab Date\\line e\\_mail{\\v \\tab hidden}\\par}`;
  const d = await D.open(K, rtf(source), "a.rtf"), shown = `${KH.language}\t${KH.market}\n${KH.language}\nName:\tDate\ne\u2011mail`;
  assert.equal(d.convert(), shown);
  const out = Buffer.from(await d.write()).toString("latin1");
  assert.deepEqual([out.split("\\tab ").length, out.split("\\line ").length, out.includes("e\\_mail{\\v \\tab hidden}")], [4, 3, true]);
  assert.equal((await D.open(K, rtf(out), "b.rtf")).convert(), shown);
});

test("RTF: old text boxes and the text shown for an object are named in a warning, and left as they are", async () => {
  // Word 2013 shows Khmer Unicode in them as question marks.
  const L = rtfText(legacy("language", "limon")), M = rtfText(legacy("market", "limon")), box = (t, f = "\\f1") => `{\\*\\do\\dobxpage{\\dptxbx{\\dptxbxtext\\pard${f} ${t}\\par}}}`;
  const object = (t, star = "\\*") => `{\\object\\objemb{${star}\\objclass Word.Document.8}{${star}\\objname Object 1}{\\*\\objdata 0105}{\\result\\pard\\f1 ${t}}}`;
  const shape = `{\\shp{\\*\\shpinst\\shpleft0{\\sp{\\sn a}{\\sv 1}}{\\shptxt\\pard\\f1 ${M}\\par}}{\\shprslt${box(M)}}}`;
  for (const [name, body, warned, shown] of [["box", box(M), 1, 0], ["object", object(M), 1, 0], ["no star", object(M, ""), 1, 0], ["written twice", box(`{\\upr{${M}}{\\*\\ud{${M}}}}`), 1, 0], ["another font", box(M, "\\f0"), 1, 0],
    ["English", box("Total sales of the year", "\\f0"), 0, 0], ["Khmer already", box("\\u6017?\\u6098?\\u6040?"), 0, 0], ["broken bytes", box("\\'82", "\\f3"), 0, 0],
    // The copy of a shape for older programs says what the shape says, which is converted.
    ["shape", shape, 0, 1]]) {
    const source = `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Arial;}{\\f1 Limon S1;}{\\f3\\fcharset128 MS Mincho;}}\\pard\\f1 ${L}${body}${L}\\par}`, d = await D.open(K, new Uint8Array(Buffer.from(source, "latin1")), "a.rtf");
    const text = d.convert(), out = Buffer.from(await d.write()).toString("latin1");
    assert.equal(d.warnings.length, warned, name);
    assert.deepEqual([text.split(KH.language).length, text.split(KH.market).length, /Word|Object|Total/.test(text)], [3, 1 + shown, false], name);
    if (shown) assert.ok(out.includes(`{\\shprslt${box(M)}}`) && out.split(M).length === 2, name); else assert.ok(out.includes(body), name);
    const typed = shown ? [L, M, L] : [L, L];
    assert.equal(out.replace(/\{\\rtlch\\fcs1 \\af4 \\ltrch\\fcs0 \\f4\\uc1 [^}]*\}/g, () => typed.shift()).replace(`{\\f4\\fnil\\fcharset0 ${NEW};}`, ""), source, name);
  }
});

test("RTF: no part of a word passes over the end of a link or of a tracked insertion", async () => {
  const typed = legacy("school", "limon"), cut = typed.indexOf("salae") + 5, [a, b] = [typed.slice(0, cut), typed.slice(cut)];
  for (const body of [`{\\field{\\*\\fldinst{HYPERLINK "http://example.org"}}{\\fldrslt{\\f0 ${rtfText(a)}}}}${rtfText(b)}`, `{\\revised ${rtfText(a)}}${rtfText(b)}`, `${rtfText(a)}{\\revised ${rtfText(b)}}`]) {
    const d = await D.open(K, new Uint8Array(Buffer.from(`{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Limon S1;}}\\pard\\f0 ${body}\\par}`, "latin1")), "a.rtf");
    d.fonts[0].layout = "limon"; d.convert();
    assert.deepEqual(d.pieces.map(p => [p.text, p.soft, p.out]), [a, b].map(s => [s, false, K.toUnicode(s, "limon", null, "Limon S1")]), body);
  }
});

test("RTF: document properties in a \\upr pair are no text of the document", async () => {
  const L = rtfText(legacy("language", "limon")), text = b => Buffer.from(b).toString("latin1");
  const info = "{\\info{\\upr{\\subject ??}{\\*\\ud\\uc0{\\subject {\\uc1\\u6016 ?\\u6017 ?}}}}{\\upr{\\keywords one two}{\\*\\ud\\uc0{\\keywords one two}}}}";
  const d = await D.open(K, new Uint8Array(Buffer.from(`{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Limon S1;}}${info}\\f0 ${L}\\par}`, "latin1")), "a.rtf");
  assert.equal(d.convert(), KH.language);
  assert.ok(text(await d.write()).includes(info));
});
