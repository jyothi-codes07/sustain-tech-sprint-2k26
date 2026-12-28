import { Link, NavLink } from 'react-router-dom';
import { Bell, History, Home, Map, User, Wrench } from 'lucide-react';
import { useGreenCampus } from '../context/GreenCampusContext.jsx';

/**
 * Mobile-first layout strictly matching Stitch Maintenance screens.
 * Sticky top header + max-w-md content column + sticky bottom navigation bar.
 */
function MaintenanceLayout({ children, title = 'My Tasks', subtitle, headerLeft, maxWidth = 'max-w-md' }) {
  const { currentUser, unreadCount } = useGreenCampus();
  const displaySubtitle = subtitle || `${currentUser?.name || 'Marcus Thorne'} • Field Tech`;

  return (
    <div className="min-h-screen bg-surface text-on-surface pb-24">
      <header className="bg-surface-container-low border-b border-outline-variant px-gutter-md py-3.5 sticky top-0 z-10">
        <div className={`${maxWidth} mx-auto flex items-center justify-between gap-2`}>
          {headerLeft ? (
            headerLeft
          ) : (
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-primary text-on-primary shrink-0">
                <Wrench className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="flex flex-col leading-tight min-w-0">
                <span className="font-headline text-headline-sm text-on-surface truncate">
                  {title}
                </span>
                <span className="text-body-sm text-on-surface-variant truncate">
                  {displaySubtitle}
                </span>
              </div>
            </div>
          )}

          <Link
            to="/notifications"
            aria-label="Notifications"
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface shrink-0"
          >
            <Bell className="w-5 h-5" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-coral-urgent text-on-coral-urgent text-[10px] font-semibold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </Link>
        </div>
      </header>

      <main className={`p-gutter-md flex flex-col gap-gutter-md ${maxWidth} mx-auto`}>
        {children}
      </main>

      {/* Sticky Mobile Bottom Navigation */}
      <nav
        aria-label="Maintenance navigation"
        className="fixed bottom-0 inset-x-0 bg-surface-container-lowest border-t border-outline-variant px-2 py-2 z-20"
      >
        <div className="max-w-md mx-auto flex items-center justify-around">
          <NavLink
            to="/maintenance"
            end
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-1 px-2 ${
                isActive ? 'text-primary' : 'text-on-surface-variant'
              }`
            }
          >
            <Home className="w-5 h-5" aria-hidden="true" />
            <span className="text-label-sm">Overview</span>
          </NavLink>
          <NavLink
            to="/maintenance/tasks"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-1 px-2 ${
                isActive ? 'text-primary' : 'text-on-surface-variant'
              }`
            }
          >
            <Wrench className="w-5 h-5" aria-hidden="true" />
            <span className="text-label-sm">Tasks</span>
          </NavLink>
          <NavLink
            to="/campus-map"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-1 px-2 ${
                isActive ? 'text-primary' : 'text-on-surface-variant'
              }`
            }
          >
            <Map className="w-5 h-5" aria-hidden="true" />
            <span className="text-label-sm">Map</span>
          </NavLink>
          <NavLink
            to="/maintenance/history"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-1 px-2 ${
                isActive ? 'text-primary' : 'text-on-surface-variant'
              }`
            }
          >
            <History className="w-5 h-5" aria-hidden="true" />
            <span className="text-label-sm">History</span>
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-1 px-2 ${
                isActive ? 'text-primary' : 'text-on-surface-variant'
              }`
            }
          >
            <User className="w-5 h-5" aria-hidden="true" />
            <span className="text-label-sm">Profile</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}

export default MaintenanceLayout;
