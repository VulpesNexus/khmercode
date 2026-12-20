#!/usr/bin/env node
// Converts text typed with a legacy Khmer font to Unicode. Reads the files named, or standard input; writes to standard output.
const fs = require("node:fs"), path = require("node:path");
const K = require("../js/khmercode.js"); require("../data/layouts.js"); require("../data/model.js"); require("../data/spelling.js");
const args = process.argv.slice(2), opt = { files: [] };
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--layout" || args[i] === "-l") opt.layout = args[++i];
  else if (args[i] === "--list") opt.list = true;
  else if (args[i] === "--detect") opt.detect = true;
  else if (args[i] === "--to-legacy") opt.back = true;
  else if (args[i] === "--help" || args[i] === "-h") opt.help = true;
  else opt.files.push(args[i]);
}
if (opt.help) {
  console.log(["Usage: khmercode [options] [file...]", "", "  --layout <id>   the layout of the text; without it, the likeliest one is used and named on standard error",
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
  const FAMILY = { machine: "the drawings", catalog: "the catalog", eye: "a reading by eye", charts: "charts", twin: "a twin", khmeros: "KhmerOS", teuktrey: "Teuk Trey", realtext: "real text" };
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
if (opt.back) {
  if (!opt.layout) { console.error("--to-legacy needs --layout."); process.exit(2); }
  process.stdout.write(K.toLegacy(text, opt.layout)); process.exit(0);
}
const found = K.detect(text.slice(0, 4000));
if (opt.detect) { for (const d of found.slice(0, 6)) console.log(`${d.score.toFixed(2)}  ${d.id.padEnd(10)} ${d.name}`); process.exit(0); }
const id = opt.layout || found[0].id;
if (!opt.layout) console.error(`Layout: ${found[0].name} (${id}), ${found[0].score.toFixed(2)}; next: ${found[1].name}, ${found[1].score.toFixed(2)}`);
process.stdout.write(K.toUnicode(text, id));
