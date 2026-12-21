import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getHueFamily,
  hexToRgb,
  rgbToHsl,
  type ActiveColor,
  type ChromaStatus,
  type CollectionGroup,
  type CollectionKey,
  type CollectionResponse,
  type CollectionSummary,
  type ColorInfo,
  type ColorItem,
  type CustomColor,
  type HueFamily,
  type ThemeMode,
} from "@sainaps/shared";
import { api } from "./api/client";
import { ColorInspector } from "./components/ColorInspector";
import { CustomColorModal } from "./components/CustomColorModal";
import { GalleryToolbar, type GalleryTab, type SortMode } from "./components/GalleryToolbar";
import { Header } from "./components/Header";
import { SwatchGrid } from "./components/SwatchGrid";
import { ToastStack, type ToastMessage } from "./components/ToastStack";

const DEFAULT_ACTIVE: ActiveColor = {
  hex: "#00E5FF",
  name: "Phosphor Cyan",
  collection: "keyboardPicks",
  subtitle: "Primary terminal glow",
};

const DEFAULT_CHROMA: ChromaStatus = {
  connected: false,
  reachable: false,
  version: null,
  sessionId: null,
  lastLatencyMs: null,
  error: null,
};

export function App() {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [chroma, setChroma] = useState<ChromaStatus>(DEFAULT_CHROMA);
  const [activeColor, setActiveColor] = useState<ActiveColor>(DEFAULT_ACTIVE);
  const [brightness, setBrightness] = useState(100);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [customColors, setCustomColors] = useState<CustomColor[]>([]);
  const [recent, setRecent] = useState<ActiveColor[]>([DEFAULT_ACTIVE]);

  const [collections, setCollections] = useState<CollectionSummary[]>([]);
  const [activeTab, setActiveTab] = useState<GalleryTab>("keyboardPicks");
  const [catalogCache, setCatalogCache] = useState<
    Partial<Record<CollectionKey, CollectionResponse>>
  >({});
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [family, setFamily] = useState<HueFamily | "all">("all");
  const [selectedGroup, setSelectedGroup] = useState<string>("all");
  const [sortMode, setSortMode] = useState<SortMode>("catalog");

  const [colorInfo, setColorInfo] = useState<ColorInfo | null>(null);
  const [infoLoading, setInfoLoading] = useState(false);

  const [hoverPreview, setHoverPreview] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const committedColorRef = useRef<ActiveColor>(DEFAULT_ACTIVE);
  const brightnessTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastIdRef = useRef(0);

  const pushToast = useCallback((text: string, tone: "default" | "error" = "default") => {
    const id = (toastIdRef.current += 1);
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2400);
  }, []);

  // Sync theme attribute on document root
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Initial load: status + collection summaries
  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      try {
        const [status, listRes] = await Promise.all([api.getStatus(), api.getCollections()]);
        if (cancelled) return;
        setTheme(status.theme);
        setChroma(status.chroma);
        setActiveColor(status.activeColor);
        committedColorRef.current = status.activeColor;
        setBrightness(status.brightness);
        setFavorites(status.favorites);
        setCustomColors(status.customColors);
        setRecent(status.recent);
        setActiveTab(status.collection);
        setCollections(listRes.collections);
      } catch (err) {
        if (!cancelled) {
          pushToast(err instanceof Error ? err.message : "Failed to connect to server", "error");
        }
      }
    }
    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [pushToast]);

  const loadCollection = useCallback(
    async (key: CollectionKey, force = false) => {
      if (!force && catalogCache[key]) {
        setCatalogError(null);
        return;
      }
      setCatalogLoading(true);
      setCatalogError(null);
      try {
        const data = await api.getCollection(key);
        setCatalogCache((prev) => ({ ...prev, [key]: data }));
        setCollections((prev) =>
          prev.map((col) => (col.key === key ? { ...col, count: data.total, cached: true } : col)),
        );
      } catch (err) {
        setCatalogError(err instanceof Error ? err.message : "Failed to load collection");
      } finally {
        setCatalogLoading(false);
      }
    },
    [catalogCache],
  );

  useEffect(() => {
    if (activeTab !== "saved") {
      void loadCollection(activeTab);
    }
  }, [activeTab, loadCollection]);

  // Load rich background info for the active color
  useEffect(() => {
    let cancelled = false;
    setInfoLoading(true);
    api
      .getColorInfo(activeColor.hex, activeColor.name, activeColor.collection)
      .then((info) => {
        if (!cancelled) setColorInfo(info);
      })
      .catch(() => {
        if (!cancelled) setColorInfo(null);
      })
      .finally(() => {
        if (!cancelled) setInfoLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeColor.hex, activeColor.name, activeColor.collection]);

  const favoritesSet = useMemo(() => new Set(favorites), [favorites]);

  const savedColors = useMemo<ColorItem[]>(() => {
    const items: ColorItem[] = customColors.map((c) => ({
      id: c.id,
      hex: c.hex,
      name: c.name,
      subtitle: "Custom",
      collection: "custom",
      family: getHueFamily(c.hex),
    }));

    const seenHex = new Set(items.map((i) => i.hex));
    const allCached = Object.values(catalogCache).flatMap((col) => col?.colors ?? []);

    for (const hex of favorites) {
      if (seenHex.has(hex)) continue;
      seenHex.add(hex);
      const match =
        allCached.find((c) => c.hex === hex) ??
        (() => {
          const rec = recent.find((r) => r.hex === hex);
          if (!rec) return null;
          return {
            id: `fav:${hex}`,
            hex: rec.hex,
            name: rec.name,
            subtitle: rec.subtitle,
            collection: rec.collection,
            family: getHueFamily(rec.hex),
          } satisfies ColorItem;
        })();
      items.push(
        match ?? {
          id: `fav:${hex}`,
          hex,
          name: hex,
          subtitle: "Favorite",
          collection: "custom",
          family: getHueFamily(hex),
        },
      );
    }

    return items;
  }, [customColors, favorites, catalogCache, recent]);

  const activeGroups = useMemo<CollectionGroup[] | undefined>(
    () => (activeTab === "saved" ? undefined : catalogCache[activeTab]?.groups),
    [activeTab, catalogCache],
  );

  const groupMap = useMemo(() => {
    const map = new Map<string, CollectionGroup>();
    if (!activeGroups) return map;
    for (const g of activeGroups) {
      map.set(g.id, g);
    }
    return map;
  }, [activeGroups]);

  const groupCounts = useMemo<Record<string, number>>(() => {
    if (!activeGroups || activeTab === "saved") return {};
    const counts: Record<string, number> = {};
    for (const item of catalogCache[activeTab]?.colors ?? []) {
      if (item.group) {
        counts[item.group] = (counts[item.group] ?? 0) + 1;
      }
    }
    return counts;
  }, [activeGroups, activeTab, catalogCache]);

  const filteredColors = useMemo<ColorItem[]>(() => {
    const base = activeTab === "saved" ? savedColors : (catalogCache[activeTab]?.colors ?? []);
    const q = search.trim().toLowerCase();

    const filtered = base.filter((item) => {
      if (family !== "all" && item.family !== family) return false;
      if (activeGroups && selectedGroup !== "all" && item.group !== selectedGroup) return false;
      if (!q) return true;
      const groupMeta = item.group ? groupMap.get(item.group) : undefined;
      return (
        item.name.toLowerCase().includes(q) ||
        item.hex.toLowerCase().includes(q) ||
        (item.subtitle?.toLowerCase().includes(q) ?? false) ||
        (item.group?.toLowerCase().includes(q) ?? false) ||
        (groupMeta?.title.toLowerCase().includes(q) ?? false) ||
        (groupMeta?.description.toLowerCase().includes(q) ?? false)
      );
    });

    if (sortMode === "catalog") return filtered;

    const sorted = [...filtered];
    if (sortMode === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortMode === "hue") {
      sorted.sort((a, b) => {
        const ha = rgbToHsl(hexToRgb(a.hex));
        const hb = rgbToHsl(hexToRgb(b.hex));
        if (ha.s < 10 && hb.s >= 10) return 1;
        if (hb.s < 10 && ha.s >= 10) return -1;
        return ha.h - hb.h || hb.l - ha.l;
      });
    } else if (sortMode === "lightness") {
      sorted.sort((a, b) => rgbToHsl(hexToRgb(b.hex)).l - rgbToHsl(hexToRgb(a.hex)).l);
    }
    return sorted;
  }, [
    activeTab,
    savedColors,
    catalogCache,
    search,
    family,
    activeGroups,
    selectedGroup,
    groupMap,
    sortMode,
  ]);

  const applyColor = useCallback(
    async (color: ActiveColor, preview = false) => {
      setActiveColor(color);
      if (!preview) {
        committedColorRef.current = color;
      }
      try {
        const res = await api.applyColor({
          hex: color.hex,
          name: color.name,
          collection: color.collection,
          subtitle: color.subtitle,
          preview,
        });
        setChroma(res.chroma);
        if (!preview) {
          setActiveColor(res.activeColor);
          committedColorRef.current = res.activeColor;
          setRecent((prev) =>
            [res.activeColor, ...prev.filter((r) => r.hex !== res.activeColor.hex)].slice(0, 12),
          );
        }
      } catch (err) {
        if (!preview) {
          pushToast(err instanceof Error ? err.message : "Could not apply color", "error");
        }
      }
    },
    [pushToast],
  );

  const handleSelectSwatch = useCallback(
    (item: ColorItem) => {
      void applyColor(
        {
          hex: item.hex,
          name: item.name,
          collection: item.collection,
          subtitle: item.subtitle,
        },
        false,
      );
    },
    [applyColor],
  );

  const handleHoverSwatch = useCallback(
    (item: ColorItem) => {
      void applyColor(
        {
          hex: item.hex,
          name: item.name,
          collection: item.collection,
          subtitle: item.subtitle,
        },
        true,
      );
    },
    [applyColor],
  );

  const handleHoverLeave = useCallback(() => {
    const prev = committedColorRef.current;
    if (prev.hex !== activeColor.hex) {
      void applyColor(prev, true);
    }
  }, [activeColor.hex, applyColor]);

  const handleBrightnessChange = useCallback(
    (next: number) => {
      setBrightness(next);
      if (brightnessTimerRef.current) {
        clearTimeout(brightnessTimerRef.current);
      }
      brightnessTimerRef.current = setTimeout(() => {
        api
          .setBrightness(next)
          .then((res) => setChroma(res.chroma))
          .catch(() => pushToast("Failed to update intensity", "error"));
      }, 45);
    },
    [pushToast],
  );

  const handleToggleFavorite = useCallback(
    async (hex: string) => {
      try {
        const res = await api.setFavorite(hex);
        setFavorites(res.favorites);
        const added = res.favorites.includes(hex);
        pushToast(added ? `Saved ${hex}` : `Removed ${hex}`);
      } catch {
        pushToast("Could not update favorites", "error");
      }
    },
    [pushToast],
  );

  const handleSelectTab = useCallback((tab: GalleryTab) => {
    setActiveTab(tab);
    setFamily("all");
    setSelectedGroup("all");
    if (tab !== "saved") {
      void api.savePreferences({ collection: tab });
    }
  }, []);

  const handleToggleTheme = useCallback(() => {
    const next: ThemeMode = theme === "light" ? "dark" : "light";
    setTheme(next);
    void api.savePreferences({ theme: next });
  }, [theme]);

  const handleCopy = useCallback(
    (label: string, value: string) => {
      navigator.clipboard
        ?.writeText(value)
        .then(() => pushToast(`Copied ${label}: ${value}`))
        .catch(() => pushToast("Clipboard unavailable", "error"));
    },
    [pushToast],
  );

  const stepColor = useCallback(
    (delta: number) => {
      if (filteredColors.length === 0) return;
      const idx = filteredColors.findIndex((c) => c.hex === activeColor.hex);
      const nextIdx =
        idx === -1 ? 0 : (idx + delta + filteredColors.length) % filteredColors.length;
      const next = filteredColors[nextIdx];
      if (next) handleSelectSwatch(next);
    },
    [filteredColors, activeColor.hex, handleSelectSwatch],
  );

  const handleRandom = useCallback(() => {
    if (filteredColors.length === 0) return;
    const pick = filteredColors[Math.floor(Math.random() * filteredColors.length)];
    if (pick) handleSelectSwatch(pick);
  }, [filteredColors, handleSelectSwatch]);

  const handleSaveCustom = useCallback(
    async (name: string, hex: string) => {
      const res = await api.addCustomColor(name, hex);
      setCustomColors(res.customColors);
      await applyColor(
        { hex: res.color.hex, name: res.color.name, collection: "custom", subtitle: "Custom" },
        false,
      );
      pushToast(`Saved "${res.color.name}"`);
    },
    [applyColor, pushToast],
  );

  const handleRelease = useCallback(async () => {
    const res = await api.releaseChroma();
    setChroma(res.chroma);
    pushToast("Released keyboard to Synapse");
  }, [pushToast]);

  const handleReconnect = useCallback(async () => {
    const res = await api.reconnectChroma();
    setChroma(res.chroma);
    if (res.ok) {
      pushToast("Connected to Razer Chroma SDK");
    } else {
      pushToast(res.chroma.error ?? "Chroma SDK unreachable", "error");
    }
  }, [pushToast]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT";

      if (e.key === "Escape") {
        if (customModalOpen) setCustomModalOpen(false);
        else if (settingsOpen) setSettingsOpen(false);
        else if (search) setSearch("");
        return;
      }

      if (isTyping || customModalOpen) return;

      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepColor(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepColor(1);
      } else if (e.key === "r" || e.key === "R") {
        handleRandom();
      } else if (e.key === "f" || e.key === "F") {
        void handleToggleFavorite(activeColor.hex);
      } else if (e.key === "h" || e.key === "H") {
        setHoverPreview((prev) => {
          pushToast(!prev ? "Hover preview enabled" : "Hover preview disabled");
          return !prev;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    customModalOpen,
    settingsOpen,
    search,
    stepColor,
    handleRandom,
    handleToggleFavorite,
    activeColor.hex,
    pushToast,
  ]);

  const activeCollectionMeta =
    activeTab === "saved" ? null : (collections.find((c) => c.key === activeTab) ?? null);

  const activeCollectionLabel = useMemo(() => {
    if (activeColor.collection === "custom") return "Custom";
    return (
      collections.find((c) => c.key === activeColor.collection)?.shortTitle ??
      activeColor.collection
    );
  }, [activeColor.collection, collections]);

  return (
    <div className="app-shell">
      <Header
        activeHex={activeColor.hex}
        chroma={chroma}
        theme={theme}
        settingsOpen={settingsOpen}
        onToggleTheme={handleToggleTheme}
        onToggleSettings={() => setSettingsOpen((prev) => !prev)}
        onCloseSettings={() => setSettingsOpen(false)}
        onOpenCustomModal={() => setCustomModalOpen(true)}
        onRelease={() => void handleRelease()}
        onReconnect={() => void handleReconnect()}
      />

      <main className="workspace">
        <div className="gallery-column">
          <GalleryToolbar
            collections={collections}
            activeTab={activeTab}
            savedCount={savedColors.length}
            search={search}
            family={family}
            groups={activeGroups}
            groupCounts={groupCounts}
            selectedGroup={selectedGroup}
            sortMode={sortMode}
            resultCount={filteredColors.length}
            activeDescription={
              activeTab === "saved"
                ? "Your favorited swatches and custom saved colors."
                : (activeCollectionMeta?.description ?? "Browse curated color libraries.")
            }
            activeSourceUrl={activeCollectionMeta?.sourceUrl}
            searchInputRef={searchInputRef}
            onSelectTab={handleSelectTab}
            onSearchChange={setSearch}
            onFamilyChange={setFamily}
            onGroupChange={setSelectedGroup}
            onSortChange={setSortMode}
          />

          <SwatchGrid
            colors={filteredColors}
            groups={sortMode === "catalog" ? activeGroups : undefined}
            activeHex={activeColor.hex}
            favorites={favoritesSet}
            loading={activeTab !== "saved" && catalogLoading && !catalogCache[activeTab]}
            error={activeTab !== "saved" ? catalogError : null}
            hoverPreview={hoverPreview}
            emptyTitle={
              activeTab === "saved" && savedColors.length === 0
                ? "No saved colors yet"
                : "No colors match your filters"
            }
            emptyMessage={
              activeTab === "saved" && savedColors.length === 0
                ? "Star any swatch or add a custom color to build your personal palette."
                : "Try clearing the search box or switching hue filters."
            }
            onSelect={handleSelectSwatch}
            onHover={handleHoverSwatch}
            onHoverLeave={handleHoverLeave}
            onToggleFavorite={(hex) => void handleToggleFavorite(hex)}
            onRetry={activeTab !== "saved" ? () => void loadCollection(activeTab, true) : undefined}
          />
        </div>

        <ColorInspector
          activeColor={activeColor}
          colorInfo={colorInfo}
          infoLoading={infoLoading}
          brightness={brightness}
          isFavorite={favoritesSet.has(activeColor.hex)}
          hoverPreview={hoverPreview}
          recent={recent}
          collectionLabel={activeCollectionLabel}
          onToggleFavorite={() => void handleToggleFavorite(activeColor.hex)}
          onCopy={handleCopy}
          onBrightnessChange={handleBrightnessChange}
          onApplyHex={(hex, name) =>
            void applyColor({ hex, name, collection: activeColor.collection }, false)
          }
          onApplyRecent={(color) => void applyColor(color, false)}
          onPrev={() => stepColor(-1)}
          onNext={() => stepColor(1)}
          onRandom={handleRandom}
          onToggleHoverPreview={() =>
            setHoverPreview((prev) => {
              pushToast(!prev ? "Hover preview enabled" : "Hover preview disabled");
              return !prev;
            })
          }
        />
      </main>

      {customModalOpen && (
        <CustomColorModal
          initialHex={activeColor.hex}
          onClose={() => setCustomModalOpen(false)}
          onSave={handleSaveCustom}
        />
      )}

      <ToastStack toasts={toasts} />
    </div>
  );
}
