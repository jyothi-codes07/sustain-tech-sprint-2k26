import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  MapPin,
  Play,
} from 'lucide-react';
import MaintenanceLayout from '../../layouts/MaintenanceLayout.jsx';
import CampusMap from '../../components/common/CampusMap.jsx';
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge.jsx';
import { EmptyState } from '../../components/ui/FeedbackStates.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';

function MaintenanceTasksPage() {
  const { currentUser, issues, mapIssues, startTask, submitWork } = useGreenCampus();
  const staffName = currentUser?.name || 'Marcus Thorne';

  // Backend already scopes GET /api/issues to assigned tasks for maintenance role.
  const myTasks = issues.filter(
    (i) => i.status !== 'Resolved' && i.status !== 'Duplicate Confirmed'
  );
  const highCount = myTasks.filter((i) => i.priority === 'High' || i.priority === 'Urgent').length;
  const inProgressCount = myTasks.filter((i) => i.status === 'In Progress').length;
  const awaitingCount = myTasks.filter((i) => i.status === 'Awaiting Verification').length;

  const [notesById, setNotesById] = useState({});
  const [toast, setToast] = useState('');

  async function handleQuickSubmit(task) {
    const note =
      notesById[task.id] ??
      task.completionNote ??
      'Completed repair and verified issue on site.';
    try {
      await submitWork(task.id, { completionNote: note });
      setToast(`Great work! Evidence for ${task.id} submitted for admin verification.`);
    } catch (err) {
      setToast(err.message || 'Could not submit evidence.');
    }
  }

  async function handleStart(task) {
    try {
      await startTask(task.id);
      setToast(`Started work on ${task.id}.`);
    } catch (err) {
      setToast(err.message || 'Could not start task.');
    }
  }

  return (
    <MaintenanceLayout title="My Tasks">
      {/* Quick Status Summary Strip */}
      <section aria-label="Task summary" className="grid grid-cols-3 gap-gutter-sm">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-3 flex flex-col">
          <span className="font-headline text-headline-md text-on-coral-urgent tabular-nums">
            {highCount}
          </span>
          <span className="text-body-sm text-on-surface-variant">High priority</span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-3 flex flex-col">
          <span className="font-headline text-headline-md text-primary tabular-nums">
            {inProgressCount}
          </span>
          <span className="text-body-sm text-on-surface-variant">In progress</span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-3 flex flex-col">
          <span className="font-headline text-headline-md text-on-amber-pending tabular-nums">
            {awaitingCount}
          </span>
          <span className="text-body-sm text-on-surface-variant">Awaiting verify</span>
        </div>
      </section>

      {toast && (
        <div className="p-3.5 rounded-md bg-mint-positive text-on-mint-positive border border-outline-variant flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className="text-body-md">{toast}</span>
        </div>
      )}

      <CampusMap
        issues={mapIssues}
        role="maintenance"
        mode="view"
        compact
        showPopup
        showFullMapLink
        title="Campus Issue Map"
        subtitle="All campus reports — your assigned tasks are highlighted"
      />

      {myTasks.length === 0 ? (
        <EmptyState
          title="Nothing needs attention right now."
          description="All assigned tasks in your zone are complete. Enjoy a quieter campus!"
        />
      ) : (
        myTasks.map((task) => {
          const isInProgress = task.status === 'In Progress';
          const isAssigned = task.status === 'Assigned';
          const isRework = task.status === 'Rework Required';

          return (
            <article
              key={task.id}
              className={`bg-surface-container-lowest rounded-lg p-gutter-md flex flex-col gap-gutter-md ${
                isInProgress ? 'border-2 border-primary' : 'border border-outline-variant'
              }`}
            >
              <header className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                    {task.id} • Due {task.dueDate}
                  </span>
                  <Link
                    to={`/maintenance/tasks/${task.id}`}
                    className="font-headline text-headline-sm text-on-surface hover:underline"
                  >
                    {task.title}
                  </Link>
                </div>
                {isAssigned && task.priority === 'High' ? (
                  <PriorityBadge priority="High" />
                ) : (
                  <StatusBadge status={task.status} />
                )}
              </header>

              <div className="flex items-start justify-between gap-2 text-body-md text-on-surface">
                <div className="flex items-start gap-2 min-w-0">
                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="flex flex-col min-w-0">
                    <span className="text-label-md text-on-surface truncate">
                      {task.building}
                    </span>
                    <span className="text-body-sm text-on-surface-variant truncate">
                      {task.area}
                    </span>
                  </div>
                </div>
                <Link
                  to={`/campus-map?location=${encodeURIComponent(task.building)}`}
                  className="text-label-sm text-primary hover:underline whitespace-nowrap shrink-0"
                >
                  View on Campus Map
                </Link>
              </div>

              {isRework && task.verificationNote && (
                <p className="p-3 rounded-md bg-coral-urgent text-on-coral-urgent text-body-sm">
                  {task.verificationNote}
                </p>
              )}

              {isInProgress && (
                <div className="bg-surface-container-low rounded-md p-3.5 flex flex-col gap-gutter-sm border border-outline-variant">
                  <label className="flex flex-col gap-1">
                    <span className="text-label-md text-on-surface">
                      Completion notes
                    </span>
                    <input
                      type="text"
                      value={
                        notesById[task.id] ??
                        task.completionNote ??
                        'Replaced worn rubber valve seal and dried hallway.'
                      }
                      onChange={(e) =>
                        setNotesById((prev) => ({
                          ...prev,
                          [task.id]: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface"
                    />
                  </label>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <Link
                      to={`/maintenance/tasks/${task.id}/progress`}
                      className="inline-flex items-center gap-1.5 text-body-sm text-primary hover:underline"
                    >
                      <Camera className="w-4 h-4" aria-hidden="true" />
                      <span>Open checklist &amp; photo</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleQuickSubmit(task)}
                      className="px-4 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container"
                    >
                      Submit Evidence
                    </button>
                  </div>
                </div>
              )}

              {(isAssigned || isRework) && (
                <div className="flex flex-col gap-2">
                  <p className="text-body-sm text-on-surface-variant">
                    {task.instructions}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleStart(task)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container"
                    >
                      <Play className="w-4 h-4" aria-hidden="true" />
                      <span>{isRework ? 'Resume Rework' : 'Start Work'}</span>
                    </button>
                    <Link
                      to={`/maintenance/tasks/${task.id}`}
                      className="inline-flex items-center justify-center px-4 py-3 rounded-full border border-outline-variant bg-surface-container-lowest text-label-md text-on-surface"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              )}

              {task.status === 'Awaiting Verification' && (
                <p className="text-body-sm text-on-surface-variant">
                  Submitted for administrator verification. You cannot mark this
                  task Resolved directly.
                </p>
              )}
            </article>
          );
        })
      )}
    </MaintenanceLayout>
  );
}

export default MaintenanceTasksPage;
