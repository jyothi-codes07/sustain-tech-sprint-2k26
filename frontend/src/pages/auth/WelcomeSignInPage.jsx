import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Mail,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { getHomePathForRole, useGreenCampus } from '../../context/GreenCampusContext.jsx';

const ROLE_OPTIONS = [
  {
    key: 'student',
    label: 'Student',
    subtitle: 'Report issues & support peers',
    email: 'maya.chen@lbrce.ac.in',
    icon: GraduationCap,
  },
  {
    key: 'faculty',
    label: 'Faculty',
    subtitle: 'Lab & building sustainability',
    email: 'prof.patel@lbrce.ac.in',
    icon: BookOpen,
  },
  {
    key: 'admin',
    label: 'Administrator',
    subtitle: 'Triage, assign & verify work',
    email: 'elena.vance@lbrce.ac.in',
    icon: ShieldCheck,
  },
  {
    key: 'maintenance',
    label: 'Maintenance Staff',
    subtitle: 'Field tasks & photo proof',
    email: 'marcus.thorne@lbrce.ac.in',
    icon: Wrench,
  },
];

function WelcomeSignInPage() {
  const { currentUser, authLoading, sessionExpired, login, register } = useGreenCampus();
  const navigate = useNavigate();
  const location = useLocation();
  const successMessage = location.state?.successMessage || '';

  const [mode, setMode] = useState('signin'); // 'signin' | 'register'
  const [selectedRole, setSelectedRole] = useState('student');
  const [email, setEmail] = useState('maya.chen@lbrce.ac.in');
  const [password, setPassword] = useState('GreenCampus@123');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('');
  const [registerRole, setRegisterRole] = useState('student');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && currentUser) {
      navigate(getHomePathForRole(currentUser.role), { replace: true });
    }
  }, [authLoading, currentUser, navigate]);

  const activeRoleObj = ROLE_OPTIONS.find((r) => r.key === selectedRole) || ROLE_OPTIONS[0];

  function handleSelectRole(roleOption) {
    setSelectedRole(roleOption.key);
    setEmail(roleOption.email);
    setError('');
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    if (nextMode === 'register') {
      // Never prefill demo email or predefined demo password for new users
      setEmail('');
      setPassword('');
      setConfirmPassword('');
    } else {
      const roleObj = ROLE_OPTIONS.find((r) => r.key === selectedRole) || ROLE_OPTIONS[0];
      setEmail(roleObj.email);
      setPassword('GreenCampus@123');
      setConfirmPassword('');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      const trimmedName = fullName.trim();
      const normalizedEmail = email.trim().toLowerCase();
      if (!trimmedName) {
        setError('Please enter your full name.');
        return;
      }
      if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        setError('Please enter a valid college email address.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Password and Confirm Password do not match.');
        return;
      }
      setSubmitting(true);
      try {
        const path = await register({
          name: trimmedName,
          email: normalizedEmail,
          password,
          confirmPassword,
          role: registerRole,
          department: department.trim(),
        });
        navigate(path, {
          replace: true,
          state: {
            successMessage: `Registration successful! Welcome to GreenCampus, ${trimmedName}.`,
          },
        });
      } catch (err) {
        setError(err.message || 'Registration failed.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter your university email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const path = await login(email.trim(), password);
      navigate(path);
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface text-on-surface">
      {/* Left Editorial / Campus Vision Column (Stitch welcome_sign_in) */}
      <section className="lg:col-span-6 bg-surface-container-low border-b lg:border-b-0 lg:border-r border-outline-variant p-gutter-lg lg:p-section flex flex-col justify-between gap-gutter-xl">
        <div className="flex flex-col gap-gutter-lg">
          <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-gutter-sm">
              <img
                src="/images/lbrce-logo.png"
                alt="Lakireddy Balireddy College of Engineering (LBRCE) Emblem"
                className="h-11 sm:h-12 w-auto object-contain rounded-md bg-white p-0.5 border border-outline-variant shrink-0"
              />
              <div className="flex flex-col leading-tight">
                <span className="font-headline text-headline-sm text-on-surface">
                  GreenCampus
                </span>
                <span className="text-body-sm text-on-surface-variant">
                  Lakireddy Balireddy College of Engineering (LBRCE)
                </span>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint-positive text-on-mint-positive text-label-md shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Demo Live</span>
            </span>
          </header>

          <div className="flex flex-col gap-gutter-md max-w-prose">
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
              Small Actions. Greener Campuses.
            </h1>
            <p className="text-body-lg text-on-surface-variant text-pretty">
              Turning Campus Challenges into Sustainable Action. Report water
              leaks, energy waste, and green-space needs in seconds—and follow
              every issue to verified resolution.
            </p>
          </div>

          <figure className="rounded-lg overflow-hidden border border-outline-variant bg-surface-container-lowest">
            <img
              src="/images/lbrce-campus-building.jpg"
              alt="Main building of Lakireddy Balireddy College of Engineering"
              className="w-full aspect-[16/9] sm:aspect-[2/1] max-h-72 object-cover object-center"
            />
            <figcaption className="px-4 py-3 flex flex-wrap items-center justify-between gap-gutter-sm border-t border-outline-variant">
              <span className="text-body-sm text-on-surface-variant">
                Notice → Report → Understand → Assign → Act → Verify → Improve
              </span>
              <span className="font-mono text-mono-md text-primary tabular-nums">
                CSI 82/100 (Demo)
              </span>
            </figcaption>
          </figure>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-1">
            <span className="font-headline text-headline-md text-primary tabular-nums">
              142
            </span>
            <span className="text-body-sm text-on-surface-variant">
              Reports resolved (demo)
            </span>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-1">
            <span className="font-headline text-headline-md text-primary tabular-nums">
              18h
            </span>
            <span className="text-body-sm text-on-surface-variant">
              Median resolution (demo)
            </span>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-1">
            <span className="font-headline text-headline-md text-primary tabular-nums">
              94%
            </span>
            <span className="text-body-sm text-on-surface-variant">
              Photo-verified (demo)
            </span>
          </div>
        </div>
      </section>

      {/* Right Role-Aware Sign-In / Register Column */}
      <main className="lg:col-span-6 p-gutter-lg lg:p-section flex items-center justify-center">
        <div className="w-full max-w-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-headline text-headline-lg text-on-surface">
                {mode === 'signin' ? 'Sign in to GreenCampus' : 'Create campus account'}
              </h2>
              <div className="inline-flex rounded-full bg-surface-container p-1 border border-outline-variant">
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className={`px-3 py-1 rounded-full text-label-md transition-colors duration-120 ${
                    mode === 'signin'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`px-3 py-1 rounded-full text-label-md transition-colors duration-120 ${
                    mode === 'register'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Register
                </button>
              </div>
            </div>
            <p className="text-body-md text-on-surface-variant">
              {mode === 'signin'
                ? 'Choose your campus role to preview its focused workspace, or sign in with your university email.'
                : 'Public registration is available for Student and Faculty accounts only.'}
            </p>
          </div>

          {mode === 'signin' ? (
            <div className="flex flex-col gap-gutter-sm">
              <span className="text-label-md text-on-surface">Select your role</span>
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm"
                role="radiogroup"
                aria-label="Campus role"
              >
                {ROLE_OPTIONS.map((role) => {
                  const Icon = role.icon;
                  const isSelected = selectedRole === role.key;
                  return (
                    <button
                      key={role.key}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectRole(role)}
                      className={`text-left p-gutter-md rounded-md bg-surface-container-lowest flex items-start gap-gutter-sm transition-colors duration-120 ${
                        isSelected
                          ? 'border-2 border-primary'
                          : 'border border-outline-variant hover:bg-surface-container-low'
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 mt-0.5 shrink-0 ${
                          isSelected ? 'text-primary' : 'text-secondary'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="flex flex-col gap-0.5">
                        <span className="text-label-lg text-on-surface">
                          {role.label}
                        </span>
                        <span className="text-body-sm text-on-surface-variant">
                          {role.subtitle}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              <span className="text-label-md text-on-surface">Account type</span>
              <div className="grid grid-cols-2 gap-gutter-sm" role="radiogroup" aria-label="Public account type">
                {ROLE_OPTIONS.filter((r) => r.key === 'student' || r.key === 'faculty').map((role) => {
                  const Icon = role.icon;
                  const isSelected = registerRole === role.key;
                  return (
                    <button
                      key={role.key}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setRegisterRole(role.key)}
                      className={`text-left p-gutter-md rounded-md bg-surface-container-lowest flex items-center gap-gutter-sm transition-colors duration-120 ${
                        isSelected
                          ? 'border-2 border-primary'
                          : 'border border-outline-variant hover:bg-surface-container-low'
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 shrink-0 ${isSelected ? 'text-primary' : 'text-secondary'}`}
                        aria-hidden="true"
                      />
                      <span className="text-label-lg text-on-surface">{role.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sign-In / Register Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
          >
            {successMessage && !error && (
              <p className="p-3 rounded-md bg-mint-positive text-on-mint-positive text-body-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{successMessage}</span>
              </p>
            )}
            {sessionExpired && !error && (
              <p className="p-3 rounded-md bg-amber-pending text-on-amber-pending text-body-sm">
                Your session expired. Please sign in again.
              </p>
            )}
            {error && (
              <p className="p-3 rounded-md bg-coral-urgent text-on-coral-urgent text-body-sm">
                {error}
              </p>
            )}

            {mode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-md text-on-surface">Full name</span>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Priya Nair"
                    className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-md text-on-surface">Department (optional)</span>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g., Environmental Sci"
                    className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                </label>
              </div>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="text-label-md text-on-surface">
                {mode === 'register' ? 'College email' : 'University email'}
              </span>
              <div className="relative flex items-center">
                <Mail
                  className="w-4 h-4 absolute left-3.5 text-on-surface-variant"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@lbrce.ac.in"
                  inputMode="email"
                  autoComplete="email"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-label-md text-on-surface">Password</span>
                {mode === 'signin' ? (
                  <Link
                    to="/forgot-password"
                    className="text-label-sm text-primary hover:underline"
                  >
                    Forgot Password?
                  </Link>
                ) : (
                  <span className="text-label-sm text-on-surface-variant">
                    Minimum 8 characters
                  </span>
                )}
              </div>
              <div className="relative flex items-center">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Create a strong password' : 'Enter your password'}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 p-1 text-on-surface-variant hover:text-on-surface"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {mode === 'signin' && (
                <span className="text-label-sm text-on-surface-variant">
                  Seeded demo: GreenCampus@123
                </span>
              )}
            </label>

            {mode === 'register' && (
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-on-surface">Confirm password</span>
                <div className="relative flex items-center">
                  <input
                    id="auth-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-2.5 p-1 text-on-surface-variant hover:text-on-surface"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {confirmPassword && confirmPassword !== password && (
                  <span className="text-body-sm text-on-coral-urgent">
                    Passwords do not match.
                  </span>
                )}
              </label>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:opacity-60 transition-colors duration-120"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
              <span>
                {submitting
                  ? 'Please wait…'
                  : mode === 'signin'
                  ? `Sign in as ${activeRoleObj.label}`
                  : `Create ${registerRole === 'faculty' ? 'Faculty' : 'Student'} Account`}
              </span>
            </button>
          </form>

          <p className="text-body-sm text-on-surface-variant text-center">
            Together, we are making our campus greener. Demo figures are
            illustrative sample records.
          </p>
        </div>
      </main>
    </div>
  );
}

export default WelcomeSignInPage;
