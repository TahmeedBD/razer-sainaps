export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface Hsl {
  h: number;
  s: number;
  l: number;
}

export type HueFamily =
  "red" | "orange" | "yellow" | "green" | "teal" | "blue" | "purple" | "pink" | "neutral";

export type ThemeMode = "light" | "dark";

export type CollectionKey =
  | "keyboardPicks"
  | "wikipedia"
  | "werner"
  | "leCorbusier"
  | "japaneseTraditional"
  | "sanzoWadaI"
  | "risograph"
  | "ral"
  | "xkcd"
  | "bestOf";

export type ColorSourceKey = CollectionKey | "custom";

export interface CollectionSummary {
  key: CollectionKey;
  title: string;
  shortTitle: string;
  description: string;
  count: number | null;
  cached: boolean;
  sourceUrl: string;
}

export interface ColorItem {
  id: string;
  hex: string;
  name: string;
  subtitle?: string;
  collection: ColorSourceKey;
  family: HueFamily;
  group?: string;
  sourceUrl?: string;
}

export interface CollectionGroup {
  id: string;
  title: string;
  description: string;
  accentHex: string;
}

export interface CollectionResponse {
  key: CollectionKey;
  title: string;
  shortTitle: string;
  description: string;
  sourceUrl: string;
  total: number;
  cachedAt: string | null;
  groups?: CollectionGroup[];
  colors: ColorItem[];
}

export interface ColorFact {
  label: string;
  value: string;
}

export interface ColorCharacter {
  family: string;
  temperature: "Warm" | "Cool" | "Neutral";
  tone: string;
  summary: string;
}

export interface ColorInfo {
  hex: string;
  name: string;
  collection: ColorSourceKey;
  subtitle?: string;
  story: string;
  facts: ColorFact[];
  sourceTitle: string;
  sourceUrl?: string;
  character: ColorCharacter;
}

export interface ActiveColor {
  hex: string;
  name: string;
  collection: ColorSourceKey;
  subtitle?: string;
  appliedAt?: string;
}

export interface CustomColor {
  id: string;
  hex: string;
  name: string;
  createdAt: string;
}

export interface ChromaStatus {
  connected: boolean;
  reachable: boolean;
  version: string | null;
  sessionId: number | null;
  lastLatencyMs: number | null;
  error: string | null;
}

export interface AppStatus {
  chroma: ChromaStatus;
  activeColor: ActiveColor;
  brightness: number;
  theme: ThemeMode;
  collection: CollectionKey;
  favorites: string[];
  customColors: CustomColor[];
  recent: ActiveColor[];
  port: number;
  serverTime: string;
}

export interface ApplyColorRequest {
  hex: string;
  name: string;
  collection: ColorSourceKey;
  subtitle?: string;
  preview?: boolean;
}

export interface ApplyColorResponse {
  ok: boolean;
  activeColor: ActiveColor;
  latencyMs: number | null;
  chroma: ChromaStatus;
}

export interface BrightnessResponse {
  ok: boolean;
  brightness: number;
  latencyMs: number | null;
  chroma: ChromaStatus;
}

export interface HarmonySwatch {
  label: string;
  hex: string;
}
