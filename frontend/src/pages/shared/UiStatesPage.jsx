import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../components/ui/FeedbackStates.jsx';

function UiStatesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmedMsg, setConfirmedMsg] = useState('');

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <div className="max-w-6xl mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-xl">
        <header className="flex flex-col gap-1 pb-gutter-md border-b border-outline-variant">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-label-md text-primary hover:underline w-fit"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Sign In</span>
          </Link>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Shared UI States &amp; Dialogs
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Consistent empty, loading, error/retry, and confirmation dialog
            patterns across GreenCampus.
          </p>
        </header>

        {confirmedMsg && (
          <div className="p-3.5 rounded-md bg-mint-positive text-on-mint-positive flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span className="text-body-md">{confirmedMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          <EmptyState
            title="Nothing needs attention right now."
            description="All assigned tasks in your zone are complete. Enjoy a quieter campus!"
            actionLabel="View Task History"
            onAction={() => setConfirmedMsg('Navigated to Task History preview.')}
          />

          <LoadingState label="Loading reports" />

          <ErrorState
            onRetry={() => setConfirmedMsg('Retry triggered successfully.')}
          />

          <section
            role="region"
            aria-label="Confirmation dialog preview"
            className="bg-surface-container-lowest border-2 border-primary rounded-lg p-gutter-xl flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-primary">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Verify &amp; Resolve GC-2039?
                </h2>
              </div>
              <p className="text-body-md text-on-surface-variant">
                Confirming resolution will close this issue and notify Maya Chen
                that the repair is complete.
              </p>
            </div>
            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-surface-container-high">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="px-5 py-2 rounded-full bg-primary text-on-primary text-label-md hover:bg-primary-container"
              >
                Open Live Dialog
              </button>
            </div>
          </section>
        </div>

        <ConfirmDialog
          open={modalOpen}
          title="Verify & Resolve GC-2039?"
          description="Confirming resolution will close this issue and notify Maya Chen that the repair is complete."
          confirmLabel="Confirm Resolution"
          onCancel={() => setModalOpen(false)}
          onConfirm={() => {
            setModalOpen(false);
            setConfirmedMsg('GC-2039 verified and resolved (dialog demo).');
          }}
        />
      </div>
    </div>
  );
}

export default UiStatesPage;
