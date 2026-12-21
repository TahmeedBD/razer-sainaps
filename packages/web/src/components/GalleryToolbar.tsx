import type { RefObject } from "react";
import type { CollectionGroup, CollectionKey, CollectionSummary, HueFamily } from "@sainaps/shared";

export type GalleryTab = CollectionKey | "saved";
export type SortMode = "catalog" | "name" | "hue" | "lightness";

const FAMILY_FILTERS: ReadonlyArray<{ key: HueFamily | "all"; label: string; dot?: string }> = [
  { key: "all", label: "All" },
  { key: "red", label: "Red", dot: "#DC2626" },
  { key: "orange", label: "Orange", dot: "#EA580C" },
  { key: "yellow", label: "Yellow", dot: "#CA8A04" },
  { key: "green", label: "Green", dot: "#16A34A" },
  { key: "teal", label: "Teal", dot: "#0D9488" },
  { key: "blue", label: "Blue", dot: "#2563EB" },
  { key: "purple", label: "Purple", dot: "#7C3AED" },
  { key: "pink", label: "Pink", dot: "#DB2777" },
  { key: "neutral", label: "Neutral", dot: "#6B7280" },
];

interface GalleryToolbarProps {
  collections: CollectionSummary[];
  activeTab: GalleryTab;
  savedCount: number;
  search: string;
  family: HueFamily | "all";
  groups?: CollectionGroup[];
  groupCounts?: Record<string, number>;
  selectedGroup?: string;
  sortMode: SortMode;
  resultCount: number;
  activeDescription: string;
  activeSourceUrl?: string;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onSelectTab: (tab: GalleryTab) => void;
  onSearchChange: (value: string) => void;
  onFamilyChange: (family: HueFamily | "all") => void;
  onGroupChange?: (groupId: string) => void;
  onSortChange: (sort: SortMode) => void;
}

export function GalleryToolbar({
  collections,
  activeTab,
  savedCount,
  search,
  family,
  groups,
  groupCounts,
  selectedGroup = "all",
  sortMode,
  resultCount,
  activeDescription,
  activeSourceUrl,
  searchInputRef,
  onSelectTab,
  onSearchChange,
  onFamilyChange,
  onGroupChange,
  onSortChange,
}: GalleryToolbarProps) {
  return (
    <section className="toolbar" aria-label="Color catalog controls">
      <div className="collection-tabs" role="tablist" aria-label="Color libraries">
        {collections.map((col) => {
          const isActive = activeTab === col.key;
          return (
            <button
              key={col.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`tab-btn ${isActive ? "is-active" : ""}`}
              onClick={() => onSelectTab(col.key)}
            >
              <span>{col.shortTitle}</span>
              {col.count !== null && <span className="tab-count">{col.count}</span>}
            </button>
          );
        })}
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "saved"}
          className={`tab-btn ${activeTab === "saved" ? "is-active" : ""}`}
          onClick={() => onSelectTab("saved")}
        >
          <span>Saved</span>
          <span className="tab-count">{savedCount}</span>
        </button>
      </div>

      <div className="collection-description">
        <span>{activeDescription}</span>
        {activeSourceUrl && (
          <a href={activeSourceUrl} target="_blank" rel="noreferrer" className="section-link">
            Source ↗
          </a>
        )}
      </div>

      <div className="filter-row">
        <div className="search-wrap">
          <span className="search-icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path
                d="M20 20l-3.5-3.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <input
            ref={searchInputRef}
            type="search"
            className="search-input"
            placeholder="Search by name, hex, or note…"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search colors"
          />
          {!search && <span className="search-kbd">/</span>}
        </div>

        <select
          className="sort-select"
          value={sortMode}
          onChange={(e) => onSortChange(e.target.value as SortMode)}
          aria-label="Sort colors"
        >
          <option value="catalog">Catalog order</option>
          <option value="name">Name (A–Z)</option>
          <option value="hue">Hue spectrum</option>
          <option value="lightness">Lightness</option>
        </select>

        <span
          style={{ fontSize: "12px", color: "var(--ink-tertiary)", fontFamily: "var(--font-mono)" }}
        >
          {resultCount.toLocaleString()} {resultCount === 1 ? "color" : "colors"}
        </span>
      </div>

      {groups && groups.length > 0 && onGroupChange && (
        <div className="mood-chips" role="group" aria-label="Filter by work mood">
          <button
            type="button"
            className={`chip ${selectedGroup === "all" ? "is-active" : ""}`}
            onClick={() => onGroupChange("all")}
          >
            <span>All moods</span>
          </button>
          {groups.map((group) => {
            const count = groupCounts?.[group.id];
            return (
              <button
                key={group.id}
                type="button"
                className={`chip ${selectedGroup === group.id ? "is-active" : ""}`}
                onClick={() => onGroupChange(group.id)}
              >
                <span
                  className="chip-dot"
                  style={{ backgroundColor: group.accentHex }}
                  aria-hidden="true"
                />
                <span>{group.title}</span>
                {count !== undefined && <span className="chip-count">{count}</span>}
              </button>
            );
          })}
        </div>
      )}

      <div className="family-chips" role="group" aria-label="Filter by hue family">
        {FAMILY_FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`chip ${family === item.key ? "is-active" : ""}`}
            onClick={() => onFamilyChange(item.key)}
          >
            {item.dot && (
              <span className="chip-dot" style={{ backgroundColor: item.dot }} aria-hidden="true" />
            )}
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
