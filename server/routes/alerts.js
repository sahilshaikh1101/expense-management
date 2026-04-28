import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// GET all active alerts
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.*,
        s.tracking_id, s.cargo_type
      FROM alerts a
      LEFT JOIN shipments s ON a.shipment_id = s.id
      WHERE a.is_active = true
      ORDER BY
        CASE a.severity
          WHEN 'critical' THEN 1
          WHEN 'high' THEN 2
          WHEN 'medium' THEN 3
          WHEN 'low' THEN 4
        END,
        a.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST new alert
router.post('/', async (req, res) => {
  try {
    const { shipment_id, location_name, lat, lng, alert_type, severity, title, description } = req.body;
    const result = await pool.query(
      `INSERT INTO alerts (shipment_id, location_name, lat, lng, alert_type, severity, title, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [shipment_id, location_name, lat, lng, alert_type, severity, title, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH dismiss alert
router.patch('/:id/dismiss', async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE alerts SET is_active = false WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
