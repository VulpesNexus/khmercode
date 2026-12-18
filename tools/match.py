"""Labels legacy codes from near-identical drawings in Unicode Khmer fonts, carries the labels between legacy fonts that
share drawings, and groups the fonts by layout. python -I match.py raster.npz outlines.json layouts.json [threshold]"""
import sys, io, json, collections
import numpy as np
from scipy.spatial import cKDTree
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf8")
z = np.load(sys.argv[1]); P = z["pics"].astype("float32"); M = json.loads(str(z["meta"]))
F = json.load(open(sys.argv[2], encoding="utf8")); T = float(sys.argv[4]) if len(sys.argv) > 4 else 0.10
# shape picture plus proportions and height above the baseline, so that a subscript is not taken for a mark above
extra = np.array([[m[3] / max(m[4], 1e-3) if m[3] < m[4] else 2 - m[4] / max(m[3], 1e-3), np.clip(m[5], -1, 1.5)] for m in M], dtype="float32")
P = P - P.mean(1, keepdims=True); P /= np.linalg.norm(P, axis=1, keepdims=True) + 1e-9
rng = np.random.default_rng(1); sample = P[rng.choice(len(P), min(40000, len(P)), replace=False)]
_, _, Vt = np.linalg.svd(sample - sample.mean(0), full_matrices=False)
X = np.hstack([(P - sample.mean(0)) @ Vt[:64].T, 0.5 * extra])
isU = np.array([m[1] == "U" for m in M]); iu = np.where(isU)[0]; il = np.where(~isU)[0]
print(len(iu), "Unicode glyphs,", len(il), "legacy glyphs")
tree = cKDTree(X[iu]); d, j = tree.query(X[il], k=1)
print("distance to the nearest Unicode glyph, percentiles 5/25/50/75:", np.round(np.percentile(d, [5, 25, 50, 75]), 3))
lab = {}   # (font, code) -> label
for k, (dist, jj) in enumerate(zip(d, j)):
    if dist < T: m = M[il[k]]; lab[(m[0], m[2])] = M[iu[jj]][2]
per = collections.Counter(h for h, _ in lab)
print("legacy fonts with 40 or more codes labeled from a Unicode twin:", sum(1 for v in per.values() if v >= 40), "| 20+:", sum(1 for v in per.values() if v >= 20))
# carry labels: legacy glyph to labeled legacy glyph, a few rounds
idx = {(M[i][0], M[i][2]): i for i in il}
for rnd in range(5):
    src = [idx[k] for k in lab]; names = [lab[k] for k in lab]
    t2 = cKDTree(X[src]); rest = [i for i in il if (M[i][0], M[i][2]) not in lab]
    if not rest: break
    d2, j2 = t2.query(X[rest], k=1); new = 0
    for i, dist, jj in zip(rest, d2, j2):
        if dist < T * 0.8: lab[(M[i][0], M[i][2])] = names[jj]; new += 1
    print("round", rnd, "labels carried:", new)
    if new < 200: break
fonts = collections.defaultdict(dict)
for (h, c), l in lab.items(): fonts[h][c] = l
nglyph = collections.Counter(M[i][0] for i in il)
good = {h: m for h, m in fonts.items() if len(m) >= 40 and len(m) >= 0.45 * nglyph[h]}
print("legacy fonts with at least 40 codes and 45 % of their glyphs labeled:", len(good), "of", len(nglyph), "candidates")
groups = []
for h, m in sorted(good.items(), key=lambda kv: -len(kv[1])):
    best = None
    for g in groups:
        common = [c for c in m if c in g["map"]]
        if len(common) < 25: continue
        bad = sum(1 for c in common if g["map"][c].most_common(1)[0][0] != m[c]) / len(common)
        if bad <= 0.12 and (best is None or bad < best[1]): best = (g, bad)
    if best is None: groups.append({"map": collections.defaultdict(collections.Counter), "fonts": []}); best = (groups[-1], 0)
    for c, l in m.items(): best[0]["map"][c][l] += 1
    best[0]["fonts"].append(F[h]["name"] or F[h]["paths"][0])
groups.sort(key=lambda g: -len(g["fonts"])); out = []
for k, g in enumerate(groups):
    m = {c: v.most_common(1)[0][0] for c, v in g["map"].items() if v.most_common(1)[0][1] >= max(1, 0.3 * len(g["fonts"]))}
    sure = sum(1 for c, v in g["map"].items() if c in m and v.most_common(1)[0][1] >= 0.8 * sum(v.values()))
    out.append({"fonts": sorted(set(g["fonts"])), "map": {f"{c:02X}": l for c, l in sorted(m.items())}})
    print(f"\nLAYOUT {k+1}: {len(g['fonts'])} fonts, {len(m)} codes labeled ({sure} agreed by 80 % of the fonts) |", "; ".join(sorted(set(g["fonts"])))[:260])
    print("   k x K G s m a n r =", " ".join(m.get(ord(ch), "?") for ch in "kxKGsmanr"))
json.dump(out, open(sys.argv[3], "w", encoding="utf8"), ensure_ascii=False, indent=1)
