import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';

function ReportSuccessPage() {
  const { trackingId } = useParams();
  const { currentUser, issues } = useGreenCampus();

  const issue = issues.find((i) => i.id === trackingId);
  const role = currentUser?.role || 'student';
  const myReportsPath = role === 'faculty' ? '/faculty/reports' : '/student/reports';
  const overviewPath = role === 'faculty' ? '/faculty' : '/student';

  return (
    <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-gutter-md">
      <main className="w-full max-w-lg bg-surface-container-lowest border border-outline-variant rounded-xl p-gutter-xl flex flex-col items-center text-center gap-gutter-lg">
        <span className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-mint-positive text-on-mint-positive">
          <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
        </span>

        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Your report has reached the campus team.
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Every small action helps. We will notify you as soon as an
            administrator reviews and assigns your report.
          </p>
        </div>

        <div className="w-full bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-2">
          <span className="text-label-md text-on-surface-variant">
            Report Tracking ID
          </span>
          <span className="font-mono text-mono-md text-primary bg-mint-positive px-3 py-1 rounded-full tabular-nums">
            {trackingId || 'GC-2051'}
          </span>
        </div>

        <section className="w-full text-left flex flex-col gap-gutter-sm pt-gutter-sm border-t border-surface-container-high">
          <h2 className="font-headline text-headline-sm text-on-surface">
            What happens next
          </h2>
          <ul className="flex flex-col gap-2 text-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                EcoSignal suggested {issue?.ecoSuggestion?.categoryDisplay || 'Water Wastage'} •{' '}
                {issue?.ecoSuggestion?.priority || 'Medium'} priority (advisory)
              </span>
            </li>
            <li className="flex items-start gap-2">
              <UserCheck className="w-4 h-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                Campus admin reviews and assigns the nearest maintenance specialist
              </span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                Completion is verified with photo evidence before closing
              </span>
            </li>
          </ul>
        </section>

        <div className="w-full flex flex-col sm:flex-row gap-gutter-sm pt-gutter-sm">
          <Link
            to={myReportsPath}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors duration-120"
          >
            Track in My Reports
          </Link>
          <Link
            to={overviewPath}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-low transition-colors duration-120"
          >
            Return to Overview
          </Link>
        </div>
      </main>
    </div>
  );
}

export default ReportSuccessPage;
