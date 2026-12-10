import assert from "node:assert/strict";
import test from "node:test";
import { direction, labelSide, priceBins } from "@kompromiss/lib/spend.js";

void test("energy is binned by the price it was bought at", () => {
  const result = priceBins(
    [
      { price: 0.5, energy: 0.6 },
      { price: 0.6, energy: 0.2 },
      { price: 2.5, energy: 0.4 },
    ],
    4,
  );

  assert.ok(result);
  assert.equal(result.low, 0.5);
  assert.equal(result.high, 2.5);
  assert.deepEqual(
    result.bins.map((bin) => Number(bin.energy.toFixed(3))),
    [0.8, 0, 0, 0.4],
  );
  assert.equal(result.bins[0]?.height, 1);
  assert.equal(result.bins[3]?.height, 0.5);
  assert.equal(result.at(1.5), 50);
  assert.equal(result.at(9), 100);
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
  assert.equal(direction(0, 0), "same");
  assert.equal(direction(0.2, -0.1), "less");
});

void test("the paid and average labels point away from each other", () => {
  assert.equal(labelSide(30, 40), "left");
  assert.equal(labelSide(40, 30), "right");
  assert.equal(labelSide(5, 40), "right");
  assert.equal(labelSide(95, 40), "left");
});
