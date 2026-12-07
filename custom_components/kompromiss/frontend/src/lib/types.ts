// Shapes exchanged with the kompromiss/* websocket commands in websocket_api.py.

export type SettingKind = "number" | "integer" | "boolean" | "text";

export type SettingGroup =
  "comfort" | "price" | "heat_pump" | "building" | "optimizer";

export type SettingValue = number | boolean | string;

export interface SettingDefinition {
  key: string;
  group: SettingGroup;
  kind: SettingKind;
  default: SettingValue;
  minimum: number | null;
  maximum: number | null;
  step: number | null;
  unit: string | null;
}

export interface PlanStep {
  start: string;
  end: string;
  indoor: number | null;
  power: number | null;
  simulated_outdoor: number | null;
  offset: number | null;
  // Forecast outdoor temperature. Absent unless a weather forecast is set up.
  outdoor?: number | null;
}

export interface PricePoint {
  start: string;
  end: string | null;
  price: number;
}

export type ReadinessStatus = "done" | "waiting" | "failed";

// One thing the first plan needs, in the order the integration checks them.
export interface ReadinessStep {
  step: "outdoor_sensor" | "indoor_sensor" | "prices" | "plan";
  status: ReadinessStatus;
  entity_id: string | null;
  name: string | null;
  state: string | null;
  error: string | null;
}

export interface Snapshot {
  entry_id: string;
  title: string;
  solved_at: number | null;
  computation_ms: number | null;
  // Null until the sensors are chosen in the panel.
  sensors: { outdoor: string | null; indoor: string | null };
  now: {
    indoor: number | null;
    outdoor: number | null;
    simulated_outdoor: number | null;
    offset: number | null;
    power: number | null;
  };
  plan: PlanStep[];
  readiness: ReadinessStep[];
  prices: PricePoint[];
  price: { enabled: boolean; currency: string | null };
  settings: Record<string, SettingValue>;
  definitions: SettingDefinition[];
}

// A sensor that reports a temperature, offered when choosing sensors.
export interface TemperatureSensor {
  entity_id: string;
  name: string;
  state: string;
  unit: string | null;
  area: string | null;
}

export type SaveSensorsResult =
  | { saved: true }
  | { saved: false; field: "outdoor" | "indoor"; error: string };

export interface EntrySummary {
  entry_id: string;
  title: string;
}

export type SaveResult =
  | { saved: true; settings: Record<string, SettingValue> }
  | { saved: false; field: string | null; error: string };

export interface OutgoingMessage {
  type: string;
  entry_id?: string;
  settings?: Record<string, SettingValue>;
  outdoor?: string;
  indoor?: string;
}

export interface Connection {
  sendMessagePromise<T>(message: OutgoingMessage): Promise<T>;
  subscribeMessage<T>(
    callback: (message: T) => void,
    message: OutgoingMessage,
  ): Promise<() => Promise<void>>;
}

export interface HomeAssistant {
  connection: Connection;
  language?: string;
  locale?: { language?: string; time_format?: string };
  themes?: { darkMode?: boolean };
}

export type View = "forecast" | "settings";
