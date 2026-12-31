// Testy knihovny postavicky a doplňků kocar, opicka, zanikle, vodnik, taborak a pruvodce bez prohlížeče: node tests/test-postavicky.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), cti = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
// stránka nanečisto: prvky a plátna, která nic nekreslí, a rozhraní mapy s pohledem 5 bodů na metr
function svet(search = '') {
  const kresli = () => new Proxy({ canvas: { width: 800, height: 600 }, getTransform: () => ({ a: 1 }), createRadialGradient: () => ({ addColorStop() {} }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) }, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  const prvek = (tag) => { const g = tag === 'canvas' ? kresli() : null, L = {}; return { tag, style: {}, deti: [], width: 1, height: 1, append(...q) { this.deti.push(...q); }, before() {}, remove() { this.pryc = true; }, setAttribute() {}, addEventListener(n, f) { L[n] = f; }, click() { L.click?.({}); }, dispatchEvent(e) { L[e.type]?.(e); }, focus() {}, replaceWith() {}, replaceChildren(...q) { this.deti = q; }, querySelector: () => null, getContext: () => g, getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }), closest() { return this; }, get clientWidth() { return 800; }, L }; };
  const osd = prvek('div'), body = prvek('body'), pluginy = {}, klik = [], snimek = [], libs = {}, ids = { osd };
  const vrstvy = prvek('div'), ins = vrstvy.append; vrstvy.append = function (...q) { ins.apply(this, q); for (const l of q) for (const d of l.deti) if (d.id) ids[d.id] = d; };
  const document = { getElementById: (i) => ids[i] || null, createElement: prvek, querySelector: () => vrstvy, body, addEventListener() {} };
  const kresleno = { n: 0 }, env = { night: 0, weather: 'clear', season: 'summer', realTime: false, realWeather: false };
  const MPP = 0.2, toImg = (x, y, z) => [(x - y) * 0.7071 / MPP, (-(x + y) * 0.35355 - z * 0.866) / MPP];
  const api = {
    registerLib: (i, l) => { libs[i] = l; }, getLib: (i) => libs[i], registerPlugin: (i, p) => { pluginy[i] = p; }, gz: () => 0, toImg, budova: () => 8, addTrees() {}, onChunkData() {}, occluded: () => false, drawOccluded() { kresleno.n++; }, panTo() {}, nacti: async () => {},
    getCam: () => ({ mpp: MPP, w: 10000 }), getView: () => ({ x: 0, y: 0, zoom: 1 }), getEnvironment: () => ({ ...env }), setEnvironment(e) { if (typeof e.night === 'number' && e.realTime === undefined) env.realTime = false; if (e.weather !== undefined && e.realWeather === undefined) env.realWeather = false; Object.assign(env, e); }, onMapClick: (f, o) => klik.push([o.priority, f]), onFrame: (f) => snimek.push(f), getPluginData: (i) => api.data[i], data: {},
  };
  const window = { Izomapa: api }, w = vm.createContext({ window, document, location: { search, href: `https://mapa.test/${search}` }, URLSearchParams, URL, Event: class { constructor(t) { this.type = t; } }, setInterval: () => 0, clearInterval() {}, performance, ImageData: class { constructor(w, h) { this.data = new Uint8ClampedArray(w * h * 4); } }, matchMedia: () => ({ matches: false }), innerWidth: 800, innerHeight: 600, setTimeout: () => 0, fetch: () => new Promise(() => {}), Intl, Date, Math, console });
  const nacti = (f) => vm.runInContext(cti(f), w, { filename: f });
  nacti('knihovny/postavicky/postavicky.js');
  return { api, window, nacti, body, env, kresleno, ids, klik, P: libs.postavicky, zapni(id, data) { api.data[id] = data; nacti(`doplnky/${id}/${id}.js`); pluginy[id].onInit(api); }, kresliSnimek: (v) => { for (const f of snimek) f(kresli(), { sx: 1, ox: 400, oy: 300, night: 0, snowy: false, weather: 'clear', vis: () => true, ...v }, 0); } };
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
  for (const f of ['knihovny/postavicky/postavicky.js', ...['kocar', 'fotograf', 'opicka', 'zanikle', 'veteran', 'vodnik', 'taborak', 'pruvodce'].map((i) => `doplnky/${i}/${i}.js`)]) assert.doesNotMatch(cti(f), /Math\.random|localStorage|sessionStorage|innerHTML|insertAdjacentHTML|document\.cookie/, f);
});

// ---------- vodník, táborák a průvodce ----------
const VODNIK = { x: 0, y: 0, smer: 188, nadpis: 'Vodník', text: 'T' }, TABOR = { x: 50, y: 0, nadpis: 'Skauti u táboráku', text: 'T', zima: 'Skauti staví sněhuláka' };
const OPICKA = { nadpis: 'N', text: 'T', stavby: [{ nazev: 's1', x: 200, y: 0, h: 5, cast: 'Ládví', druh: 'rozhledna' }] }, PRUVODCE = JSON.parse(cti('assets/doplnky/pruvodce.json').replace(/^\uFEFF/, ''));
const DNE = { night: 0 }, SOUMRAK = { night: 0.42 }, NOC = { night: 1 }, kresli = (S, v) => { S.kresleno.n = 0; Object.assign(S.env, { season: v.snowy ? 'winter' : 'summer', weather: 'clear', night: 0, realTime: false }, v); S.kresliSnimek({ ...v }); return S.kresleno.n; };
const vHodin = (h, f) => { const N = Date.now, den = Math.floor(N() / 6e4) * 6e4, ted = P.praha(den).sec; Date.now = () => den + (h * 3600 - ted) * 1000; try { return f(); } finally { Date.now = N; } };

test('vodník: jen za soumraku, i v dešti a v zimě; ukázka kdykoli', () => {
  const S = svet(); S.zapni('vodnik', VODNIK);
  for (const [v, je] of [[DNE, 0], [NOC, 0], [SOUMRAK, 1], [{ night: 0.25 }, 1], [{ night: 0.7 }, 0], [{ ...SOUMRAK, weather: 'rain' }, 1], [{ ...SOUMRAK, snowy: true }, 1], [{ ...DNE, snowy: true }, 0]]) assert.equal(kresli(S, v) > 0, !!je, JSON.stringify(v));
  assert.equal(kresli(S, { ...SOUMRAK, sx: 0.1 }), 0, 'při oddálení nic'); S.ids['l-postavicky'].checked = false; assert.equal(kresli(S, SOUMRAK), 0, 'vypnutá vrstva');
  const U = svet('?vodnik=1'); U.zapni('vodnik', VODNIK); assert.ok(kresli(U, DNE) > 0);
});

test('vodník: v každé chvíli kola je kde ho najít a pohyb je souvislý', () => {
  const S = svet(); S.zapni('vodnik', VODNIK); const { ted } = S.window.IzoVodnik; let a = ted(0, false); const stavy = new Set();
  for (let s = 0.05; s <= 60; s += 0.05) { const b = ted(s, false); stavy.add(b.stav); assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 1, `skok v ${s} s`); a = b; }
  assert.deepEqual([...stavy], ['sedi', 'skok', 'podvodou', 'hlava']); assert.equal(ted(41, true).stav, 'led');
});

test('táborák: večer lidé, ve dne a v dešti jen ohniště, po 23. hodině uhlíky, v zimě ve dne sněhulák', () => {
  const S = svet(); S.zapni('taborak', TABOR); const { jeTu } = S.window.IzoTaborak, PRAZDNE = 4;   // tři klády a ohniště
  assert.equal(kresli(S, DNE), PRAZDNE); assert.equal(kresli(S, { ...NOC, weather: 'rain' }), PRAZDNE); assert.equal(kresli(S, SOUMRAK), PRAZDNE + 7); assert.equal(kresli(S, NOC), PRAZDNE + 7);
  assert.equal(kresli(S, { ...DNE, snowy: true }), 6); assert.equal(kresli(S, { ...NOC, snowy: true }), 1, 'v noci jen sněhulák'); assert.equal(kresli(S, { ...DNE, snowy: true, weather: 'rain' }), 1);
  const v = { ...NOC, weather: 'clear', snowy: false };
  for (const [h, je] of [[21, true], [22.9, true], [23.1, false], [2, false]]) vHodin(h, () => { S.P.praha(0); assert.equal(jeTu({ ...v, realTime: true }), je, `${h} h`); assert.equal(jeTu({ ...v, realTime: false }), true); });
  const Z = svet('?taborak=zima'); Z.zapni('taborak', TABOR); assert.equal(kresli(Z, NOC), 6);
});

test('průvodce: stav souhlasí s kreslením a po přepnutí je postava vidět', () => {
  for (const [id, data] of [['vodnik', VODNIK], ['taborak', TABOR]]) {
    const S = svet(); S.zapni(id, data); S.zapni('pruvodce', PRUVODCE); const G = S.window.IzoPruvodce, p = PRUVODCE.oddily.flatMap((o) => o.polozky).find((q) => q.id === id), sami = id === 'taborak' ? 5 : 0;
    for (const night of [0, 0.42, 1]) for (const weather of ['clear', 'rain']) for (const snowy of [false, true]) {
      const n = kresli(S, { night, weather, snowy }), s = G.stav(p), jm = `${id} ${night} ${weather} ${snowy}`;
      assert.equal(s.je, n > sami, jm); assert.ok(s.text, jm);
      if (s.je) assert.equal(s.env, null); else { G.prepni(s.env); assert.equal(G.stav(p).je, true, `${jm} po přepnutí`); G.vrat(); assert.equal(G.stav(p).je, false, `${jm} po návratu`); }
    }
  }
});

test('průvodce: Zpět na skutečný čas vrátí původní nastavení, i po dvou přepnutích', () => {
  const S = svet(); S.zapni('vodnik', VODNIK); S.zapni('pruvodce', PRUVODCE); const G = S.window.IzoPruvodce, puv = { night: 0.9, weather: 'rain', season: 'autumn', realTime: true, realWeather: true };
  Object.assign(S.env, puv); G.prepni({ night: 0.42 }); assert.equal(S.env.realTime, false); G.prepni({ season: 'summer', weather: 'clear', night: 0 }); G.vrat();
  assert.deepEqual({ ...S.env }, puv); assert.equal(G.puvodni, null); G.vrat(); assert.deepEqual({ ...S.env }, puv);
});

test('průvodce: seznam jen ze zapnutých doplňků, sezónní položka mimo sezónu bez tlačítka', () => {
  const S = svet(); S.zapni('vodnik', VODNIK); S.api.data.santa = {}; S.zapni('pruvodce', PRUVODCE); const G = S.window.IzoPruvodce;
  assert.deepEqual(G.oddily().flatMap((o) => o.polozky.map((p) => p.nazev)), ['Vodník', 'Vánoce a Silvestr']);
  const s = G.stav(PRUVODCE.oddily.at(-1).polozky[0]); assert.deepEqual([s.je, s.text, s.o], [false, 'Přijďte v prosinci', null]);
  S.P.nahlas({ id: 'novy', nazev: 'Nový', jeTu: () => true }); assert.equal(G.oddily().at(-1).polozky.at(-1).nazev, 'Nový');
});

test('průvodce: opička napoví část obce, pak druh stavby, a teprve pak se ukáže', () => {
  const S = svet('?pruvodce=1'); S.zapni('opicka', OPICKA); S.zapni('pruvodce', PRUVODCE); const G = S.window.IzoPruvodce, r = G.radky[0], ukazano = []; S.api.panTo = () => ukazano.push(1);
  assert.equal(r.b.textContent, 'Napovědět'); r.b.click(); assert.match(r.rada.textContent, /Ládví/); assert.doesNotMatch(r.rada.textContent, /rozhledna/);
  r.b.click(); assert.match(r.rada.textContent, /rozhledna/); assert.equal(r.b.textContent, 'Ukázat'); assert.equal(ukazano.length, 0); r.b.click(); return Promise.resolve().then(() => Promise.resolve()).then(() => assert.equal(ukazano.length, 1));
});

test('průvodce: bublina se neukáže, když odkaz vede na místo nebo ukázku', () => {
  const S = svet(); S.zapni('pruvodce', PRUVODCE); const n = (a, u = 0) => S.window.IzoPruvodce.naMisto(new URL(`https://mapa.test/${a}`), u);
  assert.deepEqual([n(''), n('?fbclid=x'), n('#zima'), n('#zima@49.9,14.5,1'), n('?b=1'), n('?pruvodce=1'), n('', 1)], [false, false, false, true, true, true, true]);
});

test('průvodce: v textech je Hvězda zaniklá, věty jsou úplné a každá položka jen jednou', () => {
  const L = PRUVODCE.oddily.flatMap((o) => o.polozky), ids = L.flatMap((p) => p.id); assert.equal(new Set(ids).size, ids.length);
  for (const p of L) assert.match(p.veta, /[.?!]$/, p.nazev);
  assert.match(L.find((p) => p.id === 'zanikle').nazev, /zanikl/); for (const i of ids) assert.ok(fs.existsSync(path.join(ROOT, 'doplnky', i)), i);
});

let chyb = 0;
for (const [jm, fn] of testy) { try { await fn(); console.log('ok  ', jm); } catch (e) { chyb++; console.error('CHYBA', jm, '\n', e.message); } }
process.exit(chyb ? 1 : 0);
