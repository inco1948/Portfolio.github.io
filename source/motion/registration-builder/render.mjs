// Drive headless Chrome over CDP: load effect.html?render, call seek(t) per frame, save PNGs.
// usage: node render.mjs <outDir> <fps> <duration> [t1,t2,...]
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [outDir, fpsArg, durArg, list] = process.argv.slice(2);
const fps = Number(fpsArg), dur = Number(durArg);
mkdirSync(outDir, { recursive: true });
const page = 'file://' + resolve('effect.html') + '?render';
const W = 1440, H = 790;

const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', '--remote-debugging-port=9333', `--window-size=${W},${H}`, '--hide-scrollbars',
  '--force-device-scale-factor=1', `--user-data-dir=${resolve('chrome-profile')}`, '--no-first-run', 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50; i++) {
  try { targets = await (await fetch('http://127.0.0.1:9333/json')).json(); if (targets.length) break; } catch {}
  await sleep(200);
}
const tgt = targets.find((t) => t.type === 'page');
const ws = new WebSocket(tgt.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send('Page.enable');
await send('Page.navigate', { url: page });
await sleep(1500);

const times = list ? list.split(',').map(Number) : Array.from({ length: Math.round(fps * dur) }, (_, i) => i / fps);
for (let i = 0; i < times.length; i++) {
  await send('Runtime.evaluate', { expression: `seek(${times[i]})` });
  await send('Runtime.evaluate', { expression: 'new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))', awaitPromise: true });
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  const name = list ? `t${times[i].toFixed(2)}.png` : `f${String(i).padStart(4, '0')}.png`;
  writeFileSync(`${outDir}/${name}`, Buffer.from(shot.result.data, 'base64'));
}
ws.close(); chrome.kill();
console.log('rendered', times.length);
