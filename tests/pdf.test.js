const test = require("node:test"), assert = require("node:assert/strict");
const K = require("../js/khmercode.js"), D = require("../js/documents.js");
const { KH, legacy } = require("./fixtures.js"), { pdf } = require("./import-fixtures.js");

test("AksarJhar tables agree with the observations and never treat U+FFFD as a key", () => {
  const fs = require("node:fs"), path = require("node:path");
  const source = fs.readFileSync(path.join(__dirname, "../js/pdf.js"), "utf8");
  const table = fs.readFileSync(path.join(__dirname, "../data/pdf/aksarjhar.tsv"), "utf8");
  const rows = table.trimEnd().split(/\r?\n/).slice(1).map(row => row.split("\t"));
  const signs = [], keys = {};
  for (const [id, codes, text] of rows) {
    while (signs.length <= Number(id)) signs.push(null);
    signs[Number(id)] = text || null;
    for (const key of codes.split(" ")) if (text && key && parseInt(key, 16) !== 0xfffd)
      keys[parseInt(key, 16)] = Number(id);
  }
  assert.deepEqual(JSON.parse(source.match(/const signs = (.+);/)[1]), signs);
  assert.deepEqual(JSON.parse(source.match(/const keys = (.+);/)[1]), keys);
});

test("Siksacakr keys match the two observed PDF subsets and the four volume counts", () => {
  const fs = require("node:fs"), vm = require("node:vm");
  const code = fs.readFileSync(require.resolve("../js/pdf.js"), "utf8");
  const ctx = { module: { exports: {} }, require };
  vm.runInNewContext(code.replace("const api = { read };", "const api = { read, thaiKeys };"), ctx);
  const table = fs.readFileSync(require.resolve("../data/pdf/siksacakr.tsv"), "utf8");
  const char = s => String.fromCodePoint(parseInt(s.slice(2), 16));
  const keys = {}, totals = [0, 0, 0, 0];
  for (const row of table.trimEnd().split(/\r?\n/).slice(1)) {
    const [face, key, glyph, ...counts] = row.split("\t");
    assert.match(face, /^Thai(chhor|italic)Siksacakr$/);
    assert.equal(ctx.module.exports.thaiKeys[char(key)], char(glyph), face + " " + key);
    keys[char(key)] = char(glyph);
    counts.forEach((n, i) => { totals[i] += Number(n); });
  }
  assert.deepEqual({ ...ctx.module.exports.thaiKeys }, keys);
  assert.deepEqual(totals, [1284, 1010, 2, 715]);
});

test("editorial readings require a reviewed edition, font, and context", async () => {
  const vm = require("node:vm"), fs = require("node:fs");
  const code = fs.readFileSync(require.resolve("../js/pdf.js"), "utf8");
  const ctx = { module: { exports: {} }, require };
  vm.runInNewContext(code.replace("const api = { read };", "const api = { read, readThai, reviewedLine, editionOf, aksar, remapped };"), ctx);
  const { readThai, reviewedLine, editionOf, aksar, remapped } = ctx.module.exports;
  const glyphs = (...ids) => String.fromCharCode(...ids.map(i => 0xe100 + i));
  assert.equal(aksar(K, glyphs(9, 126, 151)), "+ឭញ៉");
  assert.equal(aksar(K, glyphs(50, 3, 72, 75, 68, 34, 66, 75, 76, 77)), "WorkFirst");
  assert.equal(aksar(K, glyphs(7, 37, 31, 34, 13, 37, 37, 32, 8)), "(ICF/IID)");
  assert.equal(aksar(K, "\ufffd"), "\ufffd");
  const cid = remapped.get("27683b1b1193a54affcc95dd8a206412b0dec4d10fbd3f67ec81015f9dfeee86");
  assert.deepEqual([cid[1], cid[3], cid[168]], [3, 5, 177]);
  assert.equal(await editionOf(new Uint8Array(21794204)), "");
  assert.equal(await editionOf(new Uint8Array(1409459)), "");
  const thai = () => ["(p", "=", "aCi", "“‰", "n KW"].map((text, i) =>
    ({ text, font: i % 2 ? "Khomsiamois" : "Mo.Kha.Sa.Chrieng", para: "48/10" }));
  for (const patch of [{ font: "Other" }, { text: "?" }, { para: "48/11" }]) {
    const runs = thai();
    Object.assign(runs[1], patch);
    assert.equal(readThai("cksThai", runs), false);
    assert.ok(!runs.some(p => p.fixed));
  }
  const runs = thai();
  assert.equal(readThai("", runs), false);
  assert.equal(readThai("cksThai", runs), true);
  assert.equal(runs.map(p => p.text).join(""), "([ผ้าซิ่น] KW");
  assert.equal(runs.map(p => p.rawText ?? p.text).join(""), thai().map(p => p.text).join(""));
  assert.ok(runs.slice(1, -1).every(p => p.fixed));
  assert.ok(!runs[0].fixed && !runs.at(-1).fixed);
  const companion = [{ font: "ThaichhorSiksacakr", text: "P(anéug " }, { font: "ThaiitalicSiksacakr", text: "h&v%cjayhn’um" }];
  readThai("cksThai", companion);
  assert.deepEqual(companion.map(p => p.text), ["ผ้านุ่ง ", "หัวใจชายหนุ่ม"]);
  assert.equal(await editionOf(new Uint8Array(1556572)), "");
  const sample = (text, font = "ThaichhorSiksacakr") => ({ text, font });
  const thaiRuns = [sample("eK(a%c eK(aTwg b&Ona"), sample("KéavbieS$", "ThaiitalicSiksacakr"),
    sample("cMalGg SrIemWGg"), sample("eeplk"), sample("k", "Chrieng Siksacakr"), sample("k?")];
  const source = thaiRuns.map(p => p.text);
  readThai("", thaiRuns);
  assert.deepEqual(thaiRuns.map(p => p.text), source);
  assert.equal(readThai("cksSiksacakr", thaiRuns), false); // No Khom warning.
  assert.deepEqual(thaiRuns.map(p => p.text), ["เข้าใจ เข้าถึง พัฒนา", "ข่าวพิเศษ", "จำลอง ศรีเมือง", "แปลก", "k", "k?"]);
  assert.deepEqual(thaiRuns.map(p => p.rawText ?? p.text), source);
  assert.ok(thaiRuns.slice(0, 4).every(p => p.fixed && p.mode === "thai"));
  const year = sample("pï 1779-1975", "ThaiitalicSiksacakr");
  readThai("cksNation", [year]);
  assert.equal(year.text, "ปี ๑๗๗๙–๑๙๗๕");
  const limon = { font: "Limon S1", mode: "", text: "¨ È à è ò" };
  assert.equal(reviewedLine("ncdd843", limon), "© É á é ò");
  assert.equal(reviewedLine("ncdd4494", limon), "© È à é ò");
  assert.equal(reviewedLine("ncdd1504", limon), limon.text);
  assert.equal(reviewedLine("ncdd1504", { ...limon, font: "Limon S2" }), "© È á è ó");
  assert.equal(reviewedLine("ncdd15858", { ...limon, font: "Limon S5" }), "¨ È á é ò");
  assert.equal(reviewedLine("", limon), limon.text);
  assert.equal(await editionOf(new Uint8Array(759620)), "");
  const run = { font: "AksarJhar", mode: "aksar", para: "20/50", text: "បុគ\ufffdលដែល" };
  assert.equal(reviewedLine("d24", run), "បុគ្គលដែល");
  const label = { ...run, para: "1/8", text: "ការថែទាំបុគល\ufffd" };
  assert.equal(reviewedLine("wa1974", label), "ការថែទាំបុគ្គល");
  assert.equal(reviewedLine("d24", label), label.text);
  for (const id of ["", "d21", "d23"]) assert.equal(reviewedLine(id, run), run.text);
  for (const patch of [{ para: "20/51" }, { mode: "" }, { font: "Other" }])
    assert.equal(reviewedLine("d24", { ...run, ...patch }), run.text);
  assert.equal(reviewedLine("d23", { ...run, para: "91/19", text: "មួកពណ\ufffdទឹកក្រូច" }), "មួកពណ៌ទឹកក្រូច");
  assert.equal(reviewedLine("d21", { ...run, para: "112/37", text: "\ufffdផ្សេង" }), "\ufffdផ្សេង");
  const box = { font: "SymbolMT", mode: "", para: "313/30", text: "\ufffd " };
  assert.equal(reviewedLine("d21", box), "☐ ");
  assert.equal(reviewedLine("d21", { ...box, text: "a\ufffd" }), "a\ufffd");
  assert.equal(reviewedLine("d23", box), box.text);
  assert.equal(reviewedLine("d24", { ...run, text: "ស្តាល់ ត្រូវ បុគ្តលិក" }), "ស្គាល់ ត្រូវ បុគ្គលិក");
});

test("a PDF keeps page breaks, warns about empty pages, and exports Unicode text only", async () => {
  const bytes = pdf(["First page", "", "Last page"]);
  const d = await D.open(K, bytes, "handout.pdf");
  assert.equal(d.format, "pdf");
  assert.equal(d.pages, 3);
  assert.deepEqual(d.emptyPages, [2]);
  assert.match(d.warnings.join(" "), /page 2/);
  const pair = await D.open(K, pdf(["", "visible", ""]), "pair.pdf");
  assert.match(pair.warnings[0], /pages 1 and 3\./);
  const list = await D.open(K, pdf(["", "", "visible", ""]), "list.pdf");
  assert.match(list.warnings[0], /pages 1, 2, and 4\./);
  assert.equal(d.outputName, "handout-unicode.txt");
  assert.equal(new TextDecoder().decode(await d.write()), "First page\nLast page");
  assert.equal(bytes[0], 37);
});

// Simulate the text-layer boundary without embedding any of the source PDFs.
async function textLayer(runs) {
  const styles = {}, items = runs.map(([str, sourceFont, legacyMode, legacyProgram], i) => {
    styles[i] = { sourceFont, legacyMode, legacyProgram };
    return { str, fontName: i, height: 12, width: 8, transform: [1, 0, 0, 1, 0, 0] };
  });
  const page = { getTextContent: () => ({ items, styles }), cleanup() {} };
  const task = { promise: Promise.resolve({ numPages: 1, getPage: () => page }), destroy() {} };
  const ctx = { module: { exports: {} }, require() {}, pdfjsWorker: {},
    pdfjsLib: { version: "6.5.438", getDocument: () => task } };
  require("node:vm").runInNewContext(require("node:fs").readFileSync(require.resolve("../js/pdf.js"), "utf8"), ctx);
  return ctx.module.exports.read([], "subset.pdf", Error, K);
}

test("the two Moolkhom companion glyphs rejoin their parent only for the verified subset", async () => {
  const hash = "6c3b126f33034c5f7837c8d227f3622ba5e578699b375873c75a5ec36ba6fee9";
  const read = program => textLayer([["xIv", "Moolkhom"], ["b", "Moolkhom-a", "", program],
    ["ap ", "Moolkhom"], ["R", "Moolkhom-a", "", program], ["s†a", "Moolkhom"]]);
  const parts = (await read(hash)).pieces;
  assert.equal(parts.length, 1);
  assert.equal(parts[0].text, "xIv∂ap €s†a");
  assert.equal((await read("other")).pieces[1].text, "b");
  assert.equal((await read()).pieces[3].text, "R");
});

test("AksarJhar resolves each subset before joining runs and flags unknown numbering", async () => {
  const a = "c22f96126324f8f7668491f36c155e681ab5239cfdeff14df1d3f3627f803739";
  const b = "5916cc68249fee3b48b83d4df915aa1baaa87a6d04ec840dbc6a2fbbbf8e72ad";
  const run = (hash, ...ids) => [ids.map(i => String.fromCharCode(0xe100 + i)).join(""), "AksarJhar", "aksar", hash];
  const d = await textLayer([run(a, 9, 14), run(b, 12, 9)]);
  assert.equal(d.pieces[0].text, ",១អ\ufffd");
  assert.doesNotMatch(d.warnings.join(" "), /numbering/);
  const other = await textLayer([run(undefined, 9, 14)]);
  assert.equal(other.pieces[0].text, "+០");
  const unseen = await textLayer([run(undefined, 89, 14)]);
  assert.equal(unseen.pieces[0].text, "\ufffd០");
  assert.match(other.warnings.join(" "), /numbering/);
  const marks = await textLayer([run(undefined, 42, 98, 3, 98, 68, 99, 3, 60, 58, 116, 36)]);
  assert.equal(marks.pieces[0].text, "ណ៍ “ក” ចា៎ះ");
  const omega = await textLayer([["kΩ kΩ", "AksarJhar"]]);
  assert.equal(omega.pieces[0].text, "ក្ថ ក្ថ");
});

test("each high-confidence AksarJhar addition agrees on the character and GID paths", async () => {
  const table = require("node:fs").readFileSync(require("node:path").join(__dirname, "../data/pdf/aksarjhar-supplement.tsv"), "utf8");
  for (const row of table.trimEnd().split(/\r?\n/).slice(1)) {
    const [gid, code, sign, grade] = row.split("\t");
    const token = String.fromCharCode(0xe100 + Number(gid));
    for (const input of [token, String.fromCodePoint(parseInt(code, 16))]) {
      const d = await textLayer([[input, "AksarJhar"]]);
      const isolated = { 97: "]", 140: "ឬ", 179: "." };
      assert.equal(d.pieces[0].text, grade === "high" ? K.reorder(sign) : isolated[gid] || "\ufffd", row);
    }
  }
});

test("AksarJhar uses context for split vowels, spelling repairs, and Latin words", async () => {
  const run = (...ids) => [String.fromCharCode(...ids.map(id => id + 0xe100)), "AksarJhar"];
  for (const [ids, expected] of [
    [[61, 41, 62, 49], "ដំបៅ"], [[62, 65, 58, 62, 49, 5], "ហោប៉ៅ"],
    [[179, 179, 179], "..."], [[49, 58], "វា"], [[49, 66, 69], "វិល"],
    [[7, 31, 49, 29, 8], "(CVA)"], [[44, 36, 34, 76], "PHFs"], [[34, 72, 69, 62, 82], "Foley"],
    [[18, 15, 115, 34], "41°F"], [[31, 36, 34], "CHF"], [[48, 3, 31, 46, 34], "U CSF"],
    [[13, 37, 166, 171], "អ្វី"], [[62, 53, 37, 166, 171], "ធ្វើ"],
    [[84, 166, 62, 68, 165, 29], "ប៊ឺក្តៅ"], [[72, 59, 76, 131, 165], "ឧបសគ្គ"],
    [[59, 62, 64, 181, 132, 77], "បង្កើត"], [[75, 59, 76, 116], "របស់"],
    [[47, 41, 71, 58, 68, 97], "ទំនាក់"], [[99, 75, 48, 59], "[រូប"],
    [[98, 68, 99], "“ក”"], [[0, 34, 49, 131, 132], "\ufffd".repeat(5)]
  ]) {
    const d = await textLayer([run(...ids)]);
    assert.equal(d.pieces[0].text, expected, ids.join(","));
  }
  assert.equal((await textLayer([["dMeV Ú ˘", "AksarJhar"]])).pieces[0].text, "ដំបៅ ឬ .");
  assert.equal((await textLayer([["dMeV Ú ˘", "Other"]])).pieces[0].text, "dMeV Ú ˘");
});

test("AksarJhar heading and cross-font repairs require the complete context", async () => {
  const read = async (s, next) => (await textLayer([[s, "AksarJhar"], [next, "MyriadPro-It"]])).pieces[0].text;
  assert.equal(await read("/I√EDL®TUVEC«SVAG", ""), "អ្វីដែលត្រូវចៀសវាង");
  assert.equal(await read("VIZIBG˚A∂", ""), "វិធីបង្ការ");
  assert.ok((await read("VIZIBG˚A∂a", "")).includes("\ufffd"));
  assert.equal(await read(". kmµviZI V", "R "), "។ កម្មវិធី V");
  assert.ok((await read(". kmµviZI V", "Read")).endsWith("\ufffd"));
});

test("Noto Sans Khmer recovery is opt-in from the verified worker and reconstructs whole clusters", async () => {
  const font = "ZCCBFV+NotoSansKhmer-Regular";
  const glyphs = (...ids) => String.fromCharCode(...ids.map(id => 0xe200 + id));
  const read = async str => textLayer([[str, font, "notoKhmer"]]);
  const title = await read(glyphs(70, 115, 51, 185, 79, 105, 49, 132, 66, 272, 137));
  assert.equal(title.pieces[0].text, "បុគ្គលិកថែទាំ");
  assert.ok(title.warnings.some(w => w.includes("Noto Sans Khmer")));
  assert.equal((await read(glyphs(131, 55, 222, 109, 77))).pieces[0].text, "ឆ្លើយ");
  assert.equal((await read(glyphs(131, 273))).pieces[0].text, "ទៅ");
  assert.equal((await read(glyphs(220, 49) + " " + glyphs(115, 76))).pieces[0].text, "ក្រុម");
  assert.equal((await read(glyphs(0, 1, 336))).pieces[0].text.slice(0, 2), "\ufffd\ufffd");
  const ordinary = await textLayer([["ក\ufffdខ", font]]);
  assert.equal(ordinary.pieces[0].text, "ក\ufffdខ");
  assert.ok(!ordinary.warnings.some(w => w.includes("Noto Sans Khmer")));
});

test("subset font names control conversion and a manual override can restore the original", async () => {
  const s = legacy("language", "limon");
  const d = await D.open(K, pdf(s, { font: "ABCDEF+LimonS1" }), "handout");
  assert.equal(d.fonts[0].layout, "limon");
  assert.equal(d.convert(), KH.language);
  d.fonts[0].layout = null;
  assert.equal(d.convert(), s);
});

test("ChhorMo subset positions agree with the CKS layout after PDF decoding", async () => {
  const fs = require("node:fs"), path = require("node:path");
  const rows = fs.readFileSync(path.join(__dirname, "../data/pdf/chhormo.tsv"), "utf8")
    .trimEnd().split(/\r?\n/).slice(1).map(line => line.split("\t"));
  assert.equal(rows.length, 128);
  assert.equal(new Set(rows.map(row => row[0])).size, rows.length);
  assert.equal(rows.filter(row => row[2] === "CFF + TrueType").length, 17);
  const { table } = K.layouts.get("abc-zwsp-cks");
  for (const [byte, codes] of rows) {
    const key = { "8F": "‘", "90": "’" }[byte] ?? String.fromCharCode(parseInt(byte, 16));
    const expected = codes.split(" ").map(code => String.fromCodePoint(parseInt(code.slice(2), 16))).join("");
    assert.equal(table[key] ?? key, expected, byte);
  }
  // Only the PDF's encoding assigns these two control bytes to the quotation marks.
  assert.equal(table["\x8f"], undefined);
  assert.equal(table["\x90"], undefined);
  const bytes = pdf("k\x8fk\x90k\xb9k\xfe", { font: "ABCDEF+ChhorMo.Kha.Sa.",
    encoding: "<< /Type /Encoding /BaseEncoding /WinAnsiEncoding /Differences [143 /quoteleft /quoteright] >>" });
  const d = await D.open(K, bytes, "reader.pdf");
  assert.equal(d.fonts[0].layout, "abc-zwsp-cks");
  assert.equal(d.convert(), "ក៊ក៌ក្ដក្ដ");
  assert.equal(K.toUnicode("kμ", "abc-zwsp-cks"), "ក្ម");
  for (const name of ["CKS Chhor", "Vat Kdol", "Kdol", "DH Preynokor", "U4 Preynokor", "Khmer Type"])
    assert.equal(K.layoutOfFont(name), null, name);
});

test("MEPS Differences and provisional AksarJhar are handled only for their own fonts", async () => {
  const bytes = pdf("\x02", { font: "ABCDEF+WtCaFormalBook010Lrz?Hg", encoding: "<< /Type /Encoding /Differences [2 /DLE] >>" });
  const d = await D.open(K, bytes, "wt.pdf");
  assert.equal(d.convert(), "ត");
  assert.match(d.warnings.join(" "), /Watch Tower/);
  const a = await D.open(K, pdf("k", { font: "AksarJhar" }), "form.pdf");
  assert.equal(a.convert(), "ក");
  assert.match(a.warnings.join(" "), /Provisional/);
  assert.equal((await D.open(K, pdf("k"), "roman.pdf")).convert(), "k");
});

test("PDFs without a text layer request OCR and broken files fail separately", async () => {
  await assert.rejects(D.open(K, pdf(""), "blank.pdf"), { kind: "scan" });
  await assert.rejects(D.open(K, new Uint8Array([37, 80, 68, 70]), "broken.pdf"), { kind: "corrupt" });
});

test("English headings and repeated ornaments do not trigger a layout for an unknown face", async () => {
  for (const s of ["ProviderOne", "F C/E Dm Fma7/A Bb C/Bb Bb Am7 F/A Bb", "+ ( ) ( ) ( ) ( ) ( ) ( ) ( ) ( )"]) {
    const d = await D.open(K, pdf(s, { font: "UnlistedFace" }), "file.pdf");
    assert.equal(d.fonts[0].layout, null);
    assert.equal(d.convert(), s);
  }
  const legacyPage = await D.open(K, pdf(legacy("language", "limon"), { font: "OldFont" }), "text.pdf");
  assert.ok(legacyPage.fonts[0].layout);
  assert.equal(legacyPage.convert(), KH.language);
  // Layouts that agree on the words but not on a digit or a sign are not one reading: * is ៖ in Apsara and 8 in Limon.
  const unsure = await D.open(K, pdf(legacy("language", "limon").replace(/\.$/, "*"), { font: "OldFont" }), "text.pdf");
  assert.equal(unsure.fonts[0].layout, null);
});

test("a printed Khmer cluster replaces its drawing glyphs once, leaving adjacent text and non-Khmer spans alone", async () => {
  const file = pdf("(A) Tj /Span <</ActualText <FEFF178017D2179F>>> BDC (x) Tj (y) Tj EMC /Span <</ActualText (hidden)>> BDC (B) Tj EMC", { marked: true });
  const doc = await D.open(K, file, "browser.pdf");
  assert.equal(doc.convert(), "Aក្សB");
});
