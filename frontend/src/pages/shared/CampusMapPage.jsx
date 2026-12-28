import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Building2, Compass, Info } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import MaintenanceLayout from '../../layouts/MaintenanceLayout.jsx';
import CampusMap from '../../components/common/CampusMap.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';
import { LBRCE_LOCATIONS, resolveLocationToBlock } from '../../data/seedData.js';

const ROLE_SUBTITLE = {
  student: 'Explore live sustainability reports across LBRCE blocks and click any marker to inspect status.',
  faculty: 'Monitor reported environmental issues and track current resolution progress across campus.',
  admin: 'Monitor all live issue markers, recurring blocks, and verified resolutions across LBRCE.',
  maintenance: 'Inspect your assigned tasks on the LBRCE master plan and open full work details.',
};

function getIssueDetailPath(role, issueId) {
  if (role === 'admin') return `/admin/issues/${issueId}`;
  if (role === 'maintenance') return `/maintenance/tasks/${issueId}`;
  return `/student/reports/${issueId}`;
}

function CampusMapPage() {
  const { currentUser, mapIssues, dataLoading, refreshData } = useGreenCampus();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryLocation = searchParams.get('location') || '';

  const [selectedLocation, setSelectedLocation] = useState(queryLocation);
  const role = currentUser?.role || 'student';

  useEffect(() => {
    if (queryLocation) {
      setSelectedLocation(queryLocation);
    }
  }, [queryLocation]);

  const countsByLocation = useMemo(() => {
    const map = {};
    for (const issue of mapIssues) {
      if (issue.status === 'Duplicate Confirmed') continue;
      const resolved = resolveLocationToBlock(issue.building);
      const key = resolved?.locationName || (issue.building || '').trim();
      if (!key) continue;
      if (!map[key]) map[key] = { active: 0, resolved: 0, items: [] };
      if (String(issue.status || '').toLowerCase() === 'resolved') map[key].resolved += 1;
      else map[key].active += 1;
      map[key].items.push(issue);
    }
    return map;
  }, [mapIssues]);

  const legacyLocations = useMemo(() => {
    const known = new Set(LBRCE_LOCATIONS.map((l) => l.name));
    return Object.keys(countsByLocation).filter((loc) => !known.has(loc));
  }, [countsByLocation]);

  const isSelectedLegacy =
    Boolean(selectedLocation) && !LBRCE_LOCATIONS.some((l) => l.name === selectedLocation);

  function handleSelectLocation(name) {
    setSelectedLocation(name);
    if (name) {
      setSearchParams({ location: name }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }

  const content = (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-primary">
            <Compass className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-label-md">Lakireddy Bali Reddy College of Engineering</span>
          </div>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Interactive Campus Map
          </h1>
          <p className="text-body-md text-on-surface-variant">
            {ROLE_SUBTITLE[role] || ROLE_SUBTITLE.student}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => refreshData()}
            className="px-4 py-2.5 rounded-full bg-surface-container-lowest border border-outline-variant text-label-md text-on-surface hover:bg-surface-container-low"
          >
            {dataLoading ? 'Refreshing…' : 'Refresh Markers'}
          </button>
          {(role === 'student' || role === 'faculty' || role === 'admin') && (
            <Link
              to="/report"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors duration-120"
            >
              Report an Issue
            </Link>
          )}
        </div>
      </header>

      {/* Main Interactive Map with Live MongoDB Coordinate Markers */}
      <CampusMap
        issues={mapIssues}
        role={role}
        mode="view"
        selectedLocation={
          resolveLocationToBlock(selectedLocation)?.locationName ||
          (isSelectedLegacy ? '' : selectedLocation)
        }
        highlightLocation={
          resolveLocationToBlock(selectedLocation)?.locationName ||
          (isSelectedLegacy ? '' : selectedLocation)
        }
        onSelectLocation={handleSelectLocation}
        title="LBRCE Campus Master Plan"
        subtitle="Markers stay anchored to each building while zooming, panning, and resizing"
        showPopup
      />

      {/* Campus Zones Directory + Legacy Records */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-surface-container-high">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
              <h2 className="font-headline text-headline-sm text-on-surface">
                LBRCE Campus Zones
              </h2>
            </div>
            <span className="text-body-sm text-on-surface-variant tabular-nums">
              {LBRCE_LOCATIONS.length} mapped locations
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {LBRCE_LOCATIONS.map((loc) => {
              const stats = countsByLocation[loc.name] || { active: 0, resolved: 0 };
              const isSelected = selectedLocation === loc.name;
              return (
                <button
                  key={loc.name}
                  type="button"
                  onClick={() => handleSelectLocation(loc.name)}
                  className={`text-left px-3 py-2.5 rounded-md border transition-colors duration-120 flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'border-primary bg-secondary-container/70'
                      : 'border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low'
                  }`}
                >
                  <div className="flex flex-col min-w-0">
                    <span className="text-label-md text-on-surface truncate">
                      {loc.name}
                    </span>
                    <span className="text-body-sm text-on-surface-variant truncate">
                      {loc.road}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {stats.active > 0 ? (
                      <span className="px-2 py-0.5 rounded-full font-mono text-label-sm bg-amber-pending text-on-amber-pending tabular-nums">
                        {stats.active} active
                      </span>
                    ) : stats.resolved > 0 ? (
                      <span className="px-2 py-0.5 rounded-full font-mono text-label-sm bg-mint-positive text-on-mint-positive tabular-nums">
                        {stats.resolved} resolved
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full font-mono text-label-sm bg-surface-container text-on-surface-variant tabular-nums">
                        Clear
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
          <section className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-1.5 text-body-sm text-on-surface-variant">
            <div className="flex items-center gap-1.5 text-label-md text-on-surface">
              <Info className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>Signboard road guide</span>
            </div>
            <span>
              <strong>North Road:</strong> Block V, Block IV, Labs (ASE, CE &amp; ECE Seminar Hall), Girls Hostel
            </span>
            <span>
              <strong>South Road:</strong> Cafeteria 1, Guest Rooms, Block I, Block II, Block III, Labs (Mechanical &amp; CIIE), Cafeteria 2
            </span>
          </section>

          {legacyLocations.length > 0 && (
            <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-2">
              <h3 className="font-headline text-headline-sm text-on-surface">
                Unmapped Earlier Reports
              </h3>
              <p className="text-body-sm text-on-surface-variant">
                Records submitted before LBRCE signboard locations were adopted (not pinned to unrelated blocks):
              </p>
              <div className="flex flex-col gap-2">
                {legacyLocations.map((loc) =>
                  countsByLocation[loc].items.map((issue) => (
                    <Link
                      key={issue.id}
                      to={getIssueDetailPath(role, issue.id)}
                      className="p-2.5 rounded-md border border-outline-variant bg-surface-container-low hover:border-primary flex items-start justify-between gap-2 transition-colors duration-120"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="font-mono text-body-sm text-on-surface-variant tabular-nums">
                          {issue.id} • {loc}
                        </span>
                        <span className="text-label-md text-on-surface truncate">
                          {issue.title}
                        </span>
                      </div>
                      <StatusBadge status={issue.status} />
                    </Link>
                  ))
                )}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );

  if (role === 'maintenance') {
    return (
      <MaintenanceLayout title="Campus Map" subtitle="Interactive LBRCE Plan" maxWidth="max-w-7xl">
        {content}
      </MaintenanceLayout>
    );
  }

  return <PortalLayout maxWidth="max-w-7xl">{content}</PortalLayout>;
}

export default CampusMapPage;
