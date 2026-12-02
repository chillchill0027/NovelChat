import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalSheetProps {
  open: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
}

export function ModalSheet({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
  maxWidthClass = 'sm:max-w-xl',
}: ModalSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="animate-nc-fade fixed inset-0 bg-black/50 backdrop-blur-[4px]"
        onClick={onClose}
      />
      <div
        className={`animate-nc-sheet nc-elevated relative z-10 flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-[28px] border border-hairline/70 bg-surface sm:rounded-[28px] ${maxWidthClass}`}
      >
        <div className="flex items-center justify-center pt-2.5 sm:hidden">
          <div className="h-1 w-9 rounded-full bg-ink-3/35" />
        </div>
        {(title || subtitle) && (
          <div className="flex items-start justify-between gap-3 border-b border-hairline/60 px-5 py-4">
            <div className="min-w-0">
              {title && (
                <h2 className="truncate text-[17px] font-semibold tracking-tight text-ink">
                  {title}
                </h2>
              )}
              {subtitle && <p className="mt-0.5 truncate text-xs text-ink-2">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-ink-2 transition-colors hover:bg-surface-high hover:text-ink"
              aria-label="关闭"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="safe-bottom border-t border-hairline/60 bg-surface-low px-5 py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
