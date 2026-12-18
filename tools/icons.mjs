// Maakt de png-iconen uit icons/icon.svg: node tools/icons.mjs  (gebruikt Chrome, net als tekenschool/tools/render.mjs)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svg = fs.readFileSync(path.join(root, 'icons/icon.svg'), 'utf8');
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eg-'));
// maskable: Android snijdt zelf een vorm uit, dus de achtergrond loopt door tot de rand en het beeld blijft in het midden
const soorten = [['icon-192.png', 192, 1], ['icon-512.png', 512, 1], ['maskable-512.png', 512, .78]];
for (const [naam, maat, schaal] of soorten) {
  const bg = schaal < 1 ? '#141a3a' : 'transparent';
  const page = path.join(tmp, naam + '.html');
  fs.writeFileSync(page, `<!doctype html><style>html,body{margin:0;width:${maat}px;height:${maat}px;background:${bg};overflow:hidden}
svg{display:block;width:${maat}px;height:${maat}px;transform:scale(${schaal})}</style>${svg}`);
  const uit = path.join(root, 'icons', naam).replace(/\\/g, '/');
  spawnSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000',
    `--user-data-dir=${path.join(tmp, 'prof')}`, `--window-size=${maat},${maat}`, `--screenshot=${uit}`, pathToFileURL(page).href], { timeout: 60000 });
  console.log(fs.existsSync(uit) ? 'OK ' : 'MISLUKT ', naam);
}
