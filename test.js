const assert = require('assert'), split = require('./docs/split.js');
const H = [{ name: 'A', adults: 2, kids: 2, drinkers: 2, paid: 240 }, { name: 'B', adults: 2 }, { name: 'C', adults: 1, kids: 1, drinkers: 1, paid: 90 }];
let r = split({ food: 240, alcohol: 90, households: H });
assert.deepStrictEqual(r.households.map(h => h.share), [170.77, 73.85, 85.38]);
assert.deepStrictEqual(r.payments, [{ from: 'B', to: 'A', amount: 69.23 }, { from: 'B', to: 'C', amount: 4.62 }]);
assert.deepStrictEqual(split({ food: 240, alcohol: 90, childWeight: 0, alcoholRule: 'adults', households: H }).households.map(h => h.share), [132, 132, 66]);
r = split({ food: 240, alcohol: 90, alcoholRule: 'own', households: H });
assert.strictEqual(r.total, 240); assert.strictEqual(r.payments, null);          // paid 330, bill 240
assert.deepStrictEqual(split({ food: 1000, decimals: 0, households: [{ adults: 1 }, { adults: 1 }, { adults: 1 }] }).households.map(h => h.share), [334, 333, 333]);
for (const bad of [{ food: -1, households: H }, { food: 1, households: [] }, { food: 1, households: [{ adults: 1, drinkers: 2 }] }, { food: 0, alcohol: 5, households: [{ adults: 1 }] }, { food: '5', households: H }, { food: 1, alcoholRule: 'x', households: H }]) assert.throws(() => split(bad), RangeError);
// Random bills: shares always add up to the bill, and the payments settle every balance.
let seed = 7; const rnd = n => (seed = seed * 48271 % 2147483647) % n;
for (let t = 0; t < 20000; t++) {
  const decimals = rnd(4), u = 10 ** decimals, n = 1 + rnd(7), households = Array.from({ length: n }, (_, i) => { const adults = 1 + rnd(4); return { name: 'H' + i, adults, kids: rnd(4), drinkers: i ? rnd(adults + 1) : 1, paid: 0 }; });
  const food = rnd(500000), alcohol = rnd(200000); let left = food + alcohol;
  households.forEach((h, i) => { const p = i === n - 1 ? left : rnd(left + 1); h.paid = p / u; left -= p; });
  const r = split({ food: food / u, alcohol: alcohol / u, decimals, childWeight: [0, .5, 1][rnd(3)], alcoholRule: ['drinkers', 'adults'][rnd(2)], households });
  const c = v => Math.round(v * u), b = Object.fromEntries(r.households.map(h => [h.name, c(h.balance)]));
  assert.strictEqual(r.households.reduce((s, h) => s + c(h.share), 0), food + alcohol);
  assert(r.payments.length < n); r.payments.forEach(p => { assert(p.amount > 0); b[p.from] += c(p.amount); b[p.to] -= c(p.amount); });
  assert(Object.values(b).every(v => v === 0));
}
console.log('ok');
