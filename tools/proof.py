"""Proof sheets: for the codes of a layout that are not settled, the glyph as two of its fonts draw it, beside the sign
proposed and the sign an older table gives. Made to be read by eye.

python -I proof.py <layouts.json> <outlines.json> <older-tables.json> <out folder> <layout number> <font folder>..."""
import sys, os, io, json
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from outlines import CP1252
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf8")
CANON = {"ឣ": "អ", "ឤ": "អា", "ោ": "ា", "ើ": "ី", "\u17D2ដ": "\u17D2ត"}
norm = lambda s: CANON.get(s.replace("\u200b", ""), s.replace("\u200b", ""))

def review(l, older):
    t = older.get(l["older"]["table"], {}) if l["older"]["agreement"] >= 0.8 else {}
    out = []
    for c, e in l["codes"].items():
        ch = chr(int(c, 16)); old = norm(t[ch]) if ch in t else None
        if old is not None and old == e["sign"]: continue
        if old is None and e["share"] >= 0.9 and e["weight"] >= 6: continue
        out.append((c, e, old))
    # CODES=00B9,00D8 in the environment limits the sheet to those codes.
    only = [x for x in os.environ.get("CODES", "").split(",") if x]
    return [(c, l["codes"][c], norm(t[chr(int(c, 16))]) if chr(int(c, 16)) in t else None) for c in only if c in l["codes"]] if only else out

def main():
    L = json.load(open(sys.argv[1], encoding="utf8")); F = json.load(open(sys.argv[2], encoding="utf8"))
    older = json.load(open(sys.argv[3], encoding="utf8")); out = sys.argv[4]; k = int(sys.argv[5]); roots = sys.argv[6:]
    os.makedirs(out, exist_ok=True)
    def find(e):
        for r in roots:
            for p in e["paths"]:
                if os.path.exists(os.path.join(r, p)): return os.path.join(r, p)
    byname = {}
    for e in F.values():
        if "codes" in e: byname.setdefault(e["name"] or os.path.basename(e["paths"][0]), e)
    uni = next(find(e) for e in F.values() if e.get("khmer", 0) > 100 and "Khmer OS" == (e.get("name") or "") and find(e))
    ufont = ImageFont.truetype(uni, 30, layout_engine=ImageFont.Layout.BASIC); small = ImageFont.truetype("arial.ttf", 13)
    l = L[k - 1]; todo = review(l, older) if len(sys.argv) > 5 else []
    members = [byname[n] for n in l["fonts"] if n in byname and find(byname[n])]
    # the two member fonts that have the most of the codes, of different typefaces if possible
    # two member fonts that carry the name of the layout and have the most codes, of different typefaces if possible
    members.sort(key=lambda e: (not (e["name"] or "").lower().startswith(l["name"].lower()[:4]), -len(e["codes"])))
    pick = members[:1] + ([m for m in members[1:] if m["name"][-2:] != members[0]["name"][-2:]][:1] or members[1:2])
    fonts = []
    for e in pick:
        p = find(e)
        try: fonts.append((ImageFont.truetype(p, 54, layout_engine=ImageFont.Layout.BASIC, encoding="symb" if e.get("sym") else "unic"), e))
        except Exception: fonts.append((ImageFont.truetype(p, 54, layout_engine=ImageFont.Layout.BASIC), e))
    W, H, COLS, ROWS = 200, 150, 6, 5
    for page in range(0, len(todo), COLS * ROWS):
        im = Image.new("RGB", (W * COLS, H * ROWS), "white"); d = ImageDraw.Draw(im); lines = []
        for n, (c, e, old) in enumerate(todo[page:page + COLS * ROWS]):
            x, y = (n % COLS) * W, (n // COLS) * H; code = int(c, 16)
            d.rectangle([x, y, x + W - 1, y + H - 1], outline="#bbb")
            d.text((x + 4, y + 2), f"{n + 1}  {c}", fill="#06c", font=small)
            for j, (f, fe) in enumerate(fonts):
                bx = x + 38 + j * 70; by = y + 92
                d.line([bx - 30, by, bx + 40, by], fill="#f99")
                ch = chr(CP1252.get(code, 0x20) + 0xF000) if fe.get("sym") else chr(code)
                try: d.text((bx, by), ch, fill="black", font=f, anchor="ls")
                except Exception: pass
            d.text((x + 150, y + 118), e["sign"].replace("\u17D2", "_"), fill="#070", font=ufont, anchor="ls")
            if old: d.text((x + 150, y + 145), old.replace("\u17D2", "_"), fill="#a00", font=ImageFont.truetype(uni, 20, layout_engine=ImageFont.Layout.BASIC), anchor="ls")
            lines.append(f"{n + 1}:{c} {e['sign']}" + (f" (older {old})" if old else "") + f" share {e['share']}" + (f" also {'/'.join(e['also'])}" if e["also"] else ""))
        name = os.path.join(out, f"layout{k:02d}-{page // (COLS * ROWS) + 1}.png"); im.save(name)
        print(name); print(" | ".join(lines))
    print("fonts shown:", [fe["name"] for _, fe in fonts])

if __name__ == "__main__": main()
