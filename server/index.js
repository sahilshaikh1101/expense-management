import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

import pool from './db.js';
import shipmentsRouter from './routes/shipments.js';
import routesRouter from './routes/routes.js';
import alertsRouter from './routes/alerts.js';
import riskRouter from './routes/risk.js';
import aiRouter from './routes/ai.js';
import optimizeRouter from './routes/optimize.js';
import simulateRouter from './routes/simulate.js';
import dashboardRouter from './routes/dashboard.js';
import citiesRouter from './routes/cities.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ status: 'error', database: 'disconnected', error: err.message });
  }
});

// API Routes
app.use('/api/shipments', shipmentsRouter);
app.use('/api/routes', routesRouter);
app.use('/api/alerts', alertsRouter);
app.use('/api/risk', riskRouter);
app.use('/api/ai', aiRouter);
app.use('/api/optimize', optimizeRouter);
app.use('/api/simulate', simulateRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/cities', citiesRouter);

app.listen(PORT, () => {
  console.log(`NeuroTwin API server running on port ${PORT}`);
});
