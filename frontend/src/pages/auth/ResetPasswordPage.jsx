import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, KeyRound } from 'lucide-react';
import { api } from '../../services/api.js';

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!token.trim()) {
      setError('This password reset link is invalid or missing a token.');
      return;
    }
    if (password.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('New password and Confirm password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await api.resetPassword({
        token: token.trim(),
        password,
        confirmPassword,
      });
      navigate('/', {
        replace: true,
        state: {
          successMessage:
            data?.message ||
            'Your password has been reset successfully. You can now sign in with your new password.',
        },
      });
    } catch (err) {
      setError(
        err.message || 'This password reset link is invalid or has expired. Please request a new one.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col items-center justify-center p-gutter-md">
      <div className="w-full max-w-md flex flex-col gap-gutter-lg">
        <div className="flex flex-col items-center text-center gap-gutter-sm">
          <Link to="/" className="flex items-center gap-gutter-sm">
            <img
              src="/images/lbrce-logo.png"
              alt="Lakireddy Balireddy College of Engineering (LBRCE) Emblem"
              className="h-12 w-auto object-contain rounded-md bg-white p-0.5 border border-outline-variant shrink-0"
            />
            <div className="flex flex-col text-left leading-tight">
              <span className="font-headline text-headline-sm text-on-surface">
                GreenCampus
              </span>
              <span className="text-body-sm text-on-surface-variant">
                Set New Password
              </span>
            </div>
          </Link>
        </div>

        <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-on-surface">
              Reset Password
            </h1>
            <p className="text-body-md text-on-surface-variant">
              Create a new password for your GreenCampus account (minimum 8 characters).
            </p>
          </header>

          {!token.trim() ? (
            <div className="flex flex-col gap-gutter-md">
              <div className="p-4 rounded-md bg-coral-urgent text-on-coral-urgent flex items-start gap-2.5 text-body-sm">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  This password reset link is invalid or incomplete. Please request a new reset link.
                </span>
              </div>
              <Link
                to="/forgot-password"
                className="w-full inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container"
              >
                Request New Reset Link
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              {error && (
                <p className="p-3 rounded-md bg-coral-urgent text-on-coral-urgent text-body-sm">
                  {error}
                </p>
              )}

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-label-md text-on-surface">New password</span>
                  <span className="text-label-sm text-on-surface-variant">Minimum 8 characters</span>
                </div>
                <div className="relative flex items-center">
                  <input
                    id="reset-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    required
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide new password' : 'Show new password'}
                    className="absolute right-2.5 p-1 text-on-surface-variant hover:text-on-surface"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-on-surface">Confirm new password</span>
                <div className="relative flex items-center">
                  <input
                    id="reset-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    autoComplete="new-password"
                    required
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

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:opacity-60 transition-colors duration-120"
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Updating password…' : 'Update Password'}</span>
              </button>
            </form>
          )}

          <div className="pt-2 border-t border-surface-container-high flex justify-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-label-md text-primary hover:underline"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Return to Sign In</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
