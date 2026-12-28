import { Link } from 'react-router-dom';
import MaintenanceLayout from '../../layouts/MaintenanceLayout.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { EmptyState } from '../../components/ui/FeedbackStates.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';

function MaintenanceHistoryPage() {
  const { currentUser, issues } = useGreenCampus();
  const staffName = currentUser?.name || 'Marcus Thorne';

  const history = issues.filter(
    (i) =>
      i.status === 'Awaiting Verification' ||
      i.status === 'Rework Required' ||
      i.status === 'Unable to Complete' ||
      i.status === 'Resolved'
  );

  return (
    <MaintenanceLayout title="Task History" subtitle={staffName}>
      {history.length === 0 ? (
        <EmptyState
          title="No task history yet"
          description="Completed and submitted tasks will appear here."
        />
      ) : (
        history.map((task) => (
          <Link
            key={task.id}
            to={`/maintenance/tasks/${task.id}`}
            className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-1.5 hover:border-primary transition-colors duration-120"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                {task.id}
              </span>
              <StatusBadge status={task.status} />
            </div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              {task.title}
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              {task.verificationNote || `${task.building} ${task.area} • ${task.updatedAt}`}
            </p>
          </Link>
        ))
      )}
    </MaintenanceLayout>
  );
}

export default MaintenanceHistoryPage;
