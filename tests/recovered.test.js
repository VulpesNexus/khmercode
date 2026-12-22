const test = require("node:test"), assert = require("node:assert/strict");
const K = require("../js/khmercode.js"), D = require("../js/documents.js");
for (const file of ["layouts", "model", "spelling", "names", "words"]) require("../data/" + file + ".js");

test("Anlongvill Khek keeps Latin letters and reads an upper-half title", () => {
  const id = "anlongvill-khek", text = "¢º¨ºÎƒì¥", khmer = "ភាសាខ្មែរ";
  assert.equal(K.layoutOfFont("Anlongvill Khek 1 Fixed"), id);
  assert.equal(K.layoutOfFont("Anlongvill Khek"), null);
  assert.equal(K.layoutOfFont("Anlongvill"), "anlongvill");
  assert.equal(K.toUnicode("ABC " + text, id), "ABC " + khmer);
  assert.equal(K.toLegacy(khmer, id), text);
  assert.equal(K.looksLegacy(text), true);
  assert.equal(K.detect(text, K.knownShare)[0].id, id);
  assert.equal(K.toUnicode(khmer, id), khmer);
  for (const s of ["ÀÉÎÔÙÇÎÂÜ", "«öffentliche Straße»", "€ 99,00 × 12", "©®§±×÷¶°", "Â©Â®Â§Â±Â°", "אבגדהוזחט", khmer])
    assert.equal(K.looksLegacy(s), false, s);
});

test("New Vanthear uses the Windows upper half and the joined forms", () => {
  const id = "vanthear";
  assert.equal(K.layoutOfFont("ABCDEF+NewVanthear,Bold"), id);
  assert.equal(K.toUnicode("Jk' bJ¶I bJa$", id), "ពាក់ បញ្ជី បញ្ហា");
  assert.equal(K.toUnicode("B} BÏ b} T¿ e&k", id), "ឭ ឰ ឫ ឡ កែ");
  assert.equal(K.toUnicode("¤ Å “ ‰ v", id), "ឳ ឳ ឪ ឯ វ");
});

test("UniType symbol and text codes agree without folding other private use characters", () => {
  for (const face of ["UT Khmer Angkor", "UT Khmer Angkor Bold", "UT Khmer Aksardai", "UT Khmer Aksardai Bold"])
    assert.equal(K.layoutOfFont(face), "unitype");
  assert.equal(K.draw("\uF09D\uF0B7", "unitype"), "៍្ជ");
  assert.equal(K.draw("\u009D·", "unitype"), "៍្ជ");
  assert.equal(K.draw("\uF09D\uF0B7", "limon"), "\uF09D\uF0B7");
  const s = "ភាសាខ្មែរ";
  const symbols = [...K.toLegacy(s, "unitype")].map(c => String.fromCharCode(c.charCodeAt(0) + 0xF000)).join("");
  assert.equal(K.toUnicode(symbols, "unitype"), s);
  assert.equal(K.looksLegacy(symbols), true);
  assert.equal(K.detect(symbols, K.knownShare)[0].id, "unitype");
  assert.equal(K.layoutOfFont("X-limon"), null);
});

test("alternate keys follow the exact font run and never leak to its neighbours", () => {
  const runs = [
    ["ABCDEF+UTNormalA", "ž Ÿ", "2 5"], ["UT Round A", "ž Ÿ", "ំ ំ"],
    ["ThoeunA1", "Ã È à ô õ", "ុ ្យ ៌ ំ ូ"], ["Limon S2", "Ã È à ô õ", "Ã È ្ក ô õ"]
  ];
  const pieces = runs.map(([font, text]) => ({ font, text, para: 0, soft: true }));
  D.convertPieces(K, pieces, K.layoutOfFont);
  assert.deepEqual(pieces.map(p => p.out), runs.map(r => r[2]));
  assert.equal(K.toUnicode("ž Ÿ", "limon-b"), "ំ ំ");
  assert.equal(K.toUnicode("sgàat;", "limon", null, "ThoeunB1"), "សង្កាត់");
  assert.equal(K.toUnicode("ឯកសារ", "limon", null, "ThoeunA1"), "ឯកសារ");
});

test("Moolkhom alternate forms stay in named runs and preserve Kampot punctuation", () => {
  const text = "_÷ î¬ay ∂a \uF8FF";
  assert.equal(K.toUnicode(text, "kampot", null, "ABCDEF+Moolkhom"), "ឥតិ ក្លាយ ភា ឥ");
  for (const face of [null, "Kampot", "Kampot gras", "Moolkhom-a"])
    assert.equal(K.toUnicode("÷", "kampot", null, face), "។");
  assert.equal(K.toLegacy("។", "kampot"), ";");
  assert.equal(K.layoutOfFont("Moolkhom-a"), null);
});

test("PDF name evidence is scoped to the identified faces", () => {
  assert.equal(K.layoutOfFont("AAAAAA+16Khmer"), "khek-mac");
  for (const name of ["KhmerKasskeoPro", "KhmerPisethPro"]) assert.equal(K.layoutOfFont(name), "khek");
  assert.equal(K.layoutOfFont("KhmerKaliyanPro"), null);
});

test("confirmed punctuation stays literal and alternate inputs keep their preferred writing key", () => {
  assert.equal(K.draw(",-:\\|", "kscii"), ",-:\\|");
  assert.equal(K.draw(",\\|–—", "jayavarman"), ",\\|–—");
  assert.equal(K.draw("50%", "abc2").slice(-1), "%");
  assert.equal(K.draw("e€", "ftc"), "ែ");
  assert.equal(K.draw("\u0090i", "cjt"), "តៅ");
  assert.equal(K.draw("œ", "abc-zwsp-1996"), "្ឆ");
  assert.equal(K.layouts.get("abc-zwsp-1996").back.get("្ឆ"), "ä");
  assert.equal(K.draw("¢", "thom-toch-thoukmeas"), "្ត");
  assert.equal(K.draw("¢", "thom-toch"), "ិ៍");
});

test("alternate character maps preserve the exact input and the established writing keys", () => {
  for (const [id, text, expected] of [
    ["kscii", "\uE005 \uE006 \uE007 \uE008 A\uE009 \uE00A", "គា គា ភា យា ក្យា ៚"],
    ["limon-b", "k\uF139 k\uF141 k\uF113 k\uF110", "កៈ កំ ក៎ កុ"],
    ["limon-b", "B\uF012 b\uF012 k\uF123 k\uF131 \u0167", "ឭ ឫ ក្ខ ក្ទ ៛"],
    ["abc", "«\uF002", "ឨ"],
    ["limon", "]\u013E ]\uF13B", "ឨ ឨ"],
    ["vri", "\uF10EJ \uF10E£ \uF10E¤", "ឫ ឫ ឬ"],
    ["limon-b", "\uF111\uF114\uF138", "\uF111\uF114\uF138"],
    ["khek", "k\u2219 k\u0115 k\u2212", "កឹ ក្ច ក−"],
    ["jayavarman", "k\u03A3 \u2215\uF001\uF002\u2219", "កឹ 1569"],
    ["abc-mac", "k\u0302 k\u0303", "ក្ណ កំ"],
    ["abc-mac-abc", "k\u0302 k\u0303", "កី ក្ណ"],
    ["cks", "B\u031C B\u0324 b\u031C J\u031C J\u031D Ba\u031D e\u0300k", "ឭ ឰ ឫ ញ ញ្ញ ញ្ញ កែ"]
  ]) assert.equal(K.toUnicode(text, id), expected, id);
  const keys = require("node:fs").readFileSync(require("node:path").join(__dirname, "../data/read-only.tsv"), "utf8");
  for (const row of keys.trimEnd().split(/\r?\n/).slice(1)) {
    const [id, code, reason] = row.split("\t"), l = K.layouts.get(id);
    const k = String.fromCodePoint(...code.split(" ").map(h => parseInt(h, 16)));
    assert.ok(reason && l.table[k] && l.readOnly.includes(k), row);
    assert.notEqual(l.back.get(l.table[k]), k, row);
  }
  const s = "កិ កី កឹ កឺ កុ កូ កួ កំ ក្គ ក្ដ ក្វ ក្ហ";
  assert.equal(K.toUnicode(K.toLegacy(s, "cks"), "cks"), s);
});
