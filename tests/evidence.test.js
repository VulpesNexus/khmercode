const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const K = require("../js/khmercode.js");
require("../data/layouts.js");
require("../data/spelling.js");

test("ABC alternate glyphs are local to the text cuts and input only", () => {
  const signs = { "Ì": "ិ", "î": "ិ", "Õ": "ី", "Ò": "្ប" };
  for (const [id, keys] of [["abc", "ÌÕÒ"], ["abc-zwsp", "ÌÕÒî"], ["abc-zwsp-1996", "ÌÒî"]]) {
    const layout = K.layouts.get(id);
    for (const key of keys) {
      const khmer = "ក" + signs[key];
      assert.equal(K.toUnicode("k" + key, id), khmer, id + " " + key);
      assert.ok(layout.readOnly.includes(key));
      const typed = K.toLegacy(khmer, id);
      assert.ok(!typed.includes(key));
      assert.equal(K.toUnicode(typed, id), khmer);
      if (id !== "abc-zwsp-1996") assert.equal(K.layouts.get(id + "-head08").table[key], undefined);
    }
  }
  assert.equal(K.layouts.get("limon-b").table["Ê"], undefined);
});

function records(file) {
  const lines = fs.readFileSync(path.join(__dirname, "../data/pdf", file + ".tsv"), "utf8")
    .trimEnd().split(/\r?\n/).filter(s => !s.startsWith("#"));
  const columns = lines.shift().split("\t");
  return lines.map(line => {
    const fields = line.split("\t");
    assert.equal(fields.length, columns.length, line);
    return Object.fromEntries(columns.map((key, i) => [key, fields[i]]));
  });
}

test("MEPS observations and conjectures are disjoint and keyed by both halves", () => {
  const observed = records("watchtower"), guesses = records("watchtower-unseen");
  const ids = new Set();
  for (const row of [...observed, ...guesses]) {
    const id = row.half + "/" + row.code;
    assert.ok(!ids.has(id), id);
    ids.add(id);
    assert.equal(parseInt(row.hex, 16), +row.code);
  }
  const added = observed.filter(row => row.method.startsWith("Second sample"));
  assert.equal(added.length, 18);
  assert.equal(added.reduce((n, row) => n + Number(row.glyphs_in_text), 0), 7371);
  for (const row of added) {
    assert.equal(row.codepoints.split(" ").map(v => String.fromCodePoint(parseInt(v.slice(2), 16))).join(""), row.signs);
    assert.ok(+row.glyphs_in_text > 0 && row.pdfs && row.faces);
  }
  assert.equal(observed.find(row => row.half === "02" && row.code === "44").signs, "ស៊ា");
  assert.equal(observed.find(row => row.half === "01" && row.code === "44").signs, "្ដ");
});

test("AksarJhar observations stay scoped to the PDF glyph IDs", () => {
  const rows = records("aksarjhar");
  assert.equal(new Set(rows.map(r => r.gid)).size, rows.length);
  assert.equal(rows.filter(r => +r.outline_variants === 1).length, 137);
  assert.equal(rows.reduce((n, r) => n + Number(r.placements), 0), 139725);
  for (const r of rows) {
    if (["unseen", "missing"].includes(r.confidence)) assert.equal(r.sign, "");
    if (r.cmap_codepoints === "FFFD") assert.equal(r.confidence, "gid-only");
  }
  assert.ok(!K.layouts.has("aksarjhar"));
});
