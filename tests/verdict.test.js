const test = require("node:test"), assert = require("node:assert/strict");
const K = require("../js/khmercode.js");
for (const f of ["layouts", "model", "spelling", "words"]) require("../data/" + f + ".js");
const family = id => K.layouts.get(id).family;

test("a reversible encoding mistake gets a preview without selecting a layout", () => {
  const bytes = "Ð£Ñ‚Ð¾Ñ€Ð°Ðº, 2000, ÐžÐºÑ‚Ð¾Ð±Ð°Ñ€";
  const v = K.verdict(bytes);
  assert.equal(v.kind, "not-khmer");
  assert.equal(v.layout, null);
  assert.equal(v.utf8Preview, "Уторак, 2000, Октобар");
  for (const s of ["Уторак", "ខ្មែរ", "សួស្តី\u200bខ្មែរ"]) {
    const high = "€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008DŽ\u008F\u0090‘’“”•–—˜™š›œ\u009DžŸ";
    const wrong = Array.from(Buffer.from(s), b => high[b - 128] || String.fromCharCode(b)).join("");
    assert.equal(K.verdict(wrong).layout, null);
    assert.equal(K.verdict(wrong).utf8Preview, s.replace("\u200b", " "));
  }
  for (const text of [bytes + "Ã", bytes + "í €", "café", "ordinary text", "ភាសាខ្មែរ", bytes + "\0"])
    assert.equal(K.verdict(text).utf8Preview, undefined);
  assert.equal(K.verdict(bytes.repeat(5)).utf8Preview.length, 65);
});
// Khmer composed for these tests, typed into legacy layouts with the converter: no text of a harvested document.
const RIVER = "ទន្លេមេគង្គហូរកាត់ប្រទេសកម្ពុជាពីខាងជើងទៅខាងត្បូង ហើយផ្ដល់ត្រីដល់អ្នកភូមិ។";
const FIELDS = "ទន្លេមេគង្គហូរកាត់ប្រទេសកម្ពុជាពីខាងជើងទៅខាងត្បូង ហើយផ្ដល់ត្រីដល់អ្នកភូមិ។ កសិករភាគច្រើនដាំស្រូវនៅរដូវវស្សា ហើយលក់អង្ករនៅផ្សារក្នុងក្រុង។";
const LANGUAGE = "ភាសាខ្មែរជាភាសាផ្លូវការនៃព្រះរាជាណាចក្រកម្ពុជា ហើយមនុស្សជាងដប់ប្រាំលាននាក់និយាយភាសានេះ។";
const MARKET = "ពេលព្រឹកម្ដាយរបស់ខ្ញុំទៅផ្សារដើម្បីទិញបន្លែ ត្រី និងសាច់សម្រាប់អាហារថ្ងៃត្រង់។";
const SCHOOL = "កុមារទៅសាលារៀនរៀងរាល់ថ្ងៃ ហើយរៀនអាននិងសរសេរអក្សរខ្មែរជាមួយគ្រូរបស់ពួកគេ។ ពួកគេចូលចិត្តអានសៀវភៅរឿងព្រេង។";
const COUNTRY = "ប្រទេសកម្ពុជាមានខេត្តនិងរាជធានីចំនួនម្ភៃប្រាំ។ ភ្នំពេញជារាជធានីនៃប្រទេសកម្ពុជា ហើយមានប្រជាជនច្រើនជាងគេ។ ទន្លេមេគង្គហូរកាត់ប្រទេសពីខាងជើងទៅខាងត្បូង។ កសិករភាគច្រើនដាំស្រូវនៅរដូវវស្សា ហើយនេសាទត្រីនៅបឹងទន្លេសាប។ កុមារទៅសាលារៀនរៀងរាល់ថ្ងៃ ហើយរៀនអាននិងសរសេរភាសាខ្មែរ។ អង្គរវត្តគឺជាប្រាសាទដ៏ធំនៅខេត្តសៀមរាប។ ភ្ញៀវទេសចរមកពីគ្រប់ទិសទីដើម្បីទស្សនាប្រាសាទនេះ។";
const FAMILY = "នៅពេលព្រឹក ម្ដាយរបស់ខ្ញុំទៅផ្សារដើម្បីទិញបន្លែ ត្រី និងសាច់។ ឪពុករបស់ខ្ញុំធ្វើការនៅក្រសួងសុខាភិបាល។ បងស្រីរបស់ខ្ញុំជាគ្រូបង្រៀននៅសាលាបឋមសិក្សា ហើយប្អូនប្រុសរបស់ខ្ញុំកំពុងរៀននៅសាកលវិទ្យាល័យ។ ពេលល្ងាច យើងទាំងអស់គ្នាញ៉ាំបាយជាមួយគ្នា ហើយនិយាយគ្នាលេងអំពីការងារនិងការសិក្សា។ ថ្ងៃអាទិត្យ យើងតែងតែទៅលេងជីដូនជីតានៅភូមិ។";

test("the verdict says one layout when no look-alike reads the text otherwise", () => {
  for (const [layout, khmer] of [["fk", COUNTRY], ["khek", FAMILY]]) {
    const v = K.verdict(K.toLegacy(khmer, layout));
    assert.equal(v.kind, "likely", layout);
    assert.equal(family(v.layout), family(layout));
    assert.equal(v.candidates[0], v.layout);
    assert.equal(K.toUnicode(K.toLegacy(khmer, layout), v.layout), khmer);
  }
});

test("one sentence is never called very likely: it appears to be (a sweep of every layout, 2026-12-21)", () => {
  for (const [layout, khmer] of [["fk", RIVER], ["khek", MARKET], ["limon", LANGUAGE]]) assert.equal(K.verdict(K.toLegacy(khmer, layout)).kind, "close", layout);
});

test("the verdict names look-alikes that read the text nearly alike", () => {
  const v = K.verdict(K.toLegacy(LANGUAGE, "limon"));
  assert.equal(v.kind, "close");
  assert.equal(v.layout, "limon");
  assert.ok(v.rivals.length >= 1);
  assert.ok(v.rivals.every(id => v.candidates.includes(id)));
});

test("a draft's reading is said to be a draft's", () => {
  // A layout of the test's own, marked as a draft: Limon's table with the case of every letter key swapped, which no
  // other layout reads. The data's own drafts (JAYAVARMANHead alone since 2026-12-21) are headline faces with too few
  // keys to type a sentence in.
  const swap = k => [...k].map(c => /[a-z]/.test(c) ? c.toUpperCase() : /[A-Z]/.test(c) ? c.toLowerCase() : c).join("");
  const table = Object.fromEntries(Object.entries(K.layouts.get("limon").table).map(([k, s]) => [swap(k), s]));
  K.addLayout({ id: "test-draft", name: "Test Draft", family: "test-draft", draft: true, fonts: ["Test Draft"], table });
  try {
    const v = K.verdict(K.toLegacy(FIELDS, "test-draft"));
    assert.deepEqual([v.kind, v.layout], ["draft", "test-draft"]);
  } finally { K.layouts.delete("test-draft"); }
});

test("a short text, or one that unrelated layouts read about as well, asks for more", () => {
  const short = K.verdict("GkSrbBa©Úl ¬lIm:Un¦");
  assert.deepEqual([short.kind, short.reason, family(short.layout)], ["short", "short", "limon"]);
  assert.deepEqual([K.verdict("km<uCa").kind, K.verdict("km<uCa").reason], ["short", "short"]);
  const unsure = K.verdict(K.toLegacy("ភាសាខ្មែរជាភាសាផ្លូវការនៃព្រះរាជាណាចក្រកម្ពុជា។", "limon"));
  assert.deepEqual([unsure.kind, unsure.reason], ["short", "ambiguous"]);
  assert.ok(unsure.rivals.some(id => family(id) !== family(unsure.layout)));
  // Rivals that skip keys of this one no longer keep it from being named.
  const school = K.verdict(K.toLegacy(SCHOOL, "limon"));
  assert.deepEqual([school.kind, family(school.layout)], ["close", "limon"]);
});

test("parts typed with fonts of different layouts are told apart", () => {
  for (const [a, b] of [["limon", "fk"], ["fk", "new"], ["limon", "abc"]]) {
    const v = K.verdict(K.toLegacy(COUNTRY, a) + "\n\n" + K.toLegacy(FAMILY, b));
    assert.equal(v.kind, "mixed", a + "+" + b);
    assert.deepEqual(v.layouts.map(family), [family(a), family(b)]);
  }
  // Each part alone is not mixed, nor the two parts in one layout.
  for (const a of ["limon", "fk"]) assert.notEqual(K.verdict(K.toLegacy(COUNTRY + "\n\n" + FAMILY, a)).kind, "mixed", a);
});

test("legacy text that no layout reads into words is called no known layout, and only with a judge", () => {
  // Limon text with every letter moved seven places on: signs among letters, as legacy text has, but no layout's.
  const moved = K.toLegacy(FIELDS, "limon").replace(/[a-zA-Z]/g, c => { const b = c < "a" ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + 7) % 26 + b); });
  assert.ok(K.looksLegacy(moved));
  assert.equal(K.verdict(moved).kind, "unknown");
  assert.notEqual(K.verdict(moved, null).kind, "unknown");
});

test("Khmer Unicode, empty text, and text that is not legacy text say so", () => {
  assert.equal(K.verdict(RIVER).kind, "unicode");
  assert.equal(K.verdict("").kind, "empty");
  assert.equal(K.verdict(" \n\t ").kind, "empty");
  for (const t of ["Hello there, this is ordinary English text with nothing odd in it at all.", "hello", "aGVsbG8gd29ybGQgdGhpcyBpcyBiYXNlNjQ=",
    "The parcel (ref. A1b2C3) costs $5 & ships on 3/12; call +1-555-0100.", "Ceci est un texte français, avec des accents : été, à côté, où ?"]) {
    const v = K.verdict(t);
    assert.equal(v.kind, "not-khmer", t);
    assert.deepEqual(v.candidates, []);
  }
});

test("the verdict reads a bounded part of a long text", () => {
  let t = "";
  while (t.length < 1e6) t += K.toLegacy(LANGUAGE + "\n", "limon");
  const start = performance.now(), v = K.verdict(t);
  assert.equal(family(v.layout), "limon");
  assert.ok(performance.now() - start < 2000);
});

test("legacy text that starts late in a long text is found, and a long text sampled without any asks first", () => {
  // English, then on the "fortieth page" a legacy part.
  const english = "This report was prepared for the provincial office and describes the work of the year in some detail.\n";
  let t = english.repeat(1200);
  const from = t.length;
  t += (K.toLegacy(FIELDS, "limon") + "\n").repeat(20);
  const v = K.verdict(t);
  assert.equal(family(v.layout), "limon");
  assert.ok(v.from >= from - 200 && v.from <= from, String(v.from));
  // Past five million characters the text is sampled; a sample with no legacy text is said to be one.
  const long = english.repeat(Math.ceil(6e6 / english.length));
  const s = K.verdict(long);
  assert.equal(s.kind, "sampled");
  assert.equal(K.verdict(long, undefined, { whole: true }).kind, "not-khmer");
});

test("the word list rates Khmer prose high and a wrong reading low", () => {
  assert.ok(K.knownShare(COUNTRY) > 0.9);
  const wrong = K.toUnicode(K.toLegacy(COUNTRY, "fk"), "limon");
  assert.ok(K.knownShare(wrong) < 0.5);
  assert.equal(K.knownShare("Hello"), 0);
});
