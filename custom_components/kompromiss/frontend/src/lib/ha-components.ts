import * as Option from "effect/Option";
import * as Schema from "effect/Schema";

interface CardClass {
  getConfigElement?: () => Promise<HTMLElement>;
}

interface CardHelpers {
  createCardElement: (config: {
    type: string;
    entities: Array<string>;
  }) => HTMLElement & { constructor: CardClass };
}

declare global {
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

export function loadEntityPicker(): Promise<boolean> {
  loading ??= load();

  return loading;
}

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
