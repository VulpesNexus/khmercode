# d26 Khmer shaping check

HarfBuzz 15.0.0 shaped 2,986 reconstructed runs with the matched Noto Sans Khmer 2.004 faces at the original weight, in Khmer script, language km, left to right. The input glyph histogram agreed with every non-space Identity-H placement counted from the PDF operators. This comparison omits spaces on both sides. It cannot verify word boundaries, the four genuine spaces, or the placement of positioning gaps.

| Weight | Runs with identical glyph sequences | Runs compared | Original non-space glyphs |
| --- | ---: | ---: | ---: |
| Regular | 2,140 | 2,156 | 85,224 |
| Bold | 444 | 444 | 10,099 |
| SemiBold | 255 | 255 | 8,732 |
| Light | 131 | 131 | 4,434 |
| Total | 2,970 | 2,986 | 108,489 |

Sequence alignment matched 108,484 original placements, with five variant substitutions and 15 extra dotted circles in the reshaped output. All 16 exceptional runs agree if those circles and four positional distinctions are disregarded. This second comparison localizes the issue. Only the first, strict comparison tests identical output.

## Where to look

- On PDF pages 38 and 46 the same cluster រ៉ាំ reshapes to GIDs 292, 115, and 137. The PDF uses 138 for the last sign. Both 137 and 138 represent U+17C6. The latter shifts its bounds 131 units to the right. Changing the shifter to U+17CA gives 292, 145, and 138, losing the match for the lower mark. Keep the present reading.
- Pages 77 and 78 have 13 runs where a mark lacks its base. HarfBuzz inserted 15 dotted circles. Two initial marks also reverted to their default forms (106 to 105 and 118 to 117). Retain these visible marks. Merging neighboring runs across form fields or inventing bases could change the text. Preserve a review warning.
- Page 77 has the remaining mismatch. The sequence 131, 221, 244, 139 has a low subscript រ. The reading ង្រោះ selects 220 instead of 221. All other 56 occurrences of 221 accompany another subscript. In 46 of them, the sequence is 131, 221, 244, 185, 139, which reshapes exactly from ង្គ្រោះ. The short sequence lacks 185 (subscript គ). Treat the longer reading as an editorial possibility. The glyph stream alone does not support silently inserting it.

Different Unicode strings can produce identical glyphs.
