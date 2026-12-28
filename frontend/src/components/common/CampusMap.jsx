import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Droplets,
  Leaf,
  MapPin,
  Maximize2,
  Minimize2,
  Move,
  RotateCcw,
  Trash2,
  UserCheck,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { LBRCE_LOCATIONS, resolveLocationToBlock } from '../../data/seedData.js';
import { PriorityBadge, StatusBadge } from '../ui/Badge.jsx';

const MAP_IMAGE_SRC = '/assets/lbrce-campus-map.webp';
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.35;

const ACTIVE_STATUSES = new Set([
  'submitted',
  'pending',
  'under review',
  'reviewed',
  'assigned',
  'in progress',
  'work submitted',
  'awaiting verification',
  'rework required',
  'unable to complete',
]);

const RESOLVED_STATUSES = new Set(['resolved', 'verified']);

function classifyIssueStatus(status) {
  const norm = String(status || '').trim().toLowerCase();
  if (norm === 'duplicate confirmed') return 'duplicate';
  if (RESOLVED_STATUSES.has(norm)) return 'resolved';
  if (ACTIVE_STATUSES.has(norm)) return 'active';
  return 'active';
}

export const CATEGORY_STYLE = {
  Water: {
    label: 'Water',
    icon: Droplets,
    bg: 'bg-[#0284c7]',
    text: 'text-white',
    ring: 'ring-[#bae6fd]',
    chip: 'bg-[#e0f2fe] text-[#0369a1]',
  },
  Electricity: {
    label: 'Electricity',
    icon: Zap,
    bg: 'bg-[#d97706]',
    text: 'text-white',
    ring: 'ring-[#fde68a]',
    chip: 'bg-[#fef3c7] text-[#92400e]',
  },
  Waste: {
    label: 'Waste',
    icon: Trash2,
    bg: 'bg-[#dc2626]',
    text: 'text-white',
    ring: 'ring-[#fecaca]',
    chip: 'bg-[#fee2e2] text-[#991b1b]',
  },
  GreenCare: {
    label: 'GreenCare',
    icon: Leaf,
    bg: 'bg-[#004526]',
    text: 'text-white',
    ring: 'ring-[#a7f3d0]',
    chip: 'bg-[#d8f3dc] text-[#004526]',
  },
};

function getIssueDetailPath(role, issueId) {
  if (role === 'admin') return `/admin/issues/${issueId}`;
  if (role === 'maintenance') return `/maintenance/tasks/${issueId}`;
  return `/student/reports/${issueId}`;
}

function formatDate(value) {
  if (!value) return 'Unknown date';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function pickPrimaryCategory(issues) {
  // Prioritize urgent/high issues first, otherwise most frequent category.
  const priorityRank = { Urgent: 0, High: 1, Medium: 2, Low: 3 };
  const sorted = [...issues].sort(
    (a, b) => (priorityRank[a.priority] ?? 9) - (priorityRank[b.priority] ?? 9)
  );
  return sorted[0]?.category || 'Water';
}

/**
 * Fully interactive LBRCE Campus Master Plan viewer & coordinate-overlay map.
 * Markers are placed inside the SAME transformed aspect-[1600/756] stage as the
 * master plan image using normalized percentage (x%, y%) coordinates so pins
 * remain locked to the exact buildings through zoom, pan, fullscreen & resize.
 */
function CampusMap({
  issues = [],
  role = 'student',
  mode = 'view', // 'view' | 'pick'
  selectedLocation = '',
  highlightLocation = '',
  onSelectLocation,
  title = 'Interactive LBRCE Campus Map',
  subtitle = '',
  compact = false,
  showPopup = true,
  initialShowResolved = false,
  showFullMapLink = false,
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showResolved, setShowResolved] = useState(initialShowResolved);
  const [internalSelected, setInternalSelected] = useState(highlightLocation || '');
  const [hoveredName, setHoveredName] = useState('');

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const dragOriginRef = useRef(null);
  const didDragRef = useRef(false);

  const activeSelection = onSelectLocation
    ? selectedLocation || internalSelected
    : internalSelected;

  useEffect(() => {
    if (highlightLocation) {
      setInternalSelected(highlightLocation);
    }
  }, [highlightLocation]);

  useEffect(() => {
    function handleFsChange() {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    }
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Group issues by resolved LBRCE block (handling floor/room suffixes & legacy aliases)
  const groupedByLocation = useMemo(() => {
    const map = {};
    for (const loc of LBRCE_LOCATIONS) {
      map[loc.name] = { active: [], resolved: [] };
    }
    for (const issue of issues) {
      const statusBucket = classifyIssueStatus(issue.status);
      if (statusBucket === 'duplicate') continue;
      const resolved = resolveLocationToBlock(issue.building);
      if (!resolved || !map[resolved.locationName]) continue;
      const enriched = {
        ...issue,
        _mappedFromAlias: resolved.isAlias ? resolved.originalLabel : null,
      };
      if (statusBucket === 'resolved') {
        map[resolved.locationName].resolved.push(enriched);
      } else {
        map[resolved.locationName].active.push(enriched);
      }
    }
    return map;
  }, [issues]);

  const activeBlockMeta = LBRCE_LOCATIONS.find((l) => l.name === activeSelection) || null;
  const activeBlockIssues = activeBlockMeta
    ? groupedByLocation[activeBlockMeta.name] || { active: [], resolved: [] }
    : { active: [], resolved: [] };

  const totalActiveOnMap = useMemo(
    () => Object.values(groupedByLocation).reduce((sum, g) => sum + g.active.length, 0),
    [groupedByLocation]
  );

  const totalResolvedOnMap = useMemo(
    () => Object.values(groupedByLocation).reduce((sum, g) => sum + g.resolved.length, 0),
    [groupedByLocation]
  );

  function clampPan(nextX, nextY, nextZoom) {
    if (nextZoom <= 1) return { x: 0, y: 0 };
    const rect = canvasRef.current?.getBoundingClientRect();
    const w = rect?.width || 900;
    const h = rect?.height || 425;
    const maxX = Math.max(80, ((nextZoom - 1) * w) / 2 + 40);
    const maxY = Math.max(60, ((nextZoom - 1) * h) / 2 + 40);
    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    };
  }

  function applyZoom(targetZoom) {
    const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(targetZoom.toFixed(2))));
    setZoom(clamped);
    setPan((prev) => clampPan(prev.x, prev.y, clamped));
  }

  function handleReset() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  function handleWheel(e) {
    e.preventDefault();
    const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
    applyZoom(zoom + delta);
  }

  async function handleToggleFullscreen() {
    try {
      if (document.fullscreenElement === containerRef.current) {
        await document.exitFullscreen();
      } else if (containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      // Fullscreen may be disallowed by browser settings.
    }
  }

  function handlePointerDown(e) {
    if (e.target.closest('[data-map-marker="true"]')) return;
    if (zoom <= 1) return;
    didDragRef.current = false;
    setIsDragging(true);
    dragOriginRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originPanX: pan.x,
      originPanY: pan.y,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }

  function handlePointerMove(e) {
    if (!isDragging || !dragOriginRef.current) return;
    const dx = e.clientX - dragOriginRef.current.startX;
    const dy = e.clientY - dragOriginRef.current.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      didDragRef.current = true;
    }
    setPan(
      clampPan(
        dragOriginRef.current.originPanX + dx,
        dragOriginRef.current.originPanY + dy,
        zoom
      )
    );
  }

  function handlePointerUp(e) {
    if (!isDragging) return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    setIsDragging(false);
    dragOriginRef.current = null;
  }

  function handleMarkerClick(e, locName) {
    e.stopPropagation();
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (mode === 'pick') {
      setInternalSelected(locName);
      onSelectLocation?.(locName);
      return;
    }
    const next = activeSelection === locName ? '' : locName;
    setInternalSelected(next);
    onSelectLocation?.(next);
  }

  // Inverse scale keeps pins sharp & prevents overlap when zoomed in deeply.
  const markerScale = Number(Math.max(0.45, 1 / Math.sqrt(zoom)).toFixed(3));

  return (
    <section
      ref={containerRef}
      className={`bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden flex flex-col ${
        isFullscreen ? 'w-screen h-screen rounded-none border-0 bg-surface' : ''
      }`}
    >
      {/* Toolbar */}
      <div className="px-gutter-md py-3 bg-surface-container-low border-b border-outline-variant flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <h2 className="font-headline text-headline-sm text-on-surface truncate">
              {title}
            </h2>
          </div>
          {subtitle && (
            <span className="text-body-sm text-on-surface-variant truncate">
              {subtitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {mode === 'view' && totalResolvedOnMap > 0 && (
            <button
              type="button"
              onClick={() => setShowResolved((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-full text-label-sm border transition-colors duration-120 ${
                showResolved
                  ? 'bg-mint-positive text-on-mint-positive border-primary/30'
                  : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Resolved ({totalResolvedOnMap})</span>
            </button>
          )}

          {showFullMapLink && (
            <Link
              to="/campus-map"
              className="px-3 h-8 inline-flex items-center rounded-full bg-surface-container-lowest border border-outline-variant text-label-sm text-primary hover:bg-secondary-container/50"
            >
              Full Map
            </Link>
          )}

          <button
            type="button"
            onClick={() => applyZoom(zoom - ZOOM_STEP)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container disabled:opacity-40"
          >
            <ZoomOut className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="min-w-[46px] text-center font-mono text-label-sm text-on-surface tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => applyZoom(zoom + ZOOM_STEP)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container disabled:opacity-40"
          >
            <ZoomIn className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset map position"
            className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full bg-surface-container-lowest border border-outline-variant text-label-sm text-on-surface hover:bg-surface-container"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen map view'}
            className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full bg-primary text-on-primary text-label-sm hover:bg-primary-container"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {isFullscreen ? 'Exit' : 'Fullscreen'}
            </span>
          </button>
        </div>
      </div>

      {/* Category Legend */}
      <div className="px-gutter-md py-2 bg-surface-container-lowest border-b border-surface-container-high flex flex-wrap items-center justify-between gap-2 text-body-sm text-on-surface-variant">
        <div className="flex flex-wrap items-center gap-3">
          {Object.entries(CATEGORY_STYLE).map(([key, style]) => {
            const Icon = style.icon;
            return (
              <span key={key} className="inline-flex items-center gap-1">
                <span
                  className={`inline-flex items-center justify-center w-4 h-4 rounded-full ${style.bg} ${style.text}`}
                >
                  <Icon className="w-2.5 h-2.5" aria-hidden="true" />
                </span>
                <span>{style.label}</span>
              </span>
            );
          })}
          {mode === 'view' && (
            <span className="inline-flex items-center gap-1">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-mint-positive text-on-mint-positive border border-primary/40">
                <CheckCircle2 className="w-2.5 h-2.5" aria-hidden="true" />
              </span>
              <span>Resolved</span>
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-label-sm">
          <Move className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
          <span>
            {mode === 'pick'
              ? 'Click a block to select location • Scroll to zoom'
              : `${totalActiveOnMap} active on map • Scroll to zoom${zoom > 1 ? ', drag to pan' : ''}`}
          </span>
        </span>
      </div>

      {/* Map Viewport + Floating/Inline Popup */}
      <div className={`relative flex flex-col lg:flex-row ${isFullscreen ? 'flex-1 min-h-0' : ''}`}>
        <div
          ref={canvasRef}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative flex-1 bg-[#e8ede4] overflow-hidden flex items-center justify-center select-none touch-none ${
            isFullscreen
              ? 'min-h-0'
              : compact
              ? 'min-h-[220px] sm:min-h-[300px]'
              : 'min-h-[260px] sm:min-h-[420px]'
          } ${zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'}`}
        >
          {/* Transformed Stage: image + coordinate overlay share exact same box */}
          <div
            className="relative w-full aspect-[1600/756] max-h-full origin-center transition-transform duration-100 ease-out"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            }}
          >
            <img
              src={MAP_IMAGE_SRC}
              alt="Official Lakireddy Bali Reddy College of Engineering (LBRCE) Campus Master Plan"
              draggable={false}
              className="w-full h-full object-fill block pointer-events-none"
            />

            {/* Coordinate-Based Interactive Overlay */}
            {LBRCE_LOCATIONS.map((loc) => {
              const bucket = groupedByLocation[loc.name] || { active: [], resolved: [] };
              const activeCount = bucket.active.length;
              const resolvedCount = bucket.resolved.length;
              const isSelected = activeSelection === loc.name || highlightLocation === loc.name;
              const isHovered = hoveredName === loc.name;
              const hasActive = activeCount > 0;
              const hasResolvedOnly = !hasActive && showResolved && resolvedCount > 0;
              const primaryCategory = hasActive ? pickPrimaryCategory(bucket.active) : null;
              const uniqueCategories = hasActive
                ? new Set(bucket.active.map((i) => i.category)).size
                : 0;
              const catStyle = primaryCategory
                ? CATEGORY_STYLE[primaryCategory] || CATEGORY_STYLE.Water
                : null;
              const CatIcon = catStyle?.icon || MapPin;

              const hasAssignedToMe =
                role === 'maintenance' && bucket.active.some((i) => i.isAssignedToMe);
              const zIndex = isSelected ? 40 : isHovered ? 35 : hasActive ? 25 : hasResolvedOnly ? 15 : 10;

              return (
                <div
                  key={loc.name}
                  data-map-marker="true"
                  className="absolute"
                  style={{
                    left: `${loc.x}%`,
                    top: `${loc.y}%`,
                    transform: `translate(-50%, -50%) scale(${markerScale})`,
                    zIndex,
                  }}
                >
                  <button
                    type="button"
                    data-map-marker="true"
                    onClick={(e) => handleMarkerClick(e, loc.name)}
                    onMouseEnter={() => setHoveredName(loc.name)}
                    onMouseLeave={() => setHoveredName('')}
                    onFocus={() => setHoveredName(loc.name)}
                    onBlur={() => setHoveredName('')}
                    aria-label={`${loc.name}${
                      hasActive
                        ? `, ${activeCount} active report${activeCount === 1 ? '' : 's'}`
                        : hasResolvedOnly
                        ? `, ${resolvedCount} resolved report${resolvedCount === 1 ? '' : 's'}`
                        : ''
                    }`}
                    className={`group relative flex items-center justify-center rounded-full transition-transform duration-120 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/50 ${
                      hasActive
                        ? `w-7 h-7 sm:w-8 sm:h-8 ${catStyle.bg} ${catStyle.text} border-2 ${
                            hasAssignedToMe ? 'border-[#a7f3d0] ring-2 ring-[#004526]' : 'border-white'
                          } shadow-md hover:scale-110 ${
                            isSelected ? `ring-4 ${catStyle.ring} scale-110` : ''
                          }`
                        : hasResolvedOnly
                        ? `w-6 h-6 sm:w-7 sm:h-7 bg-mint-positive text-on-mint-positive border-2 border-white shadow hover:scale-110 ${
                            isSelected ? 'ring-4 ring-primary/40 scale-110' : ''
                          }`
                        : mode === 'pick'
                        ? `w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 border-white shadow transition-all ${
                            isSelected
                              ? 'bg-primary text-on-primary scale-125 ring-4 ring-primary/35'
                              : 'bg-primary/70 text-white hover:bg-primary hover:scale-110'
                          }`
                        : `w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm transition-all ${
                            isSelected
                              ? 'bg-primary scale-125 ring-4 ring-primary/30'
                              : 'bg-[#7b847d]/70 hover:bg-primary hover:scale-125'
                          }`
                    }`}
                  >
                    {hasActive ? (
                      <>
                        <CatIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                        {activeCount > 1 && (
                          <span
                            className={`absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold leading-none flex items-center justify-center border border-white shadow-sm tabular-nums ${
                              uniqueCategories > 1
                                ? 'bg-[#1b1c19] text-white'
                                : 'bg-white text-[#1b1c19]'
                            }`}
                          >
                            {activeCount}
                          </span>
                        )}
                        {showResolved && resolvedCount > 0 && (
                          <span
                            title={`${resolvedCount} resolved`}
                            className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-mint-positive text-on-mint-positive border border-white flex items-center justify-center"
                          >
                            <CheckCircle2 className="w-2.5 h-2.5" aria-hidden="true" />
                          </span>
                        )}
                      </>
                    ) : hasResolvedOnly ? (
                      <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                    ) : mode === 'pick' ? (
                      <MapPin className="w-3 h-3" aria-hidden="true" />
                    ) : null}
                  </button>

                  {/* Hover / Selected label tooltip */}
                  {(isHovered || isSelected) && (
                    <div
                      className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 whitespace-nowrap px-2 py-0.5 rounded-md bg-[#1b1c19]/90 text-white text-[11px] font-medium shadow-md"
                    >
                      {loc.short}
                      {hasActive
                        ? ` • ${activeCount} active`
                        : hasResolvedOnly
                        ? ` • ${resolvedCount} resolved`
                        : ''}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Marker Detail Popup / Side Panel */}
        {showPopup && mode === 'view' && activeBlockMeta && (
          <aside
            aria-live="polite"
            className={`bg-surface-container-lowest border-t lg:border-t-0 lg:border-l border-outline-variant p-gutter-md flex flex-col gap-gutter-sm shrink-0 overflow-y-auto ${
              isFullscreen
                ? 'w-full lg:w-96 max-h-[45vh] lg:max-h-full'
                : 'w-full lg:w-80 max-h-[380px] lg:max-h-[460px]'
            }`}
          >
            <div className="flex items-start justify-between gap-2 pb-2 border-b border-surface-container-high">
              <div className="flex flex-col min-w-0">
                <span className="text-label-sm text-primary">{activeBlockMeta.road}</span>
                <h3 className="font-headline text-headline-sm text-on-surface leading-tight">
                  {activeBlockMeta.name}
                </h3>
                <span className="text-body-sm text-on-surface-variant">
                  {activeBlockMeta.detail}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close location panel"
                onClick={() => {
                  setInternalSelected('');
                  onSelectLocation?.('');
                }}
                className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-surface-container text-on-surface-variant shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {activeBlockIssues.active.length === 0 &&
            (!showResolved || activeBlockIssues.resolved.length === 0) ? (
              <p className="text-body-sm text-on-surface-variant py-2">
                No {showResolved ? '' : 'active '}reports at this location right now.
              </p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {activeBlockIssues.active.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="text-label-sm text-on-surface-variant">
                      Active reports ({activeBlockIssues.active.length})
                    </span>
                    {activeBlockIssues.active.map((issue) => {
                      const cs = CATEGORY_STYLE[issue.category] || CATEGORY_STYLE.Water;
                      const Icon = cs.icon;
                      const showPriority = role === 'admin' && issue.priority;
                      const showWorker = (role === 'admin' || role === 'maintenance') && issue.assignedTo;
                      const canOpen =
                        role === 'maintenance' ? Boolean(issue.isAssignedToMe) : true;

                      return (
                        <article
                          key={issue.id}
                          className={`p-3 rounded-md border flex flex-col gap-1.5 ${
                            role === 'maintenance' && issue.isAssignedToMe
                              ? 'border-2 border-primary bg-mint-positive/20'
                              : 'border-outline-variant bg-surface-container-low'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${cs.chip}`}
                            >
                              <Icon className="w-3 h-3" aria-hidden="true" />
                              <span>{cs.label}</span>
                            </span>
                            <div className="flex items-center gap-1 flex-wrap justify-end">
                              {showPriority && <PriorityBadge priority={issue.priority} />}
                              <StatusBadge status={issue.status} />
                            </div>
                          </div>

                          {role === 'maintenance' && issue.isAssignedToMe && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-on-primary text-[11px] font-medium w-fit">
                              <UserCheck className="w-3 h-3" aria-hidden="true" />
                              <span>Assigned to you</span>
                            </span>
                          )}

                          <div className="flex flex-col gap-0.5">
                            <span className="font-mono text-body-sm text-on-surface-variant tabular-nums">
                              {issue.id} • {formatDate(issue.createdAt)}
                            </span>
                            <h4 className="text-label-md text-on-surface leading-snug">
                              {issue.title}
                            </h4>
                            <span className="text-body-sm text-on-surface-variant">
                              {activeBlockMeta.name}
                              {issue.area ? ` • ${issue.area}` : ''}
                            </span>
                            {issue.description && (
                              <p className="text-body-sm text-on-surface-variant pt-0.5 leading-snug">
                                {issue.description}
                              </p>
                            )}
                            {issue._mappedFromAlias && (
                              <span className="text-[11px] text-on-surface-variant italic">
                                Original record location: {issue._mappedFromAlias}
                              </span>
                            )}
                          </div>

                          {showWorker && (
                            <span className="inline-flex items-center gap-1 text-body-sm text-primary">
                              <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>Assigned: {issue.assignedTo}</span>
                            </span>
                          )}

                          {role === 'admin' ? (
                            <div className="mt-1 flex items-center gap-1.5">
                              <Link
                                to={`/admin/issues/${issue.id}`}
                                className="flex-1 inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-primary text-on-primary text-label-sm hover:bg-primary-container"
                              >
                                Manage Issue
                              </Link>
                              <Link
                                to={`/admin/issues/${issue.id}/assign`}
                                className="inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-label-sm text-on-surface hover:bg-surface-container"
                              >
                                Assign
                              </Link>
                            </div>
                          ) : canOpen ? (
                            <Link
                              to={getIssueDetailPath(role, issue.id)}
                              className="mt-1 inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-primary text-on-primary text-label-sm hover:bg-primary-container w-full"
                            >
                              {role === 'maintenance' ? 'Open Task Details' : 'View Issue Details'}
                            </Link>
                          ) : (
                            <span className="mt-1 inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-surface-container text-on-surface-variant text-label-sm w-full">
                              {issue.assignedTo
                                ? 'Assigned to another team member'
                                : 'Unassigned — view only'}
                            </span>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}

                {showResolved && activeBlockIssues.resolved.length > 0 && (
                  <div className="flex flex-col gap-2 pt-1">
                    <span className="text-label-sm text-on-surface-variant">
                      Verified &amp; resolved ({activeBlockIssues.resolved.length})
                    </span>
                    {activeBlockIssues.resolved.map((issue) => {
                      const cs = CATEGORY_STYLE[issue.category] || CATEGORY_STYLE.GreenCare;
                      const Icon = cs.icon;
                      const showWorker = (role === 'admin' || role === 'maintenance') && issue.assignedTo;
                      const canOpen =
                        role === 'maintenance' ? Boolean(issue.isAssignedToMe) : true;
                      return (
                        <article
                          key={issue.id}
                          className={`p-3 rounded-md border flex flex-col gap-1 ${
                            role === 'maintenance' && issue.isAssignedToMe
                              ? 'border-2 border-primary bg-mint-positive/40'
                              : 'border-outline-variant bg-mint-positive/30'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${cs.chip}`}
                            >
                              <Icon className="w-3 h-3" aria-hidden="true" />
                              <span>{cs.label}</span>
                            </span>
                            <StatusBadge status={issue.status} />
                          </div>
                          {role === 'maintenance' && issue.isAssignedToMe && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-on-primary text-[11px] font-medium w-fit">
                              <UserCheck className="w-3 h-3" aria-hidden="true" />
                              <span>Assigned to you</span>
                            </span>
                          )}
                          <span className="font-mono text-body-sm text-on-surface-variant tabular-nums">
                            {issue.id} • {formatDate(issue.createdAt)}
                          </span>
                          <span className="text-label-md text-on-surface leading-snug">
                            {issue.title}
                          </span>
                          <span className="text-body-sm text-on-surface-variant">
                            {activeBlockMeta.name}
                            {issue.area ? ` • ${issue.area}` : ''}
                          </span>
                          {issue.description && (
                            <p className="text-body-sm text-on-surface-variant leading-snug">
                              {issue.description}
                            </p>
                          )}
                          {issue._mappedFromAlias && (
                            <span className="text-[11px] text-on-surface-variant italic">
                              Original record location: {issue._mappedFromAlias}
                            </span>
                          )}
                          {showWorker && (
                            <span className="text-body-sm text-on-surface-variant">
                              Handled by: {issue.assignedTo}
                            </span>
                          )}
                          {canOpen ? (
                            <Link
                              to={getIssueDetailPath(role, issue.id)}
                              className="mt-1 inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-label-sm text-primary hover:bg-surface-container-low w-full"
                            >
                              View Resolved Record
                            </Link>
                          ) : (
                            <span className="mt-1 inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-surface-container text-on-surface-variant text-label-sm w-full">
                              Handled by another team member
                            </span>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Footer note for picker mode */}
      {mode === 'pick' && (
        <div className="px-gutter-md py-2.5 border-t border-outline-variant bg-surface-container-low flex flex-wrap items-center justify-between gap-2 text-body-sm text-on-surface-variant">
          <span>Tap any building marker on the master plan to select it.</span>
          {activeSelection && (
            <span className="font-medium text-primary">
              Selected: {activeSelection}
            </span>
          )}
        </div>
      )}
    </section>
  );
}

export default CampusMap;
