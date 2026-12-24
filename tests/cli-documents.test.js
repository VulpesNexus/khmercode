// Run the command on synthetic documents. A document contributes text and no active content.
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { spawnSync } = require("node:child_process");
const { pdf } = require("./import-fixtures.js");
const { KH, LATIN, legacy, docx, odt, rtf, PNG } = require("./fixtures.js");

function cli(input, ...args) {
  const result = spawnSync(process.execPath, [path.resolve(__dirname, "../bin/khmercode.js"), ...args],
    { input, encoding: "utf8", shell: false, windowsHide: true, timeout: 30000 });
  assert.ifError(result.error);
  return result;
}
function success(input, ...args) {
  const result = cli(input, ...args);
  assert.equal(result.status, 0, result.stderr);
  return result;
}
function files(t, samples) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "khmercode-cli-"));
  const created = [];
  t.after(() => {
    for (const file of created) fs.unlinkSync(file);
    fs.rmdirSync(folder);
  });
  for (const [name, bytes] of Object.entries(samples)) {
    const file = path.join(folder, name);
    fs.writeFileSync(file, bytes, { flag: "wx" });
    created.push(file);
  }
  return created;
}

test("PDF bytes on stdin give UTF-8 text with warnings on standard error only", () => {
  const bytes = pdf([legacy("language", "limon"), ""], { font: "LimonS1" });
  const result = success(bytes);
  assert.equal(result.stdout, KH.language);
  assert.match(result.stderr, /page 2.*OCR/i);
  assert.match(result.stderr, /LimonS1.*limon/);
  const detected = success(bytes, "--detect");
  assert.match(detected.stdout, /LimonS1.*limon/);
  assert.ok(!detected.stdout.includes(KH.language));
  assert.match(detected.stderr, /OCR/);
});

test("document layout and font overrides apply to short legacy headings", () => {
  assert.equal(success(pdf("Pasa"), "--layout", "limon").stdout, "ភាសា");
  assert.equal(success(pdf("sUmGrKuN"), "--font", "Limon S1").stdout, KH.thanks);
  assert.equal(success(pdf(LATIN), "-l", "limon").stdout, LATIN);
  const named = pdf("sUmGrKuN", { font: "LimonS1" });
  assert.equal(success(named, "--to-legacy", "-l", "limon").stdout, legacy("thanks", "limon"));
});

test("Word, OpenDocument, and RTF content is converted font by font", async () => {
  for (const input of [await docx(), await odt(), rtf()]) {
    const result = success(input);
    for (const expected of [KH.language, KH.market, LATIN]) assert.ok(result.stdout.includes(expected), expected);
    assert.doesNotMatch(result.stdout, /word\/document\.xml|<w:|<text:|\\fonttbl/);
  }
});

test("explicit HTML fragments and renamed PDF files are read without markup or actions", t => {
  const fragment = '<p>Visible text</p><script>throw new Error("do not run")</script><style>body { color:red }</style>';
  const names = files(t, { "fragment.HTML": fragment, "renamed.bin": pdf("More text") });
  assert.equal(success("", ...names).stdout, "Visible text\nMore text");
  assert.equal(success("<!doctype html><html><body>" + fragment + "</body></html>").stdout, "Visible text");
  assert.equal(fs.readFileSync(names[0], "utf8"), fragment);
});

test("corrupt input, unsupported binaries, and image-only PDFs never print file data", t => {
  for (const input of [PNG, Buffer.from([97, 0, 98]), Buffer.from([255, 254, 255]), "%PDF-1.7\nbroken", pdf("")]) {
    const result = cli(input);
    assert.notEqual(result.status, 0);
    assert.equal(result.stdout, "");
    assert.ok(result.stderr.trim());
    assert.doesNotMatch(result.stderr, /\n\s+at /);
  }
  const names = files(t, { "good.txt": "Pasa", "bad.pdf": "No PDF here" });
  const failed = cli("", "-l", "limon", ...names);
  assert.notEqual(failed.status, 0);
  assert.equal(failed.stdout, "");
  assert.match(failed.stderr, /bad\.pdf/);
});

test("plain files still concatenate, and plain stdin keeps detection, font, and reverse modes", t => {
  const names = files(t, { "a.txt": "sUmGr", "b.txt": "KuN" });
  assert.equal(success("", "-l", "limon", ...names).stdout, KH.thanks);
  assert.equal(success(KH.language, "-l", "limon").stdout, KH.language);
  assert.equal(success(legacy("thanks", "limon"), "--font", "Limon S1").stdout, KH.thanks);
  assert.equal(success(KH.thanks, "--to-legacy", "-l", "limon").stdout, legacy("thanks", "limon"));
  assert.match(success(legacy("language", "limon"), "--detect").stdout, /^\d+\.\d\d\s+\S+/);
  // The word list settles between layouts that read a short text about equally well.
  assert.equal(success(legacy("language", "limon")).stdout, KH.language);
  // Plain English is no legacy Khmer: it comes out as it went in, unless a layout is asked for.
  const english = "The committee met on Monday to review the annual budget.", left = success(english);
  assert.equal(left.stdout, english); assert.match(left.stderr, /No legacy Khmer/);
  assert.notEqual(success(english, "-l", "limon").stdout, english);
  assert.match(success(english, "--detect").stdout, /^\d+\.\d\d\s+\S+/);
  assert.equal(cli("", "--to-legacy").status, 2);
  assert.equal(cli("", "--layout", "missing").status, 2);
  for (const args of [["--layout"], ["-l"], ["--font"], ["--layout", ""], ["--font", ""]]) assert.equal(cli("", ...args).status, 2, args.join(" "));
  assert.equal(success("", "--help", "--layout").stdout.slice(0, 6), "Usage:");
});
