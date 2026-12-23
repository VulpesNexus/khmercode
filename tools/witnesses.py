"""Turns the witnesses of the layouts, as they were found, into small neutral tables in data/witnesses/: what each
hand-made table, maker's file, and reading by eye says each code of a legacy font draws.

python -I witnesses.py <work folder> <repository folder>

The work folder is the one the fonts and the downloads were studied in; the paths below are relative to it. Each table
is written as it is, errors included: weighing them is the work of tools/finalize.py. A code is written as the code
points of the characters a legacy text holds there (Windows-1252 read of the bytes), in hexadecimal, a sequence spaced.
The tables of khmerfonts.info are not converted: they stay outside and finalize.py reads them from where they are.
Those of Teuk Trey and UniType are converted, but their terms do not allow a changed copy in the repository (NOTICE.md):
they are written to hunt/apart in the work folder, and finalize.py reads them from there (--apart).

Written here:
- khmeros.tsv: the Khmer Converter of the KhmerOS project (fontdata.xml of SVN revision 119, 2008-09-08), with the
  value of the released 1.5.1 and of 1.0 to 1.5 noted where they differ.
- pan.tsv: the conversion tables of PAN Localization Cambodia (the 2008 converter), as resolved to bytes.
- (hunt/apart) teuktrey.tsv and teuktrey-fonts.tsv: the tables of the Teuk Trey converter (Open Forum of Cambodia, 2001-2003), by
  the name each gives the glyph, and the fonts each table is for.
- (hunt/apart) unitype.tsv: the table made by the maker of a font: UniType's Khmer.map (Unicode to the byte of the UT
  fonts).
- makers.tsv: the readings of drawings and space widths from the confirmation work. These belong to the machine family,
  even when read by more than one method.
- ommony-imp.tsv: the byte table of Paeak Khmer '98 from Ekreach New (Om Mony) to Aksor Khmer.
- eye.tsv and eye-sheets.tsv: the readings by eye of the sheets, from large drawings, with the fonts each sheet drew.
- charts.tsv and charts-fonts.tsv: this work's readings of fonts known from pictures (the code charts and images the
  old khmerfonts.info catalog drew from fonts it held, and the two Type 1 Truth fonts drawn from their files), cell by
  cell, with the confidence of each reading, and the font, catalog ID, and source of each chart. When the font's own
  file is held and read later, its chart stays a witness, a reading by eye of the same drawings as the sheets are, and
  charts-fonts.tsv names the file (held), so that the font is listed with the fonts held and not with those known from
  pictures.
- realtext.tsv: codes settled by real text typed in the fonts of a layout, with how often the text types each and how
  the sign was decided (counts only: the texts stay in the work folder).
- twin.tsv: codes of fonts drawn as a held font of another layout, code for code at other codes (Khmer1 is FK1's
  drawings on other keys): each code where every font of the group draws the picture of one code of the twin, with the
  sign the twin's layout has there.
"""
import sys, os, io, re, glob, json
import xml.etree.ElementTree as ET
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf8")

KHMEROS = "hunt/history/docs/svn-history/fontdata.xml.r119"
KHMEROS_OTHER = [("1.5.1", "hunt/sourceforge/x/Khmer Converter/Khmer Converter between legacy and Unicode encoding Version 1.5/KhmerConverter_1.5.1.tar.gz/wZJQgc.tar.x/KhmerConverter-1.5.1/modules/fontdata.xml"),
                 ("1.5", "hunt/history/docs/svn-history/fontdata.xml.r113"),
                 ("1.4", "hunt/sourceforge/x/Khmer Converter/Khmer converter between legacy and unicode v1.4/khmerconverter-1.4.tar.gz/6LVU7a.tar.x/khmerconverter v.1.4/modules/fontdata.xml"),
                 ("1.0", "hunt/sourceforge/x/Khmer Converter/khmer converter between legacy and unicode v1.0/khmerconverter1.0.tar.gz/zyyanc.tar.x/khmerconverter1.0/modules/fontdata.xml")]
KHMEROS_TYPES = ["abc", "abc2", "abc3", "abc-zwsp", "limon", "truth", "baidok", "khek", "fk", "kaohkong", "rasmei"]
PAN = "hunt/transcoder/tables"
PAN_TABLES = ["ABC", "ABCZS", "limon", "khek", "fk", "Acleda", "AnlongvillKhek", "Apsara", "BattSiem", "VORLEAK"]
TEUKTREY = "hunt/retry/x"
UNITYPE = "hunt/keyboards/maps/unitype_khmer_map_unicode_to_byte.tsv"
OMMONY = "hunt/keyboards/maps/paeak98_ommony_imp_ekreach_to_aksor.tsv"
SHEETS = "hunt/sheets"
CHARTS = "hunt/charts"
# Codes settled by real text: the text of the Center for Khmer Studies book of 2008 (desktop batch 5), and the texts of
# desktop batch 6 (the five readers of the Center for Khmer Studies and the Moul they set, Ekreach New, the Macintosh Khek
# books read by their Mac bytes, three Limon-family texts, and the text of P34 in Banteaymeanchey-Normal), and the Limon
# texts of desktop batches 8 and 9, and, since the evening of 2026-12-21, the texts of the NCDD library, the eLibrary of
# Cambodia, and the web pages (hunt/recheck10-run).
REALTEXT = ["hunt/desktop/batch5/data/realtext-codes.tsv", "hunt/desktop/batch6/data/realtext-codes8.tsv", "hunt/desktop/batch9/data/realtext-codes9.tsv",
            "hunt/recheck10-run/realtext-codes10.tsv", "hunt/kaohkong12/realtext-codes12.tsv",
            "hunt/apply14/realtext-codes14.tsv",
            "hunt/confirm15/realtext-codes15.tsv",
            "hunt/rebuild13/realtext-codes18.tsv"]
# Fonts read through a twin (hunt/tools/twin9.py and twinwit9.py of the work folder).
TWIN = ["hunt/recheck9-run/twin-codes9.tsv", "hunt/close21/verified/twin.tsv"]
# The fonts read from pictures: the code charts (charmap.php, 2011) and per-character images (char.php, 2015 to 2018)
# that the old khmerfonts.info catalog, then at selapa.net, drew from fonts on its server, as the Wayback Machine kept
# them, and the two Type 1 Truth fonts, which the outlines of tools/outlines.py do not read, drawn here from their files.
# Table of the work folder, font, catalog ID, what was read.
CHART = "the catalog's code chart (charmap.php, 2011)"
# The files of 14 charted fonts, handed out by the catalog on 2026-12-20 and read that day (Pierre Thivet's six, Om
# Mony's seven of 1992, Vealsbev of 1993), by the first 16 hex digits of their SHA-256.
HELD = {"thivet_title_letter": "35f9ffe4ca0dd6cf", "thivet_title_chrung": "adfc50cdebe85073", "thivet_bold_kveak": "583c5d4dc2d1bf38",
        "thivet_bold_kbach": "1d4606858a6fa834", "thivet_normal_kveak": "c94c64636eb8fbeb", "thivet_bold_chrung": "444ed7e39a475a69",
        "cwhrungs": "4bf55a86309c3ea9", "chrungs": "17b4ab1143fddc07", "cmhrungs": "689371101181284b", "lmumphat": "5e1a82a3203f4944",
        "llumphat": "a194b26f74820737", "lhumphat": "ccfe049ce2883a3c", "kbachmool": "e115a93dd715ac82", "vealsbev_1993": "34916ffb2e89c465"}
CHARTED = [
    ("thivet_title_letter", "Khmer Title Letter", "680", CHART), ("thivet_title_chrung", "Khmer Title Chrung", "681", CHART),
    ("thivet_bold_kveak", "Khmer Bold Kveak", "682", CHART), ("thivet_bold_kbach", "Khmer Bold Kbach", "683", CHART),
    ("thivet_normal_kveak", "Khmer Normal Kveak", "686", CHART), ("thivet_bold_chrung", "Khmer Bold Chrung", "687", CHART),
    ("apsara_light", "ApsaraLight", "441", CHART), ("apsara_regular", "ApsaraRegular", "437", CHART),
    ("apsara_medium", "ApsaraMedium", "435", CHART), ("apsara_bold", "ApsaraBold", "436", CHART),
    ("chriengcks_regular", "ChriengCKS-Regular", "432", CHART),
    ("truth11", "Truth 11 (TRUTH11.PFB)", "", "the Type 1 file of DC-Cam, drawn here at 24 and 48 pixels to the em"),
    ("truth15", "Truth15 (TR______.PFB)", "", "the Type 1 file of DC-Cam, drawn here at 24 and 48 pixels to the em"),
    ("cwhrungs", "Cwhrungs Regular", "461", CHART), ("chrungs", "Chrungs Regular", "462", CHART),
    ("cmhrungs", "Cmhrungs Regular", "454", CHART), ("lmumphat", "Lmumphat Regular", "458", CHART),
    ("llumphat", "Llumphat Regular", "472", CHART), ("lhumphat", "Lhumphat Regular", "473", CHART),
    ("kbachmool", "Kbachmool Regular", "464", CHART), ("vealsbev_1993", "Vealsbev (1993)", "483", CHART),
    ("mokhasa_chrieng", "Mo.Kha.Sa.Chrieng", "433", CHART), ("chrieng_siksacakr", "Chrieng Siksacakr", "438", CHART),
    ("khmer_courier_jyf", "Khmer Courier Jyf", "1679", "the catalog's 143 per-character images (char.php, 2018)"),
]

def char(b):
    try: return bytes([b]).decode("cp1252")
    except UnicodeDecodeError: return chr(b)
code = lambda s: " ".join(f"{ord(c):04X}" for c in s)

# The names Teuk Trey gives the glyphs, and the signs they stand for. Read against the tables of the same fonts: each
# name stands for one sign throughout. Names of ornaments and of Latin signs that a font draws as they are mean nothing
# here and are left out.
PKU = {"a": "អ", "ba": "ប", "ca": "ច", "cha": "ឆ", "cho": "ឈ", "co": "ជ", "da": "ដ", "do": "ឌ", "ha": "ហ", "ka": "ក",
       "kha": "ខ", "kho": "ឃ", "ko": "គ", "la": "ឡ", "lo": "ល", "mo": "ម", "na": "ណ", "ngo": "ង", "nio": "ញ", "no": "ន",
       "pha": "ផ", "pho": "ភ", "po": "ព", "ro": "រ", "sa": "ស", "ta": "ត", "tha1": "ឋ", "tha2": "ថ", "tho1": "ឍ",
       "tho2": "ធ", "to": "ទ", "vo": "វ", "yo": "យ"}
NAMES = {**{"c_" + k: v for k, v in PKU.items()}, **{"s_" + k: "\u17D2" + v for k, v in PKU.items()},
         "c_nio_avec_s": "ញ", "s_nio_de_nio": "\u17D2ញ", "s_dupl": "ៗ",
         "grv_aa": "ា", "grv_e_aigu": "ិ", "grv_e_aigu_i": "ី", "grv_e": "ឹ", "grv_ee": "ឺ", "grv_o": "ុ", "grv_oo": "ូ",
         "grv_ue": "ួ", "grv_u_trema_e": "ឿ", "grv_ie": "ៀ", "grv_e_grave": "េ", "grv_ae_grave": "ែ", "grv_ai": "ៃ",
         "grv_au": "ៅ", "grv_am": "ំ", "grv_ah": "ះ",
         "vi_e": "ឥ", "vi_ey": "ឦ", "vi_o": "ឧ", "vi_oo": "ឩ", "vi_ow": "ឪ", "vi_ae_grave": "ឯ", "vi_ay": "ឰ", "vi_ao": "ឱ",
         "vi_aoy": "ឲ្យ", "vi_au": "ឳ", "sv_ru_trema": "ឫ", "sv_ruu_trema": "ឬ", "sv_lu_trema": "ឭ", "sv_luu_trema": "ឮ",
         "d_bantak": "់", "d_bantakpi": "៉", "d_sak": "៊", "d_ciocpi": "ៈ", "d_kaek": "៎", "d_prambei": "៏", "d_robat": "៌",
         "d_samlap": "៍", "d_saniok": "័", "p_k_khan": "។", "p_k_khan_chop": "៕", "p_k_pi_khan": "៖", "p_k_nomko": "៚",
         "p_k_spirale": "៙", "symb_riel": "៛",
         **{f"ch_k_{d}": chr(0x17E0 + d) for d in range(10)}, **{f"ch_a_{d}": str(d) for d in range(10)},
         "p_l_point": ".", "p_l_virgule": ",", "p_l_point_virgule": ";", "p_l_point_excla": "!", "p_l_point_inter": "?",
         "p_l_par_ouvre": "(", "p_l_par_ferme": ")", "p_l_guill_ouvre": "«", "p_l_guill_ferme": "»", "p_l_tiret": "-",
         "p_l_tiret_bas": "_", "p_l_slash": "/", "p_l_tilde": "~", "s_math_egale": "=", "s_math_plus": "+",
         "s_math_pourcent": "%", "s_math_mult": "×", "s_math_diff": "≠", "s_math_plus_grand": ">", "s_math_plus_petit": "<",
         "symb_dollard": "$", "symb_etoile": "*", "symb_asteric": "*", "symb_grospoint": "•", "symb_prime": "’"}

def fontdata(path):
    """type -> {legacy characters: Unicode}, legacy to Unicode, with inheritance resolved."""
    root = ET.parse(path).getroot(); raw = {}
    for f in root.iter("font"):
        m = {}; maps = f.find("maps")
        for part in ("global", "tounicode"):
            p = maps.find(part) if maps is not None else None
            for e in (p.findall("map") if p is not None else []):
                hexes = [h.strip() for h in e.get("legacy", "").split(";")]
                if not all(hexes): continue
                m["".join(char(int(h, 16)) for h in hexes)] = e.get("unicode")
        raw[f.get("type")] = (f.get("inherit"), m)
    def full(t):
        inh, m = raw[t]; d = dict(full(inh)) if inh else {}; d.update(m); return d
    return {t: full(t) for t in raw}

def write(path, head, rows):
    with open(path, "w", encoding="utf8", newline="\n") as f:
        f.write("\t".join(head) + "\n")
        for r in rows: f.write("\t".join(str(x).replace("\t", " ").replace("\n", " ") for x in r) + "\n")
    print(os.path.basename(path), len(rows))

def tsv(path):
    rows = [l.split("\t") for l in open(path, encoding="utf8").read().splitlines() if l and not l.startswith("#")]
    return [dict(zip(rows[0], r)) for r in rows[1:]]

def unescape(s):
    return re.sub(r"\\u([0-9A-Fa-f]{4})", lambda m: chr(int(m.group(1), 16)), s)

def main():
    W, repo = sys.argv[1], sys.argv[2]; out = os.path.join(repo, "data", "witnesses"); os.makedirs(out, exist_ok=True)
    apart = os.path.join(W, "hunt", "apart"); os.makedirs(apart, exist_ok=True)
    # ---- KhmerOS ----
    main_ = fontdata(os.path.join(W, KHMEROS)); other = [(v, fontdata(os.path.join(W, p))) for v, p in KHMEROS_OTHER]
    rows = []
    for t in KHMEROS_TYPES:
        for k, u in sorted(main_[t].items()):
            if k == u: continue
            notes = [f"{v}: {o[t].get(k, 'none')}" for v, o in other if t in o and o[t].get(k) != u]
            rows.append((t, code(k), u, "; ".join(notes)))
        for v, o in other:
            for k, u in sorted(o.get(t, {}).items()):
                if k not in main_[t] and k != u: rows.append((t, code(k), "", f"{v}: {u}; not in r119"))
    write(os.path.join(out, "khmeros.tsv"), ["table", "code", "sign", "other versions"], rows)
    # ---- PAN ----
    rows = []
    for t in PAN_TABLES:
        for r in tsv(os.path.join(W, PAN, f"ref_PAN_{t}.tsv")):
            k = "".join(char(int(b, 16)) for b in r["legacy_bytes"].split()); u = unescape(r["unicode"])
            # The PAN engine parks some ligatures on CJK punctuation and expands them later: not a reading.
            if k == u or any(0x3000 <= ord(c) <= 0x303F for c in u): continue
            rows.append((t, code(k), u))
    write(os.path.join(out, "pan.tsv"), ["table", "code", "sign"], rows)
    # ---- Teuk Trey: the latest version of each table ----
    latest = {}
    for p in sorted(glob.glob(os.path.join(W, TEUKTREY, "teuktrey*", "*", "*.ini"))):
        if not os.path.basename(p).lower().startswith("pilotefk"): continue
        ver = re.search(r"teuktrey(\d+)", p).group(1); name = os.path.basename(p)[len("PiloteFK_"):-4]
        if name.lower() not in latest or ver > latest[name.lower()][0]: latest[name.lower()] = (ver, name, p)
    rows, fonts = [], []
    for _, (ver, name, p) in sorted(latest.items()):
        sec = None
        for line in open(p, encoding="cp1252", errors="replace").read().splitlines():
            line = line.strip()
            if line.startswith("["): sec = line; continue
            if line.startswith(";") or "=" not in line: continue
            k, v = line.split("=", 1); v = v.strip()
            if sec == "[PILOTE]": fonts.append((name, ver, v)); continue
            if sec != "[CORRESPONDANCE PKU]" or not re.fullmatch(r"#\d{3}", k): continue
            b = int(k[1:])
            sign = NAMES.get(re.sub(r"_bis$", "", v))
            if sign is None or sign == char(b): continue
            rows.append((name, code(char(b)), v, sign))
    write(os.path.join(apart, "teuktrey.tsv"), ["table", "code", "name", "sign"], rows)
    write(os.path.join(apart, "teuktrey-fonts.tsv"), ["table", "version", "font"], fonts)
    # ---- makers ----
    rows = []
    for r in tsv(os.path.join(W, UNITYPE)):
        if not r["font byte hex"]: continue
        u = "".join(chr(int(x[2:], 16)) for x in r["unicode"].split())
        k = "".join(char(int(b, 16)) for b in r["font byte hex"].split())
        if u != k: rows.append(("unitype", "UT", code(k), u))
    write(os.path.join(apart, "unitype.tsv"), ["source", "table", "code", "sign"], rows)
    rows = []
    # the drawings of the held fonts read again for the codes resting on the catalog alone (hunt/confirm15, 2026-12-21)
    rows += [(r["source"], r["table"], r["code"], r["sign"]) for r in tsv(os.path.join(W, "hunt/confirm15/pictures15.tsv"))]
    rows += [(r["source"], r["table"], r["code"], r["sign"]) for r in tsv(os.path.join(W, "hunt/rebuild13/pictures18.tsv"))]
    write(os.path.join(out, "makers.tsv"), ["source", "table", "code", "sign"], rows)
    rows = [(code(char(int(r["source byte hex"], 16))), code(char(int(r["target byte hex"], 16)))) for r in tsv(os.path.join(W, OMMONY))
            if r["target byte hex"] and int(r["source byte hex"], 16) > 0x20]
    write(os.path.join(out, "ommony-imp.tsv"), ["ekreach", "aksor"], rows)
    # ---- readings by eye ----
    rows, sheets = [], []
    for p in sorted(glob.glob(os.path.join(W, SHEETS, "layout*.read.tsv"))):
        n = re.search(r"layout(\d+)", p).group(1)
        first = open(p.replace(".read.tsv", ".key.txt"), encoding="utf8").readline()
        sheets.append((n, first.split(":", 1)[1].strip()))
        # number, byte, reading, code points, confidence, note; most sheets have no header line.
        for line in open(p, encoding="utf8").read().splitlines():
            r = dict(zip(["number", "byte", "reading", "codepoints", "confidence", "note"], line.split("\t")))
            if r["number"] == "number" or "byte" not in r: continue
            s = r["reading"]
            if s in ("", "EMPTY", "?"): s = ""
            elif s.startswith("LATIN:"): s = s[6:] if len(s) == 7 else ""
            elif not all("\u1780" <= c <= "\u17FF" for c in s): s = ""
            rows.append((n, code(char(int(r["byte"], 16))), s, r["confidence"], r.get("note", "")))
    # the confirmation sheet of the codes resting on the catalog alone (hunt/confirm15, 2026-12-21), one sheet a layout
    rows += [(r["sheet"], r["code"], r["sign"], r["confidence"], r["note"]) for r in tsv(os.path.join(W, "hunt/confirm15/eye15.tsv"))]
    sheets += [(r["sheet"], r["fonts"]) for r in tsv(os.path.join(W, "hunt/confirm15/eye15-sheets.tsv"))]
    extra = os.path.join(W, "hunt/close21/verified")
    rows += [(r["sheet"], r["code"], r["sign"], r["confidence"], r["note"]) for r in tsv(os.path.join(extra, "eye.tsv"))]
    sheets += [(r["sheet"], r["fonts"]) for r in tsv(os.path.join(extra, "eye-sheets.tsv"))]
    write(os.path.join(out, "eye.tsv"), ["sheet", "code", "sign", "confidence", "note"], rows)
    write(os.path.join(out, "eye-sheets.tsv"), ["sheet", "fonts"], sheets)
    # ---- readings of the fonts known from pictures ----
    # Only the cells drawn and read with high or medium confidence. The catalog's names of glyphs Unicode lacks stand
    # for the subscript ញ under ញ, which reads as ្ញ, or for ornaments, which are no reading; so are the readings
    # left undecided between two signs (°|ំ), the parts of sequences (tail(ឬ ឮ)), and a Latin sign on its own key.
    rows = []
    for t, font, cid, what in CHARTED:
        cells = [r for r in tsv(os.path.join(W, CHARTS, t + ".tsv")) if r["status"] == "drawn" and r["confidence"] in ("high", "medium")]
        common = max(set(r["note"] for r in cells), key=lambda n: sum(r["note"] == n for r in cells))
        for r in cells:
            s = "\u17D2ញ" if r["sign"].startswith("{coeng_nyo") else r["sign"]
            k = char(int(r["code"], 16))
            if not s or s == k or "{" in s or len(s) > 1 and re.search(r"[|(]", s): continue
            rows.append((t, code(k), s, r["confidence"], "" if r["note"] == common else r["note"]))
    write(os.path.join(out, "charts.tsv"), ["chart", "code", "sign", "confidence", "note"], rows)
    write(os.path.join(out, "charts-fonts.tsv"), ["chart", "font", "catalog id", "read from", "held"], [c + (HELD.get(c[0], ""),) for c in CHARTED])
    # ---- real text ----
    rows = []
    for p in REALTEXT:
        for r in tsv(os.path.join(W, p)): rows.append((r["text"], r["code"], r["sign"], r["times"], r["how"]))
    write(os.path.join(out, "realtext.tsv"), ["text", "code", "sign", "times", "how"], rows)
    # ---- twins ----
    rows = []
    for p in TWIN:
        for r in tsv(os.path.join(W, p)): rows.append((r["twin"], r["code"], r["sign"], r["how"]))
    write(os.path.join(out, "twin.tsv"), ["twin", "code", "sign", "how"], rows)

if __name__ == "__main__": main()
