// výřezy mapy přímo ze scény, bez renderu dlaždic (zkušební přehled: python nastroje/prehled_zmen.py <stará> --zkusebni)
//   node nastroje/vyrezy_render.mjs seznam.json     [{dir, pam, q, sezona, x, y, z, span, out}, …] x, y v místních metrech čtverce
import fs from 'node:fs'; import path from 'node:path';
import { ROOT, server, prohlizec, stranka } from '../pamatky/_spolecne.mjs';

const L = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), klic = (v) => JSON.stringify([v.dir, v.pam, v.q || '', v.sezona || 'summer']);
const srv = await server(), browser = await prohlizec();
for (const k of [...new Set(L.map(klic))]) {                                     // po scénách: každá se načte jednou a hned zavře (málo paměti)
  const [dir, pam, q, sezona] = JSON.parse(k), page = await stranka(browser, srv.address().port, dir, `pam=${pam}${q}`, sezona);
  for (const v of L.filter((w) => klic(w) === k)) {
    const url = await page.evaluate(async (a) => {
      const im = new Image(); im.src = window.renderView(...a); await im.decode();
      const c = document.createElement('canvas'), h = Math.round(im.height * 0.8); c.width = im.width; c.height = h;
      const g = c.getContext('2d'); g.fillStyle = '#10131c'; g.fillRect(0, 0, c.width, h); g.drawImage(im, 0, Math.round(-im.height * 0.1)); return c.toDataURL('image/jpeg', 0.88);
    }, [225, v.x, v.y, v.z, 0, v.span, true]);
    fs.writeFileSync(path.join(ROOT, v.out), Buffer.from(url.split(',')[1], 'base64'));
  }
  if (page.chyby.length) console.log(k, page.chyby.slice(0, 3));
  await page.close();
}
await browser.close(); srv.close(); console.log('výřezů', L.length);
