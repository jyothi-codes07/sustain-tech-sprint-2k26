import nodemailer from 'nodemailer';
import { configStatus, env } from './env.js';

let cachedTransporter = null;

function getTransporter() {
  if (!configStatus.smtpConfigured) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return cachedTransporter;
}

/**
 * Verifies SMTP connectivity and credentials via Nodemailer's verify().
 * Never prints or returns SMTP credentials.
 */
export async function verifySmtpConnection() {
  const transporter = getTransporter();
  if (!transporter) {
    return { ok: false, error: 'SMTP is not configured.' };
  }
  try {
    await transporter.verify();
    return { ok: true };
  } catch (err) {
    return { ok: false, code: err?.code || null, responseCode: err?.responseCode || null, error: err?.message || 'SMTP verification failed.' };
  }
}

/**
 * Sends a single-use password reset link via SMTP.
 * Never logs the reset token, URL, or SMTP credentials.
 */
export async function sendPasswordResetEmail({ to, name, resetUrl }) {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn('[mailer] SMTP is not configured in backend/.env; password reset email was not sent.');
    return { sent: false, reason: 'smtp_not_configured' };
  }

  const greetingName = name ? name.split(' ')[0] : 'there';
  const subject = 'GreenCampus — Reset Your Password';
  const text = [
    `Hi ${greetingName},`,
    '',
    'We received a request to reset your GreenCampus account password.',
    'Use the link below within 15 minutes to set a new password:',
    '',
    resetUrl,
    '',
    'This link can only be used once. If you did not request a password reset, you can safely ignore this email.',
    '',
    '— GreenCampus (LBRCE)',
  ].join('\n');

  const html = `
    <div style="font-family: 'Instrument Sans', Arial, sans-serif; color: #1b1c19; background: #faf9f4; padding: 24px;">
      <div style="max-width: 480px; margin: 0 auto; background: #ffffff; border: 1px solid #d5dcd3; border-radius: 12px; padding: 24px;">
        <h2 style="margin: 0 0 12px; color: #004526;">Reset Your GreenCampus Password</h2>
        <p style="margin: 0 0 12px; line-height: 1.5;">Hi ${greetingName},</p>
        <p style="margin: 0 0 20px; line-height: 1.5;">
          We received a request to reset your password. Click the button below within <strong>15 minutes</strong> to choose a new password.
        </p>
        <p style="margin: 0 0 20px;">
          <a href="${resetUrl}" style="display: inline-block; background: #004526; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 999px; font-weight: 600;">
            Reset Password
          </a>
        </p>
        <p style="margin: 0 0 8px; font-size: 13px; color: #44664b;">
          This link is single-use and expires in 15 minutes. If you did not request this, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: env.SMTP_FROM,
      to,
      subject,
      text,
      html,
    });
    return { sent: true, messageId: info?.messageId || null, acceptedCount: info?.accepted?.length || 0 };
  } catch (err) {
    console.error('[mailer] Failed to send password reset email:', err.message);
    return { sent: false, reason: 'send_failed', code: err?.code || null, responseCode: err?.responseCode || null };
  }
}
