const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const K = require("../js/khmercode.js"); require("../data/layouts.js");
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const html = read("index.html");
const figures = name => [...html.matchAll(new RegExp(`data-figure="${name}">([^<]+)<`, "g"))].map(m => m[1]);
const fmt = n => n.toLocaleString("en");
// Khek's table keyed by the Mac Roman characters a PDF gives: no layout of its own, and not counted as one.
const REKEYED = ["khek-mac"];

test("the figures of About are those of the data, of README, of DATA, and of FINDINGS", () => {
  const J = JSON.parse(read("data/layouts.json")).filter(l => !REKEYED.includes(l.id));
  const sum = k => J.reduce((n, l) => n + (l.count[k] || 0), 0), rows = f => read(f).trim().split("\n").length - 1;
  const want = {
    layouts: J.length,
    variants: [...K.layouts.values()].filter(l => l.parent).length,
    drafts: [...K.layouts.values()].filter(l => l.draft).length,
    fonts: rows("data/fonts.tsv"),
    charted: rows("data/fonts-charted.tsv"),
    codes: sum("agreed") + sum("single") + sum("ruled"),
    agreed: sum("agreed"),
    single: sum("single"),
    catalog: J.reduce((n, l) => n + Object.values(l.grades).filter(g => g === "single:catalog").length, 0),
    ruled: sum("ruled"),
    open: sum("open")
  };
  for (const [k, v] of Object.entries(want)) {
    assert.ok(figures(k).length, k);
    for (const shown of figures(k)) assert.equal(shown, fmt(v), k);
  }
  // The page reads them from data/figures.js, which must be what tools/figures.js writes from the data now.
  const tool = require("../tools/figures.js");
  assert.equal(read("data/figures.js"), tool.source(tool.figures()), "data/figures.js is stale: run node tools/figures.js");
  const F = require("../data/figures.js");
  for (const [k, v] of Object.entries(want)) assert.equal(F[k], v, k);
  const readme = read("README.md"), notes = read("docs/DATA.md"), findings = read("docs/FINDINGS.md");
  assert.ok(readme.includes(`It knows ${want.layouts} of them, read from ${want.fonts} fonts`));
  assert.ok(readme.includes(`checked on ${figures("letters")[0]} letters of real text`));
  assert.ok(readme.includes(`${figures("share")[0]} of the letters fall in words the dictionaries know`));
  assert.ok(notes.includes(`knows ${want.layouts} layouts, read from ${want.fonts} fonts`));
  for (const k of ["letters", "share"]) assert.ok(notes.includes(figures(k)[0]), k);
  assert.ok(notes.includes(`Of the ${fmt(want.codes)} codes, ${fmt(want.catalog)} still rest on that catalog alone`));
  const teuk = J.reduce((n, l) => n + Object.values(l.grades).filter(g => g === "single:teuktrey").length, 0);
  assert.ok(read("NOTICE.md").includes(`but ${teuk} of the ${fmt(want.codes)} rest on Teuk Trey alone`));
  const main = J.filter(l => !K.layouts.get(l.id).parent), codes = l => (l.count.agreed || 0) + (l.count.single || 0) + (l.count.ruled || 0);
  const only = main.reduce((n, l) => n + Object.values(l.grades).filter(g => g === "single:catalog").length, 0);
  assert.ok(notes.includes(`the count is ${only} of ${fmt(main.reduce((n, l) => n + codes(l), 0))}.`));
  assert.ok(notes.includes(`repeats ${codes(JSON.parse(read("data/layouts.json")).find(l => l.id === "khek-mac"))} codes`));
  assert.ok(findings.includes(`the tables give readings for ${fmt(want.codes)} codes`));
  assert.ok(findings.includes(`Another ${fmt(want.open)} codes are open`));
  for (const k of ["detected", "likely"]) assert.ok(findings.includes(figures(k)[0]), k);
  // Every figure of the page is one of these.
  assert.deepEqual([...new Set([...html.matchAll(/data-figure="([^"]+)"/g)].map(m => m[1]))].sort(), [...Object.keys(want), "letters", "share", "detected", "likely"].sort());
});

test("a link to the page has a preview: its name, what it does, and a picture that is there", () => {
  // Open Graph names its tags with property, the others with name: programs that draw previews ask for the right one.
  const meta = name => html.match(new RegExp(`<meta ${name.startsWith("og:") ? "property" : "name"}="${name}" content="([^"]+)">`))?.[1];
  const address = read("README.md").match(/\*\*\[Open Khmercode\]\(([^)]+)\)\*\*/)[1], image = meta("og:image");
  assert.equal(meta("og:title"), html.match(/<title>([^<]+)<\/title>/)[1]);
  assert.equal(meta("og:description"), meta("description"));
  assert.deepEqual([meta("og:type"), meta("og:url"), meta("twitter:card")], ["website", address, "summary_large_image"]);
  assert.equal(html.match(/<link rel="canonical" href="([^"]+)">/)?.[1], address);
  assert.equal(image, address + "docs/preview.png");  // letter for letter: the site tells capitals apart, Windows does not
  const png = fs.readFileSync(path.join(__dirname, "../docs/preview.png"));
  assert.deepEqual([png.toString("latin1", 1, 4), png.readUInt32BE(16), png.readUInt32BE(20)], ["PNG", 1200, 630]);
});

test("what the list of layouts says a draft rests on is what most of its codes rest on", () => {
  // The page words what data/figures.js says; every kind of evidence a draft can rest on has its words.
  const F = require("../data/figures.js"), app = read("js/app.js");
  const J = JSON.parse(read("data/layouts.json"));
  for (const l of J.filter(l => l.draft)) {
    const most = Object.entries(l.singles).sort((a, b) => b[1] - a[1])[0][0];
    assert.equal(F.restsOn[l.id], most, l.id);
    assert.match(app, new RegExp(`\\b${most}: "`), most);
  }
  assert.equal(Object.keys(F.restsOn).length, J.filter(l => l.draft).length);
});

test("the page asks for nothing outside itself", () => {
  // Scripts, styles, fonts, and icons are files of the page; only links followed by hand lead elsewhere.
  // The canonical address is named for search engines: nothing asks for it.
  const refs = [...html.matchAll(/<(script|link|img|iframe|source)\b[^>]*\b(?:src|href)="([^"]+)"/g)].filter(m => !m[0].startsWith('<link rel="canonical"')).map(m => m[2]);
  assert.ok(refs.length > 8);
  for (const r of refs) assert.ok(!/^[a-z]+:|^\/\//i.test(r), r);
  for (const r of refs) assert.ok(fs.existsSync(path.join(__dirname, "..", r)), r);
  const css = read("css/style.css");
  for (const [, u] of css.matchAll(/url\("?([^")]+)"?\)/g)) { assert.ok(!/^[a-z]+:/i.test(u), u); assert.ok(fs.existsSync(path.join(__dirname, "..", "css", u)), u); }
  // No script of the page asks for anything over the network.
  for (const f of fs.readdirSync(path.join(__dirname, "..", "js"))) assert.doesNotMatch(read("js/" + f), /\bfetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|import\(|new Worker\(|importScripts/, f);
  // Every script is deferred, and the page says what it needs without them.
  assert.ok([...html.matchAll(/<script\b[^>]*\bsrc=[^>]*>/g)].every(m => /\bdefer\b/.test(m[0])));
  assert.match(html, /<noscript>/);
});

test("the fonts and pictures the page carries come with their licenses", () => {
  for (const f of ["arimo.woff2", "cambo.ttf", "noto-serif-khmer.woff2", "tinos.woff2"]) {
    assert.ok(fs.existsSync(path.join(__dirname, "..", "webfonts", f)), f);
    assert.ok(fs.existsSync(path.join(__dirname, "..", "webfonts", "OFL-" + f.replace(/\.\w+$/, "") + ".txt")), f);
  }
  assert.ok(fs.existsSync(path.join(__dirname, "..", "docs", "licenses", "khmerlbdict-MIT.txt")));
  // Settled on 2026-12-21, word for word.
  assert.ok(read("README.md").includes("The wordmark and the icon are not covered by the MIT License. They are built from AngloAngkor, a commercial font, under its license, and remain the project's own marks: copies and forks of the page should replace them."));
});

test("the wanted fonts contact stays masked in the guide and on the site", () => {
  const address = html.match(/class="project-address">([^<]+)</)[1];
  assert.match(address, /^[a-z.]+☆gmail\.com$/);
  for (const text of [html, read("docs/WANTED.md"), read("README.md")]) {
    assert.ok(text.includes(address) && text.includes("(☆ → @)"));
    assert.ok(!text.includes(address.replace("☆", "@")));
  }
});
