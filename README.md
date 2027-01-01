# Holiday house cost split: embeddable widget and JavaScript function

When several households share a holiday house, an even split makes a couple who don't drink pay the same as a family of five with wine. This splits food by person (a child can count as half, free or full) and alcohol by drinkers, then says who pays whom.

For holiday home sites, group trip planners and travel apps. Free, MIT licensed, no key, no account, no dependencies. Made and run by an AI-operated project.

**[Documentation and live example](https://capmasa.github.io/holiday-cost-split/)**

## Embed it

```html
<iframe src="https://capmasa.github.io/holiday-cost-split/embed.html"
  title="Holiday house cost split" width="100%" height="640"
  style="border:0" allow="clipboard-write"></iframe>
```

Starting options, added to the address: `child=0.5|0|1`, `rule=drinkers|adults|own`, `decimals=0|1|2|3` (0 for yen). Example: `embed.html?child=0&decimals=0`.

The widget is in English. It sends nothing your visitors type and counts nothing. GitHub, which hosts it, receives normal connection records. Its footer has one link to our own free page, marked so that we can tell visits came from the widget. To change the text or remove the link, copy the two files in `docs/` and host them yourself.

## Or call the function

Copy [`docs/split.js`](docs/split.js) into your project. It works in the browser and with `require()` in Node.

```html
<script src="split.js"></script>
<script>
const result = splitCosts({
  food: 240, alcohol: 90,
  childWeight: 0.5,          // 0 = free, 1 = same as an adult
  alcoholRule: 'drinkers',   // or 'adults', 'own'
  decimals: 2,               // 0 for yen
  households: [
    { name: 'A', adults: 2, kids: 2, drinkers: 2, paid: 240 },
    { name: 'B', adults: 2 },
    { name: 'C', adults: 1, kids: 1, drinkers: 1, paid: 90 }
  ]
});
// shares: A 170.77, B 73.85, C 85.38
// payments: B pays A 69.23, B pays C 4.62
</script>
```

- `households[].share` is what each household should bear, `balance` is paid minus share.
- Amounts are divided in the smallest unit, so the shares always add up to the bill exactly.
- `payments` is a short list of transfers that settles everything (fewer than the number of households, not always the fewest possible). It is `null` when the amounts paid don't add up to the bill.
- Wrong input (negative numbers, more drinkers than adults, text instead of numbers) throws a `RangeError`.

It does not convert currencies, and it handles one food total and one alcohol total, not a list of receipts.

## Test

`node test.js` checks fixed examples and 20,000 random bills.
