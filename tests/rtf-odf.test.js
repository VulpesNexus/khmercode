const test = require("node:test"), assert = require("node:assert/strict");
const K = require("../js/khmercode.js"), Zip = require("../js/zip.js"), D = require("../js/documents.js");
const { KH, legacy, rtfText, decodeText } = require("./fixtures.js");
const open = (bytes, name = "sample.rtf") => D.open(K, bytes, name, decodeText);
const bytes = src => Uint8Array.from(Buffer.from(src, "latin1"));
const text = doc => doc.pieces.map(p => p.text).join("");

test("RTF reads literal and escaped bytes by document, font and group, including the default font after plain", async () => {
  const src = bytes("{\\rtf1\\ansi\\ansicpg1251\\deff0{\\fonttbl{\\f0\\fcharset1 Arial;}{\\f1\\fcharset222 Tahoma;}" +
    "{\\f2\\fcharset204\\cpg1252 Georgia;}}\\f0 \\'c0\xc0{\\f1 \\'a1\xa1}{\\f2 \\'c0}\\'c0\\f1 \\'a2\\plain \\'c1}");
  const doc = await open(src);
  assert.equal(text(doc), "ААกกÀАขБ");
  for (const f of doc.fonts) f.layout = null;
  assert.deepEqual(await doc.write(), src);
  assert.equal(text(await open(bytes("{\\rtf1\\ansi\\ansicpg874 \\'a1}"))), "ก");
  assert.equal(text(await open(bytes("{\\rtf1\\ansi\\ansicpg1252{\\fonttbl{\\f0\\fcharset204 Arial;}}\\f0 \\'c0}"))), "А");
});

test("RTF joins multibyte escapes before decoding and counts fallback bytes before combining them", async () => {
  const doc = await open(bytes("{\\rtf1\\ansi\\ansicpg932 \\'82\xa0\\uc2\\u12354\\'82\\'a0\\'82\\'a2}"));
  assert.equal(text(doc), "ああい");
  assert.equal(text(await open(bytes("{\\rtf1\\ansi\\ansicpg932 \\'93\r\n\\'fa\\'96\n\\'7b}"))), "日本");
  const utf8 = await open(bytes("{\\rtf1\\ansi\\ansicpg65001 \\'e1\\'9e\\'80\\u6017?\\'e1\\'9e\\'82}"));
  assert.equal(text(utf8), "កខគ");
  assert.equal(text(await open(bytes("{\\rtf1\\ansi\\uc2\\u6016?{X}Y}"))), "កXY");
  assert.equal(text(await open(bytes("{\\rtf1\\ansi\\uc1\\u6016\\tab A\\u6017\\bin3 abcB\\u6018\\~C}"))), "កAខBគC");
});

test("RTF keeps the byte keys of a Khmer font and the original bytes of the other scripts", async () => {
  const encoded = legacy("school", "limon");
  const src = bytes("{\\rtf1\\ansi\\ansicpg1251\\deff0{\\fonttbl{\\f0\\fcharset204 Arial;}" +
    "{\\f1 Limon S1;}{\\f2\\fcharset2 Symbol;}}\\f0 \\'c0\\par\\f1 " + rtfText(encoded) + "\\par\\f2 \\'c0}");
  const doc = await open(src);
  assert.equal(text(doc), "А" + encoded + "À");
  for (const f of doc.fonts) f.layout = f.name === "Limon S1" ? "limon" : null;
  const saved = await doc.write();
  assert.equal(text(await open(saved)), "А" + KH.school + "À");
  assert.ok(Buffer.from(saved).toString("latin1").includes("\\f0 \\'c0\\par"));
});

test("RTF keeps the byte keys of a font whose name stands for several layouts, unless the file gives it a character set", async () => {
  const typed = ["river", "school", "temple"].map(k => legacy(k, "abc")).join(" "), khmer = [KH.river, KH.school, KH.temple].join(" ");
  assert.equal(K.layoutOfFont("ABC-TEXT-05"), null);
  for (const page of [1252, 932, 936, 874, 1258, 1250]) {
    const d = await open(bytes(`{\\rtf1\\ansi\\ansicpg${page}\\deff0{\\fonttbl{\\f0 ABC-TEXT-05;}}\\f0 ${rtfText(typed)}}`));
    assert.equal(text(d), typed, String(page)); assert.equal(d.convert(), khmer, String(page));
  }
  // Battambang and Angkor are also the names of Unicode fonts: with a character set of their own they are read by it.
  assert.equal(text(await open(bytes("{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0\\fcharset222 Battambang;}}\\f0 \\'e4\\'b7\\'c2}"))), "ไทย");
  assert.equal(text(await open(bytes("{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0\\fcharset204 Angkor;}}\\f0 \\'e4\\'e0}"))), "да");
});

test("RTF rejects uncertain byte decoding and skips opaque destinations", async () => {
  await assert.rejects(open(bytes("{\\rtf1\\ansi\\ansicpg99999 \\'c0}")), e => e.kind === "unsupported");
  await assert.rejects(open(bytes("{\\rtf1\\ansi\\ansicpg932 \\'82}")), e => e.kind === "corrupt");
  const doc = await open(bytes("{\\rtf1\\ansi\\ansicpg99999{\\*\\generator \\'c0;}\\u6016?}"));
  assert.equal(text(doc), "ក");
});

const mime = "application/vnd.oasis.opendocument.";
const odf = (type, body, stored = true) => Zip.make([
  ["mimetype", mime + type, stored],
  ["content.xml", '<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0">' +
    "<office:body>" + body + "</office:body></office:document-content>"]
]);

test("ODF checks the exact stored media type, including when the filename suggests text", async () => {
  for (const type of ["spreadsheet", "presentation", "text-template", "text-master", "text\n"]) {
    const file = await odf(type, "<office:text/>");
    assert.equal(D.kindOf(file, "wrong.odt"), "zip", type);
    await assert.rejects(open(file, "wrong.odt"), e => e.kind === "unsupported");
  }
  if (Zip.canDeflate) assert.equal(D.kindOf(await odf("text", "<office:text/>", false), "wrong.odt"), "zip");
  assert.equal((await open(await odf("text", "<office:text/>"), "renamed.zip")).format, "odt");
});

test("ODT keeps explicit spaces, tabs, and breaks with bounds on expansion", async () => {
  const file = count => odf("text", '<office:text><text:p>A<text:s text:c="' + count +
    '"/>B<text:tab/>C<text:line-break/>D</text:p></office:text>');
  const d = await open(await file(3), "spaces.odt");
  assert.equal(d.convert(), "A   B\tC\nD");
  assert.equal((await open(await d.write(), "again.odt")).convert(), "A   B\tC\nD");
  await assert.rejects(open(await file(999999999), "bad.odt"), { kind: "limit" });
});

test("RTF alternate ANSI and Unicode representations give one Unicode reading", async () => {
  const d = await open(bytes("{\\rtf1\\ansi{\\upr{ANSI}{\\*\\ud{\\u6016?}}}}"));
  assert.equal(d.convert(), "ក");
  assert.equal(await d.convertAsync(), "ក");
});

test("ODF requires the direct child of the body to be text before reading the document", async () => {
  for (const body of ["<!-- <office:text/> --><office:spreadsheet/>", "<office:presentation><office:text/></office:presentation>",
    "<office:text/><office:spreadsheet/>", ""]) {
    await assert.rejects(open(await odf("text", body), "wrong.odt"), e => e.kind === "unsupported");
  }
});
