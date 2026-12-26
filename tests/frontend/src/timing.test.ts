import assert from "node:assert/strict";
import test from "node:test";
import {
  isoWeek,
  partial,
  periodAt,
  periodBounds,
  periods,
  quarterSlots,
  totals,
} from "@kompromiss/lib/timing.js";
import type { SpendDay } from "@kompromiss/lib/types.js";

function day(date: string, values: Partial<SpendDay> = {}): SpendDay {
  return {
    date,
    start: 0,
    end: 86_400,
    energy: 10,
    cost: 9,
    flat_cost: 10,
    hours: 24,
    mean: 1,
    low: 0.5,
    high: 2,
    quarters: null,
    ...values,
  };
}

void test("weeks start on Monday and are numbered as in ISO 8601", () => {
  assert.deepEqual(isoWeek("2026-12-14"), { year: 2026, week: 51 });
  assert.deepEqual(isoWeek("2027-01-01"), { year: 2026, week: 53 });
  assert.deepEqual(periodBounds("week", "2026-12-17"), {
    first: "2026-12-14",
    last: "2026-12-20",
  });
  assert.deepEqual(periodBounds("month", "2024-02-10"), {
    first: "2024-02-01",
    last: "2024-02-29",
  });
});

void test("days are grouped into the weeks and months they fall in", () => {
  const days = [
    day("2026-12-01"),
    day("2026-11-30", { cost: 12 }),
    day("2026-12-14"),
  ];

  const weeks = periods(days, "week");
  const months = periods(days, "month");

  assert.deepEqual(
    weeks.map((week) => week.key),
    ["2026-W49", "2026-W51"],
  );
  assert.equal(weeks[0]?.days.length, 2);
  assert.equal(weeks[0]?.calendar.length, 7);
  assert.deepEqual(
    months.map((month) => [month.key, month.calendar.length]),
    [
      ["2026-11", 30],
      ["2026-12", 31],
    ],
  );
  assert.equal(periodAt(months, "month", "2026-12-24"), 1);
  assert.equal(periodAt(weeks, "week", "2026-12-08"), -1);
});

void test("a period's saving is each day's average cost less what was paid", () => {
  const sum = totals([
    day("2026-12-13", { energy: 10, cost: 8, flat_cost: 10 }),
    day("2026-12-14", { energy: 30, cost: 33, flat_cost: 30, low: 0.2 }),
  ]);

  assert.equal(sum.saved, -1);
  assert.equal(sum.share, -1 / 40);
  assert.equal(sum.paid, 41 / 40);
  assert.equal(sum.average, 1);
  assert.equal(sum.low, 0.2);
});

void test("a day without energy has no share and no prices", () => {
  const sum = totals([day("2026-12-13", { energy: 0, cost: 0, flat_cost: 0 })]);

  assert.equal(sum.share, null);
  assert.equal(sum.paid, null);
  assert.equal(sum.average, null);
});

void test("a period is partial when days or hours are missing, but today is not", () => {
  const [week] = periods([day("2026-12-14")], "week");
  const [short] = periods([day("2026-12-12", { hours: 18 })], "day");
  const [today] = periods([day("2026-12-14", { hours: 10 })], "day");

  assert.ok(week && short && today);
  assert.equal(partial(week, "2026-12-14"), true);
  assert.equal(partial(short, "2026-12-14"), true);
  assert.equal(partial(today, "2026-12-14"), false);
});

void test("hours with a stuck power meter add up apart from the measured hours", () => {
  const sum = totals([
    day("2026-12-18", { hours: 1, stuck: 23 }),
    day("2026-12-19", {
      energy: 0,
      cost: 0,
      flat_cost: 0,
      hours: 0,
      stuck: 24,
    }),
    day("2026-12-17"),
  ]);

  assert.equal(sum.hours, 25);
  assert.equal(sum.stuck, 47);
  assert.equal(sum.energy, 20);
});

void test("each quarter hour lands in its slot of the day, and gaps stay empty", () => {
  const slots = quarterSlots(
    day("2026-12-14", {
      start: 1000,
      end: 1000 + 86_400,
      quarters: [
        [1000, 1.5, 0.2],
        [1000 + 2 * 900, 0.5, 0.4],
      ],
    }),
  );

  assert.equal(slots.length, 96);
  assert.deepEqual(slots[0], { start: 1000, price: 1.5, energy: 0.2 });
  assert.equal(slots[1], null);
  assert.equal(slots[2]?.energy, 0.4);
});

void test("days when the clock changes have their own number of slots", () => {
  for (const [date, hours] of [
    ["2026-03-29", 23],
    ["2026-10-25", 25],
  ] as const) {
    const end = hours * 3600;

    const slots = quarterSlots(
      day(date, {
        end,
        quarters: [
          [-900, 1, 0.1],
          [end, 1, 0.1],
        ],
        stuck_quarters: [
          [-900, 1],
          [end, 1],
        ],
      }),
    );

    assert.deepEqual(
      slots,
      Array.from({ length: hours * 4 }, () => null),
    );
  }
});

void test("a quarter the power meter was stuck in keeps its price and no energy", () => {
  const slots = quarterSlots(
    day("2026-12-14", {
      start: 1000,
      end: 1000 + 86_400,
      quarters: [[1000, 1.5, 0.2]],
      stuck_quarters: [[1000 + 900, 2.5]],
    }),
  );

  assert.deepEqual(slots[1], { start: 1900, price: 2.5, energy: null });
  assert.equal(slots[2], null);
});
