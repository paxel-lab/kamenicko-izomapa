// Doplněk „Vánoce na mapě“ (doplnky/santa): kdy se co kreslí a že trasa Santy je pro všechny stejná a vede přes mapu.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const okno = { Izomapa: { registerPlugin() {} } };
vm.runInNewContext(fs.readFileSync(new URL('../doplnky/santa/santa.js', import.meta.url), 'utf8'), { window: okno, Intl, Date, Math });
const S = okno.IzoSanta, den = (iso) => S.dnesPraha(Date.parse(iso));

// Štědrý den od půlnoci do půlnoci pražského času
assert.equal(S.jeSanta(den('2026-12-23T22:59:59Z')), false);
assert.equal(S.jeSanta(den('2026-12-23T23:00:00Z')), true);
assert.equal(S.jeSanta(den('2026-12-24T22:59:59Z')), true);
assert.equal(S.jeSanta(den('2026-12-24T23:00:00Z')), false);
assert.equal(S.jeSanta(den('2027-12-24T12:00:00Z')), true);
// výzdoba 1. 12.–6. 1.
for (const [d, ano] of [['11-30', false], ['12-01', true], ['12-31', true], ['01-01', true], ['01-06', true], ['01-07', false], ['07-01', false]]) assert.equal(S.jeVyzdoba(d), ano, d);

const meze = [-3450, -1150, 3450, 3450], stromy = [[349, 2120], [527, 1412], [2562, 284], [-1063, 41], [-1154, 2033], [-62, 3002]];
for (let n = 9900000; n < 9900300; n++) {
  const T = S.trasa(n, meze, stromy), a = T.p[0], b = T.p[T.p.length - 1];
  for (const [x, y] of [a, b]) assert.ok(x < meze[0] || x > meze[2] || y < meze[1] || y > meze[3], 'začíná a končí mimo mapu');
  assert.ok(T.delka > 4500 && T.delka < 20000, `délka ${T.delka}`);
  assert.ok(T.p.some(([x, y]) => stromy.some((s) => Math.hypot(x - s[0], y - s[1]) < 60)), 'letí nad stromem');
  assert.ok(T.p.every((p) => p.every(Number.isFinite)));
}
assert.equal(JSON.stringify(S.trasa(5, meze, stromy)), JSON.stringify(S.trasa(5, meze, stromy)));
const T = S.trasa(5, meze, stromy), t0 = 5 * S.OKNO * 1000;
assert.equal(S.letS(t0, T), 0); assert.ok(S.letS(t0 + S.LET * 1000, T) <= T.delka); assert.equal(S.letS(t0 + (S.LET + 1) * 1000, T), null);
console.log('santa ok');
