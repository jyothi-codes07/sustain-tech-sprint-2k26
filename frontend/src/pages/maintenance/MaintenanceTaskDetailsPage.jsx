import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, MapPin, Play } from 'lucide-react';
import MaintenanceLayout from '../../layouts/MaintenanceLayout.jsx';
import CampusMap from '../../components/common/CampusMap.jsx';
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge.jsx';
import { EmptyState } from '../../components/ui/FeedbackStates.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';
import { resolveLocationToBlock } from '../../data/seedData.js';

function MaintenanceTaskDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { issues, startTask, reportUnable } = useGreenCampus();

  const [showBlocker, setShowBlocker] = useState(false);
  const [blockerReason, setBlockerReason] = useState('');

  const task = issues.find((i) => i.id === id);

  if (!task) {
    return (
      <MaintenanceLayout title="Task Details">
        <EmptyState
          title="Task not found"
          description={`We could not find task ${id}.`}
          actionLabel="Back to My Tasks"
          onAction={() => navigate('/maintenance')}
        />
      </MaintenanceLayout>
    );
  }

  async function handleStart() {
    try {
      if (task.status === 'Assigned' || task.status === 'Rework Required') {
        await startTask(task.id);
      }
      navigate(`/maintenance/tasks/${task.id}/progress`);
    } catch (err) {
      setBlockerReason('');
      alert(err.message || 'Could not start task.');
    }
  }

  async function handleSubmitBlocker(e) {
    e.preventDefault();
    if (!blockerReason.trim()) return;
    try {
      await reportUnable(task.id, blockerReason.trim());
      navigate('/maintenance');
    } catch (err) {
      alert(err.message || 'Could not report blocker.');
    }
  }

  return (
    <MaintenanceLayout
      headerLeft={
        <Link
          to="/maintenance"
          className="inline-flex items-center gap-1.5 text-label-lg text-primary"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          <span>My Tasks</span>
        </Link>
      }
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
            {task.id}
          </span>
          <h1 className="font-headline text-headline-md text-on-surface">
            {task.title}
          </h1>
          <span className="text-body-sm text-on-surface-variant">
            Due {task.dueDate}
          </span>
        </div>
        {task.priority === 'High' ? (
          <PriorityBadge priority="High" />
        ) : (
          <StatusBadge status={task.status} />
        )}
      </div>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex items-start gap-2 text-body-md text-on-surface">
          <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex flex-col">
            <span className="text-label-lg text-on-surface">{task.building}</span>
            <span className="text-body-sm text-on-surface-variant">{task.area}</span>
          </div>
        </div>
        <p className="text-body-md text-on-surface-variant">{task.description}</p>
      </section>

      <section className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-1.5">
        <span className="text-label-md text-on-surface">Admin Instructions</span>
        <p className="text-body-md text-on-surface-variant">
          {task.instructions}
        </p>
      </section>

      <CampusMap
        issues={[task]}
        role="maintenance"
        mode="view"
        highlightLocation={resolveLocationToBlock(task.building)?.locationName || task.building}
        compact
        showPopup={false}
        showFullMapLink
        title={`Location: ${task.building}`}
        subtitle={`Area: ${task.area}`}
      />

      {task.status !== 'Awaiting Verification' && task.status !== 'Resolved' && (
        <div className="flex flex-col gap-gutter-sm">
          <button
            type="button"
            onClick={handleStart}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container"
          >
            <Play className="w-5 h-5" aria-hidden="true" />
            <span>
              {task.status === 'In Progress'
                ? 'Continue Work & Evidence'
                : 'Start Work'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowBlocker((v) => !v)}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-outline-variant bg-surface-container-lowest text-label-md text-on-coral-urgent hover:bg-coral-urgent/40"
          >
            <Ban className="w-4 h-4" aria-hidden="true" />
            <span>Unable to Complete</span>
          </button>
        </div>
      )}

      {showBlocker && (
        <form
          onSubmit={handleSubmitBlocker}
          className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm"
        >
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface">
              Reason you cannot complete this task
            </span>
            <textarea
              rows={3}
              required
              value={blockerReason}
              onChange={(e) => setBlockerReason(e.target.value)}
              placeholder="e.g., Replacement valve part out of stock or area locked."
              className="w-full px-3 py-2 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface"
            />
          </label>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-full bg-coral-urgent text-on-coral-urgent text-label-md"
          >
            Report Blocker to Admin
          </button>
        </form>
      )}
    </MaintenanceLayout>
  );
}

export default MaintenanceTaskDetailsPage;
