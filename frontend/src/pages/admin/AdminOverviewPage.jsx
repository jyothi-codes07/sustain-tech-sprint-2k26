import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, ShieldCheck, Sparkles } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import CampusMap from '../../components/common/CampusMap.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { ConfirmDialog } from '../../components/ui/FeedbackStates.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';

function AdminOverviewPage() {
  const { issues, mapIssues, analytics, verifyIssue, dataLoading, error, refreshData } = useGreenCampus();
  const [tab, setTab] = useState('all');
  const [confirmIssue, setConfirmIssue] = useState(null);

  const metrics = useMemo(() => {
    const total = analytics?.total ?? issues.length;
    const pending = analytics?.pending ?? issues.filter((i) => i.status === 'Pending').length;
    const awaiting =
      analytics?.awaitingVerification ??
      issues.filter((i) => i.status === 'Awaiting Verification').length;
    const resolved = analytics?.resolved ?? issues.filter((i) => i.status === 'Resolved').length;
    const resolutionRate = analytics?.resolutionRate;
    return { total, pending, awaiting, resolved, resolutionRate };
  }, [issues, analytics]);

  const queueRows = useMemo(() => {
    const filtered = issues.filter((item) => {
      if (tab === 'pending') return item.status === 'Pending' || item.status === 'Assigned';
      if (tab === 'verify') return item.status === 'Awaiting Verification';
      return item.status !== 'Resolved' && item.status !== 'Duplicate Confirmed';
    });
    return filtered.slice(0, 6);
  }, [issues, tab]);

  return (
    <PortalLayout maxWidth="max-w-7xl">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Campus Operations Overview
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Review incoming reports, verify completed maintenance, and monitor
            live MongoDB operational metrics.
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => refreshData()}
            className="px-4 py-2.5 rounded-full bg-surface-container-lowest border border-outline-variant text-label-md text-on-surface hover:bg-surface-container-low"
          >
            {dataLoading ? 'Refreshing…' : 'Refresh'}
          </button>
          <button
            type="button"
            onClick={() => setTab('verify')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-lowest border border-outline-variant text-label-lg text-on-surface hover:bg-surface-container-low"
          >
            <ShieldCheck className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>{metrics.awaiting} Awaiting Verification</span>
          </button>
        </div>
      </header>

      {error && (
        <div className="p-3.5 rounded-md bg-coral-urgent text-on-coral-urgent text-body-sm">
          {error}
        </div>
      )}

      {/* Top KPI Strip */}
      <section aria-label="Operational metrics" className="grid grid-cols-2 lg:grid-cols-5 gap-gutter-md">
        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">Total tracked</span>
          <span className="font-headline text-headline-lg text-on-surface tabular-nums">
            {metrics.total}
          </span>
          <span className="text-body-sm text-on-surface-variant">MongoDB records</span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">Pending review</span>
          <span className="font-headline text-headline-lg text-on-amber-pending tabular-nums">
            {metrics.pending}
          </span>
          <span className="text-body-sm text-on-surface-variant">Awaiting assignment</span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">Resolved</span>
          <span className="font-headline text-headline-lg text-primary tabular-nums">
            {metrics.resolved}
          </span>
          <span className="text-body-sm text-on-surface-variant">Admin-verified</span>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">Resolution rate</span>
          <span className="font-headline text-headline-lg text-on-surface tabular-nums">
            {metrics.resolutionRate !== null && metrics.resolutionRate !== undefined
              ? `${metrics.resolutionRate}%`
              : '—'}
          </span>
          <span className="text-body-sm text-on-surface-variant">Resolved ÷ eligible</span>
        </article>

        <article className="col-span-2 lg:col-span-1 bg-primary text-on-primary rounded-lg p-gutter-md flex flex-col gap-1">
          <span className="text-label-md text-on-primary-container">Awaiting verify</span>
          <span className="font-headline text-headline-lg tabular-nums">{metrics.awaiting}</span>
          <span className="text-body-sm text-on-primary-container">Admin approval queue</span>
        </article>
      </section>

      {/* Main Operational Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left 8 cols: Action Queue */}
        <section className="lg:col-span-8 flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">
              Action Queue &amp; EcoSignal Triage
            </h2>
            <div className="flex items-center gap-1.5 overflow-x-auto" role="tablist" aria-label="Filter queue">
              {[
                { key: 'all', label: 'All Open' },
                { key: 'pending', label: 'Pending / Assign' },
                { key: 'verify', label: `Verify (${metrics.awaiting})` },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.key}
                  onClick={() => setTab(t.key)}
                  className={`px-3 py-1.5 rounded-full text-label-md whitespace-nowrap transition-colors duration-120 ${
                    tab === t.key
                      ? 'bg-secondary-container text-on-secondary-container'
                      : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full overflow-x-auto bg-surface-container-lowest border border-outline-variant rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low">
                  <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
                    Report &amp; Location
                  </th>
                  <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
                    EcoSignal Suggestion
                  </th>
                  <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant text-right">
                    Decision
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high">
                {queueRows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-surface-container-low transition-colors duration-120"
                  >
                    <td className="px-4 py-3.5">
                      <Link to={`/admin/issues/${row.id}`} className="flex flex-col hover:underline">
                        <span className="text-label-lg text-on-surface">{row.title}</span>
                        <span className="text-body-sm text-on-surface-variant">
                          {row.id} • {row.building} • {row.supporters} Me Too
                        </span>
                        {row.duplicateStatus === 'pending_review' && row.possibleDuplicateOf && (
                          <span className="text-body-sm font-medium text-on-amber-pending">
                            Possible duplicate of {row.possibleDuplicateOf}
                          </span>
                        )}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5 text-body-sm text-on-surface">
                        {row.status === 'Awaiting Verification' ? (
                          <>
                            <Camera className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                            <span>Evidence ready</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                            <span>{row.ecoSuggestion?.priority || row.priority} • Advisory</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {row.status === 'Awaiting Verification' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/admin/issues/${row.id}/verify`}
                            className="px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-label-md text-on-surface hover:bg-surface-container"
                          >
                            Review
                          </Link>
                          <button
                            type="button"
                            onClick={() => setConfirmIssue(row)}
                            className="px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container text-label-md hover:bg-surface-variant whitespace-nowrap"
                          >
                            Verify
                          </button>
                        </div>
                      ) : (
                        <Link
                          to={`/admin/issues/${row.id}/assign`}
                          className="inline-block px-3 py-1.5 rounded-full bg-primary text-on-primary text-label-md hover:bg-primary-container whitespace-nowrap"
                        >
                          {row.assignedTo ? 'Reassign' : 'Assign Staff'}
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right 4 cols: SDG Alignment + Recurring Hotspots */}
        <aside className="lg:col-span-4 flex flex-col gap-gutter-lg">
          <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface">
                SDG Alignment
              </h2>
              <Link to="/admin/intelligence" className="text-body-sm text-primary hover:underline">
                Details
              </Link>
            </div>
            <div className="flex flex-col gap-2.5">
              {[
                { key: 'Water', label: 'SDG 6 • Water' },
                { key: 'Electricity', label: 'SDG 7 • Energy' },
                { key: 'Waste', label: 'SDG 12 • Waste' },
                { key: 'GreenCare', label: 'SDG 11/13 • GreenCare' },
              ].map((cat) => {
                const count = analytics?.byCategory?.[cat.key] ?? 0;
                const total = Math.max(1, analytics?.total ?? 1);
                const pct = Math.round((count / total) * 100);
                return (
                  <div key={cat.key} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-body-sm">
                      <span className="text-on-surface">{cat.label}</span>
                      <span className="font-mono text-mono-md text-primary tabular-nums">
                        {count}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-surface-container-high overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${count > 0 ? Math.max(8, pct) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Recurring hotspots
            </h2>
            {analytics?.hotspots?.length > 0 ? (
              <ul className="flex flex-col gap-gutter-sm">
                {analytics.hotspots.map((spot) => (
                  <li key={`${spot.building}-${spot.category}`}>
                    <Link
                      to={`/campus-map?location=${encodeURIComponent(spot.building)}`}
                      className="flex items-center justify-between p-2.5 rounded-md bg-surface-container-low hover:bg-secondary-container/50 gap-2 transition-colors duration-120"
                    >
                      <span className="text-body-md text-on-surface">
                        {spot.building} ({spot.category})
                      </span>
                      <span className="font-mono text-mono-md text-on-coral-urgent bg-coral-urgent px-2 py-0.5 rounded-full tabular-nums shrink-0">
                        {spot.count} reports
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-body-sm text-on-surface-variant">
                No recurring hotspots yet (requires 2+ reports in the same
                building and category).
              </p>
            )}
          </section>
        </aside>
      </div>

      {/* Interactive Live Campus Issue Map for Administrators */}
      <CampusMap
        issues={mapIssues}
        role="admin"
        mode="view"
        title="Live Campus Issue Map"
        subtitle="Click any block marker to inspect active reports, assigned staff, and resolved records"
        showFullMapLink
      />

      <ConfirmDialog
        open={Boolean(confirmIssue)}
        title={confirmIssue ? `Verify & Resolve ${confirmIssue.id}?` : ''}
        description={
          confirmIssue
            ? `Confirming resolution will close "${confirmIssue.title}" and notify ${confirmIssue.reportedBy}.`
            : ''
        }
        confirmLabel="Confirm Resolution"
        onCancel={() => setConfirmIssue(null)}
        onConfirm={async () => {
          const target = confirmIssue;
          setConfirmIssue(null);
          await verifyIssue(target.id, {
            decision: 'resolved',
            note: 'Verified and approved from Admin Overview.',
          });
        }}
      />
    </PortalLayout>
  );
}

export default AdminOverviewPage;
