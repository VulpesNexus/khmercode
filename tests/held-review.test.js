const test = require("node:test"), assert = require("node:assert/strict");
const K = require("../js/khmercode.js"), D = require("../js/documents.js");
for (const f of ["layouts", "model", "spelling", "names", "words"]) require("../data/" + f + ".js");

test("the SampleStand chart and the two Vihear drawings stay with their cuts", () => {
  assert.equal(K.toUnicode('e" e¨ k,', "limon-b-sample"), "បៅ ប៉ៅ ក្ប");
  assert.notEqual(K.toUnicode('e" e¨ k,', "limon-b"), "បៅ ប៉ៅ ក្ប");
  assert.equal(K.toUnicode("Ð Ñ â", "vihear"), "រំ រ៉ ហ្នឹ");
  assert.equal(K.toUnicode("Ð Ñ â", "vihear-pnomthom"), "រ៉ រំ ហ្នឹ");
});

test("drawings settle Jayavarman clusters and disallow two spurious Rasmei readings", () => {
  assert.equal(K.toUnicode("ekA eV k£ kå kÂ kÍ", "jayavarman"), "កៅ បៅ កិ៍ កិ៍ ក្យ ក្ស");
  assert.equal(K.toUnicode("Ð ×", "rasmei"), "Ð ×");
});

test("an extra reading for ABC leaves its usual output key and the CKS form alone", () => {
  for (const id of ["abc", "abc-zwsp", "abc-zwsp-1996"]) {
    assert.equal(K.toUnicode("Ô", id), "្ញ");
    assert.equal(K.toUnicode("Ø", id), "្ញ");
    assert.equal(K.toLegacy("ខ្ញុំ", id), "xJuM");
  }
  assert.equal(K.toUnicode("Ô", "abc-zwsp-cks"), "ភ");
});

test("a document's face can resolve a key without affecting a paste or a sibling", () => {
  const read = (id, name, text) => K.toUnicode(text, id, null, name);
  assert.equal(read("limon", "ThoeunA1", "]btßmë GBëan GasaL‰ Â"), "ឧបត្ថម្ភ អព្ភាន អាសាឡ្ហ ឩ");
  assert.equal(read("limon", "Limon S1", "ë ‰ Â"), "ë ‰ Â");
  assert.equal(read("apsara", "ABCDEF+APSARA", "/ +"), ", +");
  assert.equal(read("apsara", "APSARA_2", "/ +"), ", ៎");
  assert.equal(read("apsara", "APSARA_1", "/ +"), "/ ៎");
  assert.equal(read("limon", "APSARA", "/ +"), K.toUnicode("/ +", "limon"));
  assert.equal(read("thom-toch-thoukmeas", "AngkorKhmer", "ÿ ‚"), "្ប ្ញ");
  assert.equal(K.toUnicode("ÿ ‚", "thom-toch-thoukmeas"), "្ឃ ៊");
  assert.equal(K.toUnicode("/ +", "apsara"), "/ ៎");
});

test("the 1997 Word specimen supplies a candidate only, and FANCY-11 has two builds", () => {
  assert.equal(K.layoutOfFont("ABC-FANCY-11"), null);
  assert.deepEqual(K.fontInfo("ABC-FANCY-11").layouts, ["abc", "abc2"]);
  const name = "ABC-TEXT-18A", id = "abc-zwsp-1996";
  assert.equal(K.layoutOfFont(name), null);
  assert.deepEqual(K.fontInfo(name).layouts, [id]);
  assert.equal(D.decide(K, name, "A sample of ordinary English prose.").layout, null);
  const text = "មនុស្សទាំងអស់កើតមកមានសេរីភាព និងសមភាពក្នុងផ្នែកសេចក្ដីថ្លៃថ្នូរនិងសិទ្ធិ។ ខ្ញុំចង់ទៅផ្សារ ព្រះរាជាណាចក្រកម្ពុជា ភាសាខ្មែរ ស្រឡាញ់ គ្រូបង្រៀន សាលារៀន ប្រទេស កណ្ដាល សៀវភៅ រឿង ដើម្បី អ្នក ស្ត្រី";
  assert.equal(D.decide(K, name, K.toLegacy(text, id)).layout, id);
});

test("SraiKhmer reads literal keys, tails, and composite signs as a draft", () => {
  const id = "srai", read = t => K.toUnicode(t, id);
  assert.equal(K.layoutOfFont("SraiKhmer Normal"), id);
  assert.equal(K.layouts.get(id).draft, true);
  assert.equal(read("ABC ¡ ° ¢˛Ãï ì"), "ABC អ ក ខ្ញុំ ឲ");
  assert.equal(read("µ˛ μ˛ ∑˛ ∑\uF000 â˛ âË ∑⁄Ë “ö°"), "ឫ ឫ ឭ ឰ ញ ញ្ញ ញ្ញ កែ");
  assert.equal(read("°\uF002 °\uF000"), "ក្ក ក្ធ");
  assert.equal(read("\u0000 \u0002"), "\u0000 \u0002");
  const s = "ខ្ញុំចង់ទៅផ្សារ ព្រះរាជាណាចក្រកម្ពុជា ភាសាខ្មែរ គ្រូបង្រៀន សាលារៀន ប្រទេស";
  const keys = K.toLegacy(s, id);
  assert.equal(read(keys), s);
  assert.equal(K.verdict(keys).layout, id);
});
