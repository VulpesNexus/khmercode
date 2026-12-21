// Minimal headless Edge or Chrome driver over the DevTools protocol, with a throwaway profile and no window (copied from
// Khmeroman's tests, with this page's text frame and the element it waits for).
const { spawn } = require("node:child_process"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { pathToFileURL } = require("node:url");
const CANDIDATES = [process.env.BROWSER, ...[process.env["ProgramFiles(x86)"], process.env.ProgramFiles].filter(Boolean).flatMap(p => [p + "\\Microsoft\\Edge\\Application\\msedge.exe", p + "\\Google\\Chrome\\Application\\chrome.exe"]), "/usr/bin/google-chrome", "/usr/bin/chromium"];
const exe = CANDIDATES.find(p => p && fs.existsSync(p));
async function open({ width = 1280, height = 900, dark = false, mobile = false, before = "", file = path.join(__dirname, "..", "index.html") } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "khmer-page-"));
  const child = spawn(exe, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--mute-audio", "--disable-gpu", "about:blank"], { windowsHide: true, stdio: "ignore" });
  const portFile = path.join(dir, "DevToolsActivePort");
  for (let i = 0; i < 150 && !fs.existsSync(portFile); i++) await new Promise(r => setTimeout(r, 100));
  const port = fs.readFileSync(portFile, "utf8").split("\n")[0];
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const wait = new Map(), errors = [], requests = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) { const [ok, no] = wait.get(m.id); wait.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); }
    else if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    else if (m.method === "Network.requestWillBeSent") requests.push(m.params.request.url);
  };
  const send = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params })); });
  const run = async expression => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await send("Runtime.enable"); await send("Page.enable"); await send("Network.enable");
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }] });
  // A script to run before the page's own, in every document it opens.
  if (before) await send("Page.addScriptToEvaluateOnNewDocument", { source: before });
  await send("Page.navigate", { url: pathToFileURL(file).href });
  for (let i = 0; i < 100; i++) { if (await run("document.readyState === 'complete' && !!document.querySelector('#layoutList tr, #sources li')").catch(() => false)) break; await new Promise(r => setTimeout(r, 100)); }
  return {
    run, send, errors, requests,
    type: text => run(`(async () => { const i = document.getElementById("legacyInput"); i.value = ${JSON.stringify(text)}; i.dispatchEvent(new Event("input")); await new Promise(r => setTimeout(r, 200)); })()`),
    shot: async (file, full = false) => fs.writeFileSync(file, Buffer.from((await send("Page.captureScreenshot", { captureBeyondViewport: full })).data, "base64")),
    close: async () => { const gone = new Promise(r => child.once("exit", r)); await send("Browser.close").catch(() => {}); await gone; ws.close(); await new Promise(r => setTimeout(r, 300)); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10 }); } catch {} }
  };
}
module.exports = { open, available: !!exe };
