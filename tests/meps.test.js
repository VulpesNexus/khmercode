const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const K = require("../js/khmercode.js"), { decode } = require("../js/meps.js");
const one = (byte, name) => ({ half: 1, byte, name });
const two = (byte, name) => ({ half: 2, byte, name });
const gap = { space: true };
const line = (...tokens) => decode(K, tokens.map(t => typeof t === "number" ? one(t) : t));
const check = (text, ...tokens) => assert.deepEqual(line(...tokens), { text, unknown: 0 });
const rows = name => fs.readFileSync(path.join(__dirname, "../data/pdf/", name + ".tsv"), "utf8")
  .split(/\r?\n/).filter(s => s && !s.startsWith("#")).slice(1).map(s => s.split("\t"));

test("the offline decoder also runs as a browser script without a document or data loaders", () => {
  const context = vm.createContext({});
  for (const file of ["khmercode", "meps"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "../js/", file + ".js"), "utf8"), context);
  }
  const result = context.KhmercodeMeps.decode(context.Khmercode, [one(2, "DLE")]);
  assert.equal(result.text, "ត");
  assert.equal(result.unknown, 0);
  check("");
});

test("glyph names resolve renumbered bytes, Mac Roman, and both halves of one line", () => {
  check("តណាឈា", one(2, "DLE"), two(2, "/DLE"), two(253, "hungarumlaut"));
  check("ឡឡឡ ហាហាហាហា", one(17, "space"), one(2, "x0000"), one(3, "927"), gap,
    two(32, "1182"), two(12, "927"), two(33, "space"), two(5, "x0000"));
  check("1902°៕", two(4, "B"), two(3, "J"), two(2, "K"), two(1, "C"), one(7, "braceleft"), one(2, "z"));
  check("៦:៩-១៣", 58, 66, 61, 79, 53, 55);
});

test("every observed position has its recorded spelling and attaches to the correct base", () => {
  const table = rows("watchtower"), seen = new Set();
  assert.equal(table.length, 238);
  for (const [half, code, , signs, , position] of table) {
    const token = { half: +half, byte: +code };
    seen.add(half + ":" + code);
    if (position === "base") check(signs.split("|")[0], token);
    else if (position === "post") check("ក" + signs + "ណ", 1, token, 15);
    else check("កណ" + signs, 1, token, 15);
  }
  assert.equal(seen.size, table.length);
  const unseen = rows("watchtower-unseen");
  assert.equal(unseen.length, 72);
  for (const [half, code] of unseen) {
    assert.ok(!seen.has(half + ":" + code));
    assert.deepEqual(line({ half: +half, byte: +code }), { text: "\uFFFD", unknown: 1 });
  }
});

test("a word can cross font switches, including both parts of a split vowel", () => {
  check("សៀវភៅនេះ", 106, 30, 105, 29, 106, two(25), 113, 106, 20, 111);
  check("ភៅ", 106, two(25), 113, 113);
  check("កោកើកឿកៀ", 106, two(2), 106, 98, 1, 106, 1, two(49), 106, 1, two(50));
  check("ដើម្បី", 106, 98, 11, 25, 98, 83);
  check("ក្បា", 1, 83, 96);
  check("ក្ម្រា", two(48), 87, two(2));
  check("កិ៍", 240, 1);
  check("ស៊ា", two(44));
});

test("shared drawings depend on the subscript and consonant", () => {
  check("ពាក្យ", two(47), 1, 88);
  check("ពោះ", 106, two(47), 111);
  check("បញ្ចូល", 21, 191, two(47), 28);
  check("វិញ្ញាណ", 97, 29, 43, two(42), 15);
  check("ពា", two(6, "CAN"));
  check("ចិត្ត", 97, 6, two(58), 16);
  check("ណ្ដណ្ត", 44, 15, two(58), 15);
  check("ក្តុក្តូក្តួ", 171, 1, 195, 1, 219, 1);
  check("ក្តុក្តូក្តួ", two(59), 1, two(60), 1, two(61), 1);
  check("ក្គូក្ពូ", 189, 1, 204, 1);
});

test("a lower vowel beside another vowel serves as the shifter", () => {
  check("ស៊ី អ៊ី ញ៉ាំ", 101, 98, 30, gap, 98, 101, 33, gap, 101, two(11), two(51));
  check("ម៉ឺន", 100, 101, 25, 20);
  check("សុ", 101, 30);
  check("កំះ", 110, 1, 111);
});

test("an explicit unrecognized name cannot steal the reading of the same byte", () => {
  const invalid = [one(2, ".notdef"), two(24, "other"), one(1, "constructor"), one(1, "__proto__"),
    two(5, "1"), one(1, "dotlessi"), two(20, "guilsinglleft"), one(-1), two(512), one("1"), null, {}, { half: 3, byte: 1 }];
  for (const token of invalid) assert.deepEqual(line(1, token, 2), { text: "ក\uFFFDខ", unknown: 1 });
  assert.deepEqual(line(106, 14, 1, two(15), 98, gap, 30), { text: "េ\uFFFDក\uFFFDី ស", unknown: 2 });
  check("កី ខេ", 1, 98, gap, 2, 106);
  check("កំ។", 1, 110, 65);
  check("ក", 1);
});
