# U4 and KKF in two keyboard PDFs

*U4-KKF-observed.tsv* records all 175 codes and 445 placements in eight embedded resources. It separates PDF codes, rendered glyph IDs, text extraction, source character assignments, and possible readings. *U4-KKF-keys.tsv* compares the 542 and 237 direct character assignments in two Microsoft VOLT project tables with three catalog files. It includes the extra assignment U+00D0 from catalog 148. Both tables report identifiers and measurements only.

## Two project tables

- **A** occurs in the NiDA keyboard guide’s U4SvaytonNew resource and both U4SvaytonNew and both KKFPsadaek resources of *KeyboardDH.pdf*. Their TSIV tables are identical (SHA-256 prefix `a665d5609175bc8a`). There are 723 glyph definitions, 542 direct character assignments, 114 Khmer block assignments, and 27 lookups. All 723 horizontal metrics match catalog 148. All 542 assigned characters go to the same glyph IDs in DH Rongdomrey (catalog 1341). Of those, 539 occur in U4 Svayton New (catalog 148), all with matching IDs. The remaining three are U+0110, U+0128, and U+0129. Its U+00D0 goes to the same glyph ID as U+0110 in A.
- **B** occurs in both KKFSvayton resources in *KeyboardDH.pdf* (TSIV prefix `a20c9278e5151527`). There are 421 glyph definitions, 237 direct character assignments, 103 Khmer block assignments, and 28 lookups. None of the 103 common Khmer assignments has the same glyph ID as A. U+1780 selects 52 in B and 562 in A. KKFBassac contributes one space and no TSIV evidence.

The tables describe the design projects. The PDFs contain only partial outlines. Against catalog 148, paths and advances agree at the same glyph IDs for 26 of 26 drawings from the additional PDF and all 109 U4 and 23 KKFPsadaek drawings from the second PDF, counting each resource separately. This establishes close agreement on observed drawings and leaves the rest of KKFPsadaek unverified. The two KKFSvayton subsets have no identical path among the 15 held comparison files.

## Interpreting the codes

The PDF operators and rendering traces agree on code counts and glyph order. The four simple-font Windows format 4 character maps each declare six bytes more than are available. The segment arrays fit within the stored bytes, and a bounded read yields the traced glyph IDs at every used slot. The Identity-H resources use the PDF code as the glyph ID. The trace column reports only the first extracted character. The separate ToUnicode column preserves whole sequences where present.

The keyboard sheet explains how to type, including the use of J for subscripts. Its example alternates the two KKFSvayton resources. The sequence reads សញ្ញាសម្រាប់ដាក់ជើង. Glyph 339 lacks a ToUnicode entry and produces U+FFFD. The project rules identify a shortened ញ joined to a right-hand vowel component. It is followed by glyph 165, subscript ញ. In the same example, glyphs 218 and 232 extract as U+0141 and U+221A, but their drawings represent ដា and មា. Treat the components in the table as contextual evidence. The same right-hand component can participate in a split vowel.

The NiDA guide has SHA-256 prefix `39a96ed376ede3ab` and *KeyboardDH.pdf* has prefix `e51567b78f2ce36d`. Neither sheet identifies U4 Preynokor or establishes a rename to DH Preynokor. Kh-Preynokor (catalog 157) differs from both project tables at every shared Khmer glyph ID. No new legacy keyboard assignment follows from these observations.
