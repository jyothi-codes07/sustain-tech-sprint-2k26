import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { getHomePathForRole, useGreenCampus } from '../../context/GreenCampusContext.jsx';

function ProfileSettingsPage() {
  const { currentUser, preferences, setPreferences, signOut } = useGreenCampus();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);

  const user = currentUser || {
    name: 'Campus User',
    initials: 'GC',
    email: '',
    role: 'student',
    roleLabel: 'Student',
    department: '',
  };
  const backPath = getHomePathForRole(user.role);

  function handleSave(e) {
    e.preventDefault();
    setSaved(true);
  }

  function handleSignOut() {
    signOut();
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <div className="max-w-4xl mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg">
        <header className="flex items-center justify-between pb-gutter-md border-b border-outline-variant">
          <div className="flex flex-col gap-1">
            <Link
              to={backPath}
              className="inline-flex items-center gap-1.5 text-label-md text-primary hover:underline w-fit"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Overview</span>
            </Link>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Profile &amp; Account Settings
            </h1>
          </div>
        </header>

        {saved && (
          <div className="p-3.5 rounded-md bg-mint-positive text-on-mint-positive flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="text-body-md">Preferences saved.</span>
          </div>
        )}

        {/* Identity Block */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex items-center gap-gutter-md">
          <div
            className="w-16 h-16 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-headline text-headline-md shrink-0"
            aria-hidden="true"
          >
            {user.initials}
          </div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <h2 className="font-headline text-headline-sm text-on-surface">
              {user.name}
            </h2>
            <p className="text-body-md text-on-surface-variant break-words">
              {user.email} • {user.roleLabel} ({user.department})
            </p>
          </div>
        </section>

        {/* Seeded Account Reference */}
        <section className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
          <h3 className="font-headline text-headline-sm text-on-surface">
            Authenticated Session (MongoDB + JWT)
          </h3>
          <p className="text-body-sm text-on-surface-variant">
            Role switching requires signing out and logging in with valid
            credentials so server-side authorization is strictly enforced.
          </p>
        </section>

        {/* Preferences Form */}
        <form
          onSubmit={handleSave}
          className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-lg"
        >
          <section className="flex flex-col gap-gutter-sm">
            <h3 className="font-headline text-headline-sm text-on-surface">
              Notification preferences
            </h3>
            <label className="flex items-center justify-between gap-4 py-2 border-b border-surface-container-high cursor-pointer">
              <span className="text-body-md text-on-surface">
                In-app updates when my report status changes
              </span>
              <input
                type="checkbox"
                checked={preferences.emailUpdates}
                onChange={(e) => {
                  setSaved(false);
                  setPreferences((p) => ({ ...p, emailUpdates: e.target.checked }));
                }}
                className="w-4 h-4 accent-primary"
              />
            </label>
            <label className="flex items-center justify-between gap-4 py-2 border-b border-surface-container-high cursor-pointer">
              <span className="text-body-md text-on-surface">
                Show Green Points &amp; community highlights
              </span>
              <input
                type="checkbox"
                checked={preferences.showGreenPoints}
                onChange={(e) => {
                  setSaved(false);
                  setPreferences((p) => ({ ...p, showGreenPoints: e.target.checked }));
                }}
                className="w-4 h-4 accent-primary"
              />
            </label>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-gutter-sm">
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2 rounded-full border border-outline-variant text-label-md text-error hover:bg-error-container transition-colors duration-120"
            >
              Sign out
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors duration-120"
            >
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfileSettingsPage;
