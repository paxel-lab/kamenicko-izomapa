// Obrázky náhledu pro sdílení pojmenovaných budov: site/misto/<slug>.jpg a .html a seznam site/misto/seznam.json { oid: slug },
// podle kterého tlačítko „Sdílet budovu“ v kartě pošle odkaz s vlastním náhledem (ostatní budovy sdílí obecný odkaz ?b=<oid>).
// Spustit po ./postav.sh (render nebo změna názvů): node nastroje/mista_sdileni.mjs [slug …]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { SITE, MESTO, BEZ_PANELU, serverSite, stranka } from './sdileni_spolecne.mjs';

const chci = process.argv.slice(2), DIR = path.join(SITE, 'misto');
export const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'misto';
const budovy = fs.readdirSync(path.join(SITE, 'overlay')).filter((f) => f.endsWith('.json'))
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(SITE, 'overlay', f), 'utf8')).buildings || []).filter((b) => b.name && b.oid)
  .sort((a, b) => (a.oid < b.oid ? -1 : 1));
const pocet = {}, seznam = {};
for (const b of budovy) { const s = slug(b.name), n = pocet[s] = (pocet[s] || 0) + 1; b.slug = n > 1 ? `${s}-${n}` : s; seznam[b.oid] = b.slug; }
fs.mkdirSync(DIR, { recursive: true });
const platne = new Set(Object.values(seznam));
for (const f of fs.readdirSync(DIR)) if (/\.(jpg|html)$/.test(f) && !platne.has(f.replace(/\.\w+$/, ''))) fs.unlinkSync(path.join(DIR, f));   // místo, které už v mapě není

const { server, base } = await serverSite(), browser = await chromium.launch(), fronta = budovy.filter((b) => !chci.length || chci.includes(b.slug));
let chyb = 0, bajtu = 0;
async function delnik() {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(`${base}#leto@${MESTO.lat ?? 49.9},${MESTO.lon ?? 14.58},0.3`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.Izomapa, null, { timeout: 60000 });
  await page.addStyleTag({ content: `${BEZ_PANELU} #misto{position:fixed;inset:0;z-index:99999;pointer-events:none;font-family:var(--display);color:#fff;box-shadow:inset 0 0 0 10px #1f2a44,inset 0 0 0 14px #cc5a38} #misto div{position:absolute;left:14px;right:14px;bottom:14px;padding:16px 28px 20px;background:rgba(31,42,68,.93);font-size:50px;line-height:1.05} #misto small{display:block;font-size:27px;color:#e9b49f;margin-top:4px}` });
  await page.evaluate((mesto) => {
    const l = document.getElementById('l-labels'); if (l.checked) l.click();
    window.Izomapa.setEnvironment({ season: 'summer', weather: 'clear', night: 0 }); window.Izomapa.setPinsVisible(false);
    const e = document.createElement('div'); e.id = 'misto'; e.innerHTML = '<div><span></span><small></small></div>'; e.querySelector('small').textContent = mesto; document.body.append(e);
  }, `Izometrická mapa · ${MESTO.nazev || 'Kamenice'}`);
  for (let b; (b = fronta.shift());) {
    try {
      const X = b.hull.map((p) => p[0]), Y = b.hull.map((p) => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
      const sirka = Math.max(420, Math.min(1500, Math.max((x1 - x0) * 1.9, (y1 - y0) * 3.4)));   // šířka obrázku v bodech mapy (0,2 m)
      await page.evaluate(async ([x, y, sirka, nazev]) => {
        const el = document.querySelector('#misto span'); el.textContent = nazev; el.style.fontSize = nazev.length > 40 ? '40px' : '';
        const I = window.Izomapa, W = I.getCam().w; cy = y + sirka * 0.045;
        const sedi = () => { const v = I.getView(); return Math.hypot(v.x - x, v.y - cy) < 3 && Math.abs(v.zoom * sirka / W - 1) < 0.02; };
        await I.nacti(x - sirka, y - sirka, x + sirka, y + sirka);
        for (let i = 0; ; i++) {                            // mapa se po načtení sama vrací na výchozí pohled: před snímkem ověřit, že je opravdu tady
          I.panTo(x, cy, W / sirka, false); await new Promise((r) => setTimeout(r, 2600));
          if (sedi()) break; if (i > 5) throw new Error('mapa nezůstala na místě');
        }
      }, [(x0 + x1) / 2, (y0 + y1) / 2, sirka, b.name]);
      let buf; for (const q of [84, 74, 62, 50]) { buf = await page.screenshot({ type: 'jpeg', quality: q }); if (buf.length < 290000) break; }   // starší WhatsApp větší náhledy vynechá
      fs.writeFileSync(path.join(DIR, `${b.slug}.jpg`), buf); bajtu += buf.length;
      stranka({ slozka: 'misto', slug: b.slug, titulek: b.name, popis: [(b.addr || [])[0], 'Podívejte se na místo v izometrické mapě.'].filter(Boolean).join(' · '), cil: `../?b=${encodeURIComponent(b.oid)}#@${b.lat},${b.lon},${Math.max(0.1, sirka * 0.0002).toFixed(2)}` });
    } catch (e) { chyb++; console.error('CHYBA', b.slug, e.message); }
  }
  await page.close();
}
const N = Math.min(4, fronta.length), celkem = fronta.length;
await Promise.all(Array.from({ length: N }, delnik));
fs.writeFileSync(path.join(DIR, 'seznam.json'), JSON.stringify(seznam));
await browser.close(); server.close();
console.log(`míst ${celkem}, ${Math.round(bajtu / 1024)} kB${chyb ? `, chyb ${chyb}` : ''}`);
process.exit(chyb ? 1 : 0);
