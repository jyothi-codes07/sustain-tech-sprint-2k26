import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ShieldCheck,
  ThumbsUp,
  Wrench,
} from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { EmptyState } from '../../components/ui/FeedbackStates.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';

function StudentReportDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, issues, toggleMeToo } = useGreenCampus();

  const issue = issues.find((i) => i.id === id);
  const backPath =
    currentUser?.role === 'faculty' ? '/faculty/reports' : '/student/reports';

  if (!issue) {
    return (
      <PortalLayout>
        <EmptyState
          title="Report not found"
          description={`We could not find a report with tracking ID ${id}.`}
          actionLabel="Return to My Reports"
          onAction={() => navigate(backPath)}
        />
      </PortalLayout>
    );
  }

  return (
    <PortalLayout>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <Link
            to={backPath}
            className="inline-flex items-center gap-1.5 text-label-md text-primary hover:underline w-fit"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to My Reports</span>
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-headline text-headline-lg text-on-surface">
              {issue.title}
            </h1>
            <span className="font-mono text-mono-md px-2.5 py-1 rounded-md bg-surface-container text-on-surface-variant tabular-nums">
              {issue.id}
            </span>
          </div>
        </div>
        <StatusBadge status={issue.status} className="px-3.5 py-1.5 text-label-lg w-fit" />
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-7 flex flex-col gap-gutter-lg">
          {issue.beforeImage && (
            <figure className="bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden">
              <img
                src={issue.beforeImage}
                alt={`Submitted photo for ${issue.title}`}
                className="w-full h-72 object-cover"
              />
              <figcaption className="px-gutter-lg py-3 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2 text-body-sm text-on-surface-variant">
                <span>Submitted photo • {issue.createdAt}</span>
                <span>{issue.category}</span>
              </figcaption>
            </figure>
          )}

          <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Report details
            </h2>
            <p className="text-body-md text-on-surface-variant">
              {issue.description}
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-surface-container-high">
              <div className="flex flex-col gap-0.5">
                <dt className="text-label-md text-on-surface-variant">Location</dt>
                <dd className="text-body-md text-on-surface">
                  {issue.building} • {issue.area}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-label-md text-on-surface-variant">
                  Community support
                </dt>
                <dd className="flex items-center gap-2">
                  <span className="text-body-md text-on-surface">
                    {issue.supporters} supporters
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleMeToo(issue.id).catch(() => {})}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-body-sm transition-colors duration-120 ${
                      issue.supportedByMe
                        ? 'bg-primary text-on-primary'
                        : 'bg-secondary-container text-on-secondary-container hover:bg-surface-variant'
                    }`}
                  >
                    <ThumbsUp className="w-3 h-3" aria-hidden="true" />
                    <span>{issue.supportedByMe ? 'Supported' : 'Me Too'}</span>
                  </button>
                </dd>
              </div>
            </dl>

            {issue.verificationNote && (
              <div className="p-3.5 rounded-md bg-surface-container-low border border-outline-variant text-body-sm text-on-surface">
                <span className="font-semibold">Verification note: </span>
                {issue.verificationNote}
              </div>
            )}
            {issue.pointsAwarded && (
              <div className="p-3 rounded-md bg-mint-positive text-on-mint-positive text-body-sm font-medium">
                +20 Green Points awarded once for this verified report.
              </div>
            )}
          </article>
        </section>

        {/* EcoAction Timeline */}
        <aside className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Action timeline
          </h2>
          <ol className="flex flex-col gap-gutter-md">
            {issue.timeline.map((step, idx) => {
              const isDone = step.state === 'done';
              const isCurrent = step.state === 'current';
              const isRework = step.state === 'rework';

              const iconClasses = isDone
                ? 'bg-mint-positive text-on-mint-positive'
                : isCurrent
                ? 'bg-primary text-on-primary'
                : isRework
                ? 'bg-coral-urgent text-on-coral-urgent'
                : 'bg-surface-container-high text-on-surface-variant';

              const Icon = isDone
                ? Check
                : isRework
                ? AlertTriangle
                : isCurrent
                ? Wrench
                : idx === issue.timeline.length - 1
                ? CheckCircle2
                : ShieldCheck;

              return (
                <li key={step.stage} className="flex items-start gap-3">
                  <span
                    className={`inline-flex items-center justify-center w-7 h-7 rounded-full shrink-0 mt-0.5 ${iconClasses}`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col">
                    <span
                      className={`text-label-lg ${
                        isCurrent
                          ? 'text-primary'
                          : isRework
                          ? 'text-on-coral-urgent'
                          : step.state === 'upcoming'
                          ? 'text-on-surface-variant'
                          : 'text-on-surface'
                      }`}
                    >
                      {step.stage}
                    </span>
                    <span className="text-body-sm text-on-surface-variant">
                      {step.detail}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </PortalLayout>
  );
}

export default StudentReportDetailsPage;
