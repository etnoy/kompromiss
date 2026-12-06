// Generated from custom_components/kompromiss/frontend/src/lib/i18n/translations.ts by pnpm run build. Do not edit.
// Panel text lives in en.json and sv.json next to this file. English is the
// source of truth: every key in sv.json must exist in en.json, and a missing
// Swedish key falls back to English. Placeholders look like {name}.
import en from "./en.json" with { type: "json" };
import sv from "./sv.json" with { type: "json" };
export const languages = { en, sv };
function messagesFor(language) {
  return language?.split("-", 1)[0] === "sv" ? sv : en;
}
export function translator(language) {
  const localized = messagesFor(language);
  return (key, values) =>
    (localized[key] ?? en[key]).replaceAll(/\{(\w+)\}/g, (match, name) =>
      values && name in values ? String(values[name]) : match,
    );
}
export function isMessageKey(key) {
  return key in en;
}
