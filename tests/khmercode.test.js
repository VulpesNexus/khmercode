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
  assert.equal(K.reorder("រដ\u17D2ឋ\u200Bាភិបាល"), "រដ\u17D2ឋាភិបាល");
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
  // Ordinary ABC Zero Space has raised vowels on î and Ì, and a second subscript NYO on Ô.
  assert.deepEqual([..."îÔËÏÈÌÎ"].map(k => K.layouts.get("abc-zwsp").table[k]),
    ["ិ", "្ញ", undefined, "្ធ", "ៃ", "ិ", "្ឌ"]);
  // Sekmeas A, B, and C of 2006: ៗ ៛ on @ #, ប៉ៅ បៅ បា on & ( ), ៖ on ², where Limon has digits and ៗ
  assert.equal(K.toUnicode("@#&()²", "sekmeas-2006"), "ៗ៛ប៉ៅបៅបា៖");
  assert.equal(K.toUnicode("@#&()²", "limon"), "2379បៗ");
  // Vihear Regular's â is an exact contour match to ហ, ្ន, and ឹ on separate keys.
  for (const [k, kuhear, vihear] of [["/", "្ង", "្ថ"], ["â", "ហ", "ហ្នឹ"], ["‚", "ឪ", "ឱ"]]) {
    assert.equal(K.layouts.get("kuhear").table[k], kuhear, k);
    assert.equal(K.layouts.get("vihear").table[k], vihear, k);
  }
  assert.equal(K.layouts.get("vihear-pnomthom").table["â"], "ហ្នឹ");
  assert.equal(JSON.parse(require("node:fs").readFileSync(require("node:path").join(__dirname, "..", "data", "layouts.json"), "utf8")).find(l => l.id === "vihear").grades["â"], "ruled");
  assert.equal(K.layouts.get("kuhear").table.S, "សា");
});
test("the tables carry a grade for every code, and the rulings say how each dispute was settled", () => {
  const fs = require("node:fs"), path = require("node:path");
  const L = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "layouts.json"), "utf8"));
  for (const l of L) for (const k of Object.keys(l.table)) assert.ok(/^(agreed|single:|ruled)/.test(l.grades[k]), `${l.id} ${k}`);
  const rulings = fs.readFileSync(path.join(__dirname, "..", "data", "rulings.tsv"), "utf8").trim().split("\n").slice(1).map(r => r.split("\t"));
  for (const r of rulings) assert.ok(r.length === 6 && r[2] && r[5], r.join(" | "));
});
test("restored bytes keep the readings of the font and its variants separate", () => {
  assert.equal(K.toUnicode("\u0081³ù\u00AD", "abc-mac"), "ឪ.៕+");
  assert.equal(K.toUnicode("\u0081³ù\u00AD", "abc-mac-abc"), "\u0081៕.≠");
  for (const id of ["kaohkong", "kaohkong-quotes"]) assert.equal(K.toUnicode("\u009D", id), "\u009D");
  assert.equal(K.toUnicode("\u009DiŽiži", "cjt"), "វៅកៅសៅ");
  assert.equal(K.toUnicode("€", "ftc"), "័");
  assert.equal(K.toLegacy("័", "ftc"), ">");
  assert.equal(K.toUnicode("\u0081", "khek"), "ឳ");
  assert.equal(K.toUnicode("Å", "khek-mac"), "ឳ");
  assert.equal(K.toLegacy("ឳ", "khek"), "þ");
  assert.equal(K.toLegacy("ឳ", "khek-mac"), "˛");
});
test("the CKS readings supported by embedded faces keep the counted uses of each sign", () => {
  const fs = require("node:fs"), path = require("node:path");
  const rows = fs.readFileSync(path.join(__dirname, "../data/witnesses/realtext.tsv"), "utf8").trim().split("\n").map(r => r.split("\t"));
  const expected = { "À": [";", 124], "ý": ["៑", 32], "‡": ["៌", 15], "Œ": ["្ឫ", 11], "Ò": ["ឝ", 3],
    "Ù": ["្ឝ", 2], "ÿ": ["្ឞ", 1], "ô": ["្ស", 1], "ù": ["ឩ", 1], "œ": ["ឳ", 1] };
  for (const [k, [sign, count]] of Object.entries(expected)) {
    const code = k.charCodeAt(0).toString(16).padStart(4, "0").toUpperCase();
    const matches = rows.filter(r => r[0] === "pdf-subsets-cks" && r[1] === code);
    assert.deepEqual(matches.map(r => [r[2], Number(r[3])]), [[sign, count]], code);
    assert.equal(K.layouts.get("abc-zwsp-cks").table[k], sign, code);
  }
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
test("legacy text with signs on the digit keys or on accented letters is taken for it (2026-12-21)", () => {
  // FK types signs on the digit keys inside words (រាជរដ្ឋាភិបាល, ការងារបច្ចេកទេស): a 436,790-character report was missed.
  assert.equal(K.looksLegacy("gp2gj¿p4YBph kdrpoabym8iJlm7wkpdkJ yY9 tpg9pgosf-ts7kfdrmH"), true);
  // The CFC Kh- fonts draw Khmer on accented capitals, among small letters: a web page of cfcambodge.org.
  assert.equal(K.looksLegacy("Ú¢ÝÚ§­zzÔ­Áh¬Ço nTÇÞ 1953 a§ÞÛs¢a£Úz¯h©WÑoÇ"), true);
  // A table of figures does not thin out the signs between its words (a Limon S6 table of 2008).
  assert.equal(K.looksLegacy("¬PaKryénpss elIkElgEtmankarbBa¢ak;epSgeTot¦ sUcnakr 2005 2006 2007 2008 2009 2010 cMNucedA 2005 2006 2010 ¬cMNucedA¦"), true);
});
test("English, French, Vietnamese, formulas, hashes, base64, and abbreviations are not taken for legacy text, nor offered by detect", () => {
  const en = "The Constitution of the Kingdom of Cambodia was adopted by the Constitutional Assembly in Phnom Penh on 21 September 1993. Every Khmer citizen shall be equal before the law, enjoying the same rights, freedom and fulfilling the same obligations regardless of race, colour, sex, language, religious belief, political tendency, birth origin, social status, wealth or other status.";
  const fr = "La Constitution du Royaume du Cambodge, adoptée le 21 septembre 1993, a été révisée à plusieurs reprises. « Qu’est-ce que la démocratie ? » demanda-t-il. L’État garantit l’égalité des citoyens ; l’article 31 reconnaît les droits de l’homme. Œuvre, cœur, Noël, Haïti, maïs.";
  const vi = "Tiếng Việt là ngôn ngữ chính thức của Việt Nam. Hà Nội là thủ đô, còn Thành phố Hồ Chí Minh là thành phố lớn nhất. Đường Lê Lợi, Quận 1. Ưu tiên: Ữ, Ỷ, Ợ, Ừ, Ặ.";
  const chem = "H2O, CO2, C6H12O6, H2SO4, CH3COOH, Fe2O3, KMnO4, C2H5OH, Al2O3; RTX3080Ti, i7-12700K, iPhone15Pro, IPv6, COVID19, W3C, B2B, P2P, USB3C.";
  const hashes = "d41d8cd98f00b204e9800998ecf8427e e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 da39a3ee5e6b4b0d3255bfef95601890afd80709";
  const b64 = "qDHQhKsZAFNwTX2ZC+nKolHISy2gdZWQf0/b+4R5Vz0QM40JXeGJEljSAS0JeShTGCvZXZTSPXm1\ngqKJDwLAizqt/1EkkkmPP1ncyNFZlGAmdG2rs2cOdutn1wXupbLFnhT560RrTl0fAi72zMwYaL4L";
  const abbr = "M&E M&E R&D AT&T P&L: monitoring and evaluation; research and development.";
  for (const t of [en, fr, vi, chem, hashes, b64, abbr]) assert.equal(K.looksLegacy(t), false, t.slice(0, 40));
  // English converted with the layouts of CiC, UPP, or Courbevoie gives Khmer words that a dictionary half knows; detect
  // gives none of them a score that a page would offer, even with a judge that rates every reading 0.97.
  for (const t of [en, fr]) for (const judge of [undefined, () => 0.97]) {
    const d = K.detect(t, judge);
    assert.ok(d[0].score < 0.12, `${d[0].id} ${d[0].score}`);
    for (const id of ["cic", "upp", "courbevoie"]) assert.ok(d.find(x => x.id === id).score < 0.12, id);
  }
});
test("a subscript ក typed after ័ and a final consonant is dropped, but not where Khmer writes it (2026-12-21)", () => {
  assert.equal(K.toUnicode("RbB&n;§ kgT&B; sSab&n;", "abc-zwsp").replaceAll("\u200B", " "), "ប្រព័ន្ធ កងទ័ព ស្ថាប័ន");
  for (const w of ["បល្ល័ង្ក", "ស័ង្កសី", "ល័ក្ក", "ច័ក្កច័ន"]) assert.equal(K.toUnicode(K.toLegacy(w, "limon"), "limon"), w);
});
test("toUnicode says how many words end in ៈ, which the key of ៈ was typed for, colons too", () => {
  const report = {};
  // សាធារណៈ, and ប្រភព with the colon glued to it, both typed with ³ in Limon; after a space, ³ is the colon, written
  // with the no-break space before it, as the KhmerOS table has it
  assert.equal(K.toUnicode("saFarN³ RbPB³ dUcxageRkam ³", "limon", report), "សាធារណៈ ប្រភពៈ ដូចខាងក្រោម\u00A0៖");
  assert.equal(report.wordFinalVisarga, 2);
  assert.equal(K.toUnicode("saFarN", "limon", report), "សាធារណ");
  assert.equal(report.wordFinalVisarga, 0);
});
test("codes the real texts of the NCDD library, the eLibrary of Cambodia, and web pages settle (2026-12-21)", () => {
  // J draws ញ without its tail, the ពា that ញ over a subscript is typed with: ចំពោះ and ព្រោះ in Thom and Toch, ការពារ in FTC
  assert.equal(K.toUnicode("cMeJHerOgenH", "thom-toch"), "ចំពោះរឿងនេះ");
  assert.equal(K.toUnicode("naykd%ankarJr", "ftc"), "នាយកដ្ឋានការពារ");
  for (const id of ["ftc333", "kuhear", "vihear", "kampot", "cks", "abc-mac", "thom-toch-thoukmeas"]) assert.equal(K.layouts.get(id).table.J, "ពា", id);
  // - is a hyphen in the APSARA and ABC texts (ក- ខ-, ឃុំ-សង្កាត់), not an underscore
  for (const id of ["apsara", "abc", "abc2", "abc-zwsp", "abc-zwsp-1996", "abc-mac"]) assert.equal(K.toUnicode("-", id), "-", id);
  // SEAsite types ញ as ព, ា, and the tail on j: ឃើញ, វិញ
  assert.equal(K.toUnicode("eXIBaj viBaj", "khmer1"), "ឃើញ វិញ");
  // AKSARCHREANG, a variant of Limon: បា on ), ឬ on ¤, ឮ on Ã
  assert.equal(K.toUnicode(")n ¤ sþab;Ã", "limon-aksarchreang"), "បាន ឬ ស្ដាប់ឮ");
  assert.equal(K.toUnicode(")n", "limon"), "បន");
  // GoCambodia's , is a comma on the line; its ់ is on '
  assert.equal(K.toUnicode("a,", "gocambodia"), K.toUnicode("a", "gocambodia") + ",");
});
test("a font's name gives its layout, and a name that stands for several gives none (data/names.js)", () => {
  require("../data/names.js");
  assert.equal(K.layoutOfFont("Limon S1"), "limon");
  // as a PDF names a subset, with a style, or written otherwise
  for (const n of ["ABCDEF+LimonS1", "LimonS1,Italic", "limon_s1", "Limon S1-Bold"]) assert.equal(K.layoutOfFont(n), "limon", n);
  assert.equal(K.layoutOfFont("FK1 Medium"), "fk");
  assert.equal(K.layoutOfFont("FK1-MediumA"), "fk");
  // Kaoh Kong draws " and ' as Latin quotation marks, a variant of the Khmer Smart Writer layout since 2026-12-21
  assert.equal(K.layoutOfFont("Kaoh Kong"), "kaohkong-quotes");
  assert.equal(K.layoutOfFont("Prey Veng"), "kaohkong");
  assert.equal(K.layoutOfFont("Baiduk3A"), "baidok");
  assert.equal(K.layoutOfFont("AKSARCHREANG"), "limon-aksarchreang");
  assert.equal(K.layoutOfFont("SEAsiteKhmer1"), "khmer1");
  assert.equal(K.layoutOfFont("itCITY Basic"), "sekmeas-2006");
  assert.equal(K.layoutOfFont("Times New Roman"), null);
  // the family name inside a held font, which a Word or RTF file writes, where the font itself is called otherwise
  for (const [n, id] of [["KNLetter", "letter"], ["UPPMOUL", "upp"], ["Sovan1", "ftc"], ["MORNMA01", "mornmon"], ["Angkor 3", "angkorian"]]) assert.equal(K.layoutOfFont(n), id, n);
  // ambiguous: the name was given to Unicode fonts too, or to fonts of several layouts
  for (const n of ["Kh-KohRongSL", "Khmer Kep", "Bidokk1", "ABC-TEXT-01"]) {
    assert.equal(K.layoutOfFont(n), null, n);
    assert.ok(K.fontInfo(n).ambiguous, n);
  }
  assert.ok(K.fontInfo("Kh-KohRongSL").layouts.includes("cfc"));
});
test("hashes, addresses, identifiers, entities, units, misread UTF-8, Catalan, and Vietnamese are not offered as legacy text (2026-12-21)", () => {
  const N = {
    "x_gitshort": "Fixed in a3f9c2e, reverted by 7b1d4e0; see commits 9c8b7a6 and e2f1d0c on branch fix/khmer-io.",
    "x_hexlist": "SHA-1 prefixes: a1b2c3d e4f5a6b 0c1d2e3 4f5a6b7 8c9d0e1 2f3a4b5",
    "x_mac": "MAC 00:1a:2b:3c:4d:5e, IPv6 fe80::1ff:fe23:4567:890a, serial K2a9-B7c3-D1e5",
    "x_tsvIds": "KH-PP-001\tKH-SR-002\tKH-BB-003\nA1b2C3\tD4e5F6\tG7h8I9\nX9y8Z7\tW6v5U4",
    "x_htmlEnt": "&lt;p&gt;Hello&amp;nbsp;world&lt;/p&gt; &quot;quoted&quot; &#8220;curly&#8221; &copy; 2005 &reg; &trade; &eacute;t&eacute;",
    "x_cp1252Mojibake": "Ã©tÃ© Ã  Paris, cafÃ© crÃ¨me, Ã¢ge, rÃ©sumÃ©, naÃ¯ve, Ã‰cole, Ã€ bientÃ´t, â€œquotedâ€, â€™s, â€“ dash",
    "b64short": "SGVsbG8gV29ybGQh dGVzdA== YWJjZGVmZ2hpams= U29tZVRleHQ5OQ== aGVsbG8rd29ybGQvMTIz",
    "b39": "aB3dE5fG7hI9jK1lM3nO5pQ7rS9tU1vW3xY5zA7",
    "hex": "0x1F4A 0xDEADBEEF ff00ff #a3c2e1 #FFF 7f454c46 0a1b2c3d4e5f 3f2a1b0c",
    "x_sciUnits": "Dose: 5 µg/kg, 10 µl, 3 µm; temperature 37 °C ± 0.5 °C; 2×10³ cells/µl; ½ tablet, ¼ dose; pH 7.4; 25 m², 3 m³; R² = 0.98; α=0.05",
    "x_catalan": "La col·laboració entre els il·lustres intel·lectuals va ser paral·lela a la il·lusió col·lectiva. Pel·lícula, cel·la, mil·lèsim, al·lèrgia, novel·la.",
    "x_viLong": "Ủy ban nhân dân tỉnh Đắk Lắk đã ban hành quyết định số 1234/QĐ-UBND về việc phê duyệt kế hoạch phát triển kinh tế – xã hội giai đoạn 2021–2025. Những người dân ở đây rất thân thiện, họ thường xuyên giúp đỡ nhau trong cuộc sống hằng ngày.",
    "x_cyrLatinMojibake": "Ïðèâåò, êàê äåëà? Ýòî òåñò êîäèðîâêè Windows-1251, ïðî÷èòàííîé êàê Windows-1252. Ìîñêâà, Ðîññèÿ.",
    "id": "Bahasa Indonesia adalah bahasa resmi Republik Indonesia. Pada tahun 1945, Indonesia memproklamasikan kemerdekaannya. Jl. Jend. Sudirman Kav. 52-53, Jakarta 12190. Telp. (021) 515-1234.",
    "x_tcvn3": "Céng hoµ x· héi chñ nghÜa ViÖt Nam §éc lËp - Tù do - H¹nh phóc. QuyÕt ®Þnh cña Uû ban nh©n d©n tØnh vÒ viÖc phª duyÖt kÕ ho¹ch ph¸t triÓn kinh tÕ x· héi n¨m 2005. Ngêi d©n ë ®©y rÊt th©n thiÖn.",
    "passwords": "P@ssw0rd! Tr0ub4dor&3 correct-horse-battery-staple aB3$xY9#qZ1! H3ll0W0rld* s3cr3t_K3y% Qw3rty!@#",
    "x_latexMath": "$\\alpha^2+\\beta_i=\\sum_{k=1}^{n} x_k$, \\frac{a}{b}, \\sqrt{x^2+y^2}, f(x)=x^3-2x+1, a_{ij}b^{jk}, \\mathbb{R}^n",
    "frmixed": "àÀéÉèÈêÊëËîÎïÏôÔöÖùÙûÛüÜçÇœŒæÆ ÿŸ déjàVu ÉtéÀ PèreNoël éÉ àÀ",
    "code": "function f(a,b){return a[b]||{x:1,y:[2,3]};} if(x>=0&&y<=10){z+=x*y%3;} for(int i=0;i<n;i++){a[i]^=b[i]|c[i];} #include <stdio.h> $var = @array; my %h=(a=>1); x->y; ~mask; `ls -la`",
    "camel": "getElementById parseInt toUpperCase JavaScript McDonald MacArthur iPhone eBay PowerPoint YouTube LinkedIn GitHub OpenAI DeepMind FedEx PayPal"
  };
  // Not taken for legacy text at all.
  for (const k of ["x_gitshort", "x_hexlist", "x_mac", "x_tsvIds", "x_htmlEnt", "x_cp1252Mojibake", "b64short", "b39", "hex", "x_sciUnits", "x_catalan", "x_viLong", "x_cyrLatinMojibake", "id"]) assert.equal(K.looksLegacy(N[k]), false, k);
  for (const [kind, text] of Object.entries(N)) assert.equal(K.suggestsLegacy(text), false, kind);
  // Still taken for it by looksLegacy (Vietnamese in the TCVN3 encoding draws accented letters among Latin ones as the
  // legacy fonts do; passwords, LaTeX, code, and identifiers in camel case mix signs and capitals), but no layout reads
  // them well enough for a page to offer a conversion, which takes 0.12.
  for (const k of ["x_tcvn3", "passwords", "x_latexMath", "frmixed", "code", "camel"]) assert.ok(K.detect(N[k])[0].score < 0.12, `${k} ${K.detect(N[k])[0].id} ${K.detect(N[k])[0].score}`);
});
test("text already in Khmer Unicode is never converted, whatever the layout or the font name", () => {
  require("../data/names.js");
  const uni = "ព្រះរាជាណាចក្រកម្ពុជា ឆ្នាំ 2005 Kingdom of Cambodia", report = {};
  for (const id of ["limon", "kaohkong", "abc", "fk"]) assert.equal(K.toUnicode(uni, id, report), uni, id);
  assert.equal(report.unicode, true);
  assert.ok(K.detect(uni).every(d => d.score === 0));
  // Battambang, Siemreap, Bayon, Taprom, Angkor, and Preah Vihear are legacy names and Google's Unicode families too.
  for (const n of ["Battambang-Regular", "ABCDEF+Battambang-Regular", "Siemreap", "Bayon-Regular", "Taprom", "Angkor", "Preahvihear", "Preah Vihear"]) {
    assert.equal(K.layoutOfFont(n), null, n);
    assert.match(K.fontInfo(n).ambiguous, /Unicode/, n);
  }
  // A legacy page that quotes a line in Khmer Unicode is still legacy text (a CFC page of 2001 does so).
  const page = "RBHraCaNacRkkm<uCa Cati sasna RBHmhakSRt RksYgGb;rM yuvCn nigkILa";
  assert.equal(K.isKhmerUnicode(page + " អ្នកមានរក្សាទ្រព្យ"), false);
  assert.equal(K.isKhmerUnicode("អ្នកមានរក្សាទ្រព្យ " + page), false);
  // A legacy text in a Limon font is converted as before.
  assert.equal(K.toUnicode("GkSrbBa©Úl", K.layoutOfFont("Limon S1")), "អក្សរបញ្ចូល");
});
test("names that differ by a style word are one name, and short or generic names give no layout", () => {
  require("../data/names.js");
  // Siemreap Regular (FTC's Siemreap) and Siemreap, SiemReap,Bold (Kaoh Kong's) are one key: candidates, no layout
  const one = ["Siemreap Regular", "Siemreap", "Siemreap-Bold", "SiemReap,Bold"].map(n => K.fontInfo(n));
  for (const i of one) { assert.equal(i.name, "siemreap"); assert.deepEqual([...i.layouts].sort(), ["ftc", "kaohkong-quotes"]); }
  for (const n of ["Takeo", "Takeo Regular", "APSARA", "APSARA,Bold", "Truth", "A16", "Kbach", "Baray", "Khmer", "Limon"]) assert.equal(K.layoutOfFont(n), null, n);
  assert.equal(K.layoutOfFont("Truth-1"), "truth");
  assert.equal(K.layoutOfFont("Sekmeas L1"), K.layoutOfFont("SekmeasL1-Normal"));
});
test("an underscore no key types is written with the hyphen where the layout reads - as itself", () => {
  for (const L of K.layouts.values()) {
    if (L.table["-"] !== undefined) continue;
    assert.match(K.toUnicode(K.toLegacy("_", L.id), L.id), /^[_-]$/, L.id);
  }
  assert.equal(K.toLegacy("_", "abc-zwsp"), "-");
  assert.equal(K.toLegacy("_", "apsara"), "-");
});
test("Kaoh Kong: the faces that draw \" and ' as quotation marks, and ឪ on Í (2026-12-21)", () => {
  // Radio Free Asia's and FUNCINPEC's pages type " as a quotation mark and Í in ឪពុក
  assert.equal(K.toUnicode('"A¡ÀVpÁôQt»"', "kaohkong-quotes"), '"ការផ្ដល់ថ្នាំ"');
  assert.equal(K.toUnicode("ÍWªA", "kaohkong-quotes"), "ឪពុក");
  assert.equal(K.toUnicode("ÍWªA", "kaohkong"), "ឪពុក");
  // the other faces draw a zero-width ៉ on ", as on õ
  assert.equal(K.layouts.get("kaohkong").table['"'], "\u17C9");
  assert.equal(K.layouts.get("kaohkong-quotes").table['"'], undefined);
});
test("the key of ៈ typed after a final sign is the colon after the word (2026-12-21)", () => {
  // smÁal;³ is សម្គាល់: as a table header types it; the converter sorted ៈ into the cluster (សម្គាលៈ់)
  assert.equal(K.toUnicode("smÁal;³", "limon"), "សម្គាល់៖");
  assert.equal(K.toUnicode("]TahrN_³", "limon"), "ឧទាហរណ៍៖");
  assert.equal(K.toUnicode("qñaM³", "limon"), "ឆ្នាំ៖");
  // ៈ that ends a word without a final sign is still ៈ, and ³ alone after a space is the colon
  assert.equal(K.toUnicode("sßan³", "limon"), "ស្ថានៈ");
  assert.equal(K.toUnicode("xageRkam ³", "limon"), "ខាងក្រោម\u00A0៖");
});
test("an invisible space between a vowel written first and its consonant is dropped (2026-12-21)", () => {
  assert.equal(K.toUnicode("e\u200bnH", "limon"), "នេះ");
  assert.equal(K.toUnicode("e\u200bFVI", "limon"), "ធ្វើ");
  // inside a word elsewhere it stays, as before
  assert.equal(K.toUnicode("kar\u200bmYy", "limon"), "ការ\u200bមួយ");
});
test("the report counts what the converter does not repair (2026-12-21)", () => {
  const r = {};
  K.toUnicode("liixit kMNt;; \uFFFD \u0001\u0002 ka a kiI", "limon", r);
  assert.equal(r.doubledKeys, 2);      // ii and ;;, read once
  assert.equal(r.lostBytes, 1);
  assert.equal(r.controls, 2);
  assert.equal(r.loneSigns, 1);        // the ា after a space
  assert.equal(r.invalidClusters, 1);  // ី and ិ on one letter
  assert.equal(r.macTwin, null);
  const clean = {};
  K.toUnicode("GkSrbBa©Úl", "limon", clean);
  for (const k of ["doubledKeys", "lostBytes", "controls", "loneSigns", "invalidClusters"]) assert.equal(clean[k], 0, k);
});
test("a text with characters only a Macintosh gives is read with the Macintosh twin of its layout (2026-12-21)", () => {
  const mac = "rdΩaPiVl ∫ ≈ √", r = {};
  const out = K.toUnicode(mac, "khek", r);
  assert.equal(r.macTwin, "khek-mac");
  assert.equal(out, K.toUnicode(mac, "khek-mac"));
  // a Windows text, or a layout without a twin, is read as asked
  const w = {}; K.toUnicode("rdæaPiVl", "khek", w); assert.equal(w.macTwin, null);
  const l = {}; K.toUnicode(mac, "limon", l); assert.equal(l.macTwin, null);
});
test("keys that hold whitespace are read, and measured, whole (2026-12-21)", () => {
  // Kaoh Kong types ូ as a space and ¬; Khek's byte A0 (a no-break space read as Windows-1252) is ្ត, † as the Mac editions give it
  assert.deepEqual(K.pieces("UW¡h ¬T PåW", "kaohkong-quotes"), ["UW¡h ¬T", "PåW"]);
  assert.equal(K.toUnicode("UW¡h ¬T", "kaohkong-quotes"), "បញ្ជូន");
  assert.deepEqual(K.pieces("esckI\u00A0 ab", "khek"), ["esckI\u00A0", "ab"]);
  assert.equal(K.layouts.get("khek").table["\u00A0"], "\u17D2ត");
  assert.equal(K.layouts.get("khek-mac").table["\u2020"], "\u17D2ត");
  // a no-break space stays one where no layout's evidence reads it
  assert.equal(K.layouts.get("limon").table["\u00A0"], undefined);
  assert.deepEqual(K.pieces("a b", "limon"), ["a", "b"]);
});
test("a word cut by a hyphen at a line end is joined only with a judge, and only where the hyphen is no key (2026-12-21)", () => {
  const judge = s => (/ការប្រជុំ/.test(s) ? 1 : 0.5);
  assert.equal(K.joinLineEnds("kar-\nRbCuM", "limon", judge), "karRbCuM\n");
  assert.equal(K.joinLineEnds("kar-\nRbCuM", "limon"), "kar-\nRbCuM");
  // two words of their own stay apart when the judge knows them both as well
  assert.equal(K.joinLineEnds("kar-\nRbCuM", "limon", () => 1), "kar-\nRbCuM");
  assert.equal(K.joinLineEnds("abc-\nde", "fk", () => 1), "abc-\nde");   // FK's - is ្ច
});
test("a reference font's glyph at an unassigned character cannot supply a reading", () => {
  const data = require("../data/layouts.json");
  for (const l of data) {
    for (const s of Object.values(l.table)) assert.doesNotMatch(s, /\p{Cn}/u, l.id);
    if (l.id === "abc") {
      assert.match(l.open["\u0081"], /font-keys\.tsv/);
      assert.equal(K.toUnicode("\u0081", l.id), "\u0081");
    }
  }
  // Only the 1996 layout repeats its own settled drawings on both keys in all three builds.
  const abc = K.layouts.get("abc-zwsp-1996");
  assert.equal(abc.table["\u0081"], "្ផ");
  assert.equal(abc.table["€"], "្ភ");
  assert.equal(abc.back.get("្ផ"), "ö");
  assert.equal(abc.back.get("្ភ"), "Ö");
  for (const id of ["limon-b", "limon-b-sample"]) {
    const l = K.layouts.get(id);
    assert.equal(l.table["\u009D"], "ី");
    assert.equal(l.table["ž"], "ំ");
    assert.equal(l.back.get("ំ"), "M");
    assert.equal(l.back.get("ី"), "I");
  }
});

test("codes settled by the fonts embedded in PDFs and by real text (2026-12-21)", () => {
  const t = (id, c) => K.layouts.get(id).table[c];
  assert.equal(t("abc-zwsp-cks", "\u2020"), "តិ");
  assert.equal(t("abc-zwsp-cks", "\u2022"), "វិ");
  assert.equal(t("baidok", "-"), undefined);        // a hyphen, left as it is
  assert.equal(t("baidok", "\u2014"), "ឪ");
  assert.equal(t("limon", "\u00D2"), "\u17D2ត");
  assert.equal(t("limon", "\u00CA"), "័");
  assert.equal(K.toUnicode("GnÒrCati", "limon"), "អន្តរជាតិ");
  assert.equal(K.toUnicode("vinÊy", "limon"), "វិន័យ");
});
test("the command line says on standard error what the converter did not mend, and joins words cut at line ends (2026-12-21)", () => {
  const { spawnSync } = require("node:child_process"), path = require("node:path");
  const run = input => {
    const result = spawnSync(process.execPath, [path.join(__dirname, "..", "bin", "khmercode.js"), "--layout", "limon"],
      { input, encoding: "utf8", shell: false, windowsHide: true });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
    return result;
  };
  const r = run("liixit \uFFFD \u0001 sMx-\nan;");
  assert.equal(r.stdout, "លិខិត \uFFFD \u0001 សំខាន់\n");
  assert.match(r.stderr, /1 character was lost in copying/);
  assert.match(r.stderr, /1 control character/);
  assert.match(r.stderr, /1 key typed twice in one cluster was read once/);
  const clean = run("GkSrbBa©Úl");
  assert.equal(clean.stderr, "");
});