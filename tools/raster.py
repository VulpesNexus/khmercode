"""Small pictures of the glyphs of every font, drawn from the outlines, so that near-identical drawings can be matched
whatever their scale or point structure. python -I raster.py <out.npz> <outlines.json> <folder>..."""
import sys, os, io, json, hashlib, warnings, logging
import numpy as np
from PIL import Image, ImageDraw, ImageChops
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from outlines import labels
logging.disable(logging.CRITICAL); warnings.simplefilter("ignore")
N, SS = 24, 4

def contours(gs, name):
    pen = DecomposingRecordingPen(gs)
    try: gs[name].draw(pen)
    except Exception: return []
    out, cur, last = [], [], None
    for op, a in pen.value:
        if op == "moveTo":
            if len(cur) > 2: out.append(cur)
            cur = [a[0]]; last = a[0]
        elif op == "lineTo": cur.append(a[0]); last = a[0]
        elif op == "qCurveTo":
            pts = [p for p in a]
            if pts[-1] is None: pts = pts[:-1] + [pts[0]]
            # implied on-curve points between consecutive off-curve ones
            for i in range(len(pts) - 1):
                c = pts[i]; e = pts[i + 1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                if last is None: last = e
                for t in (0.25, 0.5, 0.75, 1): cur.append(((1-t)**2*last[0] + 2*t*(1-t)*c[0] + t*t*e[0], (1-t)**2*last[1] + 2*t*(1-t)*c[1] + t*t*e[1]))
                last = e
        elif op == "curveTo":
            c1, c2, e = a
            for t in (0.2, 0.4, 0.6, 0.8, 1): cur.append(((1-t)**3*last[0] + 3*t*(1-t)**2*c1[0] + 3*t*t*(1-t)*c2[0] + t**3*e[0], (1-t)**3*last[1] + 3*t*(1-t)**2*c1[1] + 3*t*t*(1-t)*c2[1] + t**3*e[1]))
            last = e
    if len(cur) > 2: out.append(cur)
    return out

def picture(gs, name, upm):
    cs = contours(gs, name)
    if not cs: return None
    xs = [p[0] for c in cs for p in c]; ys = [p[1] for c in cs for p in c]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); w, h = x1 - x0, y1 - y0
    if max(w, h) < upm * 0.02: return None
    S = N * SS; s = (S - 2) / max(w, h); ox = (S - w * s) / 2; oy = (S - h * s) / 2
    im = Image.new("1", (S, S), 0)
    for c in cs:
        m = Image.new("1", (S, S), 0)
        ImageDraw.Draw(m).polygon([(ox + (p[0] - x0) * s, S - (oy + (p[1] - y0) * s)) for p in c], fill=1)
        im = ImageChops.logical_xor(im, m)
    a = np.asarray(im.convert("L").resize((N, N), Image.BOX), dtype="float32") / 255
    return a.ravel(), (w / upm, h / upm, y0 / upm)

F = json.load(open(sys.argv[2], encoding="utf8"))
want = {h: e for h, e in F.items() if "codes" in e and (e["khmer"] > 40 or len(e["codes"]) > 80)}
pics, meta, done = [], [], set()
for root in sys.argv[3:]:
    for h, e in want.items():
        if h in done: continue
        p = os.path.join(root, e["paths"][0])
        if not os.path.exists(p): continue
        done.add(h)
        try:
            f = TTFont(p, fontNumber=0, lazy=True); upm = f["head"].unitsPerEm; gs = f.getGlyphSet()
            cm = {}
            for t in f["cmap"].tables:
                for c, g in t.cmap.items(): cm.setdefault(c - 0xF000 if 0xF000 <= c <= 0xF0FF else c, g)
            if e["khmer"] > 40:
                for g, l in labels(f).items():
                    r = picture(gs, g, upm)
                    if r: pics.append(r[0]); meta.append((h, "U", l, *r[1]))
            else:
                for c in range(0x21, 0x100):
                    if c in cm:
                        r = picture(gs, cm[c], upm)
                        if r: pics.append(r[0]); meta.append((h, "L", c, *r[1]))
        except Exception: pass
np.savez_compressed(sys.argv[1], pics=np.array(pics, dtype="float16"), meta=json.dumps(meta, ensure_ascii=False))
print(len(done), "fonts,", len(pics), "pictures")
