import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";
import {
  isValidHex,
  normalizeHex,
  type ActiveColor,
  type CollectionKey,
  type CustomColor,
  type ThemeMode,
} from "@sainaps/shared";
import { DEFAULT_ACTIVE_COLOR, STATE_PATH } from "../config.js";

const VALID_COLLECTIONS = new Set<CollectionKey>([
  "keyboardPicks",
  "wikipedia",
  "werner",
  "leCorbusier",
  "japaneseTraditional",
  "sanzoWadaI",
  "risograph",
  "ral",
  "xkcd",
  "bestOf",
]);

export interface PersistedState {
  activeColor: ActiveColor;
  brightness: number;
  theme: ThemeMode;
  collection: CollectionKey;
  favorites: string[];
  customColors: CustomColor[];
  recent: ActiveColor[];
}

const MAX_RECENT = 12;

export function writeJsonAtomic(filePath: string, data: unknown): void {
  const dir = dirname(filePath);
  mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  renameSync(tmpPath, filePath);
}

function defaultState(): PersistedState {
  return {
    activeColor: { ...DEFAULT_ACTIVE_COLOR },
    brightness: 100,
    theme: "light",
    collection: "keyboardPicks",
    favorites: [],
    customColors: [],
    recent: [{ ...DEFAULT_ACTIVE_COLOR }],
  };
}

function sanitizeActiveColor(raw: unknown): ActiveColor {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_ACTIVE_COLOR };
  const obj = raw as Record<string, unknown>;
  const hex = typeof obj.hex === "string" && isValidHex(obj.hex) ? normalizeHex(obj.hex) : null;
  const name = typeof obj.name === "string" && obj.name.trim() ? obj.name.trim() : null;
  const collection =
    typeof obj.collection === "string" &&
    (obj.collection === "custom" || VALID_COLLECTIONS.has(obj.collection as CollectionKey))
      ? (obj.collection as ActiveColor["collection"])
      : "keyboardPicks";

  if (!hex || !name) return { ...DEFAULT_ACTIVE_COLOR };
  const subtitle =
    typeof obj.subtitle === "string" && obj.subtitle.trim() ? obj.subtitle.trim() : undefined;
  const appliedAt = typeof obj.appliedAt === "string" ? obj.appliedAt : undefined;
  return { hex, name, collection, subtitle, appliedAt };
}

export class StateService {
  private state: PersistedState;

  constructor(private readonly filePath: string = STATE_PATH) {
    this.state = this.load();
  }

  private load(): PersistedState {
    const fallback = defaultState();
    if (!existsSync(this.filePath)) {
      return fallback;
    }
    try {
      const raw = JSON.parse(readFileSync(this.filePath, "utf8")) as Record<string, unknown>;
      const brightnessRaw = typeof raw.brightness === "number" ? raw.brightness : 100;
      const brightness = Math.max(0, Math.min(100, Math.round(brightnessRaw)));
      const theme: ThemeMode = raw.theme === "dark" ? "dark" : "light";
      const collection: CollectionKey =
        typeof raw.collection === "string" && VALID_COLLECTIONS.has(raw.collection as CollectionKey)
          ? (raw.collection as CollectionKey)
          : "keyboardPicks";
      const favorites = Array.isArray(raw.favorites)
        ? Array.from(
            new Set(
              raw.favorites
                .filter((v): v is string => typeof v === "string" && isValidHex(v))
                .map((v) => normalizeHex(v)),
            ),
          )
        : [];
      const customColors = Array.isArray(raw.customColors)
        ? raw.customColors
            .map((entry): CustomColor | null => {
              if (!entry || typeof entry !== "object") return null;
              const obj = entry as Record<string, unknown>;
              if (
                typeof obj.id !== "string" ||
                typeof obj.name !== "string" ||
                typeof obj.hex !== "string" ||
                !isValidHex(obj.hex)
              ) {
                return null;
              }
              return {
                id: obj.id,
                name: obj.name.trim(),
                hex: normalizeHex(obj.hex),
                createdAt:
                  typeof obj.createdAt === "string" ? obj.createdAt : new Date().toISOString(),
              };
            })
            .filter((v): v is CustomColor => v !== null)
        : [];

      const activeColor = sanitizeActiveColor(raw.activeColor);
      const recent = Array.isArray(raw.recent)
        ? raw.recent.map((item) => sanitizeActiveColor(item)).slice(0, MAX_RECENT)
        : [activeColor];

      return {
        activeColor,
        brightness,
        theme,
        collection,
        favorites,
        customColors,
        recent: recent.length > 0 ? recent : [activeColor],
      };
    } catch {
      return fallback;
    }
  }

  private save(): void {
    writeJsonAtomic(this.filePath, this.state);
  }

  getState(): PersistedState {
    return this.state;
  }

  setActiveColor(color: ActiveColor): ActiveColor {
    const next: ActiveColor = {
      ...color,
      hex: normalizeHex(color.hex),
      appliedAt: new Date().toISOString(),
    };
    this.state.activeColor = next;
    const deduped = this.state.recent.filter((item) => item.hex !== next.hex);
    this.state.recent = [next, ...deduped].slice(0, MAX_RECENT);
    this.save();
    return next;
  }

  setBrightness(brightness: number): number {
    const clamped = Math.max(0, Math.min(100, Math.round(brightness)));
    this.state.brightness = clamped;
    this.save();
    return clamped;
  }

  setPreferences(patch: { theme?: ThemeMode; collection?: CollectionKey }): {
    theme: ThemeMode;
    collection: CollectionKey;
  } {
    if (patch.theme === "light" || patch.theme === "dark") {
      this.state.theme = patch.theme;
    }
    if (patch.collection && VALID_COLLECTIONS.has(patch.collection)) {
      this.state.collection = patch.collection;
    }
    this.save();
    return { theme: this.state.theme, collection: this.state.collection };
  }

  setFavorite(hex: string, favorite?: boolean): string[] {
    const norm = normalizeHex(hex);
    const has = this.state.favorites.includes(norm);
    const shouldAdd = typeof favorite === "boolean" ? favorite : !has;
    if (shouldAdd && !has) {
      this.state.favorites = [norm, ...this.state.favorites];
    } else if (!shouldAdd && has) {
      this.state.favorites = this.state.favorites.filter((item) => item !== norm);
    }
    this.save();
    return this.state.favorites;
  }

  addCustomColor(name: string, hex: string): CustomColor {
    const norm = normalizeHex(hex);
    const trimmed = name.trim();
    const existing = this.state.customColors.find((c) => c.hex === norm);
    if (existing) {
      existing.name = trimmed;
      this.save();
      return existing;
    }
    const created: CustomColor = {
      id: `custom-${randomUUID().slice(0, 8)}`,
      name: trimmed,
      hex: norm,
      createdAt: new Date().toISOString(),
    };
    this.state.customColors = [created, ...this.state.customColors];
    this.save();
    return created;
  }

  removeCustomColor(id: string): CustomColor[] {
    this.state.customColors = this.state.customColors.filter((item) => item.id !== id);
    this.save();
    return this.state.customColors;
  }
}
