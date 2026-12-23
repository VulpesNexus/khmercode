# The open keys, font by font

23 December 2026

The outline comparison of this date left 309 open positions. For 59 of them, a key without a reading repeated the drawing of a key with one. Each was looked at beside settled keys of the same font, and so was every other open key that a held font draws (1,659 drawings on 224 keys). Of the 59, 18 gave a sign to the whole layout, five closed as ornaments or Latin signs, and 35 are now read font by font, because the fonts of the layout draw different signs. One is unread (” in Sophat).

## Result

| | Before | After |
| --- | ---: | ---: |
| Readings in the tables | 10,693 | 10,782 |
| Open positions | 309 | 171 |
| Of which read font by font | 0 | 87 |
| Of which no held font draws | not counted | 72 |
| Of which drawn and still unread | not counted | 12 |
| Layouts with no open position | 19 | 33 |

Some keys closed without a reading, because their drawing is a Latin sign in its usual place, an ornament, or half of a sign that the key before it completes. The [rulings](../data/rulings.tsv) say which.

[data/font-keys.tsv](../data/font-keys.tsv) holds 676 readings that belong to one font name and 11 that belong to a single build. The converter uses the first kind when it knows the font of a text, as it does in documents. Pasted text has no font name and keeps the table of the layout. The other 11 are kept as a record, because builds of the same name disagree.

## How a reading was accepted

1. The key was drawn large beside the nearest settled keys of the same font, on one baseline.
2. The reading was compared with the khmerfonts.info table of that same font. Over the open keys the two agree 391 times and differ 36 times. Each difference was looked at again. Most come from one table serving several fonts.
3. If every font that draws the key agrees, the sign went into the table of the layout, as a ruling. If not, each font has its own row.

The same comparison was run on keys that already had a reading. Where a font's drawing and its own catalog table agree against the layout, the font has a row of its own (169 readings, 127 builds).

An exact outline is not proof. On Î, five UT and Mrt cuts repeat a drawing the tables read as ូ. It is a logo that reads KHEK BROS.

## Corrections to earlier readings

- **`limon-b`.** Eight Limon cuts (LimonFant, LimonRound, and LimonSample) moved to `limon-b-sample`. They have Latin digits where the UT and Mrt fonts have Khmer signs. The keys ( and * of `limon-b` had been read 9 and 8 from those eight. They are បៅ and ប៉ៅ, and the other way round in UT Normal A and UT Normal D.
- **`truth`.** Wat Phnom T1, T2, and T4 moved here from `limon`. All five Wat Phnom fonts draw ! and % as such, and Wat Phnom T2 types ! as an exclamation mark. The table keeps 1 and 5 for the Truth faces.
- **`apsara`.** Udaya_Kh moved here from `limon`.
- **`new-baktouk`.** The letters on f and z are ថ and ឋ. They had been read the other way round.
- **ABC.** ÿ is the subscript ្ញ in the ABC-TEXT-02 cuts. Two tables gave ញ.
- **Kom Pong Toum.** Œ and Ž show ៦ in parentheses. Ten keys carry the digits ១ to ៩ this way, without ៣. The other fonts of the layout have a telephone and a clock there.
- **Mondulkiri K.** x is ឳ. The font has one drawing for ឪ and ឳ, but ឱ and ឨ stand on r and y, the two other keys of the trio in the [KSCII map](../data/bauhahn/MAPS.md), and ឳ has no other key.

## Settled by running text

Texts in Limon S1, S2, and S5 type à where the word needs ្ក (សង្កាត់, ផ្កា, បង្កើត). No held Limon font of those names draws the key, so it is read and never written. ThoeunA1 draws ៌ there and has its own reading. Its text pasted without a font name now shows ្ក for ៌, where the key used to stay unread.

Texts in Limon S1 also type È where the word needs ឯ (ឯករាជ្យ, ឯកសារ). The charts of five other Limon fonts show ÷ on that key, so the reading belongs to Limon S1 alone.

Replaying the 2,621 saved texts changes ten. In the changed words of the six Limon texts, the share of letters in known words rises from 86.8 to 96.5 %. The other four change only a key chart, a poem's list of keys, and one exclamation mark.

## Detection

A layout could come first by skipping keys, since the letters around a skipped key can still form words. Unread keys now count against a layout there too. Measured on the saved texts, the text's own layout comes first more often than before:

| First characters of the text | Right family, before and after | Own layout, before and after |
| --- | ---: | ---: |
| 60 | 2,366 → 2,383 | 2,185 → 2,215 |
| 300 | 2,519 → 2,520 | 2,184 → 2,335 |
| 1,500 | 2,547 → 2,550 | 2,381 → 2,389 |

The weight was chosen on these same texts. Weights from half to twice as large do about as well.

## The Angkorian fonts and a dated plate

A sheet of 25 questions showed the open drawings, period by period, beside signs of the same font (23 December 2026). It also asked again about six earlier readings by eye that left ិ, ី, ្ច, ១, and ឱ without a key.

Georges Maspero’s [*Grammaire de la langue khmère*](https://archive.org/details/grammairedelala00maspgoog) (1915) has a plate of the alphabet from dated inscriptions, facing page 48. In the scan it lies folded, so only ka, kha, and ba to ha can be seen. It shows va with its subscript: a ring under the hair in 970, 1002, and 1066, and a square one at the end of the twelfth century.

- **v** is វ in all five fonts, by eye and by the plate.
- **©** is ្ច and not ្វ. The subscript of va is a closed ring, which stands on V and Ø. Key © draws an open crescent, the body of ច without its hair, and in Angkor5 today’s ្ច.
- **c** is ច in Angkor5 by eye. The four older fonts lead up to that form.
- **i, í, and I** draw one ring in three places: ិ. The small mark on M is ំ.
- **1** is ១ in Angkor5 by eye. The four older fonts draw an upright stroke there, read as ១ by its key.
- **0** is not settled in the four older fonts. They draw a spiral, much like the ១ of Angkor5. [Diller](http://sealang.net/sala/archives/pdf8/diller1996new.pdf) (1996) shows the old zero as a dot or a ring. The spiral could be a one, or the sign that Old Khmer had for ten. It stays ០, as its key and the catalog have it.
- **»** is ឧ in the four older fonts and ឱ in Angkor5.

A chart of vowels and numerals from dated inscriptions would settle most of the seven keys that remain.

## What is still open

The [register](open-positions.tsv) lists each position with its state, the readings of each font, and a note.

- **Drawn and unread (12).** Seven are Angkorian signs whose form changes from one period to the next. The others are a small ring inside the letter (three Stand cuts and LimonFantStand), a low wave in LimonSampleBig, a tail in Sophat (perhaps ្ច or ្ទ), and a short stem in VriKHmer.
- **Not drawn (72).** Mostly variants that inherit a key from their parent. Only another build or a text can settle them.
- **Unread in one font.** UT Normal A on Ë, which looks like ្ញ or a reversed ្ង. The other fonts of the layout are read.

The [Arun map](../data/bauhahn/MAPS.md) was checked for its six contextual keys. Each is a consonant with the right half of ៅ, complete only after a typed េ. The nearest held layout, `kampot`, has other signs on all six, so the map settles none of its keys. The ligatures of Limon and ABC need no separate comparison now, since every open key those fonts draw has a reading, except for the ones above.
