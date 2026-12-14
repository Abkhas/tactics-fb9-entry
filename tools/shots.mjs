// Render the four screenshot slots from the running game with headless Chrome
// over the DevTools protocol. Development only: not part of the entry.
// Usage: node serve.ts --port 8080 &  node tools/shots.mjs [baseUrl]
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.argv[2] ?? 'http://127.0.0.1:8080';
const CHROME_CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];
const chrome = CHROME_CANDIDATES.find((path) => existsSync(path));
if (!chrome) throw new Error('no Chrome found');
const PORT = 9333;
const WIDTH = 1280;
const HEIGHT = 720;
const SHOTS = [
  ['combo', '1-combo.jpg'],
  ['campaign', '2-campaign.jpg'],
  ['victory', '3-victory.jpg'],
  ['medals', '4-medals.jpg'],
];

const profile = join(tmpdir(), `reefcast-shots-${process.pid}`);
const browser = spawn(chrome, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  '--no-first-run',
  '--no-default-browser-check',
  `--window-size=${WIDTH},${HEIGHT}`,
  'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function pageTarget() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const targets = await response.json();
      const page = targets.find((target) => target.type === 'page');
      if (page) return page;
    } catch {
      // Chrome is not listening yet.
    }
    await sleep(250);
  }
  throw new Error('Chrome did not open a page target');
}

const target = await pageTarget();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let nextId = 1;
const pending = new Map();
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  }
});

function send(method, params = {}) {
  const id = nextId;
  nextId += 1;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });
await mkdir('screenshots', { recursive: true });

for (const [shot, file] of SHOTS) {
  await send('Page.navigate', { url: `${BASE}/?shot=${shot}` });
  await sleep(1800);
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
  await writeFile(join('screenshots', file), Buffer.from(data, 'base64'));
  console.log(`wrote screenshots/${file}`);
}

socket.close();
browser.kill();
