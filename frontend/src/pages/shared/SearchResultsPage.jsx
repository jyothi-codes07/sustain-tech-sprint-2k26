import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { getHomePathForRole, useGreenCampus } from '../../context/GreenCampusContext.jsx';
import { EmptyState } from '../../components/ui/FeedbackStates.jsx';

function SearchResultsPage() {
  const { currentUser, issues } = useGreenCampus();
  const [query, setQuery] = useState('Science Hall');

  const backPath = currentUser ? getHomePathForRole(currentUser.role) : '/';

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const issueMatches = issues.filter((i) =>
      !q
        ? true
        : `${i.id} ${i.title} ${i.building} ${i.area} ${i.category} ${i.status}`
            .toLowerCase()
            .includes(q)
    );
    const showBuildingSummary = !q || 'science hall building profile csi 85'.includes(q);
    return { issueMatches, showBuildingSummary };
  }, [issues, query]);

  const totalCount =
    results.issueMatches.length + (results.showBuildingSummary ? 1 : 0);

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <div className="max-w-4xl mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg">
        <header className="flex flex-col gap-gutter-md pb-gutter-md border-b border-outline-variant">
          <Link
            to={backPath}
            className="inline-flex items-center gap-1.5 text-label-md text-primary hover:underline w-fit"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Overview</span>
          </Link>

          <div className="relative flex items-center">
            <Search
              className="w-5 h-5 absolute left-4 text-on-surface-variant"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search campus sustainability"
              placeholder="Search by tracking ID, building, category, or issue..."
              className="w-full pl-11 pr-4 py-3 rounded-full bg-surface-container-lowest border border-outline-variant text-body-lg text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </div>

          <h1 className="font-headline text-headline-md text-on-surface">
            {totalCount} result{totalCount === 1 ? '' : 's'}
            {query.trim() ? ` for "${query.trim()}"` : ''}
          </h1>
        </header>

        {totalCount === 0 ? (
          <EmptyState
            title="No matching campus records"
            description="Try searching for a building name like Science Hall, or a tracking ID such as GC-2048."
            actionLabel="Show All"
            onAction={() => setQuery('')}
          />
        ) : (
          <section className="flex flex-col gap-gutter-md">
            {results.issueMatches.map((issue) => {
              const target =
                currentUser?.role === 'admin'
                  ? `/admin/issues/${issue.id}`
                  : currentUser?.role === 'maintenance'
                  ? `/maintenance/tasks/${issue.id}`
                  : `/student/reports/${issue.id}`;
              return (
                <article
                  key={issue.id}
                  className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-mono text-mono-md text-on-surface-variant">
                      {issue.id} • Report
                    </span>
                    <h2 className="font-headline text-headline-sm text-on-surface">
                      {issue.title}
                    </h2>
                    <p className="text-body-sm text-on-surface-variant">
                      {issue.building}, {issue.area} • {issue.status}
                    </p>
                  </div>
                  <Link
                    to={target}
                    className="px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant text-label-md text-on-surface hover:bg-surface-container w-fit"
                  >
                    Open
                  </Link>
                </article>
              );
            })}

            {results.showBuildingSummary && (
              <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-mono-md text-primary">
                    Building Profile • CSI 85/100 (Demo)
                  </span>
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    Science Hall Sustainability Summary
                  </h2>
                  <p className="text-body-sm text-on-surface-variant">
                    7 water reports this term • Preventive valve audit scheduled
                  </p>
                </div>
                <Link
                  to={currentUser?.role === 'admin' ? '/admin/intelligence' : '/student/impact'}
                  className="px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant text-label-md text-on-surface hover:bg-surface-container w-fit"
                >
                  View
                </Link>
              </article>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default SearchResultsPage;
