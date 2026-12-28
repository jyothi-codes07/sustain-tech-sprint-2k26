import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  CheckCircle2,
  ClipboardList,
  Home,
  Inbox,
  LayoutDashboard,
  LogOut,
  Map,
  PlusCircle,
  Search,
  Trees,
  Users,
} from 'lucide-react';
import { useGreenCampus } from '../context/GreenCampusContext.jsx';

const NAV_BY_ROLE = {
  student: [
    { to: '/student', label: 'Overview', icon: Home, end: true },
    { to: '/report', label: 'Report an Issue', icon: PlusCircle },
    { to: '/student/reports', label: 'My Reports', icon: ClipboardList },
    { to: '/campus-map', label: 'Campus Map', icon: Map },
    { to: '/student/impact', label: 'Campus Impact', icon: Trees },
  ],
  faculty: [
    { to: '/faculty', label: 'Overview', icon: Home, end: true },
    { to: '/report', label: 'Report an Issue', icon: PlusCircle },
    { to: '/faculty/reports', label: 'My Reports', icon: ClipboardList },
    { to: '/campus-map', label: 'Campus Map', icon: Map },
    { to: '/student/impact', label: 'Sustainability Overview', icon: BarChart3 },
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/issues', label: 'Issue Management', icon: Inbox },
    { to: '/campus-map', label: 'Campus Map', icon: Map },
    { to: '/admin/staff', label: 'Staff & Assignments', icon: Users },
    { to: '/admin/intelligence', label: 'Campus Intelligence', icon: BarChart3 },
    { to: '/admin/greencare', label: 'GreenCare', icon: Trees },
  ],
};

function PortalLayout({ children, maxWidth = 'max-w-6xl' }) {
  const { currentUser, unreadCount, signOut } = useGreenCampus();
  const navigate = useNavigate();
  const location = useLocation();
  const successMessage = location.state?.successMessage || '';

  const role = currentUser?.role && NAV_BY_ROLE[currentUser.role] ? currentUser.role : 'student';
  const navItems = NAV_BY_ROLE[role];
  const portalLabel = currentUser?.portalLabel || 'Student Portal';
  const userName = currentUser?.name || 'Maya Chen';
  const userInitials = currentUser?.initials || 'MC';
  const userSubtitle = currentUser?.subtitle || 'Environmental Sci • 120 pts';

  function handleSignOut() {
    signOut();
    navigate('/');
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      {/* Shared Desktop Sidebar (240–256px) + Responsive Mobile Top Nav */}
      <aside className="w-full lg:w-64 bg-surface-container-low border-b lg:border-b-0 lg:border-r border-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col justify-between gap-gutter-md lg:gap-gutter-lg shrink-0">
        <div className="flex flex-col gap-gutter-md lg:gap-gutter-lg">
          <div className="flex items-center justify-between gap-2">
            <Link to={navItems[0].to} className="flex items-center gap-gutter-sm">
              <img
                src="/images/lbrce-logo.png"
                alt="LBRCE Emblem"
                className="h-10 w-auto object-contain rounded-md bg-white p-0.5 border border-outline-variant shrink-0"
              />
              <div className="flex flex-col leading-tight">
                <span className="font-headline text-headline-sm text-on-surface">
                  GreenCampus
                </span>
                <span className="text-body-sm text-on-surface-variant">
                  {portalLabel}
                </span>
              </div>
            </Link>

            <div className="flex items-center gap-1.5 lg:hidden">
              <Link
                to="/search"
                aria-label="Search campus"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/notifications"
                aria-label="Notifications"
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-coral-urgent text-on-coral-urgent text-[10px] font-semibold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
            </div>
          </div>

          <nav aria-label={`${role} navigation`} className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-3 px-3.5 py-2.5 rounded-md font-label text-label-lg whitespace-nowrap transition-colors duration-120 min-w-0 ${
                      isActive
                        ? 'bg-secondary-container text-on-secondary-container'
                        : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Subtle Shared Utility Links (Desktop) */}
          <div className="hidden lg:flex flex-col gap-1 pt-gutter-sm border-t border-outline-variant">
            <NavLink
              to="/search"
              className={({ isActive }) =>
                `inline-flex items-center gap-3 px-3.5 py-2 rounded-md text-label-md whitespace-nowrap transition-colors duration-120 ${
                  isActive
                    ? 'bg-secondary-container text-on-secondary-container'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`
              }
            >
              <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Search Campus</span>
            </NavLink>
            <NavLink
              to="/notifications"
              className={({ isActive }) =>
                `inline-flex items-center justify-between gap-2 px-3.5 py-2 rounded-md text-label-md whitespace-nowrap transition-colors duration-120 ${
                  isActive
                    ? 'bg-secondary-container text-on-secondary-container'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`
              }
            >
              <span className="inline-flex items-center gap-3">
                <Bell className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Notifications</span>
              </span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-coral-urgent text-on-coral-urgent text-body-sm font-semibold tabular-nums">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          </div>
        </div>

        {/* User Profile Card + Sign Out */}
        <div className="hidden lg:flex flex-col gap-2">
          <Link
            to="/profile"
            className="flex items-center gap-3 p-3 rounded-md bg-surface-container-lowest border border-outline-variant hover:border-primary transition-colors duration-120"
          >
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center font-label text-label-lg shrink-0 ${
                role === 'admin'
                  ? 'bg-primary text-on-primary'
                  : 'bg-secondary-container text-on-secondary-container'
              }`}
              aria-hidden="true"
            >
              {userInitials}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-label-lg text-on-surface truncate">{userName}</span>
              <span className="text-body-sm text-on-surface-variant truncate">{userSubtitle}</span>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-full text-label-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-120"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 p-gutter-md lg:p-gutter-xl ${maxWidth} mx-auto w-full flex flex-col gap-gutter-lg`}>
        {successMessage && (
          <div className="p-3.5 rounded-md bg-mint-positive text-on-mint-positive border border-outline-variant flex items-center gap-2 text-body-md">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{successMessage}</span>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}

export default PortalLayout;
