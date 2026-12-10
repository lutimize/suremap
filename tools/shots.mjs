// Headless end-to-end check + screenshots. No visible windows.
// Usage: node tools/shots.mjs <chrome-headless-shell.exe> <outDir> [baseUrl]
// Without baseUrl it serves this folder on a local port.
import http from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [, , chromePath, outDir, baseArg] = process.argv;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
await mkdir(outDir, { recursive: true });

let server, base = baseArg;
if (!base) {
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };
  server = http.createServer(async (req, res) => {
    const p = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!p.startsWith(root)) { res.writeHead(403).end(); return; }
    try {
      const file = p.endsWith(path.sep) || p === root ? path.join(p, "index.html") : p;
      const body = await readFile(file);
      res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}/`;
}

const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(chromePath, ["--headless", `--remote-debugging-port=${port}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { windowsHide: true, stdio: "ignore" });
let wsUrl;
for (let i = 0; i < 50 && !wsUrl; i++) {
  await new Promise((r) => setTimeout(r, 200));
  try { wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch {}
}
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener("open", r));
let seq = 0; const pending = new Map(); const logs = [];
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") logs.push("EXCEPTION " + m.params.exceptionDetails.exception?.description);
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") logs.push("console.error " + JSON.stringify(m.params.args.map((a) => a.value)));
});
const cdp = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pending.set(id, (m) => (m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result))); ws.send(JSON.stringify({ id, method, params })); });
const evalJs = async (expr) => (await cdp("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true })).result.value;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await cdp("Page.enable"); await cdp("Runtime.enable");
async function viewport(w, h, mobile = false) { await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile }); }
async function go(hash, wait = 900) { await cdp("Page.navigate", { url: base + hash }); await sleep(wait); }
async function shot(name, full = false) {
  const p = { format: "png" };
  if (full) {
    const { cssContentSize } = await cdp("Page.getLayoutMetrics");
    p.captureBeyondViewport = true;
    p.clip = { x: 0, y: 0, width: cssContentSize.width, height: cssContentSize.height, scale: 1 };
  }
  const { data } = await cdp("Page.captureScreenshot", p);
  await writeFile(path.join(outDir, name), Buffer.from(data, "base64"));
}
const overflow = () => evalJs("document.documentElement.scrollWidth - document.documentElement.clientWidth");
const report = {};

// Fresh storage
await viewport(1280, 800);
await go("");
await evalJs("localStorage.clear()");
await go("#/", 1500); // fonts
report.homeH1 = await evalJs("document.querySelector('h1')?.textContent");
await shot("01-home.png");

// Take the whole check through the real form controls.
const plan = [[0,0,3],[0,0,3],[0,1,3],[1,0,2],[0,0,1],[0,1,3],[1,0,3],[0,0,3],[1,1,3],[1,0,2]];
await go("#/check");
for (let i = 0; i < plan.length; i++) {
  const [o, r, c] = plan[i];
  report["nextDisabledBefore" + (i + 1)] = await evalJs("document.getElementById('next').disabled");
  for (const [name, v] of [["option", o], ["reason", r], ["confidence", c]]) {
    await evalJs(`document.querySelector('input[name=${name}][value="${v}"]').click()`);
  }
  if (i === 2) { await sleep(400); await shot("02-question.png", true); }
  await evalJs("document.getElementById('next').click()");
  await sleep(250);
}
await sleep(600);
report.resultHash = await evalJs("location.hash");
report.resultStats = await evalJs("[...document.querySelectorAll('.stat')].map(e=>e.textContent)");
report.fixOrder = await evalJs("[...document.querySelectorAll('.fix-list li')].map(e=>e.textContent.trim())");
report.misCards = await evalJs("[...document.querySelectorAll('.mis-card h3')].map(e=>e.textContent)");
report.shareCode = await evalJs("document.getElementById('code').textContent");
await evalJs("document.querySelector('.mis-card details').open = true");
await shot("03-result.png", true);

await go("#/class?demo=1");
report.classStats = await evalJs("[...document.querySelectorAll('.stat')].map(e=>e.textContent)");
report.classNotice = await evalJs("document.querySelector('.notice')?.textContent");
await shot("04-class.png", true);

// Bad code handling
await evalJs("document.getElementById('codes').value='hello\\nSM1-1'; document.getElementById('analyse').click()");
await sleep(200);
report.badCodeMsg = await evalJs("document.querySelector('.error')?.textContent");

// Shared read-only link must not overwrite own answers
await go("#/result?r=SM1-003003003003003003003003003003");
report.sharedStats = await evalJs("[...document.querySelectorAll('.stat')].map(e=>e.textContent)");
report.ownCodeAfterShared = await evalJs("JSON.stringify(JSON.parse(localStorage.getItem('suremap.v1')).responses.q3)");

// Korean + mobile overflow on every route
await go("#/?lang=ko");
report.koH1 = await evalJs("document.querySelector('h1')?.textContent");
await viewport(375, 812, true);
for (const h of ["#/", "#/check", "#/result", "#/class?demo=1"]) { await go(h); report["overflow375 " + h] = await overflow(); }
await go("#/result");
await shot("05-mobile-ko-result.png");

report.errors = logs;
console.log(JSON.stringify(report, null, 1));
ws.close(); chrome.kill(); server?.close();
