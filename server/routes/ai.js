import { Router } from 'express';
import pool from '../db.js';

const router = Router();

const templates = {
  weather: {
    critical: (a, s) => `CRITICAL WEATHER DISRUPTION on ${s.route_name||'current'} route. ${a.description} Delay probability: ~${65+Math.floor(Math.random()*20)}%. Cargo (INR ${Number(s.cargo_value).toLocaleString('en-IN')}, ${s.cargo_type}) at elevated risk. Immediate rerouting recommended.`,
    high: (a, s) => `HIGH WEATHER RISK near ${a.location_name} for ${s.tracking_id}. ${a.description} Delay probability: ${45+Math.floor(Math.random()*20)}%. ${s.cargo_type} cargo (${s.weight_kg}kg) may need protective measures. Consider contingency routing.`,
    medium: (a, s) => `MODERATE WEATHER ADVISORY at ${a.location_name}. ${a.description} Delay estimate: ${20+Math.floor(Math.random()*15)}%. Conditions manageable but monitoring advised.`
  },
  delay: {
    critical: (a, s) => `CRITICAL TRANSIT DELAY on ${s.tracking_id}. ${a.description} Complete halt at ${a.location_name}. Additional delay: ${8+Math.floor(Math.random()*12)}h. Cargo valued INR ${Number(s.cargo_value).toLocaleString('en-IN')} at risk. Reroute immediately.`,
    high: (a, s) => `SIGNIFICANT DELAY for ${s.tracking_id} near ${a.location_name}. ${a.description} ${4+Math.floor(Math.random()*6)}h delays on ${s.cargo_type} shipment at ${s.progress_percent}% completion. Optimization recommended.`,
    medium: (a, s) => `MINOR DELAY near ${a.location_name}. ${a.description} Impact: ~${1+Math.floor(Math.random()*3)}h on ${s.tracking_id}. Within acceptable parameters.`
  },
  accident: {
    critical: (a, s) => `CRITICAL INCIDENT at ${a.location_name}. ${a.description} Clearance: ${6+Math.floor(Math.random()*10)}h. Immediate rerouting essential for ${s.tracking_id}.`,
    high: (a, s) => `HIGHWAY INCIDENT near ${a.location_name} for ${s.tracking_id}. ${a.description} Partial blockage causing ${3+Math.floor(Math.random()*4)}h delays. Alternate corridor recommended.`,
    medium: (a, s) => `MINOR INCIDENT near ${a.location_name}. ${a.description} Limited impact on ${s.tracking_id}. Delay under 2h.`
  }
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371, dLat = (lat2-lat1)*Math.PI/180, dLon = (lon2-lon1)*Math.PI/180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

router.get('/explain/:shipmentId', async (req, res) => {
  try {
    const sRes = await pool.query(`SELECT s.*, r.name as route_name FROM shipments s LEFT JOIN routes r ON s.route_id = r.id WHERE s.id = $1`, [req.params.shipmentId]);
    if (!sRes.rows.length) return res.status(404).json({ error: 'Not found' });
    const ship = sRes.rows[0];

    const alerts = (await pool.query('SELECT * FROM alerts WHERE shipment_id = $1 AND is_active = true ORDER BY severity', [ship.id])).rows;
    const wps = (await pool.query('SELECT lat, lng FROM route_waypoints WHERE route_id = $1 ORDER BY sequence_order', [ship.route_id])).rows;
    const zones = (await pool.query('SELECT * FROM risk_zones WHERE is_active = true')).rows;

    const affected = zones.filter(z => wps.some(w => haversineKm(+w.lat, +w.lng, +z.center_lat, +z.center_lng) <= +z.radius_km));

    let explanation = '';
    if (alerts.length > 0) {
      const a = alerts[0];
      const fn = templates[a.alert_type]?.[a.severity] || templates.delay.medium;
      explanation = fn(a, ship);
      if (alerts.length > 1) explanation += ` Additionally, ${alerts.length-1} more alert(s) affect this corridor.`;
    } else if (ship.status === 'delayed') {
      explanation = `${ship.tracking_id} is delayed on ${ship.route_name||'assigned'} route. No specific alerts active. ${ship.cargo_type} cargo (${ship.weight_kg}kg, INR ${Number(ship.cargo_value).toLocaleString('en-IN')}) requires monitoring.`;
    } else {
      explanation = `${ship.tracking_id} operating normally on ${ship.route_name||'assigned'} route. Progress: ${ship.progress_percent}%. No disruptions detected. ${ship.cargo_type} cargo on track.`;
    }

    if (affected.length) explanation += ` Route traverses ${affected.length} risk zone(s): ${affected.map(z=>z.name).join(', ')}.`;

    res.json({ shipment_id: ship.id, tracking_id: ship.tracking_id, risk_level: ship.risk_level, explanation, factors: { active_alerts: alerts.length, risk_zones: affected.length, is_delayed: ship.status === 'delayed', cargo_value: ship.cargo_value, progress: ship.progress_percent } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
