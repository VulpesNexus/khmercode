"""Exact outlines of the glyphs of every font, so that one drawing issued under two layouts, or in a legacy font and its
Unicode remake, can be matched for certain. Run with python -I: outlines.py <out.json> <folder>... [--audit <audit.json>]"""
import argparse, sys, os, io, json, hashlib, warnings, logging
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fontkeys import CP1252, MACROMAN
logging.disable(logging.CRITICAL); warnings.simplefilter("ignore")

def shape(gs, name, upm, *, errors=None):
    pen = DecomposingRecordingPen(gs)
    try: gs[name].draw(pen)
    except Exception as ex:
        if errors is not None: errors.setdefault(name, type(ex).__name__)
        return None
    pts = [p for _, args in pen.value for p in args if p is not None]
    if len(pts) < 3: return None
    x0 = min(p[0] for p in pts); y0 = min(p[1] for p in pts); s = 500 / upm   # half-units of a 1000 em: small rounding differences vanish
    body = ";".join(op[0] + ",".join(f"{round((p[0]-x0)*s)}:{round((p[1]-y0)*s)}" for p in args if p is not None) for op, args in pen.value)
    return hashlib.md5(body.encode()).hexdigest()[:16], round(y0 * 1000 / upm)

def textmap(f):
    """character of the text -> glyph, as Windows shows the font. Returns the map and whether the font is a symbol font.
    A Unicode table is read as it is, for the characters of code page 1252 and of Mac Roman. Fonts made before 1998 hold
    the bytes 80, 8E, and 9E (€, Ž, and ž since) at the control characters of the same number, and so do some for others
    of 80 to 9F: such a glyph is the key's where the font has none at the key's own character. A symbol table holds
    bytes, and a Macintosh table bytes of Mac Roman; both are turned into the characters those bytes are on Windows,
    since that is how such text is stored."""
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
    if uni:
        out = {c: g for c, g in uni.items() if c in CP1252 or c in MACROMAN}
        for c, b in CP1252.items():
            if 0x80 <= b <= 0x9F and c not in out and b in uni: out[c] = uni[b]
        return out, False, uni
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

def audit_drawings(f, gs, upm, cm, codes, errors=None):
    """Inventory by glyph ID, apart from the text keys that vote. Each map position gives platform, encoding, and
    raw code, plus the selector for a non-default Unicode variation. An alias adds a position to a retained glyph.
    For other mapped glyphs, sameAs names a retained glyph with the same shape AND height. For unencoded drawings
    it may also name any mapped glyph or an earlier unencoded one, so a new drawing is counted just once."""
    if errors is None: errors = {}
    positions = {}
    for t in f["cmap"].tables:
        for cp, g in t.cmap.items():
            positions.setdefault(g, []).append((t.platformID, t.platEncID, cp))
        for selector, variants in getattr(t, "uvsDict", {}).items():
            for cp, g in variants:
                if g is not None:
                    positions.setdefault(g, []).append((t.platformID, t.platEncID, cp, selector))

    keys, known = {}, {}
    for cp, sig in codes.items():
        g = cm[cp]
        keys.setdefault(g, []).append(cp)
        known.setdefault(tuple(sig), f.getGlyphID(g))
    result = {"aliases": [], "mapped": [], "unencoded": []}
    for gid, g in enumerate(f.getGlyphOrder()):
        if not gid: continue
        maps = positions.get(g, [])
        if g in keys:
            if len({pos[2:] for pos in maps}) > 1:
                result["aliases"].append({"gid": gid, "keys": sorted(keys[g]), "maps": maps})
            continue
        if not maps and g in (".null", "nonmarkingreturn"): continue
        # A malformed glyph can be partially decoded after a failed read. Keep the first error.
        sig = None if g in errors else shape(gs, g, upm, errors=errors)
        if g in errors:
            result.setdefault("errors", []).append({"gid": gid, "maps": maps, "err": errors[g]})
            continue
        if not sig: continue
        row = {"gid": gid, "shape": sig}
        if maps:
            row.update(maps=maps, sameAs=known.get(sig))
            result["mapped"].append(row)
        else:
            result["unencoded"].append(row)
    # A mapped copy can follow its unencoded twin in glyph order.
    for row in result["mapped"]:
        known.setdefault(row["shape"], row["gid"])
    for row in result["unencoded"]:
        row["sameAs"] = known.get(row["shape"])
        known.setdefault(row["shape"], row["gid"])
    return result

def main():
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf8")
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("output")
    parser.add_argument("folders", nargs="+")
    parser.add_argument("--audit", metavar="FILE", help="write extra cmap positions and unencoded drawings separately by font hash")
    args = parser.parse_args()
    if args.audit and (os.path.normcase(os.path.realpath(args.output)) == os.path.normcase(os.path.realpath(args.audit))
                       or os.path.exists(args.output) and os.path.exists(args.audit) and os.path.samefile(args.output, args.audit)):
        parser.error("--audit must use a different file from the outline inventory")
    out = {}
    audit = {}
    for root in args.folders:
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
                    errors = {} if args.audit else None
                    e["codes"] = {c: shape(gs, g, upm, errors=errors) for c, g in cm.items()}
                    e["codes"] = {c: v for c, v in e["codes"].items() if v}
                    if khmer > 40:
                        lab = labels(f)
                        e["uni"] = {}
                        for g, l in lab.items():
                            s = shape(gs, g, upm)
                            if s: e["uni"].setdefault(s[0], l)
                    out[h] = e
                    if args.audit:
                        try: audit[h] = audit_drawings(f, gs, upm, cm, e["codes"], errors)
                        except Exception as ex: audit[h] = {"err": type(ex).__name__}
                except Exception as ex:
                    out[h] = {"paths": [p], "err": repr(ex)[:100]}
                    if args.audit: audit[h] = {"err": type(ex).__name__}
    with open(args.output, "w", encoding="utf8") as dest: json.dump(out, dest, ensure_ascii=False)
    if args.audit:
        with open(args.audit, "w", encoding="utf8") as dest: json.dump(audit, dest)
    ok = [e for e in out.values() if "codes" in e]
    print(len(out), "distinct fonts;", sum(1 for e in ok if e["khmer"] > 40), "with Unicode Khmer;", sum(1 for e in out.values() if "err" in e), "errors")

if __name__ == "__main__": main()
