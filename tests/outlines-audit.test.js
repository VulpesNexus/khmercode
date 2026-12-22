// Exercise the public command on a small TrueType file. No external fonts are needed.
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { spawnSync } = require("node:child_process");
const script = path.resolve(__dirname, "../tools/outlines.py");
const fixture = String.raw`
import sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib.tables._c_m_a_p import CmapSubtable

def triangle(w, y):
    p = TTGlyphPen(None)
    if w:
        p.moveTo((0, y))
        p.lineTo((w, y))
        p.lineTo((w, y+300))
        p.closePath()
    return p.glyph()

# The hidden twin precedes its mapped copy. The last two triangles have the same shape as A, at another height.
glyphs = {".notdef": (50, 0), "A": (300, 0), "hidden": (450, 10), "copy": (300, 0), "extra": (450, 10),
          "blank": (0, 0), "variation": (500, 0), "raised": (300, 20), "again": (300, 20)}
b = FontBuilder(1000, isTTF=True)
b.setupGlyphOrder(list(glyphs))
b.setupCharacterMap({65: "A", 0x0100: "A", 0x1780: "copy", 0x10000: "extra"})
for fmt, platform, encoding, mapping in [(0, 1, 0, {65: "extra", 128: "extra"}), (14, 0, 5, {})]:
    t = CmapSubtable.newSubtable(fmt)
    t.platformID, t.platEncID, t.language, t.cmap = platform, encoding, 0, mapping
    if fmt == 14: t.uvsDict = {0xFE0F: [(65, "variation"), (0x0100, None)]}
    b.font["cmap"].tables.append(t)
b.setupGlyf({g: triangle(*p) for g, p in glyphs.items()})
b.setupHorizontalMetrics({g: (600, 0) for g in glyphs})
b.setupHorizontalHeader(ascent=800, descent=-200)
b.setupNameTable({"familyName": "Audit", "styleName": "Regular", "fullName": "Audit Regular"})
b.setupOS2()
b.setupPost()
b.setupMaxp()
b.save(sys.argv[1])
`;

test("the optional glyph audit keeps raw positions and hidden drawings out of the text inventory",
  { skip: !!process.env.KHMERCODE_NO_PYTHON }, t => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "khmercode-outlines-"));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const run = (py, ...args) => spawnSync(py, ["-I", "-B", ...args], { encoding: "utf8", shell: false, windowsHide: true });
    const tried = [];
    const py = (process.env.PYTHON ? [process.env.PYTHON] : ["python", "python3"]).find(p => {
      const r = run(p, "-c", "import fontTools");
      if (r.status === 0) return true;
      tried.push(p + ": " + (r.error?.message || r.stderr || r.signal || r.status));
      return false;
    });
    assert.ok(py, "requires Python with fontTools: " + tried.join("; "));
    const ok = (...args) => {
      const r = run(py, ...args);
      assert.equal(r.status, 0, r.error?.message || r.stderr + r.stdout);
      return r.stdout;
    };
    const font = path.join(root, "one.ttf"), plain = path.join(root, "plain.json");
    const audited = path.join(root, "audited.json"), extra = path.join(root, "audit.json");
    ok("-c", fixture, font);
    fs.copyFileSync(font, path.join(root, "two.ttf"));
    fs.writeFileSync(path.join(root, "bad.ttf"), "broken");
    const before = ok(script, plain, root);
    assert.equal(fs.existsSync(extra), false);
    assert.equal(ok(script, audited, root, "--audit", extra), before);
    assert.deepEqual(fs.readFileSync(plain), fs.readFileSync(audited));

    const fonts = JSON.parse(fs.readFileSync(plain)), audit = JSON.parse(fs.readFileSync(extra));
    assert.deepEqual(Object.keys(audit), Object.keys(fonts));
    const hash = Object.keys(fonts).find(h => fonts[h].codes);
    assert.equal(fonts[hash].paths.length, 2);
    assert.deepEqual(Object.keys(fonts[hash].codes), ["65"]);
    assert.ok(audit[Object.keys(fonts).find(h => fonts[h].err)].err);
    const { aliases, mapped, unencoded } = audit[hash];
    assert.deepEqual(aliases.map(r => [r.gid, r.keys]), [[1, [65]]]);
    assert.ok(aliases[0].maps.some(m => m[2] === 0x100));
    assert.deepEqual(mapped.map(r => [r.gid, r.sameAs]), [[3, 1], [4, null], [6, null]]);
    assert.ok(mapped[1].maps.some(([p, e, cp]) => p === 1 && e === 0 && cp === 65));
    assert.ok(mapped[1].maps.some(([p, e, cp]) => p === 3 && e === 10 && cp === 0x10000));
    assert.deepEqual(mapped[2].maps, [[0, 5, 65, 0xfe0f]]);
    assert.deepEqual(unencoded.map(r => [r.gid, r.sameAs]), [[2, 4], [7, null], [8, 7]]);
    assert.equal(unencoded[1].shape[0], fonts[hash].codes[65][0]);
    assert.equal(unencoded[1].shape[1], 20);

    const conflict = run(py, script, plain, root, "--audit", plain);
    assert.notEqual(conflict.status, 0);
    assert.match(conflict.stderr, /different file/);
    assert.deepEqual(fs.readFileSync(plain), fs.readFileSync(audited));
  });
