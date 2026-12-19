const test = require("node:test"), assert = require("node:assert/strict");
const K = require("../js/khmercode.js"); require("../data/layouts.js"); require("../data/model.js"); require("../data/spelling.js");
const SAME = [["limon", "limon-b", "truth"], ["abc", "abc2", "abc3", "abc-zwsp"], ["new", "baidok"]];
const family = id => SAME.find(g => g.includes(id)) || [id];
const TEXT = "មនុស្សទាំងអស់កើតមកមានសេរីភាព និងសមភាពក្នុងផ្នែកសេចក្ដីថ្លៃថ្នូរនិងសិទ្ធិ។ ខ្ញុំចង់ទៅផ្សារ ព្រះរាជាណាចក្រកម្ពុជា ភាសាខ្មែរ ស្រឡាញ់ គ្រូបង្រៀន សាលារៀន ប្រទេស កណ្ដាល សៀវភៅ រឿង ដើម្បី អ្នក ស្ត្រី";

test("text typed in Limon and in ABC, as found in the wild", () => {
  assert.equal(K.toUnicode("GkSrbBa©Úl ¬lIm:Un¦", "limon"), "អក្សរបញ្ចូល (លីម៉ូន)");
  assert.equal(K.toUnicode("GkßrbBa©Úl (eGb‘ÍsuI)", "abc"), "អក្សរបញ្ចូល (អេប៊ីស៊ី)");
  assert.equal(K.detect("GkSrbBa©Úl ¬lIm:Un¦")[0].id, "limon");
  assert.ok(family("abc").includes(K.detect("GkßrbBa©Úl (eGb‘ÍsuI)")[0].id));
});
test("lines of public documents typed in Limon and ABC, read after conversion", () => {
  // National Assembly of Cambodia, 2004; Ministry of Economy and Finance, 2003; Press and Quick Reaction Unit, 2006.
  const limon = "semþcRkumRBH neratþm rNb£T§i yagcUlrYmsnñisITelIkTI 3 rbs;smaKmsPaGasIu edIm,IsnþiPaB";
  assert.equal(K.toUnicode(limon, "limon"), "សម្ដេចក្រុមព្រះ នរោត្តម រណឫទ្ធិ យាងចូលរួមសន្និសីទលើកទី ៣ របស់សមាគមសភាអាស៊ី ដើម្បីសន្តិភាព");
  assert.equal(K.toUnicode("RksYgesdækic© nig hirBaØvtßú raCFanIPñMeBj/ éf¶TI 31 Ex FñÚ qñaM 2003", "limon"), "ក្រសួងសេដ្ឋកិច្ច និង ហិរញ្ញវត្ថុ រាជធានីភ្នំពេញ, ថ្ងៃទី ៣១ ខែ ធ្នូ ឆ្នាំ ២០០៣");
  assert.equal(K.toUnicode("eLIg T,ay kmμ", "limon"), "ឡើង ឡាយ កម្ម");
  const abc = "snÞrkfa.rbs´Ék«tþm.sux.Gan.«bnaykrdæmRnþI.kñúgBiFIsem<aFdak´";
  assert.equal(K.toUnicode(abc, "abc-zwsp").replaceAll("\u200B", " "), "សន្ទរកថា របស់ឯកឧត្តម សុខ អាន ឧបនាយករដ្ឋមន្ត្រី ក្នុងពិធីសម្ពោធដាក់");
  assert.equal(K.detect(limon)[0].id, "limon");
  assert.equal(K.detect(abc)[0].id, "abc-zwsp");
});
test("signs go from the order of writing to the order of Unicode", () => {
  K.addLayout({ id: "_t", name: "test", table: { k: "ក", e: "េ", a: "ា", R: "\u17D2រ", m: "ម", x: "ខ", E: "ែ", r: "រ", ",": "\u17D2ម", I: "ី", B: "ព", H: "ះ", c: "\u17D2ច", N: "ណ", t: "\u17D2ត", l: "ល", s: "ស", u: "ុ" } });
  assert.equal(K.toUnicode("eRkam Ex,r RBH ekIk", "_t"), "ក្រោម ខ្មែរ ព្រះ កើក");
  assert.equal(K.toUnicode("Bac", "_t"), "ញ្ច");          // ញ above a subscript
  assert.equal(K.toUnicode("kNtal", "_t"), "កណ្ដាល");      // the subscript under ណ
  assert.equal(K.toUnicode("suI", "_t"), "ស៊ី");           // ុ typed for a shifter
  assert.equal(K.toUnicode("e", "_t"), "េ");               // a vowel with no consonant stays
  assert.equal(K.toLegacy("ក្រោម ខ្មែរ", "_t"), "eRkam Ex,r");
  K.layouts.delete("_t");
});
test("every layout gives back the Khmer it was given, and is found again among its family", () => {
  for (const L of K.layouts.values()) {
    const legacy = K.toLegacy(TEXT, L);
    assert.equal(K.toUnicode(legacy, L), TEXT, L.id);
    if (L.draft) continue;
    const top = K.detect(legacy)[0].id;
    assert.ok(family(L.id).includes(top), `${L.id} was taken for ${top}`);
  }
});
test("what is not legacy text is not taken for it", () => {
  for (const t of ["Hello world, this is English.", "ភាសាខ្មែរ", "3.14 + 2 = 5.14", "", "Bonjour, ça va ?", "été à côté de l’île", "iPhone and JavaScript", "https://example.org/a?b=1&c=2"]) assert.equal(K.looksLegacy(t), false, t);
  for (const t of ["GkSrbBa©Úl ¬lIm:Un¦", "´cg;eTApSar RBHraCaNacRkkm<úCa"]) assert.equal(K.looksLegacy(t), true, t);
});
test("odd input never throws", () => {
  for (const t of ["", " ", "\u17D2", "េ", "😀k", "\uD800", "a".repeat(5000)]) for (const L of K.layouts.values()) { assert.equal(typeof K.toUnicode(t, L), "string"); assert.equal(typeof K.toLegacy(t, L), "string"); }
  assert.ok(Array.isArray(K.detect("")));
});

test("habits of typing: shifters typed as the vowel below, ញ over a subscript, the two subscripts drawn alike", () => {
  const cases = { esuIb: "ស៊ើប", esIub: "ស៊ើប", "júaMg": "ញ៉ាំង", "jMúa": "ញ៉ាំ", "nMbu½g": "នំប៉័ង", suI: "ស៊ី", "bB¢aI": "បញ្ជី", "bBa¢I": "បញ្ជី",
    "keRB¢aag": "កញ្ជ្រោង", "semþc": "សម្ដេច", "sþI": "ស្ដី", "sþab;": "ស្ដាប់", "citþ": "ចិត្ត", "mRnþI": "មន្ត្រី", "Büayam": "ព្យាយាម" };
  for (const [typed, khmer] of Object.entries(cases)) assert.equal(K.toUnicode(typed, "limon"), khmer, typed);
  // the shifter follows the subscript when the subscript takes one
  assert.equal(K.reorder("ន\u17D2សីុ"), "ន\u17D2ស៊ី");
  // an invisible space inside a cluster does not cut it
  assert.equal(K.toUnicode("រដ\u17D2ឋ\u200Bាភិបាល", "limon"), "រដ\u17D2ឋាភិបាល");
});
