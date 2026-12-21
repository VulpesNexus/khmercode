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
  const styles = new TextDecoder().decode(await Zip.read(saved).get("word/styles.xml").data());
  assert.match(styles, /w:styleId="Khmer">.*<w:rFonts w:ascii="Khmer OS Battambang" w:hAnsi="Khmer OS Battambang" w:cs="Khmer OS Battambang"\/><w:b\/><w:bCs\/><w:sz w:val="32"\/><w:szCs w:val="32"\/>/);
  // The split word went into the first run; the second, bold, is empty.
  assert.match(xml, /<w:t>[^<]+<\/w:t><\/w:r><w:r><w:rPr><w:b\/><w:bCs\/><w:sz w:val="28"\/><w:szCs w:val="28"\/><\/w:rPr><w:t><\/w:t>/);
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
  assert.match(content, /<style:font-face style:name="Limon S1" svg:font-family="'Khmer OS Battambang'"\/>/);
  assert.match(content, /<style:font-face style:name="Times New Roman" svg:font-family="'Times New Roman'"\/>/);
  assert.match(content, /style:font-name="Khek Battambang" fo:font-size="14pt" style:font-name-complex="Khek Battambang" style:font-size-complex="14pt"/);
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
  for (const want of [KH.language, LATIN, KH.market + KH.note, KH.temple, KH.school]) assert.ok(text.some(t => t.includes(want)), want);
  // Unicode already in the document stays as it was.
  assert.ok(text.some(t => t.includes("កា")));
  const src = new TextDecoder("latin1").decode(saved);
  assert.match(src, /\{\\f1\\fnil\\fcharset0 Khmer OS Battambang;\}/);
  assert.match(src, /\{\\f0\\froman\\fcharset0 Times New Roman;\}/);
  assert.ok(src.includes(rtfText(LATIN)));
  assert.ok(again.fonts.every(f => !f.layout));
});

test("plain text, and what is not read", async () => {
  const doc = await open(new TextEncoder().encode(legacy("river", "fk")), "notes.txt");
  assert.equal(doc.format, "text");
  assert.equal(doc.outputName, "notes-unicode.txt");
  assert.equal(new TextDecoder("utf-8", { ignoreBOM: true }).decode(await doc.write()), "\uFEFF" + KH.river);
  for (const [bytes, name, kind] of [[Uint8Array.from([0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]), "old.doc", "unsupported"], [new TextEncoder().encode("%PDF-1.4"), "a.pdf", "unsupported"],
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
