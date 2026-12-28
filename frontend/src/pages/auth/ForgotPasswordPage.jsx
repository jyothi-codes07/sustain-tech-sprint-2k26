import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail, Send } from 'lucide-react';
import { api } from '../../services/api.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setConfirmation('');

    const normalized = email.trim().toLowerCase();
    if (!normalized || !EMAIL_REGEX.test(normalized)) {
      setError('Please enter a valid college email address.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await api.forgotPassword(normalized);
      setConfirmation(
        data?.message ||
          'If an account matches that email address, a password reset link has been sent. Please check your inbox.'
      );
    } catch (err) {
      setError(err.message || 'Unable to process your request right now.');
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
                Password Recovery
              </span>
            </div>
          </Link>
        </div>

        <section className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-on-surface">
              Forgot Password?
            </h1>
            <p className="text-body-md text-on-surface-variant">
              Enter your registered college email address. We&apos;ll send a single-use reset link valid for 15 minutes.
            </p>
          </header>

          {error && (
            <p className="p-3 rounded-md bg-coral-urgent text-on-coral-urgent text-body-sm">
              {error}
            </p>
          )}

          {confirmation ? (
            <div className="flex flex-col gap-gutter-md">
              <div className="p-4 rounded-md bg-mint-positive text-on-mint-positive border border-outline-variant flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-1">
                  <span className="text-label-md">Check your email</span>
                  <span className="text-body-sm">{confirmation}</span>
                </div>
              </div>
              <Link
                to="/"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to Sign In</span>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-on-surface">Registered email</span>
                <div className="relative flex items-center">
                  <Mail
                    className="w-4 h-4 absolute left-3.5 text-on-surface-variant"
                    aria-hidden="true"
                  />
                  <input
                    id="forgot-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@lbrce.ac.in"
                    autoComplete="email"
                    inputMode="email"
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                </div>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:opacity-60 transition-colors duration-120"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Sending request…' : 'Send Reset Link'}</span>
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

export default ForgotPasswordPage;
