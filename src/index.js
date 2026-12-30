const MAX_WON = 1_000_000_000;
const WON_COST_FIELDS = /** @type {const} */ (['internationalShipping', 'domesticShipping', 'taxEstimate', 'otherCost']);

/**
 * @typedef {object} UnitCosts
 * @property {number} sourcePrice Foreign-currency price for one unit.
 * @property {number} rate KRW per unit of source currency.
 * @property {number} internationalShipping International shipping in whole KRW per unit.
 * @property {number} domesticShipping Domestic shipping in whole KRW per unit.
 * @property {number} taxEstimate Caller-supplied tax estimate in whole KRW per unit.
 * @property {number} otherCost Other expenses in whole KRW per unit.
 */

/** @param {unknown} value @param {number} min @param {number} max */
function isInRange(value, min, max) {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

/**
 * Calculate the selling price and estimated profit in KRW.
 * @param {number} cost Total unit cost in KRW.
 * @param {number} fee Marketplace fee as a percentage of the selling price.
 * @param {number} margin Target profit as a percentage of the selling price.
 */
export function quote(cost, fee, margin) {
  if (!isInRange(cost, 0, MAX_WON)) throw new RangeError('Unit cost is outside the supported range.');
  if (!isInRange(fee, 0, 99)) throw new RangeError('Fee must be between 0 and 99 percent.');
  if (!isInRange(margin, 0, 99)) throw new RangeError('Margin must be between 0 and 99 percent.');
  if (fee + margin >= 100) throw new RangeError('Fee and margin must total less than 100 percent.');

  const price = Math.ceil((cost * 100) / (100 - fee - margin) / 100) * 100;
  if (!Number.isSafeInteger(price) || price > MAX_WON) {
    throw new RangeError('Calculated selling price exceeds the supported range.');
  }
  return { price, profit: Math.round(price * (1 - fee / 100) - cost) };
}

/**
 * Convert source cost to KRW, add per-unit expenses, and calculate a quote.
 * @param {UnitCosts} value
 * @param {number} fee
 * @param {number} margin
 */
export function unitCost(value, fee, margin) {
  const { sourcePrice, rate, internationalShipping, domesticShipping, taxEstimate, otherCost } = value;
  if (!Number.isFinite(sourcePrice) || sourcePrice <= 0 || sourcePrice > 1_000_000) {
    throw new RangeError('Source price must be positive and at most 1,000,000.');
  }
  if (!Number.isFinite(rate) || rate <= 0 || rate > 100_000) {
    throw new RangeError('Exchange rate must be positive and at most 100,000.');
  }
  const costs = { internationalShipping, domesticShipping, taxEstimate, otherCost };
  for (const field of WON_COST_FIELDS) {
    if (!Number.isSafeInteger(costs[field]) || !isInRange(costs[field], 0, MAX_WON)) {
      throw new RangeError(field + ' must be between 0 and 1,000,000,000 whole KRW.');
    }
  }

  const sourceCost = Math.ceil(sourcePrice * rate);
  const cost = sourceCost + internationalShipping + domesticShipping + taxEstimate + otherCost;
  const result = quote(cost, fee, margin);
  const actualMargin = result.price ? Math.round(result.profit / result.price * 10000) / 100 : 0;
  return { sourcePrice, rate, ...costs, sourceCost, cost, fee, margin, ...result, actualMargin };
}
