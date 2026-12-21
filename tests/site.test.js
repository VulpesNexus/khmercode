const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const K = require("../js/khmercode.js"); require("../data/layouts.js");
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const html = read("index.html");
const figures = name => [...html.matchAll(new RegExp(`data-figure="${name}">([^<]+)<`, "g"))].map(m => m[1]);
const fmt = n => n.toLocaleString("en");
// Khek's table keyed by the Mac Roman characters a PDF gives: no layout of its own, and not counted as one.
const REKEYED = ["khek-mac"];

test("the figures of About are those of the data, of README, and of FINDINGS", () => {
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
  const readme = read("README.md"), findings = read("docs/FINDINGS.md");
  assert.ok(readme.includes(`a table for ${want.layouts} layouts`));
  assert.ok(readme.includes(`checked on ${figures("letters")[0]} letters of real text`));
  assert.ok(readme.includes(`${figures("share")[0]} of the letters fall in words the dictionaries know`));
  for (const k of ["detected", "likely"]) assert.ok(findings.includes(figures(k)[0]), k);
  // Every figure of the page is one of these.
  assert.deepEqual([...new Set([...html.matchAll(/data-figure="([^"]+)"/g)].map(m => m[1]))].sort(), [...Object.keys(want), "letters", "share", "detected", "likely"].sort());
});

test("what the list of layouts says a draft rests on is what most of its codes rest on", () => {
  const app = read("js/app.js"), drafts = JSON.parse(app.match(/const DRAFTS = (\{[^}]+\});/)[1].replace(/(\w+):/g, '"$1":'));
  const SAYS = { catalog: "the catalog’s tables", machine: "the drawings of its font" };
  const J = JSON.parse(read("data/layouts.json"));
  for (const l of J.filter(l => l.draft)) {
    const most = Object.entries(l.singles).sort((a, b) => b[1] - a[1])[0][0];
    assert.equal(drafts[l.id], SAYS[most], l.id);
  }
  assert.equal(Object.keys(drafts).length, J.filter(l => l.draft).length);
});

test("the page asks for nothing outside itself", () => {
  // Scripts, styles, fonts, and icons are files of the page; only links followed by hand lead elsewhere.
  const refs = [...html.matchAll(/<(script|link|img|iframe|source)\b[^>]*\b(?:src|href)="([^"]+)"/g)].map(m => m[2]);
  assert.ok(refs.length > 8);
  for (const r of refs) assert.ok(!/^[a-z]+:|^\/\//i.test(r), r);
  for (const r of refs) assert.ok(fs.existsSync(path.join(__dirname, "..", r)), r);
  const css = read("css/style.css");
  for (const [, u] of css.matchAll(/url\("?([^")]+)"?\)/g)) { assert.ok(!/^[a-z]+:/i.test(u), u); assert.ok(fs.existsSync(path.join(__dirname, "..", "css", u)), u); }
  for (const f of ["js/app.js", "js/wordmark.js", "js/khmercode.js"]) assert.doesNotMatch(read(f), /\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|import\(/, f);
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
