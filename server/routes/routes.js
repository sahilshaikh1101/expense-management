import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// GET all routes with city names and waypoints
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*,
        sc.name as source_name, sc.lat as source_lat, sc.lng as source_lng,
        dc.name as destination_name, dc.lat as destination_lat, dc.lng as destination_lng
      FROM routes r
      JOIN cities sc ON r.source_city_id = sc.id
      JOIN cities dc ON r.destination_city_id = dc.id
      ORDER BY r.is_alternative, r.name
    `);

    // Fetch waypoints for all routes
    const waypointResult = await pool.query(
      'SELECT route_id, lat, lng FROM route_waypoints ORDER BY route_id, sequence_order'
    );

    const waypointMap = {};
    waypointResult.rows.forEach(w => {
      if (!waypointMap[w.route_id]) waypointMap[w.route_id] = [];
      waypointMap[w.route_id].push([parseFloat(w.lat), parseFloat(w.lng)]);
    });

    const routes = result.rows.map(r => ({
      ...r,
      waypoints: waypointMap[r.id] || []
    }));

    res.json(routes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET alternatives for a route
router.get('/:id/alternatives', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*,
        sc.name as source_name, dc.name as destination_name
      FROM routes r
      JOIN cities sc ON r.source_city_id = sc.id
      JOIN cities dc ON r.destination_city_id = dc.id
      WHERE r.parent_route_id = $1 AND r.is_alternative = true
    `, [req.params.id]);

    // Get waypoints
    for (let i = 0; i < result.rows.length; i++) {
      const wp = await pool.query(
        'SELECT lat, lng FROM route_waypoints WHERE route_id = $1 ORDER BY sequence_order',
        [result.rows[i].id]
      );
      result.rows[i].waypoints = wp.rows.map(w => [parseFloat(w.lat), parseFloat(w.lng)]);
    }

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
