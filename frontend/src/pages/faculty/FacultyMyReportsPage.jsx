import { Link } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';

function FacultyMyReportsPage() {
  const { currentUser, issues } = useGreenCampus();

  const facultyReports = issues.filter(
    (i) => i.reportedById === currentUser?.id || i.reportedBy === currentUser?.name
  );

  return (
    <PortalLayout>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            My Reports
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Track lab, classroom, and building sustainability reports.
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

      <div className="w-full overflow-x-auto bg-surface-container-lowest border border-outline-variant rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-outline-variant bg-surface-container-low">
              <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
                Report ID
              </th>
              <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
                Issue &amp; Location
              </th>
              <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
                Category
              </th>
              <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-high">
            {facultyReports.map((report) => (
              <tr
                key={report.id}
                className="hover:bg-surface-container-low transition-colors duration-120"
              >
                <td className="px-4 py-3.5 font-mono text-mono-md text-on-surface-variant tabular-nums">
                  <Link
                    to={`/student/reports/${report.id}`}
                    className="text-primary hover:underline"
                  >
                    {report.id}
                  </Link>
                </td>
                <td className="px-4 py-3.5 text-body-md text-on-surface">
                  <Link
                    to={`/student/reports/${report.id}`}
                    className="hover:underline"
                  >
                    {report.title} • {report.building} {report.area}
                  </Link>
                </td>
                <td className="px-4 py-3.5 text-body-sm text-on-surface-variant">
                  {report.category}
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={report.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PortalLayout>
  );
}

export default FacultyMyReportsPage;
