// Test documents, built here from Khmer composed for the tests and typed into legacy layouts by the converter: no
// harvested file. A Word document, an OpenDocument text, and an RTF document, each with two legacy fonts named, one
// font named ambiguously, a Latin font, a font defined by a style, a word split across runs, a table, a footnote or
// note, and a header.
const K = require("../js/khmercode.js");
for (const f of ["layouts", "model", "spelling", "names", "words"]) require("../data/" + f + ".js");
const Zip = require("../js/zip.js");
// Khmer composed for these tests, typed into legacy layouts by the converter: no harvested text.
const KH = {
  language: "ភាសាខ្មែរជាភាសាផ្លូវការនៃព្រះរាជាណាចក្រកម្ពុជា។",
  market: "ពេលព្រឹកម្ដាយរបស់ខ្ញុំទៅផ្សារដើម្បីទិញបន្លែ និងត្រី។",
  river: "ទន្លេមេគង្គហូរកាត់ប្រទេសកម្ពុជាពីខាងជើងទៅខាងត្បូង។",
  school: "កុមារទៅសាលារៀនរៀងរាល់ថ្ងៃ ហើយរៀនអាននិងសរសេរអក្សរខ្មែរ។",
  temple: "អង្គរវត្តគឺជាប្រាសាទដ៏ធំនៅខេត្តសៀមរាប។",
  note: "សៀវភៅនេះត្រូវបានបោះពុម្ពនៅឆ្នាំនេះ។"
};
const LATIN = "Hello world: this English line stays as it is.";
const legacy = (k, layout) => K.toLegacy(KH[k], layout);
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const PNG = Uint8Array.from([0x89, 0x50, 0x4E, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 0x1F, 0x15, 0xC4, 0x89]);

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const run = (text, font, more = "") => `<w:r><w:rPr>${font ? `<w:rFonts w:ascii="${font}" w:hAnsi="${font}"/>` : ""}${more}</w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
async function docx() {
  const lim = legacy("language", "limon"), cut = lim.indexOf("Pasa", 3) + 2;         // inside a word
  const body = [
    // A style's font, and a word split across two runs, the second bold.
    `<w:p><w:pPr><w:pStyle w:val="Khmer"/></w:pPr><w:r><w:t>${esc(lim.slice(0, cut))}</w:t></w:r><w:r><w:rPr><w:b/><w:sz w:val="28"/></w:rPr><w:t>${esc(lim.slice(cut))}</w:t></w:r></w:p>`,
    `<w:p>${run(LATIN, "Times New Roman")}</w:p>`,
    `<w:p>${run(legacy("market", "khek"), "Khek Battambang", "<w:b/>")}<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteReference w:id="1"/></w:r></w:p>`,
    `<w:tbl><w:tblPr/><w:tr><w:tc><w:p>${run(legacy("temple", "abc"), "ABC-TEXT-05")}</w:p></w:tc><w:tc><w:p>${run("Cell", "Times New Roman")}</w:p></w:tc></w:tr></w:tbl>`,
    `<w:p>${run(legacy("river", "fk"), "Old Font")} ${""}</w:p>`,
    `<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"/></w:drawing></w:r></w:p>`,
    `<w:sectPr><w:headerReference w:type="default" r:id="rIdH"/></w:sectPr>`
  ].join("");
  return Zip.make([
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/></Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ["word/_rels/document.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdF" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/><Relationship Id="rIdH" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/><Relationship Id="rIdT" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/></Relationships>`],
    ["word/document.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W}><w:body>${body}</w:body></w:document>`],
    ["word/styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:asciiTheme="minorHAnsi" w:hAnsiTheme="minorHAnsi" w:cstheme="minorBidi"/><w:sz w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Khmer"><w:name w:val="Khmer"/><w:basedOn w:val="Normal"/><w:rPr><w:rFonts w:ascii="Limon S1" w:hAnsi="Limon S1"/><w:b/><w:sz w:val="32"/></w:rPr></w:style><w:style w:type="character" w:styleId="FootnoteReference"><w:name w:val="footnote reference"/><w:rPr><w:vertAlign w:val="superscript"/></w:rPr></w:style></w:styles>`],
    ["word/footnotes.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:footnotes ${W}><w:footnote w:id="1"><w:p>${run(legacy("note", "limon"), "Limon S1")}</w:p></w:footnote></w:footnotes>`],
    ["word/header1.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr ${W}><w:p>${run(legacy("school", "limon"), "LimonS1")}</w:p></w:hdr>`],
    ["word/theme/theme1.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Office"><a:themeElements><a:fontScheme name="Office"><a:majorFont><a:latin typeface="Calibri Light"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme></a:themeElements></a:theme>`],
    ["word/media/image1.png", PNG],
    ["docProps/core.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"/>`]
  ]);
}
const EXPECTED = [KH.language, LATIN, KH.market, KH.temple, "Cell", KH.river];

async function odt() {
  const NS = 'xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" office:version="1.3"';
  const faces = `<office:font-face-decls><style:font-face style:name="Limon S1" svg:font-family="'Limon S1'"/><style:font-face style:name="Khek Battambang" svg:font-family="'Khek Battambang'"/><style:font-face style:name="Times New Roman" svg:font-family="'Times New Roman'"/></office:font-face-decls>`;
  const lim = legacy("language", "limon"), cut = lim.indexOf("Pasa", 3) + 2, words = legacy("school", "limon").split(" ");
  const content = `<?xml version="1.0" encoding="UTF-8"?><office:document-content ${NS}>${faces}<office:automatic-styles><style:style style:name="T1" style:family="text"><style:text-properties fo:font-weight="bold"/></style:style><style:style style:name="T2" style:family="text"><style:text-properties style:font-name="Khek Battambang" fo:font-size="14pt"/></style:style><style:style style:name="P1" style:family="paragraph"><style:text-properties style:font-name="Times New Roman"/></style:style></office:automatic-styles><office:body><office:text>`
    + `<text:p text:style-name="Khmer">${esc(lim.slice(0, cut))}<text:span text:style-name="T1">${esc(lim.slice(cut))}</text:span></text:p>`
    + `<text:p text:style-name="P1">${esc(LATIN)}</text:p>`
    + `<text:p text:style-name="Standard"><text:span text:style-name="T2">${esc(legacy("market", "khek"))}</text:span><text:note text:id="n1" text:note-class="footnote"><text:note-citation>1</text:note-citation><text:note-body><text:p text:style-name="Khmer">${esc(legacy("note", "limon"))}</text:p></text:note-body></text:note></text:p>`
    + `<table:table table:name="T"><table:table-column/><table:table-row><table:table-cell><text:p text:style-name="Khmer">${esc(words.join("<s/>")).replace(/&lt;s\/&gt;/g, " <text:s/>")}</text:p></table:table-cell></table:table-row></table:table>`
    + `</office:text></office:body></office:document-content>`;
  const styles = `<?xml version="1.0" encoding="UTF-8"?><office:document-styles ${NS}>${faces}<office:styles><style:default-style style:family="paragraph"><style:text-properties style:font-name="Times New Roman"/></style:default-style><style:style style:name="Standard" style:family="paragraph"/><style:style style:name="Khmer" style:family="paragraph" style:parent-style-name="Standard"><style:text-properties style:font-name="Limon S1" fo:font-size="16pt"/></style:style></office:styles><office:master-styles><style:master-page style:name="Standard"><style:header><text:p text:style-name="Khmer">${esc(legacy("temple", "limon"))}</text:p></style:header></style:master-page></office:master-styles></office:document-styles>`;
  return Zip.make([
    ["mimetype", "application/vnd.oasis.opendocument.text", true],
    ["META-INF/manifest.xml", `<?xml version="1.0" encoding="UTF-8"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.text"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/></manifest:manifest>`],
    ["content.xml", content], ["styles.xml", styles], ["Pictures/a.png", PNG], ["meta.xml", `<?xml version="1.0" encoding="UTF-8"?><office:document-meta ${NS}/>`]
  ]);
}

const BYTE = new Map([...new TextDecoder("windows-1252").decode(Uint8Array.from({ length: 256 }, (_, i) => i))].map((c, i) => [c, i]));
const rtfText = s => [...s].map(c => c === "\\" || c === "{" || c === "}" ? "\\" + c : BYTE.get(c) >= 0x80 ? "\\'" + BYTE.get(c).toString(16) : c).join("");
function rtf() {
  const lim = legacy("language", "limon"), cut = lim.indexOf("Pasa", 3) + 2;
  return new TextEncoder().encode([
    "{\\rtf1\\ansi\\ansicpg1252\\deff0{\\fonttbl{\\f0\\froman\\fcharset0 Times New Roman;}{\\f1\\fnil\\fcharset2 Limon S1;}{\\f2\\fnil\\fcharset0 Khek Battambang{\\*\\falt Khek};}{\\f3\\fnil\\fcharset0 ABC-TEXT-05;}}",
    "{\\colortbl;\\red0\\green0\\blue0;}{\\*\\generator Test;}{\\info{\\title A test}}",
    "{\\header\\pard\\plain\\f1 " + rtfText(legacy("school", "limon")) + "\\par}",
    "\\pard\\plain\\f1\\fs32 " + rtfText(lim.slice(0, cut)) + "{\\b " + rtfText(lim.slice(cut)) + "}\\par",
    "\\pard\\plain\\f0 " + rtfText(LATIN) + "\\par",
    "\\pard\\plain\\f2 " + rtfText(legacy("market", "khek")) + "{\\super\\chftn}{\\footnote\\pard\\plain\\f1 " + rtfText(legacy("note", "limon")) + "}\\par",
    "\\trowd\\cellx3000\\cellx6000\\pard\\intbl\\plain\\f3 " + rtfText(legacy("temple", "abc")) + "\\cell\\plain\\f0 Cell\\cell\\row",
    "\\pard\\plain\\f0 \\u6016?\\u6070?\\par}"
  ].join("\n"));
}

const decodeText = b => { try { return { text: new TextDecoder("utf-8", { fatal: true }).decode(b), encoding: "UTF-8" }; } catch { return { text: new TextDecoder("windows-1252").decode(b), encoding: "Windows-1252" }; } };
module.exports = { KH, LATIN, PNG, EXPECTED, docx, odt, rtf, rtfText, legacy, decodeText };
