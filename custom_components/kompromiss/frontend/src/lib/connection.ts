import * as Data from "effect/Data";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as Schedule from "effect/Schedule";
import * as Schema from "effect/Schema";
import type { Connection, OutgoingMessage } from "./types.js";

export class HomeAssistantError extends Data.TaggedError("HomeAssistantError")<{
  readonly message: string;
  readonly transient: boolean;
}> {}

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

export function rejected(cause: unknown) {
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

export function subscription(
  connection: Connection,
  message: OutgoingMessage,
  onReply: (reply: Schema.Json) => void,
) {
  return Effect.acquireRelease(
    Effect.tryPromise({
      try: () =>
        connection.subscribeMessage(onReply, message, { resubscribe: false }),
      catch: rejected,
    }),
    (unsubscribe) => Effect.ignore(Effect.tryPromise(unsubscribe)),
  );
}

export const backoff = Schedule.min([
  Schedule.exponential("1 second"),
  Schedule.spaced("30 seconds"),
]);
