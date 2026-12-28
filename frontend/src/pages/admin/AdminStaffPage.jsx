import PortalLayout from '../../layouts/PortalLayout.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';

function AdminStaffPage() {
  const { staffWorkload } = useGreenCampus();

  return (
    <PortalLayout>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Staff &amp; Assignments
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Balance workload across campus maintenance specialists.
          </p>
        </div>
        <span className="text-label-md px-3 py-1.5 rounded-full bg-mint-positive text-on-mint-positive w-fit">
          {staffWorkload.length} Specialists On Duty
        </span>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {staffWorkload.map((member) => {
          const pct = Math.min(100, Math.round((member.activeCount / member.maxCapacity) * 100));
          const isBusy = member.activeCount >= 3;
          return (
            <article
              key={member.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
            >
              <header className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label text-label-lg shrink-0"
                    aria-hidden="true"
                  >
                    {member.initials}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-headline text-headline-sm text-on-surface truncate">
                      {member.name}
                    </h2>
                    <p className="text-body-sm text-on-surface-variant truncate">
                      {member.specialty}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-label-md whitespace-nowrap ${
                    isBusy
                      ? 'bg-amber-pending text-on-amber-pending'
                      : 'bg-mint-positive text-on-mint-positive'
                  }`}
                >
                  {member.activeCount} Active
                </span>
              </header>

              <div className="h-2 rounded-full bg-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-200"
                  style={{ width: `${Math.max(10, pct)}%` }}
                />
              </div>

              <p className="text-body-sm text-on-surface-variant">
                {member.activeIds.length > 0
                  ? `Assigned: ${member.activeIds.join(', ')}`
                  : member.note}
              </p>
            </article>
          );
        })}
      </section>
    </PortalLayout>
  );
}

export default AdminStaffPage;
