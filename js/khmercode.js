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
    const back = new Map();
    for (const [c, s] of Object.entries(table)) if (!back.has(s) || c.codePointAt(0) < back.get(s).codePointAt(0)) back.set(s, c);
    layouts.set(l.id, { id: l.id, name: l.name, draft: !!l.draft, fonts: l.fonts || [], table, back, max: Math.max(1, ...Object.keys(table).map(k => k.length)) });
  }

  const isBase = u => u.length === 1 && u >= "\u1780" && u <= "\u17B3";
  const isSub = u => u.length === 2 && u[0] === COENG;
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
      if (before) vowel = before === "េ" && SPLIT[vowel] ? SPLIT[vowel] : before + (vowel === before ? "" : vowel);
      // Two subscripts at most; a third is kept as written, for the reader to see.
      after.sort((a, b) => (AFTER.includes(a) ? AFTER.indexOf(a) : 9) - (AFTER.includes(b) ? AFTER.indexOf(b) : 9));
      out.push(base + rest.join("") + ro + shifts.join("") + vowel + after.join(""));
      cur = null;
    };
    for (let i = 0; i < us.length; i++) {
      let u = us[i];
      // Above a subscript, ញ loses its lower part and is typed as ព and ា, which draw the same.
      if (u === "ព" && us[i + 1] === "ា" && us[i + 2] && isSub(us[i + 2]) && us[i + 2] !== RO) { u = "ញ"; us.splice(i + 1, 1); }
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
  // One drawing, two spellings: the subscript under ណ is ដ, and ត everywhere else, as Khmer spells it.
  // Under a vowel written above the line, both shifters are drawn like ុ and were typed as ុ: សុី is ស៊ី.
  const after = khmer => khmer.replace(/ណ\u17D2ត/gu, "ណ\u17D2ដ")
    // ឡ was often typed as ទ with a subscript ប, which draws the same and is no cluster of Khmer.
    .replace(/ទ\u17D2ប/gu, "ឡ")
    .replace(/([\u1780-\u17A2])((?:\u17D2[\u1780-\u17A2])*)(?:ុ([ិីឹឺើ])|([ិីឹឺើ])ុ)/gu, (m, c, subs, v1, v2) => "សហអ".includes(c) ? c + subs + "៊" + (v1 || v2) : "បងញនមយរលវ".includes(c) ? c + subs + "៉" + (v1 || v2) : m);
  const toUnicode = (text, layout) => after(reorder(draw(text, layout)));

  // Unicode -> legacy text: each cluster in the order of writing, then each sign as the layout's character for it.
  const UNSPLIT = { "ោ": ["េ", "ា"], "ើ": ["េ", "ី"], "ៅ": ["េ", "ៅ"], "ឿ": ["េ", "ឿ"], "ៀ": ["េ", "ៀ"] };
  function toLegacy(text, layout) {
    const L = typeof layout === "string" ? layouts.get(layout) : layout, us = units(text);
    let out = "";
    const put = s => { out += L.back.get(s) ?? (s.length > 1 ? [...s].map(c => L.back.get(c) ?? c).join("") : s); };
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
  function soundness(khmer) {
    const us = units(khmer);
    let signs = 0, bad = 0, bases = 0, vowels = 0, subs = 0, on = false;
    for (const u of us) {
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

  // Text typed with a legacy font is Latin letters and symbols that make no words, with no Khmer among them.
  function looksLegacy(text) {
    // Addresses are full of symbols and are not text.
    const plain = text.replace(/\b(?:https?:\/\/|www\.)\S+|\S+@\S+\.\S+/g, " "), t = plain.replace(/\s+/g, "");
    if (t.length < 4 || /[\u1780-\u17FF]/.test(t)) return false;
    if ((t.match(/[A-Za-z]/g) || []).length < 3) return false;
    // Symbols inside words, and capitals after small letters. Accented letters do not count: French has them too.
    const odd = (t.match(/[\u00A1-\u00BF\u00D7\u00F7\u2018-\u203A;:<>{}\[\]|\\^~`@#$%&*=]/g) || []).length;
    const mixed = (plain.match(/[a-z][A-Z]|[A-Z]{2}[a-z]|[A-Za-z][0-9;:<>{}\[\]|\\^~`@#$%&*+=]/g) || []).length;
    return (odd + mixed) / t.length > 0.12;
  }

  // The layouts a text may be in, the likeliest first: [{ id, name, score, text }]. "judge" may rate the converted text
  // from 0 to 1, for a caller that has a dictionary; without it the soundness of the spelling decides alone.
  function detect(text, judge) {
    const out = [];
    for (const L of layouts.values()) {
      const khmer = toUnicode(text, L), s = soundness(khmer);
      // The spelling model turns into a factor: 1 at -12 and above, 0 at -40 and below.
      const usual = model ? Math.max(0, Math.min(1, (likelihood(khmer) + 40) / 28)) : 1;
      // A full stop between two Khmer letters, time and again, is a layout that draws something else there.
      const dots = (khmer.match(/[\u1780-\u17D3][.\u17D4](?=[\u1780-\u17B3])/g) || []).length;
      out.push({ id: L.id, name: L.name, draft: L.draft, fonts: L.fonts.length, score: s.signs ? s.score * usual * (1 - Math.min(0.3, 3 * dots / s.signs)) * (judge ? 0.5 + 0.5 * judge(khmer) : 1) : 0, text: khmer });
    }
    // Layouts that read a text alike are told apart by how many fonts follow each.
    return out.sort((a, b) => b.score - a.score || a.draft - b.draft || b.fonts - a.fonts);
  }

  const api = { addLayout, setModel, layouts, units, reorder, draw, toUnicode, toLegacy, soundness, likelihood, looksLegacy, detect };
  root.Khmercode = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
