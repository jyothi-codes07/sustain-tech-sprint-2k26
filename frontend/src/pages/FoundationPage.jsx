import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Droplets,
  Recycle,
  Sparkles,
  Trees,
  Zap,
} from 'lucide-react';

/**
 * Temporary Stage 1 foundation page.
 * Demonstrates the GreenCampus Stitch design system (colors, typography,
 * spacing, rounded surfaces, status badges, and buttons) before Stage 2
 * introduces the full shared component library.
 */

const CATEGORIES = [
  {
    name: 'Water',
    sdg: 'SDG 6',
    description: 'Leaking taps, overflowing tanks, and pipe maintenance.',
    icon: Droplets,
  },
  {
    name: 'Electricity',
    sdg: 'SDG 7',
    description: 'Unused classroom lights, fans, and energy-saving checks.',
    icon: Zap,
  },
  {
    name: 'Waste Management',
    sdg: 'SDG 12',
    description: 'Overflowing bins, segregation issues, and responsible disposal.',
    icon: Recycle,
  },
  {
    name: 'GreenCare',
    sdg: 'SDG 11 & 13',
    description: 'Dry plants, irrigation needs, and routine garden follow-ups.',
    icon: Trees,
  },
];

const WORKFLOW_STEPS = [
  'Notice',
  'Report',
  'Understand',
  'Assign',
  'Act',
  'Verify',
  'Improve',
];

const COLOR_SWATCHES = [
  { name: 'Forest Green', hex: '#004526', swatchClass: 'bg-primary' },
  { name: 'Secondary Forest', hex: '#1B5E3A', swatchClass: 'bg-primary-container' },
  { name: 'Sage Green', hex: '#44664B', swatchClass: 'bg-secondary' },
  { name: 'Warm Ivory', hex: '#FAF9F4', swatchClass: 'bg-surface border border-outline-variant' },
  { name: 'Mint Positive', hex: '#D8F3DC', swatchClass: 'bg-mint-positive' },
  { name: 'Amber Pending', hex: '#F9EBC8', swatchClass: 'bg-amber-pending' },
  { name: 'Coral Urgent', hex: '#FADFD8', swatchClass: 'bg-coral-urgent' },
];

function FoundationPage() {
  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-outline-variant bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/lbrce-logo.png"
              alt="Lakireddy Balireddy College of Engineering (LBRCE) Emblem"
              className="h-11 sm:h-12 w-auto object-contain rounded-md bg-white p-0.5 border border-outline-variant shrink-0"
            />
            <div className="flex flex-col leading-tight">
              <span className="font-headline text-headline-sm text-on-surface">
                GreenCampus
              </span>
              <span className="text-body-sm text-on-surface-variant">
                Stage 1 Frontend Foundation
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint-positive text-on-mint-positive text-label-md shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            Design System Active
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-section flex flex-col gap-gutter-xl">
        {/* Welcome / Hero Section */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md max-w-3xl">
            <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-label-md">
              Smart Campus Sustainability Platform
            </span>
            <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
              Turning Campus Challenges into Sustainable Action.
            </h1>
            <p className="text-body-lg text-on-surface-variant max-w-2xl">
              Every small action helps. GreenCampus connects students, faculty,
              administrators, and maintenance staff around one transparent,
              accountable workflow—from first notice to verified resolution.
            </p>
          </div>

          {/* Primary & Secondary Action Preview */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#categories"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary text-label-lg hover:bg-primary-container transition-colors duration-120 ease-out"
            >
              Explore Foundation
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="#tokens"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface text-label-lg hover:bg-surface-container-low transition-colors duration-120 ease-out"
            >
              View Design Tokens
            </a>
          </div>

          {/* Core Workflow Ribbon */}
          <div className="pt-gutter-md border-t border-outline-variant">
            <p className="text-label-md text-on-surface-variant mb-3">
              Core Workflow
            </p>
            <ol className="flex flex-wrap items-center gap-2">
              {WORKFLOW_STEPS.map((step, index) => (
                <li key={step} className="inline-flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant text-body-sm font-medium text-on-surface">
                    {step}
                  </span>
                  {index < WORKFLOW_STEPS.length - 1 && (
                    <ArrowRight
                      className="w-3.5 h-3.5 text-outline shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Environmental Categories */}
        <section id="categories" className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-surface">
              Core Environmental Categories
            </h2>
            <p className="text-body-md text-on-surface-variant">
              Four focus areas aligned with UN Sustainable Development Goals 6,
              7, 11, 12, and 13.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {CATEGORIES.map((category) => {
              const Icon = category.icon;
              return (
                <article
                  key={category.name}
                  className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-3 transition-shadow duration-120 ease-out hover:shadow-card-hover"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-secondary-container text-on-secondary-container">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-mono-md text-secondary tabular-nums">
                      {category.sdg}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-headline text-headline-sm text-on-surface">
                      {category.name}
                    </h3>
                    <p className="text-body-md text-on-surface-variant">
                      {category.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Sample UI Card & Status Badges */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
          {/* Sample Report Card (Clearly labelled Demo Data) */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                  GC-2048
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-surface-container border border-outline-variant text-body-sm text-on-surface-variant">
                  Demo Sample
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-pending text-on-amber-pending text-label-md">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Awaiting Verification
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <h3 className="font-headline text-headline-sm text-on-surface">
                Leaking Drinking Fountain
              </h3>
              <p className="text-body-md text-on-surface-variant">
                Science Hall • Floor 2, East Wing. Example card showing how
                tracking IDs, hierarchy, and status labels will appear.
              </p>
            </div>

            <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-surface-container-low border border-outline-variant text-body-sm text-on-surface-variant">
              <Sparkles
                className="w-4 h-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <span>
                Suggested by EcoSignal • Advisory only — Administrator decides
              </span>
            </div>
          </article>

          {/* Status Badges & Typography Specimen */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-3">
              <h3 className="font-headline text-headline-sm text-on-surface">
                Semantic Status Labels
              </h3>
              <p className="text-body-md text-on-surface-variant">
                Every status color is paired with an icon and clear text label
                to preserve accessibility.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint-positive text-on-mint-positive text-label-md">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Resolved &amp; Verified
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-pending text-on-amber-pending text-label-md">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  Pending Review
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-coral-urgent text-on-coral-urgent text-label-md">
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  Rework Required
                </span>
              </div>
            </div>

            <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-1">
              <span className="text-label-md text-on-surface-variant">
                Typography Specimen
              </span>
              <p className="font-headline text-headline-sm text-on-surface">
                Alata — Friendly geometric headings
              </p>
              <p className="font-body text-body-md text-on-surface-variant">
                Instrument Sans — Crisp interface copy and labels
              </p>
              <p className="font-mono text-mono-md text-primary tabular-nums">
                Red Hat Mono — GC-2048 • 2026-12-28
              </p>
            </div>
          </article>
        </section>

        {/* Design System Palette */}
        <section
          id="tokens"
          className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-surface">
              Stitch Design Palette
            </h2>
            <p className="text-body-md text-on-surface-variant">
              Configured locally as Tailwind v4 theme tokens in{' '}
              <code className="font-mono text-mono-md text-primary">
                src/styles/index.css
              </code>
              .
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {COLOR_SWATCHES.map((swatch) => (
              <div
                key={swatch.hex}
                className="flex flex-col gap-2 rounded-md border border-outline-variant p-2 bg-surface-container-lowest"
              >
                <div
                  className={`h-12 w-full rounded-sm ${swatch.swatchClass}`}
                  aria-hidden="true"
                />
                <div className="flex flex-col">
                  <span className="text-label-sm text-on-surface">
                    {swatch.name}
                  </span>
                  <span className="font-mono text-body-sm text-on-surface-variant tabular-nums">
                    {swatch.hex}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-body-sm text-on-surface-variant">
          <span>
            GreenCampus • Temporary Stage 1 foundation page (no backend or real
            metrics connected)
          </span>
          <span className="font-mono tabular-nums">React + Vite + Tailwind CSS</span>
        </div>
      </footer>
    </div>
  );
}

export default FoundationPage;
