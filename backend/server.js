/**
 * Banking Application - Express Server
 * Production-ready backend with MVC architecture
 */
import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import transferRoutes from './routes/transferRoutes.js';
import { checkDatabaseHealth } from './utils/dbHealth.js';

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: (origin, cb) => {
      const allowed = [
        FRONTEND_URL,
        /^http:\/\/localhost(:\d+)?$/,
      ];
      if (!origin || allowed.some(o => typeof o === 'string' ? o === origin : o.test(origin))) {
        cb(null, true);
      } else {
        cb(null, false);
      }
    },
    credentials: true,
  })
);

// Body parsing (limit to prevent abuse)
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/transfer', transferRoutes);

// Health check
app.get('/api/health', async (req, res) => {
  if (req.query.db === '1') {
    const db = await checkDatabaseHealth();
    return res.status(db.ok ? 200 : 503).json({
      status: db.ok ? 'ok' : 'error',
      database: db.ok ? 'connected' : db.error,
      details: db.details,
    });
  }
  res.status(200).json({ status: 'ok', message: 'Banking API is running' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

app.listen(PORT, async () => {
  console.log(`Banking API running on http://localhost:${PORT}`);
  const db = await checkDatabaseHealth();
  if (!db.ok) {
    console.error('⚠ Database check failed:', db.error);
    if (db.details) console.error('   →', db.details);
  } else {
    console.log('✓ Database connected');
  }
});
