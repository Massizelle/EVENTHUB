require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const { sequelize } = require('./config/database');

// ── Load ALL models + associations before sync ───────────────────────────────
require('./models/associations');
// User is not part of the event associations but must be synced too
require('./models/User');

// ── Routes ───────────────────────────────────────────────────────────────────
const authRoutes         = require('./routes/auth');
const eventRoutes        = require('./routes/events');
const participantRoutes  = require('./routes/participants');
const registrationRoutes = require('./routes/registrations');

// ── Middleware ────────────────────────────────────────────────────────────────
const errorHandler               = require('./middleware/errorHandler');
const { authenticateToken }      = require('./middleware/auth');

const app  = express();
const PORT = process.env.PORT || 4000;

app.use(cors({
  origin:      process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) =>
  res.json({ status: 'ok', service: 'EventHub Node API' })
);

// ── Public routes (no token required) ────────────────────────────────────────
app.use('/api/auth', authRoutes);

// ── Protected routes (token required) ────────────────────────────────────────
app.use('/api/events',         authenticateToken, eventRoutes);
app.use('/api/participants',   authenticateToken, participantRoutes);
app.use('/api/registrations',  authenticateToken, registrationRoutes);

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// ── Global error handler ──────────────────────────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
const start = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established.');
    await sequelize.sync({ alter: true }); // Creates / updates all tables
    console.log('Models synchronized.');
    app.listen(PORT, () => {
      console.log(`EventHub Node API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();