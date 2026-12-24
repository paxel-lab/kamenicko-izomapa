// Vánoční přáníčka pro WhatsApp a další: z assets/prani.json udělá site/prani/<slug>.html (náhled pro sdílení a přesměrování do mapy)
// a site/prani/<slug>.jpg (1200×630: noční zimní mapa, strom a Santa letící nad místem). Potřebuje postavený site/ a doplněk santa.
//   node nastroje/prani.mjs [slug …]
// assets/prani.json (není v gitu, mohou v něm být soukromé adresy): [{ slug, lat, lon, km (šířka obrázku), titulek, popis, nadpis, podnadpis, odkaz_km, zdroj_y (kde v obrázku místo leží, výchozí 540), santa: [x, y] v obrázku, tma (0–1, výchozí 1), postavy: [lat, lon] rodinka před domem }]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { chromium } from 'playwright';

const SITE = path.resolve('site'), MESTO = JSON.parse(fs.readFileSync('mesto.json', 'utf8')), WEB = MESTO.url.replace(/\/$/, '');
const chci = process.argv.slice(2), prani = JSON.parse(fs.readFileSync('assets/prani.json', 'utf8')).filter((p) => !chci.length || chci.includes(p.slug));
const E = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const p = path.join(SITE, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!p.startsWith(SITE)) { res.writeHead(403); return res.end(); }
  fs.readFile(p, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' }); res.end(b); });
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
fs.mkdirSync(path.join(SITE, 'prani'), { recursive: true });
const browser = await chromium.launch();

async function jedno(P) {
  const dotaz = P.postavy ? `?postavy=${P.postavy.join(',')}` : '', page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.addInitScript(() => {                                       // celou dobu Štědrý den, ať je doplněk zapnutý
    const D = Date, posun = D.parse('2026-12-24T17:00:00+01:00') - D.now(); window.__cas = null;
    const ted = () => window.__cas ?? D.now() + posun;
    window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(ted()); } static now() { return ted(); } };
  });
  await page.route('**/doplnky/santa/santa.js', (r) => {                 // Santa pro obrázek letí po zadané dráze
    const js = fs.readFileSync(path.join(SITE, 'doplnky/santa/santa.js'), 'utf8'), n = js.replace('T = trasa(n, meze, stromy); }', 'T = trasa(n, meze, stromy); } T = window.__trasa || T;');
    if (n === js) throw new Error('santa.js se změnil, uprav nastroje/prani.mjs');
    r.fulfill({ contentType: 'text/javascript', body: n });
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/${dotaz}#zima-noc@${P.lat},${P.lon},${P.km}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.IzoSanta, null, { timeout: 60000 });
  await page.addStyleTag({ content: '#panel,#fold,#minimap,#scale,#mbar,#card,#toast,#follow,.px-btn,.izomapa-slot-tabs{display:none!important} #prani{position:fixed;inset:0;z-index:99999;pointer-events:none;text-align:center;font-family:var(--display);color:#fff;box-shadow:inset 0 0 0 10px #c8302a,inset 0 0 0 16px #f2c23c;background:linear-gradient(rgba(12,16,40,.82),rgba(12,16,40,0) 42%)} #prani b{display:block;font-weight:600;font-size:92px;line-height:1;margin-top:40px;color:#ffe08a;text-shadow:5px 5px 0 #7a1712} #prani i{display:block;font-style:normal;font-size:38px;margin-top:10px;text-shadow:3px 3px 0 #10142c}' });
  await page.evaluate(async (P) => {
    const I = window.Izomapa, S = window.IzoSanta, cekej = (ms) => new Promise((r) => setTimeout(r, ms));
    if (P.tma) I.setEnvironment({ night: P.tma });
    const l = document.getElementById('l-labels'); if (l.checked) l.click();
    const [wx, wy] = I.latLonToWorld(P.lat, P.lon), m = I.toImg(wx, wy, I.gz(wx, wy));
    let V = null; I.onFrame((c, v) => { V = { sx: v.sx, ox: v.ox, oy: v.oy, cw: v.cw }; });
    await cekej(1500);
    const px = V.sx * 1200 / V.cw, cil = [600, P.zdroj_y || 540];           // kam v obrázku přijde vybrané místo
    I.panTo(m[0] - (cil[0] - 600) / px, m[1] - (cil[1] - 315) / px, undefined, false);
    // Santa v půlce rovné dráhy: střed spřežení v bodě obrázku P.santa, letí doleva a mírně vzhůru
    const zakl = V.sx / I.getCam().mpp, Q = Math.max(6.5, Math.min(44, zakl * 1.7)) / zakl, bod = P.santa || [600, 270];
    const o = I.toImg(0, 0, 0), ax = I.toImg(1, 0, 0), ay = I.toImg(0, 1, 0), vys = I.toImg(0, 0, 75)[1] - o[1];
    const svet = (dx, dy) => { const [a, b, c, d] = [ax[0] - o[0], ay[0] - o[0], ax[1] - o[1], ay[1] - o[1]], D = a * d - b * c; return [(dx * d - b * dy) / D, (a * dy - c * dx) / D]; };
    let sx = 0, sy = 0;                                                    // opakovaně, protože terén pod Santou je jinak vysoko než na místě
    for (let k = 0; k < 12; k++) { const dz = I.toImg(0, 0, I.gz(wx + sx, wy + sy) - I.gz(wx, wy))[1] - o[1]; [sx, sy] = svet((bod[0] - cil[0]) / px, (bod[1] - cil[1]) / px - vys - dz); }
    const [ux, uy] = svet(-1, -0.22), L = Math.hypot(ux, uy), pul = 4000, S0 = [wx + sx + ux / L * 6.5 * Q, wy + sy + uy / L * 6.5 * Q];
    window.__trasa = { p: [-1, 1].map((k) => [S0[0] + k * pul * ux / L, S0[1] + k * pul * uy / L]), L: [0, 2 * pul], delka: 2 * pul };
    window.__cas = Math.ceil(Date.parse('2026-12-24T17:00:00+01:00') / 1000 / S.OKNO) * S.OKNO * 1000 + S.LET * 500;
    const el = document.createElement('div'); el.id = 'prani'; el.innerHTML = '<b></b><i></i>'; el.children[0].textContent = P.nadpis; el.children[1].textContent = P.podnadpis; document.body.append(el);
    await document.fonts.ready; await cekej(5000);
  }, P);
  const jpg = path.join(SITE, 'prani', `${P.slug}.jpg`);
  await page.screenshot({ path: jpg, type: 'jpeg', quality: 86 });
  await page.close();
  // WhatsApp i mezipaměti si obrázek pamatují podle adresy, změněný proto dostane novou
  const v = crypto.createHash('sha1').update(fs.readFileSync(jpg)).digest('hex').slice(0, 8), url = `${WEB}/prani/${P.slug}.html`, cil = `../${dotaz}#zima-noc@${P.lat},${P.lon},${P.odkaz_km || P.km}`;
  fs.writeFileSync(path.join(SITE, 'prani', `${P.slug}.html`), `<!doctype html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${E(P.titulek)}</title>
<meta name="description" content="${E(P.popis)}">
<meta property="og:type" content="website"><meta property="og:locale" content="cs_CZ">
<meta property="og:title" content="${E(P.titulek)}"><meta property="og:description" content="${E(P.popis)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${WEB}/prani/${P.slug}.jpg?v=${v}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<style>body{margin:0;background:#141a30;color:#fff;font:18px system-ui,sans-serif;text-align:center}img{width:100%;max-width:900px}a{color:#ffd84a}</style>
<script>location.replace(${JSON.stringify(cil)})</script>
</head><body><a href="${E(cil)}"><img src="${P.slug}.jpg?v=${v}" alt="${E(P.titulek)}"><p>Otevřít mapu</p></a></body></html>
`);
  console.log(P.slug, Math.round(fs.statSync(jpg).size / 1024), 'kB', url);
}
await Promise.all(prani.map(jedno));
await browser.close(); server.close();
