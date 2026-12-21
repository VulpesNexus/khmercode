/*
 * Latin text inside legacy text: a passage typed in an ordinary font among the legacy text (an English heading, a
 * name, an address) is converted with the rest and becomes Khmer that means nothing. A passage is left in Latin letters
 * only when it reads as ordinary Latin writing (words of letters only, capitals where writing puts them, no sign inside
 * a word) and its conversion is clearly not Khmer (few of its letters fall in words of the word list). Pasted text
 * carries no font names, so this is a guess, made only where both tests agree; a document's fonts say it surely.
 *
 * LEVEL is the unit judged: "paragraph" (a whole line), "run" (a run of three words or more inside a line as well), or
 * "none"; notKhmer() says which passages are kept. The level adopted, and the numbers, are in docs/FINDINGS.md (Latin
 * among legacy text).
 */
(function (root) {
  "use strict";
  const LEVEL = "run", WORDS = 3, KHMER = 0.5, NAMES = 0.4, SHARE = 0.9, LEAST = 4;
  const EDGE = /^[(\["'“‘«]+|[)\]"'”’».,;:!?]+$/g;
  // A word of ordinary Latin writing: letters only, in lower case, capitalized, or in capitals; or a number.
  const wordKind = w => {
    const core = w.replace(EDGE, "");
    if (!core) return "none";
    if (/^\d[\d.,:/-]*$/.test(core)) return "number";
    // One letter alone is a word only as "a" or "I": legacy text spaced out letter by letter is not.
    if (core.length === 1 && !/^[aAI]$/.test(core)) return "other";
    // Accented letters count, for French and the like; the word list's test below keeps legacy text, whose signs often
    // stand on accented letters, from being taken for such writing.
    return /^(?:[a-zß-öø-ÿ]+|[A-ZÀ-ÖØ-Þ][a-zß-öø-ÿ]+|[A-ZÀ-ÖØ-Þ]+)(?:['’][a-zß-öø-ÿ]+)?$/.test(core) ? "latin" : "other";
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
  // Two kinds of Latin passage are told from legacy text, by what each needs to be. Writing with function words (the,
  // of, de, la...) is kept when, once converted, under half its letters fall in words of four code units or more of the
  // word list: converted Latin falls into the list's short words by chance (English scored 0.45 to 0.69 with every word
  // counted), Khmer prose fills its long ones. Names and titles, every word capitalized and no function word, are kept
  // only when even the short words of the list read under 40 % of the converted letters, since legacy text often types
  // capitals (Gac Ebg Eck). Lower-case writing with no function word (romanized Khmer, Pali terms typed in a legacy
  // font) is converted: on the lists, such passages were Khmer nearly always.
  // Function words of three letters or more: shorter ones (a, an, la, et) are also syllables of legacy text.
  const FUNCTION = new Set(("the and for with from this that are was were have has had will which their your who not also into about "
    + "des les pour par avec sur dans aux une est sont cette qui que pas elle nous vous ils leur").split(" ").filter(Boolean));
  function notKhmer(K, text, layout) {
    const words = text.split(/\s+/).map(w => w.replace(EDGE, "")).filter(w => wordKind(w) === "latin");
    const conv = K.toUnicode(text, layout);
    if (words.some(w => FUNCTION.has(w.toLowerCase()))) return K.knownShare(conv, LEAST) < KHMER;
    // Names: capitalized words of three letters or more, or initials in capitals (Dennis JD Sandole).
    if (words.length && words.every(w => /^[A-ZÀ-ÖØ-Þ]([a-zß-öø-ÿ]{2,}|[A-ZÀ-ÖØ-Þ]*)$/.test(w))) return K.knownShare(conv, 2) < NAMES;
    return false;
  }

  // The passages of a text to leave in Latin letters, as [start, end] offsets, in order.
  function passages(K, text, layout, level = LEVEL) {
    const out = [];
    if (level === "none" || !K.layouts.has(layout)) return out;
    const LINE = /[^\n]+/g;
    let m;
    while ((m = LINE.exec(text))) {
      const line = m[0], at = m.index;
      if (latinLike(line) && notKhmer(K, line, layout)) { out.push([at, at + line.length]); continue; }
      if (level !== "run") continue;
      // Runs of Latin words inside the line.
      const words = [...line.matchAll(/\S+/g)];
      for (let i = 0; i < words.length;) {
        if (wordKind(words[i][0]) !== "latin") { i++; continue; }
        let j = i;
        while (j < words.length && ["latin", "number"].includes(wordKind(words[j][0]))) j++;
        if (j - i >= WORDS && latinLike(line.slice(words[i].index, words[j - 1].index + words[j - 1][0].length))) {
          const s = words[i].index, e = words[j - 1].index + words[j - 1][0].length, run = line.slice(s, e);
          if (notKhmer(K, run, layout)) out.push([at + s, at + e]);
        }
        i = j;
      }
    }
    return out;
  }
  // The verdict of a text with the passages it would leave in Latin letters set aside: a Latin line near the start of a
  // text weighs in the detection as if it were legacy text, and can tip it to another layout. The passages are found
  // with the layout first named, the text without them is judged again, and once more if that names another layout.
  function verdict(K, text, judge, options) {
    let v = K.verdict(text, judge, options), aside = 0;
    for (let round = 0; round < 2 && v.layout; round++) {
      const cut = passages(K, text, v.layout);
      if (!cut.length) break;
      // What is left, each stretch with its place in the text, so that where the legacy text starts is said of the text.
      const kept = [];
      let at = 0;
      for (const [s, e] of cut) { if (text.slice(at, s).trim()) kept.push([at, text.slice(at, s).replace(/^\s+|\s+$/g, "")]); at = e; }
      if (text.slice(at).trim()) kept.push([at, text.slice(at).replace(/^\s+|\s+$/g, "")]);
      if (!kept.length) break;
      const rest = kept.map(k => k[1]).join("\n");
      const w = K.verdict(rest, judge, options);
      // From a place in what is left to its place in the text.
      let off = w.from || 0, k = 0;
      while (k < kept.length - 1 && off > kept[k][1].length) { off -= kept[k][1].length + 1; k++; }
      w.from = kept[k][0] + (text.slice(kept[k][0]).length - text.slice(kept[k][0]).trimStart().length) + off;
      aside = cut.length;
      const same = w.layout === v.layout;
      v = w;
      if (same || !w.layout) break;
    }
    v.aside = aside;
    return v;
  }
  const api = { passages, latinLike, wordKind, verdict, LEVEL };
  root.KhmercodeLatin = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
