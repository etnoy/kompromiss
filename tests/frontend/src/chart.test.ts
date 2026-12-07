import assert from "node:assert/strict";
import test from "node:test";
import {
  adjustment,
  hourTicks,
  linePath,
  niceDomain,
  niceStep,
  priceSegments,
  segmentAt,
  stepArea,
  stepPath,
  tickDigits,
  type Segment,
} from "@kompromiss/lib/chart.js";

const identity = (value: number) => value;

const at = (minutes: number) => new Date(minutes * 60 * 1000).toISOString();

void test("tick steps round to 1, 2 or 5 times a power of ten", () => {
  assert.equal(niceStep(10, 4), 5);
  assert.equal(niceStep(3, 3), 1);
  assert.equal(niceStep(0.3, 3), 0.1);
  assert.equal(niceStep(14, 4), 5);
});

void test("a flat series still gets the minimum span", () => {
  const { domain, ticks } = niceDomain([21, 21, 21], 2);
  assert.deepEqual(domain, [20, 22]);
  assert.deepEqual(ticks, [20, 21, 22]);
});

void test("tick decimals follow the tick step", () => {
  assert.equal(tickDigits([0, 5, 10]), 0);
  assert.equal(tickDigits([0, 0.5, 1]), 1);
  assert.equal(tickDigits([0.1, 0.12]), 2);
});

void test("step paths join neighbours and break at gaps", () => {
  const items: Segment[] = [
    { start: 0, end: 10, value: 5 },
    { start: 10, end: 20, value: 7 },
    { start: 20, end: 30, value: null },
    { start: 30, end: 40, value: 1 },
  ];

  assert.equal(
    stepPath(items, identity, identity),
    "M0.0,5.0H10.0V7.0H20.0M30.0,1.0H40.0",
  );
});

void test("line paths pass through segment midpoints", () => {
  const items: Segment[] = [
    { start: 0, end: 10, value: 1 },
    { start: 10, end: 20, value: 2 },
  ];

  assert.equal(linePath(items, identity, identity), "M5.0,1.0L15.0,2.0");
});

void test("prices are clipped to the plan window", () => {
  const quarter = 15 * 60 * 1000;

  const prices = [
    { start: at(0), end: at(15), price: 1 },
    { start: at(15), end: null, price: 2 },
    { start: at(30), end: null, price: 3 },
  ];

  const clipped = priceSegments(prices, 10 * 60 * 1000, 40 * 60 * 1000);

  assert.deepEqual(
    clipped.map((item) => [item.start, item.end, item.value]),
    [
      [10 * 60 * 1000, quarter, 1],
      [quarter, 2 * quarter, 2],
      [2 * quarter, 40 * 60 * 1000, 3],
    ],
  );
  assert.equal(segmentAt(clipped, 20 * 60 * 1000)?.value, 2);
});

void test("hour ticks land on whole hours", () => {
  const start = new Date(2026, 0, 1, 15, 2).getTime();
  const end = new Date(2026, 0, 1, 21, 2).getTime();

  assert.deepEqual(
    hourTicks(start, end, 2).map((tick) => new Date(tick).getHours()),
    [16, 18, 20],
  );
});

void test("step areas close to the baseline and break at gaps", () => {
  const items: Segment[] = [
    { start: 0, end: 10, value: 5 },
    { start: 10, end: 20, value: -3 },
    { start: 20, end: 30, value: null },
    { start: 30, end: 40, value: 2 },
  ];

  assert.equal(
    stepArea(items, identity, identity, 0),
    "M0.0,0.0V5.0H10.0V-3.0H20.0V0.0ZM30.0,0.0V2.0H40.0V0.0Z",
  );
});

void test("a warmer temperature sent to the heat pump is a negative adjustment", () => {
  assert.equal(adjustment(4), -4);
  assert.equal(adjustment(-2.5), 2.5);
  assert.equal(adjustment(null), null);
});
