import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Copy, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import CampusMap from '../../components/common/CampusMap.jsx';
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge.jsx';
import { EmptyState } from '../../components/ui/FeedbackStates.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';
import { resolveLocationToBlock } from '../../data/seedData.js';

function AdminIssueDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { issues, updatePriority, confirmDuplicate, dismissDuplicate } = useGreenCampus();
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  const issue = issues.find((i) => i.id === id);

  async function runAction(fn) {
    setBusy(true);
    setActionError('');
    try {
      await fn();
    } catch (err) {
      setActionError(err.message || 'Action failed.');
    } finally {
      setBusy(false);
    }
  }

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
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-headline text-headline-lg text-on-surface">
              {issue.title}
            </h1>
            <span className="font-mono text-mono-md px-2.5 py-1 rounded-md bg-surface-container text-on-surface-variant tabular-nums">
              {issue.id}
            </span>
            <StatusBadge status={issue.status} />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {issue.status === 'Awaiting Verification' && (
            <Link
              to={`/admin/issues/${issue.id}/verify`}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-lg hover:bg-surface-variant"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Review Evidence</span>
            </Link>
          )}
          <Link
            to={`/admin/issues/${issue.id}/assign`}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container"
          >
            <UserCheck className="w-4 h-4" aria-hidden="true" />
            <span>Assign / Reassign Staff</span>
          </Link>
        </div>
      </header>

      {actionError && (
        <div className="p-3.5 rounded-md bg-coral-urgent text-on-coral-urgent text-body-sm">
          {actionError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-7 flex flex-col gap-gutter-lg">
          {issue.beforeImage && (
            <figure className="bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden">
              <img
                src={issue.beforeImage}
                alt={`Reported evidence for ${issue.title}`}
                className="w-full h-72 object-cover"
              />
              <figcaption className="px-gutter-lg py-3 border-t border-outline-variant text-body-sm text-on-surface-variant">
                Submitted by {issue.reportedBy} ({issue.reportedByRole}) • {issue.createdAt}
              </figcaption>
            </figure>
          )}

          <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Description &amp; Location
            </h2>
            <p className="text-body-md text-on-surface-variant">
              {issue.description}
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-surface-container-high">
              <div>
                <dt className="text-label-md text-on-surface-variant">Building &amp; Area</dt>
                <dd className="text-body-md text-on-surface">
                  {issue.building} • {issue.area}
                </dd>
              </div>
              <div>
                <dt className="text-label-md text-on-surface-variant">Me Too Support</dt>
                <dd className="text-body-md text-on-surface">{issue.supporters} supporters</dd>
              </div>
              <div>
                <dt className="text-label-md text-on-surface-variant">Assigned To</dt>
                <dd className="text-body-md text-on-surface">
                  {issue.assignedTo || 'Unassigned'}
                </dd>
              </div>
              <div>
                <dt className="text-label-md text-on-surface-variant">Target Due</dt>
                <dd className="text-body-md text-on-surface">{issue.dueDate}</dd>
              </div>
            </dl>
          </article>

          <CampusMap
            issues={[issue]}
            role="admin"
            mode="view"
            highlightLocation={resolveLocationToBlock(issue.building)?.locationName || issue.building}
            compact
            showPopup={false}
            showFullMapLink
            title={`Issue Location: ${issue.building}`}
            subtitle={`Specific area: ${issue.area}`}
          />
        </section>

        {/* Right: Duplicate Confirmation + EcoSignal Insights + Admin Priority Override */}
        <aside className="lg:col-span-5 flex flex-col gap-gutter-lg">
          {issue.possibleDuplicateOf && issue.duplicateStatus === 'pending_review' && (
            <section className="bg-amber-pending border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-2 text-on-amber-pending">
                <Copy className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h2 className="font-headline text-headline-sm">
                  Possible Duplicate Flagged
                </h2>
              </div>
              <p className="text-body-sm text-on-amber-pending">
                Similar to{' '}
                <Link
                  to={`/admin/issues/${issue.possibleDuplicateOf}`}
                  className="font-mono font-semibold underline"
                >
                  {issue.possibleDuplicateOf}
                </Link>
                . {issue.duplicateReason || 'Same building and category.'} Admin confirmation required.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runAction(() => confirmDuplicate(issue.id, issue.possibleDuplicateOf))}
                  className="px-4 py-2 rounded-full bg-primary text-on-primary text-label-md hover:bg-primary-container disabled:opacity-60"
                >
                  Confirm Duplicate
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runAction(() => dismissDuplicate(issue.id))}
                  className="px-4 py-2 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface text-label-md hover:bg-surface-container-low disabled:opacity-60"
                >
                  Not a Duplicate
                </button>
              </div>
            </section>
          )}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" aria-hidden="true" />
                <h2 className="font-headline text-headline-sm text-on-surface">
                  EcoSignal Insights
                </h2>
              </div>
              <span className="text-label-sm text-on-surface-variant">
                Admin decides
              </span>
            </header>
            <dl className="flex flex-col gap-gutter-sm text-body-md">
              <div className="flex justify-between gap-2">
                <dt className="text-on-surface-variant">Suggested Category</dt>
                <dd className="font-semibold text-on-surface">
                  {issue.ecoSuggestion?.categoryDisplay || issue.category}
                </dd>
              </div>
              <div className="flex justify-between gap-2 items-center">
                <dt className="text-on-surface-variant">Suggested Priority</dt>
                <dd>
                  <PriorityBadge priority={issue.ecoSuggestion?.priority || issue.priority} />
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-on-surface-variant">Duplicate Check</dt>
                <dd className="text-primary">No active duplicates</dd>
              </div>
            </dl>
            <p className="text-body-sm text-on-surface-variant pt-2 border-t border-surface-container-high">
              Recommended: {issue.ecoSuggestion?.recommendedAction || issue.instructions}
              {issue.ecoSuggestion?.note ? ` ${issue.ecoSuggestion.note}` : ''}
            </p>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Priority Override
            </h2>
            <div className="flex items-center gap-2">
              {['Low', 'Medium', 'High'].map((level) => {
                const active = issue.priority === level;
                const activeStyle =
                  level === 'High'
                    ? 'bg-coral-urgent text-on-coral-urgent'
                    : level === 'Medium'
                    ? 'bg-amber-pending text-on-amber-pending'
                    : 'bg-secondary-container text-on-secondary-container';
                return (
                  <button
                    key={level}
                    type="button"
                    disabled={busy}
                    onClick={() => runAction(() => updatePriority(issue.id, level))}
                    className={`flex-1 py-2 rounded-full text-label-md transition-colors duration-120 disabled:opacity-60 ${
                      active
                        ? activeStyle
                        : 'border border-outline-variant text-on-surface-variant hover:bg-surface-container-low'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </section>
        </aside>
      </div>
    </PortalLayout>
  );
}

export default AdminIssueDetailsPage;
