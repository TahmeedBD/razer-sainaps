import type {
  ApplyColorRequest,
  ApplyColorResponse,
  AppStatus,
  BrightnessResponse,
  ChromaStatus,
  CollectionKey,
  CollectionResponse,
  CollectionSummary,
  ColorInfo,
  ColorSourceKey,
  CustomColor,
  ThemeMode,
} from "@sainaps/shared";

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data.error) message = data.error;
    } catch {
      // keep default error text
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export const api = {
  getStatus(): Promise<AppStatus> {
    return requestJson<AppStatus>("/api/status");
  },

  getCollections(): Promise<{ collections: CollectionSummary[] }> {
    return requestJson<{ collections: CollectionSummary[] }>("/api/collections");
  },

  getCollection(key: CollectionKey): Promise<CollectionResponse> {
    return requestJson<CollectionResponse>(`/api/collections/${encodeURIComponent(key)}`);
  },

  getColorInfo(hex: string, name: string, collection: ColorSourceKey): Promise<ColorInfo> {
    const params = new URLSearchParams({ hex, name, collection });
    return requestJson<ColorInfo>(`/api/color-info?${params.toString()}`);
  },

  applyColor(payload: ApplyColorRequest): Promise<ApplyColorResponse> {
    return requestJson<ApplyColorResponse>("/api/color", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  setBrightness(brightness: number): Promise<BrightnessResponse> {
    return requestJson<BrightnessResponse>("/api/brightness", {
      method: "POST",
      body: JSON.stringify({ brightness }),
    });
  },

  savePreferences(patch: {
    theme?: ThemeMode;
    collection?: CollectionKey;
  }): Promise<{ ok: boolean; theme: ThemeMode; collection: CollectionKey }> {
    return requestJson("/api/preferences", {
      method: "POST",
      body: JSON.stringify(patch),
    });
  },

  setFavorite(hex: string, favorite?: boolean): Promise<{ ok: boolean; favorites: string[] }> {
    return requestJson("/api/favorites", {
      method: "POST",
      body: JSON.stringify({ hex, favorite }),
    });
  },

  addCustomColor(
    name: string,
    hex: string,
  ): Promise<{ ok: boolean; color: CustomColor; customColors: CustomColor[] }> {
    return requestJson("/api/custom-colors", {
      method: "POST",
      body: JSON.stringify({ name, hex }),
    });
  },

  deleteCustomColor(id: string): Promise<{ ok: boolean; customColors: CustomColor[] }> {
    return requestJson(`/api/custom-colors/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  releaseChroma(): Promise<{ ok: boolean; chroma: ChromaStatus }> {
    return requestJson("/api/release", { method: "POST" });
  },

  reconnectChroma(): Promise<{ ok: boolean; chroma: ChromaStatus }> {
    return requestJson("/api/reconnect", { method: "POST" });
  },
};
