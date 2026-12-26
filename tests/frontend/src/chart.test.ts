import assert from "node:assert/strict";
import test from "node:test";
import {
  adjustment,
  gapArea,
  hourTicks,
  linePath,
  alongLine,
  bandPath,
  bands,
  combinedSegments,
  completeSum,
  definedValues,
  energy,
  linear,
  median,
  niceDomain,
  niceStep,
  priceSegments,
  recordedPoints,
  recordedSegments,
  segmentAt,
  segments,
  stepArea,
  stepAt,
  stepPath,
  tickDigits,
  timeline,
  timeWeightedMean,
  withoutHandBack,
} from "@kompromiss/lib/chart.js";
import type { Segment } from "@kompromiss/lib/chart.js";
import type { HistoryRow, PlanStep } from "@kompromiss/lib/types.js";

const identity = (value: number) => value;

const at = (minutes: number) => new Date(minutes * 60 * 1000).toISOString();

void test("a scale maps its domain onto its range, also when reversed", () => {
  const scale = linear([0, 10], [100, 0]);

  assert.deepEqual(
    [0, 5, 10].map((value) => scale(value)),
    [100, 50, 0],
  );
});

void test("plan steps become segments, and only real values count", () => {
  const steps = [
    { start: at(0), end: at(15), value: 21 },
    { start: at(15), end: at(30), value: null },
    { start: at(30), end: at(45), value: NaN },
  ];

  const items = segments(steps, (item) => item.value);

  assert.deepEqual(items.slice(0, 2), [
    { start: 0, end: 15 * 60 * 1000, value: 21 },
    { start: 15 * 60 * 1000, end: 30 * 60 * 1000, value: null },
  ]);
  assert.deepEqual(definedValues(items), [21]);
});

void test("tick steps round to 1, 2 or 5 times a power of ten", () => {
  assert.equal(niceStep(10, 4), 5);
  assert.equal(niceStep(3, 3), 1);
  assert.equal(niceStep(0.3, 3), 0.1);
  assert.equal(niceStep(14, 4), 5);
});

void test("a span with a rounding error keeps its tick step", () => {
  assert.equal(niceStep(8.3 - 2.3, 3), 2);
  assert.equal(niceStep(1.3 - 1, 3), 0.1);
  assert.equal(niceStep(17.1 - 2.1, 3), 5);
  assert.deepEqual(niceDomain([2.3, 8.3], 1).ticks, [2, 4, 6, 8, 10]);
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
  const items: Array<Segment> = [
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
  const items: Array<Segment> = [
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

void test("a price without an end lasts as long as the prices are apart", () => {
  const hour = 60 * 60 * 1000;

  const prices = [
    { start: at(0), end: null, price: 1 },
    { start: at(60), end: null, price: 2 },
    { start: at(120), end: null, price: 3 },
  ];

  assert.deepEqual(
    priceSegments(prices, 0, 4 * hour).map((item) => [item.start, item.end]),
    [
      [0, hour],
      [hour, 2 * hour],
      [2 * hour, 3 * hour],
    ],
  );
});

function ticksFrom(minute: number) {
  return hourTicks(
    new Date(2026, 0, 1, 16, minute).getTime(),
    new Date(2026, 0, 1, 21, 2).getTime(),
    2,
  ).map((tick) => [new Date(tick).getHours(), new Date(tick).getMinutes()]);
}

void test("hour ticks land on whole hours, also in half-hour time zones", (context) => {
  const zone = process.env.TZ;

  context.after(() => {
    if (zone === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = zone;
    }
  });

  for (const name of ["UTC", "Asia/Kolkata", "Asia/Kathmandu"]) {
    process.env.TZ = name;

    assert.deepEqual(ticksFrom(0), [
      [16, 0],
      [18, 0],
      [20, 0],
    ]);
    assert.deepEqual(ticksFrom(2), [
      [18, 0],
      [20, 0],
    ]);
  }
});

void test("step areas close to the baseline and break at gaps", () => {
  const items: Array<Segment> = [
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

function pastRow(
  start: number,
  end: number,
  indoor: number | null,
): HistoryRow {
  return {
    start: at(start),
    end: at(end),
    indoor,
    outdoor: indoor === null ? null : -2,
    told: indoor === null ? null : 5,
    heat: 1000,
    price: null,
    paused: false,
    predicted: { "1": 20.5, "3": 20.8, "6": null },
  };
}

function planStep(start: number, end: number): PlanStep {
  return {
    start: at(start),
    end: at(end),
    indoor: 21,
    heat: 2000,
    simulated_outdoor: 4,
    offset: 6,
  };
}

void test("the timeline puts history before the plan and clips it at now", () => {
  const history = [
    pastRow(0, 15, 20),
    pastRow(15, 30, null),
    { ...pastRow(30, 45, 20.4), price: 1.5, paused: true },
    pastRow(45, 50, 20.6),
  ];

  const steps = timeline(history, [planStep(48, 63)], 3, 0.5);

  assert.deepEqual(
    steps.map((step) => [step.start, step.end, step.past]),
    [
      [at(18), at(30), true],
      [at(30), at(45), true],
      [at(45), at(48), true],
      [at(48), at(63), false],
    ],
  );
  assert.equal(steps[0]?.indoor, null);
  assert.equal(steps[1]?.predicted, 20.8);
  assert.equal(steps[1]?.offset, 7);
  assert.equal(steps[1]?.outdoor, -2);
  assert.equal(steps[1]?.simulated_outdoor, 5);
  assert.equal(steps[1]?.price, 1.5);
  assert.equal(steps[1]?.paused, true);
  assert.equal(steps[2]?.paused, false);
  assert.equal(steps[3]?.predicted, null);

  const [, sooner] = timeline(history, [planStep(48, 63)], 1, 0.5);
  assert.equal(sooner?.predicted, 20.5);
});

void test("past steps carry the measured supply and what the heat curve gave", () => {
  const steps = timeline(
    [
      { ...pastRow(0, 15, 20), supply: 36.5, supply_expected: 35 },
      pastRow(15, 30, 20),
    ],
    [{ ...planStep(30, 45), supply: 34 }],
    3,
    1,
  );

  assert.deepEqual(
    steps.map((step) => [step.supply_measured, step.supply]),
    [
      [36.5, 35],
      [null, null],
      [null, 34],
    ],
  );
});

void test("past steps carry the heat pump's reported setpoint", () => {
  const steps = timeline(
    [
      { ...pastRow(0, 15, 20), supply: 36.5, setpoint: 39.6 },
      { ...pastRow(15, 30, 20), supply: 36.5 },
    ],
    [planStep(30, 45)],
    3,
    1,
  );

  assert.deepEqual(
    steps.map((step) => step.supply_setpoint),
    [39.6, null, null],
  );
});

void test("past steps carry the return water apart from the supply", () => {
  const steps = timeline(
    [
      { ...pastRow(0, 15, 20), supply: 36.5, return: 32.1 },
      { ...pastRow(15, 30, 20), return: 31.8 },
    ],
    [planStep(30, 45)],
    3,
    1,
  );

  assert.deepEqual(
    steps.map((step) => [step.supply_measured, step.supply_return]),
    [
      [36.5, 32.1],
      [null, 31.8],
      [null, null],
    ],
  );
});

void test("past steps carry the measured power and the tank", () => {
  const steps = timeline(
    [{ ...pastRow(0, 15, 20), power: 1800, tank: 48.5 }, pastRow(15, 30, 20)],
    [{ ...planStep(30, 45), power: 900 }],
    3,
    1,
  );

  assert.deepEqual(
    steps.map((step) => [step.power_measured, step.tank, step.power ?? null]),
    [
      [1800, 48.5, null],
      [null, null, null],
      [null, null, 900],
    ],
  );
});

void test("past steps carry what the learned model expected them to draw", () => {
  const steps = timeline(
    [{ ...pastRow(0, 15, 20), power: 1800, power_expected: 1650 }],
    [{ ...planStep(15, 30), power: 900 }],
    3,
    1,
  );

  assert.deepEqual(
    steps.map((step) => [step.power_expected, step.power ?? null]),
    [
      [1650, null],
      [null, 900],
    ],
  );
});

void test("energy adds up kilowatts over the hours they last", () => {
  const hour = 3_600_000;

  assert.equal(
    energy([
      { start: 0, end: hour / 4, value: 2 },
      { start: hour / 4, end: hour, value: null },
      { start: hour, end: 3 * hour, value: 1.5 },
    ]),
    3.5,
  );
});

void test("without a past window the timeline is the plan", () => {
  const steps = timeline([pastRow(0, 15, 20)], [planStep(15, 30)], 1, 0);

  assert.deepEqual(
    steps.map((step) => step.past),
    [false],
  );
});

void test("the gap between two lines is one shape per run where both exist", () => {
  const upper: Array<Segment> = [
    { start: 0, end: 2, value: 3 },
    { start: 2, end: 4, value: 4 },
    { start: 4, end: 6, value: null },
    { start: 6, end: 8, value: 5 },
    { start: 8, end: 10, value: 6 },
  ];

  const lower: Array<Segment> = [
    { start: 0, end: 2, value: 1 },
    { start: 2, end: 4, value: 2 },
    { start: 4, end: 6, value: 2 },
    { start: 6, end: 8, value: 2 },
    { start: 8, end: 10, value: null },
  ];

  assert.equal(
    gapArea(upper, lower, identity, identity),
    "M1.0,3.0L3.0,4.0L3.0,2.0L1.0,1.0Z",
  );
});

void test("the average price weighs each price by how long it lasts", () => {
  const hour = 3_600_000;

  const average = timeWeightedMean([
    { start: 0, end: hour, value: 1 },
    { start: hour, end: 1.25 * hour, value: 5 },
    { start: 1.25 * hour, end: 2 * hour, value: null },
  ]);

  assert.equal(average, 1.8);
});

void test("without prices there is no average", () => {
  assert.equal(timeWeightedMean([]), null);
  assert.equal(timeWeightedMean([{ start: 0, end: 1, value: null }]), null);
});

const MINUTE = 60_000;

void test("recorded states become numbers, and the rest gaps", () => {
  assert.deepEqual(
    recordedPoints([
      { s: "31.5", lu: 60 },
      { s: "unavailable", lu: 120 },
      { s: "", lu: 180 },
    ]),
    [
      { time: 60 * 1000, value: 31.5 },
      { time: 120 * 1000, value: null },
      { time: 180 * 1000, value: null },
    ],
  );
  assert.deepEqual(recordedPoints(undefined), []);
});

void test("recorded states are averaged over each minute by how long they held", () => {
  const points = [
    { time: -5 * MINUTE, value: 30 },
    { time: 1.5 * MINUTE, value: 40 },
    { time: 3 * MINUTE, value: 35 },
  ];

  const minutes = recordedSegments(points, 0, 4 * MINUTE);

  assert.deepEqual(
    minutes.map((minute) => minute.value),
    [30, 35, 40, 35],
  );
  assert.equal(minutes[0].start, 0);
  assert.equal(minutes.at(-1)!.end, 4 * MINUTE);
});

void test("a recorded sensor that is mostly unavailable breaks the line", () => {
  const points = [
    { time: 0, value: 30 },
    { time: 0.2 * MINUTE, value: null },
    { time: 1.9 * MINUTE, value: 32 },
  ];

  assert.deepEqual(
    recordedSegments(points, 0, 3 * MINUTE).map((minute) => minute.value),
    [null, null, 32],
  );
});

void test("a sensor that drops out briefly leaves a hole, not a value", () => {
  const points = [
    { time: 0, value: 30 },
    { time: 1.1 * MINUTE, value: null },
    { time: 1.3 * MINUTE, value: 31 },
  ];

  assert.deepEqual(
    recordedSegments(points, 0, 3 * MINUTE).map((minute) => minute.value),
    [30, null, 31],
  );
});

void test("the value handed back just before an outage belongs to the outage", () => {
  const points = [
    { time: 0, value: -10 },
    { time: 3.6 * MINUTE, value: -4 },
    { time: 4.4 * MINUTE, value: null },
    { time: 4.8 * MINUTE, value: -4 },
    { time: 4.81 * MINUTE, value: -11 },
  ];

  assert.deepEqual(
    withoutHandBack(points).map((point) => point.value),
    [-10, null, null, -4, -11],
  );
  assert.deepEqual(
    recordedSegments(withoutHandBack(points), 0, 6 * MINUTE).map(
      (minute) => minute.value,
    ),
    [-10, -10, -10, null, null, -11],
  );
});

void test("a value held long before an outage is kept", () => {
  const points = [
    { time: 0, value: -10 },
    { time: 10 * MINUTE, value: null },
  ];

  assert.deepEqual(
    withoutHandBack(points).map((point) => point.value),
    [-10, null],
  );
});

void test("before the first recorded state there is nothing to draw", () => {
  assert.deepEqual(
    recordedSegments([{ time: 2 * MINUTE, value: 30 }], 0, 3 * MINUTE).map(
      (minute) => minute.value,
    ),
    [null, null, 30],
  );
});

void test("several recorded sensors are combined minute by minute", () => {
  const rooms = [
    [{ time: 0, value: 20 }],
    [
      { time: 0, value: 21 },
      { time: MINUTE, value: 23 },
    ],
    [
      { time: 0, value: 25 },
      { time: MINUTE, value: null },
    ],
  ];

  assert.deepEqual(
    combinedSegments(rooms, median, 0, 2 * MINUTE).map((item) => item.value),
    [21, 21.5],
  );
  assert.deepEqual(
    combinedSegments(rooms, completeSum, 0, 2 * MINUTE).map(
      (item) => item.value,
    ),
    [66, null],
  );
  assert.equal(median([]), null);
});

const flat = (values: Array<number | null>, width: number): Array<Segment> =>
  values.map((value, index) => ({
    start: index * width,
    end: (index + 1) * width,
    value,
  }));

void test("a coarse line is read where it is drawn at each fine slot", () => {
  const slots = flat([0, 0, 0, 0, 0, 0], 2);

  assert.deepEqual(
    alongLine(flat([10, 16], 6), slots).map((item) => item.value),
    [null, 10, 12, 14, 16, 16],
  );
  assert.deepEqual(
    alongLine(flat([10, null], 6), slots).map((item) => item.value),
    [null, 10, 10, null, null, null],
  );
});

void test("bands cover where two series with different steps differ", () => {
  const items = bands(flat([5, 1], 4), flat([1, null, 1, 1], 2), 0.05);

  assert.deepEqual(items, [{ start: 0, end: 2, from: 1, to: 5 }]);
  assert.equal(bandPath(items, identity, identity), "M0.0,5.0H2.0V1.0H0.0Z");
});

void test("a time keeps its step when history arrives before the plan", () => {
  const step = (minutes: number) => ({
    start: at(minutes),
    end: at(minutes + 15),
  });

  const plan = [step(60), step(75), step(90)];
  const time = Date.parse(at(75));

  assert.equal(stepAt(plan, time), 1);
  assert.equal(stepAt([step(30), step(45), ...plan], time), 3);
  assert.equal(stepAt(plan, time - 1), 0);
  assert.equal(stepAt(plan, Date.parse(at(59))), -1);
  assert.equal(stepAt(plan, Date.parse(at(105))), -1);
});
