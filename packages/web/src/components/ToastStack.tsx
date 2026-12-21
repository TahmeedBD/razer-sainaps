export interface ToastMessage {
  id: number;
  text: string;
  tone?: "default" | "error";
}

interface ToastStackProps {
  toasts: ToastMessage[];
}

export function ToastStack({ toasts }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.tone === "error" ? "is-error" : ""}`}>
          {toast.text}
        </div>
      ))}
    </div>
  );
}
