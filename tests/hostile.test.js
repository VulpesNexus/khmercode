// Files made to hang or crash a reader, and what a reader must not show or lose. Each has to end, and soon.
const test = require("node:test"), assert = require("node:assert/strict"), zlib = require("node:zlib");
const K = require("../js/khmercode.js"), D = require("../js/documents.js"), Zip = require("../js/zip.js"), W = require("../js/pdf-write.js"), Latin = require("../js/latin.js");
const { KH, legacy } = require("./fixtures.js");
for (const f of ["layouts", "names", "model", "words"]) require("../data/" + f + ".js");

const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"';
const word = (body, name = "word/document.xml") => Zip.make([[name, `<?xml version="1.0"?><w:document ${NS}><w:body>${body}</w:body></w:document>`]]);
const run = (text, more = "", font = "Arial") => `<w:r><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}"/>${more}</w:rPr><w:t xml:space="preserve">${text}</w:t></w:r>`;
const quick = async (ms, work) => { const t = Date.now(), out = await work(); assert.ok(Date.now() - t < ms, `took ${Date.now() - t} ms`); return out; };
const refused = kind => e => { assert.equal(e.kind, kind, e.message); return true; };

test("XML that never ends what it begins is refused at once", async () => {
  for (const open of ["<!--", "<?", "<![CDATA[", "<!DOCTYPE"]) {
    const bytes = await Zip.make([["word/document.xml", open.repeat(262144)]]);
    await quick(3000, () => assert.rejects(D.open(K, bytes, "a.docx"), refused("corrupt")));
  }
  // What ends is read as before: comments and instructions show nothing, and a stray < is text.
  const d = await D.open(K, await word(`<!-- a > b --><?x y?><w:p>${run("One")}<!-- <w:t>no</w:t> -->${run(" two")}</w:p>`), "a.docx");
  assert.equal(d.convert(), "One two");
});

test("a package that unpacks to too much is refused before it fills the memory", async () => {
  // 300 MB of spaces, whatever the size the file claims for them.
  const packed = zlib.deflateRawSync(Buffer.alloc(300 * 1024 * 1024, 32)), name = Buffer.from("word/document.xml");
  for (const claimed of [300 * 1024 * 1024, 1000]) {
    const head = Buffer.alloc(30), central = Buffer.alloc(46), end = Buffer.alloc(22);
    head.writeUInt32LE(0x04034b50); head.writeUInt16LE(8, 8); head.writeUInt32LE(packed.length, 18); head.writeUInt32LE(claimed, 22); head.writeUInt16LE(name.length, 26);
    central.writeUInt32LE(0x02014b50); central.writeUInt16LE(8, 10); central.writeUInt32LE(packed.length, 20); central.writeUInt32LE(claimed, 24); central.writeUInt16LE(name.length, 28);
    const at = 30 + name.length + packed.length;
    end.writeUInt32LE(0x06054b50); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10); end.writeUInt32LE(46 + name.length, 12); end.writeUInt32LE(at, 16);
    await assert.rejects(D.open(K, new Uint8Array(Buffer.concat([head, name, packed, central, name, end])), "a.docx"), refused("limit"));
  }
});

test("a paragraph in very many runs, and text with a long gap, do not hold the page", async () => {
  const text = legacy("temple", "limon"), many = [...text.repeat(Math.ceil(30000 / text.length))].map(c => run(c.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), "", "Limon S1"));
  const d = await D.open(K, await word(`<w:p>${many.join("")}</w:p>`), "a.docx");
  let turns = 0;
  const count = setInterval(() => turns++, 0), out = await quick(30000, () => d.convertAsync());
  clearInterval(count);
  assert.ok(turns > 10, "the page was free " + turns + " times");
  assert.ok(out.startsWith(KH.temple.slice(0, 12)));
  await quick(3000, async () => Latin.verdict(K, "This is the heading of the report for the year x" + " ".repeat(150000) + "x " + text));
  await quick(3000, async () => K.joinLineEnds("a".repeat(200000) + " b", "limon", () => 0));
});

test("RTF nested without end is refused, and an unknown word of it says nothing", async () => {
  const rtf = s => new Uint8Array(Buffer.from("{\\rtf1\\ansi{\\fonttbl{\\f0 Arial;}}\\f0 " + s, "latin1"));
  await quick(3000, () => assert.rejects(D.open(K, rtf("{".repeat(3000000)), "a.rtf"), refused("limit")));
  for (const w of ["constructor", "toString", "valueOf"]) assert.equal((await D.open(K, rtf(`A\\${w} B}`), "a.rtf")).convert(), "AB");
  assert.equal((await D.open(K, rtf("One{\\deleted  gone} two}"), "a.rtf")).convert(), "One two");
});

test("a document reads as Word shows it, and is saved whole", async () => {
  const body = `<w:p>${run("The ")}<w:del w:id="1"><w:r><w:delText>cat</w:delText></w:r></w:del><w:ins w:id="2">${run("dog")}</w:ins>${run(" hidden", "<w:vanish/>")}${run(" e")}<w:r><w:noBreakHyphen/></w:r>${run("mail")}` +
    `<mc:AlternateContent><mc:Choice Requires="wps">${run(" box")}</mc:Choice><mc:Fallback>${run(" box")}</mc:Fallback></mc:AlternateContent></w:p><w:p>${run(legacy("temple", "limon"), "<w:vanish/>", "Limon S1")}${run(legacy("temple", "limon"), "", "Limon S1")}</w:p>`;
  for (const name of ["word/document.xml", "word/document2.xml"]) {
    const d = await D.open(K, await word(body, name), "a.docx");
    assert.equal(d.convert(), "The dog e\u2011mail box\n" + KH.temple);
    // Hidden and deleted text is kept, and converted where its font is.
    const out = new TextDecoder().decode(await Zip.read(await d.write()).get(name).data());
    assert.equal(out.split(KH.temple).length - 1, 2); assert.ok(out.includes("<w:delText>cat</w:delText>"));
  }
  // Plain text under a Word name is plain text.
  assert.equal(D.kindOf(new Uint8Array(Buffer.from("Just text.")), "a.doc"), "text");
});

test("streams of a PDF that unpack to too much are refused", async () => {
  // Run lengths: two bytes give 128. Their page is one content stream, unpacked when a copy is made.
  const body = Buffer.alloc(5 * 1024 * 1024); for (let i = 0; i < body.length; i += 2) { body[i] = 129; body[i + 1] = 32; }
  const parts = ["%PDF-1.4\n", "1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n", "2 0 obj\n<</Type/Pages/Count 1/Kids[3 0 R]>>\nendobj\n", "3 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<<>>/Contents 4 0 R>>\nendobj\n",
    `4 0 obj\n<</Length ${body.length}/Filter/RunLengthDecode>>\nstream\n`].map(s => Buffer.from(s));
  const at = [0]; for (const p of parts) at.push(at.at(-1) + p.length);
  const start = at[5] + body.length + 18, rows = [1, 2, 3, 4].map(i => String(at[i]).padStart(10, "0") + " 00000 n \n").join("");
  const pdf = Buffer.concat([...parts, body, Buffer.from("\nendstream\nendobj\n"), Buffer.from(`xref\n0 5\n0000000000 65535 f \n${rows}trailer\n<</Size 5/Root 1 0 R>>\nstartxref\n${start}\n%%EOF\n`)]);
  await assert.rejects(W.correct(new Uint8Array(pdf), [{ page: 1, runs: [] }]), refused("limit"));
});
