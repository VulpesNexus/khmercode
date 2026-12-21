#!/usr/bin/env node
// Converts text typed with a legacy Khmer font to Unicode. Reads the files named, or standard input; writes to standard output.
const fs = require("node:fs"), path = require("node:path");
const K = require("../js/khmercode.js"); require("../data/layouts.js"); require("../data/model.js"); require("../data/spelling.js"); require("../data/names.js"); require("../data/words.js");
const args = process.argv.slice(2), opt = { files: [] };
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--layout" || args[i] === "-l") opt.layout = args[++i];
  else if (args[i] === "--font") opt.font = args[++i];
  else if (args[i] === "--list") opt.list = true;
  else if (args[i] === "--detect") opt.detect = true;
  else if (args[i] === "--to-legacy") opt.back = true;
  else if (args[i] === "--help" || args[i] === "-h") opt.help = true;
  else opt.files.push(args[i]);
}
if (opt.help) {
  console.log(["Usage: khmercode [options] [file...]", "", "  --layout <id>   the layout of the text; without it, the likeliest one is used and named on standard error",
    "  --font <name>   the font the text was typed in, as a document names it: its layout is used when the name stands for one",
    "  --detect        only list the layouts the text may be in, the likeliest first", "  --to-legacy     the other way: Unicode Khmer to the characters of the layout (needs --layout)",
    "  --list          list the layouts", "", "Text is read as UTF-8, from the files or from standard input."].join("\n"));
  process.exit(0);
}
if (opt.list) {
  // A layout no held font follows lists the fonts it is known from: by pictures, or by the subsets a PDF embeds.
  const known = fs => fs.every(f => f.endsWith("(pictures only)")) ? ", known from pictures only" : fs.every(f => f.endsWith("(known from a PDF)")) ? ", known from a PDF only"
    : fs.every(f => /\((pictures only|known from a PDF)\)$/.test(f)) ? ", known from pictures and PDFs only" : "";
  // A variant names the layout it extends; a draft says what most of its codes rest on: one family of witnesses each.
  const J = new Map(JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "layouts.json"), "utf8")).map(l => [l.id, l]));
  const FAMILY = { machine: "the drawings", catalog: "the catalog", eye: "a reading by eye", charts: "charts", twin: "a twin", khmeros: "KhmerOS", teuktrey: "Teuk Trey", realtext: "real text", subsets: "fonts embedded in PDFs" };
  const rests = l => Object.entries(l.singles || {}).sort((a, b) => b[1] - a[1]).map(([f, n]) => `${n} on ${FAMILY[f] || f} alone`).join(", ");
  const about = L => {
    const l = J.get(L.id), parts = [];
    if (l && l.extends) parts.push(`a variant of ${l.extends}`);
    if (L.draft) parts.push(l ? `draft: of its ${Object.keys(l.table).length} codes, ${rests(l)}` : "draft");
    return parts.length ? ` (${parts.join("; ")})` : "";
  };
  for (const L of K.layouts.values()) console.log(`${L.id.padEnd(10)} ${L.name}${about(L)}${L.fonts.length ? ": " + count(L.fonts.length) + known(L.fonts) : ""}`);
  process.exit(0);
}
function count(n) { return n === 1 ? "1 font" : n + " fonts"; }
const text = opt.files.length ? opt.files.map(f => fs.readFileSync(f, "utf8")).join("") : fs.readFileSync(0, "utf8");
if (opt.layout && !K.layouts.has(opt.layout)) { console.error(`No layout named "${opt.layout}". See --list.`); process.exit(2); }
if (opt.font && !opt.layout) {
  const info = K.fontInfo(opt.font), lay = K.layoutOfFont(opt.font);
  if (lay) { opt.layout = lay; console.error(`Layout of ${opt.font}: ${K.layouts.get(lay).name} (${lay})`); }
  else console.error(info && info.ambiguous ? `${opt.font} is ambiguous (${info.layouts.join(", ") || "no layout known"}): ${info.ambiguous}. Detecting instead.` : `No layout is known for ${opt.font}. Detecting instead.`);
}
// Text already in Khmer Unicode is written out as it is: a layout or a font's name chooses a table, never forces a conversion.
if (!opt.back && K.isKhmerUnicode(text)) {
  console.error("The text is already Khmer Unicode; it is written out unchanged.");
  process.stdout.write(text); process.exit(0);
}
if (opt.back) {
  if (!opt.layout) { console.error("--to-legacy needs --layout."); process.exit(2); }
  process.stdout.write(K.toLegacy(text, opt.layout)); process.exit(0);
}
const found = K.detect(text.slice(0, 4000));
if (opt.detect) { for (const d of found.slice(0, 6)) console.log(`${d.score.toFixed(2)}  ${d.id.padEnd(10)} ${d.name}`); process.exit(0); }
const id = opt.layout || found[0].id;
if (!opt.layout) console.error(`Layout: ${found[0].name} (${id}), ${found[0].score.toFixed(2)}; next: ${found[1].name}, ${found[1].score.toFixed(2)}`);
const report = {};
// A word cut by a hyphen at a line end is joined again where the layout has no key for the hyphen and the word list
// knows the joined word better than its halves.
process.stdout.write(K.toUnicode(K.joinLineEnds(text, id, K.knownShare), id, report));
// The fonts draw ៈ and the colon ៖ alike, and the key of ៈ was typed for both: a word ending in ៈ may end in a colon.
if (report.wordFinalVisarga) console.error(`${report.wordFinalVisarga} ${report.wordFinalVisarga === 1 ? "word ends" : "words end"} in ៈ, read so; the colon ៖ is typed with the same key, so some may be colons.`);
// What the converter does not repair, for the reader to look at (none can be undone safely: a byte lost, a word cut).
const say = (n, one, many) => { if (n) console.error(`${n} ${n === 1 ? one : many}`); };
if (report.macTwin) console.error(`The text holds characters only a Macintosh gives: read with ${K.layouts.get(report.macTwin).name} (${report.macTwin}).`);
say(report.lostBytes, "character was lost in copying (U+FFFD); the sign it stood for is missing.", "characters were lost in copying (U+FFFD); the signs they stood for are missing.");
say(report.controls, "control character, as a PDF whose codes were lost gives, is left as it is.", "control characters, as a PDF whose codes were lost gives, are left as they are.");
say(report.loneSigns, "sign that belongs to a letter stands alone, after a space or a line break: a word may be cut.", "signs that belong to a letter stand alone, after a space or a line break: words may be cut.");
say(report.invalidClusters, "cluster holds two vowels on one letter or three subscripts, kept as typed.", "clusters hold two vowels on one letter or three subscripts, kept as typed.");
say(report.doubledKeys, "key typed twice in one cluster was read once.", "keys typed twice in one cluster were read once.");
