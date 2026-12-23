(function () {
  "use strict";
  const K = window.Khmercode, Docs = window.KhmercodeDocuments, Latin = window.KhmercodeLatin;
  const $ = id => document.getElementById(id);
  // A directory link on disk opens a file listing. Open the neighboring page itself.
  if (location.protocol === "file:") {
    for (const link of document.querySelectorAll('a[href="../khmeroman/"]')) link.setAttribute("href", "../khmeroman/index.html");
  }
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in n ? n[k] = v : n.setAttribute(k, v);
    n.append(...kids);
    return n;
  };
  const icon = (size, width, shapes) => {
    const t = document.createElement("template");
    t.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes}</svg>`;
    return t.content.firstChild;
  };
  // Khmeroman's icons.
  const ICONS = {
    done: () => icon(16, 2.25, '<polyline points="20 6 9 17 4 12"/>'),
    copy: () => icon(16, 1.75, '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    globeOff: () => icon(15, 1.75, '<path d="M10.114 4.462A14.5 14.5 0 0 1 12 2a10 10 0 0 1 9.313 13.643"/><path d="M15.557 15.556A14.5 14.5 0 0 1 12 22 10 10 0 0 1 4.929 4.929"/><path d="M15.892 10.234A14.5 14.5 0 0 0 12 2a10 10 0 0 0-3.643.687"/><path d="M17.656 12H22"/><path d="M19.071 19.071A10 10 0 0 1 12 22 14.5 14.5 0 0 1 8.44 8.45"/><path d="M2 12h10"/><path d="m2 2 20 20"/>'),
    sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
  };
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("khmercode." + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("khmercode." + k, JSON.stringify(v)); return true; } catch { return false; } }
  };
  const count = (n, one, many) => n.toLocaleString("en") + " " + (n === 1 ? one : many);
  const input = $("legacyInput"), pick = $("layoutPick"), output = $("output");
  // Reserve room for the footer even after a user resizes the field, then wraps a notice.
  const frame = input.closest(".input-resize");
  if (window.ResizeObserver) new ResizeObserver(([entry]) => {
    const size = entry.borderBoxSize?.[0]?.blockSize ?? entry.target.offsetHeight;
    frame.style.setProperty("--tail", size + "px");
  }).observe(frame.lastElementChild);
  const NAME = id => K.layouts.get(id).name;

  // ---- Theme, as in Khmeroman ----
  const root = document.documentElement;
  function showTheme(t) {
    root.setAttribute("data-theme", t);
    $("themeLabel").textContent = t === "dark" ? "Light" : "Dark";
    $("themeIcon").innerHTML = t === "dark" ? ICONS.sun : ICONS.moon;
  }
  showTheme(root.getAttribute("data-theme"));
  $("themeToggle").addEventListener("click", () => {
    const t = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    store.set("theme", t);
    showTheme(t);
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", e => { if (!store.get("theme", null)) showTheme(e.matches ? "dark" : "light"); });

  // ---- Network: nothing ever leaves the page, so the label always says Offline; its tooltip says why ----
  function showNetwork() {
    $("network").replaceChildren(ICONS.globeOff(), "Offline");
    $("network").title = navigator.onLine === false ? "No network connection: nothing can leave this page" : "Nothing you type or open leaves this page";
  }
  showNetwork();
  for (const e of ["online", "offline"]) addEventListener(e, showNetwork);

  // ---- The menu of layouts ----
  // The layouts that could match come first, set apart from the rest by a line. A browser that draws no line in a menu
  // (it drops the <hr>) gets the likeliest alone, then two labeled groups.
  const SEPARATOR = (() => {
    const d = document.createElement("div");
    d.innerHTML = "<select><option>a</option><hr><option>b</option></select>";
    return !!d.querySelector("select hr");
  })();
  const ALL = [...K.layouts.values()].sort((a, b) => a.name.localeCompare(b.name, "en"));
  // "first" is an option standing before the layouts: "Choose a layout" (not to be chosen), or "Leave as it is".
  function options(candidates, first) {
    const top = candidates.filter(id => K.layouts.has(id));
    const option = id => el("option", { value: id, textContent: NAME(id) });
    const rest = ALL.filter(L => !top.includes(L.id)).map(L => option(L.id));
    const kids = first ? [first] : [];
    if (!top.length) kids.push(...rest);
    else if (SEPARATOR) {
      // Let the closed picker ellipsize a long name without covering its arrow.
      if ("HTMLSelectedContentElement" in window) {
        kids.unshift(el("button", { type: "button" }, document.createElement("selectedcontent")));
      }
      kids.push(...top.map(option), document.createElement("hr"), ...rest);
    }
    else {
      kids.push(option(top[0]));
      if (top.length > 1) kids.push(el("optgroup", { label: "Other candidates" }, ...top.slice(1).map(option)));
      kids.push(el("optgroup", { label: "Unlikely layouts" }, ...rest));
    }
    return kids;
  }
  let offered = null;
  function fillMenu(candidates, value) {
    const key = candidates.join(" ") + (value ? "" : " -");
    if (key !== offered) {
      offered = key;
      pick.replaceChildren(...options(candidates, value ? null : el("option", { value: "", textContent: "Choose a layout", disabled: true })));
    }
    pick.value = value || "";
  }

  // ---- The verdict, in words ----
  const ISSUES = "https://github.com/VulpesNexus/khmercode/issues";
  // A name in italics. Before a tall upright sign, a colon or a full stop among them, it takes the small margin of
  // Khmeroman's .lean rule, so that its slant does not run into the sign.
  const italic = (text, upright) => el("i", { className: upright ? "lean" : "", textContent: text });
  const b = (id, upright) => italic(NAME(id), upright);
  function sentence(v) {
    const n = v.rivals.length;
    const start = v.from > 0 ? [`The legacy text starts after the first ${count(v.from, "character", "characters")}. `] : [];
    switch (v.kind) {
      case "likely": return [...start, "The text was very likely typed in ", b(v.layout), " or one of its derivatives."];
      case "close": return [...start, "The text appears to have been typed in ", b(v.layout), " or one of its derivatives. If the result looks only partly right, ",
        ...(n === 0 ? ["try other candidates in the menu below."] : n === 1 ? ["try ", b(v.rivals[0]), " in the menu below."]
          : n === 2 ? ["try ", b(v.rivals[0]), " or ", b(v.rivals[1]), " in the menu below."]
          : [`try one of the ${n} other candidate layouts in the menu below.`])];
      case "draft": return [...start, "The text may have been typed in ", b(v.layout), ", but its table is too weak to be sure."];
      case "short": return [...start, v.reason === "short" ? "This text is too short to tell which layout it uses." : "Several layouts fit this text about equally well.",
        " Add more text from the same source, typed with one legacy font."];
      case "mixed": return [...start, "Parts of this text read as ", b(v.layouts[0]), " and others as ", b(v.layouts[1], true),
        ": it was likely typed with several fonts. Pasted text carries no font names, so paste it one part at a time, or open the document itself, which keeps its fonts and is converted font by font."];
      case "unicode": return ["This text is already in Khmer Unicode: there is nothing to convert."];
      case "unknown": return [...start, "This looks like Khmer typed with a legacy font, but no layout known here reads it. If you know the font, please ",
        el("a", { href: ISSUES, target: "_blank", rel: "noopener", textContent: "open an issue" }), " with a sample of the text and the font’s name."];
      case "not-khmer":
        if (v.utf8Preview) return ["This text may have been opened with the wrong encoding. Read as UTF-8, it looks like “",
          el("bdi", { textContent: v.utf8Preview }), "”."];
        return ["No legacy Khmer could be identified in this text."];
      case "sampled": return ["The sampled text does not appear to contain legacy text. Extend the analysis to the whole document? It may take some time on a large document. ",
        Object.assign(el("button", { type: "button", className: "btn btn-sm", id: "extendBtn", textContent: "Extend the analysis" }), { onclick: () => extend() })];
      default: return [];
    }
  }
  const plain = nodes => nodes.map(n => typeof n === "string" ? n : n.textContent).join("");

  // ---- Conversion, in parts, so that a long text never holds the page ----
  // Addresses are not legacy text, and are left as they are.
  const ADDRESS = /((?:\b(?:https?:\/\/|www\.)\S+)|(?:\b[A-Za-z0-9._%+-]{1,64}@(?:[A-Za-z0-9-]{1,63}\.){1,8}[A-Za-z]{2,24}(?![^\s.,;:!?)\]}»”"'>])))/g;
  const PART = 40000, MARKS = 3000;
  // Parts of about PART characters, cut at the end of a line where there is one, otherwise at a space.
  function parts(text) {
    const out = [];
    for (let i = 0; i < text.length;) {
      let j = Math.min(text.length, i + PART);
      if (j < text.length) {
        const line = text.lastIndexOf("\n", j), space = text.lastIndexOf(" ", j);
        j = line > i ? line + 1 : space > i ? space + 1 : j;
      }
      out.push(text.slice(i, j));
      i = j;
    }
    return out;
  }
  // What the layout has no sign for stays as it was, and is counted: any character but a space, Khmer, or a sign the
  // table gives (an apostrophe a layout has no key for, too).
  const made = new Map();
  function producedBy(id) {
    if (!made.has(id)) made.set(id, new Set(Object.values(K.layouts.get(id).table).join("")));
    return made.get(id);
  }
  const leftOver = (c, signs) => !/[\s\u1780-\u17FF\u19E0-\u19FF\u200B-\u200D\u2060\uFEFF]/.test(c) && !signs.has(c);
  // Khmer Unicode among legacy text (a quotation pasted into it) is left as it is: a run of Khmer letters, with the
  // spaces between them.
  const UNICODE_RUN = /([\u1780-\u17FF\u19E0-\u19FF](?:[\u1780-\u17FF\u19E0-\u19FF\u200B-\u200D]|\s+(?=[\u1780-\u17FF\u19E0-\u19FF]))*)/;
  // The notes are what the log keeps of the lines under the Khmer.
  let job = 0, converted = "", keepLatin = true, notes = [];
  const SHOWN = 200000;
  // The text cut where it is left in Latin letters: [text, true] for a passage left so.
  function latinCuts(text, id) {
    if (!keepLatin) return [[text, false]];
    const out = [];
    let at = 0;
    for (const [s, e] of Latin.passages(K, text, id)) { if (s > at) out.push([text.slice(at, s), false]); out.push([text.slice(s, e), true]); at = e; }
    if (at < text.length || !out.length) out.push([text.slice(at), false]);
    return out;
  }
  // While a conversion or a document is in hand, nothing can be copied or saved: what would be is not ready.
  function busy(on, what) {
    $("copyBtn").disabled = $("saveBtn").disabled = $("saveTextBtn").disabled = on;
    if (on) $("outputPanel").setAttribute("aria-busy", "true"); else $("outputPanel").removeAttribute("aria-busy");
    if (on && what) { $("leftNote").hidden = false; $("leftNote").textContent = what; }
  }
  // A file refused or closed ends its own reading. It must not release a conversion still in hand.
  let converting = false, saving = null;
  const release = () => { if (!converting && !(saving && saving === doc)) busy(false); };
  const settled = () => { converting = false; busy(false); };
  async function convert(text, id) {
    converting = true;
    const mine = ++job, signs = producedBy(id), frag = document.createDocumentFragment();
    const t0 = performance.now();
    let out = "", left = 0, marks = 0, latin = 0, shown = 0;
    // Only the beginning of a very long result is shown: laying out ten million characters held the page for 2.4 s
    // (2026-12-21). Copy and Save give the whole text.
    const show = (node, length) => {
      if (shown >= SHOWN) return;
      if (typeof node === "string" && shown + node.length > SHOWN) node = node.slice(0, SHOWN - shown);
      frag.append(node); shown += typeof node === "string" ? node.length : length;
    };
    const report = { lostBytes: 0, controls: 0, loneSigns: 0, invalidClusters: 0, doubledKeys: 0, twins: new Set() };
    busy(true, text.length > 200000 ? "Converting…" : "");
    const ps = parts(text);
    for (let k = 0; k < ps.length; k++) {
      if (k) { await new Promise(r => setTimeout(r)); if (mine !== job) return; }
      for (const [cut, kept] of latinCuts(ps[k], id)) {
        if (kept) { latin++; out += cut; show(el("span", { className: "is-latin", textContent: cut }), cut.length); continue; }
        const pieces = cut.split(ADDRESS);
        for (let i = 0; i < pieces.length; i++) {
          if (i % 2) { out += pieces[i]; show(pieces[i]); continue; }
          const runs = pieces[i].split(UNICODE_RUN);
          for (let u = 0; u < runs.length; u++) {
            if (u % 2) { out += runs[u]; show(runs[u]); continue; }
            const rep = {}, piece = K.toUnicode(runs[u], id, rep);
            for (const k of ["lostBytes", "controls", "loneSigns", "invalidClusters", "doubledKeys"]) report[k] += rep[k] || 0;
            if (rep.macTwin) report.twins.add(rep.macTwin);
            out += piece;
            let from = 0;
            for (let c = 0; c < piece.length; c++) {
              if (!leftOver(piece[c], signs)) continue;
              left++;
              if (marks >= MARKS) continue;
              if (c > from) show(piece.slice(from, c));
              show(el("span", { className: "is-left", textContent: piece[c] }), 1);
              marks++; from = c + 1;
            }
            if (from < piece.length) show(piece.slice(from));
          }
        }
      }
    }
    if (mine !== job) return;
    converted = out;
    output.replaceChildren(frag);
    output.scrollTop = 0;
    showNotes(left, latin, report, out.length > shown ? out.length : 0);
    settled();
    window.khmercodeLastConversion = { characters: text.length, ms: Math.round(performance.now() - t0), parts: ps.length, left, latin };
  }

  // What was left as it was, under the frame: characters no sign is known for, and passages left in Latin letters,
  // which a button converts too.
  // What the converter says of the text, where it is not nothing: one sentence each, worded by its number.
  const REPORT = {
    lostBytes: n => `${count(n, "character was", "characters were")} lost in copying and ${n === 1 ? "shows" : "show"} as �: the ${n === 1 ? "sign it stood for is" : "signs they stood for are"} gone.`,
    controls: n => `${count(n, "control character was", "control characters were")} found: the codes of the text were lost on the way, as when it is copied out of some PDFs.`,
    loneSigns: n => `${count(n, "sign stands", "signs stand")} with no letter before ${n === 1 ? "it" : "them"}: a word may have been cut by a space or a line break.`,
    invalidClusters: n => `${count(n, "cluster holds", "clusters hold")} two vowels on one letter, or three subscripts, and ${n === 1 ? "is" : "are"} kept as typed.`,
    doubledKeys: n => `${count(n, "key was", "keys were")} typed twice in a row and read once.`
  };
  function showNotes(left, latin, report, cut = 0) {
    const lines = [];
    const shown = [];
    if (cut) shown.push(el("span", { textContent: `The first ${SHOWN.toLocaleString("en-US")} characters are shown. You can copy all ${cut.toLocaleString("en-US")}.` }));
    if (report) {
      for (const [k, say] of Object.entries(REPORT)) if (report[k]) lines.push(el("span", { textContent: say(report[k]) }));
      for (const id of report.twins) lines.push(el("span", {}, "The text holds characters only a Macintosh gives: it was read with ", italic(NAME(id)), "."));
    }
    if (left) lines.push(el("span", { textContent: `${count(left, "character", "characters")} ${left === 1 ? "was" : "were"} left as ${left === 1 ? "it was" : "they were"}, underlined with dots: the layout has no Khmer sign for ${left === 1 ? "it" : "them"}.` }));
    if (latin) lines.push(el("span", { textContent: `${count(latin, "passage was", "passages were")} left in Latin letters, underlined with dots: ${latin === 1 ? "it reads" : "they read"} as ordinary Latin writing and not as Khmer.` }));
    // A saved file has no underlines, and all of the text.
    notes = lines.map(l => l.textContent.replace(", underlined with dots", ""));
    lines.unshift(...shown);
    if (latin) lines.push(Object.assign(el("button", { type: "button", className: "btn btn-sm", id: "convertLatin", textContent: latin === 1 ? "Convert it too" : "Convert them too" }), { onclick: () => { keepLatin = false; render(); $("copyBtn").focus({ preventScroll: true }); } }));
    $("leftNote").hidden = !lines.length;
    $("leftNote").replaceChildren(...lines.flatMap((l, i) => i ? [" ", l] : [l]));
  }

  // ---- Examples: one line each ----
  // Limon: Article 5 of the Constitution of Cambodia, "The official language and script are Khmer", key for key as a
  // document in Limon S1 types it. The other two are lines composed for the page, typed by the converter.
  const EXAMPLES = [
    ["limon", "Limon", null, "Pasa nig GkSrEdleRbICapøÚvkar KWPasa nigGkSrExµr ."],
    ["khek", "Khek", "ពេលព្រឹកម្ដាយរបស់ខ្ញុំទៅផ្សារដើម្បីទិញបន្លែ ត្រី និងសាច់សម្រាប់អាហារថ្ងៃត្រង់។"],
    ["fk", "FK", "ទន្លេមេគង្គហូរកាត់ប្រទេសកម្ពុជាពីខាងជើងទៅខាងត្បូង ហើយផ្ដល់ត្រីដល់អ្នកភូមិ។"]
  ];
  function showEmpty(kind) {
    const box = $("outputEmpty");
    if (kind === "empty") {
      // Khmeroman's empty state: a sentence, then the examples on a row of their own.
      box.replaceChildren(el("p", { textContent: "Paste legacy text above or open a document to convert it, or try text typed in one of these:" }),
        el("div", { className: "example-row" },
          ...EXAMPLES.map(([id, name, khmer, typed]) => {
            const b = el("button", { type: "button", className: "btn btn-sm btn-ghost", textContent: name });
            b.addEventListener("click", () => { if (!closeDocument(false)) return; input.value = typed || K.toLegacy(khmer, id); replaced = true; update(); input.focus(); });
            return b;
          })));
    } else box.replaceChildren(el("p", { textContent: kind === "unicode" ? "Nothing to convert." :
      kind === "encoding" ? "Try reopening the original file as UTF-8, then paste the text again." :
      "Nothing converted. Choose a layout to convert the text anyway." }));
  }

  // ---- The page follows the text ----
  // A layout chosen by hand is kept while the menu offers it, which it does as long as the text is the same text: it is
  // dropped when the text is cleared, or replaced whole by a paste, a drop, an example, or a document.
  let chosen = "", replaced = false, verdict = null, timer = 0, spoken = "", speakTimer = 0, whole = false;
  const CONVERTS = new Set(["likely", "close", "draft", "short", "mixed"]);
  input.addEventListener("beforeinput", e => {
    if (/^insertFrom|^insertReplacement/.test(e.inputType) && input.selectionStart === 0 && input.selectionEnd === input.value.length) replaced = true;
  });
  input.addEventListener("input", () => {
    $("clearBtn").hidden = !!doc || !input.value;
    clearTimeout(timer);
    // A long text waits a little longer for the typing to stop.
    timer = setTimeout(update, input.value.length > 50000 ? 400 : 150);
  });
  // "Extend the analysis": the whole text is looked through, a slice at a time, the page free in between; then the
  // passage found is judged as the verdict judges one.
  async function extend() {
    const text = input.value, mine = ++job, W = 400, S = 200;
    converting = true;
    busy(true, "Reading the whole text…");
    let at = -1;
    for (let p = 0; p < text.length && at < 0; p += S) {
      if (K.looksLegacy(text.slice(p, p + W))) at = p;
      if (p % (S * 2000) === 0) { await new Promise(r => setTimeout(r)); if (mine !== job) return; }
    }
    settled();
    whole = true;
    // Nothing found: the verdict of the beginning, which says what the text is instead.
    verdict = at < 0 ? K.verdict(text.slice(0, 4000)) : K.verdict(text.slice(at));
    if (at >= 0) verdict.from = at + (verdict.from || 0);
    render();
  }
  function update() {
    clearTimeout(timer);
    const text = input.value;
    $("clearBtn").hidden = !!doc || !text;
    // A new text is judged anew: by its sample, its Latin passages kept, its layout not chosen.
    if (replaced || !text.trim()) { chosen = ""; whole = false; keepLatin = true; }
    replaced = false;
    // Latin passages near the start are set aside before the layout is judged (docs/FINDINGS.md, Latin among legacy
    // text); a text of more than 200,000 characters is judged as it is.
    verdict = keepLatin && text.length <= 200000 ? Latin.verdict(K, text) : K.verdict(text);
    render();
  }
  function render() {
    if (docMode()) return renderDocument();
    $("importText").hidden = true;
    output.hidden = false;
    $("docSummary").hidden = $("docReview").hidden = $("retryPassage").hidden = $("logLine").hidden = true;
    const v = verdict, words = sentence(v);
    $("verdict").hidden = !words.length;
    $("verdict").replaceChildren(...words);
    $("layoutBar").hidden = v.kind === "empty";
    const value = chosen || (CONVERTS.has(v.kind) ? v.layout : "");
    fillMenu(v.candidates, value);
    $("outputRow").hidden = !value;
    $("outputEmpty").hidden = !!value;
    $("logLine").hidden = !doc || !value;
    sayLog("");
    if (value) convert(input.value, value);
    else { job++; settled(); converted = ""; output.replaceChildren(); $("leftNote").hidden = true; showEmpty(v.utf8Preview ? "encoding" : v.kind); }
    // Spoken once the typing stops, and only when what is said changes.
    clearTimeout(speakTimer);
    const say = plain(words);
    speakTimer = setTimeout(() => { if (say !== spoken) $("verdictLive").textContent = spoken = say; }, 900);
  }
  pick.addEventListener("change", () => { chosen = pick.value; render(); });
  $("clearBtn").addEventListener("click", () => { if (!closeDocument(false)) return; input.value = ""; update(); input.focus(); });
  // Never offer a stale download during the debounce between input and conversion.
  input.addEventListener("input", e => {
    ++opening;
    if (doc && !docMode()) doc.inputEdited = true;
    if (docMode() && !closeDocument(false)) {
      input.value = "";
      e.stopImmediatePropagation();
      $("importText").focus();
    } else { ++job; converting = true; busy(true); message(""); }
  }, true);
  $("importText").addEventListener("input", () => {
    if (!docMode() || !doc.structured.importOnly) return;
    ++opening;
    release();
    message("");
    converted = $("importText").value;
    doc.edited = true;
    sayPDF();
  });

  // ---- Copy and save ----
  let copyTimer;
  function copyLabel(copied = false) {
    const button = $("copyBtn");
    button.classList.toggle("copied", copied);
    button.replaceChildren(doc ? (copied ? "Copied" : "Copy to clipboard") : copied ? ICONS.done() : ICONS.copy());
    button.title = copied ? "Copied" : "Copy";
    button.setAttribute("aria-label", copied ? "Copied" : "Copy to clipboard");
  }
  async function copyText(button) {
    const owner = doc, text = converted;
    let ok = true;
    try { await navigator.clipboard.writeText(text); }
    catch {
      const t = el("textarea", { value: text });
      document.body.append(t); t.select();
      ok = document.execCommand("copy");
      t.remove();
    }
    if (doc !== owner || text !== converted) return;
    clearTimeout(copyTimer);
    copyLabel(ok);
    button.title = ok ? "Copied" : "The browser refused to copy";
    $("status").textContent = ok ? "Khmer text copied." : "The browser refused to copy. Select the text and copy it by hand.";
    copyTimer = setTimeout(copyLabel, 1400);
  }
  $("copyBtn").addEventListener("click", () => copyText($("copyBtn")));
  $("saveTextBtn").addEventListener("click", saveText);
  const MIME = { pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", odt: "application/vnd.oasis.opendocument.text", rtf: "application/rtf",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", ppt: "application/vnd.ms-powerpoint" };
  function download(data, name, type) {
    const a = el("a", { href: URL.createObjectURL(new Blob([data], { type })), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    $("status").textContent = `Saved as ${name}.`;
  }
  // The log is on unless it was turned off, which the page remembers as it does the theme.
  const logBox = $("logBox");
  logBox.checked = store.get("log", true);
  logBox.addEventListener("change", () => store.set("log", logBox.checked));
  // What the verdict on a plain text warns of: without the advice on using the page, and without the words of the text.
  function warned(v) {
    const start = v.from > 0 ? [`The legacy text starts after the first ${count(v.from, "character", "characters")}.`] : [];
    const why = {
      draft: () => `The text may have been typed in ${NAME(v.layout)}, but its table is too weak to be sure.`,
      short: () => v.reason === "short" ? "This text is too short to tell which layout it uses." : "Several layouts fit this text about equally well.",
      mixed: () => `Parts of this text read as ${NAME(v.layouts[0])} and others as ${NAME(v.layouts[1])}: it was likely typed with several fonts.`,
      unicode: () => "This text is already in Khmer Unicode.",
      unknown: () => "This looks like Khmer typed with a legacy font, but no layout known here reads it.",
      "not-khmer": () => v.utf8Preview ? "This text may have been opened with the wrong encoding." : "No legacy Khmer could be identified in this text.",
      sampled: () => "The sampled text does not appear to contain legacy text."
    }[v.kind];
    return why ? [...start, why()] : start;
  }
  function logOf(saved) {
    const d = doc.structured, fonts = [];
    if (d) {
      for (const f of d.fonts) fonts.push({ name: f.name || "No font named", chars: f.chars, layout: f.layout && NAME(f.layout), sure: sureness(f, true) });
      // The reader of a PDF settles some runs itself, and the list of fonts leaves them out.
      const own = new Map();
      for (const p of d.pieces) if (p.fixed && p.font && !d.fonts.some(f => f.name === p.font)) {
        const f = own.get(p.font) || own.set(p.font, { name: p.font, chars: 0, sure: p.mode ? "Read from the glyphs of the PDF." : "Already Unicode: left as it is." }).get(p.font);
        f.chars += p.text.length;
      }
      fonts.push(...own.values());
    } else {
      const f = { decision: verdict, layout: pick.value, byHand: !!chosen };
      fonts.push({ layout: NAME(f.layout), sure: verdict.kind === "mixed" && !chosen ? "Several layouts in this text: unsure." : sureness(f, true) });
    }
    return window.KhmercodeExport.log({
      file: doc.name, encoding: doc.encoding, saved, date: new Date(), version: $("version").textContent, notes: d ? notes : [...warned(verdict), ...notes], fonts,
      edited: d ? !!d.importOnly && converted !== doc.fresh : input.value !== doc.fresh
    });
  }
  const savedName = end => doc.name.replace(/(\.[^.]+)?$/, "-unicode" + end);
  function saveText() {
    if (!doc || $("saveBtn").disabled) return;
    const name = savedName(".txt");
    download("\uFEFF" + (logBox.checked ? window.KhmercodeExport.append(converted, logOf(name)) : converted), name, "text/plain;charset=utf-8");
    doc.edited = false; doc.kept = input.value;
  }
  // A PDF with legacy text, or with edits, is saved as its own pages with Khmer Unicode under them (js/pdf-write.js).
  // Otherwise there is nothing to correct, and its text can be printed.
  const corrects = () => doc.structured.format === "pdf" && (doc.structured.correctable() || converted !== doc.fresh);
  function sayPDF() {
    if (doc.structured.format !== "pdf") return;
    $("saveBtn").title = corrects() ? "Keep the pages as they look, with Khmer Unicode under them to search and copy"
      : "Choose Save as PDF in the print dialog. Only the text is included.";
    sayLog(corrects() ? "PDF" : "");
  }
  // The label stays short, to share a line with the notes. Its tooltip says where the log goes.
  function sayLog(zipped) {
    $("logLine").title = "The log lists warnings, fonts, and layouts. In saved or printed text it follows the text." + (zipped ? ` The ${zipped} and its log come in one ZIP file.` : "");
  }
  function printText() {
    try { window.KhmercodeExport.printPDF(converted, logBox.checked && logOf()); }
    catch { message("Printing is unavailable. Save the text instead."); }
  }
  function refusedPDF(why) {
    const say = why === "encrypted" ? "This PDF is encrypted, so its pages cannot be corrected here."
      : why === "browser" ? "This browser cannot correct the pages of a PDF. Try a newer one."
      : "The pages of this PDF could not be corrected safely, so no copy was saved.";
    $("leftNote").hidden = false;
    $("leftNote").replaceChildren(say + " You can save the text, or print it as a PDF of its own. ",
      Object.assign(el("button", { type: "button", className: "btn btn-sm", id: "printTextBtn", textContent: "Print the text" }), { onclick: printText }));
    $("status").textContent = say;
  }
  $("saveBtn").addEventListener("click", async () => {
    if (!doc) return;
    if (!docMode()) return saveText();
    if (saving === doc) return;
    const owner = saving = doc, d = owner.structured, text = converted;
    const kind = d.format, exporter = window.KhmercodeExport;
    if (kind === "pdf" && !corrects()) { saving = null; return printText(); }
    const button = $("saveBtn");
    // The layouts hold still while the file is made, and the log is of what is being saved.
    const menus = [...$("docFonts").querySelectorAll("select")];
    button.disabled = $("saveTextBtn").disabled = true;
    for (const m of menus) m.disabled = true;
    $("importText").readOnly = true;
    if ($("printTextBtn")) $("leftNote").hidden = true;
    const slow = setTimeout(() => { if (doc !== owner) return; $("status").textContent = "Preparing the file…"; button.setAttribute("aria-busy", "true"); button.textContent = "Preparing…"; }, 500), said = button.textContent;
    try {
      const ext = kind === "doc" ? "docx" : kind;
      const name = d.importOnly ? d.outputName.replace(/\.txt$/, "." + ext) : d.outputName;
      const log = logBox.checked && logOf(name);
      const bytes = kind === "pdf" ? await d.correct(text === owner.fresh ? undefined : text) : !d.importOnly ? await d.write() : kind === "doc" ? await exporter.word(text) : exporter.web(text, kind === "xhtml");
      if (doc !== owner) return message(`${name} was not saved: its document was closed first.`);
      if (converted !== text) return;
      if (log) {
        // One file a click: Chromium asks before a page saves a second one, and where that is refused it drops every
        // later save of the tab, the document's too, and the page is not told (Edge, 2026-12-23).
        const zip = await window.KhmercodeZip.make([[name, bytes, ["docx", "pptx", "odt", "pdf"].includes(ext)], [savedName("-log.txt"), "\uFEFF" + log]], new Date());
        if (doc !== owner) return message(`${name} was not saved: its document was closed first.`);
        if (converted !== text) return;
        download(zip, savedName(".zip"), "application/zip");
      } else download(bytes, name, MIME[ext] || (kind === "html" ? "text/html;charset=utf-8" : "application/xhtml+xml;charset=utf-8"));
      doc.edited = false;
    } catch (e) {
      if (doc === owner && kind === "pdf") refusedPDF(e.kind);
      else if (doc === owner) message("The document could not be saved. Copy the text instead.");
    } finally {
      clearTimeout(slow);
      if (saving === owner) saving = null;
      if (doc === owner) { button.textContent = said; button.removeAttribute("aria-busy"); $("importText").readOnly = false; }
      for (const m of menus) m.disabled = false;
      if (doc === owner) button.disabled = $("saveTextBtn").disabled = false;
    }
  });

  // ---- Documents ----
  // Text goes into the frame, so it is held to 10 MB; a document is read in the page alone.
  const LIMIT = 10 * 1024 * 1024, DOC_LIMIT = 50 * 1024 * 1024;
  const docMode = () => !!(doc && doc.structured);
  const zone = $("dropZone"), files = $("fileInput");
  let doc = null, opening = 0;
  // A message about a document, its name and the file names in it set in italics, as the page sets file names.
  let naming = "";
  // Only link the instruction, never a file name or any part of a document.
  function withOCR(text) {
    return text.split(/(\bOCR\b|\bReview layouts\b)/).map(s => {
      if (s === "Review layouts") return el("i", { textContent: s });
      if (s !== "OCR") return s;
      const link = $("ocrLink").cloneNode(true);
      link.removeAttribute("id");
      return link;
    });
  }
  function message(text) {
    const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(${naming ? esc(naming) + "|" : ""}\\.(?:docx|doc|pptx|ppt|odt|txt)\\b)`, "g");
    const parts = text ? text.split(re) : [];
    $("documentMessage").replaceChildren(...parts.flatMap((t, i) => i % 2 ? italic(t, /^[:)!?”’"']/.test(parts[i + 1] || "")) : withOCR(t)).filter(t => t !== ""));
  }
  const size = n => n >= 1024 * 1024 ? (n / 1024 / 1024).toLocaleString("en", { maximumFractionDigits: 1 }) + " MB" : Math.ceil(n / 1024).toLocaleString("en") + " KB";
  // Formats that are not plain text, by their first bytes, or by their name where the bytes say nothing.
  const starts = (b, ...xs) => xs.every((x, i) => b[i] === x);
  function format(b, name) {
    const ext = (name.match(/\.([^.]+)$/) || [])[1]?.toLowerCase() || "";
    const BY_NAME = { docx: "a Word document", doc: "a Word document", odt: "an OpenDocument text", rtf: "a Rich Text document", pdf: "a PDF", xlsx: "a spreadsheet", xls: "a spreadsheet", ods: "a spreadsheet", odp: "a presentation", key: "a presentation", epub: "an e-book", htm: "a web page", html: "a web page" };
    if (starts(b, 0x25, 0x50, 0x44, 0x46)) return "a PDF";
    if (starts(b, 0x50, 0x4B, 0x03, 0x04)) return BY_NAME[ext] || "a ZIP archive";
    if (starts(b, 0xD0, 0xCF, 0x11, 0xE0)) return BY_NAME[ext] || "an Office document";
    if (starts(b, 0x7B, 0x5C, 0x72, 0x74, 0x66)) return "a Rich Text document";
    if (starts(b, 0x89, 0x50, 0x4E, 0x47) || starts(b, 0xFF, 0xD8, 0xFF) || starts(b, 0x47, 0x49, 0x46, 0x38) || starts(b, 0x52, 0x49, 0x46, 0x46) && starts(b.subarray(8), 0x57, 0x45, 0x42, 0x50)) return "an image";
    return BY_NAME[ext] || null;
  }
  // UTF-8 or UTF-16 by their marks; UTF-8 where the bytes are UTF-8; otherwise Windows-1252, the code page legacy Khmer
  // text was saved in on Windows, and given by its bytes when it was made on a Macintosh. Null when it is no text.
  function decode(b) {
    let text, encoding;
    if (starts(b, 0xEF, 0xBB, 0xBF)) [text, encoding] = [new TextDecoder("utf-8").decode(b.subarray(3)), "UTF-8"];
    else if (starts(b, 0xFF, 0xFE)) [text, encoding] = [new TextDecoder("utf-16le").decode(b.subarray(2)), "UTF-16"];
    else if (starts(b, 0xFE, 0xFF)) [text, encoding] = [new TextDecoder("utf-16be").decode(b.subarray(2)), "UTF-16"];
    else {
      let even = 0, odd = 0;
      for (let i = 0; i < b.length; i++) if (!b[i]) i % 2 ? odd++ : even++;
      // UTF-16 without its mark: a zero in every other byte, as Latin letters are.
      if (odd > b.length * 0.3 && even < b.length * 0.02) [text, encoding] = [new TextDecoder("utf-16le").decode(b), "UTF-16"];
      else if (even > b.length * 0.3 && odd < b.length * 0.02) [text, encoding] = [new TextDecoder("utf-16be").decode(b), "UTF-16"];
      else if (even + odd) return null;
      else {
        try { [text, encoding] = [new TextDecoder("utf-8", { fatal: true }).decode(b), "UTF-8"]; }
        catch { [text, encoding] = [new TextDecoder("windows-1252").decode(b), "Windows-1252"]; }
      }
    }
    // Text has few control characters besides tabs and line ends.
    const controls = (text.match(/[\x00-\x08\x0B\x0E-\x1F\x7F]/g) || []).length;
    return controls > Math.max(2, text.length * 0.005) ? null : { text, encoding };
  }
  const FORMAT = { pdf: "PDF", html: "HTML", xhtml: "XHTML", doc: "Word 97–2003", docx: "A Word document", ppt: "PowerPoint 97–2003", pptx: "A PowerPoint presentation", odt: "An OpenDocument text", rtf: "An RTF document" };
  function formats() {
    return ["PDF, HTML, XHTML, DOC, DOCX, PPT, PPTX, ODT, RTF, or plain text."];
  }
  function showDocument() {
    // Release the previous font menus and the document held by their callbacks.
    if (summaryFor && summaryFor !== doc?.structured) {
      summaryFor = null;
      $("docFonts").replaceChildren();
      $("docLine").textContent = "";
      $("importText").value = "";
      output.replaceChildren();
    }
    $("textCard").classList.toggle("has-document", docMode());
    $("documentTitle").hidden = !docMode();
    input.labels[0].hidden = docMode();
    $("outputRow").classList.toggle("direct", !doc);
    clearTimeout(copyTimer);
    copyLabel();
    zone.classList.toggle("has-file", !!doc);
    if (doc) $("dropLead").replaceChildren(italic(doc.name));
    else $("dropLead").replaceChildren(el("span", { className: "drop-point", textContent: "You can also drop a document or click to browse:" }), el("span", { className: "drop-tap", textContent: "Open a document:" }));
    const what = !doc ? null : docMode() ? FORMAT[doc.structured.format] + (doc.structured.pages ?
      ` (${count(doc.structured.pages, "page", "pages")}).` : doc.structured.slides ? ` (${count(doc.structured.slides, "slide", "slides")}).` : ` (${count(doc.structured.fonts.length, "font", "fonts")}).`) : `${count(doc.characters, "character", "characters")} (read as ${doc.encoding}).`;
    $("dropMeta").hidden = !doc;
    $("dropMeta").textContent = what || "";
    if (doc) $("dropFormats").replaceChildren(el("span", { className: "drop-point", textContent: "Drop or click to open another document." }), el("span", { className: "drop-tap", textContent: "Tap to open another document." }));
    else $("dropFormats").replaceChildren(...formats());
    $("closeDocument").hidden = !doc;
    $("saveBtn").hidden = !doc;
    $("saveTextBtn").hidden = !docMode();
    if (!doc) $("logLine").hidden = true;
    $("saveBtn").textContent = "Save as text";
    for (const a of ["title", "aria-busy"]) $("saveBtn").removeAttribute(a);
  }
  // Edits to an opened file that have not been saved.
  const edited = () => !!doc && (docMode() ? !!doc.edited : input.value !== (doc.kept ?? doc.fresh));
  addEventListener("beforeunload", e => { if (edited()) e.preventDefault(); });
  function discardEdits() {
    return !edited() || confirm(docMode() ? "Discard your edits to the extracted text?" : "Discard your edits to this text?");
  }
  function closeDocument(clear = true) {
    if (!discardEdits()) return false;
    ++opening;
    release();
    $("importText").value = "";
    if (!doc) return true;
    const was = docMode();
    doc = null; showDocument(); message("");
    if (clear || was) { if (clear) input.value = ""; update(); }
    return true;
  }
  // A failed replacement must not leave the previous file ready to download.
  // Preserve drafts and explain why the previous file is still visible.
  function failedImport(text) {
    if (doc?.edited || doc?.inputEdited) {
      $("leftNote").hidden = true;
      return message(text + " Your edits to the previous document are still open.");
    }
    if (doc) closeDocument();
    message(text);
  }
  // A folder or batch never selects a replacement document.
  function rejectedDrop(text) {
    ++opening;
    release();
    message(text + (doc ? " The current document is still open." : ""));
  }
  async function open(list) {
    if (!list || !list.length) return;
    if (list.length > 1) { naming = ""; return rejectedDrop("Drop one document at a time."); }
    const ticket = ++opening;
    message(""); release();
    const file = list[0], name = file.name || "The file";
    naming = file.name || "";
    if (file.size > DOC_LIMIT) return failedImport(`${name} is too large (${size(file.size)}). The page reads documents of up to 50 MB, and text files of up to 10 MB.`);
    let bytes;
    try { bytes = new Uint8Array(await file.arrayBuffer()); }
    catch { if (ticket === opening) failedImport(`${name} could not be read. It may have been moved or deleted, or another program may be holding it.`); return; }
    if (ticket !== opening) return;
    if (!bytes.length) return failedImport(`${name} is empty.`);
    const kind = Docs.kindOf(bytes, name);
    if (kind === "password") return failedImport(`${name} is protected by a password. Remove the password in the program that made it, save it, and open the copy here.`);
    if (Docs.imports.has(kind) || ["docx", "pptx", "ppt", "odt", "rtf"].includes(kind)) return openDocument(bytes, name, ticket);
    const other = format(bytes, name) || (kind !== "text" ? "an unsupported file" : "");
    if (other) return failedImport(`${name} is ${other}. Open a PDF, HTML, XHTML, DOC, DOCX, PPT, PPTX, ODT, RTF, or plain text file.`);
    if (file.size > LIMIT) return failedImport(`${name} is too large (${size(file.size)}). The page reads text files of up to 10 MB.`);
    const read = decode(bytes);
    if (!read) return failedImport(`${name} does not look like a text file. Open a plain text (.txt) file.`);
    if (!read.text.trim()) return failedImport(`${name} holds only spaces and line breaks.`);
    if (!discardEdits()) return;
    doc = { name, encoding: read.encoding, characters: read.text.length };
    input.value = read.text; replaced = true;
    doc.fresh = input.value;
    showDocument();
    update();
    $("status").textContent = `${name} opened.`;
  }
  // A structured document replaces the writing area until closed.
  async function openDocument(bytes, name, ticket) {
    let d;
    busy(true); message("Reading the document…");
    try { d = await Docs.open(K, bytes, name, decode); }
    catch (e) {
      if (ticket !== opening) return;
      const kind = e && e.kind;
      release();
      if (kind === "scan") return failedImport(`No text could be extracted from ${name}. For a scan, run OCR first.`);
      if (kind === "nottext") return failedImport(`No readable text was found in ${name}.`);
      if (kind === "limit") return failedImport(`${name} is too complex to read here. Try a smaller section.`);
      if (kind === "browser") return failedImport("This browser cannot open this kind of document. Try a current version of Chrome, Edge, Firefox, or Safari.");
      if (kind === "library") return failedImport("The local document reader is missing. Restore the page files and try again.");
      if (kind === "unsupported") return failedImport(e.format === "doc" ? `This Word file cannot be read. Save a copy of ${name} as .docx.` : e.format === "ppt" ? `This PowerPoint file cannot be read. Save a copy of ${name} as .pptx.`
        : e.format === "ppt95" ? `${name} is from PowerPoint 95, which this page cannot read. Open it in LibreOffice and save a copy as .pptx.` : `This version of ${name} is unsupported. Try a UTF-8 text copy.`);
      return failedImport(kind === "password" ? `${name} is protected by a password. Remove the password in the program that made it, save it, and open the copy here.`
        : `${name} could not be read: the file is damaged, or is not what its name says.`);
    }
    if (ticket !== opening) return;
    release(); message("");
    if (!discardEdits()) return;
    clearTimeout(timer);
    doc = { name, structured: d };
    input.value = ""; $("clearBtn").hidden = true; chosen = "";
    showDocument();
    await renderDocument();
    if (ticket === opening && doc?.structured === d) {
      const panel = $("outputPanel");
      if ($("outputRow").getBoundingClientRect().top > innerHeight - 100) panel.scrollIntoView({ block: "start" });
    }
  }
  // How sure the layout of a font is, in a few words. The log names the look-alikes, having no menu.
  function sureness(f, log) {
    if (f.byHand) return f.layout ? "Chosen by hand." : "Left as it is (by hand).";
    const d = f.decision;
    if (f.category === "modern-khmer") return "A Unicode font: left as it is.";
    if (!f.layout && d.kind === "unconfirmed" && f.category !== "possible-legacy") return "Not legacy text: left as it is.";
    return {
      named: "Named by the font.", candidates: "Its name stands for several layouts; its text chose this one.", likely: "Very likely (by its text).",
      close: "Likely (by its text)." + (!log ? " Look-alikes are in the menu." : d.rivals?.length ? ` Look-alikes: ${d.rivals.map(NAME).join("; ")}.` : ""), draft: "A draft’s table: unsure.", mixed: "Several layouts in this font: unsure.",
      unconfirmed: "Uncertain font. Left as it is.",
      short: d.reason === "short" ? "Too little text to be sure." : "Several layouts fit about equally well.",
      unicode: "Already Unicode: left as it is.", "not-khmer": "Not legacy text: left as it is.", empty: "No text.", unknown: "No known layout: left as it is."
    }[d.kind] || "Left as it is.";
  }
  let summaryFor = null;
  async function renderDocument() {
    const d = doc.structured, used = d.fonts.filter(f => f.layout).length;
    $("verdict").hidden = $("layoutBar").hidden = true;
    if (summaryFor !== d) {
      summaryFor = d;
      $("docReview").open = false;
      const relevant = d.fonts.filter(f => f.layout || f.category === "possible-legacy");
      $("docFonts").replaceChildren(...relevant.map(f => {
        const menu = el("select", { className: "legacy-select layout-select", "aria-label": `Layout of ${f.name || "the text with no font named"}` });
        menu.replaceChildren(...options(f.decision.candidates || [], el("option", { value: "", textContent: "Leave as it is" })));
        menu.value = f.layout || "";
        const sure = el("td", { className: "font-sure", textContent: sureness(f) });
        menu.addEventListener("change", () => {
          if (doc.edited && !confirm("Changing the layout replaces your edits with a fresh conversion. Continue?")) { menu.value = f.layout || ""; return; }
          doc.edited = false;
          f.layout = menu.value || null; f.byHand = true; sure.textContent = sureness(f); renderDocument();
        });
        return el("tr", {}, el("td", { className: "font-name" }, f.name ? f.name : el("i", { textContent: "No font named" })), el("td", { className: "num", textContent: count(f.chars, "character", "characters") }), el("td", {}, menu), sure);
      }));
    }
    const info = $("docLine"), review = $("docReview");
    review.hidden = !$("docFonts").childElementCount;
    // The ending the saved file gets, which for a template, a show, or a file with macros is its own.
    const format = d.format === "doc" ? "DOCX" : d.importOnly ? d.format.toUpperCase() : d.outputName.split(".").at(-1).toUpperCase();
    const label = "Save as " + format;
    $("saveBtn").textContent = label;
    $("saveBtn").title = d.importOnly ? "Save only the edited text" : "Keep formatting and set converted text in Khmer OS Battambang";
    sayLog(format);
    const messages = [...d.warnings || []];
    // Why nothing was converted: a font left as it is needs a look, and Unicode needs nothing.
    const unsure = d.fonts.some(f => !f.layout && !f.byHand && f.category === "possible-legacy"), idle = !used && !d.pieces.some(p => p.fixed && p.mode);
    if (idle) messages.unshift(d.fonts.some(f => f.byHand) ? "Nothing was converted, as chosen under Review layouts below."
      : unsure ? "This document may hold legacy Khmer, but its layout is uncertain, so nothing was converted. To convert it, choose a layout under Review layouts below."
      : d.pieces.some(p => /[\u1780-\u17ff\u19e0-\u19ff]/.test(p.text)) ? "The Khmer in this document is already Unicode: there is nothing to convert."
      : "No legacy Khmer could be identified in this document.");
    info.replaceChildren(...withOCR(messages.join(" ")));
    $("docSummary").hidden = !messages.length;
    // The Khmer of the whole document, a few hundred runs at a time; nothing can be copied or saved before it is ready,
    // and what is saved is this document's.
    const mine = ++job;
    converting = true;
    $("importText").readOnly = true;
    busy(true, d.pieces.length > 2000 ? "Converting the document…" : "");
    const text = await d.convertAsync();
    if (mine !== job || !doc || doc.structured !== d) return;
    settled();
    converted = text;
    $("retryPassage").hidden = idle && !unsure;
    $("logLine").hidden = false;
    $("outputRow").hidden = false; $("outputEmpty").hidden = true;
    output.hidden = !!d.importOnly;
    $("importText").hidden = !d.importOnly;
    if (d.importOnly) {
      $("importText").value = doc.fresh = text;
      $("importText").readOnly = false;
      $("importText").scrollTop = 0;
      sayPDF();
    } else output.textContent = text.length > 200000 ? text.slice(0, 200000) + "…" : text;
    output.scrollTop = 0;
    const cut = output.hidden || text.length <= 200000 ? "" : "Only the first 200,000 characters are shown. The saved file holds them all.";
    $("leftNote").hidden = !d.moved && !cut;
    const moved = d.moved ? `${count(d.moved, "cluster was", "clusters were")} typed across two runs of the document, and ${d.moved === 1 ? "was" : "were"} put whole into one of them.` : "";
    $("leftNote").textContent = [moved, cut].filter(Boolean).join(" ");
    // A file has nothing below it: the log leaves the menu out.
    notes = [...messages.map(m => m.replace(" To convert it, choose a layout under Review layouts below.", "").replace("as chosen under Review layouts below", "by choice")), ...(moved ? [moved] : [])];
    clearTimeout(speakTimer);
    const say = plain([...$("docLine").childNodes]) || "Document converted.";
    speakTimer = setTimeout(() => { if (say !== spoken) $("verdictLive").textContent = spoken = say; }, 900);
  }
  // Chrome and Edge call a list of extensions "Custom Files". Where the page can open the picker itself, it names the group.
  // Elsewhere, or if that is refused, the plain field opens it.
  zone.addEventListener("click", async () => {
    if (!window.showOpenFilePicker || !window.isSecureContext) return files.click();
    // A type no program registers: Chrome adds to the list the extensions it knows for a type.
    const accept = { "application/x-khmercode": files.accept.split(",") };
    try { open([await (await window.showOpenFilePicker({ types: [{ description: "Supported Files", accept }] }))[0].getFile()]); }
    catch (e) { if (e.name !== "AbortError") files.click(); }
  });
  files.addEventListener("change", () => { open(files.files); files.value = ""; });
  $("closeDocument").addEventListener("click", () => { if (closeDocument()) zone.focus(); });
  // A file dropped anywhere on the page is opened as a document, never by the browser in place of the page.
  const hasFiles = e => [...(e.dataTransfer?.types || [])].includes("Files");
  addEventListener("dragover", e => { if (hasFiles(e)) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; } });
  addEventListener("drop", e => {
    if (!hasFiles(e)) return;
    e.preventDefault(); zone.classList.remove("is-over");
    // A folder comes as a file that cannot be read: the item says what it is.
    const items = [...(e.dataTransfer.items || [])], folder = items.find(i => i.webkitGetAsEntry && i.webkitGetAsEntry()?.isDirectory);
    if (folder) { naming = folder.getAsFile()?.name || ""; return rejectedDrop(`${naming || "This"} is a folder: open the documents in it one at a time.`); }
    open(e.dataTransfer.files);
  });
  // The frame lights up as soon as a file is brought over the page, to show where it goes.
  addEventListener("dragenter", e => { if (hasFiles(e)) zone.classList.add("is-over"); });
  addEventListener("dragleave", e => { if (!e.relatedTarget) zone.classList.remove("is-over"); });

  // ---- Layouts ----
  // What a layout rests on, from what its list of fonts says. A draft rests on one kind of evidence, the one most of its
  // codes rest on, which data/figures.js gives (tools/figures.js reads it from data/layouts.json).
  const FIGURES = window.KhmercodeFigures || { restsOn: {} };
  const EVIDENCE = { catalog: "the catalog’s tables", machine: "the drawings of its font", eye: "readings by eye", realtext: "real text", khmeros: "the KhmerOS converter’s tables", pan: "the PAN converter’s tables" };
  const DRAFTS = Object.fromEntries(Object.entries(FIGURES.restsOn).map(([id, kind]) => [id, EVIDENCE[kind] || "one kind of evidence"]));
  // The figures of About, from the same file: the numbers typed in the page are only what shows without scripts.
  for (const span of document.querySelectorAll("[data-figure]")) if (typeof FIGURES[span.dataset.figure] === "number") span.textContent = FIGURES[span.dataset.figure].toLocaleString("en-US");
  for (const word of document.querySelectorAll("[data-plural]")) word.textContent = FIGURES[word.dataset.plural] === 1 ? word.dataset.one : word.dataset.many;
  function restsOn(L) {
    const fonts = L.fonts, all = mark => fonts.length && fonts.every(f => f.endsWith(`(${mark})`)), some = mark => fonts.some(f => f.endsWith(`(${mark})`));
    if (L.draft) return `A draft: ${DRAFTS[L.id] || "one kind of evidence"}`;
    let what = all("pictures only") ? (fonts.length === 1 ? "Pictures of its font" : "Pictures of its fonts")
      : all("known from a PDF") ? "Fonts embedded in PDFs"
      : some("pictures only") || some("known from a PDF") ? "Its fonts (some known only from PDFs or pictures)"
      : fonts.length === 1 ? "The drawings of its font" : "The drawings of its fonts";
    if (REKEYED[L.id]) return `The table of ${NAME(REKEYED[L.id])} (keyed by the characters such a PDF gives)`;
    if (L.parent) what += `; a variant of ${NAME(L.parent)}`;
    else if (L.family !== L.id && K.layouts.has(L.family)) what += `; in the family of ${NAME(L.family)}`;
    return what;
  }
  // A layout that is another's table keyed otherwise, not a layout of fonts of its own.
  const REKEYED = { "khek-mac": "khek" };
  $("layoutList").append(...ALL.map(L => el("tr", {}, el("td", { textContent: L.name }), el("td", { className: "num", textContent: L.fonts.length.toLocaleString("en") }), el("td", { textContent: restsOn(L) + "." }))));

  showDocument();
  // Accept only an explicit text fragment on initial navigation. Never replace
  // a restored draft or treat a URL as a document, markup, or a layout choice.
  if (location.hash.startsWith("#text=")) {
    const payload = location.hash.slice(6);
    try { history.replaceState(history.state, "", location.pathname + location.search); }
    catch { /* Some local-file browsers disallow editing history. */ }
    if (!input.value && payload) {
      try {
        if (payload.length > 65536) throw new RangeError();
        input.value = decodeURIComponent(payload);
        replaced = true;
      } catch {
        message("The link could not be read. Paste the original text instead.");
      }
    }
  }
  update();
})();
