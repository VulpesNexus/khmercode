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

// A plain PDF with two fonts whose widths are given: in G the letter A has none; in H each letter has half its size.
function plainPDF(content) {
  const widths = zero => Array.from({ length: 95 }, (_, i) => zero && i === 33 ? 0 : 500).join(" ");
  const font = (n, zero) => `<</Type/Font/Subtype/TrueType/BaseFont/${n}/FirstChar 32/LastChar 126/Widths[${widths(zero)}]/Encoding/WinAnsiEncoding>>`;
  const objects = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Count 1/Kids[3 0 R]>>", "<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</G 5 0 R/H 6 0 R>>>>>>",
    `<</Length ${content.length}>>\nstream\n${content}\nendstream`, font("ABCDEF+Odd", true), font("ABCDEF+Even", false)];
  let file = "%PDF-1.4\n", rows = "";
  objects.forEach((o, i) => { rows += String(file.length).padStart(10, "0") + " 00000 n \n"; file += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  return new Uint8Array(Buffer.from(`${file}xref\n0 7\n0000000000 65535 f \n${rows}trailer\n<</Size 7/Root 1 0 R>>\nstartxref\n${file.length}\n%%EOF\n`, "latin1"));
}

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

// What a correction adds: the page's instructions without its text, and the text of each glyph.
function cells(copy, from) {
  const s = latin(copy.slice(from)), all = [...s.matchAll(/\d+ 0 obj\n<<([^\n]*)\/Length (\d+)>>\nstream\n/g)].filter(m => !m[1].includes("/Type /XRef")).map(m => { const at = from + m.index + m[0].length; return [m[1], zlib.inflateSync(copy.slice(at, at + +m[2])).toString("latin1")]; });
  return { page: all.filter(x => x[0].includes("/KhmercodeDrawing")).map(x => x[1]), glyphs: all.map(x => x[1]).filter(x => x.startsWith("0 0 d0\n")).map(x => x.slice(x.indexOf("0 G\n") + 4, x.lastIndexOf("EMC"))) };
}
const tight = s => s.replace(/\s+/g, " ").trim();

test("a corrected page holds one text: nothing of the old one is left to select, not even a blank", async () => {
  const line = k => hex(legacy(k, "limon")), bytes = packed(`BT /F 12 Tf 60 700 Td ${line("language")} Tj 0 -20 Td ${hex("   ")} Tj 0 -20 Td ${line("school").slice(0, -1)}20202020> Tj ET /X Do`, { more: [`BT /G 9 Tf 60 500 Td ${line("temple")} Tj ET`] });
  const copy = await (await open(bytes)).correct(), task = globalThis.pdfjsLib.getDocument({ data: copy.slice(), verbosity: 0 });
  const content = await (await (await task.promise).getPage(1)).getTextContent({ disableNormalization: true });
  await task.destroy();
  const items = content.items.filter(i => i.str), fonts = new Set(items.map(i => content.styles[i.fontName].sourceFont));
  assert.deepEqual([...fonts], ["KhmerLayer"]);
  // Three lines with words, none that ends in a space, and no line of spaces alone.
  assert.deepEqual(items.map(i => i.str).join("|").replace(/\| \|/g, " "), [KH.language, KH.school, KH.temple].join("|"));
  // A readable text given beside the old drawing would be read by the viewers that look into a pattern.
  const spelled = packed(`/Span <</ActualText (old)>> BDC BT /F 12 Tf 60 700 Td ${line("language")} Tj ET EMC`), { glyphs } = cells(await (await open(spelled)).correct(), spelled.length);
  assert.deepEqual([glyphs.length, glyphs[0].includes("BDC"), glyphs[0].includes("EMC")], [1, false, false]);
});

test("a page's instructions are unpacked whole, whatever packs them, or the file is refused", async () => {
  const content = `BT /F 12 Tf 60 700 Td ${hex(legacy("language", "limon"))} Tj ET`, raw = Buffer.from(content, "latin1");
  const a85 = b => { let o = ""; for (let i = 0; i < b.length; i += 4) { const g = b.subarray(i, i + 4), v = [0, 1, 2, 3].reduce((n, k) => n * 256 + (g[k] || 0), 0); let t = ""; for (let k = 4, x = v; k >= 0; k--) { t = String.fromCharCode(x % 85 + 33) + t; x = Math.floor(x / 85); } o += v === 0 && g.length === 4 ? "z" : t.slice(0, g.length + 1); } return Buffer.from(o + "~>", "latin1"); };
  const lzw = b => { let bits = "", size = 9, dict = new Map(), next = 258, w = ""; const put = n => { bits += n.toString(2).padStart(size, "0"); }, of = s => s.length === 1 ? s.charCodeAt(0) : dict.get(s); put(256); for (const c of b.toString("latin1")) { if (w && !dict.has(w + c)) { put(of(w)); dict.set(w + c, next++); if (next + 1 > 1 << size && size < 12) size++; w = c; } else w += c; } put(of(w)); next++; if (next + 1 > 1 << size && size < 12) size++; put(257); return Buffer.from(bits.padEnd(Math.ceil(bits.length / 8) * 8, "0").match(/.{8}/g).map(x => parseInt(x, 2))); };
  const run = b => Buffer.concat([...Array.from({ length: Math.ceil(b.length / 128) }, (_, i) => { const c = b.subarray(i * 128, i * 128 + 128); return Buffer.concat([Buffer.from([c.length - 1]), c]); }), Buffer.from([128])]);
  const make = (data, dict) => { const base = pdf("x", { font: "ABCDEF+LimonS1" }), s = latin(base), at = s.indexOf("5 0 obj"), old = s.slice(at, s.indexOf("endobj", at)), body = `5 0 obj\n<<${dict}/Length ${data.length}>>\nstream\n${data.toString("latin1")}\nendstream\n`;
    const grown = s.slice(0, at) + body + s.slice(at + old.length); return new Uint8Array(Buffer.from(grown.replace(/startxref\n\d+/, "startxref\n" + grown.lastIndexOf("xref\n0 ")), "latin1")); };
  for (const [name, data, dict] of [["none", raw, ""], ["hex", Buffer.from(raw.toString("hex") + ">"), "/Filter/ASCIIHexDecode"], ["base 85 and Flate", a85(zlib.deflateSync(raw)), "/Filter[/ASCII85Decode/FlateDecode]"],
    ["LZW", lzw(raw), "/Filter/LZWDecode"], ["run length", run(raw), "/Filter/RunLengthDecode"], ["Flate with stray bytes", Buffer.concat([zlib.deflateSync(raw), Buffer.from("\r\n\n")]), "/Filter/FlateDecode"]]) {
    const bytes = make(data, dict), copy = await (await open(bytes)).correct();
    assert.equal(tight(cells(copy, bytes.length).glyphs[0]), tight(content), name);
  }
  // A stream cut short would lose part of the drawing.
  const cut = make(zlib.deflateSync(Buffer.from(content + " 0 0 5 5 re f".repeat(400), "latin1")).subarray(0, 90), "/Filter/FlateDecode");
  await assert.rejects(W.correct(cut, [{ page: 1, runs: [] }]), e => e.kind === "damaged");
});

test("the drawing runs as it did, whatever states the page leaves open or closes too often", async () => {
  const line = `BT /F 24 Tf 200 1000 Td ${hex(legacy("language", "limon"))} Tj ET`;
  for (const content of [`0.5 0 0 0.5 0 0 cm q Q Q ${line}`, `0.5 0 0 0.5 0 0 cm q ${line}`, `q 0.5 0 0 0.5 0 0 cm q ${line}`, `/Span <<>> BDC 0.5 0 0 0.5 0 0 cm ${line} EMC EMC`]) {
    const bytes = packed(content), copy = await (await open(bytes)).correct(), back = await said(copy), added = latin(copy.slice(bytes.length));
    assert.deepEqual([back[0].text, back[0].at.slice(4)], [KH.language, [100, 500]], content.slice(0, 30));
    // The text alone goes into the glyph. A Q or an EMC that closes nothing stays on the page.
    const { glyphs } = cells(copy, bytes.length);
    assert.equal(glyphs.length, 1);
    assert.ok(tight(glyphs[0]).includes(tight(line)));
    assert.ok(!/\bEMC\b/.test(glyphs[0]) && (glyphs[0].match(/\bQ\b/g) || []).length <= (glyphs[0].match(/\bq\b/g) || []).length, glyphs[0]);
    assert.match(added, /\/Contents \[\d+ 0 R \d+ 0 R\]/);
  }
});

test("the text alone leaves the page: the rest stays as it is, in its order, and each run keeps its state", () => {
  const show = i => `<${i}> `, split = (s, about = () => ({})) => { const { page, pieces } = W.apart(bytesOf(s), about, show); return [tight(page), ...pieces.map(([st, parts]) => [tight(st), tight(parts.map(latin).join(""))])]; };
  const bytesOf = s => new Uint8Array(Buffer.from(s, "latin1"));
  // A box over a first text, and a second text over the box.
  assert.deepEqual(split("1 0 0 rg BT /F 9 Tf (a) Tj ET 0 0 5 5 re f 0 g BT 2 Tc (b) Tj ET"),
    ["1 0 0 rg <0> 0 0 5 5 re f 0 g <1>", ["1 0 0 rg", "BT /F 9 Tf (a) Tj ET"], ["/F 9 Tf 0 g", "BT 2 Tc (b) Tj ET"]]);
  // Text between lines that change nothing is one run. A group with no drawing goes with it, and one that draws is opened.
  assert.deepEqual(split("BT (a) Tj ET q 0 0 9 9 re W n BT (b) Tj ET Q BT (c) Tj ET"), ["<0>", ["", "BT (a) Tj ET q 0 0 9 9 re W n BT (b) Tj ET Q BT (c) Tj ET"]]);
  assert.deepEqual(split("q 2 0 0 2 0 0 cm 3 w BT (a) Tj ET 0 0 m 9 9 l S Q BT (b) Tj ET"), ["q 2 0 0 2 0 0 cm 3 w <0> 0 0 m 9 9 l S Q <1>", ["3 w", "BT (a) Tj ET"], ["", "BT (b) Tj ET"]]);
  // Colors set in a text go on after it. A color space goes with its color, and falls with it.
  assert.deepEqual(split("/C cs 1 scn BT 0.5 g (a) Tj ET 0 0 1 1 re f BT (b) Tj ET").at(-1), ["0.5 g", "BT (b) Tj ET"]);
  assert.deepEqual(split("BT 0.5 g (a) Tj 3 2 (c) \" 0 -7 TD ET 0 0 1 1 re f BT (b) Tj ET"), ["<0> 0.5 g 0 0 1 1 re f <1>", ["", "BT 0.5 g (a) Tj 3 2 (c) \" 0 -7 TD ET"], ["0.5 g 3 Tw 2 Tc 7 TL", "BT (b) Tj ET"]]);
  // Forms that show text go into the glyph, others stay. An inline image can hold any bytes.
  const about = (kind, name) => ({ text: name === "T" });
  assert.deepEqual(split("/T Do /P Do /T Do", about), ["<0> /P Do <1>", ["", "/T Do"], ["", "/T Do"]]);
  assert.deepEqual(split("BI /W 9 ID ab EI \x01\x02BT (x) Tj ET 123456789012\nEI BT (b) Tj ET                          "), ["BI /W 9 ID ab EI \x01\x02BT (x) Tj ET 123456789012 EI <0>", ["", "BT (b) Tj ET"]]);
  // Layers that can be hidden keep their marks, on the page and in the glyph. Other marks stay on the page.
  assert.deepEqual(split("/P <</MCID 0>> BDC BT (a) Tj ET EMC /OC /L BDC BT (b) Tj ET EMC"), ["/P <</MCID 0>> BDC <0> EMC /OC /L BDC <1> EMC", ["", "BT (a) Tj ET"], ["", "/OC /L BDC BT (b) Tj ET EMC"]]);
  // What cannot be taken apart is said to be so.
  const masked = (kind, name) => kind === "gs" ? { mask: name === "M" } : {};
  assert.deepEqual(split("/M gs 0 0 1 1 re f /N gs BT (a) Tj ET", masked), ["/M gs 0 0 1 1 re f /N gs <0>", ["/M gs /N gs", "BT (a) Tj ET"]]);
  assert.deepEqual(split("Q BT (a) Tj ET Q BT (b) Tj ET"), ["Q <0> Q <1>", ["", "BT (a) Tj ET"], ["", "BT (b) Tj ET"]]);
  for (const [s, f] of [["BT 0 0 1 1 re f (a) Tj ET"], ["BT 7 Tr (a) Tj ET 0 0 9 9 re f"], ["/M gs 0 0 1 1 re f BT (a) Tj ET", masked], ["BT (a) Tj"], ["(a) Tj"], ["1 0 0 oops"], ["0 0 m BT ET"]]) assert.throws(() => split(s, f), undefined, s);
});

test("the state of a text is read from the operands, whatever stands between them", () => {
  const bytesOf = s => new Uint8Array(Buffer.from(s, "latin1")), split = (s, about = () => ({})) => { const { page, pieces } = W.apart(bytesOf(s), about, i => `<${i}> `); return [tight(page), ...pieces.map(([st, parts]) => [tight(st), tight(parts.map(latin).join(""))])]; };
  const last = (s, about) => split(s, about).at(-1)[0], box = " 0 0 1 1 re f BT (b) Tj ET";
  // A color given after rg speaks of the space of rg. Comments and tight spacing change nothing.
  assert.equal(last("1 0 0 rg 0 .6 0 sc" + box), "1 0 0 rg 0 .6 0 sc");
  assert.equal(last("0 0 .5 .5 k 0 1 1 0 sc 1 g" + box), "1 g");
  assert.equal(last('BT 3 2(Quote)" 0 % down\n-7 TD ET' + box), "3 Tw 2 Tc 7 TL");
  assert.throws(() => split("BT % a note\n7 % seven\nTr (a) Tj ET" + box));
  // Names that stand for nothing: a page passes over them, and a glyph would be lost with them.
  const gone = (kind, name) => name === "Gone" ? null : {};
  assert.deepEqual(split("/Gone gs /Gone cs BT /Gone gs (a) Tj ET /Gone Do BT (b) Tj ET", gone), ["/Gone gs /Gone cs <0> /Gone gs /Gone Do", ["", "BT (a) Tj ET BT (b) Tj ET"]]);
  assert.deepEqual(split("/OC /Gone BDC BT (a) Tj ET EMC", gone)[1], ["", "BT (a) Tj ET"]);
  assert.deepEqual(split("/O#43 % layer\n/L BDC BT (a) Tj ET EMC")[1], ["", "/O#43 /L BDC BT (a) Tj ET EMC"]);
  // A pattern lies on the page: once the page has moved, the text in it cannot be taken out.
  assert.equal(split("/Pattern cs /P scn BT (a) Tj ET").length, 2);
  assert.throws(() => split("2 0 0 2 0 0 cm /Pattern cs /P scn BT (a) Tj ET"));
  assert.throws(() => split("2 0 0 2 0 0 cm /F Do", () => ({ text: true, pattern: true })));
  assert.equal(split("2 0 0 2 0 0 cm /Pattern cs /P scn 0 g BT (a) Tj ET").length, 2);
  // Inline images end where instructions go on, with or without a space before EI, and whatever their data holds.
  for (const image of ["BI /W 2 /H 2 /CS /G /BPC 8 /F /AHx ID 01020304>EI", "BI /W 9 /H 1 /CS /G /BPC 8 ID EI 0 g f  EI", "BI /W 8 /H 2 /IM true ID ab EI", "BI /W 1 /H 1 /F /Fl ID x EI \x01\x02 EI"])
    assert.deepEqual(split(`${image} Q 1 0 0 rg ${image}\n% \xe9\xe8\nBT (a) Tj ET`).slice(1), [["1 0 0 rg", "BT (a) Tj ET"]], image);
});

test("instructions made to waste time or memory are refused soon", () => {
  const go = s => { const t = performance.now(); try { W.apart(new Uint8Array(Buffer.from(s, "latin1")), () => ({}), i => `<${i}> `); } catch { /* refused */ } return performance.now() - t; };
  const n = 2000;
  for (const s of ["BT " + "(" + "a ".repeat(200000) + ") Tj 0 1 TD ET 0 0 1 1 re f BT (b) Tj ET", "/OC /L BDC ".repeat(n) + "BT (a) Tj ET 0 0 1 1 re f ".repeat(n), Array.from({ length: 8000 }, (_, i) => `/G${i} gs BT (a) Tj ET 0 0 1 1 re f`).join(" "),
    "q ".repeat(100000) + "BT (a) Tj ET", "[".repeat(100000) + "BT (a) Tj ET", "BI /W 1 /H 1 ID " + "EI ".repeat(50000), "0 0 m ".repeat(100000)]) assert.ok(go(s) < 4000, s.slice(0, 20));
});

test("the layer has one code for each character, and each cluster stands where it was typed", async () => {
  const bytes = pdf(legacy("school", "limon") + "      ", { font: "ABCDEF+LimonS1" }), d = await open(bytes), copy = await d.correct(), [back] = await said(copy), [from] = d.pieces;
  // The codes are the characters themselves: a viewer that shares the box of a code among the letters it stands for has nothing to share.
  const map = latin(copy.slice(bytes.length)).match(/\/ToUnicode (\d+) 0 R[^]*?$/g).at(-1), layer = [...latin(copy.slice(bytes.length)).matchAll(/\d+ 0 obj\n<<([^\n]*)\/Length (\d+)>>\nstream\n/g)].filter(m => m[1].includes("KhmercodeLayer"))[0];
  assert.ok(map);
  const at = bytes.length + layer.index + layer[0].length, ops = zlib.inflateSync(copy.slice(at, at + +layer[2])).toString("latin1");
  assert.equal(Buffer.from((ops.match(/<([0-9A-F]+)>/g) || []).join("").replace(/[<>]/g, ""), "hex").swap16().toString("utf16le"), KH.school);
  // Each cluster begins at a key of the original, one after the other, and the last ends with the text and not with its spaces.
  let k = 0, x = -Infinity;
  for (const c of W.clusters(back.text)) { if (c.trim()) { const here = back.at[4] + back.xs[k]; assert.ok(from.xs.some(v => Math.abs(from.at[4] + v - here) < 0.2), c + " at " + here); assert.ok(here > x); x = here; } k += c.length; }
  const ends = [back.at[4] + back.width, from.at[4] + from.marks.findLast(m => m[0] < legacy("school", "limon").length)[2]];
  assert.ok(Math.abs(ends[0] - ends[1]) < 0.3, ends.join(" "));
});

test("a word printed twice in one place is written once, and one printed twice in two places twice", async () => {
  const k = hex(legacy("temple", "limon")), bytes = packed(`BT /F 12 Tf 60 700 Td ${k} Tj ET BT /F 12 Tf 60.2 700 Td ${k} Tj ET BT /F 12 Tf 60 600 Td ${k} Tj ET`);
  assert.deepEqual((await said(await (await open(bytes)).correct())).map(p => [p.text, Math.round(p.at[5])]), [[KH.temple, 700], [KH.temple, 600]]);
});

// What the layer of a page writes: the text of each piece, with where it begins and ends along the line.
function layerOf(copy) {
  const raw = Buffer.from(copy), out = [];
  let code = "";
  for (let at = raw.indexOf("stream"); at >= 0 && !code; at = raw.indexOf("stream", at + 6)) {
    const from = at + (raw[at + 6] === 13 ? 8 : 7), end = raw.indexOf("endstream", from), data = raw.subarray(from, end < 0 ? undefined : end);
    let text = data.toString("latin1");
    try { text = zlib.inflateSync(data, { finishFlush: zlib.constants.Z_SYNC_FLUSH }).toString("latin1"); } catch { /* not packed */ }
    if (/\/KcLayer \S+ Tf/.test(text)) code = text;
  }
  layerOf.sizes = [...code.matchAll(/\/KcLayer (\S+) Tf/g)].map(m => +m[1]);
  let size = 0, wide = 1, x = 0;
  for (const [, tf, tm, tz, tj] of code.matchAll(/\/KcLayer (\S+) Tf|\S+ \S+ \S+ \S+ (\S+) \S+ Tm|(\S+) Tz|<([0-9A-F]+)> Tj/g)) {
    if (tf) size = +tf; else if (tm) x = +tm; else if (tz) wide = tz / 100;
    else { const t = tj.match(/.{4}/g).map(h => String.fromCharCode(parseInt(h, 16))).join(""), w = [...t].filter(c => !/[\p{Mn}\p{Cf}]/u.test(c)).length * size * 0.5 * wide; out.push({ text: t, from: x, to: x + w }); x += w; }
  }
  return out;
}

test("a letter before a gap ends where it is printed, and what follows the gap starts afresh", async () => {
  // Two words 300 points apart, as a header or a tab sets them.
  const k = hex(legacy("temple", "limon")), bytes = packed(`BT /F 12 Tf 60 700 Td [${k} -25000 ${k}] TJ ET`);
  const layer = layerOf(await (await open(bytes)).correct()).filter(p => p.text.trim());
  assert.ok(layer.every(p => p.to - p.from < 24), JSON.stringify(layer.filter(p => p.to - p.from >= 24)));
  assert.ok(layer.some(p => p.from > 360));
});

test("a dot of one point before a line does not make its selection a hair high", async () => {
  const k = legacy("temple", "limon"), bytes = packed(`BT /F 1 Tf 1 0 0 1 60 700 Tm (.) Tj 20 0 0 20 60.3 700 Tm ${hex(k)} Tj ET`);
  layerOf(await (await open(bytes)).correct());
  assert.deepEqual([...new Set(layerOf.sizes)], [20]);
});

test("words are matched by the keys that give a space, not by the space bar", async () => {
  // In this layout the space bar gives a break with no width between Khmer letters, and another key gives the space. Both
  // sides then count two words, and not the same two: a whole phrase stood on the place of one word.
  const k = K.toLegacy("អង្គរវត្ត", "abc-zwsp"), hexed = t => "<" + Buffer.from(t, "latin1").toString("hex") + ">";
  const bytes = pdf(`${hexed(k)} Tj 150 0 Td ${hexed(" " + k + ".4")} Tj`, { font: "ABCDEF+ABC-FANCY-06A", marked: true });
  const d = await open(bytes), layer = layerOf(await d.correct()).filter(p => p.text.trim());
  assert.equal(d.pieces[0].text, k + " " + k + ".4");
  const at = layer.map(p => p.from), firsts = [50, 200].map(x => at.some(v => Math.abs(v - x) < 6));
  assert.deepEqual(firsts, [true, true], JSON.stringify(layer));
  assert.ok(layer.every(p => p.to - p.from < 30), JSON.stringify(layer));
});

test("the dots of a leader stay, however close a narrow font sets them", async () => {
  // Real files set them 0.098 of the letter size apart.
  const dots = Array(9).fill("(.)").join(" 180 "), bytes = packed(`BT /F 12 Tf 60 700 Td ${hex(legacy("temple", "limon"))} Tj ET BT /F 12 Tf 60 600 Td [${dots}] TJ ET`);
  assert.equal((await open(bytes)).pieces.map(p => p.text).join("").trimEnd(), legacy("temple", "limon") + ".".repeat(9));
});

test("a page that cannot be taken apart goes whole into one glyph", async () => {
  const content = `0 0 1 rg 60 600 90 20 re f BT /F 12 Tf 60 700 Td ${hex(legacy("language", "limon"))} Tj ET 1 2 oops`, bytes = packed(content), copy = await (await open(bytes)).correct(), { page, glyphs } = cells(copy, bytes.length);
  assert.deepEqual([glyphs.length, tight(glyphs[0]), page[0].includes(" re f")], [1, tight(content), false]);
  assert.equal((await said(copy)).map(p => p.text).join(""), KH.language);
});

test("compressed data with stray bytes is read to its end, and what is cut or changed is refused", async () => {
  for (const size of [0, 5, 70000, 1000000]) {
    const plain = Buffer.from(Array.from({ length: size }, (_, i) => (i * i >> 3) % 251 & (i % 7 ? 255 : 15)));
    for (const level of [0, 1, 9]) for (const strategy of [zlib.constants.Z_DEFAULT_STRATEGY, zlib.constants.Z_FIXED]) {
      const packed = zlib.deflateSync(plain, { level, strategy });
      for (const extra of ["", "\n", "\r\n\0stray"]) assert.ok(Buffer.from(await W.inflate(new Uint8Array(Buffer.concat([packed, Buffer.from(extra)])))).equals(plain), [size, level, strategy, extra].join());
      if (size) await assert.rejects(W.inflate(new Uint8Array(packed.subarray(0, packed.length - 6))), e => e.kind === "damaged");
    }
  }
  const changed = zlib.deflateSync(Buffer.from("some text ".repeat(50))); changed[changed.length - 1] ^= 1;
  await assert.rejects(W.inflate(new Uint8Array(changed)), e => e.kind === "damaged");
});

test("what another program adds to a corrected copy is kept when it is corrected again", async () => {
  const once = await (await open(pdf(legacy("language", "limon"), { font: "ABCDEF+LimonS1" }))).correct(), s = latin(once), root = s.lastIndexOf("\n4 0 obj"), page = s.slice(root + 1, s.indexOf("endobj", root));
  // A box and a line of text, in a content stream after the others, by an update of the file.
  const more = "0 0 1 rg 60 600 90 20 re f BT /F 12 Tf 60 560 Td (Page 7) Tj ET", n = +s.match(/\/Size (\d+)[^]*?$/)[1] + 200;
  let body = `\n${n} 0 obj\n<</Length ${more.length}>>\nstream\n${more}\nendstream\nendobj\n`; const at = [once.length + 1, once.length + body.length];
  body += page.replace(/\/Contents \[([^\]]*)\]/, `/Contents [$1 ${n} 0 R]`).replace("/KcLayer", "/F 3 0 R /KcLayer") + "endobj\n";
  const start = once.length + body.length, last = +s.match(/startxref\n(\d+)\n%%EOF\n$/)[1];
  body += `xref\n4 1\n${String(at[1]).padStart(10, "0")} 00000 n \n${n} 1\n${String(at[0]).padStart(10, "0")} 00000 n \ntrailer\n<</Prev ${last} /Root 1 0 R /Size ${n + 1}>>\nstartxref\n${start}\n%%EOF\n`;
  const grown = new Uint8Array(Buffer.concat([Buffer.from(once), Buffer.from(body, "latin1")])), twice = await W.correct(grown, [{ page: 1, runs: [] }]), { page: [drawing], glyphs } = cells(twice, grown.length);
  assert.ok(drawing.includes("60 600 90 20 re f"));
  // The text drawn before, now a glyph in a glyph, and the added one.
  assert.ok(glyphs.some(g => /\/KcText0 1 Tf\s+<01> Tj/.test(g)) && glyphs.some(g => g.includes("(Page 7) Tj")));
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
  assert.ok(cells(copy, odd.length).glyphs[0].includes(" Tj"));
  // A font that viewers draw through its character map keeps it, and is drawn as before.
  const composite = packed(khmer, { fonts: "/F 5 0 R/T<</Type/Font/Subtype/Type0/BaseFont/Arial/Encoding/Identity-H/DescendantFonts[<</Type/Font/Subtype/CIDFontType2/BaseFont/Arial/FontDescriptor<</Type/FontDescriptor/FontName/Arial/Flags 4>>>>]>>" });
  assert.ok(await (await open(composite)).correct());
  const bytes = packed(khmer), at = [{ page: 1, runs: [] }];
  await assert.rejects(W.correct(packed(khmer, { count: 1e13 }), at), e => e.kind === "damaged");
  await assert.rejects(W.correct(swap(bytes, "/W[1 2 1]", "/W[0 0 0]"), at), e => e.kind === "damaged");
});

test("clusters keep the spoken order in one code each", () => {
  assert.deepEqual(W.clusters("ខ្មែរ ស្រ្តី a\u0301!"), ["ខ្មែ", "រ", " ", "ស្រ្តី", " ", "a\u0301", "!"]);
});

test("characters outside the first plane and breaks with no width survive in a copy, and in a copy of the copy", async () => {
  const d = await open(pdf(legacy("temple", "limon"), { font: "ABCDEF+LimonS1" }));
  await d.convertAsync();
  const text = "ផ្ទះ 😀 𝑥=𝑦2 ប៊\u200cីស\u200bក ក\u200b ខ";
  let copy = await d.correct(text);
  for (let round = 0; round < 2; round++) {
    const back = await open(copy);
    assert.equal(back.pieces.map(p => p.text).join("").trim(), text + (round ? " គ" : ""));
    if (!round) copy = await back.correct(text + " គ");
  }
  assert.ok(copy.length);
});

test("a subscript named as its plain letter stays beside the letter, and new text over old text is kept", async () => {
  // Font G gives the letter A no width, as a subscript whose map names the plain letter.
  const text = async content => (await open(plainPDF(content))).pieces.map(p => p.text).join("").replace(/\s+/g, " ").trim();
  assert.equal(await text("BT /G 12 Tf 60 700 Td (BAACB) Tj ET"), "BAACB");
  assert.equal(await text("BT /H 12 Tf 60 700 Td (Price 100 riel) Tj ET BT /H 12 Tf 60 700 Td (Price 150 riel) Tj ET"), "Price 100 riel 150");
  assert.equal(await text("BT /H 12 Tf 60 700 Td (Price 100 riel) Tj ET BT /H 12 Tf 60.1 700 Td (Price 100 riel) Tj ET"), "Price 100 riel");
  // Every letter twice, one print after the other, with a letter that is meant twice.
  assert.equal(await text("BT /H 12 Tf 60 700 Td " + [..."Coo"].map((c, i) => `1 0 0 1 ${60 + i * 6} 700 Tm (${c}) Tj 1 0 0 1 ${60.1 + i * 6} 700 Tm (${c}) Tj`).join(" ") + " ET"), "Coo");
});

test("the left part of a line drawn after its right part keeps its words whole", async () => {
  const k = hex(legacy("temple", "limon")), bytes = packed(`BT /F 12 Tf 1 0 0 1 350 700 Tm ${k} Tj 1 0 0 1 60 700 Tm ${k} Tj ET`);
  const layer = layerOf(await (await open(bytes)).correct()), left = layer.filter(p => p.from < 345), right = layer.filter(p => p.from >= 345);
  assert.equal(left.map(p => p.text).join("").trim(), KH.temple); assert.equal(right.map(p => p.text).join("").trim(), KH.temple);
  for (const part of [left, right]) assert.ok(part.every((p, i) => !i || Math.abs(p.from - part[i - 1].to) < 0.5), JSON.stringify(part));
});

test("text that turns in the middle of a run begins a new one", async () => {
  const k = hex(legacy("temple", "limon")), d = await open(packed(`BT /F 12 Tf 0 1 -1 0 100 300 Tm ${k} Tj 0 -1 1 0 200 600 Tm ${k} Tj ET`));
  assert.deepEqual(d.pieces.filter(p => p.text.trim()).map(p => p.at.slice(0, 2).map(Math.sign).map(v => v + 0)), [[0, 1], [0, -1]]);
});

test("a font drawn on 2,048 units is measured as it is printed", async () => {
  // A CFF font of 67 empty glyphs with a matrix of its own. PDF.js gave up on it where Math.sumPrecise is missing, and
  // took its letters for twice as wide.
  const index = list => list.length ? Buffer.concat([Buffer.from([list.length >> 8, list.length & 255, 1]), Buffer.from([1, ...list.map((b, i) => 1 + list.slice(0, i + 1).reduce((n, x) => n + x.length, 0))]), ...list]) : Buffer.from([0, 0]);
  const real = Buffer.from("1ea00048828125ff", "hex"), int = v => Buffer.from([29, v >>> 24, v >> 16 & 255, v >> 8 & 255, v & 255]), zero = Buffer.from([139]);
  const top = at => Buffer.concat([real, zero, zero, real, zero, zero, Buffer.from([12, 7]), int(at), Buffer.from([17]), int(0), int(at), Buffer.from([18])]);
  const build = at => Buffer.concat([Buffer.from([1, 0, 4, 1]), index([Buffer.from("Units")]), index([top(at)]), index([]), index([]), index(Array(67).fill(Buffer.from([14])))]);
  const size = build(0).length - index(Array(67).fill(Buffer.from([14]))).length, cff = build(size);
  const objects = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Count 1/Kids[3 0 R]>>",
    "<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</U 5 0 R/F 8 0 R>>>>>>",
    "BT /U 10 Tf 60 700 Td (abcdefgh) Tj ET BT /F 12 Tf 60 600 Td " + hex(legacy("temple", "limon")) + " Tj ET",
    "<</Type/Font/Subtype/Type1/BaseFont/ABCDEF+Units/FirstChar 97/LastChar 122/Widths[" + Array(26).fill(500).join(" ") + "]/FontDescriptor 6 0 R/Encoding/WinAnsiEncoding>>",
    "<</Type/FontDescriptor/FontName/ABCDEF+Units/Flags 32/FontBBox[0 0 500 700]/ItalicAngle 0/Ascent 700/Descent 0/CapHeight 700/StemV 80/FontFile3 7 0 R>>",
    cff, "<</Type/Font/Subtype/Type1/BaseFont/ABCDEF+LimonS1/Encoding/WinAnsiEncoding>>"];
  const parts = [Buffer.from("%PDF-1.4\n")], places = [];
  let length = parts[0].length;
  objects.forEach((o, i) => {
    places.push(length);
    const data = Buffer.from(o), kind = i === 6 ? "/Subtype/Type1C" : "", body = i === 3 || i === 6 ? [Buffer.from(`<<${kind}/Length ${data.length}>>\nstream\n`), data, Buffer.from("\nendstream")] : [data];
    const b = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`), ...body, Buffer.from("\nendobj\n")]); parts.push(b); length += b.length;
  });
  const bytes = new Uint8Array(Buffer.concat([...parts, Buffer.from("xref\n0 9\n0000000000 65535 f \n" + places.map(p => String(p).padStart(10, "0") + " 00000 n \n").join("") + `trailer\n<</Size 9/Root 1 0 R>>\nstartxref\n${length}\n%%EOF\n`)]));
  const piece = (await open(bytes)).pieces.find(p => p.text.startsWith("abc"));
  assert.equal(Math.round(piece.width), 40);
});
