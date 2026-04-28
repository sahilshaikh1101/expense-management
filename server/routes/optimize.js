import { Router } from 'express';
import pool from '../db.js';

const router = Router();

router.get('/:shipmentId', async (req, res) => {
  try {
    const sRes = await pool.query(`
      SELECT s.*, r.name as route_name, r.distance_km, r.estimated_hours, r.risk_level as route_risk
      FROM shipments s LEFT JOIN routes r ON s.route_id = r.id WHERE s.id = $1
    `, [req.params.shipmentId]);
    if (!sRes.rows.length) return res.status(404).json({ error: 'Not found' });
    const ship = sRes.rows[0];

    // Get current route waypoints
    const curWp = (await pool.query('SELECT lat, lng FROM route_waypoints WHERE route_id = $1 ORDER BY sequence_order', [ship.route_id])).rows.map(w => [+w.lat, +w.lng]);

    // Find alternative routes
    const altRes = await pool.query(`
      SELECT r.*, sc.name as source_name, dc.name as destination_name
      FROM routes r
      JOIN cities sc ON r.source_city_id = sc.id
      JOIN cities dc ON r.destination_city_id = dc.id
      WHERE r.parent_route_id = $1 AND r.is_alternative = true
    `, [ship.route_id]);

    if (!altRes.rows.length) {
      return res.json({
        shipment_id: ship.id,
        has_alternative: false,
        message: 'No alternative routes available for this corridor',
        current_route: { id: ship.route_id, name: ship.route_name, distance_km: ship.distance_km, estimated_hours: ship.estimated_hours, risk_level: ship.route_risk, waypoints: curWp }
      });
    }

    // Score alternatives
    const scored = [];
    for (const alt of altRes.rows) {
      const wp = (await pool.query('SELECT lat, lng FROM route_waypoints WHERE route_id = $1 ORDER BY sequence_order', [alt.id])).rows.map(w => [+w.lat, +w.lng]);
      const riskWeight = { LOW: 1, MEDIUM: 2, HIGH: 3 };
      const score = (+alt.distance_km / 100) + (riskWeight[alt.risk_level] || 2) * 15 + (+alt.estimated_hours * 2);
      scored.push({ ...alt, waypoints: wp, optimization_score: score });
    }

    scored.sort((a, b) => a.optimization_score - b.optimization_score);
    const best = scored[0];

    const curRiskW = { LOW: 1, MEDIUM: 2, HIGH: 3 };
    const curScore = (+ship.distance_km / 100) + (curRiskW[ship.route_risk] || 2) * 15 + (+ship.estimated_hours * 2);
    const improvement = ((curScore - best.optimization_score) / curScore * 100).toFixed(1);

    res.json({
      shipment_id: ship.id,
      has_alternative: true,
      current_route: { id: ship.route_id, name: ship.route_name, distance_km: ship.distance_km, estimated_hours: ship.estimated_hours, risk_level: ship.route_risk, waypoints: curWp },
      recommended_route: { id: best.id, name: best.name, distance_km: best.distance_km, estimated_hours: best.estimated_hours, risk_level: best.risk_level, waypoints: best.waypoints },
      improvement_percent: parseFloat(improvement),
      comparison: {
        distance_change: (+best.distance_km - +ship.distance_km).toFixed(1),
        time_change: (+best.estimated_hours - +ship.estimated_hours).toFixed(1),
        risk_change: `${ship.route_risk} -> ${best.risk_level}`
      }
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Apply optimized route
router.post('/:shipmentId/apply', async (req, res) => {
  try {
    const { route_id } = req.body;
    await pool.query('UPDATE shipments SET route_id = $1, risk_level = (SELECT risk_level FROM routes WHERE id = $1) WHERE id = $2', [route_id, req.params.shipmentId]);
    res.json({ success: true, message: 'Route updated successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
