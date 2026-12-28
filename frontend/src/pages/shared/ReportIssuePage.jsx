import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Copy,
  Droplets,
  Recycle,
  Send,
  Sparkles,
  ThumbsUp,
  Trees,
  Upload,
  Zap,
} from 'lucide-react';
import PortalLayout from '../../layouts/PortalLayout.jsx';
import CampusMap from '../../components/common/CampusMap.jsx';
import { useGreenCampus } from '../../context/GreenCampusContext.jsx';
import { BUILDINGS } from '../../data/seedData.js';
import { analyzeReportDraft } from '../../utils/ecoSignal.js';

const CATEGORY_OPTIONS = [
  { key: 'Water', label: 'Water wastage', hint: 'Leaks, drips, irrigation', icon: Droplets },
  { key: 'Electricity', label: 'Electricity wastage', hint: 'Lights, HVAC, equipment', icon: Zap },
  { key: 'Waste', label: 'Waste & segregation', hint: 'Bins, sorting, overflow', icon: Recycle },
  { key: 'GreenCare', label: 'Green-space & plants', hint: 'Trees, gardens, soil', icon: Trees },
];

function ReportIssuePage() {
  const { issues, mapIssues, createIssue, toggleMeToo } = useGreenCampus();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [category, setCategory] = useState('Water');
  const [building, setBuilding] = useState(BUILDINGS[0]);
  const [area, setArea] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageName, setImageName] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [supportedDuplicateId, setSupportedDuplicateId] = useState(null);
  const [error, setError] = useState('');

  const ecoSignal = useMemo(
    () => analyzeReportDraft({ title, description, building, selectedCategory: category }, issues),
    [title, description, building, category, issues]
  );

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      setError('Image is too large. Maximum image size: 20 MB.');
      e.target.value = '';
      return;
    }
    setError('');
    setImageFile(file);
    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleSupportDuplicate(duplicateId) {
    if (supportedDuplicateId === duplicateId) return;
    try {
      await toggleMeToo(duplicateId);
      setSupportedDuplicateId(duplicateId);
    } catch (err) {
      setError(err.message || 'Could not support report.');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!building.trim()) {
      setError('Please select a campus location.');
      return;
    }
    if (!title.trim() || !description.trim()) {
      setError('Please enter a short title and describe the issue.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const created = await createIssue({
        title: title.trim(),
        category,
        building,
        area: area.trim() || 'General area',
        description: description.trim(),
        imageFile,
      });
      navigate(`/report/success/${created.id}`);
    } catch (err) {
      setError(err.message || 'Failed to submit report.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PortalLayout>
      <header className="flex flex-col gap-1 pb-gutter-md border-b border-outline-variant">
        <h1 className="font-headline text-headline-lg text-on-surface">
          Report an Issue
        </h1>
        <p className="text-body-md text-on-surface-variant">
          Share what you noticed. EcoSignal helps route it to the right campus
          team.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left: EcoReport Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-lg"
        >
          {error && (
            <p className="p-3 rounded-md bg-coral-urgent text-on-coral-urgent text-body-sm">
              {error}
            </p>
          )}

          {/* Step 1: Category */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="text-label-lg text-on-surface">
              1. What kind of issue did you notice?
            </span>
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm"
              role="radiogroup"
              aria-label="Issue category"
            >
              {CATEGORY_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = category === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setCategory(opt.key)}
                    className={`text-left p-gutter-md rounded-md flex items-center gap-gutter-sm transition-colors duration-120 ${
                      active
                        ? 'border-2 border-primary bg-surface-container-low'
                        : 'border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 ${active ? 'text-primary' : 'text-secondary'}`}
                      aria-hidden="true"
                    />
                    <div className="flex flex-col">
                      <span className="text-label-lg text-on-surface">{opt.label}</span>
                      <span className="text-body-sm text-on-surface-variant">{opt.hint}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Location */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="text-label-lg text-on-surface">
              2. Where is it located?
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-on-surface">
                  Campus location
                </span>
                <select
                  value={building}
                  onChange={(e) => setBuilding(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  {BUILDINGS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-on-surface">
                  Specific area (optional)
                </span>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => {
                    setArea(e.target.value);
                    setError('');
                  }}
                  placeholder="Floor, room, corridor, or nearby landmark"
                  className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </label>
            </div>
            <CampusMap
              issues={mapIssues}
              mode="pick"
              selectedLocation={building}
              onSelectLocation={(name) => setBuilding(name)}
              compact
              showPopup={false}
              showFullMapLink
              title="Tap a Block on the LBRCE Campus Map"
              subtitle="Optionally select the affected location directly on the master plan"
            />
          </div>

          {/* Step 3: Title, Description & Optional Photo */}
          <div className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="text-label-lg text-on-surface">
                3. Short report title
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Leaking Drinking Fountain"
                className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-label-md text-on-surface">
                Describe what you observed
              </span>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setError('');
                }}
                placeholder="Briefly describe the issue so maintenance knows what tools to bring..."
                className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-label-md text-on-surface">
                Optional photograph
              </span>
              <div className="border border-dashed border-outline-variant rounded-md p-gutter-md bg-surface-container-low flex flex-wrap items-center gap-gutter-md">
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Attached report preview"
                    className="w-20 h-16 object-cover rounded-sm border border-outline-variant shrink-0"
                  />
                )}
                <div className="flex flex-col gap-0.5 flex-1 min-w-[160px]">
                  <span className="text-label-md text-on-surface truncate">
                    {imageName || 'No photo attached'}
                  </span>
                  <span className="text-body-sm text-on-surface-variant">
                    Clear photo helps EcoSignal &amp; staff verify faster. JPEG, PNG, or WebP. Maximum image size: 20 MB.
                  </span>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant text-label-md text-on-surface hover:bg-surface-container"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{imagePreview ? 'Replace' : 'Upload'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-surface-container-high">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:opacity-60 transition-colors duration-120"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{submitting ? 'Submitting…' : 'Submit EcoReport'}</span>
            </button>
          </div>
        </form>

        {/* Right: EcoSignal AI Advisory Panel */}
        <aside className="lg:col-span-5 flex flex-col gap-gutter-md">
          <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                </span>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  EcoSignal Assistant
                </h2>
              </div>
              <span className="text-label-sm text-on-surface-variant">
                Advisory only
              </span>
            </header>

            <p className="text-body-sm text-on-surface-variant">
              EcoSignal previews how your report may be triaged. Campus
              administrators make all final decisions.
            </p>

            <dl className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-surface-container-high">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-body-sm text-on-surface-variant">
                  Suggested category
                </dt>
                <dd className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-label-md">
                  {ecoSignal.categoryDisplay}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-body-sm text-on-surface-variant">
                  Suggested priority
                </dt>
                <dd
                  className={`px-2.5 py-0.5 rounded-full text-label-md ${
                    ecoSignal.priority === 'High'
                      ? 'bg-coral-urgent text-on-coral-urgent'
                      : ecoSignal.priority === 'Medium'
                      ? 'bg-amber-pending text-on-amber-pending'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {ecoSignal.priority} ({ecoSignal.priorityReason})
                </dd>
              </div>
              <div className="flex flex-col gap-1 pt-1">
                <dt className="text-body-sm text-on-surface-variant">
                  Recommended next action
                </dt>
                <dd className="text-body-md text-on-surface">
                  {ecoSignal.recommendedAction}
                </dd>
              </div>
            </dl>
          </section>

          {/* Possible Duplicate Warning (non-blocking per PRD FR-16) */}
          {ecoSignal.duplicate && (
            <section className="bg-amber-pending border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-2 text-on-amber-pending">
                <Copy className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h3 className="font-headline text-headline-sm">
                  Similar report nearby
                </h3>
              </div>
              <p className="text-body-sm text-on-amber-pending">
                <span className="font-mono font-semibold">{ecoSignal.duplicate.id}</span>{' '}
                is open at {ecoSignal.duplicate.building}, {ecoSignal.duplicate.area}.{' '}
                {ecoSignal.duplicateReason ? `${ecoSignal.duplicateReason}. ` : ''}
                You can support it instead, or still submit for administrator review.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => handleSupportDuplicate(ecoSignal.duplicate.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-label-md transition-colors duration-120 ${
                    supportedDuplicateId === ecoSignal.duplicate.id
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low'
                  }`}
                >
                  <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {supportedDuplicateId === ecoSignal.duplicate.id
                      ? `Supported ${ecoSignal.duplicate.id}`
                      : `Support ${ecoSignal.duplicate.id} instead`}
                  </span>
                </button>
              </div>
            </section>
          )}
        </aside>
      </div>
    </PortalLayout>
  );
}

export default ReportIssuePage;
