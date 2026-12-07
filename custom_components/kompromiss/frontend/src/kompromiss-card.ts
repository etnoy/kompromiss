// Dashboard card that sums up what Kompromiss is doing. The integration loads
// this module on every Home Assistant page, so the card is in the card picker
// without adding a resource by hand. It stays small: the card's contents are
// in card-view.js, imported the first time a dashboard shows the card.

import type { CardOptions, CardView } from "./card-view.js";
import type { CardHass } from "./lib/card.js";
import { translator } from "./lib/i18n/translations.js";

const TAG = "kompromiss-card";

// The plan usually covers a day; twelve hours fits a card.
const DEFAULT_HOURS = 12;
const MAX_HOURS = 48;

// A few hours back show whether the plan held, without crowding the plan.
const DEFAULT_HISTORY_HOURS = 3;
const MAX_HISTORY_HOURS = 12;

interface CardConfig {
  type: string;
  title?: string;
  hours?: number;
  history_hours?: number;
}

interface CustomCardEntry {
  type: string;
  name: string;
  description: string;
  preview: boolean;
  documentationURL: string;
}

declare global {
  // Home Assistant's card picker lists the cards in this array.
  var customCards: CustomCardEntry[] | undefined;
}

export class KompromissCard extends HTMLElement {
  declare shadowRoot: ShadowRoot;

  private view: CardView | undefined;
  private loading: Promise<void> | undefined;
  private current: CardHass | null = null;
  private options: CardOptions = {
    title: "Kompromiss",
    hours: DEFAULT_HOURS,
    historyHours: DEFAULT_HISTORY_HOURS,
  };

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  static getStubConfig() {
    return {};
  }

  setConfig(config: CardConfig) {
    const hours = config.hours ?? DEFAULT_HOURS;

    if (!Number.isSafeInteger(hours) || hours < 1 || hours > MAX_HOURS) {
      throw new Error(`hours must be a whole number from 1 to ${MAX_HOURS}`);
    }

    const historyHours = config.history_hours ?? DEFAULT_HISTORY_HOURS;

    if (
      !Number.isSafeInteger(historyHours) ||
      historyHours < 0 ||
      historyHours > MAX_HISTORY_HOURS
    ) {
      throw new Error(
        `history_hours must be a whole number from 0 to ${MAX_HISTORY_HOURS}`,
      );
    }

    this.options = {
      title: config.title ?? "Kompromiss",
      hours,
      historyHours,
    };

    if (this.isConnected) {
      this.view?.render(this.options);
    }
  }

  set hass(value: CardHass) {
    this.current = value;
    this.view?.update(value);
  }

  getCardSize() {
    return 6;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  connectedCallback() {
    if (this.view) {
      this.view.render(this.options);

      return;
    }

    this.loading ??= this.load();
  }

  disconnectedCallback() {
    this.view?.destroy();
  }

  private async load() {
    const { CardView } = await import("./card-view.js");

    this.view = new CardView(this.shadowRoot);
    this.view.update(this.current);

    if (this.isConnected) {
      this.view.render(this.options);
    }
  }
}

if (!customElements.get(TAG)) {
  customElements.define(TAG, KompromissCard);

  const t = translator(document.documentElement.lang);
  const cards = globalThis.customCards ?? [];

  cards.push({
    type: TAG,
    name: "Kompromiss",
    description: t("card_description"),
    preview: true,
    documentationURL: "https://github.com/etnoy/kompromiss#dashboard",
  });

  // Home Assistant's card picker reads this global; there is no other way in.
  Object.assign(globalThis, { customCards: cards });
}
