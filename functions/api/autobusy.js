// Cloudflare: which vehicle runs which trip, from the PID GTFS-Realtime feed (Golemio, no key), so the map can draw real bus types.
// Query: linky=335,337 (public line numbers). Answer: {"v":[[line, start of trip (s from midnight), lat, lon, fleet number, kind]]},
// kind 'k' = articulated, 's' = standard, null = unknown (the map draws a standard bus). The whole feed (~300 kB) is read at most
// once per 30 s for all visitors; an outage is cached too. The feed has only the fleet number; the kind comes from autobusy_typy.js and,
// when the secret GOLEMIO_API_KEY is set, from the Golemio API (vehicle_descriptor), at most 4 new vehicles per refresh, kept for a week.
import { TYPY, druhVozu } from './autobusy_typy.js';

const FEED = 'https://api.golemio.cz/v2/vehiclepositions/gtfsrt/vehicle_positions.pb';
const DETAIL = 'https://api.golemio.cz/v2/public/vehiclepositions/';
const JSON_H = { 'content-type': 'application/json; charset=utf-8' };
const TXT = new TextDecoder();

// minimal protobuf reader: calls cb(field, value) for one message; value = number for varint, [start, end] for bytes, start for fixed32
function pole(b, i, end, cb) {
  const varint = () => { let r = 0, m = 1, c; do { c = b[i++]; r += (c & 127) * m; m *= 128; } while (c > 127 && i < end); return r; };
  while (i < end) {
    const k = varint(), f = Math.floor(k / 8), t = k & 7;
    if (t === 0) cb(f, varint());
    else if (t === 2) { const n = varint(); if (i + n > end) throw new RangeError('protobuf'); cb(f, [i, i + n]); i += n; }
    else if (t === 5) { cb(f, i); i += 4; } else if (t === 1) { cb(f, i); i += 8; } else throw new RangeError('protobuf');
  }
}

export function vozy(b, linky) {                       // [[line, start, lat, lon, fleet number, vehicle id]]
  const out = [], dv = new DataView(b.buffer, b.byteOffset, b.byteLength), s = (q) => TXT.decode(b.subarray(q[0], q[1]));
  pole(b, 0, b.length, (f, ent) => {
    if (f !== 2) return;
    let veh = null; pole(b, ent[0], ent[1], (g, v) => { if (g === 4) veh = v; });
    if (!veh) return;
    let trip, pos, desc; pole(b, veh[0], veh[1], (g, v) => { if (g === 1) trip = v; else if (g === 2) pos = v; else if (g === 8) desc = v; });
    if (!trip || !pos || !desc) return;
    let route = '', start = ''; pole(b, trip[0], trip[1], (g, v) => { if (g === 5) route = s(v); else if (g === 2) start = s(v); });
    const line = route.replace(/^L/, ''), h = /^(\d+):(\d\d):(\d\d)$/.exec(start);
    if (!linky.has(line) || !h) return;
    let la, lo, id = '', cislo = '';
    pole(b, pos[0], pos[1], (g, v) => { if (g === 1) la = dv.getFloat32(v, true); else if (g === 2) lo = dv.getFloat32(v, true); });
    pole(b, desc[0], desc[1], (g, v) => { if (g === 1) id = s(v); else if (g === 2) cislo = s(v); });
    if (Number.isFinite(la) && Number.isFinite(lo)) out.push([line, +h[1] * 3600 + +h[2] * 60 + +h[3], +la.toFixed(5), +lo.toFixed(5), cislo, id]);
  });
  return out;
}

async function typ(id, key, cache, smi) {                   // kind from the Golemio API: the answer (also "not found") is kept, a failure is not
  const k = new Request('https://izomapa.invalid/typ/' + encodeURIComponent(id)), c = await cache.match(k);
  if (c) return { t: (await c.json()).t, nove: false };
  if (!smi) return { t: null, nove: false };
  const r = await fetch(DETAIL + encodeURIComponent(id) + '?scopes=vehicle_descriptor', { headers: { 'x-access-token': key, accept: 'application/json' }, signal: AbortSignal.timeout(3000) });
  if (!r.ok) return { t: null, nove: true };
  const t = druhVozu((await r.json())?.vehicle_descriptor?.vehicle_type);
  await cache.put(k, new Response(JSON.stringify({ t }), { headers: { ...JSON_H, 'cache-control': `public, max-age=${t ? 604800 : 3600}` } }));
  return { t, nove: true };
}

export async function onRequest({ request, env = {} }) {
  const chce = [...new Set((new URL(request.url).searchParams.get('linky') || '').split(',').filter(Boolean))].sort();
  if (!chce.length || chce.length > 40 || !chce.every((q) => /^[0-9A-Za-z]{1,5}$/.test(q))) return new Response('{"v":[]}', { status: 400, headers: JSON_H });
  const cache = caches.default, key = new Request('https://izomapa.invalid/autobusy?linky=' + chce.join(','));
  let r = await cache.match(key);
  if (r) return r;
  let v = [];
  try {
    const up = await fetch(FEED, { headers: { 'user-agent': 'izomapa-autobusy/1.0' }, signal: AbortSignal.timeout(6000) });
    if (up.ok) v = vozy(new Uint8Array(await up.arrayBuffer()), new Set(chce));
    let dotazy = 0;
    for (const q of v) {
      const id = q[5]; q[5] = TYPY[q[4]] || null;
      if (q[5] || !env.GOLEMIO_API_KEY || !id) continue;
      try { const x = await typ(id, env.GOLEMIO_API_KEY, cache, dotazy < 4); q[5] = x.t; if (x.nove) dotazy++; } catch { dotazy++; }
    }
  } catch { v = []; }
  r = new Response(JSON.stringify({ v }), { headers: { ...JSON_H, 'cache-control': 'public, max-age=30' } });
  await cache.put(key, r.clone());
  return r;
}
