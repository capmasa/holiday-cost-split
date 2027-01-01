// Fair cost split for a shared holiday house. MIT License. No dependencies, no network.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.splitCosts = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function num(x, what) { var n = x === undefined ? 0 : x; if (typeof n !== 'number' || !isFinite(n) || n < 0) throw new RangeError(what + ' must be a number, 0 or more'); return n; }
  function count(x, what) { var n = num(x, what); if (Math.floor(n) !== n) throw new RangeError(what + ' must be a whole number'); return n; }
  // Divide a whole number of minor units by weight. Leftover units go to the largest remainders, so the parts always add up.
  function divide(total, weights, what) {
    var sum = weights.reduce(function (a, b) { return a + b; }, 0);
    if (!total) return weights.map(function () { return 0; });
    if (!sum) throw new RangeError('There is ' + what + ' to split but nobody to split it between');
    var exact = weights.map(function (w) { return total * w / sum; }), part = exact.map(Math.floor);
    var left = total - part.reduce(function (a, b) { return a + b; }, 0);
    exact.map(function (v, i) { return [v - part[i], i]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).slice(0, left).forEach(function (q) { part[q[1]]++; });
    return part;
  }
  return function splitCosts(o) {
    var rule = o.alcoholRule || 'drinkers', kid = o.childWeight === undefined ? 0.5 : num(o.childWeight, 'childWeight'), d = o.decimals === undefined ? 2 : o.decimals;
    if (['drinkers', 'adults', 'own'].indexOf(rule) < 0) throw new RangeError("alcoholRule must be 'drinkers', 'adults' or 'own'");
    if ([0, 1, 2, 3].indexOf(d) < 0) throw new RangeError('decimals must be 0, 1, 2 or 3');
    if (!Array.isArray(o.households) || !o.households.length) throw new RangeError('households must be a list with at least one entry');
    var unit = Math.pow(10, d), minor = function (v) { return Math.round(v * unit); };
    var H = o.households.map(function (h, i) {
      var n = h.name || 'Household ' + (i + 1), r = { name: n, adults: count(h.adults, n + ': adults'), kids: count(h.kids, n + ': kids'), drinkers: count(h.drinkers, n + ': drinkers'), paid: minor(num(h.paid, n + ': paid')) };
      if (r.drinkers > r.adults) throw new RangeError(n + ': more drinkers than adults');
      return r;
    });
    var food = minor(num(o.food, 'food')), alcohol = rule === 'own' ? 0 : minor(num(o.alcohol, 'alcohol'));
    var f = divide(food, H.map(function (h) { return h.adults + h.kids * kid; }), 'food');
    var a = divide(alcohol, H.map(function (h) { return rule === 'drinkers' ? h.drinkers : h.adults; }), 'alcohol');
    var paid = H.reduce(function (s, h) { return s + h.paid; }, 0), bal = H.map(function (h, i) { return h.paid - f[i] - a[i]; }), moves = null;
    if (paid === food + alcohol) { // payments only make sense when what was paid matches the bill
      moves = []; var b = bal.slice();
      for (;;) {
        var hi = b.indexOf(Math.max.apply(null, b)), lo = b.indexOf(Math.min.apply(null, b)); if (b[hi] <= 0) break;
        var m = Math.min(b[hi], -b[lo]); moves.push({ from: H[lo].name, to: H[hi].name, amount: m / unit }); b[hi] -= m; b[lo] += m;
      }
    }
    return { total: (food + alcohol) / unit, paid: paid / unit, households: H.map(function (h, i) { return { name: h.name, food: f[i] / unit, alcohol: a[i] / unit, share: (f[i] + a[i]) / unit, balance: bal[i] / unit }; }), payments: moves };
  };
});
