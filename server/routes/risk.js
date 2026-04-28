import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// Haversine distance
function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Detect risks for a shipment
router.get('/detect/:shipmentId', async (req, res) => {
  try {
    const shipmentRes = await pool.query(`
      SELECT s.*, r.risk_level as route_risk, r.name as route_name
      FROM shipments s
      LEFT JOIN routes r ON s.route_id = r.id
      WHERE s.id = $1
    `, [req.params.shipmentId]);

    if (shipmentRes.rows.length === 0) {
      return res.status(404).json({ error: 'Shipment not found' });
    }

    const shipment = shipmentRes.rows[0];

    // Get route waypoints
    const wpRes = await pool.query(
      'SELECT lat, lng FROM route_waypoints WHERE route_id = $1 ORDER BY sequence_order',
      [shipment.route_id]
    );

    // Get active risk zones
    const rzRes = await pool.query('SELECT * FROM risk_zones WHERE is_active = true');

    // Get active alerts for this shipment
    const alertRes = await pool.query(
      'SELECT * FROM alerts WHERE (shipment_id = $1 OR shipment_id IS NULL) AND is_active = true',
      [shipment.id]
    );

    const reasons = [];
    let riskScore = 0;

    // Check risk zones against route waypoints
    for (const zone of rzRes.rows) {
      for (const wp of wpRes.rows) {
        const dist = haversineKm(
          parseFloat(wp.lat), parseFloat(wp.lng),
          parseFloat(zone.center_lat), parseFloat(zone.center_lng)
        );
        if (dist <= parseFloat(zone.radius_km)) {
          riskScore += parseFloat(zone.risk_multiplier) * 20;
          reasons.push(`Route passes through ${zone.name}: ${zone.reason}`);
          break;
        }
      }
    }

    // Check alerts
    for (const alert of alertRes.rows) {
      if (alert.severity === 'critical') {
        riskScore += 35;
        reasons.push(`Critical alert: ${alert.title} at ${alert.location_name}`);
      } else if (alert.severity === 'high') {
        riskScore += 25;
        reasons.push(`High-severity alert: ${alert.title} at ${alert.location_name}`);
      } else if (alert.severity === 'medium') {
        riskScore += 15;
        reasons.push(`Weather advisory: ${alert.title} at ${alert.location_name}`);
      }
    }

    // Check delay status
    if (shipment.status === 'delayed') {
      riskScore += 30;
      reasons.push('Shipment is currently marked as delayed');
    }

    // Determine risk level
    let riskLevel = 'LOW';
    if (riskScore >= 60) riskLevel = 'HIGH';
    else if (riskScore >= 30) riskLevel = 'MEDIUM';

    // Update shipment risk level
    await pool.query('UPDATE shipments SET risk_level = $1 WHERE id = $2', [riskLevel, shipment.id]);

    res.json({
      shipment_id: shipment.id,
      tracking_id: shipment.tracking_id,
      risk_level: riskLevel,
      risk_score: Math.min(riskScore, 100),
      reasons,
      alerts_count: alertRes.rows.length,
      risk_zones_affected: rzRes.rows.filter(z =>
        wpRes.rows.some(wp =>
          haversineKm(parseFloat(wp.lat), parseFloat(wp.lng), parseFloat(z.center_lat), parseFloat(z.center_lng)) <= parseFloat(z.radius_km)
        )
      ).map(z => z.name)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET risk zones
router.get('/zones', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM risk_zones WHERE is_active = true');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
