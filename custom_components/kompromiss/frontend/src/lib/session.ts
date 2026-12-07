// Talks to the kompromiss/* websocket commands and keeps the latest snapshot.
//
// The websocket work runs as Effect programs. Loading the entries and following
// an entry's snapshots run in one fiber at a time: starting a new one interrupts
// the last, which closes its subscription before the next one opens.

// Effect modules are imported one by one; the "effect" barrel defeats tree
// shaking and would add most of the library to the panel bundle.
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
import { get, writable, type Writable } from "svelte/store";
import {
  EntrySummary,
  SaveResult,
  SaveSensorsResult,
  Snapshot,
  TemperatureSensor,
  type Connection,
  type OutgoingMessage,
  type Settings,
} from "./types.js";

export type SessionStatus = "loading" | "ready" | "empty" | "error";

export interface SessionState {
  status: SessionStatus;
  entries: readonly EntrySummary[];
  selected: string | null;
  snapshot: Snapshot | null;
  error: string | null;
}

// Home Assistant rejected a websocket command. Transient rejections come from
// a restart: the socket dropped, or Kompromiss is not set up again yet.
export class HomeAssistantError extends Data.TaggedError("HomeAssistantError")<{
  readonly message: string;
  readonly transient: boolean;
}> {}

// A reply did not match the shape in types.ts.
export class InvalidReply extends Data.TaggedError("InvalidReply")<{
  readonly command: string;
  readonly message: string;
}> {}

export class NotConnected extends Data.TaggedError("NotConnected")<{
  readonly message: string;
}> {}

export type SessionError = HomeAssistantError | InvalidReply | NotConnected;

// Home Assistant rejects a command with { code, message }. The websocket
// library rejects with a whole result message when the socket drops.
const RejectionReason = Schema.Struct({
  code: Schema.Union([Schema.String, Schema.Number]),
  message: Schema.String,
});

const Rejection = Schema.Union([
  RejectionReason,
  Schema.Struct({ error: RejectionReason }),
]);

const decodeRejection = Schema.decodeUnknownOption(Rejection);

// 3 is the websocket library's "connection lost". The other two are what
// Home Assistant answers while it is still setting Kompromiss up.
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

// Snapshots for one entry. The subscription lives as long as the stream runs.
// Only the newest snapshot matters, so a slow consumer skips stale ones.
function snapshots(connection: Connection, entryId: string) {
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
              // The session subscribes again itself once the socket is back.
              { resubscribe: false },
            ),
          catch: rejected,
        }),
        // The socket may already be closed, leaving nothing to release.
        (unsubscribe) => Effect.ignore(Effect.tryPromise(unsubscribe)),
      ),
    { bufferSize: 1, strategy: "sliding" },
  ).pipe(Stream.mapEffect((reply) => decodeSnapshot(reply)));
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
) {
  return snapshots(connection, entryId).pipe(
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

function load(state: Writable<SessionState>, connection: Connection) {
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
      yield* follow(state, connection, selected);
    }
  });
}

// How many transient failures in a row pass before the panel says so. With the
// backoff below that is about half a minute, longer than a normal restart.
const QUIET_FAILURES = 5;

// 1, 2, 4, 8 … seconds between attempts, never more than 30.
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
  });

  private connection: Connection | null = null;
  private fiber: Fiber.Fiber<void> | null = null;

  // Home Assistant keeps the same connection object across a restart and
  // fires "ready" once the socket is open again. The old subscription died
  // with the socket, so load everything again.
  private readonly reconnected = () => {
    if (this.connection) {
      this.run(load(this.state, this.connection));
    }
  };

  connect(connection: Connection) {
    if (connection === this.connection) {
      return;
    }

    this.connection?.removeEventListener("ready", this.reconnected);
    this.connection = connection;
    connection.addEventListener("ready", this.reconnected);
    this.run(load(this.state, connection));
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
      this.run(follow(this.state, connection, entryId));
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

  // On success the subscription sends a snapshot with the new sensors.
  saveSensors(outdoor: string, indoor: string) {
    const connection = this.connection;
    const entryId = get(this.state).selected;

    return Effect.runPromise(
      Effect.gen(function* () {
        if (!connection || !entryId) {
          return yield* new NotConnected({ message: "Not connected" });
        }

        return yield* request(
          connection,
          {
            type: "kompromiss/save_sensors",
            entry_id: entryId,
            outdoor,
            indoor,
          },
          SaveSensorsResult,
        );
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

  // Replace the running program. The previous one is interrupted first, so its
  // subscription is released even when it was still being opened.
  //
  // Transient failures are retried. The panel keeps what it showed and only
  // reports the failure once it has lasted a while.
  private run(program: Effect.Effect<void, SessionError>) {
    const previous = this.fiber;
    const state = this.state;
    let failures = 0;

    const report = (error: SessionError) => {
      failures += 1;
      const quiet = isTransient(error) && failures < QUIET_FAILURES;

      return quiet
        ? Effect.void
        : update(state, (current) => ({
            ...current,
            status: "error",
            error: error.message,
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
