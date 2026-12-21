/*
 * Latin text inside legacy text: a passage typed in an ordinary font among the legacy text (an English heading, a
 * name, an address) is converted with the rest and becomes Khmer that means nothing. A passage is left in Latin letters
 * only when it reads as ordinary Latin writing (words of letters only, capitals where writing puts them, no sign inside
 * a word) and its conversion is clearly not Khmer (few of its letters fall in words of the word list). Pasted text
 * carries no font names, so this is a guess, made only where both tests agree; a document's fonts say it surely.
 *
 * LEVEL is the unit judged: "paragraph" (a whole line), "run" (a run of three words or more inside a line as well), or
 * "none". A line is left in Latin under 40 % of known letters once converted, a run under 25 %: on the 2,621 texts of
 * the lists, every candidate above those shares but four was Khmer (Pali terms, syllables, names). The level adopted,
 * and the numbers, are in docs/FINDINGS.md (Latin among legacy text).
 */
(function (root) {
  "use strict";
  const LEVEL = "run", WORDS = 3, KHMER = 0.4, KHMER_RUN = 0.25, SHARE = 0.9;
  const EDGE = /^[(\["'“‘«]+|[)\]"'”’».,;:!?]+$/g;
  // A word of ordinary Latin writing: letters only, in lower case, capitalized, or in capitals; or a number.
  const wordKind = w => {
    const core = w.replace(EDGE, "");
    if (!core) return "none";
    if (/^\d[\d.,:/-]*$/.test(core)) return "number";
    // One letter alone is a word only as "a" or "I": legacy text spaced out letter by letter is not.
    if (core.length === 1 && !/^[aAI]$/.test(core)) return "other";
    return /^(?:[a-z]+|[A-Z][a-z]+|[A-Z]+)$/.test(core) ? "latin" : "other";
  };
  // Words of ordinary length, and no word three times in a row (legacy syllables repeated, such as "Eb Eb Eb").
  function latinLike(text, least = WORDS) {
    const words = text.split(/\s+/).filter(Boolean), kinds = words.map(wordKind).filter(k => k !== "none");
    const latin = words.filter(w => wordKind(w) === "latin").map(w => w.replace(EDGE, ""));
    const counted = kinds.filter(k => k !== "number").length;
    if (latin.length < least || latin.length / Math.max(1, counted) < SHARE) return false;
    if (latin.reduce((n, w) => n + w.length, 0) / latin.length < 3.5) return false;
    return !latin.some((w, i) => i >= 2 && w === latin[i - 1] && w === latin[i - 2]);
  }
  const notKhmer = (K, text, layout, most = KHMER) => K.knownShare(K.toUnicode(text, layout)) < most;
  // The passages of a text to leave in Latin letters, as [start, end] offsets, in order.
  function passages(K, text, layout, level = LEVEL, most = KHMER, mostRun = KHMER_RUN) {
    const out = [];
    if (level === "none" || !K.layouts.has(layout)) return out;
    const LINE = /[^\n]+/g;
    let m;
    while ((m = LINE.exec(text))) {
      const line = m[0], at = m.index;
      if (latinLike(line) && notKhmer(K, line, layout, most)) { out.push([at, at + line.length]); continue; }
      if (level !== "run") continue;
      // Runs of Latin words inside the line.
      const words = [...line.matchAll(/\S+/g)];
      for (let i = 0; i < words.length;) {
        if (wordKind(words[i][0]) !== "latin") { i++; continue; }
        let j = i;
        while (j < words.length && ["latin", "number"].includes(wordKind(words[j][0]))) j++;
        if (j - i >= WORDS && latinLike(line.slice(words[i].index, words[j - 1].index + words[j - 1][0].length))) {
          const s = words[i].index, e = words[j - 1].index + words[j - 1][0].length, run = line.slice(s, e);
          if (notKhmer(K, run, layout, mostRun)) out.push([at + s, at + e]);
        }
        i = j;
      }
    }
    return out;
  }
  const api = { passages, latinLike, wordKind, LEVEL };
  root.KhmercodeLatin = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
