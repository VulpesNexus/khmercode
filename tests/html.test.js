const test = require("node:test"), assert = require("node:assert/strict");
const H = require("../js/html.js"), D = require("../js/documents.js");
const K = require("../js/khmercode.js");
const { KH, legacy } = require("./fixtures.js");
const utf8 = s => new TextEncoder().encode(s);
const read = (s, name = "article.html") => H.read(typeof s === "string" ? utf8(s) : s, name, D.DocError);
const plain = doc => doc.pieces.map((p, i) => (i && doc.pieces[i - 1].para !== p.para ? "\n" : "") + p.text).join("");
const runs = doc => doc.pieces.map(p => [p.font, p.text]);
const escape = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const fails = kind => err => err instanceof D.DocError && err.kind === kind;

test("legacy pages can declare their encoding in several ways", () => {
  for (const meta of ['<META CHARSET=windows-1252>', '<meta content="text/html; charset=ISO-8859-1" http-equiv="Content-Type">']) {
    const doc = read(Buffer.from('<!--<meta charset=utf-8>-->' + meta + '<FONT FACE="Limon S1">\x80\x96\xe9</FONT>', "latin1"));
    assert.equal(doc.encoding, "windows-1252");
    assert.deepEqual(runs(doc), [["Limon S1", "€–é"]]);
  }
  const inferred = read(Buffer.from("<p>\x93\x94</p>", "latin1"));
  assert.equal(plain(inferred), "“”");
  assert.ok(inferred.warnings.length);
  assert.equal(plain(read('<script>"<meta charset=latin1>"</script><p>ខ្មែរ</p>')), "ខ្មែរ");
  assert.equal(plain(read(Buffer.from('<?xml version="1.0" encoding="windows-1252"?><p>\xe9</p>', "latin1"), "x.xhtml")), "é");
});

test("a byte order mark takes precedence over the HTML declaration", () => {
  const src = '\ufeff<meta charset="windows-1252"><p>ខ្មែរ</p>';
  for (const [bytes, encoding] of [[utf8(src), "utf-8"], [Buffer.from(src, "utf16le"), "utf-16le"], [Buffer.from(src, "utf16le").swap16(), "utf-16be"]]) {
    const doc = read(bytes);
    assert.equal(doc.encoding, encoding);
    assert.equal(plain(doc), "ខ្មែរ");
  }
});

test("HTML entities are decoded once without reparsing the resulting text as markup", () => {
  const doc = read('<font face="A&amp;B">&lt;b&gt;&nbsp;&amp;#x1781; &#6016; &#x17D2; &#128; &OE lig; &OElig;&ldquo;&#x1f4d6;&#xD800; &inconnu;</font>');
  assert.deepEqual(runs(doc), [["A&B", "<b>\u00a0&#x1781; ក ្ € &OE lig; Œ“📖� &inconnu;"]]);
  assert.equal(plain(read("<p>&#0;&#1114112;&#x110000; &lt;script&gt;show me&lt;/script&gt;</p>")), "��� <script>show me</script>");
});

test("old x-user-defined pages can have stray quotes in attribute names", () => {
  const doc = read(Buffer.from('<meta charset=x-user-defined><body bgcolor="#fff" stray" lang="km">' +
    '<font face = "Limon S1" title = "a > b">\x80\x85</font></body>', "latin1"));
  assert.equal(doc.encoding, "windows-1252");
  assert.deepEqual(runs(doc), [["Limon S1", "€…"]]);
});

test("XHTML namespaces, CDATA, and an internal document type do not enable entity expansion", () => {
  const doc = read('<?xml version="1.0"?><!DOCTYPE html [<!ENTITY file SYSTEM "file:///unavailable">]>' +
    '<h:html xmlns:h="http://www.w3.org/1999/xhtml"><h:head><h:title>ignored</h:title>' +
    '<h:style><![CDATA[.body {font-family: "Limon S1"}]]></h:style></h:head>' +
    '<h:body class="body"><h:p>&file;&amp;<h:br/><![CDATA[a < b &amp;]]></h:p></h:body></h:html>', "lesson.xhtml");
  assert.equal(plain(doc), "&file;&\na < b &amp;");
  assert.equal(doc.pieces[0].font, "Limon S1");
});

test("font face, inheritance, cascade, and later styles keep mixed text in order", () => {
  const doc = read('<body><font face="Limon S1, serif">a<span>b</span><font face=Times>c</font>d</font>' +
    '<div id="item"><p class="lesson selected"><b class="inner">word</b>other</p>' +
    '<p class="lesson" style="font: italic bold 12pt/1.5 &quot;Khek Battambang&quot;, serif">text</p>' +
    '<p class=strong style="font-family: Arial">priority</p></div>' +
    '<style><!-- p, .other {font-family: unused} #item .lesson {font-family: First} #item .lesson {font-family: Second}' +
    '#item > p.selected b.inner {font-family: Limon S2} .strong {font-family: "ABC-TEXT-05" !important} --></style></body>');
  assert.deepEqual(runs(doc), [["Limon S1", "a"], ["Limon S1", "b"], ["Times", "c"], ["Limon S1", "d"],
    ["Limon S2", "word"], ["Second", "other"], ["Khek Battambang", "text"], ["ABC-TEXT-05", "priority"]]);
  assert.ok(doc.pieces[1].soft);
  assert.ok(!doc.pieces[2].soft);
  assert.equal(plain(doc), "abcd\nwordother\ntext\npriority");
});

test("saved fragments inherit body and html styles when the tags are absent", () => {
  const doc = read('<style>html body {font-family: "Limon S1"} body > p.two {font-family: Khek Battambang}</style>' +
    '<p>one</p><p class="two">two</p>');
  assert.deepEqual(runs(doc), [["Limon S1", "one"], ["Khek Battambang", "two"]]);
});

test("the stylesheet does not interpret unsupported selectors as broader matches", () => {
  const doc = read('<style>p a.bad {font: 12pt Wrong} p:hover {font-family: Wrong} .x > b {font-family: Wrong}' +
    '@font-face {font-family: Wrong; src: url(https://example.invalid/a)} @media print {p {display:none}}' +
    'p {font-family: "Limon S1", serif} .x {color: red}</style>' +
    '<p class="x"><i><b data-x=">">text</b></i><span style="font-family: &apos;Name; Two&apos;">note</span></p>');
  assert.deepEqual(runs(doc), [["Limon S1", "text"], ["Name; Two", "note"]]);
});

test("active, hidden, and remote elements add no text, styles, or requests", () => {
  const old = Object.getOwnPropertyDescriptors(globalThis), touched = [];
  const forbidden = ["document", "DOMParser", "fetch", "XMLHttpRequest", "Image"];
  try {
    for (const key of forbidden) Object.defineProperty(globalThis, key, { configurable: true, get() { touched.push(key); throw Error(key); } });
    const doc = read('<head><title>Title</title><link rel=stylesheet href=https://example.invalid/css>' +
      '<style>@import "https://example.invalid/";.off {display: none} .gone {visibility:hidden}</style></head>' +
      '<body><script src="no">alert(1);"<p>bad"</script><template><style>body{display:none}</style>hidden</template>' +
      '<p onclick="throw 1">yes <img src="x"><iframe src="remote">frame</iframe><span class=off>off</span>' +
      '<span hidden>hide</span><span class=gone>concealed</span><b aria-hidden=true>label</b><svg><text>vector</text></svg>' +
      '<object data="x">object</object><noscript>fallback</noscript><a href="https://example.invalid">link</a></p></body>');
    assert.equal(plain(doc), "yes link");
    assert.deepEqual(touched, []);
    assert.ok(doc.warnings.length);
    assert.equal(doc.pieces.at(-1).soft, false);
  } finally {
    for (const key of forbidden) {
      if (old[key]) Object.defineProperty(globalThis, key, old[key]);
      else delete globalThis[key];
    }
  }
});

test("paragraphs, optional end tags, line breaks, and preformatted spaces", () => {
  const doc = read(' \n<p>  A\t B <i> C </i> D <p>E<br><br>F</p>' +
    '<ul><li>one<li>two</ul><pre>\r\n  line\t1\r\nline  2</pre><div style="white-space:pre-line">a   b\nc</div>');
  assert.equal(plain(doc), "A B C D\nE\n\nF\none\ntwo\n  line\t1\nline  2\na b\nc");
  assert.equal(plain(read("<p>less 2 < 3 &amp; 4 > 1</p>")), "less 2 < 3 & 4 > 1");
  assert.equal(plain(read("start<br>")), "start\n");
});

test("empty cells keep their column and adjacent rows remain distinct", () => {
  const doc = read("<table><tr><th>one<th>two<tr><td><p>A</p><td>B<tr><td><td>C<tr><td>D<td></table><p>next</p>");
  assert.equal(plain(doc), "one\ttwo\nA\tB\n\tC\nD\t\nnext");
  assert.ok(doc.pieces.filter(p => p.text === "\t").every(p => p.fixed));
});

test("reject binary, malformed, empty, and excessively complex input", () => {
  assert.throws(() => read("<p>A\0B</p>"), fails("nottext"));
  assert.throws(() => read('<meta charset="not-an-encoding"><p>x</p>'), fails("unsupported"));
  assert.throws(() => read(Buffer.from("<meta charset=utf-8>\xff", "latin1")), fails("corrupt"));
  assert.throws(() => read("<script>secret</script><p hidden>hidden</p>"), fails("nottext"));
  assert.throws(() => read("<span>".repeat(257) + "x"), fails("limit"));
  assert.throws(() => read(new Uint8Array(10 * 1024 * 1024 + 1)), fails("limit"));
  assert.throws(() => read("<style>" + ".a {color: red;display:none}".repeat(4097) + "</style>x"), fails("limit"));
});

test("the shared document reader converts split legacy runs while preserving Latin and Unicode text", async () => {
  const s = legacy("language", "limon"), second = legacy("market", "khek");
  const html = '<!doctype html><style>.sample {font-family: Khek Battambang}</style>' +
    '<p><font face="Limon S1">' + escape(s.slice(0, 6)) + '<b>' + escape(s.slice(6)) + '</b></font></p>' +
    '<p class="sample">' + escape(second) + '</p><p><span style="font-family: Arial">Text &amp; dates</span><br>' + KH.river + '</p>';
  const doc = await D.open(K, utf8(html), "book.html");
  assert.ok(doc.importOnly);
  assert.equal(doc.outputName, "book-unicode.txt");
  assert.equal(doc.fonts.find(f => f.name === "Limon S1").layout, "limon");
  assert.equal(doc.fonts.find(f => f.name === "Khek Battambang").layout, "khek");
  const expected = [KH.language, KH.market, "Text & dates", KH.river].join("\n");
  assert.equal(doc.convert(), expected);
  assert.equal(new TextDecoder().decode(await doc.write()), expected);
});
