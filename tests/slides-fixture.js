// Presentations built here record by record and part by part, from Khmer composed for the tests: no harvested file, and
// none written by a program that signs its work. They hold what the readers look at and no more, too little for PowerPoint
// itself, which was tried on presentations of its own (docs/IMPORT.md). Each has fonts set by the run, by the master, and by the theme, a word
// split over two runs, a link, a slide number, a table or a group, notes, and a master with words of its own. The .pptx
// has a chart too, with the workbook behind it.
const { KH, LATIN, legacy } = require("./fixtures.js");
const Zip = require("../js/zip.js");
const le16 = n => [n & 255, n >>> 8 & 255], le32 = n => [...le16(n), ...le16(n >>> 16)];
const wide = s => [...s].flatMap(c => le16(c.charCodeAt(0))), narrow = s => [...s].map(c => c.charCodeAt(0));

// ---- A compound file: streams of 4,096 bytes and more in sectors of their own, the others in the mini stream ----
function cfb(streams) {
  const size = 512, END = 0xFFFFFFFE, FREE = 0xFFFFFFFF, sectors = [], fat = [], mini = [], miniFat = [];
  const place = bytes => {
    const first = sectors.length, count = Math.ceil(bytes.length / size);
    for (let k = 0; k < count; k++) { const s = Buffer.alloc(size); s.set(bytes.slice(k * size, (k + 1) * size)); sectors.push(s); fat.push(k + 1 < count ? first + k + 1 : END); }
    return count ? first : END;
  };
  const entries = streams.map(([name, bytes]) => {
    if (bytes.length >= 4096) return [name, place(bytes), bytes.length];
    const first = miniFat.length, count = Math.ceil(bytes.length / 64);
    for (let k = 0; k < count; k++) { mini.push(...Buffer.concat([Buffer.from(bytes.slice(k * 64, (k + 1) * 64))], 64)); miniFat.push(k + 1 < count ? first + k + 1 : END); }
    return [name, first, bytes.length];
  });
  const small = place(mini), table = Buffer.alloc(Math.max(1, Math.ceil(miniFat.length / 128)) * size, 255);
  miniFat.forEach((n, i) => table.writeUInt32LE(n, 4 * i));
  const miniAt = place(table), dir = Buffer.alloc(Math.ceil((entries.length + 1) / 4) * size);
  [["Root Entry", small, mini.length], ...entries].forEach(([name, first, length], i) => {
    const p = 128 * i;
    dir.writeUInt16LE(dir.write(name, p, "utf16le") + 2, p + 64);
    dir[p + 66] = i ? 2 : 5; dir[p + 67] = 1;
    for (const [at, n] of [[68, FREE], [72, i && i < entries.length ? i + 1 : FREE], [76, i ? FREE : 1], [116, first], [120, length]]) dir.writeUInt32LE(n, p + at);
  });
  const dirAt = place(dir), tables = [];
  while (tables.length * 128 < sectors.length) { tables.push(sectors.length); sectors.push(null); fat.push(0xFFFFFFFD); }
  tables.forEach((n, k) => { sectors[n] = Buffer.alloc(size, 255); fat.slice(128 * k, 128 * (k + 1)).forEach((v, i) => sectors[n].writeUInt32LE(v, 4 * i)); });
  const head = Buffer.alloc(size);
  head.set([208, 207, 17, 224, 161, 177, 26, 225]);
  for (const [at, n] of [[24, 62], [26, 3], [28, 0xFFFE], [30, 9], [32, 6]]) head.writeUInt16LE(n, at);
  for (const [at, n] of [[44, tables.length], [48, dirAt], [56, 4096], [60, miniAt], [64, table.length / size], [68, END]]) head.writeUInt32LE(n, at);
  head.fill(255, 76); tables.forEach((n, k) => head.writeUInt32LE(n, 76 + 4 * k));
  return new Uint8Array(Buffer.concat([head, ...sectors]));
}

// ---- PowerPoint 97–2003 ----
const rec = (type, body, inst = 0) => [...le16(inst << 4), ...le16(type), ...le32(body.length), ...body];
const box = (type, kids, inst = 0) => { const body = kids.flat(); return [...le16(inst << 4 | 15), ...le16(type), ...le32(body.length), ...body]; };
const FONTS = ["Times New Roman", "Limon S1", "Khek Battambang", "Arial"];
// Character properties: a font, bold, and a color.
const looks = ({ font, bold, color } = {}) => [...le32((font === undefined ? 0 : 0x10000) | (bold ? 1 : 0) | (color ? 0x40000 : 0)), ...(bold ? le16(1) : []), ...(font === undefined ? [] : le16(font)), ...(color ? le32(color) : [])];
const words = (kind, text, { runs, paras, marks = [] } = {}) => [
  rec(0x0F9F, le32(kind)), [...text].some(c => c.charCodeAt(0) > 255) ? rec(0x0FA0, wide(text)) : rec(0x0FA8, narrow(text)),
  ...(runs ? [rec(0x0FA1, [...(paras || [[text.length + 1, 0]]).flatMap(([n, level]) => [...le32(n), ...le16(level), ...le32(0)]), ...runs.flatMap(([n, l]) => [...le32(n), ...looks(l)])])] : []),
  rec(0x0FAA, [...le32(text.length + 1), ...le32(0)]), ...marks
].flat();
const shape = (text, placeholder) => box(0xF004, [rec(0xF00A, new Array(8).fill(0), 1), ...(placeholder ? [box(0xF011, [rec(0x0BC3, [...le32(0), placeholder, 0, 0, 0])])] : []), box(0xF00D, [text])]);
const drawing = (...shapes) => box(0x040C, [box(0xF002, [rec(0xF008, new Array(8).fill(0)), box(0xF003, shapes)])]);
const levels = (inst, fonts) => rec(0x0FA3, [...le16(fonts.length), ...fonts.flatMap(font => [...le32(0), ...looks({ font })])], inst);
// art: words of a WordArt; footer: those of the footer; loops: edits that name one directory over and over.
function ppt({ token = 0xE391C05F, art = "Welcome", footer = "Page", loops = 0 } = {}) {
  const lim = legacy("language", "limon"), cut = lim.indexOf("Pasa", 3) + 2, khek = legacy("market", "khek"), body = khek + "\r" + LATIN, thanks = legacy("thanks", "limon");
  const own = lim + " " + thanks + " *", link = lim.length + 1;
  const outline = [words(0, lim), words(1, body, { runs: [[body.length + 1]], paras: [[khek.length + 1, 0], [LATIN.length + 1, 1]] })].flat();
  const persist = (id, slide) => rec(0x03F3, [...le32(id), ...le32(0), ...le32(2), ...le32(slide), ...le32(0)]);
  const slideAtom = rec(0x03EF, [...le32(0), ...new Array(8).fill(0), ...le32(0x80000000), ...le32(0), ...le32(0)]);
  const doc = box(0x03E8, [rec(0x03E9, new Array(40).fill(0)),
    box(0x03F2, [box(0x07D5, FONTS.map((f, i) => rec(0x0FB7, [...wide(f), ...new Array(64 - 2 * f.length).fill(0), 0, 0, 4, 0], i))), levels(4, [0])]),
    box(0x0FF0, [persist(2, 0x80000000)], 1), box(0x0FF0, [persist(3, 256), outline, persist(4, 257), persist(3, 256)], 0), box(0x0FD9, [rec(0x0FBA, wide(footer), 2)], 3), box(0x0FF0, [persist(5, 256)], 2)]);
  const wordArt = box(0xF004, [rec(0xF00A, new Array(8).fill(0), 1), [...le16(1 << 4 | 3), ...le16(0xF00B), ...le32(8 + 2 * art.length), ...le16(0x80C0), ...le32(2 * art.length + 2), ...wide(art), 0, 0]]);
  const master = box(0x03F8, [slideAtom, levels(0, [1]), levels(1, [2, 3]), levels(2, [1]), drawing(wordArt, shape(words(1, "Click to edit"), 2), shape(words(4, legacy("temple", "limon"), { runs: [[legacy("temple", "limon").length + 1, { font: 1 }]] })))]);
  // A word split over two looks, a link over the last word, and a slide number on the star.
  const first = box(0x03EE, [slideAtom, drawing(shape(rec(0x0F9E, le32(0)), 13), shape(rec(0x0F9E, le32(1)), 14), shape(words(4, own, {
    runs: [[cut, { font: 1 }], [lim.length - cut, { font: 1, bold: true, color: 0xFE0000FF }], [own.length + 1 - lim.length, { font: 1 }]],
    marks: [rec(0x0FDF, [...le32(link), ...le32(link + thanks.length)]), rec(0x0FD8, le32(own.length - 1))] })))]);
  const line = legacy("school", "limon") + "\x0B" + thanks, second = text => box(0x03EE, [slideAtom, drawing(shape(words(4, "  ")), shape(words(4, text, { runs: [[text.length + 1, { font: 1 }]] })))]);
  const notes = box(0x03F0, [rec(0x03F1, [...le32(256), ...le32(0)]), drawing(shape(words(2, legacy("note", "limon"))))]);
  const stream = [], at = [];
  const add = r => { at.push(stream.length); for (const b of r) stream.push(b); return at.at(-1); };
  const edit = (from, directory) => rec(0x0FF5, [...le32(256), ...le16(0), 0, 3, ...le32(from), ...le32(directory), ...le32(1), ...le32(7), ...le16(1), ...le16(0)]);
  const places = [doc, master, first, second("an older slide"), notes, second("a deleted slide")].map(add);
  const one = add(rec(0x1772, [...le32(1 | places.length << 20), ...places.flatMap(le32)])), edit1 = add(edit(0, one));
  // A later edit replaced the second slide.
  const newer = add(second(line)), two = add(rec(0x1772, [...le32(4 | 1 << 20), ...le32(newer)]));
  let edit2 = add(edit(edit1, two));
  for (let k = 0; k < loops; k++) edit2 = add(edit(edit2, two));
  while (stream.length < 4096) add(rec(0x0FBA, wide("left by an old edit")));
  return cfb([["Current User", rec(0x0FF6, [...le32(20), ...le32(token), ...le32(edit2), ...le16(4), ...le16(1012), 3, 0, 0, 0, ...narrow("Test"), ...le32(8)])], ["PowerPoint Document", stream]]);
}

// ---- PowerPoint (.pptx) ----
const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/";
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const run = (text, props) => `<a:r>${props ?? ""}<a:t>${esc(text)}</a:t></a:r>`, latin = (font, more = "", attrs = "") => `<a:rPr lang="en-US"${attrs}><a:latin typeface="${font}" panose="02020500000000000000" charset="0"/>${more}</a:rPr>`;
const sp = (id, holder, paras, list = "<a:lstStyle/>", style = "") => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Shape ${id}"/><p:cNvSpPr/><p:nvPr>${holder}</p:nvPr></p:nvSpPr><p:spPr/>${style}<p:txBody><a:bodyPr/>${list}${paras.map(p => `<a:p>${p}</a:p>`).join("")}</p:txBody></p:sp>`;
const tree = shapes => `<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${shapes}</p:spTree></p:cSld>`;
const part = (tag, inside) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:${tag} ${NS}>${inside}</p:${tag}>`;
const rels = list => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([id, type, target]) => `<Relationship Id="${id}" Type="${REL}${type}" Target="${target}"${type === "hyperlink" ? ' TargetMode="External"' : ""}/>`).join("")}</Relationships>`;
// A chart of two series, its categories in one font, its legend in another, and a workbook with a table over the cells.
const labels = { first: legacy("thanks", "limon"), second: legacy("temple", "limon"), series: legacy("river", "khek"), other: "Total" };
const chartFont = font => `<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1200"><a:latin typeface="${font}"/><a:cs typeface="Arial"/></a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr>`;
const cache = (tag, values) => `<c:${tag}><c:strRef><c:f>Sheet1!A1</c:f><c:strCache><c:ptCount val="${values.length}"/>${values.map((v, i) => `<c:pt idx="${i}"><c:v>${esc(v)}</c:v></c:pt>`).join("")}</c:strCache></c:strRef></c:${tag}>`;
const chart = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" ${NS}><c:chart><c:plotArea><c:barChart>` +
  [labels.series, labels.other].map((n, i) => `<c:ser><c:idx val="${i}"/>${cache("tx", [n])}${cache("cat", [labels.first, labels.second])}<c:val><c:numRef><c:numCache><c:pt idx="0"><c:v>5</c:v></c:pt></c:numCache></c:numRef></c:val></c:ser>`).join("") +
  `</c:barChart><c:catAx>${chartFont("Limon S1")}</c:catAx><c:valAx>${chartFont("Limon S1")}</c:valAx></c:plotArea><c:legend>${chartFont("Khek Battambang")}</c:legend></c:chart></c:chartSpace>`;
const SHEET = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', column = s => esc(s).replace(/"/g, "&quot;");
const workbook = () => Zip.make([
  ["xl/workbook.xml", `<workbook ${SHEET}/>`],
  ["xl/sharedStrings.xml", `<sst ${SHEET}><si><t>${esc(labels.first)}</t></si><si><r><t>${esc(labels.second.slice(0, 5))}</t></r><r><rPr><b/></rPr><t>${esc(labels.second.slice(5))}</t></r></si><si><t>${esc(labels.series)}</t></si><si><t>${labels.other}</t></si><si><t>Untouched</t></si></sst>`],
  ["xl/tables/table1.xml", `<table ${SHEET} id="1" name="Table1" ref="A1:C3"><tableColumns count="3"><tableColumn id="1" name="Column1"/><tableColumn id="2" name="${column(labels.series)}"/><tableColumn id="3" name="${labels.other}"/></tableColumns></table>`]
]);
async function pptx() {
  const lim = legacy("language", "limon"), cut = lim.indexOf("Pasa", 3) + 2, khek = legacy("market", "khek"), space = khek.indexOf(" ");
  const level = (n, font) => `<a:lvl${n}pPr><a:defRPr>${font ? `<a:latin typeface="${font}"/>` : ""}</a:defRPr></a:lvl${n}pPr>`;
  const slideRels = more => rels([["rId1", "slideLayout", "../slideLayouts/slideLayout1.xml"], ...more]);
  return Zip.make([
    ["[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/></Types>'],
    ["_rels/.rels", rels([["rId1", "officeDocument", "ppt/presentation.xml"]])],
    // The show begins with the second file.
    ["ppt/presentation.xml", part("presentation", `<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId9"/></p:sldMasterIdLst><p:sldIdLst><p:sldId id="257" r:id="rId2"/><p:sldId id="256" r:id="rId1"/></p:sldIdLst><p:defaultTextStyle>${level(1, "+mn-lt")}</p:defaultTextStyle>`)],
    ["ppt/_rels/presentation.xml.rels", rels([["rId1", "slide", "slides/slide1.xml"], ["rId2", "slide", "/ppt/slides/slide2.xml"], ["rId9", "slideMaster", "slideMasters/slideMaster1.xml"], ["rId10", "theme", "theme/theme1.xml"]])],
    // The title's font is the theme's, the body's is the layout's, and a run without properties takes either.
    ["ppt/slides/slide2.xml", part("sld", tree(
      sp(2, '<p:ph type="title"/>', [run(lim.slice(0, cut)) + run(lim.slice(cut), '<a:rPr lang="en-US" b="1"/>')]) +
      sp(3, '<p:ph idx="1"/>', [
        run(khek.slice(0, space), '<a:rPr lang="en-US"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:hlinkClick r:id="rId5"/></a:rPr>') + run(khek.slice(space), '<a:rPr lang="en-US"></a:rPr>'),
        '<a:pPr lvl="1"/>' + run(LATIN), "", run(legacy("school", "limon"), latin("Limon S1")) + "<a:br><a:rPr/></a:br>" + run(legacy("thanks", "limon"), latin("Limon S1", '<a:ea typeface="Limon S1"/><a:sym typeface="Wingdings"/>'))]) +
      sp(4, '<p:ph type="sldNum" idx="12"/>', ['<a:fld id="{1}" type="slidenum"><a:rPr/><a:t>1</a:t></a:fld>']) + sp(5, "", [run("  ", latin("Limon S1"))])))],
    ["ppt/slides/_rels/slide2.xml.rels", slideRels([["rId5", "hyperlink", "https://example.org/"], ["rId6", "notesSlide", "../notesSlides/notesSlide1.xml"]])],
    ["ppt/slides/slide1.xml", part("sld", tree(
      `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="2" name="Table"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr/><a:tblGrid><a:gridCol w="1"/><a:gridCol w="1"/></a:tblGrid><a:tr h="1">` +
      [run(legacy("temple", "abc"), latin("ABC-TEXT-05", "<a:cs typeface=\"Arial\"/>")), run("Cell", latin("Arial"))].map(c => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p>${c}</a:p></a:txBody><a:tcPr/></a:tc>`).join("") + "</a:tr></a:tbl></a:graphicData></a:graphic></p:graphicFrame>" +
      `<p:grpSp><p:nvGrpSpPr><p:cNvPr id="6" name="Group"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${sp(7, "", [run(legacy("river", "limon"))], `<a:lstStyle>${level(1, "Limon R1")}</a:lstStyle>`)}${sp(8, "", [run("Shape")], "<a:lstStyle/>", '<p:style><a:fontRef idx="minor"/></p:style>')}</p:grpSp>`))],
    ["ppt/slides/_rels/slide1.xml.rels", slideRels([["rId4", "chart", "../charts/chart1.xml"]])],
    ["ppt/charts/chart1.xml", chart], ["ppt/charts/_rels/chart1.xml.rels", rels([["rId1", "package", "../embeddings/Microsoft_Excel_Sheet1.xlsx"]])],
    ["ppt/embeddings/Microsoft_Excel_Sheet1.xlsx", await workbook()],
    ["ppt/notesSlides/notesSlide1.xml", part("notes", tree(sp(2, '<p:ph type="body" idx="1"/>', [run(legacy("note", "limon"), latin("Limon S1"))])))],
    ["ppt/slideLayouts/slideLayout1.xml", part("sldLayout", tree(sp(2, '<p:ph type="title"/>', [run("Click to edit")]) + sp(3, '<p:ph idx="1"/>', [run("Click to edit")], `<a:lstStyle>${level(1, "Khek Battambang")}${level(2, "Arial")}</a:lstStyle>`)))],
    ["ppt/slideLayouts/_rels/slideLayout1.xml.rels", rels([["rId1", "slideMaster", "../slideMasters/slideMaster1.xml"]])],
    ["ppt/slideLayouts/slideLayout2.xml", part("sldLayout", tree(sp(2, "", [run(legacy("thanks", "limon"), latin("Limon S1"))])))],
    ["ppt/slideLayouts/_rels/slideLayout2.xml.rels", rels([["rId1", "slideMaster", "../slideMasters/slideMaster1.xml"]])],
    ["ppt/slideMasters/slideMaster1.xml", part("sldMaster", tree(sp(2, '<p:ph type="title"/>', [run("Click to edit")]) + sp(9, "", [run(legacy("temple", "limon"), latin("Limon S1"))])) + `<p:txStyles><p:titleStyle>${level(1, "+mj-lt")}</p:titleStyle><p:bodyStyle>${level(1, "+mn-lt")}</p:bodyStyle><p:otherStyle>${level(1, "+mn-lt")}</p:otherStyle></p:txStyles>`)],
    ["ppt/slideMasters/_rels/slideMaster1.xml.rels", rels([["rId1", "slideLayout", "../slideLayouts/slideLayout1.xml"], ["rId2", "slideLayout", "../slideLayouts/slideLayout2.xml"], ["rId3", "theme", "../theme/theme1.xml"]])],
    ["ppt/theme/theme1.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme ${NS} name="Test"><a:themeElements><a:fontScheme name="Test"><a:majorFont><a:latin typeface="Limon S1"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme></a:themeElements></a:theme>`]
  ]);
}
// A presentation again with some of its parts changed, or added: { name: text, or a function of the text it had }.
async function remade(bytes, changes) {
  const zip = Zip.read(bytes), files = [], text = b => new TextDecoder().decode(b);
  for (const e of zip.entries) { const c = changes[e.name], b = await e.data(); files.push([e.name, c === undefined ? b : typeof c === "function" ? c(text(b)) : c]); }
  for (const [name, c] of Object.entries(changes)) if (!zip.get(name)) files.push([name, c]);
  return Zip.make(files);
}
module.exports = { cfb, ppt, pptx, remade, chartFont, cache, KH, LATIN };
