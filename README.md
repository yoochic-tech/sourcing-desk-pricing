# Sourcing Desk Pricing

Calculate landed unit costs, target selling prices, and estimated profit in Korean won. This dependency-free Node.js library runs locally with caller-supplied inputs.

## Quick start

Run `npm test` from this directory with Node.js 20 or newer. The tests use synthetic prices and require no account or network access.

```js
import { unitCost } from 'sourcing-desk-pricing';

const result = unitCost({
  sourcePrice: 100,
  rate: 13,
  internationalShipping: 2000,
  domesticShipping: 1000,
  taxEstimate: 500,
  otherCost: 200,
}, 10, 20);

console.log(result.cost, result.price, result.profit);
// 5000 7200 1480
```

## Inputs and calculation

- `sourcePrice` is the foreign-currency price per unit. `rate` is KRW per one unit of that currency.
- Shipping, estimated tax, and other expenses are whole KRW per unit. The caller supplies the exchange rate and tax estimate.
- `fee` and `margin` are percentages of the selling price. Together they must be below 100%.
- The module rounds the converted source cost up to the next whole won and the target selling price up to a multiple of 100 KRW.
- `actualMargin` uses the estimated profit after the fee and rounds to two decimal places.
- Use `quote(cost, fee, margin)` when the landed unit cost is already available. Invalid values throw a `RangeError`.

The library performs arithmetic on the supplied inputs. It has no exchange-rate, tax, customs, or marketplace integrations. Report issues using synthetic inputs.
