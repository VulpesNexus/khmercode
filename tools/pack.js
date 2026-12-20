// Packs what a page needs to convert legacy text into two files: the converter as it is, and the layouts that are
// not drafts, without their lists of fonts, with the spelling model and the words that settle the subscript ដ or ត. Usage: node tools/pack.js <js file> <data file>
const fs = require("node:fs"), path = require("node:path"), D = path.join(__dirname, "..");
const K = require(D + "/js/khmercode.js"); require(D + "/data/layouts.js");
const model = fs.readFileSync(D + "/data/model.js", "utf8").match(/K\.setModel\((.*)\);/)[1];
const spelling = fs.readFileSync(D + "/data/spelling.js", "utf8").match(/K\.setSpelling\((.*)\);/)[1];
const code = fs.readFileSync(D + "/js/khmercode.js", "utf8");
fs.writeFileSync(process.argv[2], "// From Khmercode (MIT), packed by its tools/pack.js. Do not edit here.\n" + code);
const out = ["// From Khmercode, packed by its tools/pack.js: the layouts of legacy Khmer fonts (MIT; those marked \"older\" from the",
  "// Khmer Converter of the KhmerOS project, LGPL 2.1 or later) and a model of Khmer spelling counted over the words of",
  "// Google's Khmer lexicon (CC BY 4.0); the choice between the subscripts ដ and ត is drawn from that lexicon and the", "// Chuon Nath dictionary. Do not edit here.", "(function (K) {", "  if (!K) return;"];
const older = new Set(JSON.parse(fs.readFileSync(D + "/data/layouts.json", "utf8")).filter(l => l.older).map(l => l.id));
let n = 0;
for (const L of K.layouts.values()) {
  if (L.draft) continue;
  out.push("  K.addLayout(" + JSON.stringify({ id: L.id, name: L.name, family: L.family, parent: L.parent || undefined, older: older.has(L.id) || undefined, fonts: new Array(L.fonts.length).fill(0), table: L.table }) + ");"); n++;
}
out.push("  K.setModel(" + model + ");", "  K.setSpelling(" + spelling + ");", "})(typeof Khmercode === \"undefined\" ? null : Khmercode);", "");
fs.writeFileSync(process.argv[3], out.join("\n"));
console.log(n + " layouts packed");
