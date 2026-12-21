import type { ChromaStatus, ThemeMode } from "@sainaps/shared";
import { SettingsPopover } from "./SettingsPopover";

interface HeaderProps {
  activeHex: string;
  chroma: ChromaStatus;
  theme: ThemeMode;
  settingsOpen: boolean;
  onToggleTheme: () => void;
  onToggleSettings: () => void;
  onCloseSettings: () => void;
  onOpenCustomModal: () => void;
  onRelease: () => void;
  onReconnect: () => void;
}

export function Header({
  activeHex,
  chroma,
  theme,
  settingsOpen,
  onToggleTheme,
  onToggleSettings,
  onCloseSettings,
  onOpenCustomModal,
  onRelease,
  onReconnect,
}: HeaderProps) {
  const statusClass = chroma.connected ? "is-ok" : chroma.reachable ? "is-off" : "is-err";

  const statusText = chroma.connected
    ? `Chroma ${chroma.version ?? "Ready"}`
    : chroma.reachable
      ? "Released"
      : "Offline";

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="brand">
          <span
            className="brand-swatch"
            style={{ backgroundColor: activeHex }}
            aria-hidden="true"
          />
          <span className="brand-title">Sainaps</span>
          <span className="brand-divider" aria-hidden="true" />
          <span className="brand-subtitle">Chroma Color Studio</span>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className={`status-pill ${statusClass}`}
            onClick={onToggleSettings}
            aria-expanded={settingsOpen}
            title="Razer Chroma connection status"
          >
            <span className="status-dot" aria-hidden="true" />
            <span>{statusText}</span>
          </button>

          <button type="button" className="btn" onClick={onOpenCustomModal}>
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M8 3v10M3 8h10"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <span>Custom</span>
          </button>

          <button
            type="button"
            className="btn btn-icon"
            onClick={onToggleTheme}
            aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
            title={theme === "light" ? "Dark theme" : "Light theme"}
          >
            {theme === "light" ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
                <path
                  d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="btn btn-icon"
            onClick={onToggleSettings}
            aria-label="Connection settings"
            aria-expanded={settingsOpen}
            title="Settings & shortcuts"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.41 1.1H21a2 2 0 1 1 0 4h-.09c-.64.08-1.15.5-1.51 1Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {settingsOpen && (
            <SettingsPopover
              chroma={chroma}
              onClose={onCloseSettings}
              onRelease={onRelease}
              onReconnect={onReconnect}
            />
          )}
        </div>
      </div>
    </header>
  );
}
