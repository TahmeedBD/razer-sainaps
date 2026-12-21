import {
  getContrastText,
  getHarmonies,
  hexToRgb,
  rgbToHsl,
  type ActiveColor,
  type ColorInfo,
} from "@sainaps/shared";

interface ColorInspectorProps {
  activeColor: ActiveColor;
  colorInfo: ColorInfo | null;
  infoLoading: boolean;
  brightness: number;
  isFavorite: boolean;
  hoverPreview: boolean;
  recent: ActiveColor[];
  collectionLabel: string;
  onToggleFavorite: () => void;
  onCopy: (label: string, value: string) => void;
  onBrightnessChange: (value: number) => void;
  onApplyHex: (hex: string, name: string) => void;
  onApplyRecent: (color: ActiveColor) => void;
  onPrev: () => void;
  onNext: () => void;
  onRandom: () => void;
  onToggleHoverPreview: () => void;
}

export function ColorInspector({
  activeColor,
  colorInfo,
  infoLoading,
  brightness,
  isFavorite,
  hoverPreview,
  recent,
  collectionLabel,
  onToggleFavorite,
  onCopy,
  onBrightnessChange,
  onApplyHex,
  onApplyRecent,
  onPrev,
  onNext,
  onRandom,
  onToggleHoverPreview,
}: ColorInspectorProps) {
  const rgb = hexToRgb(activeColor.hex);
  const hsl = rgbToHsl(rgb);
  const harmonies = getHarmonies(activeColor.hex);
  const contrastInk = getContrastText(activeColor.hex);
  const isLightBg = contrastInk === "#111318";

  const rgbText = `${rgb.r}, ${rgb.g}, ${rgb.b}`;
  const hslText = `${hsl.h}° ${hsl.s}% ${hsl.l}%`;

  return (
    <aside className="inspector" aria-label="Selected color inspector">
      <div
        className="inspector-swatch"
        style={{ backgroundColor: activeColor.hex, color: contrastInk }}
      >
        <div className="inspector-swatch-top">
          <span className={`inspector-collection-badge ${isLightBg ? "is-light-bg" : ""}`}>
            {collectionLabel}
          </span>
          <button
            type="button"
            className={`inspector-fav-btn ${isLightBg ? "is-light-bg" : ""}`}
            style={{ color: contrastInk }}
            onClick={onToggleFavorite}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            title="Toggle favorite (F)"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill={isFavorite ? "currentColor" : "none"}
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
        <div className="inspector-hex-large">{activeColor.hex}</div>
      </div>

      <div className="inspector-body">
        <div className="inspector-heading">
          <h1 className="inspector-name">{activeColor.name}</h1>
          {(colorInfo?.subtitle ?? activeColor.subtitle) && (
            <div className="inspector-subtitle">{colorInfo?.subtitle ?? activeColor.subtitle}</div>
          )}
        </div>

        {/* About this color */}
        <section className="section-block" aria-label="About this color">
          <div className="section-header">
            <span className="section-label">About This Color</span>
            {colorInfo?.sourceUrl && (
              <a
                href={colorInfo.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="section-link"
              >
                {colorInfo.sourceTitle.startsWith("Wikipedia") ? "Wikipedia ↗" : "Reference ↗"}
              </a>
            )}
          </div>

          <div className="about-card">
            {infoLoading && !colorInfo ? (
              <>
                <div className="skeleton-line" style={{ width: "92%" }} />
                <div className="skeleton-line" style={{ width: "78%" }} />
                <div className="skeleton-line" style={{ width: "60%" }} />
              </>
            ) : (
              <>
                <p className="about-story">
                  {colorInfo?.story ?? "Select a swatch to inspect its origin and character."}
                </p>

                {colorInfo && colorInfo.facts.length > 0 && (
                  <div className="facts-grid">
                    {colorInfo.facts.slice(0, 6).map((fact) => (
                      <div key={`${fact.label}-${fact.value}`} className="fact-item">
                        <span className="fact-label">{fact.label}</span>
                        <span className="fact-value" title={fact.value}>
                          {fact.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {colorInfo && (
                  <div className="character-strip">
                    <span>{colorInfo.character.family}</span>
                    <span aria-hidden="true">·</span>
                    <span>{colorInfo.character.temperature}</span>
                    <span aria-hidden="true">·</span>
                    <span>{colorInfo.character.tone}</span>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Copyable color codes */}
        <section className="codes-bar" aria-label="Color values">
          <button
            type="button"
            className="code-btn"
            onClick={() => onCopy("HEX", activeColor.hex)}
            title="Copy HEX value"
          >
            <span className="code-label">HEX</span>
            <span className="code-value">{activeColor.hex}</span>
          </button>
          <button
            type="button"
            className="code-btn"
            onClick={() => onCopy("RGB", `rgb(${rgbText})`)}
            title="Copy RGB value"
          >
            <span className="code-label">RGB</span>
            <span className="code-value">{rgbText}</span>
          </button>
          <button
            type="button"
            className="code-btn"
            onClick={() => onCopy("HSL", `hsl(${hslText})`)}
            title="Copy HSL value"
          >
            <span className="code-label">HSL</span>
            <span className="code-value">{hslText}</span>
          </button>
        </section>

        {/* Intensity slider */}
        <section className="section-block" aria-label="Keyboard intensity">
          <div className="section-header">
            <span className="section-label">Intensity</span>
            <span className="intensity-value">{brightness}%</span>
          </div>
          <div className="intensity-controls">
            <input
              type="range"
              className="slider"
              min={0}
              max={100}
              step={1}
              value={brightness}
              onChange={(e) => onBrightnessChange(Number(e.target.value))}
              aria-label="Keyboard intensity percentage"
            />
          </div>
          <div className="preset-group">
            {[0, 50, 100].map((preset) => (
              <button
                key={preset}
                type="button"
                className={`preset-btn ${brightness === preset ? "is-active" : ""}`}
                onClick={() => onBrightnessChange(preset)}
              >
                {preset === 0 ? "Off" : `${preset}%`}
              </button>
            ))}
          </div>
        </section>

        {/* Harmonious shades */}
        <section className="section-block" aria-label="Harmonious shades">
          <div className="section-header">
            <span className="section-label">Harmonious Shades</span>
          </div>
          <div className="harmonies-row">
            {harmonies.map((item) => (
              <button
                key={item.label}
                type="button"
                className="harmony-btn"
                onClick={() => onApplyHex(item.hex, `${activeColor.name} ${item.label}`)}
                title={`${item.label}: ${item.hex}`}
              >
                <span
                  className="harmony-dot"
                  style={{ backgroundColor: item.hex }}
                  aria-hidden="true"
                />
                <span className="harmony-label">{item.label.replace("Analogous ", "Ana ")}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Action row */}
        <section className="action-row" aria-label="Navigation actions">
          <button type="button" className="btn" onClick={onPrev} title="Previous color (←)">
            Prev
          </button>
          <button type="button" className="btn" onClick={onNext} title="Next color (→)">
            Next
          </button>
          <button type="button" className="btn" onClick={onRandom} title="Random color (R)">
            Random
          </button>
          <button
            type="button"
            className={`btn ${hoverPreview ? "btn-active" : ""}`}
            onClick={onToggleHoverPreview}
            aria-pressed={hoverPreview}
            title="Live preview on hover (H)"
          >
            Hover
          </button>
        </section>

        {/* Recent colors */}
        {recent.length > 0 && (
          <section className="section-block" aria-label="Recent colors">
            <div className="section-header">
              <span className="section-label">Recent</span>
            </div>
            <div className="recent-row">
              {recent.map((item) => (
                <button
                  key={`${item.hex}-${item.name}`}
                  type="button"
                  className={`recent-dot ${item.hex === activeColor.hex ? "is-active" : ""}`}
                  style={{ backgroundColor: item.hex }}
                  title={`${item.name} (${item.hex})`}
                  aria-label={`Apply recent color ${item.name}`}
                  onClick={() => onApplyRecent(item)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </aside>
  );
}
