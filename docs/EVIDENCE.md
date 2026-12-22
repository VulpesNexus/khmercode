# Reading uncertain positions (22 December 2026)

For Vat Kdol, CKS Chhor, and the other four catalog leads, see the [six-font review](SIX-FONTS.md). It separates observed PDF codes from readings of printed specimens.

## ABC text cuts

The [rulings](../data/rulings.tsv) add ten input readings across three layouts. In the ABC-TEXT-02 and ABC-TEXT-02A cuts, the plain upper arch matches ិ, a right stem distinguishes ី, and the bottom of the subscript ្ប has a double foot. The comparison glyphs are on 0069, 0049, and 002C respectively. Compare the smoother foot of ្យ on 00FC. The short and high versions differ in position. The converter writes each sign with its usual key.

| Layout | ិ | ី | ្ប |
| --- | --- | --- | --- |
| abc | 00CC | 00D5 | 00D2 |
| abc-zwsp | 00CC, 00EE | 00D5 | 00D2 |
| abc-zwsp-1996 | 00CC, 00EE | already read | 00D2 |

Empty square placeholders give no evidence. The two HEAD-08 variants keep their own open positions. The CKS table retains consonants on 00CC and 00EE. The three ABC tables share designs, so a repeated drawing across editions supplies less evidence than independent examples in running text.

## OCR controls

Two local recognizers read synthetic lines from the held font files. The models were [KhmerOCR](https://github.com/seanghay/KhmerOCR/tree/68c2c72efee0f3ad4c6d650b550abd19bb10d73c) and [Chakkhu](https://huggingface.co/muyleanging/Chakkhu-OCR-Khmer-ONNX/tree/8d7373487dfb56e4f13ba26cea31e1f858bd6ddd). Only the recognizers were needed. Each candidate went between three pairs of known letters. Each pair had to survive recognition for its interior to count. Macintosh layouts used their byte positions without adding characters from a second spelling.

The run covered 9,624 rendered lines on 56 layouts. Each line went through both models. A reading needed at least five of the six votes for a face, including at least two from each model. Among 1,715 face and key controls on previously agreed positions, 646 passed that threshold. Of those, 604 matched the table and 42 differed. This is a check against existing decisions. The models sometimes confuse vowel heights, subscripts, and Latin digits.

Of 253 open layout positions that could be rendered, 19 supported the prior hypothesis. Ten also passed the drawing and placement checks above. Of 342 single-source positions, 30 received supporting OCR readings. Their original source grade stands. Multiple faces can disagree even when every tested sample reads alike. On Limon B, for example, four samples support ិ on 00CA while UT Normal D shows a Western 2. That key stays open.

Replaying the affected material against the earlier snapshot preserved the assigned reading scores and detection choices across 2,621 texts. The 2,561 prefix tests were unchanged. One secondary score changed. The ten keys had no occurrences on their assigned tables in this sample. Direct tests cover conversion and preferred output. Running text using these alternates remains desirable.

## AksarJhar

Washington State's [translation specification](https://apps.des.wa.gov/contracting/04218%20MC%20Avantpage.pdf#page=29) led to seven forms, including the [coverage request](https://www.hca.wa.gov/assets/13-952CA.pdf), [agreement](https://www.hca.wa.gov/assets/13_879ca.pdf), and [application](https://www.hca.wa.gov/assets/19-065CA.pdf). The thirteen distinct TrueType subset programs share drawing IDs. Where two subsets contain the same inked ID, their decomposed outline commands agree. Together they show 137 drawings and a space. The [provisional table](../data/pdf/aksarjhar.tsv) retains unused IDs from the character maps, the number of placements, and the reasons for each reading.

Use the PDF font program to establish the glyph ID. A character in the embedded cmap need not be the byte shown in the PDF. In particular, never replace U+FFFD globally. Glyph 177 can mean ្គ in these programs. ID 0 accounts for 14 missing glyphs in 139,725 placements. IDs 38 and 124 can represent either shortened ញ or ពា. ID 98 has one occurrence in a quotation context. Spelling and surrounding text matter.

Using these provisional signs and reordering the individual text runs put 97.84% of the counted Khmer letters in dictionary words. The comparable Khek Mac trial on the first cmap keys gave 84.62%. With a minimum of three characters per word the figures were 92.95% and 70.49%. The denominators differ because some keys produce several signs or no Khmer. The forms informed the readings, and several forms repeat material. These scores measure coherence on the source material. They do not estimate accuracy on unseen text.

The table belongs to the PDF evidence alongside the [Watch Tower study](WATCHTOWER.md). A complete original font, the vendor's keyboard, and an independent document could establish the missing positions and which text keys an ordinary document uses. Neither PDF study adds an automatic layout to the web converter.

## Khomsiamois and the parallel Thai text

In one Center for Khmer Studies volume, the surrounding prose is Khmer. The examples are Thai written in Khom script. The book often gives three forms together, a Khmer rendering of a title, a Khom spelling, and the spelling in ordinary Thai script. Their order varies. On PDF page 42, the example after កងខ្លាព្រៃ has กองเสือป่า in both scripts. The first uses alternating runs of Mo.Kha.Sa.Chrieng and Khomsiamois. The second uses ThaichhorSiksacakr.

| PDF page | Examples identified by the accompanying Thai |
| --- | --- |
| 41–42 | หัวใจชายหนุ่ม (split at the page turn) |
| 42 | สี่แผ่นดิน, หม่อมราชวงศ์ คึกฤทธิ์ ปราโมช, and กองเสือป่า |
| 46 | กรมเสือป่าม้าหลวง, บทละครพูด เรื่อง ร.ต.ล. นนทรี และมหาตมะ, หัวใจนักรบ, and แม่พลอย |
| 48 | ผ้าซิ่น, ผ้านุ่ง, and นางสาว อุไร พรรณโสภณ |
| 49 | โรงเรียนฝึกหัดเจ้าชู้ |
| 51 | หัวนอก |

The [Siksacakr comparison](SIKSACAKR.md) extends these readings to three more volumes.

The 20 Khomsiamois runs contain 49 extracted positions. Six are spaces. The other 43 use 19 distinct keys in the embedded FMENCN+Khomsiamois subset. Below are the observed roles of those keys, checked against the outlines and the parallel text. The PDF uses several signs together for one syllable. A Thai reading of the whole syllable is more reliable than assigning each sign a Khmer code point.

| Extracted keys | Occurrences | Evidence |
| --- | ---: | --- |
| `²`, `!` | 3, 2 | The first occurs in หัว. The second starts ใจ in both titles. |
| `I`, `W` | 1, 1 | Upper vowels in สี่ and เรื่อง. |
| `“`, `´`, `=` | 3, 2, 5 | Raised marks in สี่, หม่อม, and ผ้า, among others. The last supplies mai tho. |
| `©` | 7 | A reduced form in the position of อ in กอง, เสือ, and นอก. |
| `Â`, `‰` | 2, 3 | Both spellings of ป่า share these forms. The latter also occurs in ซิ่น. |
| `e`, `o`, `a` | 3, 2, 3 | Leading vowels in เรื่อง, และ (two signs), โสภณ, and โรง, and the long vowel in ป่า and ม้า. |
| `m`, `h`, `ø`, `Ü`, `r`, `–` | 1 each | Components of ม้าหลวง and เรื่อง, and the initial of ฝึก. |

On PDF pages 102–105 eight isolated mai tho signs come from ThaichhorSiksacakr between runs of EkasarYong. The two Siksacakr faces also supply 52 ordinary Thai runs. Their observed keys are read separately, moving lower vowels before tone marks where the font took them in visual order.

The [PDF reader](../js/pdf.js) checks the 1,409,459-byte edition by SHA-256 (`a53632a37e3f192a0ef6cbfa901d5739ebe4778d63c8e1a1f256bef7b990bf6b`). Mixed passages must also match the line, font sequence, and extracted text. It retains the original runs for comparison and shows the Khom readings in square brackets. The parallel Thai remains in place. These readings preserve the words only. The [Khom Thai section of the Khmer encoding study](https://www.unicode.org/L2/L2022/22290-khmer-encoding.pdf#page=58) discusses the problems of representing the tone marks and vowels. The evidence does not establish a complete keyboard or justify automatic detection of another layout.
