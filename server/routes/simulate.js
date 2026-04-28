import { Router } from 'express';
import pool from '../db.js';

const router = Router();

router.post('/:shipmentId', async (req, res) => {
  try {
    const { optimized_route_id } = req.body;
    const sRes = await pool.query(`
      SELECT s.*, r.distance_km, r.estimated_hours, r.risk_level as route_risk, r.name as route_name
      FROM shipments s LEFT JOIN routes r ON s.route_id = r.id WHERE s.id = $1
    `, [req.params.shipmentId]);
    if (!sRes.rows.length) return res.status(404).json({ error: 'Not found' });
    const ship = sRes.rows[0];

    const optRes = await pool.query('SELECT * FROM routes WHERE id = $1', [optimized_route_id || ship.route_id]);
    if (!optRes.rows.length) return res.status(404).json({ error: 'Route not found' });
    const optRoute = optRes.rows[0];

    // Simulate metrics
    const riskMult = { LOW: 1, MEDIUM: 1.8, HIGH: 3.0 };
    const origRisk = riskMult[ship.route_risk] || 1.5;
    const optRisk = riskMult[optRoute.risk_level] || 1;

    const origDelay = (+ship.estimated_hours * 0.3 * origRisk).toFixed(1);
    const optDelay = (+optRoute.estimated_hours * 0.15 * optRisk).toFixed(1);

    const baseCostPerKm = 45;
    const origCost = Math.round(+ship.distance_km * baseCostPerKm * origRisk);
    const optCost = Math.round(+optRoute.distance_km * baseCostPerKm * optRisk);

    const origRiskScore = Math.min(Math.round(origRisk * 33), 100);
    const optRiskScore = Math.min(Math.round(optRisk * 33), 100);

    const origProb = Math.max(40, Math.round(100 - origRisk * 20));
    const optProb = Math.min(98, Math.round(100 - optRisk * 8));

    const improvement = ((origCost - optCost) / origCost * 100).toFixed(1);

    // Save simulation
    await pool.query(`
      INSERT INTO simulation_results (shipment_id, original_route_id, optimized_route_id, original_delay_hours, optimized_delay_hours, original_cost, optimized_cost, original_risk_score, optimized_risk_score, improvement_percent)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
    `, [ship.id, ship.route_id, optimized_route_id, origDelay, optDelay, origCost, optCost, origRiskScore, optRiskScore, improvement]);

    res.json({
      shipment_id: ship.id,
      tracking_id: ship.tracking_id,
      before: {
        route_name: ship.route_name,
        delay_hours: parseFloat(origDelay),
        cost_inr: origCost,
        risk_score: origRiskScore,
        delivery_probability: origProb,
        distance_km: +ship.distance_km,
        estimated_hours: +ship.estimated_hours
      },
      after: {
        route_name: optRoute.name,
        delay_hours: parseFloat(optDelay),
        cost_inr: optCost,
        risk_score: optRiskScore,
        delivery_probability: optProb,
        distance_km: +optRoute.distance_km,
        estimated_hours: +optRoute.estimated_hours
      },
      improvement: {
        delay_reduction: (origDelay - optDelay).toFixed(1) + 'h',
        cost_savings: 'INR ' + (origCost - optCost).toLocaleString('en-IN'),
        risk_reduction: origRiskScore - optRiskScore + ' pts',
        probability_gain: (optProb - origProb) + '%',
        overall_percent: parseFloat(improvement)
      }
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
