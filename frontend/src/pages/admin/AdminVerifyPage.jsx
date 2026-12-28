import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { EmptyState } from '../../components/ui/FeedbackStates.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';

function AdminVerifyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { issues, verifyIssue } = useGreenCampus();

  const issue = issues.find((i) => i.id === id);
  const [adminNote, setAdminNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  if (!issue) {
    return (
      <PortalLayout>
        <EmptyState
          title="Issue not found"
          description={`We could not find report ${id}.`}
          actionLabel="Back to Issue Management"
          onAction={() => navigate('/admin/issues')}
        />
      </PortalLayout>
    );
  }

  async function handleDecision(decision) {
    const note =
      adminNote.trim() ||
      (decision === 'resolved'
        ? 'Approved with verified completion evidence.'
        : 'Please upload a clearer after-repair photo.');
    setSubmitting(true);
    try {
      await verifyIssue(issue.id, { decision, note });
      setFeedback({
        decision,
        text:
          decision === 'resolved'
            ? `Issue ${issue.id} verified and marked Resolved. Reporter has been notified.`
            : `Rework requested on ${issue.id}. Task returned to ${issue.assignedTo || 'staff'} with feedback.`,
      });
    } catch (err) {
      setFeedback({
        decision: 'rework',
        text: err.message || 'Verification failed.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PortalLayout>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <Link
            to="/admin/issues"
            className="inline-flex items-center gap-1.5 text-label-md text-primary hover:underline w-fit"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Issue Management</span>
          </Link>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Verification &amp; Resolution
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Inspect completion evidence before marking {issue.id} as Resolved.
          </p>
        </div>
        <StatusBadge status={issue.status} className="px-3.5 py-1.5 text-label-lg w-fit" />
      </header>

      {feedback && (
        <div
          className={`p-4 rounded-lg flex items-center gap-2.5 ${
            feedback.decision === 'resolved'
              ? 'bg-mint-positive text-on-mint-positive'
              : 'bg-coral-urgent text-on-coral-urgent'
          }`}
        >
          {feedback.decision === 'resolved' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
          )}
          <span className="text-body-md">{feedback.text}</span>
        </div>
      )}

      {/* Before / After Evidence Comparison */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        <figure className="bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden">
          {issue.beforeImage ? (
            <img
              src={issue.beforeImage}
              alt="Before repair submitted photo"
              className="w-full h-64 object-cover"
            />
          ) : (
            <div className="w-full h-64 bg-surface-container-low flex items-center justify-center text-body-sm text-on-surface-variant">
              No before-repair photo attached
            </div>
          )}
          <figcaption className="px-gutter-md py-3 border-t border-outline-variant flex justify-between gap-2 text-body-sm">
            <span className="font-semibold text-on-surface">Before (Reported)</span>
            <span className="text-on-surface-variant">
              {issue.createdAt} • {issue.reportedBy}
            </span>
          </figcaption>
        </figure>

        <figure className="bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden">
          {issue.afterImage ? (
            <img
              src={issue.afterImage}
              alt="After repair completion evidence"
              className="w-full h-64 object-cover"
            />
          ) : (
            <div className="w-full h-64 bg-surface-container-low flex items-center justify-center text-body-sm text-on-surface-variant">
              No completion photo attached yet
            </div>
          )}
          <figcaption className="px-gutter-md py-3 border-t border-outline-variant flex justify-between gap-2 text-body-sm">
            <span className="font-semibold text-primary">
              After (Completion Proof)
            </span>
            <span className="text-on-surface-variant">
              {issue.updatedAt} • {issue.assignedTo || 'Maintenance Staff'}
            </span>
          </figcaption>
        </figure>
      </section>

      {/* Completion Notes & Admin Decision */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-sm text-on-surface">
          Staff Completion Notes
        </h2>
        <p className="text-body-md text-on-surface-variant">
          “{issue.completionNote || 'No completion note submitted yet.'}” —{' '}
          {issue.assignedTo || 'Maintenance Staff'}
        </p>

        <label className="flex flex-col gap-1.5">
          <span className="text-label-md text-on-surface">
            Administrator verification note (optional for approval, recommended for rework)
          </span>
          <span className="text-body-sm text-on-surface-variant">
            {issue.pointsAwarded
              ? 'Green Points (+20 pts) have already been awarded for this report.'
              : 'Approving awards +20 Green Points once to the eligible reporter.'}
          </span>
          <textarea
            rows={2}
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            placeholder="Add approval confirmation or rework instructions..."
            className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
          />
        </label>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-gutter-sm pt-gutter-md border-t border-surface-container-high">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleDecision('rework')}
            className="px-5 py-2.5 rounded-full bg-coral-urgent text-on-coral-urgent font-label text-label-lg hover:opacity-90 disabled:opacity-60"
          >
            Request Rework
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleDecision('resolved')}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Saving…' : 'Verify & Resolve'}</span>
          </button>
        </div>
      </section>
    </PortalLayout>
  );
}

export default AdminVerifyPage;
