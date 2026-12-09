// Generated from custom_components/kompromiss/frontend/src/lib/i18n/translations.ts by pnpm run build. Do not edit.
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
