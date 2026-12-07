import * as Option from "effect/Option";
import * as Schema from "effect/Schema";

// Home Assistant defines its form elements, such as the entity picker, only
// when one of its own pages needs them. A custom panel cannot import them, so
// ask Home Assistant for the entities card editor, which uses the picker, and
// wait for the element to be defined.

interface CardClass {
  getConfigElement?: () => Promise<HTMLElement>;
}

interface CardHelpers {
  createCardElement: (config: {
    type: string;
    entities: string[];
  }) => HTMLElement & { constructor: CardClass };
}

declare global {
  // Home Assistant's documented entry point for custom cards.
  var loadCardHelpers: (() => Promise<CardHelpers>) | undefined;
}

const PICKER = "ha-entity-picker";

let loading: Promise<boolean> | undefined;

function definedWithin(milliseconds: number) {
  return Promise.race([
    customElements.whenDefined(PICKER).then(() => true),
    new Promise<boolean>((resolve) => {
      setTimeout(() => resolve(false), milliseconds);
    }),
  ]);
}

async function load(): Promise<boolean> {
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
export function loadEntityPicker(): Promise<boolean> {
  loading ??= load();

  return loading;
}

// Home Assistant fires its events as plain Events with detail set
// afterwards, not as CustomEvents, so read detail from any event. The entity
// picker reports a choice as value-changed with the entity ID in
// detail.value; clearing it gives an empty or missing value.
const ValueChanged = Schema.Struct({
  value: Schema.optional(Schema.String),
});

const decodeValueChanged = Schema.decodeUnknownOption(ValueChanged);

export function pickedEntity(event: Event): string {
  return Option.match(
    decodeValueChanged("detail" in event ? event.detail : null),
    {
      onNone: () => "",
      onSome: ({ value = "" }) => value,
    },
  );
}
