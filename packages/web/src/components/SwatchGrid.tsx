import { useEffect, useRef, useState } from "react";
import { getContrastText, type CollectionGroup, type ColorItem } from "@sainaps/shared";

const BATCH_SIZE = 120;

interface SwatchGridProps {
  colors: ColorItem[];
  groups?: CollectionGroup[];
  activeHex: string;
  favorites: Set<string>;
  loading: boolean;
  error: string | null;
  hoverPreview: boolean;
  emptyTitle: string;
  emptyMessage: string;
  onSelect: (color: ColorItem) => void;
  onHover: (color: ColorItem) => void;
  onHoverLeave: () => void;
  onToggleFavorite: (hex: string) => void;
  onRetry?: () => void;
}

export function SwatchGrid({
  colors,
  groups,
  activeHex,
  favorites,
  loading,
  error,
  hoverPreview,
  emptyTitle,
  emptyMessage,
  onSelect,
  onHover,
  onHoverLeave,
  onToggleFavorite,
  onRetry,
}: SwatchGridProps) {
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [colors]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || visibleCount >= colors.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) => Math.min(colors.length, prev + BATCH_SIZE));
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [colors.length, visibleCount]);

  if (loading) {
    return (
      <div className="state-card">
        <div className="state-title">Loading color library…</div>
        <div>Fetching entries from catalog and caching locally for instant access.</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-card">
        <div className="state-title">Could not load this collection</div>
        <div>{error}</div>
        {onRetry && (
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    );
  }

  if (colors.length === 0) {
    return (
      <div className="state-card">
        <div className="state-title">{emptyTitle}</div>
        <div>{emptyMessage}</div>
      </div>
    );
  }

  const renderSwatchCard = (color: ColorItem) => {
    const isSelected = color.hex === activeHex;
    const isFav = favorites.has(color.hex);
    const isDarkBg = getContrastText(color.hex) === "#FFFFFF";

    return (
      <div
        key={color.id}
        className={`swatch-card ${isSelected ? "is-selected" : ""}`}
        role="button"
        tabIndex={0}
        aria-pressed={isSelected}
        aria-label={`${color.name} ${color.hex}`}
        onClick={() => onSelect(color)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(color);
          }
        }}
        onMouseEnter={() => {
          if (hoverPreview) onHover(color);
        }}
      >
        <div className="swatch-plate" style={{ backgroundColor: color.hex }}>
          <button
            type="button"
            className={`swatch-fav ${isFav ? "is-active" : ""} ${isDarkBg ? "is-dark-bg" : ""}`}
            aria-label={
              isFav ? `Remove ${color.name} from favorites` : `Save ${color.name} to favorites`
            }
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(color.hex);
            }}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill={isFav ? "currentColor" : "none"}
              aria-hidden="true"
            >
              <path
                d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5-4.8-4.6 6.6-.9 2.9-6Z"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
        <div className="swatch-meta">
          <span className="swatch-name" title={color.name}>
            {color.name}
          </span>
          <div className="swatch-subrow">
            <span className="swatch-hex">{color.hex}</span>
            {color.subtitle && (
              <span className="swatch-sub" title={color.subtitle}>
                {color.subtitle}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (groups && groups.length > 0) {
    const grouped = new Map<string, ColorItem[]>();
    for (const color of colors) {
      const key = color.group ?? "";
      const bucket = grouped.get(key);
      if (bucket) {
        bucket.push(color);
      } else {
        grouped.set(key, [color]);
      }
    }

    return (
      <div className="mood-sections" onMouseLeave={() => hoverPreview && onHoverLeave()}>
        {groups.map((group) => {
          const items = grouped.get(group.id);
          if (!items || items.length === 0) return null;
          return (
            <section key={group.id} className="mood-section" aria-label={group.title}>
              <header className="mood-header">
                <div className="mood-title-row">
                  <span
                    className="mood-dot"
                    style={{ backgroundColor: group.accentHex }}
                    aria-hidden="true"
                  />
                  <h2 className="mood-title">{group.title}</h2>
                  <span className="mood-count">{items.length}</span>
                </div>
                <p className="mood-desc">{group.description}</p>
              </header>
              <div className="swatch-grid">{items.map(renderSwatchCard)}</div>
            </section>
          );
        })}
      </div>
    );
  }

  const slice = colors.slice(0, visibleCount);

  return (
    <div onMouseLeave={() => hoverPreview && onHoverLeave()}>
      <div className="swatch-grid">{slice.map(renderSwatchCard)}</div>

      {visibleCount < colors.length && (
        <div ref={sentinelRef} className="grid-sentinel">
          Showing {visibleCount.toLocaleString()} of {colors.length.toLocaleString()} colors…
        </div>
      )}
    </div>
  );
}
