import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setOnUnauthorized, setToken } from '../services/api.js';
import { INITIAL_GREENCARE_TASKS } from '../data/seedData.js';

const GreenCampusContext = createContext(null);
export const GREEN_POINTS_PER_VERIFIED_REPORT = 20;

const PORTAL_META = {
  student: { roleLabel: 'Student', portalLabel: 'Student Portal' },
  faculty: { roleLabel: 'Faculty', portalLabel: 'Faculty Portal' },
  admin: { roleLabel: 'Administrator', portalLabel: 'Admin Operations' },
  maintenance: { roleLabel: 'Maintenance Staff', portalLabel: 'Field Tech Portal' },
};

function formatDateLabel(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function normalizeUser(raw) {
  if (!raw) return null;
  const meta = PORTAL_META[raw.role] || PORTAL_META.student;
  const subtitle =
    raw.role === 'student'
      ? `${raw.department || 'Student'} • ${raw.greenPoints ?? 0} pts`
      : raw.role === 'maintenance'
      ? `Field Tech • ${raw.specialty || 'Facilities'}`
      : raw.department || meta.roleLabel;
  return {
    ...raw,
    roleLabel: meta.roleLabel,
    portalLabel: meta.portalLabel,
    subtitle,
  };
}

function normalizeIssue(raw) {
  return {
    ...raw,
    createdAt: formatDateLabel(raw.createdAt),
    updatedAt: formatDateLabel(raw.updatedAt),
  };
}

export function getHomePathForRole(role) {
  switch (role) {
    case 'student':
      return '/student';
    case 'faculty':
      return '/faculty';
    case 'admin':
      return '/admin';
    case 'maintenance':
      return '/maintenance';
    default:
      return '/';
  }
}

export function GreenCampusProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);

  const [issues, setIssues] = useState([]);
  const [mapIssues, setMapIssues] = useState([]);
  const [staffWorkload, setStaffWorkload] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [greenCareTasks, setGreenCareTasks] = useState(INITIAL_GREENCARE_TASKS);
  const [readNotifIds, setReadNotifIds] = useState([]);
  const [preferences, setPreferences] = useState({
    emailUpdates: true,
    showGreenPoints: true,
  });

  // Register global 401 handler for expired JWTs
  useEffect(() => {
    setOnUnauthorized(() => {
      setCurrentUser(null);
      setIssues([]);
      setMapIssues([]);
      setStaffWorkload([]);
      setAnalytics(null);
      setSessionExpired(true);
    });
    return () => setOnUnauthorized(null);
  }, []);

  const refreshData = useCallback(async (userOverride) => {
    const activeUser = userOverride || currentUser;
    if (!activeUser) return;

    setDataLoading(true);
    setError('');
    try {
      const [issuesRes, mapRes] = await Promise.all([
        api.getIssues(),
        api.getMapIssues(),
      ]);
      setIssues((issuesRes.issues || []).map(normalizeIssue));
      setMapIssues((mapRes.issues || []).map(normalizeIssue));

      if (activeUser.role === 'admin') {
        const [analyticsRes, staffRes] = await Promise.all([
          api.getAnalytics(),
          api.getStaff(),
        ]);
        setAnalytics(analyticsRes);
        setStaffWorkload(
          (staffRes.staff || []).map((m) => ({
            ...m,
            maxCapacity: 4,
            note: m.specialty || 'Maintenance Specialist',
          }))
        );
      } else {
        setAnalytics(null);
        setStaffWorkload([]);
      }
    } catch (err) {
      setError(err.message || 'Failed to load campus records.');
    } finally {
      setDataLoading(false);
    }
  }, [currentUser]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.me();
      const normalized = normalizeUser(res.user);
      setCurrentUser(normalized);
      return normalized;
    } catch {
      return null;
    }
  }, []);

  // Restore JWT session on browser refresh
  useEffect(() => {
    let active = true;
    async function restore() {
      const token = getToken();
      if (!token) {
        if (active) setAuthLoading(false);
        return;
      }
      try {
        const res = await api.me();
        if (!active) return;
        const user = normalizeUser(res.user);
        setCurrentUser(user);
        setSessionExpired(false);
        await refreshData(user);
      } catch {
        if (!active) return;
        setToken('');
        setCurrentUser(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    }
    restore();
    return () => {
      active = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function login(email, password) {
    setError('');
    const res = await api.login(email, password);
    setToken(res.token);
    setSessionExpired(false);
    const user = normalizeUser(res.user);
    setCurrentUser(user);
    await refreshData(user);
    return getHomePathForRole(user.role);
  }

  async function register({ name, email, password, confirmPassword, role, department }) {
    setError('');
    const res = await api.register({ name, email, password, confirmPassword, role, department });
    setToken(res.token);
    setSessionExpired(false);
    const user = normalizeUser(res.user);
    setCurrentUser(user);
    await refreshData(user);
    return getHomePathForRole(user.role);
  }

  function signOut() {
    setToken('');
    setCurrentUser(null);
    setIssues([]);
    setMapIssues([]);
    setStaffWorkload([]);
    setAnalytics(null);
    setSessionExpired(false);
    setError('');
  }

  async function createIssue({ title, category, building, area, description, imageFile }) {
    const fd = new FormData();
    fd.append('title', title.trim() || `${category} issue at ${building}`);
    fd.append('category', category);
    fd.append('building', building);
    fd.append('area', area.trim() || 'General area');
    fd.append('description', description.trim());
    if (imageFile) {
      fd.append('image', imageFile);
    }

    const res = await api.createIssue(fd);
    const created = normalizeIssue(res.issue);
    setIssues((prev) => [created, ...prev]);
    await refreshData();
    return created;
  }

  async function toggleMeToo(issueId) {
    const res = await api.toggleSupport(issueId);
    const updated = normalizeIssue(res.issue);
    setIssues((prev) => prev.map((i) => (i.id === issueId ? updated : i)));
    return updated;
  }

  async function updatePriority(issueId, priority) {
    const res = await api.updatePriority(issueId, priority);
    const updated = normalizeIssue(res.issue);
    setIssues((prev) => prev.map((i) => (i.id === issueId ? updated : i)));
    return updated;
  }

  async function assignIssue(issueId, { staffId, priority, dueDate, instructions }) {
    const res = await api.assignIssue(issueId, { staffId, priority, dueDate, instructions });
    const updated = normalizeIssue(res.issue);
    setIssues((prev) => prev.map((i) => (i.id === issueId ? updated : i)));
    await refreshData();
    return updated;
  }

  async function confirmDuplicate(issueId, originalTrackingId) {
    const res = await api.resolveDuplicate(issueId, 'confirm', originalTrackingId);
    await refreshData();
    return normalizeIssue(res.issue);
  }

  async function dismissDuplicate(issueId) {
    const res = await api.resolveDuplicate(issueId, 'dismiss');
    const updated = normalizeIssue(res.issue);
    setIssues((prev) => prev.map((i) => (i.id === issueId ? updated : i)));
    return updated;
  }

  async function startTask(issueId) {
    const res = await api.startTask(issueId);
    const updated = normalizeIssue(res.issue);
    setIssues((prev) => prev.map((i) => (i.id === issueId ? updated : i)));
    await refreshData();
    return updated;
  }

  async function submitWork(issueId, { completionNote, imageFile, checklist }) {
    const fd = new FormData();
    if (completionNote) fd.append('completionNote', completionNote);
    if (checklist) fd.append('checklist', JSON.stringify(checklist));
    if (imageFile) fd.append('image', imageFile);

    const res = await api.submitWork(issueId, fd);
    const updated = normalizeIssue(res.issue);
    setIssues((prev) => prev.map((i) => (i.id === issueId ? updated : i)));
    await refreshData();
    return updated;
  }

  async function reportUnable(issueId, reason) {
    const res = await api.reportUnable(issueId, reason);
    const updated = normalizeIssue(res.issue);
    setIssues((prev) => prev.map((i) => (i.id === issueId ? updated : i)));
    await refreshData();
    return updated;
  }

  async function verifyIssue(issueId, { decision, note }) {
    const res = await api.verifyIssue(issueId, decision, note);
    const updated = normalizeIssue(res.issue);
    setIssues((prev) => prev.map((i) => (i.id === issueId ? updated : i)));
    await Promise.all([refreshData(), refreshUser()]);
    return updated;
  }

  function scheduleGreenCareInspection({ title, location, assignedTo, nextDate, notes }) {
    setGreenCareTasks((prev) => [
      {
        id: `GRC-0${prev.length + 1}`,
        title,
        location,
        assignedTo,
        status: 'Scheduled',
        nextDate,
        notes,
      },
      ...prev,
    ]);
  }

  // Build real in-app notifications from live MongoDB issues
  const notifications = useMemo(() => {
    return issues.slice(0, 12).map((issue) => {
      const type =
        issue.status === 'Resolved'
          ? 'resolved'
          : issue.status === 'Rework Required' || issue.status === 'Unable to Complete'
          ? 'rework'
          : 'progress';
      const latest = issue.timeline?.[issue.timeline.length - 1];
      return {
        id: `notif-${issue.id}-${issue.status}`,
        type,
        title: `${issue.id} • ${issue.status}`,
        message: `${issue.title} (${issue.building}) — ${latest?.detail || issue.updatedAt}`,
        time: issue.updatedAt,
        unread: !readNotifIds.includes(`notif-${issue.id}-${issue.status}`),
        issueId: issue.id,
      };
    });
  }, [issues, readNotifIds]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  function markAllNotificationsRead() {
    setReadNotifIds(notifications.map((n) => n.id));
  }

  function markNotificationRead(id) {
    setReadNotifIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  const value = {
    currentUser,
    authLoading,
    dataLoading,
    error,
    setError,
    sessionExpired,
    login,
    register,
    signOut,
    refreshData,
    refreshUser,
    issues,
    mapIssues,
    analytics,
    staffWorkload,
    createIssue,
    toggleMeToo,
    updatePriority,
    assignIssue,
    confirmDuplicate,
    dismissDuplicate,
    startTask,
    submitWork,
    reportUnable,
    verifyIssue,
    greenCareTasks,
    scheduleGreenCareInspection,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    markNotificationRead,
    preferences,
    setPreferences,
  };

  return (
    <GreenCampusContext.Provider value={value}>
      {children}
    </GreenCampusContext.Provider>
  );
}

export function useGreenCampus() {
  const ctx = useContext(GreenCampusContext);
  if (!ctx) {
    throw new Error('useGreenCampus must be used inside GreenCampusProvider');
  }
  return ctx;
}
