// Custom element that Home Assistant mounts for the Kompromiss sidebar panel.

import { mount, unmount } from "svelte";
import { writable } from "svelte/store";
import App from "./App.svelte";
import styles from "./app.css";
import { PanelSession } from "./lib/session.js";
import type { HomeAssistant } from "./lib/types.js";

// Browsers ignore @property inside shadow roots, and Tailwind's shadow, ring
// and transform utilities depend on those registrations. Register them once
// for the document; they only define custom property defaults.
function registerStyleProperties() {
  const id = "kompromiss-style-properties";

  if (document.getElementById(id)) {
    return;
  }

  const properties = styles.match(/@property\s+[\w-]+\s*\{[^}]*\}/g);

  if (!properties) {
    return;
  }

  const style = document.createElement("style");
  style.id = id;
  style.textContent = properties.join("\n");
  document.head.append(style);
}

// Home Assistant serves the bundle under a hash of its contents.
function bundleVersion() {
  return /\/kompromiss_static\/([\da-f]+)\//.exec(import.meta.url)?.[1] ?? null;
}

export class KompromissPanel extends HTMLElement {
  declare shadowRoot: ShadowRoot;

  private readonly hassStore = writable<HomeAssistant | null>(null);
  private readonly narrowStore = writable(false);
  private session: PanelSession | null = null;
  private component: ReturnType<typeof mount> | undefined;
  private current: HomeAssistant | null = null;

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  set hass(value: HomeAssistant) {
    this.current = value;
    this.hassStore.set(value);

    if (this.session && value?.connection) {
      void this.session.connect(value.connection);
    }
  }

  set narrow(value: boolean) {
    this.narrowStore.set(value);
  }

  connectedCallback() {
    if (this.component) {
      return;
    }

    registerStyleProperties();

    const style = document.createElement("style");
    style.textContent = styles;
    this.shadowRoot.append(style);

    this.session = new PanelSession(bundleVersion());
    this.component = mount(App, {
      target: this.shadowRoot,
      props: {
        hass: this.hassStore,
        narrow: this.narrowStore,
        session: this.session,
      },
    });

    if (this.current?.connection) {
      void this.session.connect(this.current.connection);
    }
  }

  disconnectedCallback() {
    void this.session?.dispose();
    this.session = null;

    if (this.component) {
      void unmount(this.component);
      this.component = undefined;
    }

    this.shadowRoot.replaceChildren();
  }
}

if (!customElements.get("kompromiss-panel")) {
  customElements.define("kompromiss-panel", KompromissPanel);
}
