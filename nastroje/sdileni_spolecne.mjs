// Společné pro stránky s vlastním náhledem při sdílení (nastroje/prani.mjs, nastroje/mista_sdileni.mjs)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const SITE = path.resolve('site'), MESTO = JSON.parse(fs.readFileSync('mesto.json', 'utf8')), WEB = (MESTO.url || '').replace(/\/$/, '');
const E = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
export const BEZ_PANELU = '#panel,#fold,#minimap,#scale,#mbar,#card,#toast,#follow,.px-btn,.izomapa-slot-tabs{display:none!important}';

export async function serverSite() {                                     // statický server jen na 127.0.0.1
  const server = http.createServer((req, res) => {
    const p = path.join(SITE, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
    if (!p.startsWith(SITE)) { res.writeHead(403); return res.end(); }
    fs.readFile(p, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' }); res.end(b); });
  }).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  return { server, base: `http://127.0.0.1:${server.address().port}/` };
}

// stránka <slozka>/<slug>.html s obrázkem <slug>.jpg (1200×630), která hned přesměruje do mapy na adresu cil (relativní)
export function stranka({ slozka, slug, titulek, popis, cil }) {
  const v = crypto.createHash('sha1').update(fs.readFileSync(path.join(SITE, slozka, `${slug}.jpg`))).digest('hex').slice(0, 8);   // WhatsApp i mezipaměti si obrázek pamatují podle adresy, změněný proto dostane novou
  const url = `${WEB}/${slozka}/${slug}.html`;
  fs.writeFileSync(path.join(SITE, slozka, `${slug}.html`), `<!doctype html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${E(titulek)}</title>
<meta name="description" content="${E(popis)}">
<meta property="og:type" content="website"><meta property="og:locale" content="cs_CZ">
<meta property="og:title" content="${E(titulek)}"><meta property="og:description" content="${E(popis)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${WEB}/${slozka}/${slug}.jpg?v=${v}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<style>body{margin:0;background:#141a30;color:#fff;font:18px system-ui,sans-serif;text-align:center}img{width:100%;max-width:900px}a{color:#ffd84a}</style>
<script>location.replace(${JSON.stringify(cil).replace(/</g, '\\u003c')})</script>
</head><body><a href="${E(cil)}"><img src="${slug}.jpg?v=${v}" alt="${E(titulek)}"><p>Otevřít mapu</p></a></body></html>
`);
  return url;
}
