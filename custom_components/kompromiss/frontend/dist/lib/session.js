// Generated from custom_components/kompromiss/frontend/src/lib/session.ts by pnpm run build. Do not edit.
// Talks to the kompromiss/* websocket commands and keeps the latest snapshot.
import { get, writable } from "svelte/store";
// Home Assistant rejects websocket calls with plain { code, message } objects.
function hasMessage(cause) {
  return (
    typeof cause === "object" &&
    cause !== null &&
    "message" in cause &&
    typeof cause.message === "string"
  );
}
function describeError(cause) {
  return hasMessage(cause) ? cause.message : String(cause);
}
export class PanelSession {
  state = writable({
    status: "loading",
    entries: [],
    selected: null,
    snapshot: null,
    error: null,
  });
  connection = null;
  unsubscribe = null;
  generation = 0;
  async connect(connection) {
    if (connection === this.connection) {
      return;
    }
    this.connection = connection;
    await this.load();
  }
  async load() {
    const connection = this.connection;
    if (!connection) {
      return;
    }
    try {
      const entries = await connection.sendMessagePromise({
        type: "kompromiss/entries",
      });
      let selected = null;
      this.state.update((current) => {
        selected = entries.some((entry) => entry.entry_id === current.selected)
          ? current.selected
          : (entries[0]?.entry_id ?? null);
        return {
          ...current,
          entries,
          selected,
          status: selected ? current.status : "empty",
          error: null,
        };
      });
      if (selected) {
        await this.subscribe(selected);
      }
    } catch (cause) {
      this.fail(cause);
    }
  }
  async select(entryId) {
    this.state.update((current) => ({
      ...current,
      selected: entryId,
      snapshot: null,
      status: "loading",
    }));
    await this.subscribe(entryId);
  }
  async save(changes) {
    const connection = this.connection;
    let entryId = null;
    this.state.update((current) => {
      entryId = current.selected;
      return current;
    });
    if (!connection || !entryId) {
      throw new Error("Not connected");
    }
    const result = await connection.sendMessagePromise({
      type: "kompromiss/save_settings",
      entry_id: entryId,
      settings: changes,
    });
    if (result.saved) {
      this.state.update((current) =>
        current.snapshot
          ? {
              ...current,
              snapshot: { ...current.snapshot, settings: result.settings },
            }
          : current,
      );
    }
    return result;
  }
  async temperatureSensors() {
    if (!this.connection) {
      throw new Error("Not connected");
    }
    return this.connection.sendMessagePromise({
      type: "kompromiss/temperature_sensors",
    });
  }
  async saveSensors(outdoor, indoor) {
    const connection = this.connection;
    const entryId = get(this.state).selected;
    if (!connection || !entryId) {
      throw new Error("Not connected");
    }
    return connection.sendMessagePromise({
      type: "kompromiss/save_sensors",
      entry_id: entryId,
      outdoor,
      indoor,
    });
  }
  async dispose() {
    this.generation++;
    this.connection = null;
    await this.release();
  }
  async subscribe(entryId) {
    const connection = this.connection;
    const generation = ++this.generation;
    await this.release();
    if (!connection) {
      return;
    }
    try {
      const unsubscribe = await connection.subscribeMessage(
        (snapshot) => {
          if (generation !== this.generation) {
            return;
          }
          this.state.update((current) => ({
            ...current,
            snapshot,
            status: "ready",
            error: null,
          }));
        },
        { type: "kompromiss/subscribe", entry_id: entryId },
      );
      if (generation === this.generation) {
        this.unsubscribe = unsubscribe;
      } else {
        await unsubscribe();
      }
    } catch (cause) {
      this.fail(cause);
    }
  }
  async release() {
    const unsubscribe = this.unsubscribe;
    this.unsubscribe = null;
    if (unsubscribe) {
      // The socket may already be closed, in which case there is nothing to release.
      await unsubscribe().catch(() => {});
    }
  }
  fail(cause) {
    this.state.update((current) => ({
      ...current,
      status: "error",
      error: describeError(cause),
    }));
  }
}
