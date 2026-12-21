import { useEffect, useRef } from "react";
import type { ChromaStatus } from "@sainaps/shared";

interface SettingsPopoverProps {
  chroma: ChromaStatus;
  onClose: () => void;
  onRelease: () => void;
  onReconnect: () => void;
}

export function SettingsPopover({ chroma, onClose, onRelease, onReconnect }: SettingsPopoverProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!ref.current) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        !ref.current.contains(target) &&
        !target.closest(".status-pill") &&
        !target.closest("[aria-label='Connection settings']")
      ) {
        onClose();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [onClose]);

  return (
    <div ref={ref} className="popover" role="dialog" aria-label="Razer Chroma settings">
      <div className="popover-title">Razer Chroma SDK</div>

      <div className="popover-kv">
        <span className="popover-k">Status</span>
        <span className="popover-v">
          {chroma.connected ? "Connected" : chroma.reachable ? "Released" : "Offline"}
        </span>
        <span className="popover-k">Version</span>
        <span className="popover-v">{chroma.version ?? "—"}</span>
        <span className="popover-k">Session</span>
        <span className="popover-v">{chroma.sessionId ?? "—"}</span>
        <span className="popover-k">Latency</span>
        <span className="popover-v">
          {chroma.lastLatencyMs !== null ? `${chroma.lastLatencyMs} ms` : "—"}
        </span>
      </div>

      {chroma.error && <div className="popover-note">{chroma.error}</div>}

      <div className="popover-note">
        Keep Razer Synapse&apos;s master keyboard brightness ON (100%) and Chroma Connect enabled.
        Release control anytime to hand lighting back to Synapse.
      </div>

      <div className="popover-actions">
        <button type="button" className="btn" onClick={onRelease} disabled={!chroma.connected}>
          Release
        </button>
        <button type="button" className="btn btn-primary" onClick={onReconnect}>
          Reconnect
        </button>
      </div>

      <div className="shortcuts-list">
        <span className="kbd">← / →</span>
        <span>Previous / next swatch</span>
        <span className="kbd">R</span>
        <span>Random color</span>
        <span className="kbd">F</span>
        <span>Toggle favorite</span>
        <span className="kbd">H</span>
        <span>Toggle hover preview</span>
        <span className="kbd">/</span>
        <span>Focus search</span>
        <span className="kbd">Esc</span>
        <span>Close dialog or clear search</span>
      </div>
    </div>
  );
}
