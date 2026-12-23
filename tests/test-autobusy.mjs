import assert from 'node:assert/strict';
import { onRequest, vozy } from '../functions/api/autobusy.js';
import { druhVozu } from '../functions/api/autobusy_typy.js';
// malý zapisovač protobufu: [číslo pole, text | bajty | {f: float}]
const vi = (n) => { const o = []; do { o.push((n % 128) | (n > 127 ? 128 : 0)); n = Math.floor(n / 128); } while (n); return o; };
const msg = (...p) => p.flatMap(([f, v]) => {
  if (typeof v === 'number') return [...vi(f * 8), ...vi(v)];
  if (v.f !== undefined) return [...vi(f * 8 + 5), ...new Uint8Array(new Float32Array([v.f]).buffer)];
  const b = typeof v === 'string' ? [...new TextEncoder().encode(v)] : v; return [...vi(f * 8 + 2), ...vi(b.length), ...b];
});
const vuz = (route, start, id, cislo) => [2, msg([1, 'e'], [4, msg([1, msg([1, 't'], [2, start], [5, route])], [2, msg([1, { f: 49.9 }], [2, { f: 14.58 }])], [5, 1798021155], [8, msg([1, id], [2, cislo])])])];
const feed = new Uint8Array(msg([1, msg([1, '2.0'])], vuz('L339', '11:15:00', 'service-3-9949', '9949'), vuz('L337', '25:05:00', 'service-3-9933', '9933'), vuz('L104', '10:00:00', 'service-3-2059', '2059')));
assert.deepEqual(vozy(feed, new Set(['339', '337'])).map((q) => [q[0], q[1], q[4]]), [['339', 40500, '9949'], ['337', 90300, '9933']], 'jen chtěné linky, čas i po půlnoci');
const store = new Map(); let calls = [];
globalThis.caches = { default: { match: async (r) => store.get(r.url)?.clone(), put: async (r, v) => { store.set(r.url, v); } } };
const ask = (q, env) => onRequest({ request: new Request('http://x/api/autobusy' + q), env });
globalThis.fetch = async (u, o) => {
  calls.push([String(u), o]);
  return String(u).endsWith('.pb') ? new Response(feed) : new Response(JSON.stringify({ vehicle_descriptor: { vehicle_type: 'SOR NS 18' } }));
};
let r = await ask('?linky=339,337'); let j = await r.json();
assert.deepEqual(j.v.map((q) => [q[4], q[5]]), [['9949', 'k'], ['9933', null]], 'bez klíče jen ověřené vozy');
await ask('?linky=337,339'); assert.equal(calls.length, 1, 'pořadí linek nemění mezipaměť');
store.clear(); calls = [];
j = await (await ask('?linky=339,337', { GOLEMIO_API_KEY: 'zkusebni' })).json();
assert.deepEqual(j.v.map((q) => q[5]), ['k', 'k']); assert.equal(calls[1][1].headers['x-access-token'], 'zkusebni');
assert.ok(!JSON.stringify(j).includes('zkusebni'), 'klíč nesmí ven');
// nejvýš 4 nové vozy na jedno obnovení, už známé se ukážou vždy, i když jsou v datech až za novými
const vic = (ids) => new Uint8Array(msg(...ids.map((c) => vuz('L335', '10:00:00', 'service-3-' + c, String(c)))));
let ted = vic([1]); globalThis.fetch = async (u) => (String(u).endsWith('.pb') ? new Response(ted) : new Response(JSON.stringify({ vehicle_descriptor: { vehicle_type: 'SOR NB 18' } })));
store.clear(); await ask('?linky=335', { GOLEMIO_API_KEY: 'x' });
ted = vic([2, 3, 4, 5, 6, 1]); for (const k of store.keys()) if (k.includes('/autobusy?')) store.delete(k);
j = await (await ask('?linky=335', { GOLEMIO_API_KEY: 'x' })).json(); assert.deepEqual(j.v.map((q) => q[5]), ['k', 'k', 'k', 'k', null, 'k']);
for (const q of ['', '?linky=', '?linky=a%2Fb', '?linky=' + Array.from({ length: 41 }, (_, i) => i).join(',')]) assert.equal((await ask(q)).status, 400);
for (const f of [async () => new Response('x', { status: 503 }), async () => { throw new Error('offline'); }, async () => new Response(new Uint8Array([18, 200, 1, 9]))]) {
  store.clear(); globalThis.fetch = f; r = await ask('?linky=339'); assert.equal(r.status, 200); assert.deepEqual(await r.json(), { v: [] }, 'výpadek = prázdný seznam');
}
for (const t of ['SOR NB 18', 'SOR NS 18', 'Iveco Urbanway 18M', "MAN NG 363 Lion's City G", 'Mercedes-Benz Citaro G', 'Solaris Urbino 18', 'Karosa C 943']) assert.equal(druhVozu(t), 'k', t);
for (const t of ['SOR NB 12', 'Iveco Crossway LE LINE 12M', 'MAN NL 293 Lion’s City', 'Karosa C954E.1360', 'Mercedes-Benz Citaro']) assert.equal(druhVozu(t), 's', t);
assert.equal(druhVozu(''), null);
console.log('OK: čtení GTFS-RT, výběr linek, druh vozu, klíč zůstává na serveru, výpadky');
