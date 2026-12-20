"""Builds the layouts: labels the codes of every legacy Khmer font, sorts the fonts by layout, and writes one table for
each layout with how well its fonts agree.

python -I build.py <raster.npz> <outlines.json> <out folder> [older-tables.json]

Labels come in two strengths. A tight label is a legacy glyph that is nearly the same picture as a glyph of a Unicode
Khmer font, or as a legacy glyph labeled that way. A loose label is a vote among the most similar labeled glyphs of any
typeface. Tight labels found the layouts; loose ones only place a font that has no twin into a layout already found, or
gather such fonts into a new one.
"""
import sys, os, io, json, collections
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf8")
TIGHT, LOOSE, K = 0.10, 0.42, 7

# One drawing, several names: what a legacy font draws on one code is the simplest of them.
CANON = {"ឣ": "អ", "ឤ": "អា", "ោ": "ា", "ើ": "ី", "\u17D2ដ": "\u17D2ត"}
canon = lambda l: CANON.get(l, l)

def nearest(Q, R, k, chunk=400):
    """For each row of Q, the k nearest rows of R: distances and indexes."""
    r2 = (R * R).sum(1); D = np.empty((len(Q), k), "float32"); I = np.empty((len(Q), k), "int64")
    for s in range(0, len(Q), chunk):
        q = Q[s:s + chunk]; d = (q * q).sum(1)[:, None] + r2[None, :] - 2 * q @ R.T
        idx = np.argpartition(d, k - 1, axis=1)[:, :k]; dd = np.take_along_axis(d, idx, 1); o = np.argsort(dd, 1)
        I[s:s + chunk] = np.take_along_axis(idx, o, 1); D[s:s + chunk] = np.sqrt(np.maximum(np.take_along_axis(dd, o, 1), 0))
    return D, I

def main():
    z = np.load(sys.argv[1]); P = z["pics"].astype("float32"); M = json.loads(str(z["meta"]))
    F = json.load(open(sys.argv[2], encoding="utf8")); out = sys.argv[3]; os.makedirs(out, exist_ok=True)
    older = json.load(open(sys.argv[4], encoding="utf8")) if len(sys.argv) > 4 else {}
    extra = np.array([[m[3] / max(m[4], 1e-3) if m[3] < m[4] else 2 - m[4] / max(m[3], 1e-3), np.clip(m[5], -1, 1.5)] for m in M], dtype="float32")
    P = P - P.mean(1, keepdims=True); P /= np.linalg.norm(P, axis=1, keepdims=True) + 1e-9
    rng = np.random.default_rng(1); S = P[rng.choice(len(P), min(40000, len(P)), replace=False)]; mu = S.mean(0)
    Vt = np.linalg.svd(S - mu, full_matrices=False)[2]
    X = np.hstack([(P - mu) @ Vt[:64].T, 0.5 * extra]).astype("float32")
    isU = np.array([m[1] == "U" for m in M]); iu = np.where(isU)[0]; il = np.where(~isU)[0]
    ulab = [canon(M[i][2]) for i in iu]

    # ---- which fonts are Latin: their letters look like the letters of ordinary fonts ----
    by = collections.defaultdict(dict)
    for i in il: by[M[i][0]][M[i][2]] = i
    letters = [c for c in range(0x41, 0x7B) if chr(c).isalpha()]
    ref = collections.defaultdict(list)   # letter -> pictures in fonts that are surely Latin (name says so)
    surely = [h for h in by if any(k in (F[h]["name"] or "").lower() for k in ("arial", "times new", "courier", "helvetica", "verdana", "tahoma", "garamond", "myriad", "minion"))]
    for h in surely:
        for c in letters:
            if c in by[h]: ref[c].append(P[by[h][c]])
    latin = {}
    for h, codes in by.items():
        s = [max(float(P[codes[c]] @ r) for r in ref[c][:40]) for c in letters if c in codes and ref[c]]
        latin[h] = float(np.median(s)) if len(s) > 20 else 0.0
    cand = [h for h in by if latin[h] < 0.62 and len(by[h]) >= 60]
    # Legacy fonts keep some Latin digits and punctuation, on other keys. They are labeled from ordinary fonts, so
    # that a Latin 7 is not forced into the Khmer sign it resembles most.
    PLAIN = [ord(ch) for ch in "0123456789!?.,;:()[]{}<>/\\|+-=*%#@&$\"'_~^`" + "\u2018\u2019\u201C\u201D\u2013\u2014\u2026\u00AB\u00BB\u00D7\u00F7"]
    li = np.array([by[h][c] for h in surely[:40] for c in PLAIN if c in by[h]], dtype="int64")
    iu = np.concatenate([iu, li]); ulab = ulab + [chr(M[i][2]) for i in li]
    isK = lambda l: any("\u1780" <= ch <= "\u17ff" or "\u19e0" <= ch <= "\u19ff" for ch in l)
    print(len(by), "fonts without Unicode Khmer;", len(surely), "Latin references;", len(cand), "left after setting Latin fonts aside")

    # ---- tight labels ----
    lq = np.array([i for h in cand for i in by[h].values()]); D, I = nearest(X[lq], X[iu], 1)
    tight = {}
    for q, d, j in zip(lq, D[:, 0], I[:, 0]):
        if d < TIGHT: tight[q] = ulab[j]
    for rnd in range(6):
        src = np.array(list(tight)); rest = np.array([q for q in lq if q not in tight])
        if not len(rest): break
        D2, I2 = nearest(X[rest], X[src], 1); new = 0
        for q, d, j in zip(rest, D2[:, 0], I2[:, 0]):
            if d < TIGHT * 0.8: tight[q] = tight[src[j]]; new += 1
        if new < 100: break
    # ---- loose labels: a vote among the nearest labeled glyphs, Unicode or tight ----
    src = np.concatenate([iu, np.array(list(tight), dtype="int64")]); slab = ulab + [tight[q] for q in tight]
    D3, I3 = nearest(X[lq], X[src], K + 1)
    loose = {}
    for q, ds, js in zip(lq, D3, I3):
        v = collections.Counter()
        for d, j in zip(ds, js):
            if src[j] == q or d > LOOSE: continue
            v[slab[j]] += (LOOSE - d) / LOOSE
        if v:
            (l, w), tot = v.most_common(1)[0], sum(v.values())
            loose[q] = (l, float(w / tot * min(1, w)))
    fonts = {}
    for h in cand:
        t = {c: tight[i] for c, i in by[h].items() if i in tight}
        lo = {c: loose[i] for c, i in by[h].items() if i in loose}
        conf = np.mean([lo[c][1] if c in lo and isK(lo[c][0]) else 0 for c in by[h]])
        fonts[h] = {"tight": t, "loose": lo, "n": len(by[h]), "khmer": float(conf)}
    khm = {h: f for h, f in fonts.items() if f["khmer"] >= 0.30 or sum(1 for l in f["tight"].values() if isK(l)) >= 40}
    print(len(khm), "of them look Khmer;", sum(1 for f in khm.values() if len(f["tight"]) >= 40), "have 40 or more tight labels")

    # ---- layouts from the fonts with tight labels ----
    def agree(m, table, need=25):
        common = [c for c in m if c in table]
        return (sum(1 for c in common if table[c] == m[c]) / len(common), len(common)) if len(common) >= need else (0.0, len(common))
    layouts = []
    for h, f in sorted(khm.items(), key=lambda kv: -len(kv[1]["tight"])):
        m = f["tight"]
        if sum(1 for l in m.values() if isK(l)) < 40 or len(set(m.values())) < 25: continue
        best = max(layouts, key=lambda L: agree(m, L["table"])[0], default=None)
        if best is None or agree(m, best["table"])[0] < 0.88:
            best = {"votes": collections.defaultdict(collections.Counter), "table": {}, "fonts": {}}; layouts.append(best)
        for c, l in m.items(): best["votes"][c][l] += 3
        best["table"] = {c: v.most_common(1)[0][0] for c, v in best["votes"].items()}
        best["fonts"][h] = "tight"
    # ---- fonts without enough tight labels: into the layout their loose labels fit, or apart ----
    apart = []
    for h, f in khm.items():
        if any(h in L["fonts"] for L in layouts): continue
        m = {c: l for c, (l, w) in f["loose"].items() if w >= 0.45}; m.update(f["tight"])
        sc = sorted(((agree(m, L["table"])[0], k) for k, L in enumerate(layouts)), reverse=True)
        if sc and sc[0][0] >= 0.55 and (len(sc) < 2 or sc[0][0] - sc[1][0] >= 0.08 or sc[0][0] >= 0.8):
            L = layouts[sc[0][1]]; L["fonts"][h] = round(sc[0][0], 2)
            for c, (l, w) in f["loose"].items(): L["votes"][c][l] += w
            for c, l in f["tight"].items(): L["votes"][c][l] += 3
        else: apart.append((h, m, sc[0][0] if sc else 0))
    # ---- the fonts apart: gathered when their loose labels agree with each other ----
    news = []
    for h, m, s in sorted(apart, key=lambda a: -len(a[1])):
        if len(m) < 40 or len(set(m.values())) < 25: continue
        best = max(news, key=lambda L: agree(m, L["table"])[0], default=None)
        if best is None or agree(m, best["table"])[0] < 0.6:
            best = {"votes": collections.defaultdict(collections.Counter), "table": {}, "fonts": {}, "new": True}; news.append(best)
        f = khm[h]
        for c, (l, w) in f["loose"].items(): best["votes"][c][l] += w
        for c, l in f["tight"].items(): best["votes"][c][l] += 3
        best["table"] = {c: v.most_common(1)[0][0] for c, v in best["votes"].items()}
        best["fonts"][h] = "loose"
    layouts += news

    # ---- tables ----
    nm = lambda h: F[h]["name"] or os.path.basename(F[h]["paths"][0])
    norm = lambda s: "".join(canon(ch) for ch in s).replace("\u200b", "")
    result, rows = [], []
    for L in sorted(layouts, key=lambda L: -len(L["fonts"])):
        table = {}
        for c, v in L["votes"].items():
            (l, w), tot = v.most_common(1)[0], sum(v.values())
            if w < 1.5 and len(L["fonts"]) > 2: continue
            table[c] = {"sign": l, "share": round(w / tot, 2), "weight": round(w, 1), "also": [x for x, y in v.most_common(3)[1:] if y / tot >= 0.2]}
        names = sorted(nm(h) for h in L["fonts"])
        word = collections.Counter(n.replace("-", " ").split()[0].strip("@").rstrip("0123456789") for n in names).most_common(1)[0][0]
        best = ("", 0, 0)
        for fam, t in older.items():
            ks = [c for c in table if chr(c) in t]
            if len(ks) >= 30:
                a = sum(norm(t[chr(c)]) == table[c]["sign"] for c in ks) / len(ks)
                if a > best[1]: best = (fam, a, len(ks))
        sure = sum(1 for e in table.values() if e["share"] >= 0.8)
        result.append({"name": word, "fonts": names, "tight": sum(1 for v in L["fonts"].values() if v == "tight"), "new": bool(L.get("new")),
                       "older": {"table": best[0], "agreement": round(best[1], 3), "codes": best[2]},
                       "codes": {f"{c:04X}": e for c, e in sorted(table.items())}})
        for h, how in L["fonts"].items(): rows.append((nm(h), h, word, len(result), how, len(khm[h]["tight"]), khm[h]["n"]))
        print(f"\n{len(result)}. {word}: {len(names)} fonts ({result[-1]['tight']} tight){' NEW' if L.get('new') else ''}, {len(table)} codes, {sure} agreed by 80 %; older table: {best[0]} {best[1]:.0%} of {best[2]}")
        print("   ", "; ".join(names)[:330])
    json.dump(result, open(os.path.join(out, "layouts.json"), "w", encoding="utf8", newline="\n"), ensure_ascii=False, indent=1)
    with open(os.path.join(out, "fonts.tsv"), "w", encoding="utf8", newline="\n") as f:
        f.write("font\tsha256 (16)\tlayout\tnumber\tplaced by\ttight labels\tglyphs\n")
        for r in sorted(rows, key=lambda r: (r[3], r[0])): f.write("\t".join(map(str, r)) + "\n")
    left = [(nm(h), round(s, 2), len(m)) for h, m, s in apart if not any(h in L["fonts"] for L in layouts)]
    json.dump(sorted(left), open(os.path.join(out, "unplaced.json"), "w", encoding="utf8", newline="\n"), ensure_ascii=False, indent=0)
    # The labels of every Khmer-looking font, one by one, for tools/finalize.py, which regroups the fonts and weighs
    # each code with the other witnesses: tight labels, and loose ones with their weight.
    group = {h: k + 1 for k, L in enumerate(sorted(layouts, key=lambda L: -len(L["fonts"]))) for h in L["fonts"]}
    per = {h: {"name": nm(h), "group": group.get(h), "glyphs": f["n"], "khmer": round(f["khmer"], 3),
               "tight": {f"{c:04X}": l for c, l in sorted(f["tight"].items())},
               "loose": {f"{c:04X}": [l, round(w, 3)] for c, (l, w) in sorted(f["loose"].items())}} for h, f in sorted(khm.items())}
    json.dump(per, open(os.path.join(out, "labels.json"), "w", encoding="utf8", newline="\n"), ensure_ascii=False, separators=(",", ":"))
    # The fonts set aside before labeling, with what set each aside: letters like those of ordinary Latin fonts (a
    # median likeness of 0.62 or more), fewer than 60 codes, or labels too unlike Khmer (a Khmer confidence under 0.30
    # and fewer than 40 tight Khmer labels). A grouping row may still place one of them by eye.
    aside = {}
    for h in sorted(by):
        if h in khm: continue
        f = fonts.get(h)
        why = ("Latin letters" if latin[h] >= 0.62 else "fewer than 60 codes") if f is None else "labels unlike Khmer"
        aside[h] = {"name": nm(h), "codes": len(by[h]), "latin": round(latin[h], 3), "why": why}
        if f: aside[h].update(khmer=round(f["khmer"], 3), tight_khmer=sum(1 for l in f["tight"].values() if isK(l)))
    json.dump(aside, open(os.path.join(out, "aside.json"), "w", encoding="utf8", newline="\n"), ensure_ascii=False, indent=0)
    print(f"\n{sum(len(L['fonts']) for L in layouts)} fonts placed in {len(layouts)} layouts; {len(left)} Khmer-looking fonts unplaced")

if __name__ == "__main__": main()
