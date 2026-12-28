import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge.jsx';
import { EmptyState } from '../../components/ui/FeedbackStates.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';

const PAGE_SIZE = 7;

function AdminIssuesPage() {
  const { issues } = useGreenCampus();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return issues.filter((item) => {
      const matchQ =
        !q ||
        `${item.id} ${item.title} ${item.building} ${item.area}`
          .toLowerCase()
          .includes(q);
      const matchCat = catFilter === 'all' || item.category === catFilter;
      const matchStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchPriority = priorityFilter === 'all' || item.priority === priorityFilter;
      return matchQ && matchCat && matchStatus && matchPriority;
    });
  }, [issues, query, catFilter, statusFilter, priorityFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <PortalLayout maxWidth="max-w-7xl">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Issue Management
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Search, filter, prioritize, and route campus environmental reports.
          </p>
        </div>
        <span className="text-body-sm text-on-surface-variant tabular-nums">
          Showing {filtered.length} of {issues.length} reports
        </span>
      </header>

      {/* Filter Toolbar */}
      <section
        aria-label="Filter reports"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm"
      >
        <div className="relative flex items-center">
          <Search
            className="w-4 h-4 absolute left-3 text-on-surface-variant"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search ID, title, building..."
            className="w-full pl-9 pr-3 py-2 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
          />
        </div>

        <select
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
          className="w-full px-3 py-2 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
        >
          <option value="all">All Categories</option>
          <option value="Water">Water Wastage</option>
          <option value="Electricity">Electricity</option>
          <option value="Waste">Waste &amp; Segregation</option>
          <option value="GreenCare">GreenCare</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
          className="w-full px-3 py-2 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Assigned">Assigned</option>
          <option value="In Progress">In Progress</option>
          <option value="Awaiting Verification">Awaiting Verification</option>
          <option value="Rework Required">Rework Required</option>
          <option value="Unable to Complete">Unable to Complete</option>
          <option value="Duplicate Confirmed">Duplicate Confirmed</option>
          <option value="Resolved">Resolved</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => {
            setPriorityFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by priority"
          className="w-full px-3 py-2 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
        >
          <option value="all">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </section>

      {pageRows.length === 0 ? (
        <EmptyState
          title="No reports match those filters"
          description="Adjust your search term or filter dropdowns to see campus reports."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setCatFilter('all');
            setStatusFilter('all');
            setPriorityFilter('all');
            setPage(1);
          }}
        />
      ) : (
        <div className="w-full overflow-x-auto bg-surface-container-lowest border border-outline-variant rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low">
                <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
                  ID
                </th>
                <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
                  Issue &amp; Location
                </th>
                <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
                  Category
                </th>
                <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
                  Priority
                </th>
                <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high">
              {pageRows.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-surface-container-low transition-colors duration-120"
                >
                  <td className="px-4 py-3.5 font-mono text-mono-md text-on-surface-variant tabular-nums">
                    {item.id}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col">
                      <Link
                        to={`/admin/issues/${item.id}`}
                        className="text-label-lg text-on-surface hover:underline"
                      >
                        {item.title}
                      </Link>
                      <span className="text-body-sm text-on-surface-variant">
                        {item.building} • {item.area} • {item.createdAt}
                      </span>
                      {item.duplicateStatus === 'pending_review' && item.possibleDuplicateOf && (
                        <span className="text-body-sm font-medium text-on-amber-pending">
                          Possible duplicate of {item.possibleDuplicateOf} (needs review)
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-body-sm text-on-surface-variant">
                    {item.category}
                  </td>
                  <td className="px-4 py-3.5">
                    <PriorityBadge priority={item.priority} />
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    {item.status === 'Pending' ? (
                      <Link
                        to={`/admin/issues/${item.id}/assign`}
                        className="text-label-md text-primary hover:underline"
                      >
                        Assign
                      </Link>
                    ) : item.status === 'Awaiting Verification' ? (
                      <Link
                        to={`/admin/issues/${item.id}/verify`}
                        className="text-label-md text-primary hover:underline"
                      >
                        Verify
                      </Link>
                    ) : (
                      <Link
                        to={`/admin/issues/${item.id}`}
                        className="text-label-md text-primary hover:underline"
                      >
                        Inspect
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <nav aria-label="Pagination" className="flex items-center justify-between pt-2">
        <span className="text-body-sm text-on-surface-variant tabular-nums">
          Page {safePage} of {totalPages}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3.5 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-label-md text-on-surface disabled:opacity-50"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3.5 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-label-md text-on-surface disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </nav>
    </PortalLayout>
  );
}

export default AdminIssuesPage;
