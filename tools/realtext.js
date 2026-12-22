// Checks the layouts on real text: converts each text with the layout of its font and counts the share of letters
// that fall in words the dictionaries of Khmeroman know, the score its page gives a conversion. Also says which layout
// detect() names for the text, how far ahead of the best reading of any other family the best reading of the text's own
// family is (the margin), and lists the commonest words the dictionaries do not know, with the characters that were
// typed for them.
//
// node tools/realtext.js <Khmeroman folder> <list.tsv> [<list.tsv> ...] [--layouts layouts.js] [--code <folder>] [--json out.json]
//
// list.tsv: one text a line: path (relative to the list), layout id, family. Several lists are read one after the other.
// Each text is counted whole. The texts stay where they are; nothing of them is written here but counts and the
// unknown words, for the eye of whoever checks the tables. --code reads the converter, the model, and the tables of
// another copy of this repository (a checkout of an earlier commit, to measure before a change).
const fs = require("node:fs"), path = require("node:path");
const argv = process.argv.slice(2), opts = {}, pos = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith("--")) opts[argv[i].slice(2)] = argv[++i];
  else pos.push(argv[i]);
}
const [kr, ...lists] = pos;
// Khmeroman first, without its own copy of the layouts.
for (const f of ["phonetic", "spelling", "signs", "engine"]) require(path.resolve(kr, "js", f + ".js"));
for (const f of fs.readdirSync(path.join(kr, "data"))) if (f !== "legacy.js") (0, eval)(fs.readFileSync(path.join(kr, "data", f), "utf8"));
const R = globalThis.KhmerRomanizer;
const D = path.resolve(opts.code || path.join(__dirname, ".."));
const K = require(D + "/js/khmercode.js");
require(path.resolve(opts.layouts || D + "/data/layouts.js")); require(D + "/data/model.js"); require(D + "/data/spelling.js");

// Letters in known words, letters in all words.
function score(khmer) {
  let known = 0, all = 0; const unknown = [];
  for (const t of R.romanize(khmer)) {
    if (t.type !== "word") continue;
    all += t.text.length;
    if (t.source !== "rules") known += t.text.length; else unknown.push(t.text);
  }
  return { known, all, unknown };
}
const knownShare = khmer => { const s = score(khmer.slice(0, 600)); return s.all ? s.known / s.all : 0; };
const family = id => K.layouts.get(id).family;
const result = { texts: [], families: {}, unknown: {} };
// Library lists contain many repeated short words. Only reuse a score under
// the same layout and only for whole chunks, including their original marks.
const cached = new Map();
function chunkScore(chunk, id) {
  if (chunk.length > 80) return score(K.toUnicode(chunk, id));
  const key = id + "\0" + chunk;
  if (!cached.has(key)) {
    if (cached.size >= 100000) cached.clear();
    cached.set(key, score(K.toUnicode(chunk, id)));
  }
  return cached.get(key);
}
for (const list of lists) {
  const rows = fs.readFileSync(list, "utf8").split(/\r?\n/).filter(l => l && !l.startsWith("#")).map(l => l.split("\t"));
  for (const [file, id, group] of rows) {
    const text = fs.readFileSync(path.resolve(path.dirname(list), file), "utf8");
    if (!K.layouts.has(id)) { result.texts.push({ list: path.basename(list), file, id, family: group, missing: true }); continue; }
    let known = 0, all = 0;
    const words = result.unknown[group] = result.unknown[group] || {};
    // Word by word, so that each unknown word can be shown with what was typed for it.
    // Cut at whitespace, but not inside a key that holds whitespace (Kaoh Kong's " ¬", Khek's no-break space): since
    // 2026-12-21; before, the measure never saw those keys (hunt/oddities13 in the work folder).
    for (const chunk of (K.pieces ? K.pieces(text, id) : text.split(/\s+/))) {
      if (!chunk) continue;
      const s = chunkScore(chunk, id);
      known += s.known; all += s.all;
      for (const u of s.unknown) { const w = words[u] = words[u] || { n: 0, typed: {} }; w.n++; w.typed[chunk] = (w.typed[chunk] || 0) + 1; }
    }
    const d = K.detect(text.slice(0, 1500), knownShare), found = d.slice(0, 3).map(x => x.id);
    const right = Math.max(0, ...d.filter(x => family(x.id) === family(id)).map(x => x.score));
    const other = d.find(x => family(x.id) !== family(id));
    const f = result.families[group] = result.families[group] || { known: 0, all: 0, texts: 0, top: {} };
    f.known += known; f.all += all; f.texts++; f.top[found[0]] = (f.top[found[0]] || 0) + 1;
    result.texts.push({ list: path.basename(list), file, id, family: group, chars: text.length, letters: all, known, share: all ? +(known / all).toFixed(4) : null, detected: found,
                        scores: d.slice(0, 3).map(x => +x.score.toFixed(4)), runner: other ? other.id : null,
                        margin: other && other.score > 0 ? +(right / other.score - 1).toFixed(4) : null, looksLegacy: K.looksLegacy(text) });
  }
}
let K_ = 0, A_ = 0;
for (const [fam, f] of Object.entries(result.families)) {
  K_ += f.known; A_ += f.all;
  console.log(`${fam}\t${f.texts} texts\t${f.all} letters\t${(100 * f.known / Math.max(1, f.all)).toFixed(1)} %\tdetected: ${JSON.stringify(f.top)}`);
}
console.log(`all\t${(100 * K_ / Math.max(1, A_)).toFixed(1)} % of ${A_} letters`);
if (opts.json) {
  for (const fam of Object.keys(result.unknown))
    result.unknown[fam] = Object.entries(result.unknown[fam]).sort((a, b) => b[1].n - a[1].n).slice(0, 60)
      .map(([w, e]) => ({ word: w, n: e.n, typed: Object.entries(e.typed).sort((a, b) => b[1] - a[1]).slice(0, 3) }));
  fs.writeFileSync(opts.json, JSON.stringify(result, null, 1));
}
