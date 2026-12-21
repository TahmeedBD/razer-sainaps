import { useState, type FormEvent } from "react";
import { isValidHex, normalizeHex } from "@sainaps/shared";

interface CustomColorModalProps {
  initialHex: string;
  onClose: () => void;
  onSave: (name: string, hex: string) => Promise<void>;
}

export function CustomColorModal({ initialHex, onClose, onSave }: CustomColorModalProps) {
  const [name, setName] = useState("");
  const [hexInput, setHexInput] = useState(initialHex);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const validHex = isValidHex(hexInput) ? normalizeHex(hexInput) : "#007BA7";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter a name for this color.");
      return;
    }
    if (!isValidHex(hexInput)) {
      setError("Enter a valid hex code (for example #007BA7).");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(trimmed, normalizeHex(hexInput));
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save custom color.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="custom-modal-title">
        <div className="modal-header">
          <h2 id="custom-modal-title" className="modal-title">
            Add Custom Color
          </h2>
          <button
            type="button"
            className="btn btn-icon"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="modal-preview" style={{ backgroundColor: validHex }} />

        <form
          onSubmit={(e) => void handleSubmit(e)}
          style={{ display: "flex", flexDirection: "column", gap: "12px" }}
        >
          <div className="field">
            <label htmlFor="custom-color-name" className="field-label">
              Name
            </label>
            <input
              id="custom-color-name"
              type="text"
              className="input"
              placeholder="e.g. Dusk Slate"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>

          <div className="field">
            <label htmlFor="custom-color-hex" className="field-label">
              Color
            </label>
            <div className="field-row">
              <input
                type="color"
                className="color-picker-native"
                value={validHex}
                onChange={(e) => setHexInput(e.target.value.toUpperCase())}
                aria-label="Pick color"
              />
              <input
                id="custom-color-hex"
                type="text"
                className="input input-mono"
                value={hexInput}
                onChange={(e) => setHexInput(e.target.value)}
                placeholder="#007BA7"
              />
            </div>
          </div>

          {error && <div className="modal-error">{error}</div>}

          <div className="modal-footer">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Save & Apply"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
