// Doplněk „Silvestrovský ohňostroj“ (doplnky/silvestr): kdy se střílí a že všichni návštěvníci vidí totéž.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const okno = { Izomapa: { registerPlugin() {} } };
vm.runInNewContext(fs.readFileSync(new URL('../doplnky/silvestr/silvestr.js', import.meta.url), 'utf8'), { window: okno, Intl, Date, Math, Array });
const S = okno.IzoSilvestr, h = (iso) => S.hustota(...S.praha(Date.parse(iso)));

// pražský čas: v prosinci UTC + 1
assert.equal(h('2026-12-30T22:59:00Z'), 0); assert.equal(h('2026-12-31T05:00:00Z'), 0);
assert.ok(h('2026-12-31T11:00:00Z') > 0); assert.ok(h('2026-12-31T19:00:00Z') > h('2026-12-31T11:00:00Z'));
assert.equal(h('2026-12-31T23:00:00Z'), 48, 'o půlnoci nejvíc'); assert.ok(h('2026-12-31T22:59:00Z') < 48);
assert.ok(h('2027-01-01T00:30:00Z') > 0); assert.equal(h('2027-01-01T01:00:00Z'), 0); assert.equal(h('2027-07-01T22:00:00Z'), 0);

const MIST = 130;
for (const p of [1.5, 8, 48]) {
  let n = 0; const N = 600;
  for (let s = 449000000; s < 449000000 + N; s++) for (const q of S.rany(s, p, MIST)) {
    n++; assert.ok(q.i < MIST && q.t0 >= s * S.SLOT && q.t0 < (s + 1) * S.SLOT && q.druh < 4 && q.b1 < 6 && q.v < 4);
  }
  assert.ok(Math.abs(n / N / p - 1) < 0.15, `průměr ${n / N} místo ${p}`);
}
assert.equal(JSON.stringify(S.rany(449000001, 48, MIST)), JSON.stringify(S.rany(449000001, 48, MIST)));
assert.notEqual(JSON.stringify(S.rany(449000001, 48, MIST).map((q) => q.i)), JSON.stringify(S.rany(449000002, 48, MIST).map((q) => q.i)));
assert.equal(S.rany(1, 48, 0).length, 0);
console.log('silvestr ok');
