/*
 * Khmer text typed with a legacy font, to Unicode and back.
 *
 * A legacy font draws Khmer signs on the codes of Latin letters, in the order they are written on the line: a vowel that
 * stands left of its consonant comes before it. Converting is three steps: each character becomes the sign its layout
 * draws there, the signs are put in the order Unicode keeps them, and the result is checked for what cannot be Khmer.
 * Layouts register themselves through Khmercode.addLayout (data/layouts.js).
 */
(function (root) {
  "use strict";
  const COENG = "\u17D2", RO = COENG + "រ";
  const layouts = new Map();
  // table: { character: sign or signs }. A layout may extend another one, and then lists only what differs.
  function addLayout(l) {
    const base = l.extends ? layouts.get(l.extends) : null;
    const table = Object.assign({}, base ? base.table : null, l.table);
    // Unicode -> the character to type: a letter or a digit before punctuation, a single character before a
    // sequence, then the lowest code.
    const back = new Map(), rank = c => (c.length > 1 ? 4 : /[A-Za-z0-9]/.test(c) ? 0 : c < "\u0080" ? 1 : 2) * 0x10000 + c.codePointAt(0);
    for (const [c, s] of Object.entries(table)) if (!back.has(s) || rank(c) < rank(back.get(s))) back.set(s, c);
    layouts.set(l.id, { id: l.id, name: l.name, family: l.family || l.id, parent: l.parent || null, draft: !!l.draft, fonts: l.fonts || [], table, back, max: Math.max(1, ...Object.keys(table).map(k => k.length)) });
  }

  const isBase = u => u.length === 1 && u >= "\u1780" && u <= "\u17B3";
  const isSub = u => u.length === 2 && u[0] === COENG;
  const LIGHT = "សហអ", HEAVY = "បងញនមយរលវ";
  const PRE = "េែៃ", SHIFT = "៉៊", VOWELS = "ាិីឹឺុូួើឿៀេែៃោៅ", AFTER = "ំះៈ";
  // What a vowel written left of the consonant becomes with the part written right of it or above it.
  const SPLIT = { "ា": "ោ", "ី": "ើ", "ៅ": "ៅ", "ឿ": "ឿ", "ៀ": "ៀ", "ោ": "ោ", "ើ": "ើ" };

  // Khmer text -> units: a letter, a subscript with its sign, or one mark.
  function units(text) {
    const out = [];
    for (let i = 0; i < text.length; i++) {
      if (text[i] === COENG && i + 1 < text.length && text[i + 1] >= "\u1780" && text[i + 1] <= "\u17A2") out.push(text.slice(i, i++ + 2));
      else out.push(text[i]);
    }
    return out;
  }
  const isKhmer = u => u >= "\u1780" && u <= "\u17FF";
  const isMark = u => u.length === 1 && (u >= "\u17B6" && u <= "\u17D3" || u === "\u17DD");

  // Signs in the order of writing -> the order of Unicode.
  function reorder(visual) {
    const us = units(visual), out = [];
    let pending = [], cur = null;
    const flush = () => {
      if (!cur) return;
      const { base, subs, pre, marks } = cur;
      let ro = "", vowel = "", before = "";
      const rest = [], shifts = [], after = [];
      for (const s of subs) if (s === RO) ro = s; else rest.push(s);
      for (const p of pre) if (p === RO) ro = p; else before = p;
      for (const m of marks) {
        if (SHIFT.includes(m)) { if (!shifts.includes(m)) shifts.push(m); }
        else if (VOWELS.includes(m)) vowel = vowel && vowel !== m ? vowel + m : m;
        else if (!after.includes(m)) after.push(m);
      }
      // Where a sign stands above the letter, both shifters are drawn below it, like ុ, and were typed as ុ: សុី is
      // ស៊ី, ញុាំ is ញ៉ាំ. The shifter meant is the one the consonant can take: the subscript's before the base's.
      if (vowel.length > 1 && vowel.includes("ុ") && !shifts.length &&
          (/[ិីឹឺើ]/u.test(vowel) || vowel.includes("ា") && after.includes("ំ")) || vowel === "ុ" && after.includes("័")) {
        const taker = [...rest].reverse().map(x => x[1]).concat(base).find(c => LIGHT.includes(c) || HEAVY.includes(c));
        if (taker) { shifts.push(LIGHT.includes(taker) ? "៊" : "៉"); vowel = vowel.replace("ុ", ""); }
      }
      if (before) vowel = before === "េ" && SPLIT[vowel] ? SPLIT[vowel] : before + (vowel === before ? "" : vowel);
      // Two subscripts at most; a third is kept as written, for the reader to see.
      after.sort((a, b) => (AFTER.includes(a) ? AFTER.indexOf(a) : 9) - (AFTER.includes(b) ? AFTER.indexOf(b) : 9));
      out.push(base + rest.join("") + ro + shifts.join("") + vowel + after.join(""));
      cur = null;
    };
    for (let i = 0; i < us.length; i++) {
      let u = us[i];
      // Above a subscript, ញ loses its lower part and is typed as ព and ា, which draw the same. A vowel of the
      // syllable may be typed between them and the subscript (បញ្ជី as ព ា ី ្ជ, បញ្ហា as ព ា ា ្ហ): ព with ា and
      // another vowel is no Khmer.
      let v = i + 2;
      while (u === "ព" && us[i + 1] === "ា" && v < us.length && VOWELS.includes(us[v]) && !PRE.includes(us[v])) v++;
      if (u === "ព" && us[i + 1] === "ា" && us[v] && isSub(us[v]) && us[v] !== RO) { u = "ញ"; us.splice(i + 1, 1); }
      // The same with the ា typed after the subscript, under the letters ញ takes below it and ព does not, a vowel
      // above perhaps between (ចិញ្ចើម typed េ ព ្ច ី ា).
      else if (u === "ព" && us[i + 1] && "ចឆជឈញ".includes(us[i + 1][1]) && isSub(us[i + 1])) {
        let w = i + 2;
        while (w < us.length && us[w] !== "ា" && VOWELS.includes(us[w]) && !PRE.includes(us[w])) w++;
        if (us[w] === "ា") { u = "ញ"; us.splice(w, 1); }
      }
      // An invisible space typed inside a cluster would cut the signs after it from their letter.
      if (u === "\u200B" && cur && us[i + 1] && (isSub(us[i + 1]) || isMark(us[i + 1]) && !PRE.includes(us[i + 1]))) continue;
      if (isBase(u)) { flush(); cur = { base: u, subs: [], pre: pending, marks: [] }; pending = []; }
      else if (PRE.includes(u) || u === RO) {
        // Before its consonant when one follows, with only other signs of the kind between them.
        let j = i + 1;
        while (j < us.length && (PRE.includes(us[j]) || us[j] === RO)) j++;
        if (j < us.length && isBase(us[j])) { flush(); pending.push(u); }
        else if (cur) (u === RO ? cur.subs : cur.marks).push(u);
        else out.push(u);
      }
      else if (isSub(u) && cur) cur.subs.push(u);
      else if (isMark(u) && cur) cur.marks.push(u);
      else { flush(); out.push(...pending, u); pending = []; }
    }
    flush();
    return out.join("") + pending.join("");
  }

  // Legacy text -> the signs it draws, still in the order of writing. Characters the layout has nothing for stay.
  function draw(text, layout) {
    const L = typeof layout === "string" ? layouts.get(layout) : layout;
    let out = "";
    // A PDF may give the micro sign as the Greek letter it looks like.
    text = text.replace(/\u03BC/g, "\u00B5");
    for (let i = 0; i < text.length;) {
      let n = Math.min(L.max, text.length - i);
      for (; n > 0; n--) { const s = L.table[text.substr(i, n)]; if (s !== undefined) { out += s; break; } }
      if (!n) { out += text[i]; n = 1; }
      i += n;
    }
    return out;
  }
  // One drawing, two spellings: the subscript ដ and the subscript ត. A word that is listed is spelled as listed, the
  // longest one that holds the place; elsewhere the subscript is the usual one under the consonant above it.
  let spelling = null;
  function setSpelling(s) {
    const words = new Map(); let max = 0;
    for (const w of s.words) { words.set(w.replace(/\u17D2ដ/gu, "\u17D2ត"), w); max = Math.max(max, w.length); }
    spelling = { rule: s.rule, words, max };
  }
  function subscripts(khmer) {
    const k = khmer.replace(/\u17D2ដ/gu, "\u17D2ត"), out = [...k];
    for (let i = k.indexOf("\u17D2ត"); i >= 0; i = k.indexOf("\u17D2ត", i + 1)) {
      let base = i - 1;
      while (base > 1 && k[base - 1] === COENG) base -= 2;
      let letter = k[base] === "ណ" ? "ដ" : spelling && spelling.rule[k[base]] || "ត", best = 0;
      if (spelling) for (let s = Math.max(0, i - spelling.max); s <= i; s++)
        for (let e = Math.min(k.length, s + spelling.max); e > i + 1 && e - s > best; e--) {
          const w = spelling.words.get(k.slice(s, e));
          if (w) { letter = w[i + 1 - s]; best = e - s; }
        }
      out[i + 1] = letter;
    }
    return out.join("");
  }
  const after = khmer => subscripts(khmer)
    // ឡ was often typed as ទ with a subscript ប, which draws the same and is no cluster of Khmer.
    .replace(/ទ\u17D2ប/gu, "ឡ");
  const toUnicode = (text, layout) => after(reorder(draw(text, layout)));

  // Unicode -> legacy text: each cluster in the order of writing, then each sign as the layout's character for it.
  const UNSPLIT = { "ោ": ["េ", "ា"], "ើ": ["េ", "ី"], "ៅ": ["េ", "ៅ"], "ឿ": ["េ", "ឿ"], "ៀ": ["េ", "ៀ"] };
  function toLegacy(text, layout) {
    const L = typeof layout === "string" ? layouts.get(layout) : layout, us = units(text);
    let out = "";
    // The fonts draw the subscripts ដ and ត alike, so a layout may list only one of them.
    const alike = s => s === COENG + "ដ" ? COENG + "ត" : s === COENG + "ត" ? COENG + "ដ" : null;
    const put = s => { out += L.back.get(s) ?? L.back.get(alike(s)) ?? (s.length > 1 ? [...s].map(c => L.back.get(c) ?? c).join("") : s); };
    for (let i = 0; i < us.length;) {
      if (!isBase(us[i])) { put(us[i++]); continue; }
      let j = i + 1;
      while (j < us.length && (isSub(us[j]) || isMark(us[j]))) j++;
      const cl = us.slice(i + 1, j), pre = [], post = [];
      for (const u of cl) {
        if (u === RO) pre.unshift(u);
        else if (UNSPLIT[u]) { pre.push(UNSPLIT[u][0]); post.push(UNSPLIT[u][1]); }
        else if (PRE.includes(u)) pre.push(u);
        else post.push(u);
      }
      // The left vowel is written first, then the subscript ro, then the consonant.
      pre.sort((a, b) => (a === RO) - (b === RO));
      for (const u of [...pre, us[i], ...post]) put(u);
      i = j;
    }
    return out;
  }

  // How much a text looks like Khmer once converted: 1 is flawless. Counts what Khmer does not write: a mark with
  // nothing to sit on, a subscript under nothing, two vowels on one letter, and Latin letters left over.
  // A sign that Khmer does not write between two letters. Khmer leaves no space between words, so the signs that
  // often stand there are left out: the repetition sign, the stops, and brackets. The underscore counts since
  // 2026-12-20: a layout that has nothing for a key typed inside words (VriKHmer on the _ of ៍) leaves it there.
  const INWORD = /^[\u17D8-\u17DC\u17F0-\u17F9;:!?'"=+*&^%$#@~`|\\/_\u00A1-\u00AA\u00AC-\u00BA\u00BC-\u00BF\u00D7\u00F7\u2018-\u2026]$/;
  const inKhmer = u => u && (isBase(u) || isSub(u) || isMark(u));
  function soundness(khmer) {
    const us = units(khmer);
    let signs = 0, bad = 0, bases = 0, vowels = 0, subs = 0, on = false;
    for (let i = 0; i < us.length; i++) {
      const u = us[i];
      if (INWORD.test(u) && inKhmer(us[i - 1]) && inKhmer(us[i + 1])) { signs++; bad++; on = false; continue; }
      if (isBase(u)) { on = true; vowels = subs = 0; signs++; bases++; }
      else if (isSub(u)) { signs++; if (!on || ++subs > 2) bad++; }
      else if (isMark(u)) { signs++; if (!on) bad++; else if (VOWELS.includes(u) && ++vowels > 1) bad++; }
      else if (u === COENG) { signs++; bad++; }
      else { on = false; if (/[A-Za-z\u00A1-\u00FF\u0152-\u0192\u2018-\u203A]/.test(u)) { signs++; bad++; } else if (isKhmer(u)) signs++; }
    }
    return signs ? { score: 1 - bad / signs, signs, bases } : { score: 0, signs: 0, bases: 0 };
  }

  // How Khmer the spelling is: the mean, over the signs, of how usual each is after the one before it. Around -10 for
  // Khmer prose, far lower for signs thrown together. Needs data/model.js.
  let model = null;
  function setModel(m) { model = m; }
  function likelihood(khmer) {
    if (!model) return 0;
    const n = model.rows.length - 1, at = ch => { const c = ch.charCodeAt(0); return ch === model.extra ? n - 1 : c >= model.first && c < model.first + n - 1 ? c - model.first : -1; };
    let prev = n, sum = 0, count = 0;
    for (const ch of khmer) {
      const k = at(ch);
      if (k < 0) { if (prev !== n) { sum += model.rows[prev][n]; count++; } prev = n; continue; }
      sum += model.rows[prev][k]; count++; prev = k;
    }
    return count ? sum / count : -99;
  }

  // Whether a text may be Khmer typed with a legacy font: Latin letters with signs inside the words and capitals
  // after small letters. Its beginning is enough to tell, and it keeps the check quick on any length of text.
  const SIGN = "\\u00A2-\\u00AA\\u00AC-\\u00BA\\u00BC-\\u00BE\\u00D7\\u00F7\\u201A\\u201E-\\u203A\\u03BC<>{}\\[\\]|\\\\^~`@#$%&*=+";
  const BESIDE = new RegExp(`[A-Za-z][${SIGN}]|[${SIGN}][A-Za-z]`, "g");
  function looksLegacy(text) {
    const head = text.slice(0, 4000);
    if (/[\u1780-\u17FF]/.test(head)) return false;
    // Addresses are full of symbols and are not text.
    let plain = head.replace(/\b(?:https?:\/\/|www\.)\S+/g, " ");
    if (plain.includes("@")) plain = plain.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, " ");
    // Leaders (a sign three times or more, spaced or not: the dots of a table of contents, which Limon types as > > >)
    // are no writing either, and would thin out the signs that are. Added on 2026-12-21.
    plain = plain.replace(/([^\sA-Za-z0-9])(?:\s*\1){2,}/g, " ");
    const t = plain.replace(/\s+/g, "");
    if (t.length < 8 || (t.match(/[A-Za-z]/g) || []).length < 3) return false;
    // What ordinary writing has does not count: accented letters, quotation marks and apostrophes, a colon or a comma
    // at the end of a word, a sign of money or of arithmetic standing by itself, digits after a name.
    const beside = (plain.match(BESIDE) || []).length;
    const inside = (plain.match(/[A-Za-z][;:,](?=[A-Za-z\u00A2-\u00FF])/g) || []).length;
    const mixed = (plain.match(/[a-z][A-Z]|[A-Z]{2}[a-z]/g) || []).length;
    const n = beside + inside + mixed;
    return n >= 2 && n / t.length > 0.12;
  }

  // The layouts a text may be in, the likeliest first: [{ id, name, score, text }]. "judge" may rate the converted text
  // from 0 to 1, for a caller that has a dictionary; without it the soundness of the spelling decides alone. The rating
  // multiplies the score as it is: the spelling model can prefer a wrong reading of a short or repeated text (a line
  // typed in UT fonts, which VriKHmer's table turns into signs the model finds more usual, with 92 % of the letters in
  // known words against Limon's 100 %), and only the words the dictionaries know tell the two apart.
  function detect(text, judge) {
    const out = [], family = new Map();
    // A font listed under two tables of one family (the Khek fonts of the Macintosh, keyed by bytes and by characters)
    // counts once.
    const named = new Map();
    for (const L of layouts.values()) { if (!named.has(L.family)) named.set(L.family, new Set()); for (const f of L.fonts) named.get(L.family).add(f); }
    for (const [k, v] of named) family.set(k, v.size);
    for (const L of layouts.values()) {
      const khmer = toUnicode(text, L), s = soundness(khmer);
      // The spelling model turns into a factor: 1 at -12 and above, 0 at -40 and below.
      const usual = model ? Math.max(0, Math.min(1, (likelihood(khmer) + 40) / 28)) : 1;
      // A full stop between two Khmer letters, time and again, is a layout that draws something else there.
      const dots = (khmer.match(/[\u1780-\u17D3][.\u17D4](?=[\u1780-\u17B3])/g) || []).length;
      // A layout of a family that many fonts follow is the likelier one, other things nearly equal (the forms of ABC,
      // of Limon, count together); a draft is the less likely.
      const prior = (1 + 0.1 * Math.log10(1 + (family.get(L.family) || 0))) * (L.draft ? 0.95 : 1);
      // Khmer prose writes a vowel sign on more than one consonant in six (the fewest in the first 1,500 characters of
      // every real text checked, read with its layout, is 0.18 over a dozen consonants or more): a dozen consonants or
      // more with fewer are no prose, but letters that a layout with the consonants on the small letters and their
      // subscripts on the capitals reads as Khmer whatever they are (base64, an identifier). Added on 2026-12-20. The
      // weight never falls under 0.3: a list of abbreviations or the alphabet, typed in a legacy font, has no vowel
      // sign at all, and must still be ranked and offered.
      const vowels = (khmer.match(/[\u17B6-\u17C5]/g) || []).length, bare = s.bases >= 12 ? Math.max(0.3, Math.min(1, vowels / s.bases / 0.15)) : 1;
      out.push({ id: L.id, name: L.name, draft: L.draft, fonts: L.fonts.length, score: s.signs ? s.score * usual * prior * bare * (1 - Math.min(0.3, 3 * dots / s.signs)) * (judge ? judge(khmer) : 1) : 0, text: khmer });
    }
    // Layouts that read a text alike, within 1.5 % of the best reading, are told apart by being settled rather than
    // drafts, then by how many fonts follow each: a layout of one font that reads a Limon text a hair better is
    // not the likelier one. (1 % until 2026-12-20, when the Limon family grew by 21 fonts and its prior put Truth a
    // hair, 1.1 %, ahead of ABC on text typed in ABC's 1994 form.)
    // Families are ranked so; within a family, the reading that scores higher comes first, a settled layout before a
    // draft within 1.5 % of the family's best, and on a true tie the layout a variant extends: the forms of one family
    // read most texts alike, and the one with more fonts is not the likelier for that (since 2026-12-21). The first
    // reading of each family comes in the order of the families, then the others by score.
    const top = Math.max(0, ...out.map(o => o.score)), near = o => top > 0 && o.score >= top * 0.985;
    const fam = o => layouts.get(o.id).family, rank = new Map(), best = new Map();
    for (const o of [...out].sort((a, b) => near(b) - near(a) || (near(a) && near(b) ? a.draft - b.draft || b.fonts - a.fonts : 0) || b.score - a.score))
      if (!rank.has(fam(o))) rank.set(fam(o), rank.size);
    for (const o of out) best.set(fam(o), Math.max(best.get(fam(o)) || 0, o.score));
    const close = o => o.score >= best.get(fam(o)) * 0.985, variantOf = (a, b) => layouts.get(a.id).parent === b.id;
    const within = (a, b) => close(b) - close(a) || (close(a) && close(b) ? a.draft - b.draft : 0) || b.score - a.score || variantOf(a, b) - variantOf(b, a);
    const lead = new Map();
    for (const o of out) if (!lead.has(fam(o)) || within(o, lead.get(fam(o))) < 0) lead.set(fam(o), o);
    const first = o => lead.get(fam(o)) === o;
    return out.sort((a, b) => first(b) - first(a) || (first(a) && first(b) ? rank.get(fam(a)) - rank.get(fam(b)) : b.score - a.score));
  }

  const api = { addLayout, setModel, setSpelling, layouts, units, reorder, draw, toUnicode, toLegacy, soundness, likelihood, looksLegacy, detect };
  root.Khmercode = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
