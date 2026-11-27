const path = require('path');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const {
  initPool,
  closePool,
  checkDatabaseHealth,
} = require('./Config/database');
const attendanceRoutes = require('./Route/attendanceRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Core Middleware
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Static folder for uploaded assets
app.use('/uploads', express.static(path.join(__dirname, 'Upload')));

// Health Check Endpoint (safe message without leaking stack traces)
app.get('/api/health', async (req, res) => {
  try {
    const db = await checkDatabaseHealth();
    return res.status(200).json({
      ok: true,
      status: 'healthy',
      service: 'attendance-management-api',
      database: db.connected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[Health Check Error]', err);
    return res.status(503).json({
      ok: false,
      status: 'degraded',
      service: 'attendance-management-api',
      database: 'disconnected',
      error: 'Database connection unavailable',
      timestamp: new Date().toISOString(),
    });
  }
});

// Feature Routes
app.use('/api/attendance', attendanceRoutes);

// 404 Handler (Express 5 compatible)
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global Error Handler: log full error on server, send only a safe short message to client
app.use((err, req, res, _next) => {
  const statusCode = err.statusCode || err.status || 500;

  // Write full error details to server console for debugging
  console.error(`[Server Error] ${req.method} ${req.originalUrl}:`, err);

  // Never send stack traces or internal file paths to the browser
  const safeMessage =
    err.publicMessage ||
    (statusCode < 500 ? err.message : 'An unexpected server error occurred');

  res.status(statusCode).json({
    ok: false,
    error: safeMessage,
  });
});

let server;

async function startServer() {
  try {
    await initPool();
    console.log('Oracle connection pool initialized.');
  } catch (err) {
    console.warn(
      'Warning: Could not initialize Oracle pool on startup:',
      err.message
    );
    console.warn('Server will still start; check /api/health and .env settings.');
  }

  server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

async function shutdown(signal) {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      try {
        await closePool();
        console.log('Oracle connection pool closed.');
      } catch (err) {
        console.error('Error closing Oracle pool:', err.message);
      }
      process.exit(0);
    });
  } else {
    await closePool();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

if (require.main === module) {
  startServer();
}

module.exports = app;
