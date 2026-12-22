const test = require("node:test"), assert = require("node:assert/strict");
const K = require("../js/khmercode.js");
const Doc = require("../js/doc.js"), D = require("../js/documents.js");
const { KH, legacy } = require("./fixtures.js");
const read = bytes => Doc.read(bytes, "sample.doc", D.DocError);
const join = doc => doc.pieces.map(p => p.text).join("");
const { put, short, font, fixture } = require("./doc-fixture.js");

test("Word reads both table selectors, mini streams, compressed C1 codes, Unicode and direct font changes", () => {
  for (const mini of [false, true]) {
    const { b } = fixture([
      { text: "A\x81\x8e\x96", props: font(1) }, { text: "ខ្មែរ", wide: true }, { text: "BCD", props: font(2) }
    ], { mini, zero: mini });
    const d = read(b);
    assert.deepEqual(d.pieces.map(p => [p.font, p.text]), [
      ["Limon S1", "A\x81\x8e–"], ["Times New Roman", "ខ្មែរ"], ["Khek Battambang", "BCD"]
    ]);
    assert.ok(d.warnings.length);
  }
});

test("Word resolves paragraph and character styles before direct formatting, including explicit symbols", () => {
  const { b } = fixture([
    { text: "A" }, { text: "B", props: [0x30, 0x4A, 2, 0] },
    { text: "C", props: [0x30, 0x4A, 2, 0, ...font(0)] },
    { text: "(", props: [0x55, 8, 1, 9, 0x6A, 2, 0, 0x41, 0xF0] },
    { text: "\uF081", wide: true }
  ], { paraStyle: 1 });
  assert.deepEqual(read(b).pieces.map(p => [p.font, p.text]), [
    ["Limon S1", "A"], ["Khek Battambang", "B"], ["Times New Roman", "C"], ["Khek Battambang", "\uF041"], ["Limon S1", "\uF081"]
  ]);
});

test("Word follows logical piece order after a fast save while looking up fonts at physical offsets", () => {
  const { b, table } = fixture([{ text: "CD", props: font(2) }, { text: "AB", props: font(1) }]);
  const first = 640 + 5 + 12 + 2, second = first + 8;
  const offset = table.readUInt32LE(first);
  put(table, first, table.readUInt32LE(second)); put(table, second, offset);
  assert.deepEqual(read(b).pieces.map(p => [p.font, p.text]), [["Limon S1", "AB"], ["Khek Battambang", "CD"]]);
});

test("Word returns only visible field results and excludes hidden text, revisions and non-main stories", () => {
  const { b, data } = fixture([
    { text: "A\x13HYPERLINK ignored\x14B\x15" },
    { text: "hidden", props: [0x3C, 8, 1] }, { text: "deleted", props: [0, 8, 1] },
    { text: "C\tD\rE\x07F\x01" }, { text: "note" }
  ]);
  put(data, 76, data.readUInt32LE(76) - 4); put(data, 80, 4);
  const d = read(b);
  assert.equal(join(d), "ABC\tDEF");
  assert.equal(d.pieces.at(-1).para, 2);
  assert.equal(d.pieces.find(p => p.text === "B").soft, false);
  assert.ok(d.warnings.some(x => x.includes("Notes")));
});

test("Word imports through the document API and exports converted text without touching the input", async () => {
  const { b } = fixture([{ text: legacy("school", "limon"), wide: true, props: font(1) }, { text: "\rHello world.\r" }]);
  const original = b.slice().toString("hex");
  const doc = await D.open(K, b, "example.doc");
  assert.equal(doc.format, "doc"); assert.equal(doc.importOnly, true);
  assert.equal(doc.outputName, "example-unicode.txt");
  assert.equal(doc.fonts.find(f => f.name === "Limon S1").layout, "limon");
  assert.equal(new TextDecoder().decode(await doc.write()), KH.school + "\nHello world.");
  assert.equal(b.toString("hex"), original);
});

test("Word refuses protected, older, empty and non-Word streams", () => {
  const error = (b, kind) => assert.throws(() => read(b), e => e instanceof D.DocError && e.kind === kind);
  error(fixture([{ text: "protected" }], { flags: 256 }).b, "password");
  const older = fixture([{ text: "older" }]); short(older.data, 2, 0x65); error(older.b, "unsupported");
  const other = fixture([{ text: "sheet" }]); other.dir.write("Workbook\0", 128, "utf16le"); error(other.b, "unsupported");
  error(fixture([{ text: "\x01\x08\r" }]).b, "nottext");
});

test("Word rejects allocation loops and out-of-range text, formatting and table records", () => {
  for (const damage of [
    o => put(o.fat, 8, 2), o => put(o.dir, 128 + 72, 1), o => put(o.data, 154 + 33 * 8, 0xFFF0),
    o => put(o.table, 640 + 5 + 8 + 2, 0xFFFFFF), o => put(o.table, 640 + 5 + 8 + 2, 0), o => put(o.table, 520, 4096),
    o => { o.data[3072 + 8] = 255; o.data[3072 + 510] = 1; }
  ]) {
    const o = fixture([{ text: "test" }]); damage(o);
    assert.throws(() => read(o.b), e => e instanceof D.DocError && e.kind === "corrupt", String(damage));
  }
});
