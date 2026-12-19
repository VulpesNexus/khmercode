# Findings

State of 2026-12-19.

## The fonts

2,258 distinct TrueType fonts were read, from the packs listed in *data/sources.tsv*. 179 are Unicode Khmer fonts, used as the labeled reference. Of the 1,905 others, 831 are not plainly Latin, and 293 of those look Khmer. 276 were placed in a layout; *data/fonts.tsv* lists them. The installers found in the packs held no Khmer font that opening them as archives could reach.

## The layouts

| Id | Layout | Fonts | With a Unicode twin | Codes |
|---|---|---|---|---|
| `abc` | ABC | 89 | 30 | 152 codes: 137 agreed with the older table, 3 from the fonts alone, 0 against the older table, 14 from the older table, 39 left out as weak |
| `limon` | Limon | 53 | 38 | 169 codes: 134 agreed with the older table, 10 from the fonts alone, 0 against the older table, 27 from the older table, 23 left out as weak |
| `ftc` | FTC | 46 | 15 | 145 codes: 0 agreed with the older table, 145 from the fonts alone, 0 against the older table, 0 from the older table, 13 left out as weak |
| `new` | Baidok and the New fonts | 25 | 5 | 158 codes: 125 agreed with the older table, 7 from the fonts alone, 4 against the older table, 24 from the older table, 11 left out as weak |
| `khek` | Khek | 13 | 8 | 171 codes: 156 agreed with the older table, 2 from the fonts alone, 3 against the older table, 21 from the older table, 7 left out as weak |
| `limon-b` | Limon, second form | 12 | 2 | 171 codes: 135 agreed with the older table, 12 from the fonts alone, 0 against the older table, 26 from the older table, 7 left out as weak |
| `thom-toch` | Thom and Toch | 11 | 1 | 111 codes: 0 agreed with the older table, 111 from the fonts alone, 0 against the older table, 0 from the older table, 55 left out as weak |
| `upp` | UPP | 6 | 2 | 121 codes: 0 agreed with the older table, 121 from the fonts alone, 0 against the older table, 0 from the older table, 22 left out as weak |
| `prum` | Prum (draft) | 6 | 0 | 59 codes: 0 agreed with the older table, 59 from the fonts alone, 0 against the older table, 0 from the older table, 37 left out as weak |
| `fk` | FK | 4 | 4 | 188 codes: 108 agreed with the older table, 2 from the fonts alone, 1 against the older table, 79 from the older table, 0 left out as weak |
| `cic` | CiC Khmer | 4 | 1 | 93 codes: 0 agreed with the older table, 93 from the fonts alone, 0 against the older table, 0 from the older table, 42 left out as weak |
| `angkor` | Angkor, Jay Varaman, Preah Vihear (draft) | 3 | 0 | 70 codes: 0 agreed with the older table, 70 from the fonts alone, 0 against the older table, 0 from the older table, 19 left out as weak |
| `aksor` | Aksor Khmer (draft) | 2 | 1 | 50 codes: 0 agreed with the older table, 50 from the fonts alone, 0 against the older table, 0 from the older table, 120 left out as weak |
| `vri` | VriKHmer (draft) | 2 | 0 | 62 codes: 0 agreed with the older table, 62 from the fonts alone, 0 against the older table, 0 from the older table, 88 left out as weak |
| `truth` | Truth | | | older table, as it is |
| `abc-zwsp` | ABC with invisible spaces | | | older table, as it is |
| `abc2` | ABC-TEXT-06 and 11 | | | older table, as it is |
| `abc3` | ABC-TEXT-24 | | | older table, as it is |
| `baidok` | Baidok | | | older table, as it is |
| `kaohkong` | Kaoh Kong | | | older table, as it is |
| `rasmei` | Rasmei | | | older table, as it is |

- **ABC, Limon, Khek, and FK** came out of the fonts as the older tables have them: on the codes both give, agreement is 95 %, 93 %, 93 %, and 94 %, and what differs is nearly all Latin punctuation that drawings cannot settle.
- **FTC** is followed by 46 fonts (Batambang, Bakheing, Chrung, Mools, Siemreap, and the FTC fonts) and has no older table: the nearest one agrees on 42 % of its codes.
- **UPP** and **CiC Khmer** are two more layouts without an older table.
- **The New fonts** of Om Mony (Ekreach New, Kbach New, Taprom New, and others) follow Baidok on 91 % of the codes and differ on a few, among them ៛ on *$*.
- **Limon** has a second form, followed by Limon R5 and the Mrt fonts, that differs on a dozen codes.
- KhmerSmart, Sekmeas, and Apsara follow Limon.

## On real text

Eight texts typed with legacy fonts were found in archived pages and public documents of 2003 to 2008, with the font named by the page or embedded in the file: a newspaper front page, lines of the National Assembly, a ministry order, two laws, a license, and a speech, in Limon S1, R1, and S7, ABC-TEXT-SIX, and ABC-TEXT-05A. Converted, all eight read as correct, fluent Khmer, and the dictionaries of Khmeroman know 95 % to 100 % of the letters of each. The layout found was the right family every time; within ABC, the form with invisible spaces is told from the others by its full stops, and the other forms are not told apart.

They brought out three habits of typing, now rules: ឡ typed as ទ with a subscript ប, ុ typed after the vowel as well as before it, and the micro sign arriving from a PDF as a Greek letter. A check against the test cases of other converters and 27 texts in the Truth font, on 2026-12-19, added more: a shifter typed as ុ with the vowel written left of the letter (ស៊ើប), before ាំ and ័ (ញ៉ាំ, នំប៉័ង), and chosen by the subscript where the subscript takes one; ញ typed as ព with the ា after the subscript; and an invisible space inside a cluster. The subscripts ដ and ត, which the fonts draw alike, are now told apart by *data/spelling.js*: the usual one under each consonant, and 355 words that differ, from the Chuon Nath dictionary and Google's lexicon; it gives 3,326 of their 3,328 words as they spell them.

No text was found for any other layout. Khmer Kep and Khmer Mool, of the Rasmei kind, turned up in PDFs whose text comes out as Cyrillic and extended Latin letters, not as the characters of code page 1252: such text is not what the tables here read.

## How sure

- A code marked *agreed* has two independent witnesses: the drawings, and a table written by hand twenty years ago.
- A code *from the fonts alone* rests on most fonts of the layout drawing the same sign. For FTC, UPP, and CiC Khmer that is all there is.
- Nineteen codes where the fonts and the older tables disagreed were read by eye on proof sheets. The older table was right on the Latin ones; the fonts were right on ៛, ំ, and ឹ in the New fonts. Subscript ជ and ផ in Khek, and ឪ and ឳ in FK, could not be told apart at that size and stand as the fonts' twins give them, marked.
- Thirty codes of FTC, taken as every other one of half its table, were read by eye: 28 are right, one is wrong, and one is in doubt. The wrong one is the joined form of ប with a vowel, labeled បៅ where the drawing is បា; the doubtful one is ឫ against ឬ, which the two fonts shown draw alike. So a layout that rests on the fonts alone is right on most codes, and weakest where two signs differ by one stroke.
- The drafts (Prum, Angkor, Aksor Khmer, VriKHmer) rest on two to six fonts, most without a twin.

## Open

- The joined forms of ប (with ា, with the right part of ៅ) are labeled from their look, and what a layout means by one is not settled: the whole ligature, or the form of ប that takes the vowel typed next.
- Signs one stroke apart (ឫ and ឬ, ឪ and ឳ, subscript ជ and ផ) want a reading at a larger size, or text typed with the font.

- Real text typed with Khek, FK, Baidok, FTC, and the rest, to test on: only Limon and ABC have had any.
- Kaoh Kong and Rasmei rest on the older tables alone; one Kaoh Kong font was read, and agrees with its table on 82 % of 78 codes by loose labels.
- The three fonts left out (Compacta, CKS Chrieng, one Sekmeas) and the four that fit nowhere.
- 505 legacy fonts are cataloged at khmerfonts.info; most of the families not found here are known by name only.
- One installer, *Font Khmer 2012 Setup.exe*, would not open as an archive and was not run.
