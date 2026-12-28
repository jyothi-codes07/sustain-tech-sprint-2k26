import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { getHomePathForRole, useGreenCampus } from '../context/GreenCampusContext.jsx';

// Auth & Reporting
import WelcomeSignInPage from '../pages/auth/WelcomeSignInPage.jsx';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage.jsx';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage.jsx';
import ReportIssuePage from '../pages/shared/ReportIssuePage.jsx';
import ReportSuccessPage from '../pages/shared/ReportSuccessPage.jsx';

// Student
import StudentOverviewPage from '../pages/student/StudentOverviewPage.jsx';
import StudentMyReportsPage from '../pages/student/StudentMyReportsPage.jsx';
import StudentReportDetailsPage from '../pages/student/StudentReportDetailsPage.jsx';
import StudentCampusImpactPage from '../pages/student/StudentCampusImpactPage.jsx';

// Faculty
import FacultyOverviewPage from '../pages/faculty/FacultyOverviewPage.jsx';
import FacultyMyReportsPage from '../pages/faculty/FacultyMyReportsPage.jsx';

// Administrator
import AdminOverviewPage from '../pages/admin/AdminOverviewPage.jsx';
import AdminIssuesPage from '../pages/admin/AdminIssuesPage.jsx';
import AdminIssueDetailsPage from '../pages/admin/AdminIssueDetailsPage.jsx';
import AdminAssignStaffPage from '../pages/admin/AdminAssignStaffPage.jsx';
import AdminStaffPage from '../pages/admin/AdminStaffPage.jsx';
import AdminVerifyPage from '../pages/admin/AdminVerifyPage.jsx';
import AdminIntelligencePage from '../pages/admin/AdminIntelligencePage.jsx';
import AdminGreenCarePage from '../pages/admin/AdminGreenCarePage.jsx';

// Maintenance (Mobile-First)
import MaintenanceTasksPage from '../pages/maintenance/MaintenanceTasksPage.jsx';
import MaintenanceTaskDetailsPage from '../pages/maintenance/MaintenanceTaskDetailsPage.jsx';
import MaintenanceWorkProgressPage from '../pages/maintenance/MaintenanceWorkProgressPage.jsx';
import MaintenanceHistoryPage from '../pages/maintenance/MaintenanceHistoryPage.jsx';

// Shared
import CampusMapPage from '../pages/shared/CampusMapPage.jsx';
import NotificationsPage from '../pages/shared/NotificationsPage.jsx';
import ProfileSettingsPage from '../pages/shared/ProfileSettingsPage.jsx';
import SearchResultsPage from '../pages/shared/SearchResultsPage.jsx';
import UiStatesPage from '../pages/shared/UiStatesPage.jsx';

/**
 * Simple role-aware route guard.
 * Enforces UI separation (e.g. students & maintenance cannot open admin tools).
 * Note: Real security enforcement belongs on the backend API once integrated.
 */
function RoleRoute({ allow, children }) {
  const { currentUser, authLoading } = useGreenCampus();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-gutter-md">
        <p className="text-body-md text-on-surface-variant">Restoring your session…</p>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/" replace />;
  }

  if (!allow.includes(currentUser.role)) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-gutter-md">
        <div className="max-w-md w-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-coral-urgent text-on-coral-urgent">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </span>
          <h1 className="font-headline text-headline-sm text-on-surface">
            Restricted workspace
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Your current role ({currentUser.roleLabel}) does not have access to
            this page.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              to={getHomePathForRole(currentUser.role)}
              className="px-5 py-2.5 rounded-full bg-primary text-on-primary text-label-md hover:bg-primary-container"
            >
              Return to My Portal
            </Link>
            <Link
              to="/profile"
              className="px-5 py-2.5 rounded-full border border-outline-variant text-on-surface text-label-md hover:bg-surface-container-low"
            >
              Switch Role
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Entry / Auth */}
      <Route path="/" element={<WelcomeSignInPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Reporting (Student & Faculty) */}
      <Route
        path="/report"
        element={
          <RoleRoute allow={['student', 'faculty', 'admin']}>
            <ReportIssuePage />
          </RoleRoute>
        }
      />
      <Route
        path="/report/success/:trackingId"
        element={
          <RoleRoute allow={['student', 'faculty', 'admin']}>
            <ReportSuccessPage />
          </RoleRoute>
        }
      />

      {/* Student Portal */}
      <Route
        path="/student"
        element={
          <RoleRoute allow={['student']}>
            <StudentOverviewPage />
          </RoleRoute>
        }
      />
      <Route
        path="/student/reports"
        element={
          <RoleRoute allow={['student']}>
            <StudentMyReportsPage />
          </RoleRoute>
        }
      />
      <Route
        path="/student/reports/:id"
        element={
          <RoleRoute allow={['student', 'faculty', 'admin']}>
            <StudentReportDetailsPage />
          </RoleRoute>
        }
      />
      <Route
        path="/student/impact"
        element={
          <RoleRoute allow={['student', 'faculty', 'admin']}>
            <StudentCampusImpactPage />
          </RoleRoute>
        }
      />

      {/* Faculty Portal */}
      <Route
        path="/faculty"
        element={
          <RoleRoute allow={['faculty']}>
            <FacultyOverviewPage />
          </RoleRoute>
        }
      />
      <Route
        path="/faculty/reports"
        element={
          <RoleRoute allow={['faculty']}>
            <FacultyMyReportsPage />
          </RoleRoute>
        }
      />

      {/* Administrator Portal */}
      <Route
        path="/admin"
        element={
          <RoleRoute allow={['admin']}>
            <AdminOverviewPage />
          </RoleRoute>
        }
      />
      <Route
        path="/admin/issues"
        element={
          <RoleRoute allow={['admin']}>
            <AdminIssuesPage />
          </RoleRoute>
        }
      />
      <Route
        path="/admin/issues/:id"
        element={
          <RoleRoute allow={['admin']}>
            <AdminIssueDetailsPage />
          </RoleRoute>
        }
      />
      <Route
        path="/admin/issues/:id/assign"
        element={
          <RoleRoute allow={['admin']}>
            <AdminAssignStaffPage />
          </RoleRoute>
        }
      />
      <Route
        path="/admin/issues/:id/verify"
        element={
          <RoleRoute allow={['admin']}>
            <AdminVerifyPage />
          </RoleRoute>
        }
      />
      <Route
        path="/admin/staff"
        element={
          <RoleRoute allow={['admin']}>
            <AdminStaffPage />
          </RoleRoute>
        }
      />
      <Route
        path="/admin/intelligence"
        element={
          <RoleRoute allow={['admin']}>
            <AdminIntelligencePage />
          </RoleRoute>
        }
      />
      <Route
        path="/admin/greencare"
        element={
          <RoleRoute allow={['admin']}>
            <AdminGreenCarePage />
          </RoleRoute>
        }
      />

      {/* Maintenance Staff Mobile Portal */}
      <Route
        path="/maintenance"
        element={
          <RoleRoute allow={['maintenance']}>
            <MaintenanceTasksPage />
          </RoleRoute>
        }
      />
      <Route
        path="/maintenance/tasks"
        element={
          <RoleRoute allow={['maintenance']}>
            <MaintenanceTasksPage />
          </RoleRoute>
        }
      />
      <Route
        path="/maintenance/tasks/:id"
        element={
          <RoleRoute allow={['maintenance']}>
            <MaintenanceTaskDetailsPage />
          </RoleRoute>
        }
      />
      <Route
        path="/maintenance/tasks/:id/progress"
        element={
          <RoleRoute allow={['maintenance']}>
            <MaintenanceWorkProgressPage />
          </RoleRoute>
        }
      />
      <Route
        path="/maintenance/history"
        element={
          <RoleRoute allow={['maintenance']}>
            <MaintenanceHistoryPage />
          </RoleRoute>
        }
      />

      {/* Shared Utility Screens */}
      <Route
        path="/campus-map"
        element={
          <RoleRoute allow={['student', 'faculty', 'admin', 'maintenance']}>
            <CampusMapPage />
          </RoleRoute>
        }
      />
      <Route path="/notifications" element={<NotificationsPage />} />
      <Route path="/profile" element={<ProfileSettingsPage />} />
      <Route path="/search" element={<SearchResultsPage />} />
      <Route path="/ui-states" element={<UiStatesPage />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
