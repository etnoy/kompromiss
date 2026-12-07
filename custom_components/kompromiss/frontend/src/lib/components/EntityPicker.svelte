<script lang="ts">
  import * as Option from "effect/Option";
  import * as Schema from "effect/Schema";

  // Home Assistant's own entity picker, with search, icons and areas. It is a
  // Lit element, so its inputs are properties set on the element.

  let {
    hass,
    value,
    label,
    helper,
    includeDomains,
    includeDeviceClasses,
    onchange,
  }: {
    hass: unknown;
    value: string;
    label: string;
    helper: string;
    includeDomains: string[];
    includeDeviceClasses: string[];
    onchange: (value: string) => void;
  } = $props();

  // The picker reports a choice as value-changed with the entity ID in
  // detail.value; clearing it gives an empty or missing value.
  const ValueChanged = Schema.Struct({
    value: Schema.optional(Schema.String),
  });

  const decode = Schema.decodeUnknownOption(ValueChanged);

  function changed(event: Event) {
    const detail = decode(event instanceof CustomEvent ? event.detail : null);

    onchange(
      Option.match(detail, {
        onNone: () => "",
        onSome: ({ value: entity = "" }) => entity,
      }),
    );
  }

  function picker(element: HTMLElement) {
    element.addEventListener("value-changed", changed);

    $effect(() => {
      Object.assign(element, {
        hass,
        value,
        label,
        helper,
        includeDomains,
        includeDeviceClasses,
      });
    });

    return () => element.removeEventListener("value-changed", changed);
  }
</script>

<ha-entity-picker {@attach picker}></ha-entity-picker>
