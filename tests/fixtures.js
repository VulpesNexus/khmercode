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
  note: "សៀវភៅនេះត្រូវបានបោះពុម្ពនៅឆ្នាំនេះ។",
  thanks: "សូមអរគុណ"
};
const LATIN = "Hello world: this English line stays as it is.";
const legacy = (k, layout) => K.toLegacy(KH[k], layout);
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// A whole PNG of one pixel: Word refuses a document whose picture does not decode.
const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0xd, 0xa, 0x1a, 0xa, 0x0, 0x0, 0x0, 0xd, 0x49, 0x48, 0x44, 0x52, 0x0, 0x0, 0x0, 0x1, 0x0, 0x0, 0x0, 0x1, 0x8, 0x6, 0x0, 0x0, 0x0, 0x1f, 0x15, 0xc4, 0x89, 0x0, 0x0, 0x0, 0xd, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0xf8, 0xff, 0xff, 0x3f, 0x3, 0x0, 0x8, 0xfc, 0x2, 0xfe, 0xa7, 0x9a, 0xa0, 0xa0, 0x0, 0x0, 0x0, 0x0, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);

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
    // A picture, inline, as Word writes one (an empty <wp:inline/> is refused by Word 2013 as corrupted).
    `<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="95250" cy="95250"/><wp:docPr id="1" name="Picture 1"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="image1.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdP"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="95250" cy="95250"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`,
    // A tracked change inside a word: four letters deleted, a word inserted. Each stays in its own run.
    `<w:p>${run(legacy("river", "limon").slice(0, 4), "Limon S1").replace("<w:r>", '<w:del w:id="91" w:author="Test" w:date="2026-12-21T00:00:00Z"><w:r>').replace("<w:t xml:space=\"preserve\">", "<w:delText>").replace("</w:t></w:r>", "</w:delText></w:r></w:del>")}${run(legacy("river", "limon").slice(4), "Limon S1")}<w:ins w:id="92" w:author="Test" w:date="2026-12-21T00:00:00Z">${run(" " + legacy("thanks", "limon"), "Limon S1")}</w:ins></w:p>`,
    `<w:sectPr><w:headerReference w:type="default" r:id="rIdH"/></w:sectPr>`
  ].join("");
  return Zip.make([
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/></Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ["word/_rels/document.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdF" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/><Relationship Id="rIdH" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/><Relationship Id="rIdT" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/><Relationship Id="rIdP" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image1.png"/></Relationships>`],
    ["word/document.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W}><w:body>${body}</w:body></w:document>`],
    ["word/styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:asciiTheme="minorHAnsi" w:hAnsiTheme="minorHAnsi" w:cstheme="minorBidi"/><w:sz w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Khmer"><w:name w:val="Khmer"/><w:basedOn w:val="Normal"/><w:rPr><w:rFonts w:ascii="Limon S1" w:hAnsi="Limon S1"/><w:b/><w:sz w:val="32"/></w:rPr></w:style><w:style w:type="character" w:styleId="FootnoteReference"><w:name w:val="footnote reference"/><w:rPr><w:vertAlign w:val="superscript"/></w:rPr></w:style></w:styles>`],
    ["word/footnotes.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:footnotes ${W}><w:footnote w:id="1"><w:p><w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteRef/></w:r>${run(legacy("note", "limon"), "Limon S1")}</w:p></w:footnote></w:footnotes>`],
    ["word/header1.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr ${W}><w:p>${run(legacy("school", "limon"), "LimonS1")}</w:p></w:hdr>`],
    ["word/theme/theme1.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Office"><a:themeElements><a:clrScheme name="Office"><a:dk1><a:srgbClr val="000000"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="1F497D"/></a:dk2><a:lt2><a:srgbClr val="EEECE1"/></a:lt2><a:accent1><a:srgbClr val="4F81BD"/></a:accent1><a:accent2><a:srgbClr val="C0504D"/></a:accent2><a:accent3><a:srgbClr val="9BBB59"/></a:accent3><a:accent4><a:srgbClr val="8064A2"/></a:accent4><a:accent5><a:srgbClr val="4BACC6"/></a:accent5><a:accent6><a:srgbClr val="F79646"/></a:accent6><a:hlink><a:srgbClr val="0000FF"/></a:hlink><a:folHlink><a:srgbClr val="800080"/></a:folHlink></a:clrScheme><a:fontScheme name="Office"><a:majorFont><a:latin typeface="Calibri Light"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="12700"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`],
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
  const styles = `<?xml version="1.0" encoding="UTF-8"?><office:document-styles ${NS}>${faces}<office:styles><style:default-style style:family="paragraph"><style:text-properties style:font-name="Times New Roman"/></style:default-style><style:style style:name="Standard" style:family="paragraph"/><style:style style:name="Khmer" style:family="paragraph" style:parent-style-name="Standard"><style:text-properties style:font-name="Limon S1" fo:font-size="16pt"/></style:style></office:styles><office:automatic-styles><style:page-layout style:name="pm1"/></office:automatic-styles><office:master-styles><style:master-page style:name="Standard" style:page-layout-name="pm1"><style:header><text:p text:style-name="Khmer">${esc(legacy("temple", "limon"))}</text:p></style:header></style:master-page></office:master-styles></office:document-styles>`;
  // Every file of the package is in the manifest: LibreOffice refuses a package with one left out (2026-12-21).
  return Zip.make([
    ["mimetype", "application/vnd.oasis.opendocument.text", true],
    ["META-INF/manifest.xml", `<?xml version="1.0" encoding="UTF-8"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.text"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="Pictures/a.png" manifest:media-type="image/png"/></manifest:manifest>`],
    ["content.xml", content], ["styles.xml", styles], ["Pictures/a.png", PNG], ["meta.xml", `<?xml version="1.0" encoding="UTF-8"?><office:document-meta ${NS}/>`]
  ]);
}

const BYTE = new Map([...new TextDecoder("windows-1252").decode(Uint8Array.from({ length: 256 }, (_, i) => i))].map((c, i) => [c, i]));
const WORD_SYMBOLS = { "\u2018": "\\lquote ", "\u2019": "\\rquote ", "\u201C": "\\ldblquote ", "\u201D": "\\rdblquote ", "\u2022": "\\bullet ", "\u2013": "\\endash ", "\u2014": "\\emdash " };
const rtfText = s => [...s].map(c => c === "\\" || c === "{" || c === "}" ? "\\" + c : WORD_SYMBOLS[c] || (BYTE.get(c) >= 0x80 ? "\\'" + BYTE.get(c).toString(16) : c)).join("");
function rtf() {
  const lim = legacy("language", "limon"), cut = lim.indexOf("Pasa", 3) + 2;
  return new TextEncoder().encode([
    "{\\rtf1\\ansi\\ansicpg1252\\deff0{\\fonttbl{\\f0\\froman\\fcharset0 Times New Roman;}{\\f1\\fnil\\fcharset2 Limon S1;}{\\f2\\fnil\\fcharset0 Khek Battambang{\\*\\falt Khek};}{\\f3\\fnil\\fcharset0 ABC-TEXT-05;}}",
    "{\\colortbl;\\red0\\green0\\blue0;}{\\*\\generator Test;}{\\info{\\title A test}}\\fet0\\ftnbj",
    "{\\header\\pard\\plain\\f1 " + rtfText(legacy("school", "limon")) + "\\par}",
    "\\pard\\plain\\f1\\fs32 " + rtfText(lim.slice(0, cut)) + "{\\b " + rtfText(lim.slice(cut)) + "}\\par",
    "\\pard\\plain\\f0 " + rtfText(LATIN) + "\\par",
    "\\pard\\plain\\f2 " + rtfText(legacy("market", "khek")) + "{\\super\\chftn{\\footnote\\pard\\plain{\\super\\chftn}\\f1 " + rtfText(legacy("note", "limon")) + "}}\\par",
    "\\trowd\\cellx3000\\cellx6000\\pard\\intbl\\plain\\f3 " + rtfText(legacy("temple", "abc")) + "\\cell\\plain\\f0 Cell\\cell\\row",
    "\\pard\\plain\\f1 {\\deleted\\revauthdel1 " + rtfText(legacy("river", "limon").slice(0, 4)) + "}" + rtfText(legacy("river", "limon").slice(4)) + "{\\revised\\revauth1  " + rtfText(legacy("thanks", "limon")) + "}\\par",
    "\\pard\\plain {\\shp{\\*\\shpinst\\shpleft0\\shptop0\\shpright2000\\shpbottom600{\\sp{\\sn shapeType}{\\sv 202}}{\\shptxt\\pard\\plain\\f1 " + rtfText(legacy("thanks", "limon")) + "\\par}}}\\par",
    "\\pard\\plain\\f0 \\u6016?\\u6070?\\par}"
  ].join("\n"));
}

const decodeText = b => { try { return { text: new TextDecoder("utf-8", { fatal: true }).decode(b), encoding: "UTF-8" }; } catch { return { text: new TextDecoder("windows-1252").decode(b), encoding: "Windows-1252" }; } };
module.exports = { KH, LATIN, PNG, EXPECTED, docx, odt, rtf, rtfText, legacy, decodeText };
