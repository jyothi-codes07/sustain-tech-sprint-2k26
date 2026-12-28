import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck, Upload } from 'lucide-react';
import MaintenanceLayout from '../../layouts/MaintenanceLayout.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { EmptyState } from '../../components/ui/FeedbackStates.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';

function MaintenanceWorkProgressPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { issues, submitWork } = useGreenCampus();

  const task = issues.find((i) => i.id === id);
  const [checklist, setChecklist] = useState(
    task?.checklist?.length
      ? task.checklist
      : [
          { label: 'Inspect reported area', done: true },
          { label: 'Complete corrective action', done: true },
          { label: 'Verify safe condition', done: true },
        ]
  );
  const [note, setNote] = useState(
    task?.completionNote ||
      'Completed repair and verified issue is resolved on site.'
  );
  const [afterImage, setAfterImage] = useState(task?.afterImage || null);
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!task) {
    return (
      <MaintenanceLayout title="Work Progress">
        <EmptyState
          title="Task not found"
          description={`We could not find task ${id}.`}
          actionLabel="Back to My Tasks"
          onAction={() => navigate('/maintenance')}
        />
      </MaintenanceLayout>
    );
  }

  function toggleStep(idx) {
    setChecklist((prev) =>
      prev.map((step, i) => (i === idx ? { ...step, done: !step.done } : step))
    );
  }

  function handlePhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      setPhotoError('Image is too large. Maximum image size: 20 MB.');
      e.target.value = '';
      return;
    }
    setPhotoError('');
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAfterImage(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!note.trim()) {
      setPhotoError('Please add completion notes before submitting.');
      return;
    }
    setSubmitting(true);
    setPhotoError('');
    try {
      await submitWork(task.id, { completionNote: note.trim(), imageFile, checklist });
      setSubmitted(true);
    } catch (err) {
      setPhotoError(err.message || 'Failed to submit completion evidence.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <MaintenanceLayout
      headerLeft={
        <Link
          to={`/maintenance/tasks/${task.id}`}
          className="inline-flex items-center gap-1.5 text-label-lg text-primary"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          <span>Task Details</span>
        </Link>
      }
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
            {task.id} • {task.building}
          </span>
          <h1 className="font-headline text-headline-md text-on-surface">
            Update Progress &amp; Submit Evidence
          </h1>
        </div>
        <StatusBadge status={submitted ? 'Awaiting Verification' : task.status} />
      </div>

      {submitted && (
        <div className="p-4 rounded-lg bg-mint-positive text-on-mint-positive flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <span className="text-body-md font-semibold">
              Great work! Evidence submitted for verification.
            </span>
            <span className="text-body-sm">
              An administrator must review and verify before this issue is
              marked Resolved.
            </span>
          </div>
        </div>
      )}

      {/* Checklist */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
        <span className="text-label-md text-on-surface">Work checklist</span>
        {checklist.map((step, idx) => (
          <label
            key={step.label}
            className="flex items-center gap-2.5 text-body-md text-on-surface cursor-pointer"
          >
            <input
              type="checkbox"
              checked={step.done}
              onChange={() => toggleStep(idx)}
              className="w-4 h-4 accent-primary"
            />
            <span>{step.label}</span>
          </label>
        ))}
      </section>

      {/* Completion Photo & Notes */}
      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-label-md text-on-surface">
              Completion photograph
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhoto}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 text-label-md text-primary hover:underline"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Change photo</span>
            </button>
          </div>
          <span className="text-body-sm text-on-surface-variant">
            JPEG, PNG, or WebP. Maximum image size: 20 MB.
          </span>
          {photoError && (
            <p className="text-body-sm text-on-coral-urgent">{photoError}</p>
          )}
          {afterImage && (
            <img
              src={afterImage}
              alt="After-repair completion evidence"
              className="w-full h-44 object-cover rounded-md border border-outline-variant"
            />
          )}
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-label-md text-on-surface">Completion notes</span>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full px-3 py-2 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface"
          />
        </label>

        <button
          type="submit"
          disabled={submitted || submitting}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:opacity-60"
        >
          <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          <span>
            {submitting
              ? 'Submitting…'
              : submitted
              ? 'Submitted for Verification'
              : 'Submit for Verification'}
          </span>
        </button>
      </form>
    </MaintenanceLayout>
  );
}

export default MaintenanceWorkProgressPage;
