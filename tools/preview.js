// Takes docs/preview.png again: the top of the page with its Limon example, 1200 by 630, in a headless browser, as
// Khmeroman's tools/preview.js does. The text box is drawn short so that the Khmer shows. Usage: node tools/preview.js
const path = require("node:path"), { open } = require("../tests/browser.js");
(async () => {
  const b = await open({ width: 1080, height: 567 });
  try {
    await b.send("Emulation.setDeviceMetricsOverride", { width: 1080, height: 567, deviceScaleFactor: 1200 / 1080, mobile: false });
    await b.send("Emulation.setScrollbarsHidden", { hidden: true });
    await b.run(`document.querySelector(".example-row .btn").click(); document.documentElement.style.setProperty("--frame", "48px")`);
    await new Promise(r => setTimeout(r, 2500));
    await b.run(`document.activeElement.blur(); scrollTo(0, 0)`);
    await new Promise(r => setTimeout(r, 400));
    await b.shot(path.join(__dirname, "..", "docs", "preview.png"));
  } finally { await b.close(); }
})();
