import { Hono } from "hono";
import {
  isValidHex,
  normalizeHex,
  type AppStatus,
  type ApplyColorRequest,
  type ApplyColorResponse,
  type BrightnessResponse,
  type CollectionKey,
  type ColorSourceKey,
  type ThemeMode,
} from "@sainaps/shared";
import type { CatalogService } from "../services/catalog.service.js";
import type { ChromaService } from "../services/chroma.service.js";
import type { StateService } from "../services/state.service.js";

export interface ApiDependencies {
  chroma: ChromaService;
  state: StateService;
  catalog: CatalogService;
  port: number;
}

function buildStatus(deps: ApiDependencies): AppStatus {
  const s = deps.state.getState();
  return {
    chroma: deps.chroma.getStatus(),
    activeColor: s.activeColor,
    brightness: s.brightness,
    theme: s.theme,
    collection: s.collection,
    favorites: s.favorites,
    customColors: s.customColors,
    recent: s.recent,
    port: deps.port,
    serverTime: new Date().toISOString(),
  };
}

export function createApiRouter(deps: ApiDependencies): Hono {
  const api = new Hono();

  api.use("*", async (c, next) => {
    await next();
    c.header("Cache-Control", "no-store");
  });

  api.get("/status", (c) => {
    return c.json(buildStatus(deps));
  });

  api.get("/collections", (c) => {
    return c.json({ collections: deps.catalog.getCollectionSummaries() });
  });

  api.get("/collections/:key", async (c) => {
    const key = c.req.param("key");
    if (!deps.catalog.isValidCollection(key)) {
      return c.json({ error: `Unknown collection "${key}"` }, 404);
    }
    try {
      const data = await deps.catalog.getCollection(key);
      return c.json(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load collection";
      return c.json({ error: message }, 502);
    }
  });

  api.get("/color-info", async (c) => {
    const hex = c.req.query("hex") ?? "";
    const name = c.req.query("name") ?? "";
    const collectionParam = c.req.query("collection") ?? "keyboardPicks";

    if (!isValidHex(hex)) {
      return c.json({ error: "Valid hex query parameter is required" }, 400);
    }

    const collection: ColorSourceKey =
      collectionParam === "custom" || deps.catalog.isValidCollection(collectionParam)
        ? collectionParam
        : "keyboardPicks";

    const info = await deps.catalog.getColorInfo({ hex, name, collection });
    return c.json(info);
  });

  api.post("/color", async (c) => {
    let body: Partial<ApplyColorRequest>;
    try {
      body = (await c.req.json()) as Partial<ApplyColorRequest>;
    } catch {
      return c.json({ error: "Invalid JSON body" }, 400);
    }

    if (!body.hex || !isValidHex(body.hex)) {
      return c.json({ error: "Valid hex color is required" }, 400);
    }

    const normHex = normalizeHex(body.hex);
    const name = typeof body.name === "string" && body.name.trim() ? body.name.trim() : normHex;
    const collection: ColorSourceKey =
      body.collection === "custom" ||
      (typeof body.collection === "string" && deps.catalog.isValidCollection(body.collection))
        ? body.collection
        : deps.state.getState().collection;

    const preview = Boolean(body.preview);
    const subtitle =
      typeof body.subtitle === "string" && body.subtitle.trim() ? body.subtitle.trim() : undefined;

    const result = await deps.chroma.setKeyboardColor(normHex, deps.state.getState().brightness);
    const activeColor = preview
      ? { hex: normHex, name, collection, subtitle, appliedAt: new Date().toISOString() }
      : deps.state.setActiveColor({ hex: normHex, name, collection, subtitle });

    const payload: ApplyColorResponse = {
      ok: result.ok,
      activeColor,
      latencyMs: result.latencyMs,
      chroma: result.status,
    };
    return c.json(payload);
  });

  api.post("/brightness", async (c) => {
    let body: { brightness?: unknown };
    try {
      body = (await c.req.json()) as { brightness?: unknown };
    } catch {
      return c.json({ error: "Invalid JSON body" }, 400);
    }

    if (typeof body.brightness !== "number" || Number.isNaN(body.brightness)) {
      return c.json({ error: "Numeric brightness (0-100) is required" }, 400);
    }

    const brightness = deps.state.setBrightness(body.brightness);
    const active = deps.state.getState().activeColor;
    const result = await deps.chroma.setKeyboardColor(active.hex, brightness);

    const payload: BrightnessResponse = {
      ok: result.ok,
      brightness,
      latencyMs: result.latencyMs,
      chroma: result.status,
    };
    return c.json(payload);
  });

  api.post("/preferences", async (c) => {
    let body: { theme?: unknown; collection?: unknown };
    try {
      body = (await c.req.json()) as { theme?: unknown; collection?: unknown };
    } catch {
      return c.json({ error: "Invalid JSON body" }, 400);
    }

    const theme: ThemeMode | undefined =
      body.theme === "light" || body.theme === "dark" ? body.theme : undefined;
    const collection: CollectionKey | undefined =
      typeof body.collection === "string" && deps.catalog.isValidCollection(body.collection)
        ? body.collection
        : undefined;

    const updated = deps.state.setPreferences({ theme, collection });
    return c.json({ ok: true, ...updated });
  });

  api.post("/favorites", async (c) => {
    let body: { hex?: unknown; favorite?: unknown };
    try {
      body = (await c.req.json()) as { hex?: unknown; favorite?: unknown };
    } catch {
      return c.json({ error: "Invalid JSON body" }, 400);
    }

    if (typeof body.hex !== "string" || !isValidHex(body.hex)) {
      return c.json({ error: "Valid hex color is required" }, 400);
    }

    const favorite = typeof body.favorite === "boolean" ? body.favorite : undefined;
    const favorites = deps.state.setFavorite(body.hex, favorite);
    return c.json({ ok: true, favorites });
  });

  api.post("/custom-colors", async (c) => {
    let body: { name?: unknown; hex?: unknown };
    try {
      body = (await c.req.json()) as { name?: unknown; hex?: unknown };
    } catch {
      return c.json({ error: "Invalid JSON body" }, 400);
    }

    if (typeof body.name !== "string" || !body.name.trim()) {
      return c.json({ error: "Color name is required" }, 400);
    }
    if (typeof body.hex !== "string" || !isValidHex(body.hex)) {
      return c.json({ error: "Valid hex color is required" }, 400);
    }

    const created = deps.state.addCustomColor(body.name, body.hex);
    return c.json({ ok: true, color: created, customColors: deps.state.getState().customColors });
  });

  api.delete("/custom-colors/:id", (c) => {
    const id = c.req.param("id");
    const customColors = deps.state.removeCustomColor(id);
    return c.json({ ok: true, customColors });
  });

  api.post("/release", async (c) => {
    const status = await deps.chroma.release();
    return c.json({ ok: true, chroma: status });
  });

  api.post("/reconnect", async (c) => {
    await deps.chroma.release();
    const status = await deps.chroma.connect();
    if (status.connected) {
      const s = deps.state.getState();
      await deps.chroma.setKeyboardColor(s.activeColor.hex, s.brightness);
    }
    return c.json({ ok: status.connected, chroma: deps.chroma.getStatus() });
  });

  return api;
}
