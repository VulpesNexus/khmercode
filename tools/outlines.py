"""Exact outlines of the glyphs of every font, so that one drawing issued under two layouts, or in a legacy font and its
Unicode remake, can be matched for certain. Run with python -I: outlines.py <out.json> <folder>..."""
import sys, os, io, json, hashlib, warnings, logging
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
logging.disable(logging.CRITICAL); warnings.simplefilter("ignore")

def shape(gs, name, upm):
    pen = DecomposingRecordingPen(gs)
    try: gs[name].draw(pen)
    except Exception: return None
    pts = [p for _, args in pen.value for p in args if p is not None]
    if len(pts) < 3: return None
    x0 = min(p[0] for p in pts); y0 = min(p[1] for p in pts); s = 500 / upm   # half-units of a 1000 em: small rounding differences vanish
    body = ";".join(op[0] + ",".join(f"{round((p[0]-x0)*s)}:{round((p[1]-y0)*s)}" for p in args if p is not None) for op, args in pen.value)
    return hashlib.md5(body.encode()).hexdigest()[:16], round(y0 * 1000 / upm)

# The characters a legacy text is made of: what the bytes 21 to FF become when Windows reads them (code page 1252).
CP1252 = {}
for _b in range(0x21, 0x100):
    try: CP1252[ord(bytes([_b]).decode("cp1252"))] = _b
    except UnicodeDecodeError: pass

def textmap(f):
    """character of the text -> glyph, as Windows shows the font. Returns the map and whether the font is a symbol font.
    A Unicode table is read as it is. A symbol table holds bytes, and a Macintosh table bytes of Mac Roman; both are
    turned into the characters those bytes are on Windows, since that is how such text is stored."""
    uni, sym, mac = {}, {}, {}
    for t in f["cmap"].tables:
        if t.platformID == 3 and t.platEncID == 0:
            for c, g in t.cmap.items():
                b = c - 0xF000 if 0xF000 <= c <= 0xF0FF else c
                if 0x21 <= b <= 0xFF: sym.setdefault(b, g)
        elif t.platformID == 3 and t.platEncID in (1, 10) or t.platformID == 0:
            for c, g in t.cmap.items(): uni.setdefault(c, g)
        elif t.platformID == 1:
            for c, g in t.cmap.items():
                if 0x21 <= c <= 0xFF: mac.setdefault(c, g)
    # Some symbol fonts list their symbol area (F020 to F0FF) under the Unicode platform as well (VriKHmer CB and CN):
    # a "Unicode" table with no character of a text in it and no Khmer, but codes of that area, is a symbol table too.
    if uni and not any(c in CP1252 or 0x1780 <= c <= 0x17FF for c in uni) and any(0xF021 <= c <= 0xF0FF for c in uni):
        for c, g in uni.items():
            if 0xF021 <= c <= 0xF0FF: sym.setdefault(c - 0xF000, g)
        uni = {}
    if uni: return {c: g for c, g in uni.items() if c in CP1252}, False, uni
    by = sym or mac
    return {c: by[b] for c, b in CP1252.items() if b in by}, bool(sym), {}

def labels(f):
    """glyph name -> the Khmer it stands for, from the cmap and from the substitutions that build subscripts and ligatures."""
    cmap = f.getBestCmap() or {}
    lab = {}
    for c, g in cmap.items():
        if 0x1780 <= c <= 0x17FF or 0x19E0 <= c <= 0x19FF: lab.setdefault(g, chr(c))
    if "GSUB" not in f: return lab
    for _ in range(3):
        for lk in f["GSUB"].table.LookupList.Lookup:
            for st in lk.SubTable:
                if st.LookupType == 7: st = st.ExtSubTable
                if st.LookupType == 4:
                    for first, ligs in st.ligatures.items():
                        for lig in ligs:
                            comp = [first] + lig.Component
                            if all(c in lab for c in comp): lab.setdefault(lig.LigGlyph, "".join(lab[c] for c in comp))
                elif st.LookupType == 1:
                    for a, b in st.mapping.items():
                        if a in lab: lab.setdefault(b, lab[a])
    return lab

def main():
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf8")
    out = {}
    for root in sys.argv[2:]:
        for d, _, fs in os.walk(root):
            for fn in sorted(fs):
                if not fn.lower().endswith(".ttf"): continue
                p = os.path.join(d, fn)
                # Large files are collections of other scripts, left out unless named: ALSO=Code2000.ttf|Other.ttf
                if os.path.getsize(p) > 3_000_000 and fn.lower() not in os.environ.get("ALSO", "").lower().split("|"): continue
                h = hashlib.sha256(open(p, "rb").read()).hexdigest()[:16]
                if h in out: out[h]["paths"].append(os.path.relpath(p, root).replace("\\", "/")); continue
                try:
                    f = TTFont(p, fontNumber=0, lazy=True); upm = f["head"].unitsPerEm; gs = f.getGlyphSet()
                    cm, sym, uni = textmap(f)
                    name = next((n.toUnicode() for n in f["name"].names if n.nameID == 4), "") or next((n.toUnicode() for n in f["name"].names if n.nameID == 1), "")
                    khmer = sum(1 for c in uni if 0x1780 <= c <= 0x17FF)
                    e = {"paths": [os.path.relpath(p, root).replace("\\", "/")], "name": name, "khmer": khmer, "sym": sym}
                    e["codes"] = {c: shape(gs, g, upm) for c, g in cm.items()}
                    e["codes"] = {c: v for c, v in e["codes"].items() if v}
                    if khmer > 40:
                        lab = labels(f)
                        e["uni"] = {}
                        for g, l in lab.items():
                            s = shape(gs, g, upm)
                            if s: e["uni"].setdefault(s[0], l)
                    out[h] = e
                except Exception as ex: out[h] = {"paths": [p], "err": repr(ex)[:100]}
    json.dump(out, open(sys.argv[1], "w", encoding="utf8"), ensure_ascii=False)
    ok = [e for e in out.values() if "codes" in e]
    print(len(out), "distinct fonts;", sum(1 for e in ok if e["khmer"] > 40), "with Unicode Khmer;", sum(1 for e in out.values() if "err" in e), "errors")

if __name__ == "__main__": main()
