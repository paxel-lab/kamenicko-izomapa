// Animované přáníčko: snímky z `node nastroje/prani.mjs --snimky <slug>` složí do podklady/prani/<slug>.mp4 (30 snímků/s, 5,9 s, bez zvuku).
// WhatsApp z GIF souboru udělá stojící obrázek; video do 6 s jde v telefonu poslat přepínačem GIF a přehrává se samo.
// Potřebuje nainstalovaný Chrome (kodér H.264): node nastroje/prani_video.mjs <slug>
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const slug = process.argv[2], D = path.join('build', 'prani', slug), FPS = 30, W = 1200, H = 630;
const F = fs.readdirSync(D).filter((f) => f.endsWith('.png')).sort(), br = await chromium.launch({ channel: 'chrome' }), p = await br.newPage();
await p.route('http://localhost/**', (r) => { const n = path.basename(new URL(r.request().url()).pathname); return n ? r.fulfill({ body: fs.readFileSync(path.join(D, n)), contentType: 'image/png' }) : r.fulfill({ contentType: 'text/html', body: '<p>' }); });
await p.goto('http://localhost/');
const V = await p.evaluate(async ([F, FPS, W, H]) => {
  const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  const out = []; let desc = null, chyba = null;
  const enc = new VideoEncoder({ error: (e) => { chyba = String(e); }, output: (c, m) => { if (m?.decoderConfig?.description) desc = b64(new Uint8Array(m.decoderConfig.description)); const u = new Uint8Array(c.byteLength); c.copyTo(u); out.push([b64(u), c.type === 'key']); } });
  enc.configure({ codec: 'avc1.4D401F', width: W, height: H, bitrate: 6e6, framerate: FPS, latencyMode: 'realtime', avc: { format: 'avc' } });   // realtime = bez B-snímků, pořadí snímků = pořadí v souboru
  for (let i = 0; i < F.length; i++) {
    const im = await createImageBitmap(await (await fetch('/' + F[i])).blob()), f = new VideoFrame(im, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
    enc.encode(f, { keyFrame: i % FPS === 0 }); f.close(); im.close(); if (enc.encodeQueueSize > 4) await new Promise((r) => setTimeout(r, 20));
  }
  await enc.flush(); return { out, desc, chyba };
}, [F, FPS, W, H]);
await br.close();
if (V.chyba || V.out.length !== F.length) throw new Error(`kodér: ${V.chyba || `${V.out.length} z ${F.length} snímků`}`);

// obyčejné MP4: hlavička (moov) vpředu, jeden blok dat, stálá délka snímku
const S = V.out.map(([d]) => Buffer.from(d, 'base64')), n = S.length;
const u32 = (...a) => { const b = Buffer.alloc(a.length * 4); a.forEach((v, i) => b.writeUInt32BE(v >>> 0, i * 4)); return b; }, u16 = (...a) => { const b = Buffer.alloc(a.length * 2); a.forEach((v, i) => b.writeUInt16BE(v, i * 2)); return b; };
const box = (t, ...c) => { const d = Buffer.concat(c); return Buffer.concat([u32(d.length + 8), Buffer.from(t), d]); }, z = (k) => Buffer.alloc(k), M = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
const klice = V.out.map(([, k], i) => (k ? i + 1 : 0)).filter(Boolean), ftyp = box('ftyp', Buffer.from('isom'), u32(512), Buffer.from('isomiso2avc1mp41'));
const moov = (off) => box('moov',
  box('mvhd', u32(0, 0, 0, FPS, n, 0x10000), u16(0x100, 0), z(8), M, z(24), u32(2)),
  box('trak', box('tkhd', u32(3, 0, 0, 1, 0, n), z(8), u16(0, 0, 0, 0), M, u32(W << 16, H << 16)),
    box('mdia', box('mdhd', u32(0, 0, 0, FPS, n), u16(0x55c4, 0)), box('hdlr', u32(0, 0), Buffer.from('vide'), z(12), Buffer.from('VideoHandler\0')),
      box('minf', box('vmhd', u32(1), z(8)), box('dinf', box('dref', u32(0, 1), box('url ', u32(1)))),
        box('stbl', box('stsd', u32(0, 1), box('avc1', z(6), u16(1), z(16), u16(W, H), u32(0x480000, 0x480000, 0), u16(1), z(32), u16(24, 0xffff), box('avcC', Buffer.from(V.desc, 'base64')))),
          box('stts', u32(0, 1, n, 1)), box('stss', u32(0, klice.length, ...klice)), box('stsc', u32(0, 1, 1, n, 1)), box('stsz', u32(0, 0, n, ...S.map((s) => s.length))), box('stco', u32(0, 1, off)))))));
const cil = path.join('podklady', 'prani', `${slug}.mp4`), off = ftyp.length + moov(0).length + 8;
fs.mkdirSync(path.dirname(cil), { recursive: true });
fs.writeFileSync(cil, Buffer.concat([ftyp, moov(off), box('mdat', ...S)]));
console.log(cil, n, 'snímků', (n / FPS).toFixed(1), 's', Math.round(fs.statSync(cil).size / 1024), 'kB');
