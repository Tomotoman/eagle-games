// Gebruik: node render.mjs <les.json> <uit.png>
// Tekent elke stap (nieuwe lijnen in koraal, eerdere in donker) plus het eindresultaat groot.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { spawnSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const [,, inFile, outFile] = process.argv;
if (!inFile || !outFile) { console.error('Gebruik: node render.mjs <les.json> <uit.png>'); process.exit(1); }
const L = JSON.parse(fs.readFileSync(inFile, 'utf8'));
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const P = (pp, col, w) => pp.map(d => `<path d="${esc(d)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
const grid = '<path d="M0 100H400M0 200H400M0 300H400M100 0V400M200 0V400M300 0V400" stroke="#eef0fa" stroke-width="1" fill="none"/>';
let cells = '';
L.stappen.forEach((s, i) => {
  const prev = L.stappen.slice(0, i).flatMap(x => x.p);
  cells += `<figure><svg viewBox="0 0 400 400" width="300" height="300">${grid}${P(prev,'#262a52',6)}${P(s.p,'#ff5d7a',8)}</svg><figcaption><b>${i+1}. ${esc(s.t)}</b><br>${esc(s.d)}</figcaption></figure>`;
});
const all = L.stappen.flatMap(x => x.p);
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:10px;font:14px Arial;background:#fff;width:1280px}
h1{margin:0 0 6px;font-size:20px}.g{display:flex;flex-wrap:wrap;gap:8px}figure{margin:0;width:300px;border:1px solid #ccd}figcaption{padding:4px 6px;height:66px;overflow:hidden}
svg{display:block;background:#fff}</style><h1>${esc(L.naam)} (${esc(L.id)}) — ${esc(L.af)}</h1><div class="g">${cells}
<figure style="width:620px"><svg viewBox="0 0 400 400" width="620" height="620">${grid}${P(all,'#262a52',6)}</svg><figcaption><b>Eindresultaat</b></figcaption></figure></div>`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tk-'));
const page = path.join(tmp, 'p.html'); fs.writeFileSync(page, html);
const rows = Math.ceil(L.stappen.length / 4);
const h = 60 + rows * 380 + 700;
const edge = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const r = spawnSync(edge, ['--headless=new','--disable-gpu','--hide-scrollbars',`--user-data-dir=${path.join(tmp,'prof')}`,`--window-size=1300,${h}`,`--screenshot=${path.resolve(outFile).replace(/\\/g,"/")}`, pathToFileURL(page).href], { encoding: 'utf8', timeout: 60000 });
for (let i=0;i<40&&!fs.existsSync(outFile);i++) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,500);
if (!fs.existsSync(outFile)) { console.error('Render mislukt', r.stderr); process.exit(2); }
console.log('OK', path.resolve(outFile));
