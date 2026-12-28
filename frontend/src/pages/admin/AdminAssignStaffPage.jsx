import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, UserCheck } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import { EmptyState } from '../../components/ui/FeedbackStates.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';

function AdminAssignStaffPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { issues, staffWorkload, assignIssue } = useGreenCampus();

  const issue = issues.find((i) => i.id === id);

  const [selectedStaffId, setSelectedStaffId] = useState(
    issue?.assignedToId || staffWorkload[0]?.id || ''
  );
  const [priority, setPriority] = useState(issue?.priority || 'High');
  const [dueDate, setDueDate] = useState(issue?.dueDate || 'Today, 5:00 PM');
  const [instructions, setInstructions] = useState(
    issue?.instructions ||
      'Inspect reported issue, complete corrective repair, and upload after-work photo evidence.'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [assignedSuccess, setAssignedSuccess] = useState('');

  if (!issue) {
    return (
      <PortalLayout maxWidth="max-w-4xl">
        <EmptyState
          title="Issue not found"
          description={`We could not find report ${id}.`}
          actionLabel="Back to Issue Management"
          onAction={() => navigate('/admin/issues')}
        />
      </PortalLayout>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const chosenId = selectedStaffId || staffWorkload[0]?.id;
    if (!chosenId) {
      setError('Please select a maintenance specialist.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await assignIssue(issue.id, {
        staffId: chosenId,
        priority,
        dueDate,
        instructions,
      });
      const member = staffWorkload.find((m) => m.id === chosenId);
      setAssignedSuccess(member?.name || 'Specialist');
    } catch (err) {
      setError(err.message || 'Failed to assign staff.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PortalLayout maxWidth="max-w-4xl">
      <header className="flex flex-col gap-1 pb-gutter-md border-b border-outline-variant">
        <Link
          to={`/admin/issues/${issue.id}`}
          className="inline-flex items-center gap-1.5 text-label-md text-primary hover:underline w-fit"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to {issue.id} Details</span>
        </Link>
        <h1 className="font-headline text-headline-lg text-on-surface">
          Assign Maintenance Staff
        </h1>
        <p className="text-body-md text-on-surface-variant">
          {issue.title} • {issue.building}, {issue.area}
        </p>
      </header>

      {error && (
        <div className="p-4 rounded-lg bg-coral-urgent text-on-coral-urgent text-body-md">
          {error}
        </div>
      )}

      {assignedSuccess && (
        <div className="p-4 rounded-lg bg-mint-positive text-on-mint-positive flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-body-md">
              Task assigned! {assignedSuccess} has been notified with your
              instructions.
            </span>
          </div>
          <Link
            to="/admin/issues"
            className="text-label-md text-on-mint-positive underline"
          >
            Back to Queue
          </Link>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-lg"
      >
        <div className="flex flex-col gap-gutter-sm">
          <span className="text-label-lg text-on-surface">
            1. Select available specialist
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            {staffWorkload.map((member) => {
              const active = (selectedStaffId || staffWorkload[0]?.id) === member.id;
              return (
                <label
                  key={member.id}
                  className={`p-gutter-md rounded-md flex items-center gap-3 cursor-pointer transition-colors duration-120 ${
                    active
                      ? 'border-2 border-primary bg-surface-container-low'
                      : 'border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low'
                  }`}
                >
                  <input
                    type="radio"
                    name="staff"
                    checked={active}
                    onChange={() => setSelectedStaffId(member.id)}
                    className="w-4 h-4 accent-primary shrink-0"
                  />
                  <div className="flex flex-col">
                    <span className="text-label-lg text-on-surface">
                      {member.name}
                    </span>
                    <span className="text-body-sm text-on-surface-variant">
                      {member.specialty} • {member.activeCount} active tasks
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1.5">
            <span className="text-label-md text-on-surface">Priority</span>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
            >
              <option value="High">High (Same-day)</option>
              <option value="Medium">Medium (Within 48h)</option>
              <option value="Low">Low (Scheduled)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-label-md text-on-surface">
              Target completion
            </span>
            <input
              type="text"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-label-md text-on-surface">
            Task instructions for staff
          </span>
          <textarea
            rows={3}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
          />
        </label>

        <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-surface-container-high">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:opacity-60 transition-colors duration-120"
          >
            <UserCheck className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Assigning…' : 'Confirm Assignment'}</span>
          </button>
        </div>
      </form>
    </PortalLayout>
  );
}

export default AdminAssignStaffPage;
