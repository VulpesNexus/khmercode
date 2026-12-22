const { test } = require("node:test"), assert = require("node:assert/strict");
const zlib = require("node:zlib");
const K = require("../js/khmercode.js");
for (const f of ["layouts", "names", "model", "words"]) require("../data/" + f + ".js");
const D = require("../js/documents.js"), W = require("../js/pdf-write.js"), P = require("../js/pdf.js");
const { KH, legacy } = require("./fixtures.js"), { pdf } = require("./import-fixtures.js");
const latin = b => Buffer.from(b).toString("latin1");
const open = async (bytes, name = "a.pdf") => { const d = await D.open(K, bytes, name); d.convert(); return d; };
const said = async bytes => (await P.read(bytes, "a.pdf", D.DocError, K)).pieces;

// A PDF 1.5 file: its objects packed in a stream, and a compressed cross-reference with a predictor, as most programs write.
function packed(content, { fonts = "/F 5 0 R", more = [], page = "", count } = {}) {
  const inside = [[1, "<</Type/Catalog/Pages 2 0 R>>"], [2, "<</Type/Pages/Count 1/Kids[3 0 R]/MediaBox[0 0 612 792]/Resources<</Font<<" + fonts + ">>/XObject<</X 9 0 R>>>>>>"],
    [3, "<</Type/Page/Parent 2 0 R/Contents 4 0 R" + page + ">>"], [5, "<</Type/Font/Subtype/Type1/BaseFont/ABCDEF+LimonS1/Encoding/WinAnsiEncoding>>"],
    [6, "<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>"]];
  let head = "", body = "";
  for (const [n, s] of inside) { head += n + " " + body.length + " "; body += s + " "; }
  const chunks = [Buffer.from("%PDF-1.5\n", "latin1")], at = new Map();
  let size = 9;
  const add = (n, dict, data) => { at.set(n, size); const b = Buffer.concat([Buffer.from(`${n} 0 obj\n<<${dict}/Length ${data.length}>>\nstream\r\n`, "latin1"), data, Buffer.from("\nendstream\nendobj\n", "latin1")]); chunks.push(b); size += b.length; };
  add(4, "", Buffer.from(content, "latin1"));
  add(7, `/Type/ObjStm/N ${count || inside.length}/First ${head.length}/Filter/FlateDecode`, zlib.deflateSync(Buffer.from(head + body, "latin1")));
  add(9, "/Type/XObject/Subtype/Form/BBox[0 0 612 792]/Resources<</Font<</G 5 0 R>>>>", Buffer.from(more[0] || "", "latin1"));
  const rows = [[0, 0, 0], ...[1, 2, 3].map(n => [2, 7, inside.findIndex(i => i[0] === n)]), [1, at.get(4), 0], [2, 7, 3], [2, 7, 4], [1, at.get(7), 0], [1, size, 0], [1, at.get(9), 0]];
  let last = [0, 0, 0, 0], data = [];
  for (const [t, a, b] of rows) { const r = [t, a >> 8, a & 255, b]; data.push(2, ...r.map((x, i) => x - last[i] & 255)); last = r; }
  const start = size;
  add(8, "/Type/XRef/Size 10/W[1 2 1]/Root 1 0 R/Filter/FlateDecode/DecodeParms<</Predictor 12/Columns 4>>", zlib.deflateSync(Buffer.from(data)));
  return new Uint8Array(Buffer.concat([...chunks, Buffer.from(`startxref\n${start}\n%%EOF\n`, "latin1")]));
}
const hex = s => "<" + Buffer.from(s, "latin1").toString("hex") + ">";

test("a corrected PDF is the original with Khmer Unicode under it", async () => {
  const bytes = pdf([legacy("language", "limon"), "Plain English."], { font: "ABCDEF+LimonS1" }), d = await open(bytes);
  assert.equal(d.correctable(), true);
  const copy = await d.correct();
  // The file is only added to: no byte of the original changes, so neither does what it draws.
  assert.deepEqual(copy.slice(0, bytes.length), bytes);
  const added = latin(copy.slice(bytes.length));
  assert.match(added, /\nxref\n[^]*trailer\n<<\/Prev \d+ \/Root 1 0 R \/Size \d+>>\nstartxref\n\d+\n%%EOF\n$/);
  const page = (await said(copy)).filter(p => p.page === 1);
  assert.deepEqual([page.map(p => p.text).join(""), page[0].font], [KH.language, "KhmerLayer"]);
  // Opened again, it is Khmer Unicode, with nothing left to correct.
  const again = await open(copy);
  assert.deepEqual([again.convert().split("\n")[0], again.correctable()], [KH.language, false]);
  await assert.rejects(again.correct(), e => e.kind === "nothing");
});

test("object streams, inherited resources, forms, turned text, and lines of two scripts", async () => {
  const khmer = legacy("language", "limon"), river = legacy("school", "limon");
  const content = `BT /F 14 Tf 60 700 Td ${hex(khmer)} Tj /H 14 Tf ( page 12, 1998) Tj ET q 0 1 -1 0 300 100 cm BT /F 10 Tf 0 0 Td ${hex(river)} Tj ET Q /X Do q`;
  const bytes = packed(content, { fonts: "/F 5 0 R/H 6 0 R", more: [`BT /G 9 Tf 60 500 Td ${hex(legacy("temple", "limon"))} Tj ET`] });
  const d = await open(bytes), text = d.convert(), copy = await d.correct();
  assert.deepEqual(copy.slice(0, bytes.length), bytes);
  assert.match(latin(copy.slice(bytes.length)), /\/Type \/XRef/);
  for (const k of ["language", "school", "temple"]) assert.ok(text.includes(KH[k]), k);
  // The reading order and the Latin of a mixed line are kept, and the unbalanced q of the page does not reach the layer.
  const back = await said(copy);
  assert.equal(back.map(p => p.text).join("").replace(/\s/g, ""), text.replace(/\s/g, ""));
  assert.ok(back.some(p => p.text.includes(" page 12, 1998")));
  const turned = back.find(p => p.text.startsWith(KH.school.slice(0, 5)));
  assert.ok(Math.abs(turned.at[0]) < 0.01 && turned.at[1] > 0 && Math.abs(turned.at[4] - 300) < 1 && Math.abs(turned.at[5] - 100) < 1, JSON.stringify(turned.at));
});

test("the layer stands where the words are drawn, and within the page", async () => {
  const [a, b] = ["language", "temple"].map(k => legacy(k, "limon"));
  const bytes = pdf(a + "    " + b, { font: "ABCDEF+LimonS1" }), d = await open(bytes);
  const from = d.pieces[0], back = await said(await d.correct());
  assert.deepEqual([back[0].at[4], back[0].at[5]], [50, 700]);
  const right = Math.max(...back.map(p => p.at[4] + p.width));
  assert.ok(right <= 612, "ends at " + right + " of 612; the text is drawn to " + (50 + from.width));
});

test("a run that goes on over two printed lines keeps each word on its own", () => {
  const seen = [], bytes = pdf("x"), run = { at: [10, 0, 0, 10, 50, 700], width: 200, source: "ab cdef", text: "ក ខគ",
    marks: [[0, 0, 20, 0, 10], [3, 0, 20, -30, 10], [5, 90, 110, -60, 12]] };
  return W.correct(bytes, [{ page: 1, runs: [run] }]).then(copy => P.read(copy, "a.pdf", D.DocError, K)).then(({ pieces }) => {
    for (const p of pieces) for (const m of p.marks) seen.push([p.text.slice(m[0]).trim()[0], Math.round(p.at[4] + m[1]), Math.round(p.at[5] + m[3])]);
    const at = Object.fromEntries(seen.filter(s => s[0]).reverse().map(([c, x, y]) => [c, [x, y]]));
    assert.deepEqual([at["ក"], at["ខ"], at["គ"]], [[50, 700], [50, 670], [140, 640]], JSON.stringify(seen));
  });
});

test("edits go to the line they stand for, and no word is lost", async () => {
  const lines = ["language", "school", "temple"].map(k => legacy(k, "limon"));
  const bytes = packed("BT /F 12 Tf 60 700 Td " + lines.map(l => hex(l) + " Tj 0 -30 Td ").join("") + "ET"), d = await open(bytes);
  const text = d.convert(), rows = text.split("\n");
  assert.equal(rows.length, 3);
  const back = async t => { const byY = new Map(); for (const p of await said(await d.correct(t))) byY.set(Math.round(p.at[5]), (byY.get(Math.round(p.at[5])) || "") + p.text); return byY; };
  const one = await back([rows[0], "កែ Edited line", rows[2]].join("\n"));
  assert.deepEqual([one.get(700), one.get(670), one.get(640)], [rows[0], "កែ Edited line", rows[2]]);
  // A line cut in two, and one taken out.
  const cut = await back([rows[0].slice(0, 20), rows[0].slice(20), rows[1], rows[2]].join("\n"));
  assert.deepEqual([cut.get(700).replace(/\s/g, ""), cut.get(670), cut.get(640)], [rows[0].replace(/\s/g, ""), rows[1], rows[2]]);
  const out = await back([rows[0], rows[2]].join("\n"));
  assert.deepEqual([out.get(700), out.get(670), out.get(640)], [rows[0], undefined, rows[2]]);
  assert.deepEqual(D.placeLines(["a", "b", "c"], ["a", "x", "b", "c", "d"]), ["a x", "b", "c d"]);
  assert.deepEqual(D.placeLines(["a", "b"], ["new", "a", "b"]), ["new a", "b"]);
  assert.deepEqual(D.placeLines(["a", "b", "c"], ["c"]), ["", "", "c"]);
  // As many lines as before is no proof that they are the same ones.
  assert.deepEqual(D.placeLines(["a", "b", "c", "d"], ["b", "c", "d", "e"]), ["", "b", "c", "d e"]);
  // Repeated and empty lines, and a long passage taken out.
  assert.deepEqual(D.placeLines(["", "x", "", "x", "y"], ["", "x", "", "x changed", "y"]), ["", "x", "", "x changed", "y"]);
  const many = Array.from({ length: 1500 }, (_, i) => "line " + i), less = [...many.slice(0, 5), ...many.slice(500)];
  const placed = D.placeLines(many, less);
  assert.deepEqual([placed[4], placed[5], placed[500], placed[1499]], ["line 4", "", "line 500", "line 1499"]);
  assert.equal(D.placeLines(many, []).join(""), "");
  assert.deepEqual(D.placeLines(["a", "b", "c", "c", "b", "a"], ["b", "c", "c", "b", "a", "note"]), ["", "b", "c", "c", "b", "a note"]);
});

test("what cannot be corrected safely is refused, never half done", async () => {
  const bytes = pdf(legacy("language", "limon"), { font: "ABCDEF+LimonS1" }), d = await open(bytes), at = [{ page: 1, runs: [] }];
  const change = (from, to) => new Uint8Array(Buffer.from(latin(bytes).replace(from, to), "latin1"));
  await assert.rejects(W.correct(change("/Root 1 0 R", "/Root 1 0 R /Encrypt 9 0 R"), at), e => e.kind === "encrypted");
  await assert.rejects(W.correct(change(/startxref\n\d+/, "startxref\n7"), at), e => e.kind === "damaged");
  await assert.rejects(W.correct(bytes.slice(0, 200), at), e => e.kind === "damaged");
  await assert.rejects(W.correct(bytes, at, { pageCount: 4 }), e => e.kind === "damaged");
  // The copy is read back before it is handed over: one that says something else is not.
  const real = W.correct;
  W.correct = (b, pages, o) => real(b, pages.map(p => ({ ...p, runs: p.runs.map(r => ({ ...r, text: r.text.slice(1) })) })), o);
  try { await assert.rejects(d.correct(), e => e.kind === "check"); } finally { W.correct = real; }
});

test("stray bytes before the header, and a sign drawn apart from its letter", async () => {
  const bytes = pdf(legacy("language", "limon"), { font: "ABCDEF+LimonS1" });
  for (const junk of ["\ufeff  \n", "x".repeat(300)]) {
    const odd = new Uint8Array(Buffer.concat([Buffer.from(junk), Buffer.from(bytes)])), copy = await (await open(odd)).correct();
    assert.deepEqual(copy.slice(0, odd.length), odd);
    assert.equal((await said(copy)).map(p => p.text).join(""), KH.language);
  }
  // The vowel sign of the first letter in another font, over it.
  const two = packed(`BT /F 12 Tf 60 700 Td ${hex("k")} Tj /G 12 Tf ${hex("I")} Tj /F 12 Tf ${hex("  " + legacy("language", "limon"))} Tj ET`, { fonts: "/F 5 0 R/G<</Type/Font/Subtype/Type1/BaseFont/BCDEFG+LimonS2/Encoding/WinAnsiEncoding>>" });
  const d = await open(two), runs = [];
  assert.ok(d.pieces.length > 2, "the sign is a piece of its own");
  const real = W.correct;
  W.correct = (b, pages, o) => { runs.push(...pages[0].runs); return real(b, pages, o); };
  try { await d.correct(); } finally { W.correct = real; }
  assert.ok(runs.every(r => !/^[\u17b4-\u17d3]/.test(r.text)), JSON.stringify(runs.map(r => r.text)));
});

test("the drawing runs as it did, whatever states the page leaves open or closes too often", async () => {
  const line = `BT /F 24 Tf 200 1000 Td ${hex(legacy("language", "limon"))} Tj ET`;
  for (const content of [`0.5 0 0 0.5 0 0 cm q Q Q ${line}`, `0.5 0 0 0.5 0 0 cm q ${line}`, `q 0.5 0 0 0.5 0 0 cm q ${line}`, `/Span <<>> BDC 0.5 0 0 0.5 0 0 cm ${line} EMC EMC`]) {
    const bytes = packed(content), copy = await (await open(bytes)).correct(), back = await said(copy), added = latin(copy.slice(bytes.length));
    assert.deepEqual([back[0].text, back[0].at.slice(4)], [KH.language, [100, 500]], content.slice(0, 30));
    // One stream stands before the page's own, and nothing after it.
    assert.match(added, /\/Contents \[\d+ 0 R 4 0 R\]/);
  }
});

test("a page corrected before can be corrected again, and emptied", async () => {
  const bytes = pdf([legacy("language", "limon"), legacy("school", "limon")], { font: "ABCDEF+LimonS1" });
  const once = await (await open(bytes)).correct(), d = await open(once), rows = d.convert().split("\n");
  assert.deepEqual(rows, [KH.language, KH.school]);
  const twice = await d.correct([KH.temple, rows[1]].join("\n"));
  assert.deepEqual((await said(twice)).map(p => [p.page, p.text]), [[1, KH.temple], [2, KH.school]]);
  assert.ok((await d.correct("")).length > once.length);
  // Signs that show nothing, and a word longer than its page, are no reason to refuse.
  for (const text of ["កខ\u00ad\u200e\u200fគ", "ក".repeat(1500)]) assert.ok(await d.correct([text, rows[1]].join("\n")));
});

test("names with escapes, a font the file does not hold, and counts no file could have", async () => {
  const khmer = `BT /F 12 Tf 60 700 Td ${hex(legacy("language", "limon"))} Tj ET`, plainPDF = pdf(legacy("language", "limon"), { font: "ABCDEF+LimonS1" });
  const swap = (b, from, to) => { assert.ok(latin(b).includes(from) && to.length <= from.length, from); return new Uint8Array(Buffer.from(latin(b).replace(from, to.padEnd(from.length)), "latin1")); };
  // /Contents spelled with an escape is still the drawing of the page.
  const odd = swap(plainPDF, "/Resources << /Font << /F 3 0 R >> >> /Contents ", "/Resources <</Font<</F 3 0 R>>>> /Con#74ents "), copy = await (await open(odd)).correct();
  const added = latin(copy.slice(odd.length));
  assert.equal((added.match(/\/Con(?:t|#74)ents/g) || []).length, 1);
  assert.match(added, /\/Contents \[\d+ 0 R \d+ 0 R\]/);
  const composite = packed(khmer, { fonts: "/F 5 0 R/T<</Type/Font/Subtype/Type0/BaseFont/Arial/Encoding/Identity-H/DescendantFonts[<</Type/Font/Subtype/CIDFontType2/BaseFont/Arial/FontDescriptor<</Type/FontDescriptor/FontName/Arial/Flags 4>>>>]>>" });
  await assert.rejects((await open(composite)).correct(), e => e.kind === "font");
  const bytes = packed(khmer), at = [{ page: 1, runs: [] }];
  await assert.rejects(W.correct(packed(khmer, { count: 1e13 }), at), e => e.kind === "damaged");
  await assert.rejects(W.correct(swap(bytes, "/W[1 2 1]", "/W[0 0 0]"), at), e => e.kind === "damaged");
});

test("clusters keep the spoken order in one code each", () => {
  assert.deepEqual(W.clusters("ខ្មែរ ស្រ្តី a\u0301!"), ["ខ្មែ", "រ", " ", "ស្រ្តី", " ", "a\u0301", "!"]);
});
