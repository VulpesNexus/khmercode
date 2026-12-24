#!/usr/bin/env node
// Convert plain text or extract a document as UTF-8. Keep diagnostics on standard error.
const fs = require("node:fs"), path = require("node:path");
const D = require("../js/documents.js");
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
  console.log(["Usage: khmercode [options] [file...]", "",
    "  --layout <id>   choose the layout of legacy text",
    "  --font <name>   use the layout associated with a font name",
    "  --detect        list likely layouts for text or report choices by document font",
    "  --to-legacy     convert Unicode text to the specified layout (needs --layout)",
    "  --list          list the layouts", "",
    "Reads files or standard input. Plain text must be UTF-8.",
    "Word, PowerPoint, OpenDocument text, RTF, PDF, HTML, and XHTML yield text only.",
    "Without an override, each document font gets its own layout."].join("\n"));
  process.exit(0);
}
// An option that takes a value does not go without one: the text would be converted by detection instead.
for (const [flag, value] of [["--layout", opt.layout], ["--font", opt.font]]) if (!value && args.some(a => a === flag || flag === "--layout" && a === "-l")) { console.error(flag + " needs a value."); process.exit(2); }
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
if (opt.layout && !K.layouts.has(opt.layout)) { console.error(`No layout named "${opt.layout}". See --list.`); process.exit(2); }
if (opt.font && !opt.layout) {
  const info = K.fontInfo(opt.font), lay = K.layoutOfFont(opt.font);
  if (lay) { opt.layout = lay; console.error(`Layout of ${opt.font}: ${K.layouts.get(lay).name} (${lay})`); }
  else console.error(info && info.ambiguous ? `${opt.font} is ambiguous (${info.layouts.join(", ") || "no layout known"}): ${info.ambiguous}. Detecting instead.` : `No layout is known for ${opt.font}. Detecting instead.`);
}
if (opt.back && !opt.layout) { console.error("--to-legacy needs --layout."); process.exit(2); }

function convertText(text) {
  // Text already in Khmer Unicode is written out as it is: a layout or a font's name chooses a table, never forces a conversion.
  if (!opt.back && K.isKhmerUnicode(text)) {
    console.error("The text is already Khmer Unicode; it is written out unchanged.");
    return text;
  }
  if (opt.back) return K.toLegacy(text, opt.layout);
  // English is left as it is, as in a document. A layout given by hand converts whatever it is given.
  if (!opt.layout && !opt.detect && K.verdict(text).kind === "not-khmer") {
    console.error("No legacy Khmer could be identified in this text; it is written out unchanged. To convert it anyway, choose a layout with --layout.");
    return text;
  }
  const found = K.detect(text.slice(0, 4000), K.knownShare);
  if (opt.detect) return found.slice(0, 6).map(d => d.score.toFixed(2) + "  " + d.id.padEnd(10) + " " + d.name + "\n").join("");
  const id = opt.layout || found[0].id;
  if (!opt.layout) console.error(`Layout: ${found[0].name} (${id}), ${found[0].score.toFixed(2)}; next: ${found[1].name}, ${found[1].score.toFixed(2)}`);
  const report = {};
  // A word cut by a hyphen at a line end is joined again where the layout has no key for the hyphen and the word list
  // knows the joined word better than its halves.
  const result = K.toUnicode(K.joinLineEnds(text, id, K.knownShare), id, report);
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
  return result;
}

function safe(value) {
  return String(value).replace(/[\u0000-\u001F\u007F-\u009F\u2028-\u202E\u2066-\u2069]/g, " ").slice(0, 500);
}

async function documentText(bytes, name) {
  const doc = await D.open(K, bytes, name);
  const label = safe(name);
  for (const warning of doc.warnings || []) console.error(label + ": " + safe(warning));

  if (opt.detect && !opt.back) {
    const choices = doc.fonts.map(f => {
      const ids = [...new Set([f.layout, ...f.decision.candidates].filter(Boolean))];
      return safe(f.name || "(unnamed font)") + "\t" + (ids.join(", ") || "unchanged") + "\t" + f.decision.kind;
    });
    if (!choices.length) choices.push(doc.format.toUpperCase() + "\tno legacy font selection needed");
    return choices.join("\n") + "\n";
  }

  for (const f of doc.fonts) {
    const font = safe(f.name || "(unnamed font)");
    // A short heading may not have enough evidence for automatic detection. Apply the same
    // known-word check as the document reader does for a named font. Never re-encode a fixed run.
    const kind = f.decision.kind;
    if (opt.layout && !opt.back && (f.layout || kind === "unknown" || kind === "unconfirmed" ||
        kind === "not-khmer" && K.knownShare(K.toUnicode(D.legacyText(f.text.slice(0, 4000)), opt.layout, null, f.name), 2) >= 0.8))
      f.layout = opt.layout;
    if (f.layout) console.error(label + ": " + font + " → " + f.layout +
      (opt.layout && !opt.back ? "" : " (" + kind + ")"));
    else if (kind === "unknown" || kind === "sampled" || kind === "unconfirmed") console.error(label + ": Check the layout of " + font + ". Its text was left unchanged.");
  }
  const text = doc.convert();
  return opt.back ? K.toLegacy(text, opt.layout) : text;
}

const errors = {
  password: "This document requires a password.",
  unsupported: "Unsupported document format.",
  limit: "The document exceeds a reader limit.",
  browser: "This version of Node.js cannot unpack the document.",
  nottext: "No readable text was found.",
  scan: "No extractable PDF text. Scanned pages need OCR.",
  corrupt: "The document is damaged or incomplete.",
  library: "The local document reader could not be loaded.",
  binary: "Expected a supported document or UTF-8 text."
};

async function main() {
  const parts = [], plain = [];
  function flushText() {
    if (plain.length) parts.push(convertText(plain.join("")));
    plain.length = 0;
  }
  const utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
  for (const file of opt.files.length ? opt.files : [null]) {
    const name = file === null ? "standard input" : path.basename(file);
    try {
      const bytes = fs.readFileSync(file ?? 0);
      const kind = D.kindOf(bytes, name);
      if (kind === "text") {
        // Reject broken packages and binary data before they reach the legacy text detector.
        if (/\.(?:doc[xm]|dot[xm]|ppt[xm]?|pps[xm]?|pot[xm]?|odt|rtf|zip)$/i.test(name) || bytes.includes(0)) throw new D.DocError("binary");
        try { plain.push(utf8.decode(bytes)); }
        catch { throw new D.DocError("binary"); }
      } else {
        flushText();
        parts.push(await documentText(bytes, name));
      }
    } catch (e) {
      const reason = errors[e.kind] || (e.code ? "Could not read the file (" + safe(e.code) + ")." : "Could not read the document.");
      console.error(safe(name) + ": " + reason);
      process.exitCode = 1;
      return;
    }
  }
  // Adjacent text files still form one stream. Each document starts on its own line.
  flushText();
  const out = parts.join(opt.detect && !opt.back ? "" : "\n");
  // On a screen, a document must not be able to send commands to the terminal. A file gets the text as it is.
  process.stdout.write(process.stdout.isTTY ? out.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, "\uFFFD") : out);
}

main().catch(() => {
  console.error("Conversion failed.");
  process.exitCode = 1;
});
