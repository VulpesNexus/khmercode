// The readings of one font (data/font-keys.tsv): shipped by font name, never in the table of the layout.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const K = require("../js/khmercode.js"); require("../data/layouts.js"); require("../data/spelling.js"); require("../data/names.js");
const rows = f => fs.readFileSync(path.join(__dirname, "../data", f), "utf8").trimEnd().split("\n").slice(1).map(l => l.split("\t"));
const chars = code => String.fromCodePoint(...code.split(" ").map(h => parseInt(h, 16)));
// As fontKey in js/khmercode.js.
const STYLE = /(bolditalic|boldoblique|italic|oblique|bold|regular|normal|roman|book|plain)$/;
const fontKey = n => { let k = n.trim().replace(/[\s\-_.,]+/g, "").toLowerCase(); while (STYLE.test(k) && k.replace(STYLE, "")) k = k.replace(STYLE, ""); return k; };
const read = (id, font, text) => K.toUnicode(text, id, null, font);

test("each row names held builds of its layout, and only rows marked name are shipped", () => {
  const held = new Map(rows("fonts.tsv").map(r => [r[1], r])), named = new Set(), builds = [];
  for (const [id, font, hashes, code, sign, use, by] of rows("font-keys.tsv")) {
    const L = K.layouts.get(id), k = chars(code);
    assert.ok(L && sign && by && ["name", "build"].includes(use), [id, font, code].join(" "));
    for (const h of hashes.split(" ")) assert.equal(held.get(h)?.[2], id, `${id} ${font} ${h}`);
    if (use === "build") { builds.push([id, font, k, sign]); continue; }
    for (const h of hashes.split(" ")) {
      assert.equal(L.fontKeys[fontKey(held.get(h)[0])]?.[k], sign === "none" ? k : sign, `${id} ${held.get(h)[0]} ${code}`);
      named.add(id + "\0" + k);
    }
  }
  assert.ok(named.size > 100 && builds.length);
  for (const [id, font, k, sign] of builds) if (!named.has(id + "\0" + k)) assert.notEqual(read(id, font, k), sign, `${id} ${font} is shipped`);
});

test("the UT and Mrt cuts read their upper halves font by font", () => {
  assert.equal(read("limon-b", "UT Normal A", "k\u201Ak\u0192 \u00B1\u00B8"), "ក[ក] 78");
  assert.equal(read("limon-b", "ABCDEF+UTBigFant", "k\u201A k\u0081 k\u0153"), "ក់ ក័ កះ");
  assert.equal(read("limon-b", "Mrt Normal A", "k\u201A k\u0081 k\u00B8"), "ក៏ ក់ កូ");
  assert.equal(K.toUnicode("\u00B8", "limon-b"), "\u00B8");
  assert.equal(K.toUnicode("e( e* \u00D9J", "limon-b"), "បៅ ប៉ៅ ញ");
  for (const f of ["UT Normal A", "UT Normal D"]) assert.equal(read("limon-b", f, "e( e*"), "ប៉ៅ បៅ", f);
  assert.equal(read("limon-b", "UT Round A", "k\u00BA"), "ក\u00BA");
  assert.equal(K.layoutOfFont("LimonRoundStand"), "limon-b-sample");
  assert.equal(K.toUnicode("(* e\" \u00D8", "limon-b-sample"), "98 បៅ ្ញ");
});

test("fonts that differ from their layout keep their own signs when named", () => {
  assert.equal(read("kaohkong-quotes", "Kom Pong Toum", "\u2026\u2020\u0152\u017D\u00DD"), "(១)(២)(៦)(៦)(៩)");
  assert.equal(K.toUnicode("\u0152\u017D", "kaohkong-quotes"), "☎🕛");
  assert.equal(read("new-baktouk", "Baktoukwin", "\u00EA \u00AF"), "និង នឹង");
  assert.equal(K.toUnicode("f z", "new-baktouk"), "ថ ឋ");
  assert.equal(K.toUnicode("f z", "new"), "ឋ ថ");
  assert.equal(read("abc-mac", "Prek", "\u00B1"), "និង");
  assert.equal(read("truth", "Wat-PhnomT2", "!%"), "!%");
  assert.equal(K.toUnicode("!%", "truth"), "15");
  for (const f of ["Wat Phnom T1", "Wat Phnom T2", "Wat Phnom T4"]) assert.equal(K.layoutOfFont(f), "truth");
  assert.equal(K.layoutOfFont("Udaya_Kh"), "apsara");
});

test("keys settled by running text or by every held drawing are read and not written", () => {
  assert.equal(K.toUnicode("sg\u00E0at; p\u00F8\u00E9p\u00E0a", "limon"), K.toUnicode("sg\u00E1at; p\u00F8\u00E9p\u00E1a", "limon"));
  assert.equal(read("limon", "ABCDEF+LimonS1", "sg\u00E0at; \u00C8kraC\u00FCPaB \u00C8ksar"), "សង្កាត់ ឯករាជ្យភាព ឯកសារ");
  // The charts of other Limon fonts show ÷ on È, so it stays unread without the name.
  for (const f of [null, "ApsaraLight", "Limon S2"]) assert.equal(read("limon", f, "10 \u00C8 2"), "១០ \u00C8 ២", f);
  for (const id of ["abc", "abc-zwsp", "abc-zwsp-1996"]) {
    assert.equal(K.toUnicode("Ba\u00FF", id), "ញ្ញ", id);
    assert.equal(K.toUnicode(K.toLegacy("បញ្ញា", id), id), "បញ្ញា", id);
    assert.ok(!K.toLegacy("បញ្ញា", id).includes("\u00FF"), id);
  }
  assert.equal(K.toUnicode("8 ~ \u00F2", "ftc333"), "្ន ្ឆ ្ទ");
  for (const [id, k] of [["limon", "\u00E0"], ["abc", "\u00FF"], ["khek", "\u00CA"]]) assert.ok(K.layouts.get(id).readOnly.includes(k), id);
});

test("a sequence that holds a key the font draws otherwise is read from its parts", () => {
  assert.equal(K.toUnicode("sb\u00C2ay", "new"), "សឫាយ");
  assert.equal(read("new", "Kraches New", "sb\u00C2ay"), "សប្បាយ");
  assert.equal(read("new-baktouk", "Peterawin", "T\u00BD"), "ទរំ");
  assert.equal(read("new-baktouk", "Baktoukwin", "T\u00BD"), "ឡ");
});

test("a key that only a few fonts draw is never written", () => {
  assert.equal(K.toLegacy("_", "cfc"), "_");
  assert.equal(K.toLegacy("១/២", "abc-mac-abc").includes("\\"), false);
  assert.equal(K.toLegacy("សប្បាយ", "kampot"), "sb\u00DFay");
  for (const [id, k] of [["new", "–"], ["upp", "Ê"], ["upp", "æ"], ["ftc", "Ä"], ["ftc", "Å"], ["abc-zwsp-1996", "º"]]) assert.ok(K.layouts.get(id).readOnly.includes(k), id + k);
});

test("the Angkorian fonts give each sign one reading, and Angkor5 its own on one key", () => {
  // The dated plate of Maspero shows the subscript of va as a closed ring, on V and Ø. The crescent on © is that of ca.
  assert.equal(K.toUnicode("kc kv k© kV kØ", "angkorian"), "កច កវ ក្ច ក្វ ក្វ");
  assert.equal(K.toUnicode("ki kI kM 1 2", "angkorian"), "កិ កិ កំ ១ ២");
  assert.deepEqual([read("angkorian", "Angkor1 9th-10th Centuries", "»"), read("angkorian", "Angkor5 15th-19th Centuries", "»")], ["ឧ", "ឱ"]);
  assert.deepEqual([read("limon", "Lemon S2D", "kô"), read("kampot", "Moolkhom", "kè"), read("abc-mac", "Bassac Regular", "%"), read("abc-mac", "Sinsisamouth", "%")], ["ក្ឫ", "ក្ឧ", "៖", "៖"]);
});
