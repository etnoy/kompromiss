import assert from "node:assert/strict";
import test from "node:test";
import {
  direction,
  labelSide,
  niceTicks,
  priceBins,
  priceDigits,
} from "@kompromiss/lib/spend.js";

void test("energy is binned by the price it was bought at, on round prices", () => {
  const result = priceBins(
    [
      { price: 0.5, energy: 0.6 },
      { price: 0.6, energy: 0.2 },
      { price: 2.5, energy: 0.4 },
    ],
    4,
  );

  assert.ok(result);
  assert.equal(result.width, 0.5);
  assert.equal(result.low, 0.5);
  assert.equal(result.high, 2.5);
  assert.deepEqual(
    result.bins.map((bin) => Number(bin.energy.toFixed(3))),
    [0.8, 0, 0, 0.4],
  );
  assert.deepEqual(
    result.bins.map((bin) => bin.quarters),
    [2, 0, 0, 1],
  );
  assert.equal(result.bins[0]?.height, 1);
  assert.equal(result.bins[3]?.height, 0.5);
  assert.equal(Number(result.bins[0]?.share.toFixed(3)), 0.667);
  assert.equal(result.at(1.5), 50);
  assert.equal(result.at(9), 100);
});

void test("bins and ticks start on round prices around the data", () => {
  const result = priceBins(
    [
      { price: 1.91, energy: 0.3 },
      { price: 2.39, energy: 0.5 },
    ],
    24,
    6,
  );

  assert.ok(result);
  assert.equal(result.width, 0.02);
  assert.equal(Number(result.low.toFixed(2)), 1.9);
  assert.equal(Number(result.high.toFixed(2)), 2.4);
  assert.equal(result.bins.length, 25);
  assert.equal(result.step, 0.1);
  assert.deepEqual(
    result.ticks.map((tick) => Number(tick.price.toFixed(2))),
    [1.9, 2, 2.1, 2.2, 2.3, 2.4],
  );
  assert.ok(Math.abs(result.ticks[0]?.at ?? 1) < 1e-9);
  assert.ok(Math.abs((result.ticks.at(-1)?.at ?? 0) - 100) < 1e-9);
});

void test("ticks fall on bin edges and thin out when there is little room", () => {
  const quarters = [
    { price: 0.3, energy: 1 },
    { price: 3.7, energy: 1 },
  ];

  const wide = priceBins(quarters, 17, 10);
  const narrow = priceBins(quarters, 40, 3);

  assert.ok(wide && narrow);
  assert.equal(wide.width, 0.1);
  assert.equal(wide.step, 0.5);
  assert.equal(narrow.step, 2);

  for (const tick of [...wide.ticks, ...narrow.ticks]) {
    const bins = tick.price / wide.width;

    assert.ok(Math.abs(bins - Math.round(bins)) < 1e-6);
  }
});

void test("price digits follow the step", () => {
  assert.equal(priceDigits(0.02), 2);
  assert.equal(priceDigits(0.1), 1);
  assert.equal(priceDigits(0.5), 1);
  assert.equal(priceDigits(0.12 - 0.1), 2);
  assert.equal(priceDigits(1), 0);
  assert.equal(priceDigits(20), 0);
});

void test("flat prices or no quarters give no bins", () => {
  assert.equal(priceBins([]), null);
  assert.equal(
    priceBins([
      { price: 1, energy: 0.3 },
      { price: 1, energy: 0.5 },
    ]),
    null,
  );
});

void test("a saving under half a percent counts as the same cost", () => {
  assert.equal(direction(0.12, 1.1), "less");
  assert.equal(direction(-0.75, 1.25), "more");
  assert.equal(direction(0.004, 1), "same");
  assert.equal(direction(0.006, 1), "less");
  assert.equal(direction(0.04, 10), "same");
  assert.equal(direction(0.0001, -1), "same");
  assert.equal(direction(0, 0), "same");
  assert.equal(direction(0.2, -0.1), "less");
});

void test("the paid and average labels point away from each other", () => {
  assert.equal(labelSide(30, 40), "left");
  assert.equal(labelSide(40, 30), "right");
  assert.equal(labelSide(5, 40), "right");
  assert.equal(labelSide(95, 40), "left");
});

void test("ticks cover the whole range on round prices", () => {
  assert.deepEqual(niceTicks(0, 2.7, 3), { step: 1, values: [0, 1, 2, 3] });
  assert.deepEqual(niceTicks(0.35, 0.8, 4).values, [0.2, 0.4, 0.6, 0.8]);
});

void test("a single price still gets an axis around it", () => {
  assert.deepEqual(niceTicks(2.5, 2.5, 4).values, [2, 3]);
  assert.deepEqual(niceTicks(1.5, 1.5, 4).values, [1.5, 2]);
  assert.deepEqual(niceTicks(150, 150, 4).values, [150, 200]);
  assert.deepEqual(niceTicks(0, 0, 4).values, [0, 0.5]);
  assert.deepEqual(niceTicks(-0.2, -0.2, 4).values, [-0.5, 0]);
});
