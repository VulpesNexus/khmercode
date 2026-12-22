const test = require("node:test"), assert = require("node:assert/strict"), vm = require("node:vm");
const { detector } = require("../tools/pack.js");
const K = require("../js/khmercode.js");
for (const file of ["layouts", "model", "spelling", "names", "words"]) require("../data/" + file + ".js");

test("the sister site receives only a yes/no detector", () => {
  const sandbox = {};
  vm.runInNewContext(detector, sandbox);
  assert.deepEqual(Object.keys(sandbox), ["looksLikeLegacyKhmer"]);
  assert.ok(Buffer.byteLength(detector) < 12288);
  assert.doesNotMatch(detector, /toUnicode|addLayout|setModel|setNames|setSpelling|document\.|fetch\(/);
  const limon = "GkSrbBa©Úl ¬lIm:Un¦ ´cg;eTApSar";
  for (const suggest of [K.suggestsLegacy, sandbox.looksLikeLegacyKhmer]) {
    for (const s of [limon, K.toLegacy("ខ្ញុំចង់ទៅផ្សារ ព្រះរាជាណាចក្រកម្ពុជា ភាសាខ្មែរ គ្រូបង្រៀន សាលារៀន ប្រទេស", "srai"), "ភាសាខ្មែរ\n" + limon, "English heading\n" + limon + "\nខ្មែរ",
      "a normal preface ".repeat(500) + "\n" + limon, "¢º¨ºÎƒì¥ ¨Å£¨ðº„£š÷ ¢º¨ºÎƒì¥",
      "gp2gj¿p4YBph kdrpoabym8iJlm7wkpdkJ yY9 tpg9pgosf-ts7kfdrmH"])
      assert.equal(suggest(s), true, s.slice(-55));
    for (const s of [Array.from({ length: 20 }, (_, i) => String.fromCharCode(0xf020 + i)).join(""), "", "GkSrbBa©Úl", "ភាសាខ្មែរជាភាសាផ្លូវការ", "Hello world\nកម្ពុជា", "C’est déjà l’été.",
      "https://example.org/index?a=b#Qwi5tZ", "City A <" + ["a", "example.org"].join("@") + ">", "Ð£Ñ‚Ð¾Ñ€Ð°º, 2000, ÐžÐºÑ‚Ð¾Ð±Ð°€",
      "getElementById parseInt toUpperCase JavaScript iPhone eBay PayPal", "const a = (x) => x && x.foo;"])
      assert.equal(suggest(s), false, s);
  }
});

test("the full reader locates a short legacy passage among Unicode and Latin lines", () => {
  const prefix = "ភាសាខ្មែរ\nEnglish introduction\n";
  const v = K.verdict(prefix + "GkSrbBa©Úl ¬lIm:Un¦ ´cg;eTApSar" + "\nភាសាខ្មែរ");
  assert.equal(v.from, prefix.length);
  assert.equal(v.layout, "limon");
});

test("a shared font name alone cannot resolve a layout", () => {
  for (const name of ["APSARA", "ABCDEF+Apsara-Bold", "ApsaraRegular"]) {
    assert.equal(K.layoutOfFont(name), null);
    assert.ok(K.fontInfo(name).layouts.includes("limon"));
    assert.ok(K.fontInfo(name).layouts.includes("apsara"));
  }
  assert.equal(K.layoutOfFont("ApsaraLight"), "limon");
  assert.equal(K.layoutOfFont("APSARA_2"), "apsara");
});
