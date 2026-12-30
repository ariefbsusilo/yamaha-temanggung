import { Check, X } from 'lucide-react';

export interface ToastNotice {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastProps {
  notice: ToastNotice | null;
  onDismiss: () => void;
}

export default function Toast({ notice, onDismiss }: ToastProps) {
  if (!notice) return null;

  return (
    <div className="app-toast" role="status" aria-live="polite">
      <span className="app-toast-icon" aria-hidden="true">
        <Check size={14} />
      </span>
      <span className="app-toast-msg">{notice.message}</span>
      {notice.actionLabel && notice.onAction && (
        <button
          type="button"
          className="app-toast-action"
          onClick={() => {
            notice.onAction?.();
            onDismiss();
          }}
        >
          {notice.actionLabel}
        </button>
      )}
      <button
        type="button"
        className="app-toast-close"
        aria-label="Tutup notifikasi"
        onClick={onDismiss}
      >
        <X size={14} />
      </button>
    </div>
  );
}
