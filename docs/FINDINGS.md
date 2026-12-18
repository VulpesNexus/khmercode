# Findings

First pass, 2026-12-19. The numbers will change.

## The fonts

2,213 distinct TrueType fonts were read, from the packs listed in *data/sources.tsv*. 173 of them are Unicode Khmer fonts, used as the labeled reference. Most of the others are not Khmer at all: the largest pack mixes in ordinary Latin fonts.

## Layouts found

68 legacy fonts were labeled, in ten groups, two of which are barcode fonts and not layouts. Compared afterward with the tables of the Khmer Converter, which were not used to build them:

| Layout | Fonts | Codes labeled | Agreement with the older table |
|---|---|---|---|
| Limon, with KhmerSmart, Sekmeas, and Apsara | 27 | 120 | 98 % with Limon and Truth |
| ABC | 16 | 102 | 98 % |
| Khek | 7 | 113 | 98 % |
| Lumphat New and Tuolkork | 2 | 122 | 94 % with Baidok |
| FK | 3 | 129 | 84 % |
| FTC, Mools, and Siemreap | 8 | 106 | 61 % at best, with Khek |

The last one is a layout that no converter found has a table for.

## Open

- Sorting the fonts that have no Unicode twin, with the layouts above as references.
- FK1 against FK2, which the older data marks as different.
- Kaoh Kong and Rasmei, which did not come out.
- The packs not yet unpacked, and the installers.
- Detecting the layout of a text, and the conversion itself, with the reordering from the order of writing to the order of Unicode.
