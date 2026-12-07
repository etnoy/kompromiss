<script lang="ts">
  import { pickedEntity } from "../ha-components.js";

  // Home Assistant's own entity picker, with search, icons and areas. It is a
  // Lit element, so its inputs are properties set on the element.

  let {
    id,
    hass,
    value,
    label,
    helper,
    domains,
    deviceClasses,
    entities = null,
    onchange,
  }: {
    id: string;
    hass: unknown;
    value: string;
    label: string;
    helper: string;
    domains: readonly string[];
    deviceClasses?: readonly string[] | undefined;
    // Only these entities, or null for every entity in the domains.
    entities?: readonly string[] | null;
    onchange: (value: string) => void;
  } = $props();

  function changed(event: Event) {
    onchange(pickedEntity(event));
  }

  function picker(element: HTMLElement) {
    element.addEventListener("value-changed", changed);

    $effect(() => {
      Object.assign(element, {
        hass,
        value,
        label,
        helper,
        includeDomains: [...domains],
        includeDeviceClasses: deviceClasses ? [...deviceClasses] : undefined,
        includeEntities: entities ? [...entities] : undefined,
      });
    });

    return () => element.removeEventListener("value-changed", changed);
  }
</script>

<ha-entity-picker {id} {@attach picker}></ha-entity-picker>
