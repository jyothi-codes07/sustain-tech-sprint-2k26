import { Link } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import CampusMap from '../../components/common/CampusMap.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';

function FacultyOverviewPage() {
  const { currentUser, issues, mapIssues } = useGreenCampus();
  const displayName = currentUser?.name || 'Prof. Patel';
  const shortName = displayName.includes('Patel') ? 'Prof. Patel' : displayName;

  const facultyReports = issues.filter(
    (i) => i.reportedById === currentUser?.id || i.reportedBy === currentUser?.name
  );
  const awaitingCount = facultyReports.filter(
    (i) => i.status === 'Awaiting Verification'
  ).length;
  const resolvedCount = facultyReports.filter((i) => i.status === 'Resolved').length;

  return (
    <PortalLayout>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Welcome, {shortName}
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Monitor lab &amp; lecture hall sustainability and track your
            submitted reports.
          </p>
        </div>
        <Link
          to="/report"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors duration-120 shrink-0"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          <span>Report an Issue</span>
        </Link>
      </header>

      {/* Focused Faculty Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            My submitted reports
          </span>
          <span className="font-headline text-headline-lg text-on-surface tabular-nums">
            {facultyReports.length}
          </span>
          <span className="text-body-sm text-on-surface-variant">
            {awaitingCount} awaiting verification, {resolvedCount} resolved
          </span>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            Science Hall CSI
          </span>
          <span className="font-headline text-headline-lg text-primary tabular-nums">
            85 / 100
          </span>
          <span className="text-body-sm text-on-surface-variant">
            Demo building indicator
          </span>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            Campus SDG Focus
          </span>
          <span className="font-headline text-headline-lg text-on-surface tabular-nums">
            SDG 7 &amp; 12
          </span>
          <span className="text-body-sm text-on-surface-variant">
            Energy &amp; Lab Waste
          </span>
        </article>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              Recent updates on your reports
            </h2>
            <Link
              to="/faculty/reports"
              className="text-label-lg text-primary hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {facultyReports.slice(0, 3).map((report) => (
              <Link
                key={report.id}
                to={`/student/reports/${report.id}`}
                className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant hover:border-primary flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors duration-120"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-label-lg text-on-surface truncate">
                    {report.title}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    {report.id} • {report.completionNote || `${report.building}, ${report.area}`}
                  </span>
                </div>
                <StatusBadge status={report.status} />
              </Link>
            ))}
          </div>
        </section>

        <aside className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Campus sustainability activities
          </h2>
          <p className="text-body-md text-on-surface-variant text-balance">
            Join the Green Labs Checklist review for Science Hall this Thursday
            at 2:00 PM in Room 105.
          </p>
          <span className="text-label-md text-primary pt-1">
            Faculty Sustainability Working Group
          </span>
        </aside>
      </div>
      {/* Interactive Campus Map for Faculty */}
      <CampusMap
        issues={mapIssues}
        role="faculty"
        mode="view"
        title="Interactive LBRCE Campus Map"
        subtitle="View live reported issues and resolution status across campus blocks"
        showFullMapLink
      />
    </PortalLayout>
  );
}

export default FacultyOverviewPage;
