import assert from 'node:assert/strict';
import fs from 'node:fs';
// přiřazení skutečných vozů ke spojům v mapě (web/js/83-autobusy.js)
const js = fs.readFileSync('web/js/83-autobusy.js', 'utf8');
const src = js.match(/function busyPrirad[\s\S]*?\n {2}\}\n/)[0];
const MHD = { routes: [['335', 3], ['337', 3]], trips: [[0, 0, 0, 100], [0, 1, 0, 100], [1, 0, 0, 100], [0, 0, 0, 900]] };
const mhdPos = (t) => ({ x: t[1] ? 5000 : 0, y: 0 }), cam = { lon0: 14, lat0: 50, kx: 1000, ky: 1000 }, BUSY = { voz: new Map() };
const prirad = Function('BUSY', 'MHD', 'mhdPos', 'cam', src + ' return busyPrirad;')(BUSY, MHD, mhdPos, cam), act = [[0, 5], [1, 5], [2, 5], [3, 0, 60]];
prirad([['335', 100, 50, 19, '9949', 'k'], ['335', 100, 50, 14.1, '9131', 's'], ['444', 100, 50, 14, '1', 'k']], act);
assert.deepEqual([...BUSY.voz].sort((a, b) => a[0] - b[0]), [[0, { cislo: '9131', druh: 's' }], [1, { cislo: '9949', druh: 'k' }]], 'dva směry ve stejný čas rozliší poloha, cizí linka nic');
prirad([['335', 100, 50, 19, '9949', null]], act); assert.equal(BUSY.voz.get(1).druh, 'k', 'výpadek typu známý druh nesmaže');
prirad([['335', 100, 50, 19, '9000', null]], act); assert.equal(BUSY.voz.get(1).druh, null, 'jiný vůz druh nepřevezme');
prirad([], act); assert.equal(BUSY.voz.size, 2);
// kloub: díly na sebe vždy navazují, v zatáčce i ve frontě
const kd = Function(js.match(/const KLOUB = [\s\S]*?(?=\n {2}function drawKloub)/)[0] + ' return kloubDily;')();
const R = 9, oblouk = (off) => ({ x: R * Math.sin(off / R), y: R - R * Math.cos(off / R), z: 1, dx: Math.cos(off / R), dy: Math.sin(off / R) });
for (const [o, misto] of [[oblouk(0), oblouk], [{ x: 5, y: 5, z: 0, dx: 0, dy: 3 }, null], [oblouk(0), (off) => ({ x: Math.abs(off), y: 0, z: 0, dx: Math.sign(off) || 1, dy: 0 })]]) {
  const [a, b] = kd(o, misto), k1 = [a.x - a.dx * 5.4, a.y - a.dy * 5.4], k2 = [b.x + b.dx * 3.6, b.y + b.dy * 3.6];
  assert.ok(Math.hypot(k1[0] - k2[0], k1[1] - k2[1]) < 1e-6, 'díly se dotýkají v kloubu'); assert.ok(Math.abs(Math.hypot(b.dx, b.dy) - 1) < 1e-9);
}
const [a_, b_] = kd(oblouk(0), oblouk); assert.ok(a_.dx * b_.dy - a_.dy * b_.dx < -0.3, 'v oblouku se vůz láme');
console.log('OK: vůz se přiřadí podle linky, času výjezdu a polohy');
