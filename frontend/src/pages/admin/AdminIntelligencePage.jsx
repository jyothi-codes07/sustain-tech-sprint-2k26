import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';
import { PREVENTIVE_ACTIONS, SDG_SCORECARDS } from '../../data/seedData.js';

const CATEGORY_COLORS = {
  Water: '#004526',
  Electricity: '#1b5e3a',
  Waste: '#44664b',
  GreenCare: '#6ea37c',
};

function AdminIntelligencePage() {
  const { issues, analytics } = useGreenCampus();
  const insufficientData = (analytics?.eligible ?? issues.length) < 5;
  const [showBaselinePreview, setShowBaselinePreview] = useState(insufficientData);

  const categoryData = useMemo(() => {
    const counts = { Water: 0, Electricity: 0, Waste: 0, GreenCare: 0 };
    issues.forEach((i) => {
      if (counts[i.category] !== undefined) counts[i.category] += 1;
    });
    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: CATEGORY_COLORS[name],
    }));
  }, [issues]);

  const statusData = useMemo(() => {
    const map = {};
    issues.forEach((i) => {
      map[i.status] = (map[i.status] || 0) + 1;
    });
    return Object.entries(map).map(([status, count]) => ({
      status: status.replace('Awaiting Verification', 'Awaiting Verif.'),
      count,
    }));
  }, [issues]);

  return (
    <PortalLayout maxWidth="max-w-7xl">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Campus Intelligence
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Operational performance indicators and SDG alignment — never treated
            as proof of measured environmental savings.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowBaselinePreview((v) => !v)}
            className="px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-label-md text-on-surface hover:bg-surface-container-low"
          >
            {showBaselinePreview ? 'Show Demo Scores' : 'Preview Insufficient-Data State'}
          </button>
          <span className="px-3 py-1 rounded-full bg-surface-container text-label-md text-on-surface-variant">
            Fall Term 2026 • Demo Data
          </span>
        </div>
      </header>

      {/* CSI + 5 SDG Scorecards */}
      {showBaselinePreview ? (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-xl flex flex-col gap-2">
          <div className="flex items-center gap-2 text-on-amber-pending">
            <Info className="w-5 h-5" aria-hidden="true" />
            <h2 className="font-headline text-headline-sm text-on-surface">
              Building Baseline — Insufficient Data
            </h2>
          </div>
          <p className="text-body-md text-on-surface-variant max-w-2xl">
            Per GreenCampus transparency rules, an overall Campus Sustainability
            Index is withheld when fewer than all five SDG categories meet the
            minimum data threshold. Missing categories are never treated as zero
            or fabricated.
          </p>
        </section>
      ) : (
        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-gutter-sm">
          <article className="bg-primary text-on-primary rounded-lg p-gutter-md flex flex-col gap-1">
            <span className="text-label-sm text-on-primary-container">Overall CSI</span>
            <span className="font-headline text-headline-lg tabular-nums">82 / 100</span>
            <span className="text-body-sm text-on-primary-container">Demo operational score</span>
          </article>
          {SDG_SCORECARDS.map((sdg) => (
            <article
              key={sdg.code}
              className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-1"
            >
              <span className="text-label-sm text-on-surface-variant">
                {sdg.code} • {sdg.short}
              </span>
              <span className="font-headline text-headline-lg text-primary tabular-nums">
                {sdg.score}%
              </span>
              <span className="text-body-sm text-on-surface-variant">{sdg.detail}</span>
            </article>
          ))}
        </section>
      )}

      {/* Charts (Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <section className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Issue Category Distribution
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              Calculated live from {issues.length} session records
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={88}
                  paddingAngle={3}
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-body-sm">
            {categoryData.map((item) => (
              <div key={item.name} className="flex items-center justify-between px-2 py-1 rounded-sm bg-surface-container-low">
                <span className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-mono tabular-nums">{item.value}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Status Breakdown
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              Live operational lifecycle distribution across all active and closed reports
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} margin={{ top: 8, right: 12, left: -16, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dce5db" />
                <XAxis
                  dataKey="status"
                  tick={{ fontSize: 11, fill: '#404942' }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#404942' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#004526" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Preventive Action Indicators & Formula Disclosure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <section className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Preventive Action Indicators
          </h2>
          <ul className="flex flex-col gap-gutter-sm">
            {PREVENTIVE_ACTIONS.map((item) => (
              <li
                key={item.title}
                className="p-3 rounded-md bg-surface-container-low flex items-center justify-between gap-2"
              >
                <span className="text-body-md text-on-surface">{item.title}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-label-md shrink-0 ${
                    item.tone === 'urgent'
                      ? 'bg-coral-urgent text-on-coral-urgent'
                      : item.tone === 'pending'
                      ? 'bg-amber-pending text-on-amber-pending'
                      : 'bg-mint-positive text-on-mint-positive'
                  }`}
                >
                  {item.badge}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-6 bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-sm text-on-surface">
            CSI Methodology &amp; Honesty Note
          </h2>
          <ul className="flex flex-col gap-1.5 text-body-md text-on-surface-variant">
            <li>• 40% verified resolution performance</li>
            <li>• 25% recurrence performance (repeat locations/categories)</li>
            <li>• 20% timeliness against target SLA</li>
            <li>• 15% verified preventive actions</li>
          </ul>
          <p className="text-body-sm text-on-surface-variant pt-2 border-t border-outline-variant">
            Closing a complaint improves operational accountability, not
            necessarily measured water, energy, waste, or carbon reductions.
          </p>
        </section>
      </div>
    </PortalLayout>
  );
}

export default AdminIntelligencePage;
