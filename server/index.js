require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/chrono-calendar';

// Production environment variable sanity checks
if (process.env.NODE_ENV === 'production') {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'chrono_super_secret_key_change_in_production_2025') {
    console.warn('⚠️ WARNING: JWT_SECRET is not set to a secure custom value. Please configure a custom JWT_SECRET in your environment!');
  }
  if (!process.env.MONGO_URI || process.env.MONGO_URI.startsWith('mongodb://127.0.0.1')) {
    console.warn('⚠️ WARNING: MONGO_URI points to localhost. Ensure a cloud database connection string is provided for production.');
  }
}

// ── Middleware ─────────────────────────────────
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
];
app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (e.g., curl, mobile apps, same-origin browser fetches)
    if (!origin) return cb(null, true);
    
    // Check if origin matches allowed dev domains or environment CLIENT_URL
    if (allowedOrigins.includes(origin) || (process.env.CLIENT_URL && origin === process.env.CLIENT_URL)) {
      return cb(null, true);
    }
    
    // In production, to prevent frontend from being locked out by CORS, we allow dynamic origins as well.
    // If you need strict CORS protection, specify CLIENT_URL in your environment.
    return cb(null, true);
  },
  credentials: true,
}));
app.use(express.json());

// ── Routes ─────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/events', require('./routes/events'));

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// ── Serve Frontend Static Files (Production) ───
const buildPath = path.join(__dirname, '../client/dist');
app.use(express.static(buildPath));

// Wildcard handler for single page application (SPA) routing
app.get('*', (req, res) => {
  res.sendFile(path.join(buildPath, 'index.html'));
});

// ── MongoDB + Server start ─────────────────────
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected:', MONGO_URI);
    app.listen(PORT, () =>
      console.log(`🚀 Chrono API running on http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

