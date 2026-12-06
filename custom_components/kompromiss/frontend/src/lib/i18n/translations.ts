// Panel text lives in en.json and sv.json next to this file. English is the
// source of truth: every key in sv.json must exist in en.json, and a missing
// Swedish key falls back to English. Placeholders look like {name}.

import en from "./en.json" with { type: "json" };
import sv from "./sv.json" with { type: "json" };

export type MessageKey = keyof typeof en;

export type Messages = Record<MessageKey, string>;

export const languages = { en, sv } satisfies Record<string, Partial<Messages>>;

function messagesFor(language: string | undefined): Partial<Messages> {
  return language?.split("-", 1)[0] === "sv" ? sv : en;
}

export type Translate = (
  key: MessageKey,
  values?: Record<string, string | number>,
) => string;

export function translator(language: string | undefined): Translate {
  const localized = messagesFor(language);

  return (key, values) =>
    (localized[key] ?? en[key]).replaceAll(
      /\{(\w+)\}/g,
      (match, name: string) =>
        values && name in values ? String(values[name]) : match,
    );
}

export function isMessageKey(key: string): key is MessageKey {
  return key in en;
}
