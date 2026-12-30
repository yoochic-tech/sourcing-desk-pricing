import assert from 'node:assert/strict';
import { test } from 'node:test';
import { quote, unitCost } from 'sourcing-desk-pricing';

const input = {
  sourcePrice: 100,
  rate: 13,
  internationalShipping: 2000,
  domesticShipping: 1000,
  taxEstimate: 500,
  otherCost: 200,
};

test('includes each cost and rounds the sales price up to 100 KRW', () => {
  assert.deepEqual(unitCost(input, 10, 20), {
    ...input, sourceCost: 1300, cost: 5000, fee: 10, margin: 20,
    price: 7200, profit: 1480, actualMargin: 20.56,
  });
});

test('rounds the converted source cost up to the won before calculating the price', () => {
  const result = unitCost({ ...input, sourcePrice: 10.5, rate: 13.2 }, 0, 0);
  assert.equal(result.sourceCost, 139);
  assert.deepEqual(quote(1400, 0, 0), { price: 1400, profit: 0 });
  assert.deepEqual(quote(1401, 0, 0), { price: 1500, profit: 99 });
  assert.deepEqual(quote(0, 0, 0), { price: 0, profit: 0 });
});

test('rejects invalid foreign amounts, exchange rates and KRW costs', () => {
  for (const patch of [
    { sourcePrice: 0 }, { sourcePrice: '100' }, { sourcePrice: 1_000_001 },
    { rate: NaN }, { rate: 100_001 },
    { internationalShipping: 2.5 }, { domesticShipping: -1 },
    { taxEstimate: 1_000_000_001 }, { otherCost: Infinity },
  ]) assert.throws(() => unitCost({ ...input, ...patch }, 10, 20), RangeError);
});

test('rejects unsupported fee, margin, cost and final prices', () => {
  for (const args of [
    [-1, 0, 0], [1000, -1, 0], [1000, 0, 100], [1000, 60, 40],
    [1_000_000_000, 1, 0], [1_000_000_001, 0, 0],
  ]) assert.throws(() => quote(...args), RangeError);
});

test('uses only pricing fields and does not mutate the input', () => {
  const withExtra = Object.freeze({ ...input, reference: 'synthetic-order' });
  assert.deepEqual(unitCost(withExtra, 10, 20), unitCost(input, 10, 20));
  assert.equal(withExtra.reference, 'synthetic-order');
});
