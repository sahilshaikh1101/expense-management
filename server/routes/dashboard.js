import { Router } from 'express';
import pool from '../db.js';

const router = Router();

router.get('/metrics', async (req, res) => {
  try {
    const total = (await pool.query('SELECT COUNT(*) as count FROM shipments')).rows[0].count;
    const delayed = (await pool.query("SELECT COUNT(*) as count FROM shipments WHERE status = 'delayed'")).rows[0].count;
    const inTransit = (await pool.query("SELECT COUNT(*) as count FROM shipments WHERE status = 'in_transit'")).rows[0].count;
    const delivered = (await pool.query("SELECT COUNT(*) as count FROM shipments WHERE status = 'delivered'")).rows[0].count;
    const activeAlerts = (await pool.query("SELECT COUNT(*) as count FROM alerts WHERE is_active = true")).rows[0].count;
    const highRisk = (await pool.query("SELECT COUNT(*) as count FROM shipments WHERE risk_level = 'HIGH'")).rows[0].count;
    const medRisk = (await pool.query("SELECT COUNT(*) as count FROM shipments WHERE risk_level = 'MEDIUM'")).rows[0].count;
    const lowRisk = (await pool.query("SELECT COUNT(*) as count FROM shipments WHERE risk_level = 'LOW'")).rows[0].count;

    const simRes = await pool.query('SELECT AVG(improvement_percent) as avg_imp FROM simulation_results');
    const avgImprovement = simRes.rows[0].avg_imp ? parseFloat(simRes.rows[0].avg_imp).toFixed(1) : 0;

    const totalValue = (await pool.query('SELECT SUM(cargo_value) as total FROM shipments')).rows[0].total || 0;

    // Status distribution for chart
    const statusDist = [
      { label: 'In Transit', value: parseInt(inTransit), color: '#3b82f6' },
      { label: 'Delayed', value: parseInt(delayed), color: '#ef4444' },
      { label: 'Delivered', value: parseInt(delivered), color: '#10b981' }
    ];

    // Risk distribution
    const riskDist = [
      { label: 'Low', value: parseInt(lowRisk), color: '#10b981' },
      { label: 'Medium', value: parseInt(medRisk), color: '#f59e0b' },
      { label: 'High', value: parseInt(highRisk), color: '#ef4444' }
    ];

    // Per-route risk data for bar chart
    const routeRisk = await pool.query(`
      SELECT r.name, r.risk_level, r.distance_km,
        COUNT(s.id) as shipment_count
      FROM routes r
      LEFT JOIN shipments s ON s.route_id = r.id
      WHERE r.is_alternative = false
      GROUP BY r.id, r.name, r.risk_level, r.distance_km
      ORDER BY r.name
    `);

    res.json({
      kpi: {
        total_shipments: parseInt(total),
        delayed_shipments: parseInt(delayed),
        in_transit: parseInt(inTransit),
        delivered: parseInt(delivered),
        on_time_percent: total > 0 ? ((1 - delayed / total) * 100).toFixed(1) : 100,
        active_alerts: parseInt(activeAlerts),
        high_risk_count: parseInt(highRisk),
        avg_optimization_improvement: parseFloat(avgImprovement),
        total_cargo_value: parseFloat(totalValue)
      },
      charts: { statusDist, riskDist, routeRisk: routeRisk.rows }
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
