// Vánoční přáníčka pro WhatsApp a další: z assets/prani.json udělá site/prani/<slug>.html (náhled pro sdílení a přesměrování do mapy)
// a site/prani/<slug>.jpg (1200×630: noční zimní mapa, strom a Santa letící nad místem). Potřebuje postavený site/ a doplněk santa.
//   node nastroje/prani.mjs [slug …]
//   node nastroje/prani.mjs --snimky [slug …]   jen snímky animace do build/prani/<slug>/, složí je nastroje/prani_video.mjs
// assets/prani.json (není v gitu, mohou v něm být soukromé adresy): [{ slug, lat, lon, km (šířka obrázku), titulek, popis, nadpis, podnadpis, odkaz_km, zdroj_y (kde v obrázku místo leží, výchozí 540), santa: [x, y] v obrázku, tma (0–1, výchozí 1), postavy: [lat, lon] rodinka před domem }]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { SITE, BEZ_PANELU, serverSite, stranka } from './sdileni_spolecne.mjs';

const SNIMKY = process.argv.includes('--snimky'), chci = process.argv.slice(2).filter((a) => !a.startsWith('--')), prani = JSON.parse(fs.readFileSync('assets/prani.json', 'utf8')).filter((p) => !chci.length || chci.includes(p.slug));
const { server, base } = await serverSite();
fs.mkdirSync(path.join(SITE, 'prani'), { recursive: true });
const browser = await chromium.launch();

async function jedno(P) {
  const dotaz = P.postavy ? `?postavy=${P.postavy.join(',')}` : '', page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.addInitScript(() => {                                       // celou dobu Štědrý den, ať je doplněk zapnutý
    const D = Date, posun = D.parse('2026-12-24T17:00:00+01:00') - D.now(); window.__cas = null;
    const ted = () => window.__cas ?? D.now() + posun;
    window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(ted()); } static now() { return ted(); } };
    const pn = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window); window.__perf = null;   // animace: hodiny posouvá skript
    performance.now = () => window.__perf ?? pn(); window.requestAnimationFrame = (f) => raf(() => f(performance.now()));
  });
  await page.route('**/doplnky/santa/santa.js*', (r) => {                 // Santa pro obrázek letí po zadané dráze
    const js = fs.readFileSync(path.join(SITE, 'doplnky/santa/santa.js'), 'utf8'), n = js.replace('T = trasa(n, meze, stromy); }', 'T = trasa(n, meze, stromy); } T = window.__trasa || T;');
    if (n === js) throw new Error('santa.js se změnil, uprav nastroje/prani.mjs');
    r.fulfill({ contentType: 'text/javascript', body: n });
  });
  await page.goto(`${base}${dotaz}#zima-noc@${P.lat},${P.lon},${P.km}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.IzoSanta, null, { timeout: 60000 });
  await page.addStyleTag({ content: BEZ_PANELU + ' #prani{position:fixed;inset:0;z-index:99999;pointer-events:none;text-align:center;font-family:var(--display);color:#fff;box-shadow:inset 0 0 0 10px #c8302a,inset 0 0 0 16px #f2c23c;background:linear-gradient(rgba(12,16,40,.82),rgba(12,16,40,0) 42%)} #prani b{display:block;font-weight:600;font-size:92px;line-height:1;margin-top:40px;color:#ffe08a;text-shadow:5px 5px 0 #7a1712} #prani i{display:block;font-style:normal;font-size:38px;margin-top:10px;text-shadow:3px 3px 0 #10142c}' });
  await page.evaluate(async ([P, SNIMKY]) => {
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
    const [ux, uy] = svet(-1, SNIMKY ? 0 : -0.22), L = Math.hypot(ux, uy), pul = 4000, S0 = [wx + sx + ux / L * 6.5 * Q, wy + sy + uy / L * 6.5 * Q];
    window.__trasa = { p: [-1, 1].map((k) => [S0[0] + k * pul * ux / L, S0[1] + k * pul * uy / L]), L: [0, 2 * pul], delka: 2 * pul };
    window.__cas = Math.ceil(Date.parse('2026-12-24T17:00:00+01:00') / 1000 / S.OKNO) * S.OKNO * 1000 + S.LET * 500;
    window.__anim = { cas: window.__cas, naPx: S.LET * 1000 * L / (2 * pul * px) };   // ms letu na 1 bod obrázku
    const el = document.createElement('div'); el.id = 'prani'; el.innerHTML = '<b></b><i></i>'; el.children[0].textContent = P.nadpis; el.children[1].textContent = P.podnadpis; document.body.append(el);
    await document.fonts.ready; await cekej(5000);
  }, [P, SNIMKY]);
  if (SNIMKY) {                                                          // smyčka: začíná Santou uprostřed, odletí vlevo a znovu přiletí zprava
    const dir = path.join('build', 'prani', P.slug), N = 177, CESTA = 2150, x0 = (P.santa || [600])[0]; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    for (let i = 0; i < N; i++) {
      let d = CESTA * i / N; if (x0 - d < -560) d -= CESTA;
      await page.evaluate(([d, i]) => new Promise((ok) => { window.__cas = window.__anim.cas + d * window.__anim.naPx; window.__perf = 1e6 + i * 1000 / 30; requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok))); }), [d, i]);
      await page.screenshot({ path: path.join(dir, `${String(i).padStart(3, '0')}.png`) });
    }
    await page.close(); return console.log(P.slug, N, 'snímků');
  }
  const jpg = path.join(SITE, 'prani', `${P.slug}.jpg`);
  await page.screenshot({ path: jpg, type: 'jpeg', quality: 86 });
  await page.close();
  const url = stranka({ slozka: 'prani', slug: P.slug, titulek: P.titulek, popis: P.popis, cil: `../${dotaz}#zima-noc@${P.lat},${P.lon},${P.odkaz_km || P.km}` });
  console.log(P.slug, Math.round(fs.statSync(jpg).size / 1024), 'kB', url);
}
await Promise.all(prani.map(jedno));
await browser.close(); server.close();
