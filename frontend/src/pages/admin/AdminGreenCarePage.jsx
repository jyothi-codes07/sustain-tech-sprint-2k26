import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import { StatusBadge } from '../../components/ui/Badge.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';
import { CAMPUS_IMAGES, STAFF_MEMBERS } from '../../data/seedData.js';

function AdminGreenCarePage() {
  const { greenCareTasks, scheduleGreenCareInspection } = useGreenCampus();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('South Botanical Walkway');
  const [assignedTo, setAssignedTo] = useState('Devon Lin');
  const [nextDate, setNextDate] = useState('Jan 12, 2027');
  const [notes, setNotes] = useState('');

  function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    scheduleGreenCareInspection({
      title: title.trim(),
      location,
      assignedTo,
      nextDate,
      notes: notes.trim() || 'Follow-up observation scheduled by administrator.',
    });
    setTitle('');
    setNotes('');
    setShowForm(false);
  }

  return (
    <PortalLayout>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">
            GreenCare Management
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Track campus gardens, native trees, irrigation health, and follow-up
            inspections. Plant recovery requires follow-up observation.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container w-fit shrink-0"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          <span>Schedule Inspection</span>
        </button>
      </header>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="bg-surface-container-lowest border-2 border-primary rounded-lg p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
        >
          <label className="flex flex-col gap-1 sm:col-span-2">
            <span className="text-label-md text-on-surface">Inspection title</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Courtyard Fern Follow-Up Check"
              className="w-full px-3.5 py-2 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface">Location</span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface">Assigned specialist</span>
            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="w-full px-3.5 py-2 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface"
            >
              {STAFF_MEMBERS.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface">Follow-up date</span>
            <input
              type="text"
              value={nextDate}
              onChange={(e) => setNextDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-on-surface">Notes</span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Check soil moisture & leaf recovery"
              className="w-full px-3.5 py-2 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface"
            />
          </label>
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-full border border-outline-variant text-label-md text-on-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-primary text-on-primary text-label-md hover:bg-primary-container"
            >
              Save Inspection
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <article className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden flex flex-col">
          <img
            src={CAMPUS_IMAGES.greencareGarden}
            alt="South Walkway pollinator garden bed"
            className="w-full h-56 object-cover"
          />
          <div className="p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-on-surface">
                South Walkway Pollinator Bed
              </h2>
              <StatusBadge status="Healthy" />
            </div>
            <p className="text-body-md text-on-surface-variant">
              Inspected Dec 24 by Devon Lin • Drip irrigation active • Next
              follow-up Jan 10.
            </p>
          </div>
        </article>

        <section className="lg:col-span-7 flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            Active Green-Space Tasks
          </h2>
          {greenCareTasks.map((task) => (
            <article
              key={task.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-label-lg text-on-surface">
                  {task.title}
                </span>
                <span className="text-body-sm text-on-surface-variant">
                  {task.location} • Assigned to {task.assignedTo} • Due {task.nextDate}
                </span>
              </div>
              <StatusBadge status={task.status} />
            </article>
          ))}
        </section>
      </div>
    </PortalLayout>
  );
}

export default AdminGreenCarePage;
