"""Writes data/names.tsv and data/names.js: the names of fonts, as documents, files, and web pages write them, with the
layout each name stands for and how that is known, so that a caller who knows the font a text was typed in can skip
detection (Khmercode.layoutOfFont).

python -I names.py <work folder> <repository folder> <realtext.json>

How a pairing is known, in the column "how" (several may hold for one name):
- held: fonts of that name, or with that family name inside (the list of the catalog's files in the work folder), are held
  and placed in the layout (data/fonts.tsv), or known from pictures
  (data/fonts-charted.tsv) or from the subsets a PDF embeds (data/grouping.tsv, "pdf" rows);
- catalog: the catalog of khmerfonts.info has a table of a font of that name that speaks for the layout (data/grouping.tsv,
  "catalog" rows);
- text: a text typed in a font of that name, from the proof lists of the work folder, reads in the layout at the share of
  letters in known words given (the run of tools/realtext.js named on the command line);
- PAN: the font list of PAN Localization Cambodia's converter (FontType.dat of Khmer Unicode Conversion 1.0.0, 2006)
  names the font in the section of a table that speaks for the layout (data/witnesses/sources.tsv). PAN's tables are by
  family (one ABC table for every ABC face): a name known otherwise takes PAN as a witness of the layout of that family
  it already has, and only a name PAN alone knows takes PAN's layout.

Names are compared by the key the lookup uses: lower case, without spaces, hyphens, underscores, full stops, and
commas, without the six-letter tag of a PDF subset (ABCDEF+), and without the style words at its end (Bold, Italic,
Regular, Normal, Roman, Book, Plain): Siemreap, Siemreap Regular, and SiemReap,Bold are one name. A name is ambiguous
when the fonts or texts of that key are in layouts of two families or more, or in several forms of one family; when it
is also the name of a Unicode font (a held font with the Khmer block, the Unicode fonts of the khmerfonts.info catalog,
the fonts of khmer-fonts.com; Google's Khmer families are among the held ones); when it is short (under four letters)
or a generic word (Khmer, Limon, Text, Normal, Regular, Font), unless one held font carries exactly that name and
nothing else does; and in a few cases written out below. layoutOfFont gives no layout for it, fontInfo the candidate
layouts, and the reason is written."""
import sys, os, io, re, json, csv, collections
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf8")
fold = lambda n: re.sub(r"[\s\-_.,]+", "", re.sub(r"^[A-Z]{6}\+", "", n.strip())).lower()
STYLE = re.compile(r"(bolditalic|boldoblique|italic|oblique|bold|regular|normal|roman|book|plain)$")
def key(n):
    """The key the lookup of js/khmercode.js uses: folded, and without the style words at its end."""
    k = fold(n)
    while STYLE.search(k) and STYLE.sub("", k): k = STYLE.sub("", k)
    return k
GENERIC = {"khmer", "limon", "text", "normal", "regular", "font"}

def tsv(p):
    rows = [l.split("\t") for l in open(p, encoding="utf8").read().splitlines() if l and not l.startswith("#")]
    return [dict(zip(rows[0], r + [""] * (len(rows[0]) - len(r)))) for r in rows[1:]]

# Names given to Unicode fonts as well as to legacy ones, or only to Unicode fonts, whose PDF text extracts as glyph codes.
UNICODE_TOP_RITHY = ["Khmer Kep", "Khmer Wat Phnom", "Khmer Viravuth", "Khmer Mool", "Khmer Chantha", "Khmer Kampongtrach", "Khmer Kampot",
                     "Khmer Kolab", "Khmer Nettra", "Khmer Old Style", "Khmer Vanara", "Khmer MEF1", "Khmer MEF2"]
WHY_TOP_RITHY = ("a Unicode font of Top Rithy (2003) or of the Ministry of Economy and Finance (2006), not a legacy one: a PDF that embeds it gives its "
                 "text as Latin Extended and Cyrillic glyph codes, which no table reads; the PAN converter of 2006 puts it in place of legacy fonts")
WHY_KH = ("the CFC Kh- fonts of 1991 to 2000 are legacy fonts of this layout, but their names were given to Unicode fonts from 2003 "
          "(cfcambodge.org's pages of 2004, Kh-KohRussey of 2003): a document of 2003 or later in a font of this name may hold Unicode text")
SPECIAL = {
    "abctext18a": "Only the 1997 Word sample is verified. Check the text before choosing this layout.",
    "bidokk1": "two fonts are embedded under this name: one on ABC's keys (the first pages of a commentary of 2008) and one on Limon's, "
               "AKSARCHREANG (Vann Chansaren, 2006), which reads ) as បា and ¤ as ឬ",
    "vongmool": "A16, a build of 1993 of Khek Brothers' Vongmool, is on the keys of the New fonts and Baidok; the Khek Mool of 1997 and 1999, "
                "also named Vongmool, which is wanted, is a Khek face",
    "moul": "a generic name: the Moul of the readers of the Center for Khmer Studies is Moolkhom's drawings on the keys of their layout; "
            "other faces named so follow other layouts",
    "truth": "DC-Cam's Truth and Truth 11 follow Limon, but the Truth-1 and Truth-5 faces of DC-Cam's texts follow a layout of their own (truth), "
             "and a document may name any of them Truth",
    "a16": "a short name, and the codes A16's subsets hold cannot tell the New layout from Baidok's",
    "kbach": "a generic word (ក្បាច់, ornament) that fonts of several makers and layouts carry: Om Mony's Kbach and Kbach New (new), Kbachmool (ftc), "
             "Khmer Bold Kbach (letter)",
    "baray": "a place name (បារាយណ៍) that fonts of several makers carry; the held Baray and Baray New are Om Mony's (new)",
    "ckschrieng": "the catalog of khmerfonts.info gives this name to Mo.Kha.Sa.Chrieng (433, the layout of the Center for Khmer Studies "
                          "fonts) and to Chrieng Siksacakr (438, Kampot's)",
}

def font_of(file, group):
    """The font a text of the proof lists was set in, from its group or its file name."""
    if group.startswith("eLibrary ") or group.startswith("web "): return group.split(" ", 1)[1]
    b = os.path.basename(file)[:-4]
    b = re.sub(r"__(raw-codes|as-cp1252|as-macroman)$", "", b)
    return b.rsplit("__", 1)[-1]

def evidence(items, layout):
    """The evidence of one name for one layout, summed: fonts held, pictures, PDF subsets, the catalog, texts, PAN."""
    out = []
    n = sum(w for h, w in items if h == "held" and isinstance(w, int))
    if n: out.append(f"{n} {'font' if n == 1 else 'fonts'} held")
    if ("held", "pictures") in items: out.append("known from pictures")
    if ("held", "pdf") in items: out.append("known from the subsets PDFs embed")
    if any(h == "catalog" for h, _ in items): out.append("the catalog's table of a font of this name")
    texts = collections.defaultdict(lambda: [0, 0, 0])
    for h, w in items:
        if h == "text": t = texts[w[3]]; t[0] += w[0]; t[1] += w[1]; t[2] += w[2]
    for via, (n, a, k) in sorted(texts.items()):
        out.append(f"{n} {'text' if n == 1 else 'texts'} of {a:,} letters read at {100 * k / a:.1f} %" + ("" if via == layout else f" with {via}"))
    out += sorted({w for h, w in items if h == "document"})
    out += sorted({f"PAN's {w} table" for h, w in items if h == "PAN"})
    if any(h == "unicode" for h, _ in items): out.append("a Unicode font")
    return ", ".join(out)

def unicode_fonts(W):
    """key -> where a Unicode font of that name was seen: the held fonts that have the Khmer block (Google's Khmer families
    among them), the catalog's Unicode fonts, and the fonts of khmer-fonts.com."""
    out = collections.defaultdict(set)
    for l in open(os.path.join(W, "hunt", "aliases", "data", "held-names.jsonl"), encoding="utf8"):
        d = json.loads(l)
        if (d.get("khmer") or 0) > 0:
            for n in [d.get("name") or ""] + [r[4] for r in d.get("names", []) if r[0] in (1, 4, 6, 16)]:
                if n and key(n): out[key(n)].add("a held Unicode font")
    for r in tsv(os.path.join(W, "hunt", "catalog2", "fonts.tsv")):
        if r.get("listed_uni") == "yes":
            for c in ("name", "nt:Font Family name", "nt:Font full name", "nt:Postscript name"):
                if r.get(c) and key(r[c]): out[key(r[c])].add("a Unicode font of the khmerfonts.info catalog")
    for r in tsv(os.path.join(W, "hunt", "khmerfontscom2", "fonts.tsv")):
        if r.get("font_name") and key(r["font_name"]): out[key(r["font_name"])].add("a font of khmer-fonts.com")
    return out

def main():
    W, repo, rtjson = sys.argv[1], sys.argv[2], sys.argv[3]; D = os.path.join(repo, "data")
    L = {l["id"]: l for l in json.load(open(os.path.join(D, "layouts.json"), encoding="utf8"))}
    fam = lambda l: L[l]["family"] if l in L else l
    names = collections.defaultdict(lambda: {"written": collections.Counter(), "how": collections.defaultdict(list)})
    def add(name, layout, how, what):
        k = key(name)
        if not k or layout not in L and layout != "unicode": return
        e = names[k]; e["written"][name.strip()] += 1; e["how"][layout].append((how, what))
    # held, pictures, PDF subsets
    held = collections.defaultdict(collections.Counter)
    for r in tsv(os.path.join(D, "fonts.tsv")): held[(r["font"].strip(), r["layout"])][r["placed"].split(",")[0]] += 1
    # Evidence is kept as (kind, what): ("held", n fonts), ("held", "pictures"), ("held", "pdf"), ("catalog", ""),
    # ("text", (texts, letters, known, layout read with)), ("PAN", table), ("unicode", ""); summed when written.
    for (n, l), c in held.items(): add(n, l, "held", sum(c.values()))
    for r in tsv(os.path.join(D, "fonts-charted.tsv")): add(re.sub(r" \(.*\)$", "", r["font"]), r["layout"], "held", "pictures")
    for r in tsv(os.path.join(D, "grouping.tsv")):
        if r["kind"] == "pdf": add(r["key"], r["layout"], "held", "pdf")
        if r["kind"] == "catalog" and not r["key"].startswith("#"): add(r["key"], r["layout"], "catalog", "")
    # text
    rt = json.load(open(rtjson, encoding="utf8")); by = collections.defaultdict(lambda: [0, 0, 0])
    for t in rt["texts"]:
        if t.get("missing") or t["family"].endswith("-raw") or t["family"] in ("Khek-Mac",) or not t["letters"]: continue
        f = font_of(t["file"], t["family"])
        if re.match(r"^TT[0-9A-F]{4}OI?00$", f) or not re.search(r"[A-Za-z]", f): continue
        e = by[(f, t["id"])]; e[0] += t["known"]; e[1] += t["letters"]; e[2] += 1
    # The lists name a text's layout by the family of its font's name (a Limon-family text is read with limon): where
    # fonts of that name are held, or known otherwise, in another layout of the same family, the text speaks for that
    # one. A PDF of the Macintosh editions of Khek gives its text keyed otherwise (khek-mac), which stays apart.
    for (f, l), (k, a, n) in by.items():
        if a < 50: continue
        e = names.get(key(f)); known = [x for x in (e["how"] if e else {}) if fam(x) == fam(l) and any(h[0] in ("held", "catalog") for h in e["how"][x])]
        if known and l not in known and l != "khek-mac":
            add(f, max(known, key=lambda x: sum(1 for h in e["how"][x] if h[0] == "held")), "text", (n, a, k, l))
        else: add(f, l, "text", (n, a, k, l))
    # SEROSPAC.DOC has five nonblank runs in this face, including three uses of B9.
    # Avoid assigning the missing original by name alone. The unlettered cut is separate.
    add("ABC-TEXT-18A", "abc-zwsp-1996", "document", "SEROSPAC.DOC (1997), five runs totaling 1,409 characters")
    # the PAN converter's list of fonts
    pan, sec, table = [], None, {"Limon": "limon", "ABC-Z": "abc-zwsp", "ABC": "abc", "Khek": "khek", "FK": "fk", "ACLEDA": "ftc", "Apsara": "apsara", "VORLEAK": "apsara"}
    p = os.path.join(W, "hunt", "mefbat", "x", "khmer-unicode-converter-from-GDNT", "KhmerUnicodeConverter.exe.d", "named", "FontType.dat")
    for line in open(p, encoding="cp1252").read().splitlines():
        line = line.strip()
        if not line: continue
        if line.startswith("#"):
            m = re.search(r"#(FK|ACLEDA|Apsara|VORLEAK)", line); sec = m.group(1) if m else sec; continue
        n = line.split("=")[0].strip()
        s = sec or ("Limon" if n.startswith("Limon") else "ABC-Z" if re.match(r"ABC-\w+-\d+A$", n) else "ABC" if n.startswith("ABC") else "Khek" if n.startswith("Khek") else None)
        if s: pan.append((n, table[s], s.replace("ABC-Z", "ABC zero-space")))
    # PAN's tables are by family: a name known otherwise gains PAN as a witness of the layout of its family it already
    # has; only a name known from that list alone, or one PAN files under another family, takes PAN's layout.
    for n, l, what in pan:
        e = names.get(key(n))
        same = [x for x in (e["how"] if e else {}) if fam(x) == fam(l)]
        if same: add(n, max(same, key=lambda x: sum(1 for h in e["how"][x] if h[0] == "held")), "PAN", what)
        else: add(n, l, "PAN", what)
    # The family name inside each held font, which is what Word and RTF files write (KNLetter for Khmer Normal Letter),
    # where nothing above knows that name. All are gathered first, so that a name of two layouts is seen as ambiguous.
    placed = {r["sha256 (16)"]: r["layout"] for r in tsv(os.path.join(D, "fonts.tsv"))}
    families = collections.Counter((r["family"], placed[r["sha256"][:16]]) for r in tsv(os.path.join(W, "hunt", "catalog2", "manifest.tsv"))
                                   if r["sha256"][:16] in placed and key(r["family"]) and key(r["family"]) not in names)
    for (n, l), c in families.items(): add(n, l, "held", c)
    for n in UNICODE_TOP_RITHY: add(n, "unicode", "unicode", "")
    unicode_names = unicode_fonts(W)
    # one row a name
    rows = []
    for k, e in sorted(names.items()):
        lays = sorted(e["how"], key=lambda l: (l == "unicode", -sum(1 for h in e["how"][l] if h[0] == "held"), l))
        why = ""
        if k in SPECIAL: why = SPECIAL[k]
        elif "unicode" in lays: why = WHY_TOP_RITHY
        elif "cfc" in lays and any(w.startswith("Kh-") for w in e["written"]): why = WHY_KH
        elif k in unicode_names: why = "also the name of a Unicode font (" + ", ".join(sorted(unicode_names[k])[:3]) + "): a text in a font of this name may be Unicode"
        elif set(lays) == {"khek", "khek-mac"}: why = ("a Khek font of the Macintosh editions: a PDF of them gives its text keyed as the characters of Mac Roman, read with "
                                                     "khek-mac; a file, or a text read by its bytes, is read with khek")
        elif len({fam(l) for l in lays}) > 1: why = "fonts or texts of this name are in layouts of several families: " + ", ".join(lays)
        elif len(lays) > 1: why = "fonts of this name are in several forms of one family: " + ", ".join(lays)
        elif (len(k) < 4 or k in GENERIC) and not ({h for h, _ in e["how"][lays[0]]} == {"held"} and len(e["written"]) == 1):
            why = "a short or generic name, which fonts of other makers may carry"
        layout = "" if why else lays[0]
        how = "; ".join(f"{l}: " + evidence(e["how"][l], l) for l in lays)
        rows.append((e["written"].most_common(1)[0][0], " | ".join(sorted(set(e["written"]) - {e["written"].most_common(1)[0][0]})), layout, " ".join(lays),
                     ",".join(sorted({h for l in lays for h, _ in e["how"][l]})), how, why))
    rows.sort(key=lambda r: key(r[0]))
    with open(os.path.join(D, "names.tsv"), "w", encoding="utf8", newline="\n") as f:
        f.write("name\tother spellings\tlayout\tlayouts\tknown by\tevidence\tambiguous\n")
        for r in rows: f.write("\t".join(r) + "\n")
    js = {key(r[0]): [r[2], [l for l in r[3].split() if l != "unicode"], r[6]] for r in rows}
    with open(os.path.join(D, "names.js"), "w", encoding="utf8", newline="\n") as f:
        f.write("// Generated by tools/names.py from data/names.tsv. Do not edit by hand.\n(function (root) {\n  const K = root.Khmercode || require(\"../js/khmercode.js\");\n")
        f.write("  K.setNames(" + json.dumps(js, ensure_ascii=False, separators=(",", ":")) + ");\n")
        f.write("})(typeof globalThis !== \"undefined\" ? globalThis : this);\n")
    amb = sum(1 for r in rows if r[6])
    print(len(rows), "names;", amb, "ambiguous;", sum(1 for r in rows if r[2]), "with one layout")

if __name__ == "__main__": main()
