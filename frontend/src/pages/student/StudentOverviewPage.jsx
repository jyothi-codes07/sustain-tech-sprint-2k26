import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  Clock,
  Leaf,
  PlusCircle,
  ThumbsUp,
  Trees,
  Zap,
} from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import CampusMap from '../../components/common/CampusMap.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';

function stepCountForStatus(status) {
  switch (status) {
    case 'Pending':
      return 1;
    case 'Assigned':
      return 2;
    case 'In Progress':
    case 'Rework Required':
    case 'Unable to Complete':
      return 3;
    case 'Awaiting Verification':
      return 4;
    case 'Resolved':
      return 5;
    default:
      return 1;
  }
}

function StudentOverviewPage() {
  const { currentUser, issues, mapIssues, toggleMeToo, dataLoading, error } = useGreenCampus();
  const userName = currentUser?.name?.split(' ')[0] || 'Student';
  const myReports = issues.filter(
    (i) =>
      i.reportedBy === currentUser?.name ||
      i.reportedById === currentUser?.id
  );
  const activeReports = myReports.filter(
    (i) => i.status !== 'Resolved' && i.status !== 'Duplicate Confirmed'
  );
  const resolvedCount = myReports.filter((i) => i.status === 'Resolved').length;
  const communityIssue =
    issues.find((i) => i.id === 'GC-2045') ||
    issues.find((i) => i.reportedBy !== (currentUser?.name || 'Maya Chen'));

  return (
    <PortalLayout>
      {/* Top Welcome & Primary CTA */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Good morning, {userName}
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Every small action helps. Spot an issue on campus? Let the team know
            in under a minute.
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm shrink-0">
          <Link
            to="/notifications"
            aria-label="Notifications"
            className="hidden lg:inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors duration-120"
          >
            <Bell className="w-5 h-5" aria-hidden="true" />
          </Link>
          <Link
            to="/report"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors duration-120"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>Report an Issue</span>
          </Link>
        </div>
      </header>

      {error && (
        <div className="p-3.5 rounded-md bg-coral-urgent text-on-coral-urgent text-body-sm">
          {error}
        </div>
      )}
      {dataLoading && issues.length === 0 && (
        <p className="text-body-sm text-on-surface-variant">Loading live campus reports…</p>
      )}

      {/* Summary Metrics */}
      <section aria-label="Your sustainability summary" className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface-variant">My active reports</span>
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {activeReports.length}
            </span>
            <span className="text-body-sm text-on-surface-variant">
              Tracked live in My Reports
            </span>
          </div>
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-amber-pending text-on-amber-pending shrink-0">
            <Clock className="w-5 h-5" aria-hidden="true" />
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface-variant">Resolved together</span>
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {resolvedCount}
            </span>
            <span className="text-body-sm text-on-surface-variant">
              Verified by campus team
            </span>
          </div>
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-mint-positive text-on-mint-positive shrink-0">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface-variant">Green Points</span>
            <span className="font-headline text-headline-lg text-primary tabular-nums">
              {currentUser?.greenPoints ?? 120}
            </span>
            <span className="text-body-sm text-on-surface-variant">
              Optional community credit (demo)
            </span>
          </div>
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-secondary-container text-on-secondary-container shrink-0">
            <Leaf className="w-5 h-5" aria-hidden="true" />
          </span>
        </article>
      </section>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              My active reports
            </h2>
            <Link
              to="/student/reports"
              className="text-label-lg text-primary hover:underline"
            >
              View all
            </Link>
          </div>

          {activeReports.slice(0, 3).map((report) => {
            const stepsFilled = stepCountForStatus(report.status);
            return (
              <Link
                key={report.id}
                to={`/student/reports/${report.id}`}
                className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md hover:border-primary hover:shadow-card-hover transition-all duration-120"
              >
                <header className="flex items-start justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                        {report.id}
                      </span>
                      <span className="text-body-sm text-on-surface-variant">
                        • {report.category}
                      </span>
                    </div>
                    <h3 className="font-headline text-headline-sm text-on-surface">
                      {report.title}
                    </h3>
                    <p className="text-body-sm text-on-surface-variant">
                      {report.building} • {report.area} • Updated {report.updatedAt}
                    </p>
                  </div>
                  <StatusBadge status={report.status} />
                </header>

                {report.status === 'Pending' ? (
                  <p className="text-body-md text-on-surface-variant">
                    Your report has reached the campus team and is queued for
                    review.
                  </p>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <div
                      className="grid grid-cols-5 gap-1.5"
                      aria-label={`Status progress: ${report.status} (step ${stepsFilled} of 5)`}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <div
                          key={n}
                          className={`h-2 rounded-full ${
                            n <= stepsFilled ? 'bg-primary' : 'bg-surface-container-high'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-body-sm text-on-surface-variant gap-2">
                      <span>
                        {report.assignedTo
                          ? `Assigned to ${report.assignedTo}`
                          : 'Awaiting assignment'}
                      </span>
                      <span>
                        {report.status === 'Awaiting Verification'
                          ? 'Next: Admin Approval'
                          : 'Next: Verification'}
                      </span>
                    </div>
                  </div>
                )}
              </Link>
            );
          })}
        </section>

        {/* Right Column: Community Me Too + GreenCare Highlight */}
        <aside className="lg:col-span-5 flex flex-col gap-gutter-lg">
          {communityIssue && (
            <section className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-headline-md text-on-surface">
                  Nearby on campus
                </h2>
                <span className="text-body-sm text-on-surface-variant">
                  Support with Me Too
                </span>
              </div>

              <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
                <header className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <h3 className="font-headline text-headline-sm text-on-surface">
                      {communityIssue.title}
                    </h3>
                    <p className="text-body-sm text-on-surface-variant">
                      {communityIssue.building} • {communityIssue.area}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-coral-urgent text-on-coral-urgent text-label-md shrink-0">
                    <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{communityIssue.category}</span>
                  </span>
                </header>
                <p className="text-body-md text-on-surface-variant">
                  {communityIssue.description}
                </p>
                <footer className="flex items-center justify-between pt-gutter-sm border-t border-surface-container-high">
                  <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                    {communityIssue.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleMeToo(communityIssue.id).catch(() => {})}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-label-md transition-colors duration-120 ${
                      communityIssue.supportedByMe
                        ? 'bg-primary text-on-primary'
                        : 'bg-secondary-container text-on-secondary-container hover:bg-surface-variant'
                    }`}
                  >
                    <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                    <span>Me Too ({communityIssue.supporters})</span>
                  </button>
                </footer>
              </article>
            </section>
          )}

          <article className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-2">
              <Trees className="w-5 h-5 text-primary" aria-hidden="true" />
              <h3 className="font-headline text-headline-sm text-on-surface">
                Campus highlight
              </h3>
            </div>
            <p className="text-body-md text-on-surface-variant">
              Green Points (+20 pts) are awarded once per verified,
              non-duplicate report.
            </p>
            <span className="text-label-md text-primary">
              GreenCare • Demo highlight
            </span>
          </article>
        </aside>
      </div>

      {/* Interactive LBRCE Campus Issue Map */}
      <CampusMap
        issues={mapIssues}
        role="student"
        mode="view"
        title="Interactive LBRCE Campus Map"
        subtitle="Click any marker to see active or resolved sustainability issues"
        showFullMapLink
      />
    </PortalLayout>
  );
}

export default StudentOverviewPage;
