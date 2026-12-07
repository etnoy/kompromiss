// Generated from custom_components/kompromiss/frontend/src/lib/ha-components.ts by pnpm run build. Do not edit.
// Home Assistant defines its form elements, such as the entity picker, only
// when one of its own pages needs them. A custom panel cannot import them, so
// ask Home Assistant for the entities card editor, which uses the picker, and
// wait for the element to be defined.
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
// Resolves to false when the picker cannot be loaded, for example outside
// Home Assistant or after it changes how its editors load. Callers then keep
// their own field.
export function loadEntityPicker() {
  loading ??= load();
  return loading;
}
