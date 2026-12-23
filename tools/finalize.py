"""Weighs every code of every layout with all its witnesses and writes the tables the converter ships, with a grade for
each code.

python -I finalize.py <build folder> <repository folder> [--catalog <_all_fonts_toUnicode.tsv>] [--apart <folder>] [--propose <out.tsv>]

Inputs:
- the build folder of tools/build.py: labels.json, the labels of each font one by one, and aside.json, the fonts the
  build set aside before labeling;
- data/grouping.tsv: the layouts and their families (layouts a text cannot tell apart), and which automatic group,
  font, or file follows which, with the reason; "mac" reads a font converted from the Macintosh by its Mac bytes,
  "novote" places a font whose drawings the labels misread without letting it vote, "copy" a copy of a held font,
  renamed or not, drawn point for point as it, which is placed with it and does not vote twice, "web" the outlines of a
  held design that a web font format recorded anew (a TrueDoc PFR), placed with it without voting, since the recording
  repeats the drawings it was made from and fills the codes the font leaves empty with a box ("mac,novote" and "mac,copy" read
  such a font by its Mac bytes, for its test of fit and its catalog table); a "hash" row may place a font the
  build set aside, which is then listed without voting; a "notkhmer" row leaves out a font that draws no Khmer at all;
  a "catalog" row names a font of the catalog not held here whose table speaks for a layout ("macfiled" where the
  catalog files it as a Macintosh font but keys it by the characters of Windows), or names it by its catalog ID
  (#433) where the catalog gives one name to fonts of different layouts; a "pdf" row names a font known only from the
  subsets a PDF embeds, listed with a layout no held font follows; a layout row whose reading is "macroman:<layout>"
  is that layout keyed by the characters of Mac Roman, as a PDF typeset on the Macintosh gives its text (each code's
  bytes read in Mac Roman rather than in Windows-1252), with the same signs and grades, and the fonts of that layout
  read by their Mac bytes; a layout row whose reading is "extends:<layout>" is a variant: its fonts vote in it, not in
  that layout, and its witnesses are weighed as any layout's, with that layout's sign on each code as one more
  witness: a code keeps that sign where the variant's witnesses agree with it or say nothing (its families joining
  that layout's, so that a sign resting there on one family is agreed where another family of the variant reads it
  the same), is disputed where they read another, and is weighed as in any layout where that layout leaves it open
  or does not have it; its rulings decide as any layout's;
- data/witnesses/*.tsv, written by tools/witnesses.py, and data/witnesses/sources.tsv, which says which table, sheet,
  or chart speaks for which layout and to which family of witnesses it belongs;
- the tables of khmerfonts.info, one for each font, from where they are (--catalog): they stay outside the repository,
  and only whether they confirm each code is recorded;
- the tables of Teuk Trey and UniType, as tools/witnesses.py wrote them, from a folder outside the repository (--apart):
  their terms do not allow a changed copy here (NOTICE.md). Without them, codes lose a witness and some become open;
- data/rulings.tsv: every code where the witnesses disagree and a decision was made, with how.
- data/read-only.tsv: alternate character map entries to accept on input only, even without another key;
- data/font-keys.tsv: the readings of one font where the fonts of its layout differ, or where it differs from the
  layout's table. They never change the table. Those marked "name" are shipped, for a text whose font is named;
  those marked "build" are records only, because builds of one name draw different signs.

A witness is a family of evidence: the drawings (machine), the readings by eye, the readings of fonts known from
pictures (charts), real text typed in the layout's fonts (realtext), fonts read through a twin of another layout
(twin), and each family of hand-made tables.
Tables copied from one another count once. Each code is graded:
- agreed: two families or more give the same sign, and none another;
- single: one family only, which is named;
- ruled: the families disagree, or a decision was needed, and data/rulings.tsv says what was decided and how;
- open: not settled, left out of the table and listed.
Signs are compared once normalized: ឣ is អ, ឤ is អា, ោ and ើ are their right parts where a font draws only those,
the subscripts ដ and ត are one drawing, ឲ្យ and ឱ្យ are one word, invisible spaces and the converter mark U+17EA are
left out. A Latin reading of the drawings, and an unsure reading by eye, can agree but never stand against.

A font stays in its layout when its labels agree with the table on 85 % of the codes both give, and no letter differs
but for the pairs one stroke apart; the others are listed in data/fonts-unplaced.tsv, and the tables weighed again
without them. The fonts known from pictures are listed in data/fonts-charted.tsv, with how well their readings agree
with the table of their layout; a layout no held font follows names them, marked "(pictures only)", and the fonts
known from PDF subsets, marked "(known from a PDF)".

--propose writes the codes still disputed, with each family's reading, for a decision to be added to the rulings.
"""
import sys, os, io, re, json, collections, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fontkeys import text_labels, windows
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf8")

# ឲ alone is how the drawings label the glyph of ឲ្យ, the only word it is written in. Signs that Unicode fonts draw
# alike and legacy text never means apart: the inherent ឵ drawn as ា, the deprecated ៓ drawn as ំ.
CANON = {"ឣ": "អ", "ឤ": "អា", "ោ": "ា", "ើ": "ី", "\u17D2ដ": "\u17D2ត", "ឲ្យ": "ឱ្យ", "ឲ": "ឱ្យ", "\u17D2ឣ": "\u17D2អ", "឵": "ា", "៓": "ំ"}
OUT = {"ឣ": "អ", "ឤ": "អា", "ឲ": "ឲ្យ", "\u17D2ឣ": "\u17D2អ", "឵": "ា", "៓": "ំ"}   # forms the converter writes in place of these
isK = lambda s: bool(s) and any("\u1780" <= c <= "\u17FF" for c in s)


def unassigned(sign):
    # Some reference fonts draw glyphs on unused positions in the Khmer block.
    return [f"U+{ord(c):04X}" for c in sign if unicodedata.category(c) == "Cn"]


# The characters a legacy text is made of: the bytes 20 to FF read in Windows-1252, the five it leaves undefined as such.
CP1252 = {windows(b) for b in range(0x20, 0x100)}
LETTER = lambda s: bool(s) and len(s) == 1 and "\u1780" <= s <= "\u17B3"

def norm(s):
    """A reading in comparable form, or None for what is no reading (a glyph name, an ornament)."""
    if s is None: return None
    if "\u0086" in s:
        m = re.fullmatch("\u0086coeng_nyo[^\u0087]*\u0087", s)
        if not m: return None
        s = "\u17D2ញ"
    if any(c in s for c in "\u0091\u0096\ufffd"): return None
    if s == "\u200b": return s                      # the invisible space of the zero-space fonts is a reading
    s = unicodedata.normalize("NFC", s.replace("\u200b", "").replace("\u17ea", ""))
    if not s: return None
    return CANON.get(s, s)

def macroman(c):
    """A character of a legacy text as the character its byte is in Mac Roman: the key a PDF typeset on the Macintosh
    gives for it."""
    try: b = c.encode("cp1252")[0]
    except UnicodeEncodeError: b = ord(c)
    return bytes([b]).decode("mac_roman") if b < 0x100 else c

# As fontKey in js/khmercode.js and key in tools/names.py: folded, without a subset tag or the style words at its end.
STYLE = re.compile(r"(bolditalic|boldoblique|italic|oblique|bold|regular|normal|roman|book|plain)$")
def font_key(name):
    k = re.sub(r"[\s\-_.,]+", "", re.sub(r"^[A-Z]{6}\+", "", name.strip())).lower()
    while STYLE.search(k) and STYLE.sub("", k): k = STYLE.sub("", k)
    return k

def tsv(path):
    if not os.path.exists(path): return []
    rows = [l.split("\t") for l in open(path, encoding="utf8").read().splitlines() if l.strip() and not l.startswith("#")]
    return [dict(zip(rows[0], r + [""] * (len(rows[0]) - len(r)))) for r in rows[1:]] if rows else []
key = lambda code: "".join(chr(int(h, 16)) for h in code.split())
hexed = lambda k: " ".join(f"{ord(c):04X}" for c in k)
fold = lambda n: re.sub(r"[\s\-_@.]+", "", (n or "").lower())

def main():
    args = sys.argv[1:]
    opt = lambda name: args[args.index(name) + 1] if name in args else None
    build, repo = args[0], args[1]; catalog, apart, propose = opt("--catalog"), opt("--apart"), opt("--propose")
    D = os.path.join(repo, "data"); WD = os.path.join(D, "witnesses")
    labels = json.load(open(os.path.join(build, "labels.json"), encoding="utf8"))

    # ---- layouts and fonts ----
    G = tsv(os.path.join(D, "grouping.tsv"))
    # Fonts that hold no Khmer at all (barcodes, and Latin display faces with their alternates, read by eye) are left out of
    # every listing: a "notkhmer" row of the grouping names each by the start of its hash, with what it draws.
    notkhmer = [r["key"] for r in G if r["kind"] == "notkhmer"]
    labels = {h: f for h, f in labels.items() if not any(h.startswith(k) for k in notkhmer)}
    # A font the build set aside before labeling (its aside.json says why) may be placed by a "hash" row, by eye: it is
    # then listed with its layout, without labels, and does not vote.
    aside = json.load(open(os.path.join(build, "aside.json"), encoding="utf8")) if os.path.exists(os.path.join(build, "aside.json")) else {}
    for r in G:
        if r["kind"] != "hash": continue
        for h, a in aside.items():
            if h.startswith(r["key"]) and h not in labels: labels[h] = {"name": a["name"], "group": None, "tight": {}, "loose": {}, "aside": a["why"]}
    lay = {r["key"]: {"id": r["key"], "name": r["layout"], "about": r["reason"], "family": r.get("family") or r["key"]} for r in G if r["kind"] == "layout"}
    # Fonts of the catalog that are not held here but speak for a layout, by name; "macfiled" in the reading column
    # marks one the catalog files as a Macintosh font while keying its table by the characters of Windows.
    for r in G:
        if r["kind"] == "catalog": lay[r["layout"]].setdefault("catalog_names", []).append((r["key"], "macfiled" if r.get("reading") == "macfiled" else "win"))
    for r in G:
        if r["kind"] == "layout" and r.get("reading", "").startswith("macroman:"): lay[r["key"]]["macroman"] = r["reading"].split(":", 1)[1]
        # A variant: the table of the layout it extends, but for the codes its own rulings decide (data/rulings.tsv).
        if r["kind"] == "layout" and r.get("reading", "").startswith("extends:"): lay[r["key"]]["extends"] = r["reading"].split(":", 1)[1]
    pdf = collections.defaultdict(list)          # layout -> fonts known only from the subsets a PDF embeds
    for r in G:
        if r["kind"] == "pdf": pdf[r["layout"]].append(r["key"])
    order = [r["key"] for r in G if r["kind"] == "layout"]
    place, reading = {}, {}         # hash -> (layout or "-", how); hash -> "mac" for Macintosh conversions
    for h, f in labels.items():
        for r in G:
            if r["kind"] == "group" and f["group"] is not None and int(r["key"]) == f["group"]:
                place[h] = (r["layout"], f"group {f['group']}"); reading[h] = r.get("reading", "")
    for r in G:
        if r["kind"] != "font": continue
        name, _, grp = r["key"].partition(" @")
        for h, f in labels.items():
            if f["name"] == name and (not grp or f["group"] == int(grp)): place[h] = (r["layout"], "by name"); reading[h] = r.get("reading", "")
    for r in G:
        if r["kind"] == "hash":
            for h in labels:
                if h.startswith(r["key"]): place[h] = (r["layout"], "by file"); reading[h] = (r.get("reading", "") + ",novote").lstrip(",") if "aside" in labels[h] else r.get("reading", "")
    # The reading column may join "mac" to "novote" or "copy" with a comma: a font converted from the Macintosh, read
    # by its Mac bytes, that is placed by eye or as a copy.
    parts = lambda h: set(reading.get(h, "").replace(" ", "").split(","))
    ismac = lambda h: "mac" in parts(h)
    silent = lambda h: bool(parts(h) & {"novote", "copy", "web"})
    for l, how in place.values():
        if l and l != "-" and l not in lay: sys.exit(f"grouping.tsv names an unknown layout: {l}")
    members = collections.defaultdict(list)
    for h, (l, how) in place.items():
        if l and l != "-": members[l].append(h)
    def labels_of(h, k):
        t, lo = codes(h)
        return t.get(k) or (lo.get(k) or ("",))[0]
    def codes(h):
        """The labels of a font, tight and loose, by the key a text holds."""
        return text_labels(labels[h], ismac(h))

    # ---- witnesses ----
    S = tsv(os.path.join(WD, "sources.tsv"))
    src = collections.defaultdict(list)          # (source, table) -> [(layout, family)]
    for r in S: src[(r["source"], r["table"])].append((r["layout"], r["family"]))
    hand = collections.defaultdict(lambda: collections.defaultdict(lambda: collections.defaultdict(collections.Counter)))
    raw = collections.defaultdict(lambda: collections.defaultdict(collections.Counter))   # layout -> key -> raw forms
    def add(source, table, k, sign):
        for l, fam in src.get((source, table), []):
            n = norm(sign)
            if n is None: continue
            hand[l][k][fam][n] += 1; raw[l][k][sign] += 1
    for r in tsv(os.path.join(WD, "khmeros.tsv")):
        if r["sign"]: add("khmeros", r["table"], key(r["code"]), r["sign"])
    for r in tsv(os.path.join(WD, "pan.tsv")): add("pan", r["table"], key(r["code"]), r["sign"])
    if not apart: print("without --apart: the Teuk Trey and UniType tables are not weighed, and the grades differ from the published ones", file=sys.stderr)
    for r in tsv(os.path.join(apart, "teuktrey.tsv")) if apart else []: add("teuktrey", r["table"], key(r["code"]), r["sign"])
    for r in tsv(os.path.join(apart, "unitype.tsv")) if apart else []: add(r["source"], r["table"], key(r["code"]), r["sign"])
    for r in tsv(os.path.join(WD, "makers.tsv")): add(r["source"], r["table"], key(r["code"]), r["sign"])
    # Real text: codes a text typed in fonts of the layout settles, each by converting the text with the candidate signs
    # and counting the letters in words the dictionaries know.
    for r in tsv(os.path.join(WD, "realtext.tsv")): add("realtext", r["text"], key(r["code"]), r["sign"])
    # Twins: a font drawn as a held font of another layout, code by code at other codes (Khmer1 is FK1's drawings on
    # other keys), read as the sign that layout has on the code drawn the same.
    for r in tsv(os.path.join(WD, "twin.tsv")): add("twin", r["twin"], key(r["code"]), r["sign"])
    # A sheet read with the catalog's reading in view is of the catalog's family (sources.tsv says so): it counts with
    # the catalog where the catalog reads the code, and alone only where the catalog does not, or reads it otherwise.
    eye = collections.defaultdict(dict)          # layout -> key -> (sign, confidence, family)
    for r in tsv(os.path.join(WD, "eye.tsv")):
        for l, fam in src.get(("eye", r["sheet"]), []):
            if r["sign"]: eye[l][key(r["code"])] = (norm(r["sign"]), r["confidence"], fam)
    sheets = {r["sheet"]: [x.strip() for x in r["fonts"].split(",")] for r in tsv(os.path.join(WD, "eye-sheets.tsv"))}
    # The readings of fonts known from pictures (the catalog's charts, and fonts drawn here that the outlines do not
    # read): for each layout and code, the sign each charted font gives, with the confidence of the reading.
    charts = collections.defaultdict(lambda: collections.defaultdict(list))    # layout -> key -> [(sign, confidence)]
    chart_rows = collections.defaultdict(dict)                                    # chart -> key -> sign
    for r in tsv(os.path.join(WD, "charts.tsv")):
        k = key(r["code"]); chart_rows[r["chart"]][k] = r["sign"]
        for l, fam in src.get(("charts", r["chart"]), []):
            n = norm(r["sign"])
            if n is not None: charts[l][k].append((n, r["confidence"]))
    charted = tsv(os.path.join(WD, "charts-fonts.tsv"))
    chart_layout = {c["chart"]: src[("charts", c["chart"])][0][0] for c in charted if src.get(("charts", c["chart"]))}
    n_charted = collections.Counter(chart_layout.values())
    imp = [(key(r["ekreach"]), key(r["aksor"])) for r in tsv(os.path.join(WD, "ommony-imp.tsv"))]

    # The catalog of khmerfonts.info: each member font's own table, matched by name.
    # The catalog keys every table by the bytes of the font, Macintosh fonts included, as this tool keys the fonts
    # read by their Mac bytes; a Windows font and a Mac font of one name are told apart by the platform.
    cat = collections.defaultdict(dict)
    if catalog:
        for r in tsv(catalog):
            k = re.sub(r"\\u([0-9A-Fa-f]{4})", lambda m: chr(int(m.group(1), 16)), r["key_cp1252"])
            u = re.sub(r"\\u([0-9A-Fa-f]{4})", lambda m: chr(int(m.group(1), 16)), r["unicode"])
            if k:
                cat[(fold(r["font_full_name"]), "mac" if r["key_platform"] == "mac" else "win")][k] = u
                # A "catalog" row may name the font by its catalog ID (#433), where one name stands for several fonts.
                cat[("#" + r["site_id"], "mac" if r["key_platform"] == "mac" else "win")][k] = u
            # Some fonts it files as Macintosh ones it keys by their Windows characters, as its own charts of them show:
            # a "catalog" row marked "macfiled" reads such a table by those characters. Its keys that are no characters
            # of Windows-1252 (Ω, √, ﬁ), left from a Macintosh reading, cannot occur in a text and are dropped.
            kd = re.sub(r"\\u([0-9A-Fa-f]{4})", lambda m: chr(int(m.group(1), 16)), r["key_as_in_db"])
            if r["key_platform"] == "mac" and kd and all(c in CP1252 for c in kd): cat[(fold(r["font_full_name"]), "macfiled")][kd] = u

    rulings = {}
    for r in tsv(os.path.join(D, "rulings.tsv")): rulings[(r["layout"], key(r["code"]))] = r

    # The readings of one font (data/font-keys.tsv). They never vote. The test of fit compares a font with its own.
    font_rows = tsv(os.path.join(D, "font-keys.tsv")); own = collections.defaultdict(dict)
    for r in font_rows:
        for h in r["builds"].split(): own[h][key(r["code"])] = key(r["code"]) if r["sign"] == "none" else r["sign"]

    # ---- weighing ----
    def fits(hs, table):
        """How well the labels of each font agree with a table, and the letters on which they differ."""
        res = {}
        for h in hs:
            ti, lo = codes(h); agree = tot = 0; conflict = []
            # Only the codes the table holds: a code the layout leaves out says nothing of the font.
            for k, l in list(ti.items()) + [(k, l) for k, (l, w) in lo.items() if k not in ti and w >= 0.45]:
                if k not in table: continue
                t = norm(own[h].get(k, table[k])); l = norm(l)
                if not isK(l) and not isK(t): continue
                tot += 1; agree += l == t
                if k in ti and LETTER(l) and LETTER(t) and l != t: conflict.append(k)
            res[h] = (agree / tot if tot else 0, tot, conflict)
        return res

    def weigh(members):
      out, propose_rows, report = [], [], []

      def machine_of(hs):
          """The drawings: for each code, the label the voting fonts give most, with its share, its weight, and whether
          it counts (four fifths of the weight, and enough fonts)."""
          votes = collections.defaultdict(collections.Counter)
          voters = [h for h in hs if not silent(h)]
          for h in voters:
              t, lo = codes(h)
              for k, l in t.items(): votes[k][l] += 3
              for k, (l, w) in lo.items():
                  if k not in t: votes[k][l] += w
          need = min(6, max(1, 0.6 * len(voters)))
          machine = {}
          for k, v in votes.items():
              (l, w), tot = v.most_common(1)[0], sum(v.values())
              if tot <= 0: continue
              machine[k] = (norm(l), round(w / tot, 2), round(w, 1), w / tot >= 0.8 and w >= need)
          return machine

      def catalog_of(L, hs):
          """The catalog: the reading most member fonts give, among the fonts it holds."""
          names = sorted({(fold(labels[h]["name"]), "mac" if ismac(h) else "win") for h in hs} | {(fold(x), p) for x, p in L.get("catalog_names", [])})
          held = [cat[x] for x in names if x in cat]
          catv = {}
          for k in {k for t in held for k in t}:
              c = collections.Counter(norm(t[k]) for t in held if k in t and norm(t[k]) is not None)
              if c:
                  (s, m), = c.most_common(1)
                  # Most of the fonts that fill the code, and two of them at least where the layout has more than
                  # three: one font's extra glyph is no reading of the layout.
                  if m * 2 > sum(c.values()) and (m >= 2 or len(held) <= 3): catv[k] = s
          return catv

      def witnesses(lid, k, machine, catv, cross, other, anchor=None):
          """The families that read a code, each with its sign; a weak reading counts where it agrees with a family that
          counts, or with the sign of the layout a variant extends (the anchor)."""
          fam, weak = {}, {}                         # family -> sign (counted); family -> sign (agrees only)
          m = machine.get(k)
          if m and m[0] is not None and not unassigned(m[0]):
              (fam if m[3] and isK(m[0]) else weak)["machine"] = m[0]
          e = eye[lid].get(k)
          if e and e[0] and not (e[2] == "catalog" and catv.get(k) == e[0]):
              (fam if e[1] in ("sure", "likely") and isK(e[0]) else weak)["eye"] = e[0]
          # The charted fonts: the sign most of them give. It counts where it is Khmer and read with high
          # confidence in one of them; a reading of medium confidence, made only as consistent with a held font of
          # the layout drawing the same code, and a Latin reading, can agree but never stand against.
          # As for the catalog, most of the charted fonts that fill the code, and two of them at least where more
          # than three are charted: one font's extra glyph is no reading of the layout.
          c = charts[lid].get(k)
          if c:
              cnt = collections.Counter(s for s, _ in c); (s, top), = cnt.most_common(1)
              if list(cnt.values()).count(top) == 1 and top * 2 > len(c) and (top >= 2 or n_charted[lid] <= 3):
                  (fam if isK(s) and any(x == s and cf == "high" for x, cf in c) else weak)["charts"] = s
          for fn, c in hand[lid].get(k, {}).items():
              (s, cnt), = c.most_common(1)
              if list(c.values()).count(cnt) == 1: fam[fn] = s
          if k in catv: fam["catalog"] = catv[k]
          if k in cross:
              theirs = next((x for x in out if x["id"] == other), None)
              if theirs and cross[k] in theirs["_final"]: fam["paeak"] = theirs["_final"][cross[k]]
          # A Latin reading of a table counts where the font draws a Latin sign: it then agrees with the drawings.
          for f2, s in list(weak.items()):
              if s in fam.values() or (anchor is not None and s == anchor): fam[f2] = s
          return fam, m, e

      def decide(lid, keys, machine, catv, cross, other, parent=None):
          """Each code's sign and grade. In a variant, a code its own rulings do not decide keeps the sign of the layout
          it extends where its own witnesses agree with it or say nothing, and its own families join that layout's:
          a sign resting there on one family is agreed where another family of the variant reads it the same; where
          its witnesses read another sign, the code is disputed; a code that layout leaves open, or does not have, is
          weighed as in any layout."""
          table, grade, opened, confirmed = {}, {}, [], {"yes": [], "no": []}
          for k in sorted(keys, key=lambda k: (len(k), k)):
              p = parent["table"].get(k) if parent else None
              fam, m, e = witnesses(lid, k, machine, catv, cross, other, norm(p) if p is not None else None)
              signs = collections.Counter(fam.values())
              rule = rulings.get((lid, k))
              if len(k) > 1 and not rule and p is None:
                  # A sequence that only spells its parts says nothing of its own.
                  parts = "".join(table.get(c, c) for c in k)
                  if signs and norm(parts) == next(iter(signs)) and len(signs) == 1: continue
              if rule:
                  s = rule["sign"]
                  if s == "open": opened.append((k, "ruled open: " + rule["how"])); grade[k] = "open"; continue
                  if s == "none": grade[k] = "ruled"; continue
                  table[k] = s; grade[k] = "ruled"
              elif p is not None:
                  pg = parent["grades"][k]
                  if set(signs) <= {norm(p)}:
                      table[k] = p
                      if pg.startswith("single:"):
                          fams = {pg.split(":", 1)[1]} | set(fam)
                          grade[k] = "agreed" if len(fams) >= 2 else pg
                      else: grade[k] = pg
                  else:
                      opened.append((k, f"disputed: {parent['id']} {p}, " + ", ".join(f"{f} {s}" for f, s in sorted(fam.items()))))
                      grade[k] = "open"
                      propose_rows.append([lid, hexed(k), k if k.isprintable() and not k.isspace() else "", f"{parent['id']}={p}", *(f"{f}={s}" for f, s in sorted(fam.items())),
                                           f"machine {m[0]} {m[1]} {m[2]}" if m else "", f"eye {e[0]} {e[1]}" if e else ""])
                      continue
              elif not signs:
                  if parent and k in parent["open"]: opened.append((k, f"open in {parent['id']}: {parent['open'][k]}"))
                  elif m and m[0] and unassigned(m[0]): opened.append((k, "drawing matched an unassigned character: " + ", ".join(unassigned(m[0]))))
                  elif m and m[0] and isK(m[0]) and not m[3]: opened.append((k, f"weak reading of the drawings only: {m[0]} ({m[1]:.0%} of {m[2]})"))
                  continue
              elif len(signs) == 1:
                  s = next(iter(signs))
                  fams = sorted(fam)
                  grade[k] = "agreed" if len(fams) >= 2 else "single:" + fams[0]
                  forms = [x for x in raw[lid].get(k, {}) if norm(x) == s]
                  table[k] = OUT.get(forms[0], forms[0]) if forms else s
                  if any(c in table[k] for c in "\u17ea"): table[k] = table[k].replace("\u17ea", "")
              else:
                  opened.append((k, "disputed: " + ", ".join(f"{f} {s}" for f, s in sorted(fam.items()))))
                  grade[k] = "open"
                  propose_rows.append([lid, hexed(k), k if k.isprintable() and not k.isspace() else "", *(f"{f}={s}" for f, s in sorted(fam.items())),
                                       f"machine {m[0]} {m[1]} {m[2]}" if m else "", f"eye {e[0]} {e[1]}" if e else ""])
                  continue
              if k in catv and k in table:
                  confirmed["yes" if norm(table[k]) == catv[k] else "no"].append(k)
          return table, grade, opened, confirmed

      for lid in order:
          L = lay[lid]; hs = sorted(members.get(lid, []), key=lambda h: (labels[h]["name"], h)); n = len(hs)
          if L.get("macroman"):
              # The same layout keyed by Mac Roman characters: derived from the layout weighed before it.
              b = next(x for x in out if x["id"] == L["macroman"]); mk = lambda k: "".join(macroman(c) for c in k)
              entry = {"id": lid, "name": L["name"], "family": L["family"],
                       "fonts": sorted(labels[h]["name"] for h in members.get(L["macroman"], []) if ismac(h)), "twins": 0,
                       "table": dict(sorted((mk(k), s) for k, s in b["table"].items())), "marked": {mk(k): g for k, g in b["marked"].items()},
                       "count": dict(b["count"]), "draft": b["draft"], "older": b["older"], "grades": {mk(k): g for k, g in b["grades"].items()},
                       "open": {mk(k): w for k, w in b["open"].items()}, "catalog": {y: sorted(mk(k) for k in v) for y, v in b["catalog"].items()},
                       "singles": dict(b["singles"]), "_final": {}}
              out.append(entry); report.append(f"{lid}: {L['macroman']} keyed by Mac Roman characters, {len(entry['table'])} codes"); continue
          # A variant of a layout: its fonts draw the parent's signs but on the codes its rulings name, which were read by
          # eye on its fonts or through their twins. Its fonts do not vote in the parent; they vote in the variant, and
          # are tested against its table as any font is against its layout's.
          parent = None
          if L.get("extends"):
              parent = next((x for x in out if x["id"] == L["extends"]), None)
              if parent is None: sys.exit(f"{lid} extends {L['extends']}, which is not weighed before it")
          machine = machine_of(hs)
          catv = catalog_of(L, hs)
          # the Ekreach-to-Aksor table of Paeak Khmer: a reading of one layout through the other's drawings
          cross = {}
          other = {"new": "aksor", "aksor": "new"}.get(lid)
          if other:
              for mine, theirs in [(a, b) if lid == "new" else (b, a) for a, b in imp]:
                  cross[mine] = theirs
          keys = set(machine) | set(hand[lid]) | set(eye[lid]) | set(charts[lid]) | set(catv) | {k for (l, k) in rulings if l == lid}
          if parent: keys |= set(parent["table"]) | set(parent["open"])
          # Control characters and the spaces are no codes of a layout, but for the space bar of the zero-space fonts, and
          # for byte A0 where real text or a ruling reads it (Khek draws ្ត there, which the Mac editions' PDFs give as
          # †: since 2026-12-21): elsewhere a no-break space of a text stays one.
          keys = {k for k in keys if not any(ord(c) < 0x20 or c == "\xa0" and not (k in hand[lid] or (lid, k) in rulings) for c in k) and (k != " " or lid.startswith("abc-zwsp"))}
          table, grade, opened, confirmed = decide(lid, keys, machine, catv, cross, other, parent)
          # A code that only draws a space, or nothing, is left as it is.
          table = {k: s for k, s in table.items() if k != s and (s.strip(" \xa0") or lid.startswith("abc-zwsp"))}
          # Counted over what the table holds, and what was left open.
          count = collections.Counter(grade[k].split(":")[0] for k in table)
          count["open"] = len(opened)
          single_of = collections.Counter(grade[k].split(":")[1] for k in table if grade[k].startswith("single:"))
          settled = sum(1 for k in table if grade.get(k, "").split(":")[0] in ("agreed", "single", "ruled"))
          draft = settled == 0 or count["single"] * 2 > settled
          older = any(grade[k] == "single:khmeros" for k in table)
          # A layout no held font follows names the fonts it is known from, marked as known from pictures only.
          fonts = sorted(labels[h]["name"] for h in hs) or sorted([c["font"] + " (pictures only)" for c in charted if chart_layout.get(c["chart"]) == lid and not c.get("held")]
                                                                  + [f + " (known from a PDF)" for f in pdf.get(lid, [])])
          entry = {"id": lid, "name": L["name"], "family": L["family"], "fonts": fonts,
                   "twins": sum(1 for h in hs if sum(1 for l in labels[h]["tight"].values() if isK(l)) >= 40),
                   "extends": L.get("extends"), "table": dict(sorted(table.items())), "marked": {k: g for k, g in sorted(grade.items()) if g != "agreed" and k in table},
                   "count": dict(count), "draft": draft, "older": older or None,
                   "grades": {k: grade[k] for k in sorted(table)}, "open": {k: why for k, why in opened},
                   "catalog": {"yes": sorted(confirmed["yes"]), "no": sorted(confirmed["no"])}, "singles": dict(single_of),
                   "_final": {k: norm(s) for k, s in table.items()} | {k: k for k in keys if k not in table and grade.get(k) == "ruled"}}
          out.append(entry)
          # fonts that do not fit the table they were put in
          entry["_fit"] = fits(hs, table)
          report.append(f"{lid}: {n} fonts, {len(entry['table'])} codes; {dict(count)}{' (draft)' if draft else ''}" + (f"; extends {parent['id']}" if parent else ""))
      return out, propose_rows, report

    # A font stays in its layout when its labels agree with the table on 85 % of the codes both give, and no letter
    # differs, but for the pairs one stroke apart that the labels are known to confuse. A font placed by eye stays, and so does a renamed copy placed with the font it copies.
    PAIRS = [set("ឪឳឱ"), set("ឧឩ"), set("ឫឬ"), set("ឭឮ"), set("មឞ")]
    out, propose_rows, report = weigh(members)
    unplaced = {}
    for e in out:
        for h, (a, tot, conflict) in e.get("_fit", {}).items():
            if silent(h): continue
            real = [k for k in conflict if not any({norm(labels_of(h, k)), norm(own[h].get(k, e["table"].get(k, k)))} <= p for p in PAIRS)]
            if a < 0.85 or real:
                unplaced[h] = (e["id"], a, tot, real)
    if unplaced:
        kept = {l: [h for h in hs if h not in unplaced] for l, hs in members.items()}
        out, propose_rows, report = weigh(kept)
        members = kept
    # ---- written out ----
    for e in out: e.pop("_final")
    fit = {}
    for e in out:
        ff = e.pop("_fit", {})
        for h in members.get(e["id"], []): fit[h] = (e["id"], *ff.get(h, (0, 0, [])))
    for h, (l, a, tot, real) in unplaced.items(): fit.setdefault(h, (l, a, tot, real))
    # Additional positions in a font's other character maps may be missing on the usual keyboard.
    # Reject stale exceptions instead of silently allowing the converter to start using a new key.
    input_only = collections.defaultdict(set)
    by_id = {e["id"]: e for e in out}
    for r in tsv(os.path.join(D, "read-only.tsv")):
        lid, k = r["layout"], key(r["code"])
        if k not in by_id[lid]["table"] or k in input_only[lid] or not r["reason"].strip():
            raise ValueError(f"Invalid input-only key: {lid} {r['code']}")
        input_only[lid].add(k)
    # A sign that several keys give is written back (Khmercode.toLegacy) with a key most of the layout's fonts draw it on:
    # a key a ruling added for a few fonts (Truth's Ò, ThoeunA1's Ê) or one that holds whitespace (Khek's byte A0) is
    # read, never written, where an agreed or single key gives the same sign. Since 2026-12-21.
    for e in out:
        keys_of = collections.defaultdict(list)
        for k, sgn in e["table"].items(): keys_of[sgn].append(k)
        weak = lambda k: e["grades"].get(k) == "ruled" or any(c.isspace() for c in k)
        aliases = {k for ks in keys_of.values() if len(ks) > 1 and any(not weak(x) for x in ks) for k in ks if weak(k)}
        ro = sorted(aliases | input_only[e["id"]])
        if ro: e["readOnly"] = ro
    # Readings of one font, by the key a font name is looked up by (fontKey in js/khmercode.js). "none" leaves the
    # character as typed: an ornament, or a Latin sign in its usual place.
    where = {h: l for l, hs in members.items() for h in hs}
    for r in font_rows:
        lid, k, held = r["layout"], key(r["code"]), r["builds"].split()
        if r["use"] not in ("name", "build") or not r["sign"] or not held or any(where.get(h) != lid for h in held):
            raise ValueError(f"Invalid font key: {lid} {r['font']} {r['code']}")
        if r["use"] == "build": continue
        for name in {font_key(labels[h]["name"]) for h in held}:
            keys = by_id[lid].setdefault("fontKeys", {}).setdefault(name, {}); sign = k if r["sign"] == "none" else r["sign"]
            if keys.setdefault(k, sign) != sign: raise ValueError(f"Two readings of one font name: {lid} {r['font']} {r['code']}")
    for e in out:
        base = by_id.get(lay[e["id"]].get("macroman"))
        if base and "fontKeys" in base:
            e["fontKeys"] = {n: {"".join(map(macroman, k)): "".join(map(macroman, s)) if s == k else s for k, s in ks.items()} for n, ks in base["fontKeys"].items()}
    slim = [{k: v for k, v in e.items() if v is not None} for e in out]
    json.dump(slim, open(os.path.join(D, "layouts.json"), "w", encoding="utf8", newline="\n"), ensure_ascii=False, indent=1)
    with open(os.path.join(D, "layouts.js"), "w", encoding="utf8", newline="\n") as f:
        f.write("// Generated by tools/finalize.py from the fonts listed in data/fonts.tsv and the witnesses in data/witnesses. Do not edit by hand.\n(function (root) {\n  const K = root.Khmercode || require(\"../js/khmercode.js\");\n")
        for l in slim: f.write("  K.addLayout(" + json.dumps({"id": l["id"], "name": l["name"], "family": l["family"], **({"parent": l["extends"]} if l.get("extends") else {}), "draft": bool(l["draft"]), "fonts": l["fonts"], "table": l["table"], **({"readOnly": l["readOnly"]} if l.get("readOnly") else {}), **({"fontKeys": l["fontKeys"]} if l.get("fontKeys") else {})}, ensure_ascii=False, separators=(",", ":")) + ");\n")
        f.write("})(typeof globalThis !== \"undefined\" ? globalThis : this);\n")
    placed = {h: l for l, hs in members.items() for h in hs}
    byname = collections.defaultdict(set)
    for h, l in placed.items(): byname[labels[h]["name"]].add(l)
    with open(os.path.join(D, "fonts.tsv"), "w", encoding="utf8", newline="\n") as f:
        f.write("font\tsha256 (16)\tlayout\tplaced\tagreement\tcodes compared\tsame name in\n")
        for h in sorted(placed, key=lambda h: (order.index(placed[h]), labels[h]["name"], h)):
            l = placed[h]; how = place[h][1] + (", by its Mac bytes" if ismac(h) else "") + (", by eye" if "novote" in parts(h) else ", a copy of a held font, not voting" if "copy" in parts(h) else ", a web font's recording of a held design, not voting" if "web" in parts(h) else ""); a, t, conf = fit[h][1:]
            if "aside" in labels[h]: how += f", set aside by the build ({labels[h]['aside']})"
            f.write(f"{labels[h]['name']}\t{h}\t{l}\t{how}\t{f'{a:.2f}' if t else ''}\t{t}\t{', '.join(sorted(byname[labels[h]['name']] - {l}))}\n")
    # Fonts known from pictures, tested against the table of their layout as the held fonts are: their readings of
    # high or medium confidence against the codes the table holds, where either is Khmer.
    final = {e["id"]: e["table"] for e in out}
    with open(os.path.join(D, "fonts-charted.tsv"), "w", encoding="utf8", newline="\n") as f:
        f.write("font\tcatalog id\tlayout\tagreement\tcodes compared\tsource\n")
        # A charted font whose file is now held (charts-fonts.tsv names it) is listed with the fonts held; its chart
        # stays a witness, a reading by eye of the same drawings.
        for c in sorted((c for c in charted if not c.get("held")), key=lambda c: (order.index(chart_layout[c["chart"]]), c["font"])):
            l = chart_layout[c["chart"]]; agree = tot = 0
            for k, s in chart_rows[c["chart"]].items():
                if k not in final[l] or norm(s) is None: continue
                t = norm(final[l][k]); s = norm(s)
                if not isK(s) and not isK(t): continue
                tot += 1; agree += s == t
            f.write(f"{c['font']}\t{c['catalog id']}\t{l}\t{agree / tot:.2f}\t{tot}\t{c['read from']}\n")
    # Fonts that look Khmer and were not placed: set aside by the grouping, or failing the test of fit.
    with open(os.path.join(D, "fonts-unplaced.tsv"), "w", encoding="utf8", newline="\n") as f:
        f.write("font\tsha256 (16)\tnearest layout\tagreement\tcodes compared\twhy\n")
        rows = []
        for h, (l, a, tot, real) in unplaced.items():
            rows.append((labels[h]["name"], h, l, f"{a:.2f}", str(tot), f"its letters differ from the table on {' '.join(real)}" if real else f"its labels agree with the table on {a:.0%} of {tot} codes"))
        why = {r["key"]: r["reason"] for r in G if r["kind"] == "group"}
        # A "hash" row that places a font nowhere ("-") says why; it overrides the reason of the font's group.
        whyh = {h: r["reason"] for r in G if r["kind"] == "hash" and r["layout"] == "-" for h in labels if h.startswith(r["key"])}
        for h, (l, how) in place.items():
            if l == "-" and sum(1 for x in labels[h]["tight"].values() if isK(x)) + len(labels[h]["loose"]) >= 40:
                rows.append((labels[h]["name"], h, "", "", "", whyh.get(h) or why.get(str(labels[h]["group"]), how)))
        for h, fl in labels.items():
            if h not in place and fl["group"] is None and len(fl["loose"]) >= 40:
                rows.append((fl["name"], h, "", "", "", "in no automatic group: too few labels of any layout"))
        for r in sorted(rows): f.write("\t".join(r) + "\n")
    json.dump({h: {"layout": fit[h][0], "agreement": round(fit[h][1], 3), "compared": fit[h][2], "conflicts": fit[h][3]} for h in fit},
              open(os.path.join(build, "fit.json"), "w", encoding="utf8"), ensure_ascii=False, indent=0)
    if propose:
        with open(propose, "w", encoding="utf8", newline="\n") as f:
            for r in propose_rows: f.write("\t".join(r) + "\n")
    print("\n".join(report)); print(len(out), "layouts written;", len(placed), "fonts placed,", len(unplaced), "taken out by the test of fit;", len(propose_rows), "codes disputed without a ruling")

if __name__ == "__main__": main()
