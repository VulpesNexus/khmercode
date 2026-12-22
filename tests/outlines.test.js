// The keys tools/outlines.py finds in a font. It is Python, with fontTools: the test runs it with the Python named in
// PYTHON, or "python" or "python3", and fails when none of them can, unless KHMERCODE_NO_PYTHON is set.
const test = require("node:test"), assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process"), path = require("node:path");
const SCRIPT = `
import sys, json
sys.path.insert(0, sys.argv[1])
from outlines import textmap
class T:
    def __init__(s, p, e, m): s.platformID, s.platEncID, s.cmap = p, e, m
class C: pass
def font(*tables):
    c = C(); c.tables = [T(p, e, {int(k): v for k, v in m.items()}) for p, e, m in tables]; return {"cmap": c}
print(json.dumps([{f"{k:04X}": g for k, g in textmap(font(*t))[0].items()} for t in json.loads(sys.argv[2])]))
`;
function python(script, ...args) {
  const tried = [];
  for (const py of process.env.PYTHON ? [process.env.PYTHON] : ["python", "python3"]) {
    const r = spawnSync(py, ["-I", "-c", script, path.join(__dirname, "..", "tools"), ...args],
      { encoding: "utf8", shell: false, windowsHide: true });
    if (r.status === 0) return JSON.parse(r.stdout);
    if (r.error?.code !== "ENOENT" && !r.stderr?.includes("No module named 'fontTools'")) {
      assert.fail(r.error?.message || py + " exited " + (r.status ?? r.signal) + "\n" + r.stderr + r.stdout);
    }
    tried.push(py + ": " + (r.error?.message || r.stderr.trim().split("\n").pop()));
  }
  assert.fail("no Python with fontTools: " + tried.join("; "));
}
test("every key a font draws is read, those code page 1252 leaves out included (2026-12-22)", { skip: process.env.KHMERCODE_NO_PYTHON ? "KHMERCODE_NO_PYTHON is set" : false }, () => {
  const [windows, both, macintosh, symbol, bytes] = python(SCRIPT, JSON.stringify([
    // a Windows font made before 1998: 80, 8E, 9E, and the five undefined bytes at the control characters
    [[3, 1, { 0x41: "A", 0x80: "c128", 0x81: "c129", 0x8D: "c141", 0x8E: "c142", 0x8F: "c143", 0x90: "c144", 0x9D: "c157", 0x9E: "c158", 0x2018: "quoteleft" }]],
    // a font with a glyph at the key's own character keeps it
    [[3, 1, { 0x41: "A", 0x80: "control", 0x20AC: "Euro" }]],
    // a font converted from the Macintosh, with both names of Ω and ∆
    [[3, 1, { 0x41: "A", 0x2202: "partialdiff", 0x2206: "increment", 0x2126: "Ohm", 0x02D8: "breve", 0x0411: "cyrillic" }]],
    [[3, 0, { 0xF041: "A", 0xF081: "g81", 0xF08E: "g8E" }]],
    [[1, 0, { 0x41: "A", 0x90: "g90" }]]]));
  assert.deepEqual(windows, { "0041": "A", "0081": "c129", "008D": "c141", "008F": "c143", "0090": "c144", "009D": "c157",
    "2018": "quoteleft", "20AC": "c128", "017D": "c142", "017E": "c158" });
  assert.equal(both["20AC"], "Euro");
  assert.deepEqual(macintosh, { "0041": "A", "2202": "partialdiff", "2206": "increment", "2126": "Ohm", "02D8": "breve" });
  assert.deepEqual(symbol, { "0041": "A", "0081": "g81", "017D": "g8E" });
  assert.deepEqual(bytes, { "0041": "A", "0090": "g90" });
});
test("Mac-only characters never vote on Windows keys and aliases cannot outvote the Mac glyph",
  { skip: !!process.env.KHMERCODE_NO_PYTHON }, () => {
    const results = python(`
import sys, json
sys.path.insert(0, sys.argv[1])
from fontkeys import text_labels, windows
chars = {"2202": "partial", "00C5": "ring", "00E7": "cedilla", "2126": "Ohm"}
def labels(t, lo=None, mac=True):
    return text_labels({"tight": t, "loose": lo or {}}, mac)
both = {"00AF": "canonical", "02C9": "alias"}
every = {f"{ord(bytes([b]).decode('mac_roman')):04X}": b for b in range(33, 256)}
assert labels(every)[0] == {windows(b): b for b in range(33, 256)}
print(json.dumps([labels(chars, mac=False), labels(chars), labels(both), labels(dict(reversed(both.items()))),
                  labels({"02C9": "alias"}, {"00AF": ["canonical", 0.6]})]))
`);
    assert.deepEqual(results[0], [{ "Å": "ring", "ç": "cedilla" }, {}]);
    assert.deepEqual(results[1], [{ "¶": "partial", "\u0081": "ring", "\u008D": "cedilla", "½": "Ohm" }, {}]);
    assert.deepEqual(results[2], [{ "ø": "canonical" }, {}]);
    assert.deepEqual(results[3], results[2]);
    assert.deepEqual(results[4], [{}, { "ø": ["canonical", 0.6] }]);
  });
