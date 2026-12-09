# 15. Delivering the panel and the card

- Status: Accepted
- Date: 2026-12-09

## Context

The panel is a Svelte app inside Home Assistant's shadow DOM, and the card loader is fetched on every page. Home Assistant cannot unregister static routes.

## Decision

Bundles are built with esbuild into committed dist assets and served under a content hash. The card loader is tiny and imports the card's contents only when a dashboard shows it. Kumo's tooltip is replaced by a passthrough because it portals outside the shadow root, and @property registrations are made on the document. The panel has no sidebar entry and is opened from the integration's page.

The details, by the code they apply to:

### `custom_components/kompromiss/frontend/src/App.svelte`

- `hassValue`: The custom element pushes Home Assistant updates through stores; read them as reactive values.
- In `reload`: After an update Home Assistant serves a newer panel. Reload once on our own; if the page still runs old code after that, leave it to the button.
- In `reload`: Without storage there is no way to stop a reload loop.
- `reload` › `back`: The panel has no sidebar entry; people open it from the integration's page. Return there the way Home Assistant's own subpages do: step back through history, or navigate when the panel was opened directly.

### `custom_components/kompromiss/frontend/src/card-view.ts`

- Module: The card's contents. kompromiss-card.js imports this module the first time a dashboard shows the card, so pages without it never load Svelte or Effect.
- `historyHours`: Hours before now to show; 0 for none.
- In `update`: Mounts the card again with new options; Home Assistant sends them when the YAML changes.

### `custom_components/kompromiss/frontend/src/kompromiss-card.ts`

- Module: Dashboard card that sums up what Kompromiss is doing. The integration loads this module on every Home Assistant page, so the card is in the card picker without adding a resource by hand. It stays small: the card's contents are in card-view.js, imported the first time a dashboard shows the card.
- `DEFAULT_HOURS`: The plan usually covers a day; twelve hours fits a card.
- `DEFAULT_HISTORY_HOURS`: A few hours back show whether the plan held, without crowding the plan.
- `customCards`: Home Assistant's card picker lists the cards in this array.
- In `disconnectedCallback`: Home Assistant's card picker reads this global; there is no other way in.

### `custom_components/kompromiss/frontend/src/kompromiss-panel.ts`

- `registerStyleProperties`: Browsers ignore @property inside shadow roots, and Tailwind's shadow, ring and transform utilities depend on those registrations. Register them once for the document; they only define custom property defaults.
- `registerStyleProperties` › `bundleVersion`: Home Assistant serves the bundle under a hash of its contents.

### `custom_components/kompromiss/frontend/src/lib/components/EntityPicker.svelte`

- Module: Home Assistant's own entity picker, with search, icons and areas. It is a Lit element, so its inputs are properties set on the element.
- `entities`: Only these entities, or null for every entity in the domains.
- `filter`: Only entities whose state passes this check.

### `custom_components/kompromiss/frontend/src/lib/components/kumo/Tooltip.svelte`

- Module: Kumo's tooltip portals to document.body, outside the panel's shadow root, where none of the panel's styles apply. The build swaps it for this passthrough, which renders the trigger without a tooltip.

### `custom_components/kompromiss/frontend/src/lib/components/kumo/TooltipProvider.svelte`

- Module: Passthrough for Kumo's tooltip provider; see Tooltip.svelte.

### `custom_components/kompromiss/frontend/src/lib/ha-components.ts`

- `CardClass`: Home Assistant defines its form elements, such as the entity picker, only when one of its own pages needs them. A custom panel cannot import them, so ask Home Assistant for the entities card editor, which uses the picker, and wait for the element to be defined.
- `loadCardHelpers`: Home Assistant's documented entry point for custom cards.
- `load` › `loadEntityPicker`: Resolves to false when the picker cannot be loaded, for example outside Home Assistant or after it changes how its editors load. Callers then keep their own field.
- `loadEntityPicker` › `ValueChanged`: Home Assistant fires its events as plain Events with detail set afterwards, not as CustomEvents, so read detail from any event. The entity picker reports a choice as value-changed with the entity ID in detail.value; clearing it gives an empty or missing value.

### `custom_components/kompromiss/api/panel.py`

- In `_async_register_panel`: Sent with every snapshot so a page still running an older bundle, as after an update and restart, knows to reload.
- In `_async_register_panel`: HA's static-route API has no unregister operation. Keep each configuration-free, content-versioned asset route for panel reloads.
- `_async_register_panel` › `card_url`: Load the dashboard card on every page, so it is in the card picker without adding a resource by hand. The loader is small and imports the rest only when a dashboard shows the card.
- `_async_register_panel` › `module_url`: No sidebar entry. config_panel_domain puts an "Open Kompromiss" button on the integration's page under Devices & services instead. A content hash keeps the entry module and relative imports on one bundle, with a new URL whenever any shipped asset changes.
- `async_remove_panel` › `configured`: Unregistering during a reload makes HA navigate away and destroy drafts. Keep discovery/retry available until the last configured entry is removed.

### `scripts/build-frontend.ts`

- Module: Compile strict TypeScript and refresh or verify the assets shipped to HA/HACS.
- `kumoRoot`: pnpm links packages; resolve the real directory so Kumo's own dependencies resolve from its node_modules.
- `tailwindStylesheet`: Compiles the panel stylesheet with Tailwind. The result is injected into the panel's shadow root as text.
- In `setup`: kumo-svelte publishes components that import `../../../../dist/...`, which only resolves inside its own repository. Map them into the package.
- In `setup`: Kumo's tooltip portals to document.body, outside the panel's shadow root, so it could never be styled there. A passthrough replaces it and keeps bits-ui and floating-ui out of the bundle.
- In `setup`: Dependencies such as bits-ui ship runes in `.svelte.js` modules.
- `setup` › `bundles`: Entry points Home Assistant loads, and the modules each one leaves to load at runtime. The card loader is fetched on every page, so it imports the card's contents, with Svelte and Effect, only when a dashboard shows it.
- In `setup`: Svelte templates participate in the same strict checks as TypeScript modules.
- In `setup`: Ignored test output is generated separately. A clean checkout check compares only the committed runtime assets and never rewrites them.
- `setup` › `sources`: TypeScript modules compile to .js; JSON modules (the panel text) ship as-is so the compiled modules can import them.
- `setup` › `loader`: Stylesheets are injected into the element's shadow root as text.
- In `setup`: Tests import the exact committed modules installed by HA.
- `setup` › `banner`: JSON has no comments, so copied JSON modules carry no banner.

### `scripts/check_release.py`

- `frontend_source`: Every TypeScript module and panel catalog is compiled into frontend/dist. Svelte components are bundled into kompromiss-panel.js.

### `scripts/sync-kumo-styles.ts`

- Module: Copies kumo-svelte's Tailwind tokens and base styles into the panel so Kumo and the panel's own utilities compile in one Tailwind build. Run after upgrading kumo-svelte: node scripts/sync-kumo-styles.ts
- `tailwindImport`: The panel imports Tailwind once itself.
- `docsStart`: Everything from here on styles Kumo's documentation site, charts, code highlighting and date pickers. The panel uses none of them.
- `lightTokens`: The panel renders inside Home Assistant's shadow root, where :root never matches. Light tokens must also apply to the panel host.

## Consequences

Every source change needs a rebuild of dist, which CI checks. Routes stay registered until the last entry is removed.
