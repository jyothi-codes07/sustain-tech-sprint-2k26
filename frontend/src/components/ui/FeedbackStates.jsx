import { AlertTriangle, CheckCircle2, Leaf, RefreshCw, WifiOff } from 'lucide-react';

export function EmptyState({
  title = 'Nothing needs attention right now.',
  description = 'All items in this view are complete.',
  actionLabel,
  onAction,
}) {
  return (
    <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
      <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-mint-positive text-on-mint-positive">
        <Leaf className="w-7 h-7" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <h2 className="font-headline text-headline-sm text-on-surface">{title}</h2>
        <p className="text-body-md text-on-surface-variant max-w-sm">{description}</p>
      </div>
      {actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className="px-5 py-2.5 rounded-full bg-surface-container-low border border-outline-variant text-label-md text-on-surface hover:bg-surface-container transition-colors duration-120"
        >
          {actionLabel}
        </button>
      )}
    </section>
  );
}

export function LoadingState({ label = 'Loading reports' }) {
  return (
    <section
      className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-md"
      aria-busy="true"
      aria-label={label}
    >
      <div className="flex items-center justify-between">
        <span className="text-label-md text-on-surface-variant">{label}…</span>
        <RefreshCw className="w-5 h-5 text-primary animate-spin" aria-hidden="true" />
      </div>
      <div className="h-6 w-2/3 rounded-md bg-surface-container-high" />
      <div className="h-4 w-full rounded-md bg-surface-container" />
      <div className="h-4 w-5/6 rounded-md bg-surface-container" />
      <div className="h-10 w-36 rounded-full bg-surface-container-high mt-2" />
    </section>
  );
}

export function ErrorState({
  title = 'Could not refresh campus reports',
  description = 'Your connection appears offline. Your draft report is safely preserved.',
  onRetry,
}) {
  return (
    <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
      <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-coral-urgent text-on-coral-urgent">
        <WifiOff className="w-7 h-7" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <h2 className="font-headline text-headline-sm text-on-surface">{title}</h2>
        <p className="text-body-md text-on-surface-variant max-w-sm">{description}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary text-label-md hover:bg-primary-container transition-colors duration-120"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Try Again</span>
        </button>
      )}
    </section>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  onConfirm,
  onCancel,
}) {
  if (!open) return null;
  const isDanger = variant === 'danger';
  return (
    <div
      className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-gutter-md"
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="gc-confirm-title"
        className="w-full max-w-md bg-surface-container-lowest border-2 border-primary rounded-lg p-gutter-xl flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col gap-2">
          <div className={`flex items-center gap-2 ${isDanger ? 'text-on-coral-urgent' : 'text-primary'}`}>
            {isDanger ? (
              <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            )}
            <h2 id="gc-confirm-title" className="font-headline text-headline-sm text-on-surface">
              {title}
            </h2>
          </div>
          <p className="text-body-md text-on-surface-variant">{description}</p>
        </div>
        <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-surface-container-high">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-full border border-outline-variant text-label-md text-on-surface hover:bg-surface-container-low"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-5 py-2 rounded-full text-label-md ${
              isDanger
                ? 'bg-coral-urgent text-on-coral-urgent hover:opacity-90'
                : 'bg-primary text-on-primary hover:bg-primary-container'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
