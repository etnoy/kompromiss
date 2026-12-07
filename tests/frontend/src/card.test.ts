import assert from "node:assert/strict";
import test from "node:test";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import {
  decodeOverview,
  direction,
  enabledSwitch,
  followOverview,
  gapScale,
  peak,
  recent,
  series,
  upcoming,
  type Overview,
} from "@kompromiss/lib/card.js";
import type { Connection, OutgoingMessage } from "@kompromiss/lib/types.js";

const HOUR = 3_600_000;

const OVERVIEW = {
  title: "Kompromiss",
  status: "active",
  reason: "active_less",
  summary: "Holding back heating by 3.0 degrees.",
  enabled: true,
  solved_at: 1_796_666_000,
  next_plan_at: 1_796_666_900,
  now: { indoor: 21.2, outdoor: 2, simulated_outdoor: 5, power: 1200 },
  comfort: { target: 21, minimum: 19.5, maximum: 22 },
  plan: [
    {
      start: "2026-12-07T10:00:00+00:00",
      end: "2026-12-07T11:00:00+00:00",
      indoor: 21.2,
      power: 1200,
      simulated_outdoor: 5,
    },
    {
      start: "2026-12-07T11:00:00+00:00",
      end: "2026-12-07T12:00:00+00:00",
      indoor: null,
      power: 0,
      simulated_outdoor: 6,
    },
  ],
  prices: [{ start: "2026-12-07T10:00:00+00:00", end: null, price: 0.42 }],
  currency: "SEK",
};

function decoded(): Overview {
  return Option.getOrThrow(decodeOverview(OVERVIEW));
}

void test("the pause switch is found by translation key, or by its default ID", () => {
  assert.equal(
    enabledSwitch({
      "switch.heating": {
        entity_id: "switch.heating",
        platform: "kompromiss",
        translation_key: "enabled",
      },
      "switch.other": {
        entity_id: "switch.other",
        platform: "other",
        translation_key: "enabled",
      },
    }),
    "switch.heating",
  );
  assert.equal(enabledSwitch(undefined), "switch.kompromiss_enabled");
});

void test("the overview decodes, and a reply it cannot read does not", () => {
  assert.equal(decoded().status, "active");
  assert.ok(Option.isNone(decodeOverview({ ...OVERVIEW, status: "sleeping" })));
  assert.ok(Option.isNone(decodeOverview({ ...OVERVIEW, plan: [{}] })));
});

void test("a plan series skips steps without the value", () => {
  const plan = decoded().plan;

  assert.deepEqual(
    series(plan, (step) => step.indoor),
    [
      {
        start: Date.parse("2026-12-07T10:00:00Z"),
        end: Date.parse("2026-12-07T11:00:00Z"),
        value: 21.2,
      },
    ],
  );
  assert.deepEqual(
    series(plan, (step) => step.power).map((point) => point.value),
    [1200, 0],
  );
});

function fakeConnection(
  replies: Schema.Json[],
  fail = false,
): Connection & { sent: OutgoingMessage[]; released: number } {
  const sent: OutgoingMessage[] = [];

  const connection = {
    sent,
    released: 0,
    sendMessagePromise: () => Promise.resolve(null),
    subscribeMessage(
      callback: (message: Schema.Json) => void,
      message: OutgoingMessage,
    ) {
      connection.sent.push(message);

      if (fail) {
        return Promise.reject(new Error("unauthorized"));
      }

      for (const reply of replies) {
        callback(reply);
      }

      return Promise.resolve(() => {
        connection.released += 1;

        return Promise.resolve();
      });
    },
    addEventListener: () => {},
    removeEventListener: () => {},
  };

  return connection;
}

void test("following the overview asks in the user's language and releases", async () => {
  const connection = fakeConnection([OVERVIEW, { status: "garbled" }]);
  const seen: (Overview | null)[] = [];

  const stop = followOverview(connection, "sv", (value) => {
    seen.push(value);
  });

  await Promise.resolve();
  stop();

  assert.deepEqual(connection.sent, [
    { type: "kompromiss/overview", language: "sv" },
  ]);
  assert.equal(seen[0]?.title, "Kompromiss");
  assert.equal(seen[1], null);
  assert.equal(connection.released, 1);
});

void test("a refused subscription reads as nothing to show", async () => {
  const seen: (Overview | null)[] = [];
  followOverview(fakeConnection([], true), "en", (value) => {
    seen.push(value);
  });

  await new Promise((resolve) => setTimeout(resolve, 0));

  assert.deepEqual(seen, [null]);
});

void test("small offsets count as heating as usual", () => {
  assert.equal(direction(null), "same");
  assert.equal(direction(0.2), "same");
  assert.equal(direction(3), "less");
  assert.equal(direction(-3), "more");
});

void test("the plan window keeps steps that overlap it", () => {
  const now = Date.parse("2026-12-07T10:30:00Z");

  const points = [0, 1, 2, 3].map((hour) => ({
    start: Date.parse("2026-12-07T10:00:00Z") + hour * HOUR,
    end: Date.parse("2026-12-07T11:00:00Z") + hour * HOUR,
    value: hour,
  }));

  assert.deepEqual(
    upcoming(points, now, 2).map((point) => point.value),
    [0, 1, 2],
  );
});

void test("the gap scale leaves room on both sides and grows with the gap", () => {
  const small = gapScale(5, 7);
  const large = gapScale(-5, 15);

  for (const scale of [small, large]) {
    assert.ok(Math.min(scale.outdoor, scale.sent) >= 20);
    assert.ok(Math.max(scale.outdoor, scale.sent) <= 80);
  }

  assert.ok(small.outdoor < small.sent);
  assert.ok(large.sent - large.outdoor > small.sent - small.outdoor);
});

void test("peak finds the first highest step, or the first lowest", () => {
  const points = [
    { start: 0, end: 1, value: 1 },
    { start: 1, end: 2, value: 3 },
    { start: 2, end: 3, value: 3 },
    { start: 3, end: 4, value: 1 },
  ];

  assert.equal(peak([]), null);
  assert.equal(peak(points)?.start, 1);
  assert.equal(peak(points, true)?.start, 0);
});

void test("the history before now decodes, and older versions without it do", () => {
  const withHistory = Option.getOrThrow(
    decodeOverview({
      ...OVERVIEW,
      history: [
        {
          start: "2026-12-07T09:00:00+00:00",
          end: "2026-12-07T09:15:00+00:00",
          indoor: 21,
          predicted: null,
        },
        {
          start: "2026-12-07T09:15:00+00:00",
          end: "2026-12-07T09:30:00+00:00",
          indoor: 21.1,
          predicted: 20.9,
        },
      ],
    }),
  );

  const history = withHistory.history ?? [];
  const now = Date.parse("2026-12-07T10:00:00Z");

  assert.deepEqual(
    series(history, (step) => step.predicted).map((point) => point.value),
    [20.9],
  );
  assert.deepEqual(
    recent(
      series(history, (step) => step.indoor),
      now,
      0.75,
    ).map((point) => point.value),
    [21.1],
  );
  assert.equal(decoded().history, undefined);
});

void test("the card asks for history only when it shows some", async () => {
  const connection = fakeConnection([]);

  followOverview(connection, "en", () => {}, 3);
  followOverview(connection, "en", () => {});
  await Promise.resolve();

  assert.deepEqual(connection.sent, [
    { type: "kompromiss/overview", language: "en", history_hours: 3 },
    { type: "kompromiss/overview", language: "en" },
  ]);
});
