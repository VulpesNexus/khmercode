// The wordmark's reveal: hovering it, or a click or a key that holds it, shows through a low-fi glitch the keys that legacy
// fonts hold for the Khmer signs its letters are drawn from. The lettering is drawn from AngloAngkor, a commercial font
// used under a purchased license, and is not covered by the MIT License of the rest of the page.
(function () {
  "use strict";
  /*
   * The glitch of the wordmark. Low-fi on purpose: hard steps of about 120 ms, nothing eased, and nothing moves more
   * than a few pixels from its place. Three things happen in a step, each or none: letters change between the lettering
   * and a key that some legacy table holds for their sign, in no fixed order and jumping from table to table; the word
   * is torn into three bands, one or two of which slip sideways; and two colored ghosts slip out from under it. While
   * the reveal lasts, short bursts come back at uneven intervals. With reduced motion asked for, the letters change at
   * once and nothing else happens.
   */
  function khmercodeMark(button, random = Math.random) {
    const art = button.querySelector(".kc-art"), source = art.querySelector(".kc-size svg"), n = source.querySelectorAll(".kc-l").length;
    const layer = cls => { const s = document.createElement("span"); s.className = "kc-layer " + cls; s.append(source.cloneNode(true)); art.append(s); return s; };
    const ghosts = [layer("kc-ghost a"), layer("kc-ghost b")], whole = layer("kc-whole"), bands = [0, 1, 2].map(() => layer("kc-band"));
    const streaks = [0, 1, 2].map(() => { const s = document.createElement("span"); s.className = "kc-streak"; art.append(s); return s; });
    const copies = [...Array(n)].map((_, i) => [...art.querySelectorAll(`.kc-layer .kc-l[data-i="${i}"]`)]);
    const shown = Array(n).fill(false);                       // true: the key is shown for that letter
    // The keys several tables hold for the letter's sign: Limon's first, drawn twice as often as each of the others.
    const keys = copies.map(c => [...c[0].dataset.keys]);
    // A wide key (Œ, ¼) is squeezed to its letter's room, so that it never runs into its neighbors.
    const widths = new Map();
    function fit(text, key, room) {
      text.textContent = key; text.removeAttribute("textLength"); text.removeAttribute("lengthAdjust");
      if (!widths.has(key)) { const probe = source.querySelector(".kc-c"), was = probe.textContent, shown = probe.style.display; probe.style.display = "inline"; probe.removeAttribute("textLength"); probe.textContent = key; widths.set(key, probe.getComputedTextLength()); probe.textContent = was; probe.style.display = shown; }
      if (widths.get(key) > room) { text.setAttribute("textLength", room); text.setAttribute("lengthAdjust", "spacingAndGlyphs"); }
    }
    const show = (i, code) => {
      if (code) { const k = keys[i], key = random() < 2 / (k.length + 1) ? k[0] : k[1 + Math.floor(random() * (k.length - 1))]; for (const g of copies[i]) fit(g.querySelector(".kc-c"), key, +g.dataset.w); }
      shown[i] = code; for (const g of copies[i]) g.classList.toggle("is-code", code);
    };
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const pick = k => [...Array(n).keys()].sort(() => random() - 0.5).slice(0, k);
    const between = (a, b) => a + random() * (b - a), whole_px = () => Math.round(between(1, 3)) * (random() < 0.5 ? -1 : 1);
    let want = false, held = false, timer = 0, left = 0, steps = 0;

    // The look of one step: torn or not, split or not. Offsets are whole pixels, so that the bands leave no seam.
    function distort(on) {
      art.classList.toggle("is-torn", on && random() < 0.7);
      art.classList.toggle("is-split", on && random() < 0.75);
      if (!on) { for (const s of streaks) s.style.opacity = 0; return; }
      const h = art.offsetHeight, w = art.offsetWidth, a = Math.round(between(0.18, 0.45) * h), b = Math.round(between(0.55, 0.85) * h), cuts = [0, a, b, h];
      const slip = [0, 1, 2].map(() => random() < 0.55 ? whole_px() : 0);
      bands.forEach((band, k) => { band.style.clipPath = `inset(${cuts[k]}px -12px ${h - cuts[k + 1]}px -12px)`; band.style.transform = `translateX(${slip[k]}px)`; });
      const d = random() < 0.7 ? 1 : 2;
      ghosts[0].style.transform = `translateX(${-d}px)`; ghosts[1].style.transform = `translateX(${d}px)`;
      streaks.forEach(s => { const on = random() < 0.4, len = Math.round(between(5, 16)); s.style.opacity = on ? 0.8 : 0; s.style.width = len + "px"; s.style.top = Math.round(between(0.2, 0.9) * h) + "px"; s.style.left = Math.round(between(-6, w - len + 6)) + "px"; });
    }
    // One step toward what is wanted: some letters go over, in no order, and now and then one goes back for a step.
    function step() {
      const wrong = [...Array(n).keys()].filter(i => shown[i] !== want);
      if (left > 0) {                                           // a burst while the reveal lasts: a few letters flick back, or
        for (const i of pick(1 + Math.floor(random() * 2))) show(i, shown[i] && random() < 0.5 ? true : !shown[i]);   // jump to another table's key
        distort(true); left--;
        if (!left) return settle();
      } else if (wrong.length && steps++ < 6) {
        const k = Math.max(1, Math.ceil(wrong.length * between(0.4, 0.7)));
        for (const i of wrong.sort(() => random() - 0.5).slice(0, k)) show(i, want);
        if (random() < 0.5) { const back = pick(1)[0]; show(back, !want); }
        distort(true);
      } else return settle();
      timer = setTimeout(step, between(95, 140));
    }
    // At rest in either state; while the reveal lasts, the next burst is some way off.
    function settle() {
      for (let i = 0; i < n; i++) if (shown[i] !== want) show(i, want);
      distort(false);
      clearTimeout(timer);
      if (want && !calm.matches && !document.hidden) timer = setTimeout(() => { left = 1 + Math.floor(random() * 2); step(); }, between(2600, 6500));
    }
    function set(on) {
      if (want === on) return;
      want = on; left = 0; steps = 0; clearTimeout(timer);
      calm.matches ? settle() : step();
    }
    button.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && !held) set(true); });
    button.addEventListener("pointerleave", () => { if (!held) set(false); });
    button.addEventListener("click", () => { held = !held; button.setAttribute("aria-pressed", held); set(held); });
    document.addEventListener("visibilitychange", () => { if (document.hidden) { clearTimeout(timer); left = 0; settle(); } else if (want) settle(); });
  }
  const button = document.getElementById("wordmark");
  if (button) khmercodeMark(button);
})();
