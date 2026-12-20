const test = require("node:test"), assert = require("node:assert/strict");
const K = require("../js/khmercode.js"); require("../data/layouts.js"); require("../data/model.js"); require("../data/spelling.js");
// Layouts that read a text alike belong to one family, and detection is asked for the family only.
const family = id => K.layouts.get(id).family;
const TEXT = "មនុស្សទាំងអស់កើតមកមានសេរីភាព និងសមភាពក្នុងផ្នែកសេចក្ដីថ្លៃថ្នូរនិងសិទ្ធិ។ ខ្ញុំចង់ទៅផ្សារ ព្រះរាជាណាចក្រកម្ពុជា ភាសាខ្មែរ ស្រឡាញ់ គ្រូបង្រៀន សាលារៀន ប្រទេស កណ្ដាល សៀវភៅ រឿង ដើម្បី អ្នក ស្ត្រី";

test("text typed in Limon and in ABC, as found in the wild", () => {
  assert.equal(K.toUnicode("GkSrbBa©Úl ¬lIm:Un¦", "limon"), "អក្សរបញ្ចូល (លីម៉ូន)");
  assert.equal(K.toUnicode("GkßrbBa©Úl (eGb‘ÍsuI)", "abc"), "អក្សរបញ្ចូល (អេប៊ីស៊ី)");
  assert.equal(family(K.detect("GkSrbBa©Úl ¬lIm:Un¦")[0].id), "limon");
  assert.equal(family(K.detect("GkßrbBa©Úl (eGb‘ÍsuI)")[0].id), "abc");
});
test("lines of public documents typed in Limon and ABC, read after conversion", () => {
  // National Assembly of Cambodia, 2004; Ministry of Economy and Finance, 2003; Press and Quick Reaction Unit, 2006.
  const limon = "semþcRkumRBH neratþm rNb£T§i yagcUlrYmsnñisITelIkTI 3 rbs;smaKmsPaGasIu edIm,IsnþiPaB";
  assert.equal(K.toUnicode(limon, "limon"), "សម្ដេចក្រុមព្រះ នរោត្តម រណឫទ្ធិ យាងចូលរួមសន្និសីទលើកទី ៣ របស់សមាគមសភាអាស៊ី ដើម្បីសន្តិភាព");
  assert.equal(K.toUnicode("RksYgesdækic© nig hirBaØvtßú raCFanIPñMeBj/ éf¶TI 31 Ex FñÚ qñaM 2003", "limon"), "ក្រសួងសេដ្ឋកិច្ច និង ហិរញ្ញវត្ថុ រាជធានីភ្នំពេញ, ថ្ងៃទី ៣១ ខែ ធ្នូ ឆ្នាំ ២០០៣");
  assert.equal(K.toUnicode("eLIg T,ay kmμ", "limon"), "ឡើង ឡាយ កម្ម");
  const abc = "snÞrkfa.rbs´Ék«tþm.sux.Gan.«bnaykrdæmRnþI.kñúgBiFIsem<aFdak´";
  assert.equal(K.toUnicode(abc, "abc-zwsp").replaceAll("\u200B", " "), "សន្ទរកថា របស់ឯកឧត្តម សុខ អាន ឧបនាយករដ្ឋមន្ត្រី ក្នុងពិធីសម្ពោធដាក់");
  assert.equal(family(K.detect(limon)[0].id), "limon");
  // the full stops of the zero-space fonts tell their two forms from the other forms of ABC
  assert.ok(K.detect(abc)[0].id.startsWith("abc-zwsp"));
});
test("real text in the other layouts, as typed in public documents", () => {
  const cases = [
    // FK: a development strategy and a national motto (CDC, 2014-2018); ញ over a subscript typed as ព ា ា ្ហ
    ["fk", "2piY kpkyp duHr1ptKdi", "ជាតិ សាសនា ព្រះមហាក្សត្រ"],
    ["fk", "lm7wkpGkJkJTuTtYf-k1doiYoiJYtpgb4Y8åäyÇ", "យុទ្ធសាស្ត្រស្ដីពីកិច្ចសហប្រតិបត្តិការអភិវឌ្ឍន៍"],
    ["fk", "oupp´", "បញ្ហា"],
    // Truth: a debate article on the tribunal
    ["truth", "etICnsgS½ynwgTTYlnUvkardak;eTasGIVxøH", "តើជនសង្ស័យនឹងទទួលនូវការដាក់ទោសអ្វីខ្លះ"],
    ["truth", "epþImCMnMuCMrHbT]Rkidæ Edl)anRbRBwtþkñúgrbb", "ផ្ដើមជំនុំជំរះបទឧក្រិដ្ឋ ដែលបានប្រព្រឹត្តក្នុងរបប"],
    // Ekreach New: a transcript; ` is ខ្ញុំ, " and ¨ the shifter, ¾ ៍ and * ៏
    ["new", "R:b´`zabJØaGVImYyhñwg", "ប្រាប់ខ្ញុំថាបញ្ហាអ្វីមួយហ្នឹង"],
    ["new", "b¨uEnþ k*", "ប៉ុន្តែ ក៏"],
    // Khek, a Macintosh newspaper read by its bytes
    ["khek", "k§¨tk*VnLay¨BHhtÄelxayl'¨Bmtam .", "ក្សត្រក៏បានឡាយព្រះហត្ថលេខាយល់ព្រមតាម ។"],
    // Kaoh Kong: the help of Khmer Smart Writer
    ["kaohkong", "À´U²UÃÀ´ÃÀµByÀP¡YSYyP¡", "របៀបសរសេរខ្មែរតាមធម្មតា"],
    // FTC: the heading of an electricity license of 2002
    ["ftc", "GaC6aFrGK{isnIkm5-Ca", "អាជ្ញាធរអគ្គិសនីកម្ពុជា"],
    // Limon faces: Chhay (a policy paper), Sekmeas (a leaflet), the Pisnulok pages, CAK (a survey)
    ["limon", "sarKmnaKmn_kñúgkarGb;rM", "សារគមនាគមន៍ក្នុងការអប់រំ"],
    ["limon", "rebobe)aHeqñateRCIserIsRsþI", "របៀបបោះឆ្នោតជ្រើសរើសស្ត្រី"],
    ["limon", "nitiRkmBak;B½n§nwgsmtßkic©énGaCJaFrGbSra", "និតិក្រមពាក់ព័ន្ធនឹងសមត្ថកិច្ចនៃអាជ្ញាធរអប្សរា"],
    ["limon", "bNþúHbNþal nig RsavRCav", "បណ្ដុះបណ្ដាល និង ស្រាវជ្រាវ"],
  ];
  for (const [id, typed, khmer] of cases) assert.equal(K.toUnicode(typed, id), khmer, `${id}: ${typed}`);
});
test("the table errors of KhmerOS that were carried here are mended", () => {
  // Truth: ~ is the subscript ម, and Á the subscript គ, as the Truth texts write them
  assert.equal(K.toUnicode("km~ Ex~r f~I", "truth"), "កម្ម ខ្មែរ ថ្មី");
  assert.equal(K.toUnicode("sgÁm", "truth"), "សង្គម");
  // ABC-TEXT-06, 11, and 24: ¹ is ខ្ញុំ, without the converter's internal mark U+17EA
  for (const id of ["abc2", "abc3"]) assert.equal(K.toUnicode("¹", id), "ខ្ញុំ");
  for (const L of K.layouts.values()) for (const s of Object.values(L.table)) assert.ok(!s.includes("\u17EA"), L.id);
  // FK: u p is ពា, not ញ; ញ over a subscript comes from the rule
  assert.equal(K.toUnicode("uptauñyw", "fk"), K.toUnicode("upta", "fk") + K.toUnicode("uñyw", "fk"));
  assert.ok(!K.toUnicode("upta", "fk").includes("ញ"));
  // the deprecated ឣ and ឤ are written អ and អា
  for (const L of K.layouts.values()) for (const s of Object.values(L.table)) assert.ok(!/[\u17A3\u17A4]/.test(s), L.id);
});
test("signs go from the order of writing to the order of Unicode", () => {
  K.addLayout({ id: "_t", name: "test", table: { k: "ក", e: "េ", a: "ា", R: "\u17D2រ", m: "ម", x: "ខ", E: "ែ", r: "រ", ",": "\u17D2ម", I: "ី", B: "ព", H: "ះ", c: "\u17D2ច", N: "ណ", t: "\u17D2ត", l: "ល", s: "ស", u: "ុ" } });
  assert.equal(K.toUnicode("eRkam Ex,r RBH ekIk", "_t"), "ក្រោម ខ្មែរ ព្រះ កើក");
  assert.equal(K.toUnicode("Bac", "_t"), "ញ្ច");          // ញ above a subscript
  assert.equal(K.toUnicode("BaIc", "_t"), "ញ្ចី");        // with the vowel typed before the subscript
  assert.equal(K.toUnicode("eBcIa", "_t"), "ញ្ចើ");       // and the ា after the subscript and a vowel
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
    // A layout of one font, or a draft, cannot be told from the large layout its text reads like.
    if (L.draft || L.fonts.length < 2) continue;
    const top = K.detect(legacy)[0].id;
    assert.equal(family(top), L.family, `${L.id} was taken for ${top}`);
  }
});
test("Courbevoie, known only from pictures of Khmer Courier Jyf, types the tailed letters as sequences and reads them back", () => {
  const L = K.layouts.get("courbevoie");
  assert.ok(L.fonts.length > 0 && L.fonts.every(f => f.endsWith("(pictures only)")), L.fonts.join());
  // ឬ and ឮ are ប and ព with the tail on @; ឫ and ឭ take the short tail.
  const khmer = "ឬ ឮ ឫ ឭ " + TEXT;
  const legacy = K.toLegacy(khmer, "courbevoie");
  assert.ok(legacy.startsWith("b@ p@ "), legacy);
  assert.equal(K.toUnicode(legacy, "courbevoie"), khmer);
});
test("what is not legacy text is not taken for it", () => {
  for (const t of ["Hello world, this is English.", "ភាសាខ្មែរ", "3.14 + 2 = 5.14", "", "Bonjour, ça va ?", "été à côté de l’île", "iPhone and JavaScript", "https://example.org/a?b=1&c=2"]) assert.equal(K.looksLegacy(t), false, t);
  for (const t of ["GkSrbBa©Úl ¬lIm:Un¦", "´cg;eTApSar RBHraCaNacRkkm<úCa"]) assert.equal(K.looksLegacy(t), true, t);
});
test("ordinary writing with signs in it raises no offer, and a long text costs nothing", () => {
  // looksLegacy alone may say yes to code or to a formula; what a page shows is that and a spelling that holds.
  const offered = t => K.looksLegacy(t) && K.detect(t.slice(0, 1500))[0].score >= 0.12;
  for (const t of ["C’est l’été.", "« Qu’est-ce que c’est ? » demanda-t-il.", "Don’t, won’t, can’t.", "GitHub", "B2B sales", "hunter2", "user123", "win10",
    "Total: ¥1,200 (¥100 × 12)", "Cost: £5, €6, ¥7", "Größe: 5 m²", "50% off!!", "@user hi", "#tag", "C# and F#", "~/bin", "a|b|c", "def f(x): return x**2 + 3*x",
    "Price: $5.99 + 10% tax = $6.59", "¿Qué tal? ¡Hola!", "SELECT * FROM users WHERE id=5;", "aGVsbG8gd29ybGQgdGhpcyBpcyBiYXNlNjQ=", "function foo(a,b){return a+b;}"]) assert.equal(offered(t), false, t);
  for (const t of ["eLIg T,ay km\u03BC", "RBHraCaNacRkkm<úCa", "semþcRkumRBH nerat‘þm rNb¤T§i"]) assert.equal(offered(t), true, t);
  const start = Date.now();
  for (const t of ["ខ្មែរ\u200B".repeat(40000), "a".repeat(200000), ";".repeat(200000), "x@".repeat(100000)]) K.looksLegacy(t);
  assert.ok(Date.now() - start < 200);
});
test("signs that stand between words in unspaced Khmer are not held against a reading", () => {
  for (const t of ["ផ្សេងៗគ្នា", "ទៅ។ខ្ញុំ", "អក្សរបញ្ចូល(លីម៉ូន)ខ្មែរ"]) assert.equal(K.soundness(t).score, 1, t);
  assert.ok(K.soundness("ក;ខ").score < 1);
});
test("odd input never throws", () => {
  for (const t of ["", " ", "\u17D2", "េ", "😀k", "\uD800", "a".repeat(5000)]) for (const L of K.layouts.values()) { assert.equal(typeof K.toUnicode(t, L), "string"); assert.equal(typeof K.toLegacy(t, L), "string"); }
  assert.ok(Array.isArray(K.detect("")));
});

test("habits of typing: shifters typed as the vowel below, ញ over a subscript, the two subscripts drawn alike", () => {
  const cases = { esuIb: "ស៊ើប", esIub: "ស៊ើប", "júaMg": "ញ៉ាំង", "jMúa": "ញ៉ាំ", "nMbu½g": "នំប៉័ង", suI: "ស៊ី", "bB¢aI": "បញ្ជី", "bBa¢I": "បញ្ជី", "bBaI¢": "បញ្ជី",
    "keRB¢aag": "កញ្ជ្រោង", "cieB©Iam": "ចិញ្ចើម", "semþc": "សម្ដេច", "sþI": "ស្ដី", "sþab;": "ស្ដាប់", "citþ": "ចិត្ត", "mRnþI": "មន្ត្រី", "Büayam": "ព្យាយាម" };
  for (const [typed, khmer] of Object.entries(cases)) assert.equal(K.toUnicode(typed, "limon"), khmer, typed);
  // the shifter follows the subscript when the subscript takes one
  assert.equal(K.reorder("ន\u17D2សីុ"), "ន\u17D2ស៊ី");
  // an invisible space inside a cluster does not cut it
  assert.equal(K.toUnicode("រដ\u17D2ឋ\u200Bាភិបាល", "limon"), "រដ\u17D2ឋាភិបាល");
});
test("the words a dictionary knows weigh as much as the spelling model: its rating multiplies the score as it is", () => {
  // A specimen line of 2008 typed in UT fonts: VriKHmer's table has nothing on _ (៍), which leaves the words broken,
  // and the spelling model rates the broken words as more usual; Khmeroman's dictionaries know 92 % of the letters of
  // that reading and all of Limon's. Weighed at half, as before, their rating left VriKHmer first.
  const typed = "GnusSavrIy_esñh_dMbUgsßitenAkñúgebHdUgCaGmt³ Kµanéf¶bMePøc ".repeat(12).trim();
  const khmer = "អនុស្សាវរីយ៍ស្នេហ៍ដំបូងស្ថិតនៅក្នុងបេះដូងជាអមតៈ គ្មានថ្ងៃបំភ្លេច";
  assert.equal(K.toUnicode(typed, "limon-b").slice(0, khmer.length), khmer);
  const vri = K.toUnicode(typed, "vri");
  assert.ok(vri.startsWith("អនុស្សាវរីយ_ស្នេហ_"), vri.slice(0, 20));
  const rate = k => (k === vri ? 0.92 : 1), plain = K.detect(typed, () => 1), rated = K.detect(typed, rate);
  for (const d of rated) {
    const p = plain.find(x => x.id === d.id).score;
    assert.ok(Math.abs(d.score - p * rate(d.text)) < 1e-12, d.id);
  }
  const score = (list, id) => list.find(x => x.id === id).score;
  assert.ok(score(plain, "vri") > score(plain, "limon") && score(rated, "vri") < score(rated, "limon"));
});
test("layouts of their own: the Center for Khmer Studies fonts, Sekmeas of 2006, Vihear beside Kuhear", () => {
  // The CKS fonts draw consonants of a plain top stroke, for ា and the subscripts, on î Ô Ë Ï È Ì Î.
  assert.equal(K.toUnicode("îar.Ôasa", "abc-zwsp-cks"), "ការ ភាសា");
  assert.deepEqual([..."îÔËÏÈÌÎ"].map(k => K.layouts.get("abc-zwsp-cks").table[k]), [..."កភគចតឆធ"]);
  assert.ok([..."îÔËÏÈÌÎ"].every(k => !K.layouts.get("abc-zwsp").table[k]));
  // Sekmeas A, B, and C of 2006: ៗ ៛ on @ #, ប៉ៅ បៅ បា on & ( ), ៖ on ², where Limon has digits and ៗ
  assert.equal(K.toUnicode("@#&()²", "sekmeas-2006"), "ៗ៛ប៉ៅបៅបា៖");
  assert.equal(K.toUnicode("@#&()²", "limon"), "2379បៗ");
  // Kuhear keeps ្ង សា ហ ឪ on / S â ‚; Vihear, Pnomthom, and Sampeuv draw FTC's ្ថ, ហ្នឹ, and ឱ there
  for (const [k, kuhear, vihear] of [["/", "្ង", "្ថ"], ["â", "ហ", "ហ្នឹ"], ["‚", "ឪ", "ឱ"]]) {
    assert.equal(K.layouts.get("kuhear").table[k], kuhear, k);
    assert.equal(K.layouts.get("vihear").table[k], vihear, k);
  }
  assert.equal(K.layouts.get("kuhear").table.S, "សា");
});
test("the tables carry a grade for every code, and the rulings say how each dispute was settled", () => {
  const fs = require("node:fs"), path = require("node:path");
  const L = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "layouts.json"), "utf8"));
  for (const l of L) for (const k of Object.keys(l.table)) assert.ok(/^(agreed|single:|ruled)/.test(l.grades[k]), `${l.id} ${k}`);
  const rulings = fs.readFileSync(path.join(__dirname, "..", "data", "rulings.tsv"), "utf8").trim().split("\n").slice(1).map(r => r.split("\t"));
  for (const r of rulings) assert.ok(r.length === 6 && r[2] && r[5], r.join(" | "));
});
test("text a PDF of the Macintosh editions of Khek gives, as Mac Roman characters, is found as Khek and read", () => {
  // The Mac editions of Khek keep the bytes of the Windows fonts; a PDF typeset on the Macintosh gives each byte as the
  // character it is in Mac Roman, so the text holds é where the bytes, read in Windows-1252, hold Ž. khek-mac is the
  // Khek table keyed so.
  const W1252 = new TextDecoder("windows-1252"), MAC = new TextDecoder("macintosh"), back = new Map();
  for (let b = 0x80; b <= 0xFF; b++) back.set(W1252.decode(Uint8Array.of(b)), MAC.decode(Uint8Array.of(b)));
  const khek = K.toLegacy(TEXT, "khek"), mac = [...khek].map(c => back.get(c) ?? c).join("");
  assert.notEqual(mac, khek);
  assert.equal(K.toUnicode(mac, "khek-mac"), K.toUnicode(khek, "khek"));
  assert.equal(family(K.detect(mac)[0].id), "khek");
  for (const [k, s] of Object.entries(K.layouts.get("khek").table)) assert.equal(K.layouts.get("khek-mac").table[[...k].map(c => back.get(c) ?? c).join("")], s, k);
});
test("letters that a layout of consonants on the small letters reads as Khmer whatever they are are not taken for text", () => {
  // Banteaymeanchey-Normal (a PDF of 2014, read by its Mac bytes): ពេលដែល and ព្រះអង្គច័ន្ទ as typed.
  assert.equal(K.toUnicode("(k,¤<,", "banteaymeanchey"), "ពេលដែល");
  assert.equal(K.toUnicode("Nk¿$tEqçpI", "banteaymeanchey"), "ព្រះអង្គច័ន្ទ");
  // Base64 reads there as a dozen consonants and more without a vowel sign: no prose, so no layout is offered.
  const top = K.detect("aGVsbG8gd29ybGQgdGhpcyBpcyBiYXNlNjQ=")[0];
  assert.ok(top.score < 0.12, `${top.id} ${top.score}`);
  const legacy = K.toLegacy(TEXT, "banteaymeanchey");
  assert.equal(family(K.detect(legacy)[0].id), "banteaymeanchey");
  // Text with no vowel sign at all is still ranked: the consonants of the alphabet, typed in Limon, are found as Limon.
  const letters = K.toLegacy("ក ខ គ ឃ ង ច ឆ ជ ឈ ញ ដ ឋ ឌ ឍ ណ ត ថ ទ ធ ន ប ផ ព ភ ម យ រ ល វ ស ហ ឡ អ", "limon"), found = K.detect(letters)[0];
  assert.ok(found.score > 0 && family(found.id) === "limon", `${found.id} ${found.score}`);
});
test("an underscore left between Khmer letters is a key the layout has nothing for, and counts against the reading", () => {
  assert.ok(K.soundness("ក_ខ").score < 1);
  // The specimen line typed in UT fonts: VriKHmer, which gained two fonts on 2026-12-20, leaves _ (៍) inside the words;
  // Limon reads them whole, and comes first with the dictionaries' rating.
  const typed = "GnusSavrIy_esñh_dMbUgsßitenAkñúgebHdUgCaGmt³ Kµanéf¶bMePøc", vri = K.toUnicode(typed, "vri");
  const rated = K.detect(typed, k => (k === vri ? 0.92 : 1)), score = id => rated.find(x => x.id === id).score;
  assert.ok(score("limon") > score("vri"), `${score("limon")} ${score("vri")}`);
});
test("headings with dot leaders are taken for legacy text, and a table of contents in English is not", () => {
  // Limon types the dots of a table of contents as > (its full stop), spaced.
  assert.equal(K.looksLegacy("bBa¢IGkSrkat; " + "> ".repeat(60) + "9 sMrg;GtßbT " + "> ".repeat(60) + "11"), true);
  assert.equal(K.looksLegacy("Contents\nChapter 1 Introduction " + ". ".repeat(40) + "5\nChapter 2 Methods " + ".".repeat(40) + "12"), false);
  assert.equal(K.looksLegacy("Table des matières\nIntroduction " + ". ".repeat(30) + "3"), false);
  for (const t of ["| col | col |\n|-----|-----|\n| a | b |", "Title\n=====\n\nSome text *** here", "<<<<<<< HEAD\nfoo\n=======\nbar\n>>>>>>> branch"]) assert.equal(K.looksLegacy(t), false, t);
});
test("Limon text that types b¤ for ឬ and )a for បា is read so by the Sekmeas fonts of 2006, and found as Limon", () => {
  // The six fonts draw J, £, and ¤ as Limon R1 does, the tails b takes to make ឫ and ឬ; they draw បា on ), which
  // Limon text types before a, and the two ា are one.
  const line = "eyIg)aneTApSar b¤ eTAsala edIm,IrkSa)anmitþPkþirbs;eyIg";
  assert.equal(K.toUnicode(line, "sekmeas-2006"), K.toUnicode(line, "limon"));
  assert.equal(K.toUnicode(line, "limon"), "យើងបានទៅផ្សារ ឬ ទៅសាលា ដើម្បីរក្សាបានមិត្តភក្ដិរបស់យើង");
  assert.equal(K.detect(line, k => (k === K.toUnicode(line, "limon") ? 1 : 0.9))[0].id, "limon");
});
test("Limon text with ឬ ឫ ឮ ៗ and ្ស is found as Limon and read back as it was, by the Sekmeas fonts of 2005 too", () => {
  // The Sekmeas fonts of 2005 draw ៗ on ² and ្ស on S as Limon does; their layout differs on the shifted digit keys.
  // Limon text types ឬ as b¤, ឫ as bJ, and ឮ as B¤. The judge stands for a dictionary that knows the words.
  const khmer = "ថ្ងៃនេះ យើងទៅផ្សារ ឬ ទៅសាលារៀន ជាមួយមិត្តភក្ដិ។ នៅតាមផ្លូវ យើងឮសំឡេងក្មេងៗ លេងសើចយ៉ាងសប្បាយ ហើយឃើញដើមឫស្សីខ្ពស់ៗ នៅមាត់ទន្លេ។ លោកគ្រូបានប្រាប់ថា ការសិក្សាជាកិច្ចការសំខាន់ សម្រាប់កុមារទាំងអស់ ទោះបីជាអ្នកមាន ឬ អ្នកក្រក៏ដោយ។";
  const typed = K.toLegacy(khmer, "limon").replace(/–/g, "b¤").replace(/˜/g, "B¤");
  assert.ok(typed.includes("b¤") && typed.includes("bJ") && typed.includes("B¤") && typed.includes("²") && typed.includes("pS"), typed);
  const known = new Set(khmer.split(/[\s។]+/)), judge = k => { const w = k.split(/[\s។]+/).filter(Boolean); return w.filter(x => known.has(x)).length / w.length; };
  const top = K.detect(typed, judge)[0];
  assert.equal(family(top.id), "limon", top.id);
  assert.equal(K.toUnicode(typed, top.id), khmer, top.id);
  for (const id of ["limon", "sekmeas08"]) assert.equal(K.toUnicode(typed, id), khmer, id);
});
test("a variant is the table of the layout it extends but for the codes ruled for it, those its witnesses dispute, and those that layout leaves open", () => {
  const fs = require("node:fs"), path = require("node:path");
  const L = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "layouts.json"), "utf8")).map(l => [l.id, l]));
  const ruled = new Set(fs.readFileSync(path.join(__dirname, "..", "data", "rulings.tsv"), "utf8").trim().split("\n").slice(1).map(r => r.split("\t")).map(r => r[0] + " " + r[1]));
  const hex = k => [...k].map(c => c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")).join(" ");
  const variants = Object.values(L).filter(l => l.extends);
  assert.ok(variants.length >= 8);
  for (const v of variants) for (const k of new Set([...Object.keys(v.table), ...Object.keys(L[v.extends].table)])) {
    if (ruled.has(v.id + " " + hex(k))) continue;
    const mine = v.table[k], theirs = L[v.extends].table[k];
    if (mine !== undefined && theirs !== undefined) assert.equal(mine, theirs, `${v.id} ${k}`);
    // a code of that layout the variant leaves out is disputed by the variant's own witnesses, and listed as open
    else if (mine === undefined) assert.ok(k in v.open, `${v.id} ${k}`);
  }
  // ABC's own fonts converted from the Macintosh draw ខ្ញុំ on `, where the Macintosh fonts of other makers draw រ្តិ៍.
  assert.equal(K.layouts.get("abc-mac-abc").table["`"], "ខ្ញុំ");
  assert.equal(K.layouts.get("abc-mac").table["`"], "រ្តិ៍");
});
test("Khmer1: FK1's drawings on keys of their own", () => {
  assert.equal(K.toUnicode("kak pSar", "khmer1"), "កាក ផ្សារ");
  assert.equal(K.toUnicode(K.toLegacy("ខ្មែរ", "khmer1"), "khmer1"), "ខ្មែរ");
});
