const test = require("node:test"), assert = require("node:assert/strict");
const K = require("../js/khmercode.js");
for (const f of ["layouts", "model", "spelling", "names", "words"]) require("../data/" + f + ".js");
const Zip = require("../js/zip.js"), D = require("../js/documents.js");
const { KH, LATIN, PNG, EXPECTED, docx, odt, rtf, rtfText, legacy, decodeText } = require("./fixtures.js");
const open = (bytes, name) => D.open(K, bytes, name, decodeText);
// The text of a reopened document, paragraph by paragraph.
const paragraphs = doc => { const out = new Map(); for (const p of doc.pieces) if (!p.fixed || out.has(p.para)) out.set(p.para, (out.get(p.para) || "") + p.text); return [...out.values()]; };

// ---- Word ----

test("a Word document: each font by its own layout, the Latin run kept, and the rest of the package untouched", async () => {
  const bytes = await docx(), doc = await open(bytes, "lesson.docx");
  assert.equal(doc.format, "docx");
  const fonts = Object.fromEntries(doc.fonts.map(f => [f.name, [f.layout, f.decision.kind]]));
  assert.deepEqual(fonts["Limon S1"], ["limon", "named"]);
  assert.deepEqual(fonts["Khek Battambang"], ["khek", "named"]);
  assert.equal(fonts["ABC-TEXT-05"][1], "candidates");
  assert.ok(["abc", "abc-mac-abc"].includes(fonts["ABC-TEXT-05"][0]));
  assert.deepEqual(fonts["Times New Roman"], [null, "not-khmer"]);
  assert.equal(K.layouts.get(fonts["Old Font"][0]).family, "fk");
  const saved = await doc.write();
  assert.equal(doc.outputName, "lesson-unicode.docx");
  // The saved file opens again, holds the Khmer, and names the replacement font for it.
  const again = await open(saved, "lesson-unicode.docx");
  const body = paragraphs(again).filter(t => t);
  for (const want of EXPECTED) assert.ok(body.includes(want), want);
  for (const want of [KH.note, KH.school]) assert.ok(body.includes(want), want);
  assert.ok(again.fonts.every(f => f.name === "Times New Roman" ? f.layout === null : true));
  const xml = new TextDecoder().decode(await Zip.read(saved).get("word/document.xml").data());
  assert.match(xml, /<w:rFonts w:ascii="Khmer OS Battambang" w:hAnsi="Khmer OS Battambang" w:cs="Khmer OS Battambang"\/><w:b\/><w:bCs\/>/);
  assert.match(xml, /<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"\/>/);
  // A run whose font came from a style gets the replacement font itself: the styles and the theme stay as they were.
  for (const name of ["word/styles.xml", "word/theme/theme1.xml"]) assert.deepEqual(Zip.read(saved).get(name).whole(), Zip.read(bytes).get(name).whole(), name);
  // A word split across two runs of a bold style, the second bold and smaller by itself: each run keeps its share of the
  // Khmer, and the bold and the size of each, its own or the style's, count for complex script.
  const split = /<w:pStyle w:val="Khmer"\/><\/w:pPr><w:r><w:rPr><w:rFonts [^>]*\/><w:bCs\/><w:szCs w:val="32"\/><\/w:rPr><w:t>([^<]+)<\/w:t><\/w:r><w:r><w:rPr><w:rFonts w:ascii="Khmer OS Battambang" w:hAnsi="Khmer OS Battambang" w:cs="Khmer OS Battambang"\/><w:b\/><w:bCs\/><w:sz w:val="28"\/><w:szCs w:val="28"\/><\/w:rPr><w:t>([^<]+)<\/w:t>/.exec(xml);
  assert.ok(split, "both runs keep text"); assert.equal(split[1] + split[2], KH.language);
  const a = Zip.read(bytes), b = Zip.read(saved);
  assert.deepEqual(b.entries.map(e => e.name), a.entries.map(e => e.name));
  for (const name of ["[Content_Types].xml", "_rels/.rels", "word/_rels/document.xml.rels", "word/media/image1.png", "docProps/core.xml", "word/theme/theme1.xml"])
    assert.deepEqual(b.get(name).whole(), a.get(name).whole(), name);
});

// ---- OpenDocument ----

test("an OpenDocument text: styles' and spans' fonts, a split word, a table with spaces as elements, a note, a header", async () => {
  const bytes = await odt(), doc = await open(bytes, "lesson.odt");
  const fonts = Object.fromEntries(doc.fonts.map(f => [f.name, [f.layout, f.decision.kind]]));
  assert.deepEqual(fonts["Limon S1"], ["limon", "named"]);
  assert.deepEqual(fonts["Khek Battambang"], ["khek", "named"]);
  assert.deepEqual(fonts["Times New Roman"], [null, "not-khmer"]);
  const saved = await doc.write(), again = await open(saved, "lesson-unicode.odt");
  const text = paragraphs(again).map(t => t.replace(/ +/g, " "));
  for (const want of [KH.language, LATIN, KH.market, KH.note, KH.school, KH.temple]) assert.ok(text.includes(want), want);
  const a = Zip.read(bytes), b = Zip.read(saved);
  // The first entry stays the uncompressed mimetype, and what holds no text is copied as it was.
  assert.equal(b.entries[0].name, "mimetype"); assert.equal(b.entries[0].method, 0);
  for (const name of ["mimetype", "META-INF/manifest.xml", "Pictures/a.png", "meta.xml"]) assert.deepEqual(b.get(name).whole(), a.get(name).whole(), name);
  const content = new TextDecoder().decode(await b.get("content.xml").data());
  // The legacy fonts' declarations stay; converted text stands in spans of a new style with the replacement font and its size.
  assert.match(content, /<style:font-face style:name="Limon S1" svg:font-family="'Limon S1'"\/>/);
  assert.match(content, /<style:font-face style:name="Khmer OS Battambang" svg:font-family="&apos;Khmer OS Battambang&apos;"\/>/);
  assert.match(content, /<style:font-face style:name="Times New Roman" svg:font-family="'Times New Roman'"\/>/);
  assert.match(content, /<style:style style:name="KcU\d" style:family="text"><style:text-properties style:font-name="Khmer OS Battambang" style:font-name-asian="Khmer OS Battambang" style:font-name-complex="Khmer OS Battambang" fo:font-size="14pt" style:font-size-complex="14pt"/);
  assert.ok(content.includes('<text:span text:style-name="T2"><text:span text:style-name="KcU'));
  assert.equal((content.match(/<text:s\/>/g) || []).length, legacy("school", "limon").split(" ").length - 1);
  assert.ok(again.fonts.filter(f => f.layout).length === 0);
});

// ---- RTF ----

test("an RTF document: the font table, escaped bytes, a group inside a word, a table, a footnote, a header", async () => {
  const bytes = rtf(), doc = await open(bytes, "lesson.rtf");
  const fonts = Object.fromEntries(doc.fonts.map(f => [f.name, [f.layout, f.decision.kind]]));
  assert.deepEqual(fonts["Limon S1"], ["limon", "named"]);
  assert.deepEqual(fonts["Khek Battambang"], ["khek", "named"]);
  assert.equal(fonts["ABC-TEXT-05"][1], "candidates");
  assert.equal(fonts["Times New Roman"][0], null);
  const saved = await doc.write(), again = await open(saved, "lesson-unicode.rtf");
  const text = paragraphs(again);
  // The footnote is a story of its own: its text and the body's stay apart.
  for (const want of [KH.language, LATIN, KH.market, KH.note, KH.temple, KH.school]) assert.ok(text.includes(want), want);
  // Unicode already in the document stays as it was.
  assert.ok(text.some(t => t.includes("កា")));
  const src = new TextDecoder("latin1").decode(saved);
  // The legacy fonts' entries stay; a new entry names the replacement font, and only converted text uses it.
  assert.match(src, /\{\\f1\\fnil\\fcharset2 Limon S1;\}/);
  assert.match(src, /\{\\f4\\fnil\\fcharset0 Khmer OS Battambang;\}\}/);
  assert.match(src, /\{\\f0\\froman\\fcharset0 Times New Roman;\}/);
  assert.ok(src.includes(rtfText(LATIN)));
  assert.ok(again.fonts.every(f => !f.layout));
});

test("plain text, and what is not read", async () => {
  const doc = await open(new TextEncoder().encode(legacy("river", "fk")), "notes.txt");
  assert.equal(doc.format, "text");
  assert.equal(doc.outputName, "notes-unicode.txt");
  assert.equal(new TextDecoder("utf-8", { ignoreBOM: true }).decode(await doc.write()), "\uFEFF" + KH.river);
  for (const [bytes, name, kind] of [[Uint8Array.from([0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]), "old.doc", "corrupt"], [new TextEncoder().encode("%PDF-1.4"), "a.pdf", "corrupt"],
    [Uint8Array.from([0x50, 0x4B, 0x03, 0x04, 1, 2, 3]), "broken.docx", "corrupt"], [new TextEncoder().encode("{\\rtf1 x"), "x.rtf", null]]) {
    if (!kind) continue;
    await assert.rejects(open(bytes, name), e => e.kind === kind, name);
  }
  // An encrypted Word file is a compound file holding an EncryptedPackage stream.
  const enc = new Uint8Array(2048); enc.set([0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]); enc.set(new Uint8Array(new TextEncoder().encode("E\0n\0c\0r\0y\0p\0t\0e\0d\0P\0a\0c\0k\0a\0g\0e\0")), 600);
  await assert.rejects(open(enc, "secret.docx"), e => e.kind === "password");
});

test("the ZIP writer copies what it does not replace, and its output is read again", async () => {
  const z = await Zip.make([["a.txt", "one"], ["b.bin", PNG], ["c.txt", "three", true]]);
  const read = Zip.read(z), out = await Zip.write(read, new Map([["a.txt", new TextEncoder().encode("ONE, replaced")]]));
  const again = Zip.read(out);
  assert.equal(new TextDecoder().decode(await again.get("a.txt").data()), "ONE, replaced");
  assert.deepEqual(again.get("b.bin").whole(), read.get("b.bin").whole());
  assert.deepEqual(await again.get("c.txt").data(), new TextEncoder().encode("three"));
});

test("tracked changes stay in their own runs, in Word and in RTF (Word 2013, 2026-12-21)", async () => {
  const river = legacy("river", "limon"), head = K.toUnicode(river.slice(0, 4), "limon"), rest = K.toUnicode(river.slice(4), "limon");
  const w = await open(await docx(), "t.docx"), saved = await w.write();
  const xml = new TextDecoder().decode(await Zip.read(saved).get("word/document.xml").data());
  assert.ok(xml.includes(`<w:delText>${head}</w:delText>`), "the deletion keeps its own letters");
  assert.ok(xml.includes(`>${rest}</w:t>`), "the text after it keeps its own");
  assert.match(xml, /<w:ins [^>]*><w:r>.*?<w:t xml:space="preserve"> សូមអរគុណ<\/w:t><\/w:r><\/w:ins>/);
  const r = await open(rtf(), "t.rtf"), out = new TextDecoder("latin1").decode(await r.write());
  const again = paragraphs(await open(new TextEncoder().encode(out), "t2.rtf"));
  // \lquote, as Word writes the ‘ of Khek's ្ដ, is read; the deletion, the text box, and the text around them are converted.
  assert.ok(again.some(t => t.includes(KH.market)), "Khek with \\lquote");
  assert.ok(again.some(t => t === head + rest + " " + KH.thanks), "deletion and insertion");
  assert.ok(again.some(t => t === KH.thanks), "the text box");
});

// ---- Shapes from the review of 2026-12-21: each run keeps its own text, and nothing crosses a boundary ----
const W2 = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const lim = k => legacy(k, "limon");
const r = (t, font = "Limon S1", more = "") => `<w:r><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}"/>${more}</w:rPr><w:t xml:space="preserve">${t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</w:t></w:r>`;
const CT = extra => `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>${extra}</Types>`;
const RELS = `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
const word = (body, extra = [], ct = "", rels = "") => Zip.make([["[Content_Types].xml", CT(ct)], ["_rels/.rels", RELS],
  ["word/_rels/document.xml.rels", `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels}</Relationships>`],
  ["word/document.xml", `<?xml version="1.0" encoding="UTF-8"?><w:document ${W2}><w:body>${body}</w:body></w:document>`], ...extra]);
const xmlOf = async (bytes, part) => new TextDecoder().decode(await Zip.read(bytes).get(part).data());

test("a hyperlink, a bold part of a word, and a non-breaking hyphen keep their own text", async () => {
  const s = lim("school"), cut = s.indexOf("sala") + 2;
  const body = `<w:p>${r(s.slice(0, cut))}${r(s.slice(cut), "Limon S1", "<w:b/>")}</w:p><w:p><w:hyperlink r:id="rL">${r(lim("temple"))}</w:hyperlink>${r(" " + lim("thanks"))}</w:p><w:p>${r(lim("river").slice(0, 10))}<w:r><w:noBreakHyphen/></w:r>${r(lim("river").slice(10))}</w:p>`;
  const bytes = await word(body, [], "", '<Relationship Id="rL" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.org/" TargetMode="External"/>');
  const xml = await xmlOf(await (await open(bytes, "l.docx")).write(), "word/document.xml");
  const texts = [...xml.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map(m => m[1]);
  // Every run keeps text: the bold one too; the link holds the Khmer of the link only.
  assert.ok(texts.every(t => t.length > 0), JSON.stringify(texts));
  assert.equal(texts[0] + texts[1], KH.school);
  assert.match(xml, new RegExp(`<w:hyperlink r:id="rL"><w:r>.*?<w:t xml:space="preserve">${KH.temple}</w:t></w:r></w:hyperlink>`));
  assert.ok(xml.includes("<w:noBreakHyphen/>"));
});

test("comments are converted in place, Word's, ODF's, and RTF's; a font is renamed only where its text was converted", async () => {
  const comments = `<?xml version="1.0" encoding="UTF-8"?><w:comments ${W2}><w:comment w:id="0" w:author="A"><w:p>${r(lim("note"))}</w:p></w:comment></w:comments>`;
  const bytes = await word(`<w:p><w:commentRangeStart w:id="0"/>${r(lim("school"))}<w:commentRangeEnd w:id="0"/><w:r><w:commentReference w:id="0"/></w:r></w:p>`,
    [["word/comments.xml", comments]], '<Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/>',
    '<Relationship Id="rC" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/>');
  const saved = await (await open(bytes, "c.docx")).write();
  assert.ok((await xmlOf(saved, "word/comments.xml")).includes(KH.note));
  assert.ok((await xmlOf(saved, "word/document.xml")).includes(KH.school));
  // RTF: an annotation is a story of its own, converted; the body's text does not move into it.
  const rtfDoc = new TextEncoder().encode(`{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Times New Roman;}{\\f1 Limon S1;}}\\pard\\f1 ${rtfText(lim("school"))}{\\*\\atnid A}{\\*\\atnauthor A}\\chatn{\\*\\annotation\\pard\\f1 ${rtfText(lim("note"))}}\\par}`);
  const back = paragraphs(await open(await (await open(rtfDoc, "c.rtf")).write(), "c2.rtf"));
  assert.ok(back.includes(KH.school) && back.includes(KH.note), JSON.stringify(back));
});

test("RTF: footnotes are stories of their own; \\bin data is never text; \\upr and \\ud both converted", async () => {
  const fn = new TextEncoder().encode(`{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Times New Roman;}{\\f1 Limon S1;}}\\pard\\f1 ${rtfText(lim("school"))}{\\super\\chftn{\\footnote\\pard\\f1{\\super\\chftn}${rtfText(lim("note"))}}}${rtfText(lim("thanks"))}\\par}`);
  const back = paragraphs(await open(await (await open(fn, "f.rtf")).write(), "f2.rtf"));
  assert.ok(back.includes(KH.school + KH.thanks), JSON.stringify(back));
  assert.ok(back.includes(KH.note));
  const raw = "}{\\par\\u1234 x\u00ff";
  const bin = new Uint8Array([...new TextEncoder().encode(`{\\rtf1\\ansi\\deff0{\\fonttbl{\\f1 Limon S1;}}\\pard\\f1 ${rtfText(lim("school"))}{\\*\\blipuid 1}{\\pict\\bin${raw.length} `), ...[...raw].map(c => c.charCodeAt(0)), ...new TextEncoder().encode(`}\\par}`)]);
  const out = await (await open(bin, "b.rtf")).write();
  const tail = [...out.slice(out.length - raw.length - 6)].map(c => String.fromCharCode(c)).join("");
  assert.ok(tail.startsWith(raw), "the binary data is copied as it was");
  const upr = new TextEncoder().encode(`{\\rtf1\\ansi\\deff0{\\fonttbl{\\f1 Limon S1;}}\\pard\\f1 {\\upr{${rtfText(lim("thanks"))}}{\\*\\ud{${[...lim("thanks")].map(c => "\\u" + (0xF000 + c.charCodeAt(0)) + "?").join("")}}}}\\par}`);
  const src = new TextDecoder("latin1").decode(await (await open(upr, "u.rtf")).write());
  // Word 2013 shows both copies of a \upr in the body, the Unicode one as question marks: the pair becomes its text, once.
  assert.equal((src.match(/\\u6047\?/g) || []).length, 1, "the pair written back once");
  assert.doesNotMatch(src, /\\upr|\\ud\b/);
  // The complex-script font is set as Word writes it: a bare \afN inside a tracked change makes Word drop the change.
  assert.match(src, /\{\\rtlch\\fcs1 \\af\d+ \\ltrch\\fcs0 \\f\d+\\uc1 /);
  assert.doesNotMatch(src, /\{\\f\d+\\af\d+/);
  // "{\rtf1 x": RTF with no font table opens, with no legacy text.
  const tiny = await open(new TextEncoder().encode("{\\rtf1 x"), "x.rtf");
  assert.deepEqual(tiny.fonts.map(f => f.layout), [null]);
});

test("ZIP64: data descriptors of 12, 16, 20, and 24 bytes, and untouched entries copied byte for byte", async () => {
  const plainZip = await Zip.make([["a.txt", "one"], ["b.txt", "two"]]);
  // Rebuild it as a ZIP64 package with a data descriptor after each entry, of each size in turn.
  const out = [], central = [];
  const zr = Zip.read(plainZip), le = (n, w) => { const b = new Uint8Array(w); let v = n; for (let i = 0; i < w; i++) { b[i] = v % 256; v = Math.floor(v / 256); } return b; };
  const cat = (...xs) => { const n = xs.reduce((a, x) => a + x.length, 0), o = new Uint8Array(n); let at = 0; for (const x of xs) { o.set(x, at); at += x.length; } return o; };
  let offset = 0;
  const kinds = [[false, false], [true, false], [false, true], [true, true]];      // [signature, 64-bit sizes]
  const files = [["a.txt", "one"], ["b.txt", "two"], ["c.txt", "three"], ["d.txt", "four"]];
  for (let k = 0; k < files.length; k++) {
    const [name, text] = files[k], data = new TextEncoder().encode(text), crc = Zip.crc32(data), [sig, wide] = kinds[k], nb = new TextEncoder().encode(name);
    const extra = wide ? cat(le(1, 2), le(16, 2), le(0, 8), le(0, 8)) : new Uint8Array(0);
    const head = cat(le(0x04034b50, 4), le(45, 2), le(8, 2), le(0, 2), le(0, 4), le(0, 4), le(wide ? 0xFFFFFFFF : 0, 4), le(wide ? 0xFFFFFFFF : 0, 4), le(nb.length, 2), le(extra.length, 2), nb, extra);
    const desc = cat(sig ? le(0x08074b50, 4) : new Uint8Array(0), le(crc, 4), le(data.length, wide ? 8 : 4), le(data.length, wide ? 8 : 4));
    const cextra = cat(le(1, 2), le(24, 2), le(data.length, 8), le(data.length, 8), le(offset, 8));
    central.push(cat(le(0x02014b50, 4), le(45, 2), le(45, 2), le(8, 2), le(0, 2), le(0, 4), le(crc, 4), le(0xFFFFFFFF, 4), le(0xFFFFFFFF, 4), le(nb.length, 2), le(cextra.length, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 4), le(0xFFFFFFFF, 4), nb, cextra));
    const entry = cat(head, data, desc); out.push(entry); offset += entry.length;
  }
  const cd = cat(...central), cdAt = offset;
  const eocd64 = cat(le(0x06064b50, 4), le(44, 8), le(45, 2), le(45, 2), le(0, 4), le(0, 4), le(files.length, 8), le(files.length, 8), le(cd.length, 8), le(cdAt, 8));
  const locator = cat(le(0x07064b50, 4), le(0, 4), le(cdAt + cd.length, 8), le(1, 4));
  const eocd = cat(le(0x06054b50, 4), le(0, 4), le(0xFFFF, 2), le(0xFFFF, 2), le(0xFFFFFFFF, 4), le(0xFFFFFFFF, 4), le(0, 2));
  const z64 = cat(...out, cd, eocd64, locator, eocd);
  const read = Zip.read(z64);
  assert.deepEqual(await Promise.all(read.entries.map(async e => new TextDecoder().decode(await e.data()))), files.map(f => f[1]));
  const again = Zip.read(await Zip.write(read, new Map([["b.txt", new TextEncoder().encode("TWO")]])));
  assert.equal(new TextDecoder().decode(await again.get("b.txt").data()), "TWO");
  for (const name of ["a.txt", "c.txt", "d.txt"]) assert.deepEqual(again.get(name).whole(), read.get(name).whole(), name);
  assert.equal(new TextDecoder().decode(await again.get("d.txt").data()), "four");
});

test("an ambiguous name never forces a conversion: English in fonts named Battambang or Kompong Cham stays", async () => {
  const bytes = await word(`<w:p>${r(LATIN, "Battambang")}</w:p><w:p>${r("Questions and answers about the new law of the kingdom.", "Kompong Cham")}</w:p>`);
  const doc = await open(bytes, "e.docx");
  assert.deepEqual(doc.fonts.map(f => f.layout), [null, null]);
});

test("ODF tracked changes: inserted and deleted text converted in place, each in its own region", async () => {
  const NS = 'xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" office:version="1.2"';
  const content = `<?xml version="1.0" encoding="UTF-8"?><office:document-content ${NS}><office:font-face-decls><style:font-face style:name="Limon S1" svg:font-family="'Limon S1'"/></office:font-face-decls><office:automatic-styles><style:style style:name="P1" style:family="paragraph"><style:text-properties style:font-name="Limon S1"/></style:style></office:automatic-styles><office:body><office:text><text:tracked-changes><text:changed-region text:id="c1"><text:deletion><office:change-info><dc:date>2026-01-01T00:00:00</dc:date></office:change-info><text:p text:style-name="P1">${lim("thanks")}</text:p></text:deletion></text:changed-region><text:changed-region text:id="c2"><text:insertion><office:change-info><dc:date>2026-01-01T00:00:00</dc:date></office:change-info></text:insertion></text:changed-region></text:tracked-changes><text:p text:style-name="P1"><text:change text:change-id="c1"/>${lim("school")}<text:change-start text:change-id="c2"/>${lim("note")}<text:change-end text:change-id="c2"/></text:p></office:text></office:body></office:document-content>`;
  const bytes = await Zip.make([["mimetype", "application/vnd.oasis.opendocument.text", true], ["META-INF/manifest.xml", `<?xml version="1.0" encoding="UTF-8"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.text"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/></manifest:manifest>`], ["content.xml", content]]);
  const xml = await xmlOf(await (await open(bytes, "t.odt")).write(), "content.xml");
  assert.match(xml, new RegExp(`<text:deletion>.*<text:span text:style-name="KcU1">${KH.thanks}</text:span></text:p></text:deletion>`));
  assert.match(xml, new RegExp(`<text:change-start text:change-id="c2"/><text:span text:style-name="KcU1">${KH.note}</text:span><text:change-end text:change-id="c2"/>`));
});

test("a short text in a font named for one layout, alone in a header, is converted; English in that font is not", async () => {
  // Word 2013 wrote this header in "LimonS1"; the one sentence was too short for the verdict and stayed legacy.
  const bytes = await word(`<w:p>${r(lim("language") + " " + lim("market") + " " + lim("river"))}</w:p><w:p>${r("kumareTAsalaeronerogral;éf¶.", "LimonS1")}</w:p><w:p>${r("The report.", "Limon S2")}</w:p>`);
  const doc = await open(bytes, "h.docx");
  assert.deepEqual(doc.fonts.map(f => [f.name, f.layout]), [["Limon S1", "limon"], ["LimonS1", "limon"], ["Limon S2", null]]);
});

test("the OpenDocument fixture lists every file in its manifest, as LibreOffice requires", async () => {
  const z = Zip.read(await odt()), manifest = new TextDecoder().decode(await z.get("META-INF/manifest.xml").data());
  for (const e of z.entries) if (!["mimetype", "META-INF/manifest.xml"].includes(e.name)) assert.ok(manifest.includes(`full-path="${e.name}"`), e.name);
});

test("A small Khmer passage comes first and ordinary or Unicode faces stay untouched", async () => {
  const names = ["PalatinoLinotype,Italic", "ABCDEF+TimesNewRomanPSMT", "AngsanaNew", "SktPaliPalatino", "EngraversMT-Bold", "PalatinoVietItalic-Italic", "ThaiitalicSiksacakr"];
  const body = names.map(n => '<p style="font-family:' + n + '">' + "PROCEEDINGS OF THE MEETING. ".repeat(120) + '</p>').join("");
  const doc = await open(Buffer.from('<html><body>' + body +
    '<p style="font-family:Khmer OS">English</p><p style="font-family:Unknown">' + KH.temple + '</p>' +
    '<p style="font-family:Another">ภาษาไทย</p><p style="font-family:Limon S1">' +
    legacy("language", "limon").replace(/&/g,"&amp;").replace(/</g,"&lt;") + '</p></body></html>'), "test.html");
  assert.deepEqual(doc.fonts.map(f=>f.category).sort(), ["legacy", "modern-khmer", ...names.map(()=>"ordinary"), "other-script", "unicode-khmer"]);
  assert.equal(doc.fonts[0].layout, "limon");
  assert.ok(doc.fonts.slice(1).every(f=>!f.layout));
  assert.ok(doc.convert().endsWith(KH.language));
});

test("a shared or substituted face keeps separate Unicode runs and converts strong legacy runs", async () => {
  for (const name of ["Limon S1", "Times New Roman"]) {
    const html = "<html><body style=\"font-family:" + name + "\"><p>" + KH.temple + "</p><p>" + lim("language").replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</p></body></html>";
    const doc = await open(Buffer.from(html), "mixed.html");
    assert.equal(doc.convert(), KH.temple + "\n" + KH.language, name);
  }
});
