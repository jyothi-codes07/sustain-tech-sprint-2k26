import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { configStatus, env } from './config/env.js';
import { connectDB } from './config/db.js';
import { verifyCloudinaryConnection } from './config/cloudinary.js';
import { verifySmtpConnection } from './config/mailer.js';
import authRoutes from './routes/authRoutes.js';
import issueRoutes from './routes/issueRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

const app = express();

const allowedOrigins = [env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'].filter(
  Boolean
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));

// Health check — exposes only safe boolean status, never secret values.
app.get('/api/health', async (_req, res) => {
  let cloudinaryOk = false;
  if (configStatus.cloudinaryConfigured) {
    try {
      const check = await verifyCloudinaryConnection();
      cloudinaryOk = check.ok;
    } catch {
      cloudinaryOk = false;
    }
  }

  let smtpOk = false;
  if (configStatus.smtpConfigured) {
    try {
      const check = await verifySmtpConnection();
      smtpOk = check.ok;
    } catch {
      smtpOk = false;
    }
  }

  res.json({
    status: 'ok',
    mongoConnected: mongoose.connection.readyState === 1,
    mongoConfigured: configStatus.mongoConfigured,
    jwtConfigured: configStatus.jwtConfigured,
    cloudinaryConfigured: configStatus.cloudinaryConfigured,
    cloudinaryReachable: cloudinaryOk,
    geminiConfigured: configStatus.geminiConfigured,
    smtpConfigured: configStatus.smtpConfigured,
    smtpReachable: smtpOk,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api', analyticsRoutes);

// Global error handler
app.use((err, _req, res, _next) => {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      message: 'Image is too large. Maximum image size: 20 MB.',
    });
  }
  if (err?.name === 'CastError') {
    return res.status(400).json({
      message: 'Invalid identifier format.',
    });
  }
  const status = err?.status || err?.http_code || 500;
  return res.status(status).json({
    message: err?.message || 'Internal server error.',
  });
});

async function start() {
  try {
    await connectDB();
  } catch (err) {
    console.error('MongoDB startup error:', err.message);
    process.exit(1);
  }

  app.listen(env.PORT, () => {
    console.log(`GreenCampus API listening on http://localhost:${env.PORT}`);
    console.log(
      `Integrations -> MongoDB: connected | JWT: ${configStatus.jwtConfigured} | Cloudinary: ${configStatus.cloudinaryConfigured} | SMTP: ${configStatus.smtpConfigured}`
    );
  });
}

start();
