"""The byte a legacy key represents and the character that holds it in text."""


def windows(b):
    # The five bytes undefined in Windows-1252 survive as controls in legacy text.
    return bytes([b]).decode("cp1252", errors="ignore") or chr(b)


CP1252 = {ord(windows(b)): b for b in range(0x21, 0x100)}
MACROMAN = {ord(bytes([b]).decode("mac_roman")): b for b in range(0x21, 0x100)}
# Some fonts use the alternate Unicode characters for Ω, ∆, µ, and ¯.
ALIASES = {0x2126: 0xBD, 0x0394: 0xC6, 0x03BC: 0xB5, 0x02C9: 0xF8}
MACROMAN.update(ALIASES)


def text_labels(font, mac):
    """Give each byte one vote. Only fonts filed as Macintosh use Mac Roman characters."""
    mapping = MACROMAN if mac else CP1252
    tight, loose = font["tight"], font["loose"]
    chosen = {}
    for code in tight.keys() | loose.keys():
        c = int(code, 16)
        if c in mapping:
            b = mapping[c]
            if b not in chosen or c not in ALIASES:
                chosen[b] = code
    # Prefer the actual Mac character even when only the alternate has a tight label.
    return tuple({windows(b): labels[c] for b, c in sorted(chosen.items()) if c in labels}
                 for labels in (tight, loose))
