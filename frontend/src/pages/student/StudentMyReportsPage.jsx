import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Search } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { EmptyState } from '../../components/ui/FeedbackStates.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';

function StudentMyReportsPage() {
  const { currentUser, issues } = useGreenCampus();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const myReports = useMemo(() => {
    const owner = currentUser?.name;
    return issues.filter(
      (i) => i.reportedBy === owner || i.reportedById === currentUser?.id
    );
  }, [issues, currentUser]);

  const activeCount = myReports.filter((i) => i.status !== 'Resolved').length;
  const resolvedCount = myReports.filter((i) => i.status === 'Resolved').length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return myReports.filter((r) => {
      const matchesGroup =
        filter === 'all' ||
        (filter === 'active' && r.status !== 'Resolved') ||
        (filter === 'resolved' && r.status === 'Resolved');
      const matchesQuery =
        !q ||
        `${r.id} ${r.title} ${r.building} ${r.category} ${r.area}`
          .toLowerCase()
          .includes(q);
      return matchesGroup && matchesQuery;
    });
  }, [myReports, filter, query]);

  return (
    <PortalLayout>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            My Reports
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Track every environmental issue you have reported across campus.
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

      {/* Search & Filter */}
      <section aria-label="Search and filter reports" className="flex flex-col md:flex-row gap-gutter-md items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md flex items-center">
          <Search
            className="w-4 h-4 absolute left-3.5 text-on-surface-variant"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by ID, building, or issue..."
            className="w-full pl-10 pr-3.5 py-2.5 rounded-full bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto" role="tablist" aria-label="Status filter">
          {[
            { key: 'all', label: `All (${myReports.length})` },
            { key: 'active', label: `Active (${activeCount})` },
            { key: 'resolved', label: `Resolved (${resolvedCount})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-3.5 py-1.5 rounded-full text-label-md whitespace-nowrap transition-colors duration-120 ${
                filter === tab.key
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Reports List */}
      <section className="flex flex-col gap-gutter-md">
        {filtered.length === 0 ? (
          <EmptyState
            title="No matching reports found"
            description="Try clearing your search or status filter to view all submitted reports."
            actionLabel="Clear Filters"
            onAction={() => {
              setFilter('all');
              setQuery('');
            }}
          />
        ) : (
          filtered.map((report) => (
            <article
              key={report.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md hover:border-primary transition-colors duration-120"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                    {report.id}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    • {report.category} • {report.createdAt}
                  </span>
                </div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {report.title}
                </h2>
                <p className="text-body-sm text-on-surface-variant">
                  {report.building}, {report.area}
                  {report.assignedTo ? ` • Assigned to ${report.assignedTo}` : ' • Queued for admin review'}
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm shrink-0">
                <StatusBadge status={report.status} />
                <Link
                  to={`/student/reports/${report.id}`}
                  className="px-4 py-2 rounded-full bg-surface-container-lowest border border-outline-variant text-label-md text-on-surface hover:bg-surface-container-low whitespace-nowrap"
                >
                  View Details
                </Link>
              </div>
            </article>
          ))
        )}
      </section>
    </PortalLayout>
  );
}

export default StudentMyReportsPage;
