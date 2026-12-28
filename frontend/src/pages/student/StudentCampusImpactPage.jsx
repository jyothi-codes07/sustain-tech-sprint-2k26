import { CheckCircle2, Info } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';
import { CAMPUS_IMAGES, SDG_SCORECARDS } from '../../data/seedData.js';

function StudentCampusImpactPage() {
  const { currentUser } = useGreenCampus();

  return (
    <PortalLayout>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Campus Impact &amp; Community
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Together, we are making our campus greener. Operational indicators
            do not represent measured environmental savings.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant text-label-md w-fit shrink-0">
          <Info className="w-4 h-4" aria-hidden="true" />
          <span>Demo Campus Metrics</span>
        </span>
      </header>

      {/* Banner KPI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        <article className="bg-primary text-on-primary rounded-lg p-gutter-lg flex flex-col gap-1">
          <span className="text-label-md text-on-primary-container">
            Campus Sustainability Index (Demo)
          </span>
          <span className="font-headline text-display-lg tabular-nums">
            82 / 100
          </span>
          <span className="text-body-sm text-on-primary-container">
            Fall Term 2026 • Operational score
          </span>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            Active student contributors
          </span>
          <span className="font-headline text-display-lg text-on-surface tabular-nums">
            486
          </span>
          <span className="text-body-sm text-on-surface-variant">
            Reports &amp; Me Too supporters (demo)
          </span>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-1">
          <span className="text-label-md text-on-surface-variant">
            Your Green Points
          </span>
          <span className="font-headline text-display-lg text-primary tabular-nums">
            {currentUser?.greenPoints ?? 120}
          </span>
          <span className="text-body-sm text-on-surface-variant">
            5 verified issues • 8 Me Too (demo)
          </span>
        </article>
      </section>

      {/* SDG Indicators + Recent Improvements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            SDG Indicators
          </h2>
          <div className="flex flex-col gap-3">
            {SDG_SCORECARDS.map((sdg) => (
              <div key={sdg.code} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-body-md gap-2">
                  <span>
                    {sdg.code} • {sdg.title}
                  </span>
                  <span className="font-mono text-mono-md text-primary tabular-nums shrink-0">
                    {sdg.score}%
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${sdg.score}%`, backgroundColor: sdg.color }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="text-body-sm text-on-surface-variant pt-2 border-t border-surface-container-high">
            Formula weighting: 40% verified resolution • 25% recurrence • 20%
            timeliness • 15% preventive actions.
          </p>
        </section>

        <section className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden flex flex-col">
          <img
            src={CAMPUS_IMAGES.greencareGarden}
            alt="Oakridge University native pollinator garden bed"
            className="w-full h-48 object-cover"
          />
          <div className="p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">
              Recent campus improvements
            </h2>
            <ul className="flex flex-col gap-2 text-body-md text-on-surface-variant">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary mt-1 shrink-0" aria-hidden="true" />
                <span>
                  South Walkway pollinator beds irrigated &amp; mulched via
                  GreenCare (follow-up observation scheduled).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary mt-1 shrink-0" aria-hidden="true" />
                <span>
                  Central Library Floor 3 lighting occupancy sensors
                  recalibrated and verified.
                </span>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </PortalLayout>
  );
}

export default StudentCampusImpactPage;
