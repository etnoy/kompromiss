import * as Data from "effect/Data";
import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import { flow } from "effect/Function";
import * as Option from "effect/Option";
import * as Predicate from "effect/Predicate";
import * as Queue from "effect/Queue";
import * as Schedule from "effect/Schedule";
import * as Schema from "effect/Schema";
import * as Stream from "effect/Stream";
import { get, writable } from "svelte/store";
import type { Writable } from "svelte/store";
import {
  EntrySummary,
  History,
  PowerSensor,
  OnOffEntity,
  CompressorSensor,
  RecordedStates,
  SaveResult,
  SaveSensorsResult,
  Snapshot,
  Spend,
  TemperatureSensor,
} from "./types.js";
import type { Connection, OutgoingMessage, Settings } from "./types.js";

export type SessionStatus =
  "loading" | "ready" | "empty" | "error" | "outdated";

export interface SessionState {
  status: SessionStatus;
  entries: ReadonlyArray<EntrySummary>;
  selected: string | null;
  snapshot: Snapshot | null;
  error: string | null;
  outdated: string | null;
}

export class HomeAssistantError extends Data.TaggedError("HomeAssistantError")<{
  readonly message: string;
  readonly transient: boolean;
}> {}

export class InvalidReply extends Data.TaggedError("InvalidReply")<{
  readonly command: string;
  readonly message: string;
}> {}

export class NotConnected extends Data.TaggedError("NotConnected")<{
  readonly message: string;
}> {}

export class OutdatedPanel extends Data.TaggedError("OutdatedPanel")<{
  readonly message: string;
  readonly version: string;
}> {}

export type SessionError =
  HomeAssistantError | InvalidReply | NotConnected | OutdatedPanel;

const RejectionReason = Schema.Struct({
  code: Schema.Union([Schema.String, Schema.Number]),
  message: Schema.String,
});

const Rejection = Schema.Union([
  RejectionReason,
  Schema.Struct({ error: RejectionReason }),
]);

const decodeRejection = Schema.decodeUnknownOption(Rejection);

const TRANSIENT_CODES: ReadonlySet<string | number> = new Set([
  3,
  "unknown_command",
  "not_found",
]);

function rejected(cause: unknown) {
  return Option.match(decodeRejection(cause), {
    onNone: () =>
      new HomeAssistantError({ message: String(cause), transient: false }),
    onSome: (rejection) => {
      const reason = "error" in rejection ? rejection.error : rejection;

      return new HomeAssistantError({
        message: reason.message,
        transient: TRANSIENT_CODES.has(reason.code),
      });
    },
  });
}

function decodeReply<A>(schema: Schema.Codec<A, unknown>, command: string) {
  return flow(
    Schema.decodeUnknownEffect(schema),
    Effect.mapError(
      (error) =>
        new InvalidReply({
          command,
          message: `Unexpected reply to ${command}: ${error.message}`,
        }),
    ),
  );
}

function request<A>(
  connection: Connection,
  message: OutgoingMessage,
  schema: Schema.Codec<A, unknown>,
) {
  return Effect.tryPromise({
    try: () => connection.sendMessagePromise(message),
    catch: rejected,
  }).pipe(Effect.flatMap(decodeReply(schema, message.type)));
}

const decodeServed = Schema.decodeUnknownOption(
  Schema.Struct({ panel_version: Schema.String }),
);

function checkVersion(reply: Schema.Json, version: string | null) {
  return Option.match(decodeServed(reply), {
    onNone: () => Effect.void,
    onSome: ({ panel_version: served }) =>
      version === null || served === version
        ? Effect.void
        : Effect.fail(
            new OutdatedPanel({
              message: "Kompromiss was updated",
              version: served,
            }),
          ),
  });
}

function snapshots(
  connection: Connection,
  entryId: string,
  version: string | null,
) {
  const message = { type: "kompromiss/subscribe", entry_id: entryId };
  const decodeSnapshot = decodeReply(Snapshot, message.type);

  return Stream.callback<Schema.Json, HomeAssistantError>(
    (queue) =>
      Effect.acquireRelease(
        Effect.tryPromise({
          try: () =>
            connection.subscribeMessage(
              (reply) => {
                Queue.offerUnsafe(queue, reply);
              },
              message,
              { resubscribe: false },
            ),
          catch: rejected,
        }),
        (unsubscribe) => Effect.ignore(Effect.tryPromise(unsubscribe)),
      ),
    { bufferSize: 1, strategy: "sliding" },
  ).pipe(
    Stream.mapEffect((reply) =>
      checkVersion(reply, version).pipe(Effect.andThen(decodeSnapshot(reply))),
    ),
  );
}

function update(
  state: Writable<SessionState>,
  change: (current: SessionState) => SessionState,
) {
  return Effect.sync(() => state.update(change));
}

function follow(
  state: Writable<SessionState>,
  connection: Connection,
  entryId: string,
  version: string | null,
) {
  return snapshots(connection, entryId, version).pipe(
    Stream.runForEach((snapshot) =>
      update(state, (current) => ({
        ...current,
        snapshot,
        status: "ready",
        error: null,
      })),
    ),
  );
}

function load(
  state: Writable<SessionState>,
  connection: Connection,
  version: string | null,
) {
  return Effect.gen(function* () {
    const entries = yield* request(
      connection,
      { type: "kompromiss/entries" },
      Schema.Array(EntrySummary),
    );

    const previous = get(state).selected;

    const selected = entries.some((entry) => entry.entry_id === previous)
      ? previous
      : (entries[0]?.entry_id ?? null);

    yield* update(state, (current) => ({
      ...current,
      entries,
      selected,
      status: selected ? current.status : "empty",
      error: null,
    }));

    if (selected) {
      yield* follow(state, connection, selected, version);
    }
  });
}

const QUIET_FAILURES = 5;

const backoff = Schedule.min([
  Schedule.exponential("1 second"),
  Schedule.spaced("30 seconds"),
]);

export class PanelSession {
  readonly state = writable<SessionState>({
    status: "loading",
    entries: [],
    selected: null,
    snapshot: null,
    error: null,
    outdated: null,
  });

  private connection: Connection | null = null;

  constructor(private readonly version: string | null = null) {}

  private fiber: Fiber.Fiber<void> | null = null;

  private readonly reconnected = () => {
    if (this.connection) {
      this.run(load(this.state, this.connection, this.version));
    }
  };

  connect(connection: Connection) {
    if (connection === this.connection) {
      return;
    }

    this.connection?.removeEventListener("ready", this.reconnected);
    this.connection = connection;
    connection.addEventListener("ready", this.reconnected);
    this.run(load(this.state, connection, this.version));
  }

  select(entryId: string) {
    const connection = this.connection;

    this.state.update((current) => ({
      ...current,
      selected: entryId,
      snapshot: null,
      status: "loading",
    }));

    if (connection) {
      this.run(follow(this.state, connection, entryId, this.version));
    }
  }

  save(changes: Settings) {
    const connection = this.connection;
    const entryId = get(this.state).selected;
    const state = this.state;

    return Effect.runPromise(
      Effect.gen(function* () {
        if (!connection || !entryId) {
          return yield* new NotConnected({ message: "Not connected" });
        }

        const result = yield* request(
          connection,
          {
            type: "kompromiss/save_settings",
            entry_id: entryId,
            settings: changes,
          },
          SaveResult,
        );

        if (result.saved) {
          yield* update(state, (current) =>
            current.snapshot
              ? {
                  ...current,
                  snapshot: { ...current.snapshot, settings: result.settings },
                }
              : current,
          );
        }

        return result;
      }),
    );
  }

  temperatureSensors() {
    const connection = this.connection;

    return Effect.runPromise(
      Effect.gen(function* () {
        return connection
          ? yield* request(
              connection,
              { type: "kompromiss/temperature_sensors" },
              Schema.Array(TemperatureSensor),
            )
          : yield* new NotConnected({ message: "Not connected" });
      }),
    );
  }

  powerSensors() {
    const connection = this.connection;

    return Effect.runPromise(
      Effect.gen(function* () {
        return connection
          ? yield* request(
              connection,
              { type: "kompromiss/power_sensors" },
              Schema.Array(PowerSensor),
            )
          : yield* new NotConnected({ message: "Not connected" });
      }),
    );
  }

  addonHeaters() {
    const connection = this.connection;

    return Effect.runPromise(
      Effect.gen(function* () {
        return connection
          ? yield* request(
              connection,
              { type: "kompromiss/addon_heaters" },
              Schema.Array(OnOffEntity),
            )
          : yield* new NotConnected({ message: "Not connected" });
      }),
    );
  }

  compressorSensors() {
    const connection = this.connection;

    return Effect.runPromise(
      Effect.gen(function* () {
        return connection
          ? yield* request(
              connection,
              { type: "kompromiss/compressor_sensors" },
              Schema.Array(CompressorSensor),
            )
          : yield* new NotConnected({ message: "Not connected" });
      }),
    );
  }

  history(entryId: string, hours: number) {
    const connection = this.connection;

    return Effect.runPromise(
      Effect.gen(function* () {
        return connection
          ? yield* request(
              connection,
              { type: "kompromiss/history", entry_id: entryId, hours },
              History,
            )
          : yield* new NotConnected({ message: "Not connected" });
      }),
    );
  }

  spend(entryId: string) {
    const connection = this.connection;

    return Effect.runPromise(
      Effect.gen(function* () {
        return connection
          ? yield* request(
              connection,
              { type: "kompromiss/spend", entry_id: entryId },
              Spend,
            )
          : yield* new NotConnected({ message: "Not connected" });
      }),
    );
  }

  recorded(entityIds: ReadonlyArray<string>, start: Date) {
    const connection = this.connection;

    return Effect.runPromise(
      Effect.gen(function* () {
        return connection
          ? yield* request(
              connection,
              {
                type: "history/history_during_period",
                start_time: start.toISOString(),
                entity_ids: entityIds,
                minimal_response: true,
                no_attributes: true,
                significant_changes_only: false,
              },
              RecordedStates,
            )
          : yield* new NotConnected({ message: "Not connected" });
      }),
    );
  }

  saveSensors(
    outdoor: ReadonlyArray<string>,
    indoor: ReadonlyArray<string>,
    names?: Readonly<Record<string, string>>,
  ) {
    const connection = this.connection;
    const entryId = get(this.state).selected;

    return Effect.runPromise(
      Effect.gen(function* () {
        if (!connection || !entryId) {
          return yield* new NotConnected({ message: "Not connected" });
        }

        const message: OutgoingMessage = {
          type: "kompromiss/save_sensors",
          entry_id: entryId,
          outdoor,
          indoor,
        };

        if (names !== undefined) {
          message.names = names;
        }

        return yield* request(connection, message, SaveSensorsResult);
      }),
    );
  }

  clearLearned() {
    const connection = this.connection;
    const entryId = get(this.state).selected;

    return Effect.runPromise(
      Effect.gen(function* () {
        return connection && entryId
          ? yield* request(
              connection,
              { type: "kompromiss/clear_learned", entry_id: entryId },
              Schema.Null,
            )
          : yield* new NotConnected({ message: "Not connected" });
      }),
    );
  }

  async dispose() {
    const fiber = this.fiber;
    this.connection?.removeEventListener("ready", this.reconnected);
    this.connection = null;
    this.fiber = null;

    if (fiber) {
      await Effect.runPromise(Fiber.interrupt(fiber));
    }
  }

  private run(program: Effect.Effect<void, SessionError>) {
    const previous = this.fiber;
    const state = this.state;
    let failures = 0;

    const report = (error: SessionError) => {
      failures += 1;
      const quiet = isTransient(error) && failures < QUIET_FAILURES;

      if (quiet) {
        return Effect.void;
      }

      return update(state, (current) => ({
        ...current,
        status: Predicate.isTagged(error, "OutdatedPanel")
          ? "outdated"
          : "error",
        error: error.message,
        outdated: Predicate.isTagged(error, "OutdatedPanel")
          ? error.version
          : current.outdated,
      }));
    };

    this.fiber = Effect.runFork(
      (previous ? Fiber.interrupt(previous) : Effect.void).pipe(
        Effect.andThen(
          program.pipe(
            Effect.tapError(report),
            Effect.retry({ schedule: backoff, while: isTransient }),
          ),
        ),
        Effect.ignore,
      ),
    );
  }
}

function isTransient(error: SessionError) {
  return Predicate.isTagged(error, "HomeAssistantError") && error.transient;
}
