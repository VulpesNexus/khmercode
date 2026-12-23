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
    // A key the layout reads but never writes ("readOnly": one a few of its fonts draw, where most draw the sign elsewhere).
    const back = new Map(), rank = c => (c.length > 1 ? 4 : /[A-Za-z0-9]/.test(c) ? 0 : c < "\u0080" ? 1 : 2) * 0x10000 + c.codePointAt(0);
    const readOnly = new Set([...(base && base.readOnly || []), ...(l.readOnly || [])]);
    for (const [c, s] of Object.entries(table)) if (!readOnly.has(c) && (!back.has(s) || rank(c) < rank(back.get(s)))) back.set(s, c);
    layouts.set(l.id, { id: l.id, name: l.name, family: l.family || l.id, parent: l.parent || null, draft: !!l.draft, fonts: l.fonts || [], table, back, readOnly: [...readOnly], fontKeys: l.fontKeys || null, max: Math.max(1, ...Object.keys(table).map(k => k.length)) });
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

  // Signs in the order of writing -> the order of Unicode. "rep", an object, counts what was typed that no cluster of
  // Khmer holds (see toUnicode).
  const FINAL = "\u17CB\u17C6\u17CD\u17C7";   // ់ ំ ៍ ះ
  function reorder(visual, rep) {
    const us = units(visual), out = [];
    const count = k => { if (rep) rep[k] = (rep[k] || 0) + 1; };
    let pending = [], cur = null;
    const flush = () => {
      if (!cur) return;
      const { base, subs, pre, marks } = cur;
      let ro = "", vowel = "", before = "", colon = "";
      const rest = [], shifts = [], after = [];
      for (const s of subs) if (s === RO) { if (ro) count("doubledKeys"); ro = s; } else rest.push(s);
      for (const p of pre) if (p === RO) { if (ro) count("doubledKeys"); ro = p; } else before = p;
      if (rest.length > 2) count("invalidClusters");
      for (let k = 0; k < marks.length; k++) {
        const m = marks[k];
        // ៈ typed after a final sign of the syllable (់ ំ ៍ ះ) is the colon after the word, which the fonts draw alike
        // and typists type with the key of ៈ: សម្គាល់: typed smÁal;³ is សម្គាល់៖, not សម្គាលៈ់. Since the study of
        // 2026-12-21 (the work folder's hunt/oddities13): 9,970 chunks of the lists read better, 2 worse.
        if (m === "\u17C8" && marks.slice(0, k).some(x => FINAL.includes(x))) { colon = "\u17D6"; continue; }
        if (SHIFT.includes(m)) { if (!shifts.includes(m)) shifts.push(m); else count("doubledKeys"); }
        else if (VOWELS.includes(m)) {
          if (vowel === m) count("doubledKeys"); else if (vowel && vowel !== "\u17BB" && m !== "\u17BB") count("invalidClusters");
          vowel = vowel && vowel !== m ? vowel + m : m;
        }
        else if (!after.includes(m)) after.push(m); else count("doubledKeys");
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
      out.push(base + rest.join("") + ro + shifts.join("") + vowel + after.join("") + colon);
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
      // Nor one typed between a vowel written before its consonant and that consonant (េ, an invisible space, ន).
      if (u === "\u200B" && pending.length && us[i + 1] && (isBase(us[i + 1]) || PRE.includes(us[i + 1]) || us[i + 1] === RO)) continue;
      if (isBase(u)) { flush(); cur = { base: u, subs: [], pre: pending, marks: [] }; pending = []; }
      else if (PRE.includes(u) || u === RO) {
        // Before its consonant when one follows, with only other signs of the kind between them.
        let j = i + 1;
        while (j < us.length && (PRE.includes(us[j]) || us[j] === RO || us[j] === "\u200B")) j++;
        if (j < us.length && isBase(us[j])) { flush(); pending.push(u); }
        else if (cur) (u === RO ? cur.subs : cur.marks).push(u);
        else out.push(u);
      }
      else if (isSub(u) && cur) cur.subs.push(u);
      else if (isMark(u) && cur) cur.marks.push(u);
      else {
        // A sign that must follow a letter, with none before it: a word cut by a space or a line end, mostly.
        if ((isMark(u) || isSub(u)) && u !== "\u17C8" && !cur && (!out.length || /\s$/.test(out[out.length - 1]))) count("loneSigns");
        flush(); out.push(...pending, u); pending = [];
      }
    }
    flush();
    return out.join("") + pending.join("");
  }

  // Legacy text -> the signs it draws, still in the order of writing. Characters the layout has nothing for stay.
  function draw(text, layout) {
    const L = typeof layout === "string" ? layouts.get(layout) : layout;
    let out = "";
    // The four UniType symbol maps put their byte keys in the private use area.
    // Documents normalize these on import, but pasted text may still have them.
    if (L.id === "unitype") text = symbolText(text);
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
    .replace(/ទ\u17D2ប/gu, "ឡ")
    // A subscript ក right after ័ and a consonant other than ក and ង spells no Khmer word (ល័ក្ក, បល្ល័ង្ក, ស័ង្កសី are the
    // only ones the dictionaries have): one source of zero-space ABC text, the Open Forum's digest of 2001 to 2004, types
    // its key after ័ and the final consonant 432 times of 460 (ព័ន្ធ as ព័ន្ក្ធ, កងទ័ព as កងទ័ព្ក), where it draws
    // under that consonant and shows no more. Since 2026-12-21; no other text checked has it.
    .replace(/(\u17D0[\u1780-\u17A2])\u17D2ក/gu, (m, a) => (a[1] === "ក" || a[1] === "ង" ? m : a));
  // Text already in Khmer Unicode is left as it is, whatever layout or font name is given: half or more of its letters
  // are of the Khmer block, or a fifth or more and the rest does not look like legacy text (a few Khmer letters left over
  // in a legacy text do not make it Unicode, nor does a Unicode quotation after a legacy page: a CFC page of 2001).
  function isKhmerUnicode(text) {
    const head = String(text).slice(0, 4000), k = (head.match(/[\u1780-\u17FF]/g) || []).length;
    const all = k + (head.match(/[A-Za-z\u00C0-\u00FF]/g) || []).length;
    return k >= 3 && (k >= 0.5 * all || k >= 0.2 * all && !looksLegacy(head.replace(/[\u1780-\u17FF\u200B-\u200D]+/g, " ")));
  }
  // Characters a Macintosh gives that Windows-1252 lacks: a text that holds them was saved or extracted as Mac Roman, and
  // a layout with a Macintosh twin keyed by those characters (Khek's khek-mac) reads it. Since 2026-12-21: two Khek pages
  // of a news site of 2007 and 2008 read 74 and 75 % of their letters into known words with khek, 96 % with khek-mac.
  const MAC_ONLY = /[\u03A9\u0394\u2206\u221A\u222B\u2248\u2260\u2264\u2265\u03C0\u2211\u220F\u2202\u25CA\uFB01\uFB02\u0131\u02D8\u02D9\u02DA\u02DD\u02DB\u02C7\uF8FF]/g;
  function macTwin(text, L) {
    const twin = layouts.get(L.id + "-mac");
    if (!twin) return null;
    const found = String(text).slice(0, 4000).match(MAC_ONLY) || [];
    return found.filter(c => L.table[c] === undefined && twin.table[c] !== undefined).length >= 3 ? twin : null;
  }
  // Pieces of a text as it is measured word by word: cut at whitespace, but not inside a key that holds whitespace or
  // is one (Kaoh Kong's " ¬" for ូ, Khek's no-break space for ្ត), so that a measure sees what the converter reads.
  function pieces(text, layout) {
    const L = typeof layout === "string" ? layouts.get(layout) : layout;
    const ws = Object.keys(L.table).filter(k => /\s/.test(k) && /[^\s\u200B]/.test(L.table[k])).sort((a, b) => b.length - a.length);
    if (!ws.length) return String(text).split(/\s+/).filter(Boolean);
    const esc = x => x.replace(/[\\^$.*+?()[\]{}|\/-]/g, "\\$&");
    return String(text).match(new RegExp("(?:" + ws.map(esc).join("|") + "|\\S)+", "g")) || [];
  }
  // A word cut at the end of a line by a hyphen, joined again where the layout has no key for the hyphen and the judge
  // (a function rating a reading from 0 to 1, as for detect()) rates the joined word above its two halves. Not applied
  // by toUnicode(): a caller with a judge applies it first.
  function joinLineEnds(text, layout, judge) {
    const L = typeof layout === "string" ? layouts.get(layout) : layout;
    if (!judge || L.table["-"] !== undefined) return String(text);
    return String(text).replace(/-(\r?\n)([ \t]*)(\S+)/g, (m, nl, sp, b, at, all) => {
      let from = at;
      while (from > Math.max(0, at - 200) && !/\s/.test(all[from - 1])) from--;
      const a = all.slice(from, at);
      if (!a) return m;
      const joined = judge(toUnicode(a + b, L)), apart = judge(toUnicode(a + "- " + b, L));
      return joined > apart ? b + nl + sp : m;
    });
  }
  // Text -> Unicode. "report", an object, is given what a reader may want to know of the conversion and what the
  // converter does not repair (the study of 2026-12-21, hunt/oddities13: none of these can be undone safely):
  //   wordFinalVisarga  words read as ending in ៈ, some of which may be colons: the fonts draw ៈ and the colon ៖ alike
  //                     and typists type both with the key of ៈ, which is read as ៈ at the end of a word too (no rule
  //                     tried does better on every kind of text: docs/FINDINGS.md), but as ៖ after a final sign;
  //   lostBytes         U+FFFD: a byte lost in copying or extraction, the sign it stood for gone;
  //   controls          control characters (a PDF's own glyph numbers: the codes were lost);
  //   loneSigns         signs that must follow a letter with none before them: a word cut by a space or a line end;
  //   invalidClusters   two vowels on one letter, or three subscripts: kept as typed;
  //   doubledKeys       a vowel, sign, or subscript typed twice and read once;
  //   macTwin           the Macintosh twin used where the text holds characters only a Macintosh gives.
  // The fonts of a layout can differ on a key. A run whose font is named takes that font's own readings
  // (data/font-keys.tsv) over the layout's table. Text with no font name keeps the table.
  // A sequence of keys rests on the signs of its keys, so one that holds a key the font draws otherwise is left out: the
  // parts are read instead (ប and ្ញ make ឫ in the New fonts, but Kraches New has ្ប on that key).
  const own = new WeakMap();
  function ownTable(L, name) {
    const keys = L.fontKeys && Object.hasOwn(L.fontKeys, name) && L.fontKeys[name];
    if (!keys) return L;
    if (!own.has(L)) own.set(L, new Map());
    if (!own.get(L).has(name)) {
      const changed = Object.keys(keys).filter(k => L.table[k] !== keys[k]);
      const table = Object.fromEntries(Object.entries(L.table).filter(([k]) => k.length === 1 || !changed.some(c => k.includes(c))));
      own.get(L).set(name, { ...L, table: Object.assign(table, keys) });
    }
    return own.get(L).get(name);
  }
  function toUnicode(text, layout, report, fontName) {
    const rep = report && typeof report === "object" ? report : null;
    if (isKhmerUnicode(text)) { if (rep) { rep.unicode = true; rep.wordFinalVisarga = 0; } return text; }
    let L = typeof layout === "string" ? layouts.get(layout) : layout;
    const twin = macTwin(text, L);
    if (twin) L = twin;
    if (fontName) L = ownTable(L, fontKey(fontName));
    const counts = rep ? { loneSigns: 0, invalidClusters: 0, doubledKeys: 0 } : null;
    const out = after(reorder(draw(text, L), counts));
    if (rep) {
      Object.assign(rep, counts);
      rep.wordFinalVisarga = (out.match(/[\u1780-\u17D3]\u17C8(?![\u1780-\u17D3])/gu) || []).length;
      rep.lostBytes = (String(text).match(/\uFFFD/g) || []).length;
      rep.controls = (String(text).match(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g) || []).length;
      rep.macTwin = twin ? twin.id : null;
    }
    return out;
  }

  // Unicode -> legacy text: each cluster in the order of writing, then each sign as the layout's character for it.
  const UNSPLIT = { "ោ": ["េ", "ា"], "ើ": ["េ", "ី"], "ៅ": ["េ", "ៅ"], "ឿ": ["េ", "ឿ"], "ៀ": ["េ", "ៀ"] };
  function toLegacy(text, layout) {
    const L = typeof layout === "string" ? layouts.get(layout) : layout, us = units(text);
    let out = "";
    // The fonts draw the subscripts ដ and ត alike, so a layout may list only one of them.
    const alike = s => s === COENG + "ដ" ? COENG + "ត" : s === COENG + "ត" ? COENG + "ដ" : null;
    // A sign no key types is written as it is, but not where the layout reads that character as another sign: an
    // underscore, which most layouts read as ៍, is then written with the hyphen, the low bar the fonts draw on -, where
    // the layout reads - as itself (since 2026-12-21: - is no underscore in ABC and Apsara any more).
    const STAND_IN = { "_": "-" };
    const as = c => L.back.get(c) ?? (L.table[c] !== undefined && STAND_IN[c] && L.table[STAND_IN[c]] === undefined ? STAND_IN[c] : c);
    const put = s => { out += L.back.get(s) ?? L.back.get(alike(s)) ?? (s.length > 1 ? [...s].map(as).join("") : as(s)); };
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

  // tools/pack.js copies this self-contained function to the romanizer.
  function makeLegacyProbe(upperKeys) {
    // Whether a text may be Khmer typed with a legacy font: Latin letters with signs inside the words and capitals
    // after small letters. Its beginning is enough to tell, and it keeps the check quick on any length of text.
    const SIGN = "\\u00A2-\\u00AA\\u00AC-\\u00BA\\u00BC-\\u00BE\\u00D7\\u00F7\\u201A\\u201E-\\u203A\\u03BC<>{}\\[\\]|\\\\^~`@#$%&*=+";
    // Letters, the accented ones of Windows-1252 among them: the CFC Kh- fonts draw Khmer on Ú Ý Ô Á (since 2026-12-21).
    const LATIN = "A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u00FF";
    const BESIDE = new RegExp(`[${LATIN}][${SIGN}]|[${SIGN}][${LATIN}]`, "g");
    const CP1252_HIGH = "€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008DŽ\u008F\u0090‘’“”•–—˜™š›œ\u009DžŸ";
    function westernBytes(s) {
      const bytes = [];
      for (const c of s) {
        const u = c.codePointAt(0), k = CP1252_HIGH.indexOf(c);
        if (u < 0x80 || u >= 0xA0 && u <= 0xFF) bytes.push(u); else if (k >= 0) bytes.push(0x80 + k); else return null;
      }
      return bytes;
    }

    // Keep the tolerant detector for partial samples. Only preview an intact,
    // strictly valid UTF-8 sequence, and never feed the preview to a layout.
    function utf8Misread(s, preview = false) {
      const bytes = westernBytes(s);
      if (!bytes) return false;
      let multi = 0, bad = 0;
      for (let i = 0; i < bytes.length;) {
        const b = bytes[i], n = b < 0x80 ? 0 : b >= 0xC2 && b <= 0xDF ? 1 : b >= 0xE0 && b <= 0xEF ? 2 : b >= 0xF0 && b <= 0xF4 ? 3 : -1;
        let ok = n >= 0;
        for (let j = 1; ok && j <= n; j++) ok = bytes[i + j] >= 0x80 && bytes[i + j] <= 0xBF;
        if (!ok) { bad++; i++; continue; }
        if (n) multi++;
        i += n + 1;
      }
      if (!preview) return multi >= 3 && multi >= 3 * bad;
      if (multi < 3 || bad) return false;
      try {
        const decoded = decodeURIComponent(bytes.map(b => "%" + b.toString(16).padStart(2, "0")).join("")).replaceAll("\u200b", " ");
        if (/[\p{Cc}\p{Cf}]/u.test(decoded.replace(/[\n\r\t]/g, "")) || !/\p{L}/u.test(decoded)) return false;
        const sample = Array.from(decoded.trim().replace(/\s+/g, " "));
        return sample.slice(0, 64).join("") + (sample.length > 64 ? "…" : "");
      } catch { return false; }
    }
    // Tokens that are no writing: hexadecimal hashes and numbers (with a digit and a letter, 7 or more), base64 (ending in =,
    // or 16 or more of its alphabet whose kind of character changes at nearly every step), groups of hexadecimal digits
    // (MAC and IPv6 addresses), serials and identifiers of letters and digits by turns (A1b2C3, K2a9-B7c3-D1e5).
    const kinds = w => { let n = 0; for (let i = 1; i < w.length; i++) { const k = c => /[a-z]/.test(c) ? 0 : /[A-Z]/.test(c) ? 1 : /[0-9]/.test(c) ? 2 : 3; n += k(w[i]) !== k(w[i - 1]); } return n / Math.max(1, w.length - 1); };
    function noWriting(w0) {
      const w = w0.replace(/^[(#[{"'«“]+|[)\]}.,;:!?"'»”]+$/g, "").replace(/^0x/i, "");
      if (/^[0-9a-f]{7,}$/i.test(w) && /[0-9]/.test(w) && /[a-f]/i.test(w)) return true;
      if (/^[A-Za-z0-9+/]{4,}={1,2}$/.test(w)) return true;
      if (w.length >= 16 && /^[A-Za-z0-9+/=_-]+$/.test(w) && /[a-z]/.test(w) && /[A-Z]/.test(w) && /[0-9]/.test(w) && (w.length >= 40 || kinds(w) >= 0.45)) return true;
      if (/^[0-9a-f]{0,4}(:[0-9a-f]{0,4}){2,}$/i.test(w) && /[0-9a-f]/i.test(w)) return true;
      if (/^([A-Za-z][0-9]){3,}[A-Za-z]?$|^([0-9][A-Za-z]){3,}[0-9]?$/.test(w)) return true;
      if (/^[A-Za-z0-9]{2,8}(-[A-Za-z0-9]{2,8}){1,}$/.test(w) && w.split("-").every(g => /[0-9]/.test(g) && /[A-Za-z]/.test(g))) return true;
      return false;
    }
    function symbolText(text) {
      return text.replace(/[\uF020-\uF0FF]/g, c => {
        const b = c.charCodeAt(0) - 0xF000;
        return b >= 0x80 && b < 0xA0 ? CP1252_HIGH[b - 0x80] : String.fromCharCode(b);
      });
    }
    function looksLegacy(text) {
      const head = text.slice(0, 4000);
      if (/[\u1780-\u17FF]/.test(head)) return false;
      // UTF-8 read as Windows-1252 is no legacy text, though it is full of signs among letters (since 2026-12-21).
      if (utf8Misread(head)) return false;
      // Addresses are full of symbols and are not text, and neither are abbreviations joined by an ampersand (R&D, M&E),
      // nor the entities of HTML (&eacute;, &#8220;), nor units (µm, °C, m²).
      let plain = head.replace(/\b(?:https?:\/\/|www\.)\S+/g, " ").replace(/\b[A-Z]{1,4}&[A-Z]{1,4}\b/g, " ").replace(/&(?:[a-z]+|#[0-9]+);/gi, " ")
        .replace(/(?:[0-9]\s?)(?:µ[a-zA-Z]{0,2}|°[CFK]?|[kcdm]?m[²³])(?![A-Za-z])/g, " ");
      if (plain.includes("@")) plain = plain.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, " ");
      // Leaders (a sign three times or more, spaced or not: the dots of a table of contents, which Limon types as > > >)
      // are no writing either, and would thin out the signs that are. Added on 2026-12-21.
      plain = plain.replace(/([^\sA-Za-z0-9])(?:\s*\1){2,}/g, " ");
      plain = plain.replace(/\S+/g, w => noWriting(w) ? " " : w);
      // Numbers are neither letters nor signs: a table of figures among the words does not thin out the signs.
      const t = plain.replace(/\s+/g, "").replace(/[0-9]+(?:[.,/:][0-9]+)*/g, "");
      if (t.length < 8) return false;
      if ((t.match(/[A-Za-z]/g) || []).length < 3) {
        if (/^[\uF020-\uF0FF]+$/.test(t)) {
          // A row of consecutive symbol codes is likely a character palette.
          if ([...t].every((c, i) => !i || c.charCodeAt(0) === t.charCodeAt(i - 1) + 1)) return false;
          return upperKeys ? upperKeys(t, "unitype") : new Set(t).size >= 5;
        }
        // SraiKhmer uses literal Unicode keys outside Windows-1252. Ordinary
        // punctuation, mathematical notation and a lone symbol are insufficient.
        if (/[\u00A1-\u00BF]/.test(t) && /[\u00C0-\u00FF]/.test(t) &&
            new Set(t.match(/[˛˘˙ˉ√∑∏∂∆π⁄◊≤≥\uF000\uF002]/g)).size >= 2 &&
            (upperKeys ? upperKeys(t, "srai") : new Set(t).size >= 7)) return true;
        return [...t].filter(c => c >= "\u00A1" && c <= "\u00FF" || CP1252_HIGH.includes(c)).length >= 0.85 * t.length &&
          /[\u00A1-\u00BF\u2010-\u203A\u0152\u0153\u0160\u0161\u0178\u0192]/.test(t) &&
        (upperKeys ? upperKeys(t, "anlongvill-khek") : /[\u00C0-\u00FF]/.test(t) && new Set(t).size >= 5);
      }
      // What ordinary writing has does not count: accented letters, quotation marks and apostrophes, a colon or a comma
      // at the end of a word, a sign of money or of arithmetic standing by itself.
      const beside = (plain.match(BESIDE) || []).length;
      const inside = (plain.match(/[A-Za-z][;:,](?=[A-Za-z\u00A2-\u00FF])/g) || []).length;
      // A capital after a small letter, accented ones included, which no Latin writing has inside a word.
      const mixed = (plain.match(/[a-z\u00DF-\u00F6\u00F8-\u00FF][A-Z\u00C0-\u00D6\u00D8-\u00DE]|[A-Z]{2}[a-z]/g) || []).length;
      // A digit between a letter and a small letter, as FK and Khmer1 type signs on the digit keys (tpg9pgosf); formulas and
      // model numbers put capitals after their digits (H2O, B2B). Since 2026-12-21: the FK texts were all missed before.
      const digit = (plain.match(/[A-Za-z][0-9](?=[a-z])/g) || []).length;
      const n = beside + inside + mixed + digit;
      return n >= 2 && n / t.length > 0.12;
    }

    // The romanizer has no dictionary to reject a poor reading. Reject code,
    // formulas, product names, and short accented Latin words before suggesting a link.
    function convincing(s) {
      if (!looksLegacy(s)) return false;
      const words = s.replace(/(?:https?:\/\/|www\.)\S+|[^\s@]+@[^\s@]+\.[^\s@]+/gi, " ").trim();
      if (/\\[a-z]+[{_^]|(?:function|def)\s+\w+\(|=>|&&|\|\||<\/?[a-z]+(?:\s+\w+=|>)/i.test(words)) return false;
      if (/^[a-zA-Z\s]+$/.test(words) && !/[a-z][A-Z]{2}[a-z]|[A-Z]{2}[a-z][A-Z]|[a-z][A-Z][a-z][A-Z]/.test(words)) return false;
      const parts = words.split(/\s+/);
      if (parts.length >= 4 && /^[a-zA-Z\s]+$/.test(words) && parts.filter(w => /^[a-zA-Z][a-z]*(?:[A-Z][a-z]+)*$/.test(w)).length >= parts.length * 0.8) return false;
      if (parts.length >= 4 && /[!#$%&@_]/.test(words) && parts.filter(w => /[0-9]/.test(w) && /[A-Za-z]/.test(w)).length > parts.length * 0.6) return false;
      if (parts.length > 5 && parts.every(w => w.length <= 8) && !/[a-z][A-Z][a-z]|[;<>:][a-z]/.test(words)) return false;
      if (/[^\x00-\x7F]/.test(words) && /^[\p{L}\s]+$/u.test(words) && (/[\u00C0-\u00FF]{8}/.test(words) || !/[a-z][A-Z][a-z]/.test(words))) return false;
      return true;
    }

    // A short legacy line can sit between a Latin heading and Unicode Khmer.
    // Keep offsets in the original string. Bound the work on long pastes.
    function passage(text) {
      const size = 4000, step = 3800, last = Math.max(0, text.length - size);
      const count = Math.min(16, Math.ceil(last / step) + 1);
      for (let i = 0; i < count; i++) {
        const start = count < 16 ? Math.min(i * step, last) : Math.floor(last * i / (count - 1));
        const sample = text.slice(start, start + size);
        for (const m of sample.matchAll(/[^\r\n\u1780-\u17FF\u200B-\u200D]+/g)) {
          const part = m[0].trim();
          if (part.length < 18 || !convincing(part)) continue;
          const at = start + m.index + m[0].indexOf(part);
          return { at, end: at + part.length };
        }
      }
      return null;
    }
    // No layout or dictionary is needed to suggest a visit to Khmercode.
    function suggestsLegacy(text) {
      if (text.length < 18) return false;
      const head = text.slice(0, 4000).trim();
      if (head.length >= 18 && convincing(head) || passage(text)) return true;
      // A long heading or a table on the same line can mask a legacy passage.
      // Test whole words, without splitting an address, a hash or a code token.
      if (head.length < 300 || utf8Misread(head)) return false;
      for (let i = 0; i < head.length; i += 180) {
        const segment = head.slice(i, i + 300).replace(/^\S*\s|\s\S*$/g, "").trim();
        if (segment.length >= 90 && convincing(segment)) return true;
      }
      return false;
    }
    return { looksLegacy, suggestsLegacy, passage, utf8Misread, symbolText, BESIDE };
  }
  const { looksLegacy, suggestsLegacy, passage, utf8Misread, symbolText, BESIDE } = makeLegacyProbe(upperKeys);

  // Anlongvill Khek leaves A to Z in Latin. A run of its high bytes should give
  // both consonants and dependent signs, not just a string of accented letters.
  function upperKeys(t, id) {
    if (!layouts.has(id)) return false;
    const s = draw(t, id);
    return (s.match(/[\u1780-\u17A2]/g) || []).length >= 3 &&
      (s.match(/[\u17B6-\u17C8]/g) || []).length >= 2 && soundness(reorder(s)).score >= 0.75;
  }

  // The layouts a text may be in, the likeliest first: [{ id, name, score, text }]. "judge" may rate the converted text
  // from 0 to 1, for a caller that has a dictionary; without it the soundness of the spelling decides alone. The rating
  // multiplies the score as it is: the spelling model can prefer a wrong reading of a short or repeated text (a line
  // typed in UT fonts, which VriKHmer's table turns into signs the model finds more usual, with 92 % of the letters in
  // known words against Limon's 100 %), and only the words the dictionaries know tell the two apart.
  // The characters of a text that no key of a table reads, inside a word (a character other than a space on each side):
  // a key the table has nothing for is evidence against that table for this text.
  function unread(text, L) {
    if (L.id === "unitype") text = symbolText(text);
    let n = 0;
    for (let i = 0; i < text.length;) {
      let m = Math.min(L.max, text.length - i);
      for (; m > 0; m--) if (L.table[text.substr(i, m)] !== undefined) break;
      if (!m) { if (!/\s|\u200B/.test(text[i]) && /\S/.test(text[i - 1] || " ") && /\S/.test(text[i + 1] || " ")) n++; m = 1; }
      i += m;
    }
    return n;
  }
  function detect(text, judge) {
    const out = [], family = new Map(), unicode = isKhmerUnicode(text);
    const mac = layouts.get("khek-mac");
    const macKeys = mac ? (text.slice(0, 4000).match(MAC_ONLY) || []).filter(c => mac.table[c]) : [];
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
      // Text already in Khmer Unicode is in no legacy layout.
      const judged = judge ? judge(khmer) : null, missing = unread(text, L);
      // A spelling model can reward a reading that skips hard-to-read keys in the middle of words. A dictionary
      // rates the words, but the letters around a skipped key can still be words, so unread keys count there too, at a
      // fifth of the weight. Weighed on the 2,621 saved texts on 2026-12-23: from half to twice this weight, the right
      // family and the text's own layout come first at least as often on the first 60, 300, and 1,500 characters.
      const coverage = 1 - Math.min(0.25, (judge ? 1 : 5) * missing / Math.max(1, s.signs));
      // A complete reading of repeated Mac Roman keys is positive evidence
      // for the Macintosh PDF table, even on short lines.
      const platform = L === mac && macKeys.length >= 2 && !missing ? 1.1 : 1;
      out.push({ id: L.id, name: L.name, draft: L.draft, fonts: L.fonts.length, score: s.signs && !unicode ? s.score * usual * prior * bare * coverage * platform * (1 - Math.min(0.3, 3 * dots / s.signs)) * (judge ? judged : 1) : 0,
        text: khmer, unread: missing, judged });
    }
    // Layouts that read a text alike, within 1.5 % of the best reading, are told apart by being settled rather than
    // drafts, then by how many fonts follow each: a layout of one font that reads a Limon text a hair better is
    // not the likelier one. (1 % until 2026-12-20, when the Limon family grew by 21 fonts and its prior put Truth a
    // hair, 1.1 %, ahead of ABC on text typed in ABC's 1994 form.)
    // Families are ranked so. Within a family, readings within 1 % of the family's best come first, and among them, by
    // what the text shows: a settled layout before a draft; the one that leaves fewer characters unread (keys its table
    // has nothing for); the one the caller's judge rates higher, by any margin; the one more fonts follow; and on an exact
    // tie the layout a variant extends. The raw score is left out within that 1 %: the forms of one family read the first
    // characters of most texts alike and differ on keys a text may type only later (Limon text, which limon-b reads 0.3 %
    // better at its start for a full stop it reads ។, reads 99.2 % with limon and 88.8 % with limon-b over its length).
    // Weighed on 2,589 texts of the lists on 2026-12-21 (the first 1,500 characters, the dictionaries as judge; the
    // layout of the text first, the share of known letters of the reading chosen over the first 30,000 characters, and
    // the characters it reads otherwise than the text's own layout): this order 2,433 texts, 98.342 %, 0.605 %; the
    // higher score first whatever the margin, as at the last commit, 2,143, 98.317 %, 1.412 %; the number of fonts
    // alone, 2,438, 98.344 %, 0.607 %; with the score above 0.3 % or 0.5 % before the fonts, 2,407 or 2,432, 0.818 % or
    // 0.617 %. Below 0.3 % the higher score is no evidence: the text's own layout is the higher one 20 to 51 % of the time.
    // The first reading of each family comes in the order of the families, then the others by score.
    const top = Math.max(0, ...out.map(o => o.score)), near = o => top > 0 && o.score >= top * 0.985;
    const fam = o => layouts.get(o.id).family, rank = new Map(), best = new Map();
    for (const o of [...out].sort((a, b) => near(b) - near(a) || (near(a) && near(b) ? a.draft - b.draft || b.fonts - a.fonts : 0) || b.score - a.score))
      if (!rank.has(fam(o))) rank.set(fam(o), rank.size);
    for (const o of out) best.set(fam(o), Math.max(best.get(fam(o)) || 0, o.score));
    const close = o => best.get(fam(o)) > 0 && o.score >= best.get(fam(o)) * 0.99, variantOf = (a, b) => layouts.get(a.id).parent === b.id;
    const judgedBetter = (a, b) => a.judged !== null && b.judged !== null && Math.abs(a.judged - b.judged) > 1e-5 ? b.judged - a.judged : 0;
    const within = (a, b) => close(b) - close(a) ||
      (close(a) && close(b) ? a.draft - b.draft || a.unread - b.unread || judgedBetter(a, b) || b.fonts - a.fonts || (a.score === b.score ? variantOf(a, b) - variantOf(b, a) : 0) : 0) ||
      b.score - a.score || variantOf(a, b) - variantOf(b, a);
    const lead = new Map();
    for (const o of out) if (!lead.has(fam(o)) || within(o, lead.get(fam(o))) < 0) lead.set(fam(o), o);
    const first = o => lead.get(fam(o)) === o;
    return out.sort((a, b) => first(b) - first(a) || (first(a) && first(b) ? rank.get(fam(a)) - rank.get(fam(b)) : b.score - a.score));
  }

  // Font names (data/names.js): a caller that knows the font a text was typed in may take its layout without detection.
  // A name is looked up by its key: lower case, without spaces, hyphens, underscores, full stops, and commas, without the
  // tag of a PDF subset (ABCDEF+LimonS1), and without the style words at its end (LimonS1-Bold, LimonS1,Italic, Khek
  // Sangker BoldItalic, Siemreap Regular), as tools/names.py keys the list. A name that stands for several layouts, or
  // for a Unicode font as well, gives no layout: fontInfo says which layouts it may be (to restrict detection to them)
  // and why. A table is chosen so, never a conversion forced: toUnicode leaves Khmer Unicode text as it is.
  let names = new Map();
  function setNames(n) { names = new Map(Object.entries(n)); }
  const STYLE = /(bolditalic|boldoblique|italic|oblique|bold|regular|normal|roman|book|plain)$/;
  function fontKey(name) {
    let k = String(name).trim().replace(/^[A-Z]{6}\+/, "").replace(/[\s\-_.,]+/g, "").toLowerCase();
    while (STYLE.test(k) && k.replace(STYLE, "")) k = k.replace(STYLE, "");
    return k;
  }
  function fontInfo(name) {
    const k = fontKey(name), e = names.get(k);
    return e ? { name: k, layout: e[0] || null, layouts: e[1], ambiguous: e[2] || null } : null;
  }
  const layoutOfFont = name => { const e = fontInfo(name); return e && e.layout && layouts.has(e.layout) ? e.layout : null; };

  // Words of SIL's Khmer line-breaking dictionary (data/words.js). The share of the letters of a reading that fall in
  // words it lists is a judge for detect() that a caller without dictionaries of its own can use: weighed on the 675
  // legacy texts of the main list of the work folder on 2026-12-21 (their first 1,500 characters), it names the right
  // family for 643 of them, against 610 with the spelling model alone. Words are found by the longest match from the left.
  let words = null, wordMax = 0;
  function setWords(list) {
    words = new Set(typeof list === "string" ? list.split("\n") : list);
    wordMax = 0;
    for (const w of words) wordMax = Math.max(wordMax, w.length);
  }
  // "least" (1 by default) is the length, in code units, of the shortest word counted: converted Latin text falls into
  // short words of the list (one consonant and its vowel) by chance, and longer words tell Khmer from it.
  function knownShare(khmer, least = 1) {
    if (!words) return 0;
    let known = 0, all = 0;
    for (const run of String(khmer).slice(0, 600).match(/[\u1780-\u17D3\u17DD]+/g) || []) {
      all += run.length;
      for (let i = 0; i < run.length;) {
        let n = Math.min(wordMax, run.length - i);
        for (; n > 1; n--) if (words.has(run.substr(i, n))) break;
        if ((n > 1 || words.has(run[i])) && n >= least) known += n;
        i += Math.max(1, n);
      }
    }
    return all ? known / all : 0;
  }

  /*
   * What can be said of a text, for a page to word: { kind, layout, rivals, layouts, candidates, reason }.
   *
   *   empty      nothing but spaces
   *   unicode    already Khmer Unicode: nothing to convert
   *   not-khmer  no legacy text: no Latin letters with signs among them, nor a reading the word list knows
   *   short      too short (reason "short") or too ambiguous (reason "ambiguous"): layouts of other families read it
   *              nearly as well and otherwise; more text from the same source, typed with one font, may settle it
   *   likely     one layout, "layout", and no look-alike that reads the text otherwise
   *   close      "layout", with look-alikes that read it nearly as well and nearly alike ("rivals", two at most)
   *   draft      the best reading is a draft's: its table is too weak to be sure
   *   mixed      parts of the text long enough to be read alone are in layouts of different families ("layouts"):
   *              several fonts were used
   *   unknown    legacy text that no layout reads into known words: a layout not held
   *
   * "candidates" are the layouts a menu offers first, the likeliest first. "judge" rates a reading from 0 to 1, as for
   * detect(); without one, the word list is used once data/words.js is loaded, and "unknown" is never said without a
   * judge. Only the beginning of the text is read (1,500 characters, and parts of up to 200,000 for "mixed"), so that a
   * long text costs no more than a page.
   *
   * The thresholds were weighed on the texts of the main list of the work folder on 2026-12-21 (700 texts, 675 of which
   * look like legacy text), with the word list as judge (docs/FINDINGS.md, the verdict). A rival is a layout of another
   * family within 10 % of the best score, or of the same family within 1.5 % (as detect() ranks them), whose reading
   * differs. Of the 331 texts called likely, 319 are of the layout's family; of the 265 called close, 264 are of the
   * family of a layout named. Of the texts of 60 characters or more, the best reading of the text's own family has a
   * rating under 0.3 once in 623, which is why a lower rating is called no known layout. A part is read for "mixed"
   * when its rating is 0.9 or more and no other family comes within 5 %; two parts then name two families when each
   * reads 5 % worse with the other's: one text of the 700 and none of 640 of the library's list are called mixed.
   */
  const V = { short: 20, unknown: 60, rating: 0.3, rival: 0.1, near: 0.015, alike: 0.95, candidate: 0.75, offered: 8, part: 200, parts: 4, span: 200000, sure: 0.05, scan: 5000000, samples: 400, sureLength: 150, window: 400, step: 200 };
  // How alike two readings are: 1 less the share of characters one has and the other lacks, counted as bags.
  function alike(a, b) {
    const n = new Map();
    for (const c of a) n.set(c, (n.get(c) || 0) + 1);
    for (const c of b) n.set(c, (n.get(c) || 0) - 1);
    let d = 0;
    for (const v of n.values()) d += Math.abs(v);
    return 1 - d / Math.max(1, a.length + b.length);
  }
  const familyOf = id => layouts.get(id).family;
  // Parts of a text long enough to be read alone: its lines gathered until they hold V.part characters besides spaces,
  // a few of them taken evenly from its beginning, its middle, and its end.
  function parts(text) {
    const out = [];
    let cur = "", size = 0;
    for (const line of text.slice(0, V.span).split(/\r?\n/)) {
      cur += line + "\n"; size += line.replace(/\s/g, "").length;
      if (size >= V.part) { out.push(cur); cur = ""; size = 0; }
    }
    // What is left at the end is a part of its own when it is long enough to be read alone, and joins the last otherwise.
    if (size >= V.part / 2 || !out.length) out.push(cur); else out[out.length - 1] += cur;
    if (out.length <= V.parts) return out;
    return [...Array(V.parts).keys()].map(k => out[Math.round(k * (out.length - 1) / (V.parts - 1))]);
  }
  // A part read alone, with a family well ahead of the others.
  function decisive(part, judge) {
    if (!looksLegacy(part)) return null;
    const d = detect(part.slice(0, 800), judge), top = d[0];
    if (!top || top.score <= 0 || judge && top.judged < 0.9) return null;
    const other = d.find(x => familyOf(x.id) !== familyOf(top.id));
    if (other && other.score >= top.score * (1 - V.sure)) return null;
    return { top, found: d };
  }
  function mixed(text, judge) {
    const ps = parts(text);
    if (ps.length < 2) return null;
    const read = ps.map(p => decisive(p, judge)).filter(Boolean);
    for (let i = 0; i < read.length; i++) for (let j = i + 1; j < read.length; j++) {
      const a = read[i], b = read[j], fa = familyOf(a.top.id), fb = familyOf(b.top.id);
      if (fa === fb) continue;
      // Each part reads clearly worse with the other part's family.
      const worse = (r, f) => { const x = r.found.find(y => familyOf(y.id) === f); return !x || x.score < r.top.score * (1 - V.sure); };
      if (worse(a, fb) && worse(b, fa)) return [a.top.id, b.top.id];
    }
    return null;
  }
  // Latin letters with a sign beside them, or a capital after a small letter: what a few characters of legacy text show.
  const SOME = new RegExp(BESIDE.source), hint = s => SOME.test(s) || /[a-z][A-Z]|[A-Za-z][0-9][a-z]/.test(s);
  // Where the legacy text of a text starts, which need not be its beginning (a document whose legacy part starts on its
  // fortieth page): windows of V.window characters every V.step, the last one at the end, are checked, and the first that
  // looks legacy is narrowed to the first line, from the start of the window, that shows signs of legacy text itself. A
  // text longer than V.scan is sampled at V.samples places instead, unless "whole" is asked; { at: -1, sampled } says that
  // none was found. A legacy passage shorter than about V.window characters between stretches of other text can be missed.
  function legacyStart(text, whole) {
    if (looksLegacy(text.slice(0, 4000))) return { at: 0, sampled: false };
    const n = text.length, sampled = !whole && n > V.scan, at = [];
    if (sampled) for (let k = 0; k < V.samples; k++) at.push(Math.floor(k * (n - V.window) / (V.samples - 1)));
    else { for (let p = 0; p < n - V.window; p += V.step) at.push(p); at.push(Math.max(0, n - V.window)); }
    for (const p of at) {
      if (!looksLegacy(text.slice(p, p + V.window))) continue;
      let line = text.lastIndexOf("\n", p) + 1;
      for (;;) {
        const next = text.indexOf("\n", line), own = text.slice(line, next < 0 ? line + 500 : Math.min(next, line + 500));
        if (looksLegacy(own) || hint(own) || next < 0 || next >= p + V.window) break;
        line = next + 1;
      }
      // And where it ends: the first window after it that does not look legacy, so that what detection reads is the
      // legacy passage and not the text after it.
      let end = p + V.window;
      while (end < n && looksLegacy(text.slice(end - V.step, end - V.step + V.window))) end += V.step;
      return { at: line, end, sampled };
    }
    // A caption or a heading can hide a whole line from the wider windows.
    const line = passage(text);
    return line ? { ...line, sampled } : { at: -1, sampled };
  }
  function verdict(text, judge, options) {
    text = String(text == null ? "" : text);
    if (judge === undefined) judge = words ? knownShare : null;
    const found0 = legacyStart(text, options && options.whole), from = Math.max(0, found0.at);
    if (from) text = text.slice(from);
    const head = text.slice(0, Math.min(1500, found0.end ? found0.end - from : 1500)), length = head.replace(/\s/g, "").length;
    const result = (kind, more) => Object.assign({ kind, layout: null, rivals: [], layouts: [], candidates: [], length, from }, more);
    if (!length) return result("empty");
    if (found0.at < 0 && isKhmerUnicode(text)) return result("unicode");
    const legacy = found0.at >= 0 || looksLegacy(text);
    if (!legacy && !from && text.length <= 4000) {
      const preview = utf8Misread(text, true);
      if (preview) return result("not-khmer", { utf8Preview: preview });
    }
    // A long text sampled and found with no legacy text: the reader is asked before the whole of it is read.
    if (!legacy && found0.sampled && length >= V.short) return result("sampled");
    if (!legacy && !(length < V.short && hint(head))) {
      // A text the check misses (it misses 47 of the 2,589 texts of the lists) is legacy text all the same when a
      // layout reads it into words the list knows.
      const d = judge && length >= 40 ? detect(head, judge) : [];
      if (!(d[0] && d[0].score > 0 && d[0].judged >= 0.85)) return result("not-khmer");
    }
    const found = detect(head, judge), top = found[0];
    const candidates = found.filter(d => d.score > 0 && d.score >= top.score * V.candidate).slice(0, V.offered).map(d => d.id);
    if (!candidates.length) candidates.push(top.id);
    if (length < V.short) return result("short", { reason: "short", layout: top.id, candidates });
    const parted = mixed(text, judge);
    if (parted) return result("mixed", { layouts: parted, layout: parted[0], candidates: [...new Set([...parted, ...candidates])].slice(0, V.offered) });
    if (judge && length >= V.unknown && top.judged !== null && top.judged < V.rating) return result("unknown", { candidates });
    if (top.draft) return result("draft", { layout: top.id, candidates });
    const fam = familyOf(top.id);
    const rivals = found.slice(1).filter(d => d.text !== top.text && d.score > 0 &&
      d.score >= top.score * (1 - (familyOf(d.id) === fam ? V.near : V.rival)));
    // "Very likely" needs no look-alike within the margin and enough text: one sentence of a layout reads alike in too
    // many others (a sweep of 374 one-sentence texts in every layout on 2026-12-21: 7 called very likely in another
    // family, 14 in a sibling that reads them otherwise). Shorter, it "appears to be".
    if (!rivals.length) return length >= V.sureLength ? result("likely", { layout: top.id, candidates }) : result("close", { layout: top.id, candidates });
    if (rivals.every(d => alike(d.text, top.text) >= V.alike)) {
      // Every look-alike, the likeliest first: a page names one or two, and counts more.
      const named = rivals.slice(0, V.offered - 1).map(d => d.id);
      return result("close", { layout: top.id, rivals: named, candidates: [...new Set([top.id, ...named, ...candidates])].slice(0, V.offered) });
    }
    return result("short", { reason: "ambiguous", layout: top.id, rivals: rivals.slice(0, 2).map(d => d.id), candidates });
  }

  const api = { addLayout, setModel, setSpelling, setNames, setWords, layouts, units, reorder, draw, pieces, joinLineEnds, toUnicode, toLegacy, soundness, likelihood, knownShare, looksLegacy, suggestsLegacy, isKhmerUnicode, detect, verdict, fontInfo, layoutOfFont };
  root.Khmercode = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
