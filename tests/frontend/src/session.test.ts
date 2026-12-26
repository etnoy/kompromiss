import assert from "node:assert/strict";
import test from "node:test";
import * as Predicate from "effect/Predicate";
import type * as Schema from "effect/Schema";
import { get } from "svelte/store";
import { PanelSession } from "@kompromiss/lib/session.js";
import type { SessionState } from "@kompromiss/lib/session.js";
import type { Connection, OutgoingMessage } from "@kompromiss/lib/types.js";

function snapshot(entryId: string) {
  return {
    entry_id: entryId,
    title: entryId,
    solved_at: null,
    next_plan_at: null,
    computation_ms: null,
    sensors: { outdoor: ["sensor.outdoor"], indoor: ["sensor.indoor"] },
    outdoor_sensors: [
      {
        entity_id: "sensor.outdoor",
        name: "Outdoor",
        value: -3,
        outlier: null,
      },
    ],
    indoor_sensors: [
      {
        entity_id: "sensor.indoor",
        name: "Indoor",
        value: 21,
        outlier: null,
      },
    ],
    now: {
      indoor: 21,
      outdoor: -3,
      simulated_outdoor: null,
      offset: null,
      heat: null,
    },
    plan: [],
    reported: {
      entity_id: null,
      status: "no_sensor",
      value: null,
      expected: null,
    },
    supply: {
      entity_id: null,
      status: "no_sensor",
      measured: null,
      expected: null,
      expected_real: null,
    },
    savings: 50,
    learning: {
      fitted: false,
      model: { supply_gain: 0.5, fast_hours: 0.3, slow_hours: 14 },
      supply_curve: { slope: -0.7, intercept: 35, source: "settings" },
      confidence: 0,
      authority: 6,
      price_share: 0,
      probing: false,
      filter: { emitter: 30, disturbance: 0 },
      fit: null,
      accuracy: null,
      progress: {
        history_hours: 6,
        history_needed: 24,
        swing: 0,
        swing_needed: 1.5,
        forecasts: 0,
        forecasts_needed: 96,
        error: null,
        error_needed: 0.375,
        next_fit_at: null,
      },
    },
    readiness: [],
    prices: [],
    price: {
      enabled: false,
      source: null,
      sources: [
        { id: "tibber", provider: "tibber", name: "Tibber", currency: "SEK" },
      ],
      followed: null,
    },
    weather: { entity_id: null, updated_at: null, error: null },
    output: { entity_id: null, value: null, source: null, error: null },
    settings: { target_temperature: 21 },
    definitions: [],
  };
}

type SubscribeOptions = Parameters<Connection["subscribeMessage"]>[2];

class FakeConnection implements Connection {
  readonly log: Array<string> = [];
  readonly sent: Array<OutgoingMessage> = [];
  readonly options: Array<SubscribeOptions> = [];
  readonly listeners = new Map<string, (message: Schema.Json) => void>();
  readonly replies = new Map<string, Schema.Json | Error>();
  readonly rejections: Array<unknown> = [];
  readonly ready = new Set<() => void>();

  sendMessagePromise(message: OutgoingMessage) {
    this.log.push(message.type);
    this.sent.push(message);
    const reply = this.replies.get(message.type);

    if (this.rejections.length > 0) {
      return Promise.reject(this.rejections.shift());
    }

    return reply instanceof Error
      ? Promise.reject({ code: "failed", message: reply.message })
      : Promise.resolve(reply ?? null);
  }

  addEventListener(_event: "ready", listener: () => void) {
    this.ready.add(listener);
  }

  removeEventListener(_event: "ready", listener: () => void) {
    this.ready.delete(listener);
  }

  reconnect() {
    for (const listener of this.ready) {
      listener();
    }
  }

  subscribeMessage(
    callback: (message: Schema.Json) => void,
    message: OutgoingMessage,
    options?: SubscribeOptions,
  ): Promise<() => Promise<void>> {
    const entryId = message.entry_id ?? "";
    this.options.push(options);
    this.log.push(`subscribe ${entryId}`);
    this.listeners.set(entryId, callback);

    return Promise.resolve(() => {
      this.log.push(`unsubscribe ${entryId}`);
      this.listeners.delete(entryId);

      return Promise.resolve();
    });
  }

  push(entryId: string, message: Schema.Json) {
    const listener = this.listeners.get(entryId);
    assert.ok(listener, `no subscription for ${entryId}`);
    listener(message);
  }
}

function until(
  session: PanelSession,
  predicate: (state: SessionState) => boolean,
) {
  return new Promise<SessionState>((resolve, reject) => {
    const timer = setTimeout(() => {
      unsubscribe();
      reject(new Error(`Timed out: ${JSON.stringify(get(session.state))}`));
    }, 1000);

    const unsubscribe = session.state.subscribe((state) => {
      if (!predicate(state)) {
        return;
      }

      clearTimeout(timer);
      queueMicrotask(() => unsubscribe());
      resolve(state);
    });
  });
}

function subscribed(
  connection: FakeConnection,
  entryId: string,
  times = 1,
  timeout = 1000,
) {
  const count = () =>
    connection.log.filter((type) => type === `subscribe ${entryId}`).length;

  return new Promise<void>((resolve, reject) => {
    const started = Date.now();

    const poll = () => {
      if (connection.listeners.has(entryId) && count() >= times) {
        resolve();
      } else if (Date.now() - started > timeout) {
        reject(new Error(`Never subscribed to ${entryId}`));
      } else {
        setTimeout(poll, 1);
      }
    };

    poll();
  });
}

function connected() {
  const connection = new FakeConnection();

  connection.replies.set("kompromiss/entries", [
    { entry_id: "a", title: "House" },
    { entry_id: "b", title: "Cabin" },
  ]);

  const session = new PanelSession();
  session.connect(connection);

  return { connection, session };
}

function settled() {
  return new Promise<void>((resolve) => {
    setImmediate(resolve);
  });
}

void test("the first entry is followed once the entries load", async () => {
  const { connection, session } = connected();

  await subscribed(connection, "a");
  connection.push("a", snapshot("a"));

  const state = await until(session, (current) => current.status === "ready");
  assert.equal(state.selected, "a");
  assert.equal(state.snapshot?.entry_id, "a");
  assert.equal(state.entries.length, 2);

  await session.dispose();
  assert.deepEqual(connection.log, [
    "kompromiss/entries",
    "subscribe a",
    "unsubscribe a",
  ]);
  assert.deepEqual(connection.options, [{ resubscribe: false }]);
});

void test("a burst of updates ends on the last one", async () => {
  const { connection, session } = connected();

  await subscribed(connection, "a");

  for (const title of ["First", "Second", "Third"]) {
    connection.push("a", { ...snapshot("a"), title });
  }

  await until(session, (current) => current.snapshot?.title === "Third");
  await session.dispose();
});

void test("the same connection is not loaded again", async () => {
  const { connection, session } = connected();

  await subscribed(connection, "a");
  session.connect(connection);
  await settled();

  assert.deepEqual(connection.log, ["kompromiss/entries", "subscribe a"]);
  await session.dispose();
});

void test("without entries the panel is empty", async () => {
  const connection = new FakeConnection();
  connection.replies.set("kompromiss/entries", []);

  const session = new PanelSession();
  session.connect(connection);

  const state = await until(session, (current) => current.status === "empty");
  assert.equal(state.selected, null);
  await session.dispose();
});

void test("a reconnect keeps the chosen entry", async () => {
  const { connection, session } = connected();

  await subscribed(connection, "a");
  connection.push("a", snapshot("a"));
  await until(session, (current) => current.status === "ready");

  session.select("b");
  assert.equal(get(session.state).snapshot, null);
  await subscribed(connection, "b");

  connection.reconnect();
  await subscribed(connection, "b", 2);
  assert.equal(get(session.state).selected, "b");

  await session.dispose();
});

void test("switching entries closes the old subscription first", async () => {
  const { connection, session } = connected();

  await subscribed(connection, "a");
  session.select("b");
  await subscribed(connection, "b");

  assert.deepEqual(connection.log.slice(1), [
    "subscribe a",
    "unsubscribe a",
    "subscribe b",
  ]);

  connection.push("b", snapshot("b"));
  const state = await until(session, (current) => current.status === "ready");
  assert.equal(state.snapshot?.entry_id, "b");

  await session.dispose();
});

void test("a snapshot the panel cannot read is reported", async () => {
  const { connection, session } = connected();

  await subscribed(connection, "a");
  connection.push("a", { ...snapshot("a"), plan: "soon" });

  const state = await until(session, (current) => current.status === "error");
  assert.match(state.error ?? "", /Unexpected reply to kompromiss\/subscribe/);

  assert.equal(connection.listeners.size, 0);
  await session.dispose();
});

void test("a rejected command shows Home Assistant's message", async () => {
  const connection = new FakeConnection();
  connection.replies.set("kompromiss/entries", new Error("Unauthorized"));

  const session = new PanelSession();
  session.connect(connection);

  const state = await until(session, (current) => current.status === "error");
  assert.equal(state.error, "Unauthorized");
});

void test("a dropped socket shows the library's message", async () => {
  const connection = new FakeConnection();

  connection.rejections.push({
    type: "result",
    success: false,
    error: { code: "home_assistant_error", message: "Something broke" },
  });

  const session = new PanelSession();
  session.connect(connection);

  const state = await until(session, (current) => current.status === "error");
  assert.equal(state.error, "Something broke");
});

void test("a restart is retried without showing an error", async () => {
  const connection = new FakeConnection();

  connection.replies.set("kompromiss/entries", [
    { entry_id: "a", title: "House" },
  ]);

  connection.rejections.push(
    {
      type: "result",
      success: false,
      error: { code: 3, message: "Connection lost" },
    },
    { code: "unknown_command", message: "Unknown command." },
  );

  const session = new PanelSession();
  const statuses = new Set<string>();
  const stop = session.state.subscribe((state) => statuses.add(state.status));
  session.connect(connection);

  await subscribed(connection, "a", 1, 5000);
  connection.push("a", snapshot("a"));
  await until(session, (current) => current.status === "ready");

  stop();
  assert.ok(!statuses.has("error"));
  assert.equal(
    connection.log.filter((type) => type === "kompromiss/entries").length,
    3,
  );

  await session.dispose();
});

void test("an entry that stays unloaded is reported, and tried every 30 seconds", async (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  const connection = new FakeConnection();
  const waits = [1, 2, 4, 8, 16, 30, 30];

  connection.replies.set("kompromiss/entries", [
    { entry_id: "a", title: "House" },
  ]);

  connection.rejections.push(
    ...waits.map(() => ({
      code: "not_found",
      message: "Kompromiss entry is not loaded",
    })),
  );

  const session = new PanelSession();
  const statuses: Array<string> = [];
  session.connect(connection);

  for (const wait of waits) {
    await settled();
    statuses.push(get(session.state).status);
    const tried = connection.sent.length;

    context.mock.timers.tick(wait * 1000 - 1);
    await settled();
    assert.equal(connection.sent.length, tried);

    context.mock.timers.tick(1);
  }

  assert.deepEqual(statuses, [
    "loading",
    "loading",
    "loading",
    "loading",
    "error",
    "error",
    "error",
  ]);
  assert.equal(get(session.state).error, "Kompromiss entry is not loaded");

  await settled();
  connection.push("a", snapshot("a"));
  await settled();
  assert.equal(get(session.state).status, "ready");

  await session.dispose();
});

void test("the session loads again when the socket is back", async () => {
  const { connection, session } = connected();

  await subscribed(connection, "a");
  connection.push("a", snapshot("a"));
  await until(session, (current) => current.status === "ready");

  connection.reconnect();
  await subscribed(connection, "a", 2);

  assert.deepEqual(connection.log, [
    "kompromiss/entries",
    "subscribe a",
    "unsubscribe a",
    "kompromiss/entries",
    "subscribe a",
  ]);

  await session.dispose();
  assert.equal(connection.ready.size, 0);
});

void test("a newer panel on the server asks for a reload", async () => {
  const connection = new FakeConnection();

  connection.replies.set("kompromiss/entries", [
    { entry_id: "a", title: "House" },
  ]);

  const session = new PanelSession("0123456789abcdef");
  session.connect(connection);
  await subscribed(connection, "a");

  connection.push("a", { ...snapshot("a"), panel_version: "0123456789abcdef" });
  await until(session, (current) => current.status === "ready");

  connection.push("a", {
    ...snapshot("a"),
    panel_version: "fedcba9876543210",
    plan: "new shape",
  });

  const state = await until(
    session,
    (current) => current.status === "outdated",
  );

  assert.equal(state.outdated, "fedcba9876543210");

  await session.dispose();
});

void test("saving updates the snapshot's settings", async () => {
  const { connection, session } = connected();

  connection.replies.set("kompromiss/save_settings", {
    saved: true,
    settings: { target_temperature: 22 },
  });

  await subscribed(connection, "a");
  connection.push("a", snapshot("a"));
  await until(session, (current) => current.status === "ready");

  const result = await session.save({ target_temperature: 22 });
  assert.equal(result.saved, true);
  assert.deepEqual(connection.sent.at(-1), {
    type: "kompromiss/save_settings",
    entry_id: "a",
    settings: { target_temperature: 22 },
  });
  assert.deepEqual(get(session.state).snapshot?.settings, {
    target_temperature: 22,
  });

  await session.dispose();
});

void test("saving without a connection fails", async () => {
  const session = new PanelSession();

  await assert.rejects(
    session.save({}),
    (error) =>
      Predicate.isTagged(error, "NotConnected") &&
      Predicate.hasProperty(error, "message") &&
      error.message === "Not connected",
  );
});

void test("temperature sensors are decoded and sensor saves are sent", async () => {
  const { connection, session } = connected();

  connection.replies.set("kompromiss/temperature_sensors", [
    {
      entity_id: "sensor.balcony",
      name: "Balcony",
      state: "-2.4",
      unit: "°C",
      area: null,
    },
  ]);

  connection.replies.set("kompromiss/save_sensors", { saved: true });
  await subscribed(connection, "a");

  const sensors = await session.temperatureSensors();
  assert.equal(sensors[0]?.entity_id, "sensor.balcony");

  const result = await session.saveSensors(
    ["sensor.balcony"],
    ["sensor.hall", "sensor.bedroom"],
  );

  assert.deepEqual(result, { saved: true });
  assert.deepEqual(connection.sent.at(-1), {
    type: "kompromiss/save_sensors",
    entry_id: "a",
    outdoor: ["sensor.balcony"],
    indoor: ["sensor.hall", "sensor.bedroom"],
  });

  const names = { "sensor.hall": "Hall" };
  await session.saveSensors(["sensor.balcony"], ["sensor.hall"], names);
  assert.deepEqual(connection.sent.at(-1)?.names, names);

  await session.dispose();
});

void test("power sensors are decoded", async () => {
  const { connection, session } = connected();

  connection.replies.set("kompromiss/power_sensors", [
    {
      entity_id: "sensor.phase_a_power",
      name: "Phase A",
      state: "420",
      unit: "W",
      area: null,
    },
  ]);
  await subscribed(connection, "a");

  const sensors = await session.powerSensors();

  assert.equal(sensors[0]?.entity_id, "sensor.phase_a_power");

  await session.dispose();
});

void test("each request names its command and its entry", async () => {
  const { connection, session } = connected();
  const hour = "2026-12-07T10:00:00.000Z";

  connection.replies.set("kompromiss/history", {
    leads: [1, 3, 6],
    rows: [],
    accuracy: [],
  });
  connection.replies.set("kompromiss/spend", { today: "2026-12-07", days: [] });
  connection.replies.set("kompromiss/addon_heaters", []);
  connection.replies.set("kompromiss/compressor_sensors", []);
  connection.replies.set("history/history_during_period", {});
  await subscribed(connection, "a");
  connection.sent.length = 0;

  await session.history("a", 24);
  await session.spend("a");
  await session.addonHeaters();
  await session.compressorSensors();
  await session.recorded(["sensor.supply"], new Date(hour));

  assert.deepEqual(connection.sent, [
    { type: "kompromiss/history", entry_id: "a", hours: 24 },
    { type: "kompromiss/spend", entry_id: "a" },
    { type: "kompromiss/addon_heaters" },
    { type: "kompromiss/compressor_sensors" },
    {
      type: "history/history_during_period",
      start_time: hour,
      entity_ids: ["sensor.supply"],
      minimal_response: true,
      no_attributes: true,
      significant_changes_only: false,
    },
  ]);

  await session.dispose();
});

void test("choosing sensors without a connection fails", async () => {
  const session = new PanelSession();

  await assert.rejects(
    session.saveSensors(["sensor.a"], ["sensor.b"]),
    (error) => Predicate.isTagged(error, "NotConnected"),
  );
});

void test("clearing the learned heat is sent for the selected entry", async () => {
  const { connection, session } = connected();
  await subscribed(connection, "a");

  await session.clearLearned();

  assert.deepEqual(connection.sent.at(-1), {
    type: "kompromiss/clear_learned",
    entry_id: "a",
  });
  await session.dispose();
});
