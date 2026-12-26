import assert from "node:assert/strict";
import test from "node:test";
import * as Option from "effect/Option";
import type * as Schema from "effect/Schema";
import {
  decodeOverview,
  direction,
  followOverview,
  gapScale,
  overlapping,
  series,
} from "@kompromiss/lib/card.js";
import type { Overview } from "@kompromiss/lib/card.js";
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
  now: { indoor: 21.2, outdoor: 2, simulated_outdoor: 5, heat: 80 },
  comfort: { target: 21, minimum: 19.5, maximum: 22 },
  plan: [
    {
      start: "2026-12-07T10:00:00+00:00",
      end: "2026-12-07T11:00:00+00:00",
      indoor: 21.2,
      heat: 1200,
      simulated_outdoor: 5,
    },
    {
      start: "2026-12-07T11:00:00+00:00",
      end: "2026-12-07T12:00:00+00:00",
      indoor: null,
      heat: 0,
      simulated_outdoor: 6,
    },
  ],
  prices: [
    {
      start: "2026-12-07T10:00:00+00:00",
      end: "2026-12-07T11:00:00+00:00",
      price: 0.42,
    },
  ],
  currency: "SEK",
};

function decoded(): Overview {
  return Option.getOrThrow(decodeOverview(OVERVIEW));
}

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
    series(plan, (step) => step.heat).map((point) => point.value),
    [1200, 0],
  );
});

type SubscribeOptions = Parameters<Connection["subscribeMessage"]>[2];

function fakeConnection(
  replies: Array<Schema.Json>,
  rejections: Array<unknown> = [],
) {
  const connection = {
    sent: new Array<OutgoingMessage>(),
    options: new Array<SubscribeOptions>(),
    ready: new Set<() => void>(),
    released: 0,
    sendMessagePromise: () => Promise.resolve(null),
    subscribeMessage(
      callback: (message: Schema.Json) => void,
      message: OutgoingMessage,
      options?: SubscribeOptions,
    ) {
      connection.sent.push(message);
      connection.options.push(options);

      if (rejections.length > 0) {
        return Promise.reject(rejections.shift());
      }

      for (const reply of replies) {
        callback(reply);
      }

      return Promise.resolve(() => {
        connection.released += 1;

        return Promise.resolve();
      });
    },
    addEventListener: (_event: "ready", listener: () => void) => {
      connection.ready.add(listener);
    },
    removeEventListener: (_event: "ready", listener: () => void) => {
      connection.ready.delete(listener);
    },
    reconnect() {
      for (const listener of connection.ready) {
        listener();
      }
    },
  };

  return connection satisfies Connection;
}

function settled() {
  return new Promise<void>((resolve) => {
    setImmediate(resolve);
  });
}

void test("following the overview asks in the user's language and releases", async () => {
  const connection = fakeConnection([OVERVIEW, { status: "garbled" }]);
  const seen: Array<Overview | null> = [];

  const stop = followOverview(connection, "sv", (value) => {
    seen.push(value);
  });

  await settled();
  stop();
  await settled();

  assert.deepEqual(connection.sent, [
    { type: "kompromiss/overview", language: "sv" },
  ]);
  assert.equal(seen[0]?.title, "Kompromiss");
  assert.equal(seen[1], null);
  assert.equal(connection.released, 1);
});

void test("a refused subscription reads as nothing to show", async (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  const seen: Array<Overview | null> = [];

  const connection = fakeConnection(
    [],
    [{ code: "unauthorized", message: "Unauthorized" }],
  );

  const stop = followOverview(connection, "en", (value) => {
    seen.push(value);
  });

  await settled();
  context.mock.timers.tick(60_000);
  await settled();
  stop();

  assert.deepEqual(seen, [null]);
  assert.equal(connection.sent.length, 1);
});

void test("the card asks again until Kompromiss has started", async (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  const seen: Array<string | null> = [];

  const connection = fakeConnection(
    [OVERVIEW],
    [
      { code: "unknown_command", message: "Unknown command." },
      { code: "not_found", message: "Kompromiss entry is not loaded" },
      { error: { code: 3, message: "Connection lost" } },
    ],
  );

  const stop = followOverview(connection, "en", (value) => {
    seen.push(value?.title ?? null);
  });

  for (const wait of [1000, 2000, 4000]) {
    await settled();
    context.mock.timers.tick(wait);
  }

  await settled();
  assert.deepEqual(seen, [null, null, null, "Kompromiss"]);

  stop();
  await settled();
  assert.equal(connection.released, 1);
});

void test("a card that is closed stops asking", async (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });

  const connection = fakeConnection(
    [OVERVIEW],
    [{ code: "not_found", message: "Kompromiss entry is not loaded" }],
  );

  const stop = followOverview(connection, "en", () => {});

  await settled();
  stop();
  await settled();
  context.mock.timers.tick(60_000);
  connection.reconnect();
  await settled();

  assert.equal(connection.sent.length, 1);
});

void test("a reconnect subscribes again, also when the first try fails", async (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  const seen: Array<string | null> = [];
  const rejections: Array<unknown> = [];
  const connection = fakeConnection([OVERVIEW], rejections);

  const stop = followOverview(connection, "en", (value) => {
    seen.push(value?.title ?? null);
  });

  await settled();
  rejections.push({ code: "unknown_command", message: "Unknown command." });
  connection.reconnect();
  await settled();
  context.mock.timers.tick(1000);
  await settled();

  assert.deepEqual(seen, ["Kompromiss", null, "Kompromiss"]);
  assert.deepEqual(
    connection.options,
    Array.from({ length: 3 }, () => ({ resubscribe: false })),
  );

  stop();
  await settled();
  assert.equal(connection.released, 2);
});

void test("a card closed before its subscription starts releases it", async () => {
  const connection = fakeConnection([OVERVIEW]);

  followOverview(connection, "en", () => {})();
  await settled();

  assert.equal(connection.released, 1);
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
    overlapping(points, now, now + 2 * HOUR).map((point) => point.value),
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
          offset: 3,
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
    series(history, (step) => step.offset ?? null).map((point) => point.value),
    [3],
  );
  assert.deepEqual(
    overlapping(
      series(history, (step) => step.indoor),
      now - 0.75 * HOUR,
      now,
    ).map((point) => point.value),
    [21.1],
  );
  assert.equal(decoded().history, undefined);
});

void test("the card asks for history only when it shows some", async () => {
  const connection = fakeConnection([]);

  followOverview(connection, "en", () => {}, { historyHours: 3 });
  followOverview(connection, "en", () => {});
  await Promise.resolve();

  assert.deepEqual(connection.sent, [
    { type: "kompromiss/overview", language: "en", history_hours: 3 },
    { type: "kompromiss/overview", language: "en" },
  ]);
});

void test("the card asks for the entry it is set up for", async () => {
  const connection = fakeConnection([]);

  followOverview(connection, "en", () => {}, { entryId: "attic" });
  await Promise.resolve();

  assert.deepEqual(connection.sent, [
    { type: "kompromiss/overview", language: "en", entry_id: "attic" },
  ]);
});
