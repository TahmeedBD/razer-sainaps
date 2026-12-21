import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { ActiveColor } from "@sainaps/shared";

const HERE = dirname(fileURLToPath(import.meta.url));

/**
 * Resolves to the monorepo root from both:
 * - packages/server/dist/index.js (bundled)
 * - packages/server/src/config.ts (unbundled)
 */
export const ROOT_DIR = resolve(HERE, "..", "..", "..");
export const DATA_DIR = join(ROOT_DIR, "data");
export const CACHE_DIR = join(DATA_DIR, "cache");
export const STATE_PATH = join(DATA_DIR, "state.json");
export const WIKI_CACHE_PATH = join(CACHE_DIR, "wiki_summaries.json");
export const WEB_DIST_DIR = join(ROOT_DIR, "packages", "web", "dist");

export const DEFAULT_PORT = 47821;
export const PORT_SCAN_LIMIT = 20;

/**
 * IMPORTANT: Razer Chroma SDK HTTP.SYS binds strictly to "localhost", not "127.0.0.1".
 */
export const CHROMA_BASE_URL = "http://localhost:54235/razer/chromasdk";
export const COLOR_PIZZA_BASE_URL = "https://api.color.pizza/v1";
export const WIKIPEDIA_SUMMARY_URL = "https://en.wikipedia.org/api/rest_v1/page/summary";

export const DEFAULT_ACTIVE_COLOR: ActiveColor = {
  hex: "#00E5FF",
  name: "Phosphor Cyan",
  collection: "keyboardPicks",
  subtitle: "Primary terminal glow",
};

export const CHROMA_APP_MANIFEST = {
  title: "Sainaps",
  description: "Minimalist solid-color studio for Razer Chroma keyboards",
  author: {
    name: "Sainaps",
    contact: "https://localhost",
  },
  device_supported: ["keyboard"],
  category: "application",
};
