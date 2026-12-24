# Two historical TECkit maps against 61 Khmer layouts

Maurice Bauhahn's `KSCIIKhmer.map` (0.6, last dated 8 January 2004) and `ArunBiblicalKhmer.map` (0.5, last dated 7 January 2004) carry a 2003 copyright. His `TECkit.html` (§5) describes them as working samples still under development.

| Map | Single outputs | Closest layout | ASCII matches | Upper matches | Total matches |
| --- | ---: | --- | ---: | ---: | ---: |
| KSCII | 208 | `kscii` | 59/64 | 85/105 | 144/169 |
| Arun | 168 | `kampot` | 60/75 | 4/60 | 64/135 |

The denominators count keys with defined outputs on both sides. `layouts.tsv` ranks all layouts by the number of exact matches. The next closest to KSCII is `aksor` (21/163). The next closest to Arun are `abc-mac-abc` (50/131) and `khek` (50/142). Arun scores 13/134 against `kscii`.

The tables here compare the layouts as they stood before the [review of the open keys](../../docs/OUTLINE-REVIEW.md) of 23 December 2026. It has since given a reading to one more shared key of `kscii` (`x`) and to three of `kampot` (`@`, `¥`, and `¯`). None of the four matches these maps.

## What the evidence supports

- KSCII closely resembles the layout of the two Mondulkiri K fonts. The map corroborates the punctuation at hex 9B, C0, D8, DD, and FB. All ten bytes B0–B9 conflict with the held Western digits. The map drops 9A (line 107), where the held layout has U+17C9.
- KSCII assigns `r`, `x`, and `y` to ឨ, ឱ, and ឳ (lines 937, 946, and 948). The held layout has ឱ, ឳ, and ឨ respectively. On `x` it was open between ឪ and ឳ until 23 December 2026, and this third reading did not settle it. The three catalog-only readings also remain unconfirmed. Hex 60 passes through as a grave accent, while E8 and F9 lack a single output.
- At hex 81, 8D, 8F, 90, and 9D, the five KSCII outputs resemble an ordered group of private-use signs. Both held fonts (SHA-256 prefixes `1d0d117ae3c0e852` and `7427b78c4eb7588c`) return glyph ID 0 at these raw Macintosh bytes and Windows C1 code points. This gives no direct link to the private-use glyphs.
- Arun shares many ASCII letters with Kampot but diverges even at `J` (ញ against ពា) and `R` (្រ against ៀ). Its upper bytes rule out treating it as a Kampot alias. Six AU ligatures depend on vowel context.

## Reading the tables

The comparison extracts single-byte rules and unconditional aliases and ligature expansions. It compares the outputs literally after projecting the keys through Windows-1252 (undefined bytes retain their control values). It skips C0 and DEL. It does not execute TECkit or simulate contextual reordering. `KSCII.tsv` and `Arun.tsv` give line references and held readings. The two `-sequences.tsv` files distinguish intermediate vowel components after reordering from final byte sequences. An intermediate sequence need not occur contiguously in a document.

Source SHA-256 digests

- `KSCIIKhmer.map` — `aca08cddbe1c047a1b3e86fa649fe807b60ce12f56f933bf635400059d0a2617`
- `ArunBiblicalKhmer.map` — `a7ead00c952c73aa5de634d754e0e3d6cf19fe39cf42dae448351945ee3794d0`
