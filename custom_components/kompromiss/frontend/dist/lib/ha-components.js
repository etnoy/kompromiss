// Generated from custom_components/kompromiss/frontend/src/lib/ha-components.ts by pnpm run build. Do not edit.
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
const PICKER = "ha-entity-picker";
let loading;
function definedWithin(milliseconds) {
  return Promise.race([
    customElements.whenDefined(PICKER).then(() => true),
    new Promise((resolve) => {
      setTimeout(() => resolve(false), milliseconds);
    }),
  ]);
}
async function load() {
  if (customElements.get(PICKER)) {
    return true;
  }
  try {
    const helpers = await globalThis.loadCardHelpers?.();
    if (!helpers) {
      return false;
    }
    const card = helpers.createCardElement({ type: "entities", entities: [] });
    await card.constructor.getConfigElement?.();
  } catch {
    return false;
  }
  return definedWithin(10_000);
}
export function loadEntityPicker() {
  loading ??= load();
  return loading;
}
const ValueChanged = Schema.Struct({
  value: Schema.optional(Schema.String),
});
const decodeValueChanged = Schema.decodeUnknownOption(ValueChanged);
export function pickedEntity(event) {
  return Option.match(
    decodeValueChanged("detail" in event ? event.detail : null),
    {
      onNone: () => "",
      onSome: ({ value = "" }) => value,
    },
  );
}
