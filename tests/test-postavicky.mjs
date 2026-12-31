// Testy knihovny postavicky a doplňků kocar, opicka, zanikle bez prohlížeče: node tests/test-postavicky.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), cti = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
// stránka nanečisto: prvky a plátna, která nic nekreslí, a rozhraní mapy s pohledem 5 bodů na metr
function svet(search = '') {
  const kresli = () => new Proxy({ canvas: { width: 800, height: 600 }, getTransform: () => ({ a: 1 }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) }, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  const prvek = (tag) => { const g = tag === 'canvas' ? kresli() : null, L = {}; return { tag, style: {}, deti: [], width: 1, height: 1, append(...q) { this.deti.push(...q); }, before() {}, remove() { this.pryc = true; }, setAttribute() {}, addEventListener(n, f) { L[n] = f; }, getContext: () => g, getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }), closest() { return this; }, get clientWidth() { return 800; }, L }; };
  const osd = prvek('div'), body = prvek('body'), pluginy = {}, klik = [], snimek = [], libs = {}, ids = { osd };
  const vrstvy = prvek('div'), ins = vrstvy.append; vrstvy.append = function (...q) { ins.apply(this, q); for (const l of q) for (const d of l.deti) if (d.id) ids[d.id] = d; };
  const document = { getElementById: (i) => ids[i] || null, createElement: prvek, querySelector: () => vrstvy, body };
  const MPP = 0.2, toImg = (x, y, z) => [(x - y) * 0.7071 / MPP, (-(x + y) * 0.35355 - z * 0.866) / MPP];
  const api = {
    registerLib: (i, l) => { libs[i] = l; }, getLib: (i) => libs[i], registerPlugin: (i, p) => { pluginy[i] = p; }, gz: () => 0, toImg, budova: () => 8, addTrees() {}, onChunkData() {}, occluded: () => false, drawOccluded() {}, panTo() {},
    getCam: () => ({ mpp: MPP, w: 10000 }), getView: () => ({ x: 0, y: 0, zoom: 1 }), getEnvironment: () => ({ season: 'summer' }), onMapClick: (f, o) => klik.push([o.priority, f]), onFrame: (f) => snimek.push(f), getPluginData: (i) => api.data[i], data: {},
  };
  const window = { Izomapa: api }, w = vm.createContext({ window, document, location: { search }, URLSearchParams, performance, ImageData: class { constructor(w, h) { this.data = new Uint8ClampedArray(w * h * 4); } }, matchMedia: () => ({ matches: false }), innerWidth: 800, innerHeight: 600, setTimeout: () => 0, fetch: () => new Promise(() => {}), Intl, Date, Math, console });
  const nacti = (f) => vm.runInContext(cti(f), w, { filename: f });
  nacti('knihovny/postavicky/postavicky.js');
  return { api, window, nacti, body, ids, klik, P: libs.postavicky, zapni(id, data) { api.data[id] = data; nacti(`doplnky/${id}/${id}.js`); pluginy[id].onInit(api); }, kresliSnimek: (v) => { for (const f of snimek) f(kresli(), { sx: 1, ox: 400, oy: 300, night: 0, snowy: false, weather: 'clear', vis: () => true, ...v }, 0); } };
}
const testy = [], test = (jm, fn) => testy.push([jm, fn]), { P } = svet();

test('los podle data: stejný den stejný, další den jiný, vystřídají se všechna místa', () => {
  for (const n of [2, 3, 11, 12, 43]) {
    const D = Array.from({ length: 5 * n }, (_, d) => P.losDne(20000 + d, n, 3));
    D.forEach((v, i) => { assert.equal(v, P.losDne(20000 + i, n, 3)); assert.ok(v >= 0 && v < n); if (i) assert.notEqual(v, D[i - 1], `den ${i}, n ${n}`); });
    const od = Math.ceil(20000 / n) * n; assert.equal(new Set(Array.from({ length: n }, (_, d) => P.losDne(od + d, n, 3))).size, n);
  }
  assert.ok(P.losDne(-5, 7) >= 0 && P.losDne(5, 1) === 0);
});

test('pražský čas: den se mění o pražské půlnoci v létě i v zimě', () => {
  const t = (s) => P.praha(Date.parse(s));
  assert.equal(t('2026-07-04T22:00:05Z').sec, 5); assert.equal(t('2026-12-31T23:00:00Z').sec, 0);
  assert.equal(t('2026-12-31T23:00:00Z').den, t('2026-12-31T22:59:59Z').den + 1);
  assert.equal(t('2026-07-05T10:00:00Z').sec, 12 * 3600);
});

test('trasa: okruh s otočkou je souvislý, směr se mění plynule, zastávky sedí', () => {
  const T = P.trasa([[0, 0], [100, 0], [100, 50], [100, 0], [0, 0]]), otocky = 2;
  assert.ok(Math.abs(T.L - (300 + otocky * P.OT)) < 1e-6, `délka ${T.L}`);
  for (let s = 0; s < T.L; s += 0.5) {
    const a = T.at(s), b = T.at(s + 0.5), du = Math.abs(Math.atan2(Math.sin(b.u - a.u), Math.cos(b.u - a.u)));
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 0.51 && du < 0.4, `skok v ${s} m`);
  }
  const z = T.at(T.sTras(125)); assert.ok(Math.hypot(z.x - 100, z.y - 25) < 0.01);
  const v = T.at(50, 2); assert.ok(Math.abs(v.x - 50) < 0.01 && Math.abs(v.y + 2) < 0.01, 'vpravo od osy');
});

test('plán jízdy: stojí na zastávce, zbytek periody čeká na začátku, opakuje se', () => {
  const pl = P.plan(100, [[40, 20]], 2, 120);
  assert.deepEqual([P.kde(pl, 10).s, P.kde(pl, 10).jede], [20, true]);
  assert.deepEqual([P.kde(pl, 30).s, P.kde(pl, 30).jede, P.kde(pl, 30).st], [40, false, 10]);
  assert.deepEqual([P.kde(pl, 110).s, P.kde(pl, 110).jede], [100, false]);
  assert.equal(P.kde(pl, 130).s, 20); assert.ok(P.kde(P.plan(100, [], 2), 49).jede);
});

const HVEZDA = () => ({ stavby: [{ nazev: 'Dům (zaniklý)', p: [[0, 0], [30, 0], [30, 12], [0, 12]], okap: 6, hreben: 11, strecha: 'valbova', text: 'Stál tu dům.', odkaz: { text: 'Příběh', url: 'https://example.cz/x' }, stromy: 'a' }] });
const okenko = (S) => S.body.deti.filter((d) => !d.pryc).map((d) => ({ texty: d.deti.map((q) => q.textContent), odkaz: d.deti.find((q) => q.tag === 'a') }));
const klikni = (S, X, Y) => [...S.klik].sort((a, b) => b[0] - a[0]).some(([, f]) => f({ screenX: X, screenY: Y }));

test('klik na zaniklou stavbu: okénko s textem a bezpečným odkazem, vedle ní nic, vypnutá vrstva nereaguje', () => {
  const S = svet(); S.zapni('zanikle', HVEZDA()); S.kresliSnimek();
  const [ix, iy] = S.api.toImg(15, 6, 6), X = 400 + ix, Y = 300 + iy;
  assert.equal(klikni(S, X, Y), true);
  const [o] = okenko(S); assert.ok(o.texty.includes('Dům (zaniklý)') && o.texty.includes('Stál tu dům.') && o.texty.includes('Dnes už nestojí, podoba je přibližná'), o.texty.join('|'));
  assert.equal(o.odkaz.target, '_blank'); assert.equal(o.odkaz.rel, 'noopener');
  assert.equal(klikni(S, X + 390, Y), false); assert.equal(okenko(S).length, 0);
  S.ids['l-zanikle'].checked = false; S.kresliSnimek(); assert.equal(klikni(S, X, Y), false);
  S.ids['l-zanikle'].checked = true; S.kresliSnimek({ sx: 0.1 }); assert.equal(klikni(S, X, Y), false, 'při oddálení nic');
});

test('okénko pustí jen odkaz na https', () => {
  const S = svet(), D = HVEZDA(); D.stavby[0].odkaz.url = 'javascript:alert(1)'; S.zapni('zanikle', D); S.kresliSnimek();
  const [ix, iy] = S.api.toImg(15, 6, 6); klikni(S, 400 + ix, 300 + iy); assert.equal(okenko(S)[0].odkaz, undefined);
});

test('opička: ukázka podle pořadí, dnešní podle data, klik otevře okénko', () => {
  const D = { nadpis: 'Našli jste ji!', text: 'T', stavby: [1, 2, 3, 4].map((k) => ({ nazev: `s${k}`, x: k * 10, y: 0, h: 5 })) };
  const S = svet('?opicka=3'); S.zapni('opicka', D); assert.equal(S.window.IzoOpicka.dnes().nazev, 's3');
  S.kresliSnimek(); const [ix, iy] = S.api.toImg(30, 0, 5); assert.equal(klikni(S, 400 + ix, 300 + iy), true); assert.equal(okenko(S)[0].texty[0], 'Našli jste ji!');
  const Z = svet('?opicka=5'); Z.zapni('opicka', D); assert.equal(Z.window.IzoOpicka.dnes().nazev, 's1');
  const T = svet(); T.zapni('opicka', D); assert.equal(T.window.IzoOpicka.dnes().nazev, D.stavby[P.losDne(P.praha().den, 4, 3)].nazev);
});

test('nové doplňky nelosují náhodně, nic neukládají a nevkládají HTML', () => {
  for (const f of ['knihovny/postavicky/postavicky.js', ...['kocar', 'fotograf', 'opicka', 'zanikle', 'veteran'].map((i) => `doplnky/${i}/${i}.js`)]) assert.doesNotMatch(cti(f), /Math\.random|localStorage|sessionStorage|innerHTML|insertAdjacentHTML|document\.cookie/, f);
});

let chyb = 0;
for (const [jm, fn] of testy) { try { fn(); console.log('ok  ', jm); } catch (e) { chyb++; console.error('CHYBA', jm, '\n', e.message); } }
process.exit(chyb ? 1 : 0);
