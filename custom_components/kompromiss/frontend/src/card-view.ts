// The card's contents. kompromiss-card.js imports this module the first time
// a dashboard shows the card, so pages without it never load Svelte or Effect.

import { mount, unmount } from "svelte";
import { writable } from "svelte/store";
import styles from "./card.css";
import OverviewCard from "./lib/components/OverviewCard.svelte";
import type { CardHass } from "./lib/card.js";

export interface CardOptions {
  title: string;
  hours: number;
  // Hours before now to show; 0 for none.
  historyHours: number;
}

export class CardView {
  private readonly hass = writable<CardHass | null>(null);
  private component: ReturnType<typeof mount> | undefined;

  constructor(private readonly root: ShadowRoot) {}

  update(hass: CardHass | null) {
    this.hass.set(hass);
  }

  // Mounts the card again with new options; Home Assistant sends them when
  // the YAML changes.
  render(options: CardOptions) {
    this.destroy();

    const style = document.createElement("style");
    style.textContent = styles;
    this.root.replaceChildren(style);

    this.component = mount(OverviewCard, {
      target: this.root,
      props: { hass: this.hass, ...options },
    });
  }

  destroy() {
    if (this.component) {
      void unmount(this.component);
      this.component = undefined;
    }

    this.root.replaceChildren();
  }
}
