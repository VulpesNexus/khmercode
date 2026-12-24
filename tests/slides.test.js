// Presentations: what is read of them, in which order and font, and what a converted copy keeps.
const test = require("node:test"), assert = require("node:assert/strict");
const K = require("../js/khmercode.js");
const D = require("../js/documents.js"), Zip = require("../js/zip.js"), CFB = require("../js/cfb.js");
const { ppt, pptx, cfb, remade, chartFont, cache, KH, LATIN } = require("./slides-fixture.js");
const { docx, legacy } = require("./fixtures.js");
const open = (bytes, name) => D.open(K, bytes, name), NEW = D.REPLACEMENT;
const kind = async (bytes, name) => open(bytes, name).then(d => d.format, e => e.kind);
const stream = (bytes, name) => CFB.compound(bytes, (k, m) => assert.fail(m), assert.ok, "powerpoint document", "").stream(name);
const count = (text, part) => text.split(part).length - 1;
// "Total" stands in a legend set in Khek, which draws it as Khmer: it is read as it is seen.
const TOTAL = K.toUnicode("Total", "khek");

test("a .pptx is read in the order of the show, each run in the font its shape, layout, master, or theme gives it", async () => {
  const d = await open(await pptx(), "show.pptx");
  assert.equal(d.convert(), [KH.language, KH.market, LATIN, KH.school, KH.thanks, "", KH.temple, "Cell", KH.river, "Shape", KH.river, KH.thanks, KH.temple, TOTAL, "", KH.note, "", KH.temple].join("\n"));
  assert.equal(d.slides, 2);
  const font = text => d.pieces.find(p => p.out === text || p.text === text)?.font;
  assert.deepEqual([font(KH.temple), font("Cell"), font(KH.river), font("Shape"), font(KH.note), font(LATIN)], ["ABC-TEXT-05", "Arial", "Limon R1", "Calibri", "Limon S1", "Arial"]);
  // The title has the theme's font, the body the layout's.
  assert.deepEqual([...new Set(d.pieces.slice(0, 4).map(p => p.font))], ["Limon S1", "Khek Battambang"]);
});

test("a converted .pptx changes its converted runs alone, and puts their fonts where the format wants them", async () => {
  const bytes = await pptx(), d = await open(bytes, "show.pptx"), copy = await d.write();
  const before = Zip.read(bytes), after = Zip.read(copy), text = async (z, n) => new TextDecoder().decode(await z.get(n).data());
  const changed = [];
  for (const e of before.entries) if (await text(before, e.name) !== await text(after, e.name)) changed.push(e.name);
  assert.deepEqual(changed.sort(), ["ppt/charts/chart1.xml", "ppt/embeddings/Microsoft_Excel_Sheet1.xlsx", "ppt/notesSlides/notesSlide1.xml", "ppt/slideLayouts/slideLayout2.xml", "ppt/slideMasters/slideMaster1.xml", "ppt/slides/slide1.xml", "ppt/slides/slide2.xml"]);
  const two = await text(after, "ppt/slides/slide2.xml"), one = await text(after, "ppt/slides/slide1.xml"), L = `<a:latin typeface="${NEW}"/>`, C = `<a:cs typeface="${NEW}"/>`;
  assert.ok(two.includes(`<a:r><a:rPr>${L}${C}</a:rPr><a:t>`), "a run with no properties");
  assert.ok(two.includes(`<a:rPr lang="en-US" b="1">${L}${C}</a:rPr>`), "properties with nothing inside");
  assert.ok(two.includes(`</a:solidFill>${L}${C}<a:hlinkClick r:id="rId5"/>`), "before a link");
  assert.ok(two.includes(`${L}<a:ea typeface="${NEW}"/>${C}<a:sym typeface="Wingdings"/>`), "between the fonts of other scripts");
  assert.ok(one.includes(`<a:rPr lang="en-US">${L}${C}</a:rPr>`), "in place of a font for complex script");
  assert.ok(two.includes(`<a:t>${LATIN}</a:t>`) && one.includes('<a:latin typeface="Arial" panose="02020500000000000000" charset="0"/></a:rPr><a:t>Cell</a:t>'));
  assert.ok(two.includes('type="slidenum"><a:rPr/><a:t>1</a:t>') && two.includes("<a:br><a:rPr/></a:br>"));
  // The copy reads as Khmer Unicode, and has nothing left to convert.
  const again = await open(copy, "show.pptx");
  assert.equal(again.convert(), d.convert());
  assert.ok(again.fonts.every(f => !f.layout));
});

test("the labels of a chart change in the chart and in the workbook behind it, and only there", async () => {
  const copy = Zip.read(await (await open(await pptx(), "show.pptx")).write()), text = async (z, n) => new TextDecoder().decode(await z.get(n).data());
  const chart = await text(copy, "ppt/charts/chart1.xml"), book = Zip.read(await copy.get("ppt/embeddings/Microsoft_Excel_Sheet1.xlsx").data());
  for (const [label, times] of [[KH.thanks, 2], [KH.temple, 2], [KH.river, 1], [TOTAL, 1], ["5", 2]]) assert.equal(count(chart, `<c:v>${label}</c:v>`), times, label);
  // The fonts of the axis and the legend change, for both scripts. The axis of the numbers keeps its own.
  assert.equal(count(chart, `<a:defRPr sz="1200"><a:latin typeface="${NEW}"/><a:cs typeface="${NEW}"/></a:defRPr>`), 2);
  assert.match(chart, /<c:valAx>.*<a:latin typeface="Limon S1"\/><a:cs typeface="Arial"\/>.*<\/c:valAx>/);
  const strings = await text(book, "xl/sharedStrings.xml");
  assert.deepEqual([...strings.matchAll(/<si>(.*?)<\/si>/g)].map(m => m[1].replace(/<rPr>.*?<\/rPr>|<[^>]+>/g, "")), [KH.thanks, KH.temple, KH.river, TOTAL, "Untouched"]);
  // Excel takes a table for damaged where the name of a column is not what its first cell says.
  assert.deepEqual([...(await text(book, "xl/tables/table1.xml")).matchAll(/tableColumn id="\d" name="([^"]*)"/g)].map(m => m[1]), ["Column1", KH.river, TOTAL]);
});

test("a .ppt is read through its last edit, with the fonts of its runs and masters", async () => {
  const d = await open(ppt(), "show.ppt");
  assert.equal(d.format, "ppt"); assert.equal(d.slides, 2);
  assert.equal(d.convert(), [KH.language, KH.market, LATIN, KH.language + " " + KH.thanks + " ", "", KH.school, KH.thanks, "", KH.note, "", KH.temple].join("\n"));
  assert.deepEqual(d.fonts.map(f => [f.name, f.layout]).sort(), [["Arial", null], ["Khek Battambang", "khek"], ["Limon S1", "limon"], ["Times New Roman", null]].filter(f => d.fonts.some(g => g.name === f[0])));
});

test("a converted .ppt is written whole: one edit, nothing of the old text, and counts and places that follow the new", async () => {
  const bytes = ppt(), d = await open(bytes, "show.ppt"), copy = await d.write(), again = await open(copy, "show.ppt");
  assert.equal(again.convert(), d.convert());
  assert.ok(again.fonts.every(f => !f.layout));
  assert.ok(again.pieces.filter(p => !p.fixed && /[\u1780-\u17ff]/.test(p.text)).every(p => p.font === NEW));
  const now = stream(copy, "PowerPoint Document"), file = Buffer.from(copy), user = stream(copy, "Current User");
  const utf16 = s => Buffer.from(s, "utf16le"), both = Buffer.concat([file, Buffer.from(now)]);
  for (const s of [legacy("language", "limon"), legacy("note", "limon"), "an older slide", "a deleted slide"]) assert.ok(!both.includes(Buffer.from(s, "latin1")) && !both.includes(utf16(s)), s);
  assert.ok(!both.includes(utf16("left by an old edit")));
  assert.equal(count(file.toString("latin1"), utf16(NEW).toString("latin1")), 1, "the font is listed once");
  const last = CFB.u32(user, 16);
  assert.deepEqual([CFB.u16(now, last + 2), CFB.u32(now, last + 16)], [0x0FF5, 0], "one edit, with none before it");
  // What is not converted is there byte for byte.
  assert.ok(Buffer.from(now).includes(Buffer.from(LATIN, "utf16le")) || Buffer.from(now).includes(Buffer.from(LATIN, "latin1")));
  // Every converted text has runs that count its letters and one more, a link on its own word, and
  // the slide number on its star.
  const u32 = CFB.u32, texts = [];
  const walk = (from, end) => {
    for (let p = from; p < end; p += 8 + u32(now, p + 4)) {
      const type = CFB.u16(now, p + 2), body = p + 8, stop = body + u32(now, p + 4);
      if ((now[p] & 15) === 15) walk(body, stop);
      else if (type === 0x0F9F) texts.push({});
      else if (type === 0x0FA0) texts.at(-1).text = CFB.word(now, body, stop - body);
      else if (type === 0x0FA1) texts.at(-1).style = [body, stop];
      else if (type === 0x0FAA) texts.at(-1).special = true;
      else if (type === 0x0FDF) texts.at(-1).link = [u32(now, body), u32(now, body + 4)];
      else if (type === 0x0FD8) texts.at(-1).number = u32(now, body);
    }
  };
  walk(0, last);
  const own = texts.find(t => t.link);
  assert.equal(own.text, KH.language + " " + KH.thanks + " *");
  assert.equal(own.text.slice(...own.link), KH.thanks);
  assert.equal(own.text[own.number], "*");
  for (const t of texts.filter(t => /[\u1780-\u17ff]/.test(t.text))) {
    let [p, stop] = t.style, letters = 0;
    for (; letters < t.text.length + 1; p += 10) letters += u32(now, p);
    assert.equal(letters, t.text.length + 1);
    letters = 0;
    for (; p < stop;) { letters += u32(now, p); const m = u32(now, p + 4); p += 8 + (m & 1 ? 2 : 0) + 2 * [0x10000, 0x200000, 0x400000].filter(b => m & b).length + (m & 0x40000 ? 4 : 0); }
    assert.equal(p, stop); assert.equal(letters, t.text.length + 1); assert.ok(!t.special);
  }
  // With nothing to convert, the file comes back as it was.
  assert.deepEqual(await again.write(), copy);
});

test("a stream of a compound file is replaced by a longer or a shorter one, and nothing of it is left behind", () => {
  const first = new Array(9000).fill(0xA5), other = Array.from({ length: 6000 }, (_, i) => i * 7 & 255);
  const bytes = cfb([["Main", first], ["Small", [1, 2, 3]], ["Other", other]]), read = b => CFB.compound(b, (k, m) => assert.fail(m), assert.ok, "main", "");
  // Over 7.1 MB, the header has no room left for the list of tables, and a sector of its own takes the rest.
  for (const length of [7300000, 9216, 5000, 100]) {
    const content = Uint8Array.from({ length }, (_, i) => i * 31 >> 3 & 127), copy = read(bytes).replace("Main", content, [["Small", 1, [9]]]), now = read(copy), main = now.stream("Main");
    assert.equal(main.length, Math.max(length, 4096));
    assert.ok(Buffer.from(main.subarray(0, length)).equals(Buffer.from(content)) && main.subarray(length).every(b => !b));
    assert.deepEqual([...now.stream("Small")], [1, 9, 3]); assert.deepEqual([...now.stream("Other")], other);
    assert.ok(!Buffer.from(copy).includes(Buffer.alloc(16, 0xA5)));
    assert.deepEqual([CFB.u32(copy, 72), CFB.u32(copy, 44) > 109], length > 7e6 ? [1, true] : [0, false]);
  }
});

test("presentations are told from other files by what they hold, and keep the ending of their name", async () => {
  const x = await pptx(), p = ppt();
  assert.deepEqual([D.kindOf(x, "a.zip"), D.kindOf(p, "a.doc"), D.kindOf(await docx(), "a.pptx")], ["pptx", "ppt", "docx"]);
  for (const [bytes, name, out] of [[x, "a.pptx", "a-unicode.pptx"], [x, "a.PPSX", "a-unicode.PPSX"], [x, "a.potm", "a-unicode.potm"], [x, "a.zip", "a-unicode.pptx"], [p, "a.pps", "a-unicode.pps"], [p, "a", "a-unicode.ppt"],
    [await docx(), "a.docm", "a-unicode.docm"], [await docx(), "a.dotx", "a-unicode.dotx"], [await docx(), "a.doc", "a-unicode.docx"]]) assert.equal((await open(bytes, name)).outputName, out);
  assert.equal(await kind(ppt({ token: 0xF3D1C4DF }), "a.ppt"), "password");
  // The name of an encryption stream in the text of a slide makes no protected file.
  assert.equal(await kind(ppt({ art: "EncryptionInfo" }), "a.ppt"), "ppt");
  // PowerPoint 95 has the same streams with other records in them.
  await assert.rejects(open(cfb([["Current User", [6, 0, 0, 0]], ["PowerPoint Document", new Array(5000).fill(3)]]), "a.ppt"), { kind: "unsupported", format: "ppt95" });
  assert.equal(await kind(p.slice(0, 3000), "a.ppt"), "corrupt");
});

// ---- Found by an independent review on 2026-12-23 ----
const C = "http://schemas.openxmlformats.org/drawingml/2006/chart", A = "http://schemas.openxmlformats.org/drawingml/2006/main", CHART = "ppt/charts/chart1.xml", BOOK = "ppt/embeddings/Microsoft_Excel_Sheet1.xlsx";
const lim = k => legacy(k, "limon"), xml = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const chartOf = (series, cats, more = "", title = "", plot = "<c:catAx/>") => `<c:chartSpace xmlns:c="${C}" xmlns:a="${A}"><c:chart>${title}<c:plotArea><c:barChart>${series.map(n => `<c:ser>${cache("tx", [n])}${cache("cat", cats)}</c:ser>`).join("")}</c:barChart>${plot}</c:plotArea><c:legend/></c:chart>${more}</c:chartSpace>`;
const part = async (bytes, name) => new TextDecoder().decode(await Zip.read(bytes).get(name).data());

test("notes that two slides share are read and written once", async () => {
  const bytes = await remade(await pptx(), { "ppt/slides/_rels/slide1.xml.rels": s => s.replace("</Relationships>", '<Relationship Id="rId8" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../NotesSlides/notesSlide1.xml"/></Relationships>') });
  const d = await open(bytes, "show.pptx");
  assert.equal(count(d.convert(), KH.note), 1);
  assert.equal(count(await part(await d.write(), "ppt/notesSlides/notesSlide1.xml"), KH.note), 1);
});

test("the number of a placeholder is looked up in the layout, and never among the boxes of a master", async () => {
  // On a master, 2 is the date.
  const date = `<p:sp><p:nvSpPr><p:cNvPr id="4" name="Date"/><p:cNvSpPr/><p:nvPr><p:ph type="dt" idx="2"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle><a:lvl1pPr><a:defRPr><a:latin typeface="Arial"/></a:defRPr></a:lvl1pPr></a:lstStyle><a:p/></p:txBody></p:sp>`;
  const d = await open(await remade(await pptx(), {
    "ppt/slides/slide2.xml": s => s.replace('<p:ph idx="1"/>', '<p:ph idx="2"/>').replace(/<a:t>[^<]*<\/a:t>(?=<\/a:r><a:r><a:rPr lang="en-US"><\/a:rPr>)/, `<a:t>${xml(lim("market"))}</a:t>`),
    "ppt/slideLayouts/slideLayout1.xml": s => s.replace('<p:ph idx="1"/>', '<p:ph idx="2"/>').replace(/<a:lstStyle><a:lvl1pPr>.*?<\/a:lstStyle>/, "<a:lstStyle/>"),
    "ppt/slideMasters/slideMaster1.xml": s => s.replace("</p:spTree>", date + "</p:spTree>").replace(/(<p:bodyStyle>.*?typeface=")[^"]*/, "$1Limon S1")
  }), "show.pptx");
  assert.equal(d.pieces.find(p => p.text === lim("market")).font, "Limon S1");
  assert.ok(d.convert().includes(KH.market));
});

test("a chart is read in the font its title, its whole, or the theme gives it, and is given one where it had none", async () => {
  const title = `<c:title><c:tx><c:rich><a:bodyPr/><a:p><a:r><a:t>${lim("thanks")}</a:t></a:r></a:p></c:rich></c:tx></c:title>`, cats = [lim("temple"), lim("river")], bytes = await pptx();
  const whole = await open(await remade(bytes, { [CHART]: chartOf([lim("language")], cats, chartFont("Limon S1"), title) }), "show.pptx"), one = await part(await whole.write(), CHART);
  assert.ok(one.includes(`<a:rPr><a:latin typeface="${NEW}"/><a:cs typeface="${NEW}"/></a:rPr><a:t>${KH.thanks}</a:t>`));
  assert.ok(one.includes(`<c:v>${KH.language}</c:v>`) && !one.includes("Limon"));
  const theme = s => s.replace("Calibri", "Limon S1");
  for (const [had, now] of [["", 1], ['<c:txPr><a:bodyPr/><a:p><a:pPr><a:defRPr sz="1800"/></a:pPr></a:p></c:txPr>', 1]]) {
    const d = await open(await remade(bytes, { [CHART]: chartOf([lim("language")], cats, had), "ppt/theme/theme1.xml": theme }), "show.pptx"), out = await part(await d.write(), CHART);
    assert.ok(out.includes(`<c:v>${KH.temple}</c:v>`));
    assert.equal(count(out, "<c:txPr>"), now);
    assert.match(out, new RegExp(`</c:chart><c:txPr>.*<a:defRPr[^>]*><a:latin typeface="${NEW}"/><a:cs typeface="${NEW}"/></a:defRPr>.*</c:txPr></c:chartSpace>$`));
  }
});

test("the workbook behind a chart is changed whole or not at all", async () => {
  const S = 'xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', bytes = await pptx();
  const book = (strings, columns) => Zip.make([["xl/sharedStrings.xml", `<x:sst ${S}>${strings.map(t => `<x:si><x:t>${xml(t)}</x:t></x:si>`).join("")}</x:sst>`], ["xl/tables/table1.xml", `<table><tableColumns>${columns.map(c => `<tableColumn name="${c}"/>`).join("")}</tableColumns></table>`]]);
  const run = async (series, cats, plot, workbook) => {
    const b = Zip.read(await (await open(await remade(bytes, { [CHART]: chartOf(series, cats, chartFont("Limon S1"), "", plot), [BOOK]: workbook }), "show.pptx")).write()).get(BOOK);
    return Buffer.from(await b.data());
  };
  const words = async (b, name) => new TextDecoder().decode(await Zip.read(new Uint8Array(b)).get(name).data());
  // A line break in the name of a column is written by its number.
  const lines = lim("thanks") + "\n" + lim("temple"), first = await run([lines], [lim("river")], undefined, await book([lines, lim("river")], [xml(lines).replace("\n", "_x000a_")]));
  assert.ok((await words(first, "xl/tables/table1.xml")).includes(`name="${KH.thanks}_x000a_${KH.temple}"`));
  assert.ok((await words(first, "xl/sharedStrings.xml")).includes(`<x:t>${KH.thanks}\n${KH.temple}</x:t>`));
  // Two spellings of one word would give two columns one name: the workbook stays.
  const twins = ["sUmGrKuN", "sÚmGrKuN"], same = await book(twins, twins);
  assert.ok((await run(twins, [lim("river")], undefined, same)).equals(Buffer.from(same)));
  // A word drawn in two fonts has two readings and one cell: the cell stays, the others change.
  const both = await run([lim("thanks"), lim("language")], [lim("thanks"), lim("river")], `<c:catAx>${chartFont("Arial")}</c:catAx>`, await book([lim("thanks"), lim("language")], ["Column1"]));
  assert.deepEqual([...(await words(both, "xl/sharedStrings.xml")).matchAll(/<x:t>(.*?)<\/x:t>/g)].map(m => m[1]), [xml(lim("thanks")), KH.language]);
  // What is no workbook, or a damaged one, does not stand in the way of the presentation.
  assert.ok((await run([lim("language")], [lim("river")], undefined, "not a workbook")).equals(Buffer.from("not a workbook")));
});

test("a .ppt lists each slide once, and says what it leaves in legacy letters", async () => {
  assert.equal((await open(ppt(), "show.ppt")).slides, 2);
  assert.deepEqual((await open(ppt(), "show.ppt")).warnings, []);
  for (const o of [{ art: lim("language") }, { footer: lim("language") }]) assert.match((await open(ppt(o), "show.ppt")).warnings.join(" "), /WordArt, or a header or footer/);
});

test("slides in UTF-16 or with plain text set apart are read, and other forms are named", async () => {
  const bytes = await pptx(), wide = s => Buffer.concat([Buffer.from([0xFF, 0xFE]), Buffer.from(s.replace("UTF-8", "UTF-16"), "utf16le")]);
  const d = await open(await remade(bytes, { "ppt/slides/slide2.xml": wide, "ppt/slides/slide1.xml": s => s.replace("<a:t>Cell</a:t>", "<a:t><![CDATA[A < B]]></a:t>") }), "show.pptx"), copy = await d.write();
  assert.ok(d.convert().includes(KH.school) && d.convert().includes("A < B"));
  assert.match(await part(copy, "ppt/slides/slide2.xml"), /^<\?xml version="1.0" encoding="UTF-8"/);
  assert.equal((await open(copy, "show.pptx")).convert(), d.convert());
  const other = await open(await remade(bytes, { "ppt/slides/slide1.xml": s => s.replace(/(<\/?)a(?=:)/g, "$1ns0").replace("xmlns:a=", "xmlns:ns0=") }), "show.pptx");
  assert.match(other.warnings.join(" "), /written in a form this page does not read/);
});

test("files made to hold the page are refused or read at once", async () => {
  const bytes = await pptx(), deep = "<c:x>".repeat(80000) + "</c:y>".repeat(80000), many = Array.from({ length: 16000 }, (_, i) => lim("thanks") + i), start = Date.now();
  assert.equal(await kind(await remade(bytes, { [CHART]: `<c:chartSpace xmlns:c="${C}">${deep}</c:chartSpace>` }), "a.pptx"), "corrupt");
  const d = await open(await remade(bytes, { [CHART]: chartOf(["A"], many, "", "", `<c:catAx>${chartFont("Limon S1")}</c:catAx>`.repeat(8000)) }), "a.pptx");
  d.pieces.forEach(p => { p.out = p.fixed || p.preserve ? null : p.text + "."; });
  assert.ok((await d.save()).length > 1000);
  assert.equal(await kind(ppt({ loops: 800 }), "a.ppt"), "corrupt");
  assert.ok(Date.now() - start < 8000, Date.now() - start + " ms");
});
