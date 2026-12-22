# What can still be checked against the held fonts

23 December 2026 · Snapshot before any new converter rulings

## Layouts and files

The [placement list](../data/fonts.tsv) assigns 984 distinct builds to 57 layouts. Four more layouts rely on charts, images, or embedded subsets (ABC Zero Space for CKS, Limon AKSARCHREANG, Courbevoie, and Banteaymeanchey). The total of 61 includes ten variants and the SraiKhmer draft. The separate Macintosh representation of Khek uses the same keys and is counted once.

| Coverage of observed positions | Layouts | Open positions | Readings from a single source |
| --- | ---: | ---: | ---: |
| All positions agreed or individually ruled (Vihear and New Vanthear) | 2 | 0 | 0 |
| All positions read, some on a single source | 17 | 0 | 300 |
| At least one observed position without a reading | 42 | 309 | 253 |
| Total | 61 | 309 | 553 |

Of 10,693 assigned readings, 9,305 have agreement, 835 have explicit rulings, and 553 rest on one source. SraiKhmer accounts for 134 of the last group. Zero open positions says nothing about unseen keys or the amount of running text available to test a layout. A key shared by several layouts counts in each. The four layout IDs beginning with `limon` account for 102 open positions and the twelve beginning with `abc` account for 85.

## Where the same drawings settle a reading

In five builds of *ABC-TEXT-02* and *ABC-TEXT-02A*, Windows ÿ (U+00FF) draws the same subscript ញ as Ô (U+00D4). Both keys have zero advance and every point coincides. The [rulings for Ô](../data/rulings.tsv) identify the sign independently by comparison with Ø (U+00D8). The full letter on j has a tall body above the baseline. The subscript has Unicode sequence U+17D2 U+1789.

| Layout | SHA-256 prefix | Points in each drawing | Current reading of ÿ |
| --- | --- | ---: | --- |
| abc | 49c231c43233d32b | 72 | ញ |
| abc-zwsp | a3f59eb96e76ccdf | 69 | ញ |
| abc-zwsp-1996 | 22e24c792caf3e5d, 36979f05640ad309, 41bf24ab658dc611 | 70 | Open |

For the 1996 layout, three of 49 builds draw U+00FF in their Windows maps. In each, the two glyphs also have identical recompiled TrueType data and horizontal metrics. The Macintosh ÿ character selects a different byte. Keep the byte conventions separate. The two other layouts follow the Teuktrey table at this key. The saved proof lists contain no example to decide how broadly to apply the correction. Test these as input alternatives, preserving the preferred output key. Do not extend the reading by name to every ABC cut.

## Where a match needs a narrower interpretation

- **ABC Zero Space, 1996.** On ±, three *ABC-TEXT-02A* builds repeat the zero-width + sign. Two *ABC-FANCY-04A* builds draw a spacing dollar sign with an advance of 293 units. A comparison against a family table alone loses that distinction.
- **Wat Phnom T3 and T5.** All three builds draw ! and % exactly like ¡ and ° respectively. They are punctuation. The shared Truth table follows KhmerOS in reading them as 1 and 5. The saved Truth evidence has one isolated ! and no % example. Keep the finding specific to the Wat Phnom cuts until a Truth-1 or Truth-5 example distinguishes the alternatives.
- **Mondulkiri K.** Both builds draw x and s alike. The 124 points, position, and advance of x match ឪ in the Unicode *.Mondulkiri U* build f2336c3293f0eb89. This identifies the ink. The catalog gives ឳ for x and the [2004 KSCII map](../data/bauhahn/MAPS.md) gives ឱ. A document using both keys or a matching keyboard is needed to establish the typist’s intended distinction.
- **Kom Pong Toum.** Ž and Œ share a 158-point drawing in eb4bd52907e01f38. Both show a parenthesized sign. Assigning the family’s telephone character to Ž would repeat a misleading comparison.
- **Kraches New.** In 0205f679f24b9134, ô repeats the comma key’s subscript ក. The Sophat symbol fonts do not support extending that reading across New.

## How to use the [open-position register](open-positions.tsv)

The 309 rows are keyed by layout and hexadecimal text sequence in [layouts.json](../data/layouts.json). The scan considered single keys with ink from all 984 builds. It used the project’s Macintosh byte convention where specified and the low byte of Windows symbol mappings in the 16 files without ordinary comparable entries. Twenty-five damaged glyph entries could not be decoded. No fitted or repaired glyph was used as a donor.

The comparison preserves units per em, point order, curve flags, and contour boundaries for TrueType, or drawing commands for CFF. An exact match also requires the same position and advance as a key graded agreed or ruled. Font name, visual similarity, and the number of copies give no independent vote. A separate comparison with 2,466 Unicode fonts supplied the Mondulkiri control.

| Register result | Positions | Interpretation |
| --- | ---: | --- |
| One candidate | 4 | Every checked drawing matched and the comparison tables suggested one reading. The four cases are ÿ, ±, x, and Ž above. |
| Conflicting | 2 | All drawings matched, with competing readings. Repeated placeholder shapes are one cause. |
| Partial | 53 | Only some builds had an exact match. Review each build separately. |
| No exact match | 165 | Ink was available. Compare components, alternate vertical forms, or original typesetting. |
| No direct comparison | 85 | No comparable single-key ink in this scan. Inspect sequences, variant inheritance, charts, and PDF subsets. |

The candidate column lists machine comparisons, including misleading ones. Use it to find control drawings, never as an import table. The next local checks are to replay the build-specific readings on the original documents, compare compound outlines in Limon and ABC, and test the six contextual AU ligatures in the [Arun map](../data/bauhahn/MAPS.md). A named document paired with its printout is particularly valuable for [SraiKhmer](HELD-REVIEW.md).

## Separate evidence

The [Watch Tower study](WATCHTOWER.md) covers 238 observed positions. The 72 hypothetical positions in its original ranges are outside the 309. The [AksarJhar review](PDF-SAMPLES.md) accounts for the remaining marks in the 20-document replay, including editorial inferences. [Later samples](../data/pdf/review/Washington.md) raise the drawing count to 167. The [Siksacakr faces](SIKSACAKR.md) set Thai and the [six FEMC&T faces](SIX-FONTS.md) have labeled printed samples but no verified input keys. The [wanted list](WANTED.md) tracks missing originals separately from layout coverage.
