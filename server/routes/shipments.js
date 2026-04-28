import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// GET all shipments with city names
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*,
        oc.name as origin_name, oc.lat as origin_lat, oc.lng as origin_lng, oc.city_type as origin_type,
        dc.name as destination_name, dc.lat as destination_lat, dc.lng as destination_lng, dc.city_type as destination_type,
        r.name as route_name, r.distance_km, r.estimated_hours
      FROM shipments s
      JOIN cities oc ON s.origin_city_id = oc.id
      JOIN cities dc ON s.destination_city_id = dc.id
      LEFT JOIN routes r ON s.route_id = r.id
      ORDER BY s.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single shipment
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*,
        oc.name as origin_name, oc.lat as origin_lat, oc.lng as origin_lng,
        dc.name as destination_name, dc.lat as destination_lat, dc.lng as destination_lng,
        r.name as route_name, r.distance_km, r.estimated_hours, r.risk_level as route_risk
      FROM shipments s
      JOIN cities oc ON s.origin_city_id = oc.id
      JOIN cities dc ON s.destination_city_id = dc.id
      LEFT JOIN routes r ON s.route_id = r.id
      WHERE s.id = $1
    `, [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Shipment not found' });
    }

    // Get route waypoints
    const waypoints = await pool.query(
      'SELECT lat, lng FROM route_waypoints WHERE route_id = $1 ORDER BY sequence_order',
      [result.rows[0].route_id]
    );

    res.json({ ...result.rows[0], waypoints: waypoints.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE shipment status/risk
router.patch('/:id', async (req, res) => {
  try {
    const { status, risk_level, route_id } = req.body;
    const updates = [];
    const values = [];
    let idx = 1;

    if (status) { updates.push(`status = $${idx++}`); values.push(status); }
    if (risk_level) { updates.push(`risk_level = $${idx++}`); values.push(risk_level); }
    if (route_id) { updates.push(`route_id = $${idx++}`); values.push(route_id); }

    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });

    values.push(req.params.id);
    const result = await pool.query(
      `UPDATE shipments SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
