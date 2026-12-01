// server.js - Main application entry point
require('dotenv').config();
const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const contactRouter = require('./server/routes/contact');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Security Middleware ─────────────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "unpkg.com", "cdn.jsdelivr.net"],
        styleSrc: ["'self'", "'unsafe-inline'", "fonts.googleapis.com"],
        fontSrc: ["'self'", "fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "avatars.githubusercontent.com", "github.com"],
        connectSrc: ["'self'"],
      },
    },
  })
);

// ─── CORS ────────────────────────────────────────────────────────────────────
const allowedOrigin =
  process.env.CORS_ORIGIN ||
  (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3000');

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. curl, Postman, same-origin)
      if (!origin) return callback(null, true);
      if (origin === allowedOrigin) return callback(null, true);
      callback(new Error(`CORS policy: origin '${origin}' not allowed`));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ─── Global Rate Limiter ──────────────────────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.',
  },
});
app.use(globalLimiter);

// ─── Static File Serving ──────────────────────────────────────────────────────
app.use(
  express.static(path.join(__dirname), {
    index: 'index.html',
    // Don't expose server source files
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      } else if (
        filePath.match(/\.(css|js|woff2?|ttf|eot|svg|png|jpg|jpeg|gif|webp|ico)$/)
      ) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  })
);

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/contact', contactRouter);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// ─── SPA Fallback (404 → index.html) ─────────────────────────────────────────
app.use((req, res, next) => {
  // Only fall back for non-API, non-asset requests
  if (req.path.startsWith('/api/')) {
    return next();
  }
  res.sendFile(path.join(__dirname, 'index.html'), (err) => {
    if (err) next(err);
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;
  const isDev = process.env.NODE_ENV !== 'production';

  console.error(`[ERROR] ${new Date().toISOString()} — ${req.method} ${req.url}`);
  console.error(err.stack || err.message || err);

  res.status(statusCode).json({
    success: false,
    message:
      isDev
        ? err.message || 'Internal Server Error'
        : statusCode === 500
        ? 'Internal Server Error'
        : err.message,
    ...(isDev && { stack: err.stack }),
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('╔════════════════════════════════════════════╗');
  console.log('║   Atharv Khawale Portfolio — Server Ready  ║');
  console.log('╠════════════════════════════════════════════╣');
  console.log(`║  🚀  Listening on : http://localhost:${PORT}   ║`);
  console.log(`║  🌍  Environment  : ${(process.env.NODE_ENV || 'development').padEnd(23)}║`);
  console.log('╚════════════════════════════════════════════╝');
});

module.exports = app;
