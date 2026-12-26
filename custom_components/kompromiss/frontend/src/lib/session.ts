import * as Data from "effect/Data";
import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import { flow } from "effect/Function";
import * as Option from "effect/Option";
import * as Predicate from "effect/Predicate";
import * as Queue from "effect/Queue";
import * as Schema from "effect/Schema";
import * as Stream from "effect/Stream";
import { get, writable } from "svelte/store";
import type { Writable } from "svelte/store";
import { backoff, rejected, subscription } from "./connection.js";
import type { HomeAssistantError } from "./connection.js";
import {
  EntrySummary,
  History,
  OnOffEntity,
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

export class InvalidReply extends Data.TaggedError("InvalidReply")<{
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

function decodeReply<A>(schema: Schema.Codec<A, unknown>, command: string) {
  return flow(
    Schema.decodeUnknownEffect(schema),
    Effect.mapError(
      (error) =>
        new InvalidReply({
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
      subscription(connection, message, (reply) => {
        Queue.offerUnsafe(queue, reply);
      }),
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
    return Effect.runPromise(
      this.askSelected(
        { type: "kompromiss/save_settings", settings: changes },
        SaveResult,
      ).pipe(
        Effect.tap((result) =>
          result.saved
            ? update(this.state, (current) =>
                current.snapshot
                  ? {
                      ...current,
                      snapshot: {
                        ...current.snapshot,
                        settings: result.settings,
                      },
                    }
                  : current,
              )
            : Effect.void,
        ),
      ),
    );
  }

  temperatureSensors() {
    return this.list("kompromiss/temperature_sensors", TemperatureSensor);
  }

  powerSensors() {
    return this.list("kompromiss/power_sensors", TemperatureSensor);
  }

  addonHeaters() {
    return this.list("kompromiss/addon_heaters", OnOffEntity);
  }

  compressorSensors() {
    return this.list("kompromiss/compressor_sensors", TemperatureSensor);
  }

  history(entryId: string, hours: number) {
    return Effect.runPromise(
      this.ask(
        { type: "kompromiss/history", entry_id: entryId, hours },
        History,
      ),
    );
  }

  spend(entryId: string) {
    return Effect.runPromise(
      this.ask({ type: "kompromiss/spend", entry_id: entryId }, Spend),
    );
  }

  recorded(entityIds: ReadonlyArray<string>, start: Date) {
    return Effect.runPromise(
      this.ask(
        {
          type: "history/history_during_period",
          start_time: start.toISOString(),
          entity_ids: entityIds,
          minimal_response: true,
          no_attributes: true,
          significant_changes_only: false,
        },
        RecordedStates,
      ),
    );
  }

  saveSensors(
    outdoor: ReadonlyArray<string>,
    indoor: ReadonlyArray<string>,
    names?: Readonly<Record<string, string>>,
  ) {
    return Effect.runPromise(
      this.askSelected(
        {
          type: "kompromiss/save_sensors",
          outdoor,
          indoor,
          ...(names && { names }),
        },
        SaveSensorsResult,
      ),
    );
  }

  clearLearned() {
    return Effect.runPromise(
      this.askSelected({ type: "kompromiss/clear_learned" }, Schema.Null),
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

  private ask<A>(
    message: OutgoingMessage,
    schema: Schema.Codec<A, unknown>,
  ): Effect.Effect<A, SessionError> {
    return this.connection
      ? request(this.connection, message, schema)
      : Effect.fail(new NotConnected({ message: "Not connected" }));
  }

  private askSelected<A>(
    message: OutgoingMessage,
    schema: Schema.Codec<A, unknown>,
  ) {
    const selected = get(this.state).selected;

    return selected
      ? this.ask({ ...message, entry_id: selected }, schema)
      : Effect.fail(new NotConnected({ message: "Not connected" }));
  }

  private list<A>(type: string, item: Schema.Codec<A, unknown>) {
    return Effect.runPromise(this.ask({ type }, Schema.Array(item)));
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
