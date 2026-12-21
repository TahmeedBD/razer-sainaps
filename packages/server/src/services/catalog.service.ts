import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  getColorCharacter,
  getHueFamily,
  normalizeHex,
  type CollectionKey,
  type CollectionResponse,
  type CollectionSummary,
  type ColorFact,
  type ColorInfo,
  type ColorItem,
  type ColorSourceKey,
} from "@sainaps/shared";
import {
  CACHE_DIR,
  COLOR_PIZZA_BASE_URL,
  WIKI_CACHE_PATH,
  WIKIPEDIA_SUMMARY_URL,
} from "../config.js";
import { KEYBOARD_MOOD_MAP, KEYBOARD_MOODS, KEYBOARD_PICKS } from "../data/keyboard-picks.js";
import { writeJsonAtomic } from "./state.service.js";

interface CollectionDefinition {
  key: CollectionKey;
  title: string;
  shortTitle: string;
  description: string;
  sourceUrl: string;
}

interface RawColorPizzaEntry {
  name: string;
  hex: string;
  meta?: Record<string, unknown>;
}

interface CachedListFile {
  key: CollectionKey;
  cachedAt: string;
  entries: RawColorPizzaEntry[];
}

interface WikiSummaryEntry {
  title: string;
  extract: string;
  description?: string;
  url: string;
  fetchedAt: string;
}

const COLLECTION_DEFS: readonly CollectionDefinition[] = [
  {
    key: "keyboardPicks",
    title: "RGB Keyboard Picks",
    shortTitle: "RGB Picks",
    description:
      "100 hand-picked RGB keyboard colors grouped by mood for coding, music, gaming, writing, design, and late-night flow.",
    sourceUrl: "",
  },
  {
    key: "wikipedia",
    title: "Wikipedia",
    shortTitle: "Wikipedia",
    description: "Named pigments, dyes, and historical shades documented on Wikipedia.",
    sourceUrl: "https://en.wikipedia.org/wiki/Lists_of_colors",
  },
  {
    key: "werner",
    title: "Werner's Nomenclature",
    shortTitle: "Werner",
    description: "Werner's 1814 natural-history color guide carried by Charles Darwin.",
    sourceUrl: "https://www.c82.net/werner/",
  },
  {
    key: "leCorbusier",
    title: "Le Corbusier",
    shortTitle: "Le Corbusier",
    description: "Architectural Polychromie tones curated by Le Corbusier (1931 & 1959).",
    sourceUrl: "https://www.lescouleurs.ch/en/",
  },
  {
    key: "japaneseTraditional",
    title: "Japanese Traditional",
    shortTitle: "Japanese",
    description: "Nippon no Dentō-iro — classical pigment, textile, and nature colors.",
    sourceUrl: "https://en.wikipedia.org/wiki/Traditional_colors_of_Japan",
  },
  {
    key: "sanzoWadaI",
    title: "Sanzo Wada",
    shortTitle: "Sanzo Wada",
    description: "Colors from A Dictionary of Color Combinations (1933).",
    sourceUrl: "https://github.com/dblodorn/sanzo-wada",
  },
  {
    key: "risograph",
    title: "Risograph Inks",
    shortTitle: "Risograph",
    description: "Spot-ink shades made for Riso stencil duplicators.",
    sourceUrl: "https://github.com/meodai/color-name-lists",
  },
  {
    key: "ral",
    title: "RAL Classic",
    shortTitle: "RAL",
    description: "European industrial color standard with multilingual names.",
    sourceUrl: "https://www.ralcolor.com/",
  },
  {
    key: "xkcd",
    title: "xkcd Survey",
    shortTitle: "xkcd",
    description: "Everyday color names crowdsourced by Randall Munroe in 2010.",
    sourceUrl: "https://xkcd.com/color/rgb/",
  },
  {
    key: "bestOf",
    title: "Curated Best Of",
    shortTitle: "Best Of",
    description: "5,000 standout names from the meodai color-name-lists library.",
    sourceUrl: "https://github.com/meodai/color-name-lists",
  },
];

const COLLECTION_MAP = new Map<CollectionKey, CollectionDefinition>(
  COLLECTION_DEFS.map((def) => [def.key, def]),
);

const COLOR_KEYWORD_RE =
  /\b(color|colour|pigment|dye|hue|shade|tint|mineral|blue|red|green|yellow|orange|purple|violet|pink|brown|grey|gray|black|white|cyan|magenta|ochre|umber|sienna|crimson|indigo|teal|cobalt|emerald|amber|ivory|coral|beige|gold|silver|bronze|turquoise|lavender|maroon|olive|salmon|plum|peach)\b/i;

function stringField(meta: Record<string, unknown> | undefined, key: string): string | undefined {
  const value = meta?.[key];
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  return undefined;
}

function cleanWernerDescription(text: string): string {
  return text.replace(/[[\]]/g, "").replace(/\s+/g, " ").trim();
}

function extractWikiSlug(url: string): { slug: string; fragment?: string } | null {
  try {
    const parsed = new URL(url);
    const marker = "/wiki/";
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return null;
    const slug = decodeURIComponent(parsed.pathname.slice(idx + marker.length));
    const fragment = parsed.hash
      ? decodeURIComponent(parsed.hash.slice(1)).replace(/_/g, " ")
      : undefined;
    return slug ? { slug, fragment } : null;
  } catch {
    return null;
  }
}

function trimExtract(text: string, maxChars = 420): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxChars) return normalized;
  const sliced = normalized.slice(0, maxChars);
  const lastPeriod = sliced.lastIndexOf(". ");
  if (lastPeriod > maxChars * 0.55) {
    return sliced.slice(0, lastPeriod + 1);
  }
  return `${sliced.trimEnd()}…`;
}

function normalizeEntry(key: CollectionKey, entry: RawColorPizzaEntry, index: number): ColorItem {
  const hex = normalizeHex(entry.hex);
  const meta = entry.meta;
  let name = entry.name.trim();
  let subtitle: string | undefined;
  let group: string | undefined;
  let sourceUrl: string | undefined;

  switch (key) {
    case "wikipedia": {
      const link = stringField(meta, "link");
      if (link) {
        sourceUrl = link;
        const parsed = extractWikiSlug(link);
        if (parsed?.fragment && parsed.fragment.toLowerCase() !== name.toLowerCase()) {
          subtitle = parsed.fragment;
        }
      }
      break;
    }
    case "werner": {
      group = stringField(meta, "group");
      const mineral = stringField(meta, "mineral");
      const vegetable = stringField(meta, "vegetable");
      const animal = stringField(meta, "animal");
      subtitle = mineral ?? vegetable ?? animal ?? group;
      break;
    }
    case "leCorbusier": {
      group = stringField(meta, "collection");
      const num = stringField(meta, "color-number");
      const shade = stringField(meta, "shade");
      if (num && shade) subtitle = `No. ${num} · ${shade}`;
      else if (num) subtitle = `No. ${num}`;
      else if (shade) subtitle = shade;
      break;
    }
    case "japaneseTraditional": {
      const kanji = entry.name.trim();
      const romanized = stringField(meta, "romanized");
      const english = stringField(meta, "english translation");
      if (romanized) {
        name = romanized;
        subtitle = english ? `${kanji} · ${english}` : kanji;
      } else {
        subtitle = english;
      }
      break;
    }
    case "sanzoWadaI": {
      const idx = stringField(meta, "index");
      if (idx) subtitle = `No. ${idx}`;
      break;
    }
    case "risograph": {
      const pantone = stringField(meta, "pantone");
      const ztype = stringField(meta, "ztype");
      subtitle = pantone ?? ztype;
      break;
    }
    case "ral": {
      const ral = stringField(meta, "ral");
      const german = stringField(meta, "german");
      group = ral ? `RAL ${ral.slice(0, 1)}000` : undefined;
      if (ral && german) subtitle = `${ral} · ${german}`;
      else subtitle = ral ?? german;
      break;
    }
    default:
      break;
  }

  return {
    id: `${key}:${index}:${hex}`,
    hex,
    name,
    subtitle,
    collection: key,
    family: getHueFamily(hex),
    group,
    sourceUrl,
  };
}

export class CatalogService {
  private readonly rawCache = new Map<CollectionKey, CachedListFile>();
  private readonly normalizedCache = new Map<CollectionKey, CollectionResponse>();
  private wikiCache: Record<string, WikiSummaryEntry> = {};

  constructor() {
    mkdirSync(CACHE_DIR, { recursive: true });
    this.wikiCache = this.loadWikiCache();
  }

  private getListCachePath(key: CollectionKey): string {
    return join(CACHE_DIR, `list_${key}.json`);
  }

  private loadWikiCache(): Record<string, WikiSummaryEntry> {
    if (!existsSync(WIKI_CACHE_PATH)) return {};
    try {
      return JSON.parse(readFileSync(WIKI_CACHE_PATH, "utf8")) as Record<string, WikiSummaryEntry>;
    } catch {
      return {};
    }
  }

  private saveWikiCache(): void {
    writeJsonAtomic(WIKI_CACHE_PATH, this.wikiCache);
  }

  isValidCollection(key: string): key is CollectionKey {
    return COLLECTION_MAP.has(key as CollectionKey);
  }

  getCollectionSummaries(): CollectionSummary[] {
    return COLLECTION_DEFS.map((def) => {
      if (def.key === "keyboardPicks") {
        return {
          key: def.key,
          title: def.title,
          shortTitle: def.shortTitle,
          description: def.description,
          count: KEYBOARD_PICKS.length,
          cached: true,
          sourceUrl: def.sourceUrl,
        };
      }
      const cached = this.loadListFromDiskOrMemory(def.key);
      return {
        key: def.key,
        title: def.title,
        shortTitle: def.shortTitle,
        description: def.description,
        count: cached ? cached.entries.length : null,
        cached: cached !== null,
        sourceUrl: def.sourceUrl,
      };
    });
  }

  private loadListFromDiskOrMemory(key: CollectionKey): CachedListFile | null {
    const inMem = this.rawCache.get(key);
    if (inMem) return inMem;

    const path = this.getListCachePath(key);
    if (!existsSync(path)) return null;
    try {
      const parsed = JSON.parse(readFileSync(path, "utf8")) as CachedListFile;
      if (Array.isArray(parsed.entries)) {
        this.rawCache.set(key, parsed);
        return parsed;
      }
    } catch {
      // Ignore corrupt cache file and refetch
    }
    return null;
  }

  private async ensureRawList(key: CollectionKey): Promise<CachedListFile> {
    const existing = this.loadListFromDiskOrMemory(key);
    if (existing) return existing;

    const url = `${COLOR_PIZZA_BASE_URL}/?list=${encodeURIComponent(key)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15_000);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { "User-Agent": "Sainaps/1.0 (Razer Chroma Color Studio)" },
      });
      if (!res.ok) {
        throw new Error(`Failed to fetch "${key}" catalog: HTTP ${res.status}`);
      }
      const data = (await res.json()) as { colors?: RawColorPizzaEntry[] };
      const rawColors = Array.isArray(data.colors) ? data.colors : [];
      const entries = rawColors.filter(
        (item): item is RawColorPizzaEntry =>
          Boolean(item) && typeof item.name === "string" && typeof item.hex === "string",
      );
      const cached: CachedListFile = {
        key,
        cachedAt: new Date().toISOString(),
        entries,
      };
      this.rawCache.set(key, cached);
      this.normalizedCache.delete(key);
      writeJsonAtomic(this.getListCachePath(key), cached);
      return cached;
    } finally {
      clearTimeout(timer);
    }
  }

  async getCollection(key: CollectionKey): Promise<CollectionResponse> {
    const cachedResp = this.normalizedCache.get(key);
    if (cachedResp) return cachedResp;

    const def = COLLECTION_MAP.get(key);
    if (!def) {
      throw new Error(`Unknown collection: ${key}`);
    }

    if (key === "keyboardPicks") {
      const colors: ColorItem[] = KEYBOARD_PICKS.map((entry, idx) => {
        const hex = normalizeHex(entry.hex);
        return {
          id: `keyboardPicks:${idx}:${hex}`,
          hex,
          name: entry.name,
          subtitle: entry.useCase,
          collection: "keyboardPicks",
          family: getHueFamily(hex),
          group: entry.moodId,
        };
      });
      const response: CollectionResponse = {
        key,
        title: def.title,
        shortTitle: def.shortTitle,
        description: def.description,
        sourceUrl: def.sourceUrl,
        total: colors.length,
        cachedAt: null,
        groups: [...KEYBOARD_MOODS],
        colors,
      };
      this.normalizedCache.set(key, response);
      return response;
    }

    const raw = await this.ensureRawList(key);
    const colors = raw.entries.map((entry, idx) => normalizeEntry(key, entry, idx));
    const response: CollectionResponse = {
      key,
      title: def.title,
      shortTitle: def.shortTitle,
      description: def.description,
      sourceUrl: def.sourceUrl,
      total: colors.length,
      cachedAt: raw.cachedAt,
      colors,
    };
    this.normalizedCache.set(key, response);
    return response;
  }

  private async fetchWikiSummary(
    slug: string,
    requireColorKeyword: boolean,
  ): Promise<WikiSummaryEntry | null> {
    const cacheKey = slug.toLowerCase();
    const cached = this.wikiCache[cacheKey];
    if (cached) {
      if (
        requireColorKeyword &&
        !COLOR_KEYWORD_RE.test(`${cached.description ?? ""} ${cached.extract}`)
      ) {
        return null;
      }
      return cached;
    }

    const url = `${WIKIPEDIA_SUMMARY_URL}/${encodeURIComponent(slug)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          "User-Agent": "Sainaps/1.0 (https://localhost; color-studio)",
          Accept: "application/json",
        },
      });
      if (!res.ok) return null;
      const data = (await res.json()) as {
        type?: string;
        title?: string;
        description?: string;
        extract?: string;
        content_urls?: { desktop?: { page?: string } };
      };
      if (data.type === "disambiguation" || !data.extract) {
        return null;
      }
      const entry: WikiSummaryEntry = {
        title: data.title ?? slug.replace(/_/g, " "),
        description: data.description,
        extract: trimExtract(data.extract),
        url:
          data.content_urls?.desktop?.page ??
          `https://en.wikipedia.org/wiki/${encodeURIComponent(slug)}`,
        fetchedAt: new Date().toISOString(),
      };
      this.wikiCache[cacheKey] = entry;
      this.saveWikiCache();

      if (
        requireColorKeyword &&
        !COLOR_KEYWORD_RE.test(`${entry.description ?? ""} ${entry.extract}`)
      ) {
        return null;
      }
      return entry;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  private findRawEntry(key: CollectionKey, hex: string, name: string): RawColorPizzaEntry | null {
    const list = this.loadListFromDiskOrMemory(key);
    if (!list) return null;
    const normHex = normalizeHex(hex);
    const lowerName = name.trim().toLowerCase();

    return (
      list.entries.find((e) => {
        if (normalizeHex(e.hex) !== normHex) return false;
        const romanized = stringField(e.meta, "romanized")?.toLowerCase();
        return e.name.trim().toLowerCase() === lowerName || romanized === lowerName;
      }) ??
      list.entries.find((e) => normalizeHex(e.hex) === normHex) ??
      null
    );
  }

  async getColorInfo(params: {
    hex: string;
    name: string;
    collection: ColorSourceKey;
  }): Promise<ColorInfo> {
    const normHex = normalizeHex(params.hex);
    const name = params.name.trim() || normHex;
    const collection = params.collection;
    const character = getColorCharacter(normHex);

    if (collection === "custom") {
      const wiki = await this.fetchWikiSummary(name.replace(/\s+/g, "_"), true);
      return {
        hex: normHex,
        name,
        collection,
        story: wiki?.extract ?? character.summary,
        facts: [{ label: "Source", value: "Saved custom color" }],
        sourceTitle: wiki ? `Wikipedia · ${wiki.title}` : "Color Profile",
        sourceUrl: wiki?.url,
        character,
      };
    }

    if (collection === "keyboardPicks") {
      const lowerName = name.trim().toLowerCase();
      const entry =
        KEYBOARD_PICKS.find(
          (item) =>
            normalizeHex(item.hex) === normHex && item.name.trim().toLowerCase() === lowerName,
        ) ?? KEYBOARD_PICKS.find((item) => normalizeHex(item.hex) === normHex);
      if (entry) {
        const mood = KEYBOARD_MOOD_MAP.get(entry.moodId);
        const facts: ColorFact[] = [];
        if (mood) facts.push({ label: "Mood", value: mood.title });
        facts.push({ label: "Best For", value: entry.bestFor });
        facts.push({ label: "Use Case", value: entry.useCase });
        return {
          hex: normHex,
          name: entry.name,
          collection,
          subtitle: mood ? `${mood.title} · ${entry.useCase}` : entry.useCase,
          story: entry.story,
          facts,
          sourceTitle: "Sainaps RGB Keyboard Picks",
          sourceUrl: undefined,
          character,
        };
      }
      return {
        hex: normHex,
        name,
        collection,
        story: character.summary,
        facts: [],
        sourceTitle: "Sainaps RGB Keyboard Picks",
        sourceUrl: undefined,
        character,
      };
    }

    const def = COLLECTION_MAP.get(collection);
    await this.ensureRawList(collection).catch(() => null);
    const raw = this.findRawEntry(collection, normHex, name);
    const meta = raw?.meta;
    const facts: ColorFact[] = [];
    let story = character.summary;
    let sourceTitle = def?.title ?? collection;
    let sourceUrl = def?.sourceUrl;
    let subtitle: string | undefined;

    switch (collection) {
      case "wikipedia": {
        const link = stringField(meta, "link");
        if (link) {
          sourceUrl = link;
          const parsed = extractWikiSlug(link);
          if (parsed) {
            if (parsed.slug.startsWith("List_of_")) {
              const listName = parsed.slug.replace(/_/g, " ");
              subtitle = parsed.fragment ?? listName;
              story = `${name} is cataloged in Wikipedia's "${listName}" reference${parsed.fragment ? ` under the ${parsed.fragment} section` : ""}. ${character.summary}`;
              sourceTitle = `Wikipedia · ${listName}`;
            } else {
              const summary = await this.fetchWikiSummary(parsed.slug, false);
              if (summary) {
                story = summary.extract;
                sourceTitle = `Wikipedia · ${summary.title}`;
                sourceUrl = summary.url;
                subtitle = summary.description ?? parsed.fragment;
              } else if (parsed.fragment) {
                subtitle = parsed.fragment;
              }
            }
          }
        }
        break;
      }

      case "werner": {
        const group = stringField(meta, "group");
        const animal = stringField(meta, "animal");
        const vegetable = stringField(meta, "vegetable");
        const mineral = stringField(meta, "mineral");
        const description = stringField(meta, "description");
        const id = stringField(meta, "id");
        if (id) facts.push({ label: "Swatch", value: `#${id}` });
        if (group) facts.push({ label: "Family", value: group });
        if (animal) facts.push({ label: "Animal", value: animal });
        if (vegetable) facts.push({ label: "Vegetable", value: vegetable });
        if (mineral) facts.push({ label: "Mineral", value: mineral });
        subtitle = mineral ?? vegetable ?? animal ?? group;
        story = description
          ? `${cleanWernerDescription(description).replace(/\.+$/, "")}. Recorded in Werner's Nomenclature of Colours (1814).`
          : character.summary;
        sourceTitle = "Werner's Nomenclature (1814)";
        break;
      }

      case "leCorbusier": {
        const num = stringField(meta, "color-number");
        const coll = stringField(meta, "collection");
        const shade = stringField(meta, "shade");
        const description = stringField(meta, "description");
        if (num) facts.push({ label: "Number", value: num });
        if (coll) facts.push({ label: "Collection", value: coll });
        if (shade) facts.push({ label: "Shade", value: shade });
        subtitle = [num ? `No. ${num}` : undefined, shade].filter(Boolean).join(" · ") || undefined;
        story = description ?? character.summary;
        sourceTitle = "Les Couleurs® Le Corbusier";
        break;
      }

      case "japaneseTraditional": {
        const kanji = raw?.name.trim();
        const romanized = stringField(meta, "romanized");
        const english = stringField(meta, "english translation");
        if (kanji) facts.push({ label: "Kanji", value: kanji });
        if (romanized) facts.push({ label: "Romaji", value: romanized });
        if (english) facts.push({ label: "Meaning", value: english });
        subtitle = [kanji, english].filter(Boolean).join(" · ") || undefined;
        story =
          kanji && english
            ? `${romanized ?? name} (${kanji}), traditionally translated as "${english}", comes from Japan's classical palette of natural dyes, flora, and mineral pigments.`
            : character.summary;
        sourceTitle = "Traditional Colors of Japan";
        break;
      }

      case "sanzoWadaI": {
        const idx = stringField(meta, "index");
        const cmyk = stringField(meta, "cmyk");
        const useCount = stringField(meta, "use_count");
        const combos = Array.isArray(meta?.combinations) ? meta.combinations.length : undefined;
        if (idx) facts.push({ label: "Plate Index", value: `No. ${idx}` });
        if (cmyk) facts.push({ label: "CMYK", value: cmyk });
        if (combos !== undefined) facts.push({ label: "Combinations", value: String(combos) });
        else if (useCount) facts.push({ label: "Uses", value: useCount });
        subtitle = idx ? `No. ${idx}` : undefined;
        story = `${name} is featured in Sanzo Wada's A Dictionary of Color Combinations (1933), curated for harmonious print, textile, and interior palettes.`;
        sourceTitle = "Sanzo Wada · Vol. I";
        break;
      }

      case "risograph": {
        const pantone = stringField(meta, "pantone");
        const ztype = stringField(meta, "ztype");
        if (pantone) facts.push({ label: "Pantone Ref", value: pantone });
        if (ztype) facts.push({ label: "Ink Type", value: ztype });
        subtitle = pantone ?? ztype;
        story = `${name} is a Risograph stencil-duplicator spot ink formulated for soy-based layered printmaking. ${character.summary}`;
        sourceTitle = "Risograph Ink Library";
        break;
      }

      case "ral": {
        const ral = stringField(meta, "ral");
        const german = stringField(meta, "german");
        const french = stringField(meta, "french");
        const spanish = stringField(meta, "spanish");
        const italian = stringField(meta, "italian");
        const nederlands = stringField(meta, "nederlands");
        if (ral) facts.push({ label: "Code", value: ral });
        if (german) facts.push({ label: "German", value: german });
        if (french) facts.push({ label: "French", value: french });
        if (spanish) facts.push({ label: "Spanish", value: spanish });
        if (italian) facts.push({ label: "Italian", value: italian });
        if (nederlands) facts.push({ label: "Dutch", value: nederlands });
        subtitle = [ral, german].filter(Boolean).join(" · ") || undefined;
        story = `${name}${ral ? ` (${ral})` : ""} belongs to the RAL Classic industrial standard established in Germany for architecture, coatings, and hardware finishes.`;
        sourceTitle = "RAL Classic Standard";
        break;
      }

      case "xkcd":
      case "bestOf": {
        const wiki = await this.fetchWikiSummary(name.replace(/\s+/g, "_"), true);
        if (wiki) {
          story = wiki.extract;
          sourceTitle = `Wikipedia · ${wiki.title}`;
          sourceUrl = wiki.url;
          subtitle = wiki.description;
        } else {
          story =
            collection === "xkcd"
              ? `"${name}" comes from Randall Munroe's 2010 xkcd Color Survey, which collected everyday naming data from over 200,000 participants. ${character.summary}`
              : `"${name}" is part of the curated meodai color-name-lists index. ${character.summary}`;
        }
        break;
      }
    }

    return {
      hex: normHex,
      name,
      collection,
      subtitle,
      story,
      facts,
      sourceTitle,
      sourceUrl,
      character,
    };
  }
}
