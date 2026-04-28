import pool from './db.js';

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // --- CITIES ---
    const cityRows = await client.query(`
      INSERT INTO cities (name, lat, lng, city_type) VALUES
        ('Mumbai', 19.0760, 72.8777, 'port'),
        ('Delhi', 28.7041, 77.1025, 'hub'),
        ('Chennai', 13.0827, 80.2707, 'port'),
        ('Kolkata', 22.5726, 88.3639, 'port'),
        ('Bangalore', 12.9716, 77.5946, 'hub'),
        ('Hyderabad', 17.3850, 78.4867, 'hub'),
        ('Pune', 18.5204, 73.8567, 'warehouse'),
        ('Ahmedabad', 23.0225, 72.5714, 'hub'),
        ('Jaipur', 26.9124, 75.7873, 'warehouse'),
        ('Lucknow', 26.8467, 80.9462, 'hub'),
        ('Nagpur', 21.1458, 79.0882, 'warehouse'),
        ('Kochi', 9.9312, 76.2673, 'port'),
        ('Visakhapatnam', 17.6868, 83.2185, 'port'),
        ('Guwahati', 26.1445, 91.7362, 'hub'),
        ('Bhopal', 23.2599, 77.4126, 'warehouse')
      RETURNING id, name
    `);

    const cityMap = {};
    cityRows.rows.forEach(r => { cityMap[r.name] = r.id; });

    // --- PRIMARY ROUTES ---
    const routeInserts = [
      { name: 'Mumbai - Delhi Express', src: 'Mumbai', dst: 'Delhi', dist: 1400, hours: 24, risk: 'LOW', waypoints: [[19.076,72.878],[20.5,73.5],[21.15,79.09],[23.26,77.41],[26.91,75.79],[28.704,77.103]] },
      { name: 'Delhi - Kolkata Corridor', src: 'Delhi', dst: 'Kolkata', dist: 1530, hours: 28, risk: 'MEDIUM', waypoints: [[28.704,77.103],[26.847,80.946],[25.5,83.0],[22.573,88.364]] },
      { name: 'Mumbai - Chennai Coastal', src: 'Mumbai', dst: 'Chennai', dist: 1330, hours: 22, risk: 'LOW', waypoints: [[19.076,72.878],[18.52,73.857],[17.385,78.487],[13.083,80.271]] },
      { name: 'Chennai - Bangalore Link', src: 'Chennai', dst: 'Bangalore', dist: 350, hours: 6, risk: 'LOW', waypoints: [[13.083,80.271],[12.972,77.595]] },
      { name: 'Bangalore - Hyderabad Route', src: 'Bangalore', dst: 'Hyderabad', dist: 570, hours: 10, risk: 'LOW', waypoints: [[12.972,77.595],[15.5,78.0],[17.385,78.487]] },
      { name: 'Delhi - Jaipur Highway', src: 'Delhi', dst: 'Jaipur', dist: 280, hours: 5, risk: 'LOW', waypoints: [[28.704,77.103],[27.5,76.5],[26.912,75.787]] },
      { name: 'Mumbai - Ahmedabad Express', src: 'Mumbai', dst: 'Ahmedabad', dist: 530, hours: 9, risk: 'LOW', waypoints: [[19.076,72.878],[20.5,72.9],[21.5,72.6],[23.023,72.571]] },
      { name: 'Kolkata - Guwahati Corridor', src: 'Kolkata', dst: 'Guwahati', dist: 1100, hours: 20, risk: 'HIGH', waypoints: [[22.573,88.364],[24.0,89.5],[26.145,91.736]] },
      { name: 'Hyderabad - Visakhapatnam', src: 'Hyderabad', dst: 'Visakhapatnam', dist: 625, hours: 11, risk: 'MEDIUM', waypoints: [[17.385,78.487],[17.0,80.0],[17.687,83.219]] },
      { name: 'Bangalore - Kochi Expressway', src: 'Bangalore', dst: 'Kochi', dist: 560, hours: 10, risk: 'LOW', waypoints: [[12.972,77.595],[11.0,76.9],[9.931,76.267]] }
    ];

    const routeMap = {};
    for (const r of routeInserts) {
      const res = await client.query(
        `INSERT INTO routes (name, source_city_id, destination_city_id, distance_km, estimated_hours, risk_level)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [r.name, cityMap[r.src], cityMap[r.dst], r.dist, r.hours, r.risk]
      );
      routeMap[r.name] = res.rows[0].id;

      // Waypoints
      for (let i = 0; i < r.waypoints.length; i++) {
        await client.query(
          `INSERT INTO route_waypoints (route_id, lat, lng, sequence_order) VALUES ($1, $2, $3, $4)`,
          [res.rows[0].id, r.waypoints[i][0], r.waypoints[i][1], i + 1]
        );
      }
    }

    // --- ALTERNATIVE ROUTES ---
    const altRoutes = [
      { name: 'Mumbai - Delhi via Ahmedabad (Alt)', src: 'Mumbai', dst: 'Delhi', dist: 1650, hours: 28, risk: 'LOW', parent: 'Mumbai - Delhi Express', waypoints: [[19.076,72.878],[23.023,72.571],[24.5,74.0],[26.912,75.787],[28.704,77.103]] },
      { name: 'Delhi - Kolkata via Nagpur (Alt)', src: 'Delhi', dst: 'Kolkata', dist: 1750, hours: 32, risk: 'LOW', parent: 'Delhi - Kolkata Corridor', waypoints: [[28.704,77.103],[23.26,77.41],[21.146,79.088],[22.573,88.364]] },
      { name: 'Mumbai - Chennai via Bangalore (Alt)', src: 'Mumbai', dst: 'Chennai', dist: 1500, hours: 26, risk: 'LOW', parent: 'Mumbai - Chennai Coastal', waypoints: [[19.076,72.878],[18.52,73.857],[12.972,77.595],[13.083,80.271]] },
      { name: 'Kolkata - Guwahati via Alt (Alt)', src: 'Kolkata', dst: 'Guwahati', dist: 1250, hours: 24, risk: 'LOW', parent: 'Kolkata - Guwahati Corridor', waypoints: [[22.573,88.364],[23.5,88.0],[25.0,90.0],[26.145,91.736]] },
    ];

    for (const r of altRoutes) {
      const res = await client.query(
        `INSERT INTO routes (name, source_city_id, destination_city_id, distance_km, estimated_hours, risk_level, is_alternative, parent_route_id)
         VALUES ($1, $2, $3, $4, $5, $6, true, $7) RETURNING id`,
        [r.name, cityMap[r.src], cityMap[r.dst], r.dist, r.hours, r.risk, routeMap[r.parent]]
      );
      for (let i = 0; i < r.waypoints.length; i++) {
        await client.query(
          `INSERT INTO route_waypoints (route_id, lat, lng, sequence_order) VALUES ($1, $2, $3, $4)`,
          [res.rows[0].id, r.waypoints[i][0], r.waypoints[i][1], i + 1]
        );
      }
    }

    // --- SHIPMENTS ---
    const shipmentData = [
      { tid: 'ET-2026-001', orig: 'Mumbai', dest: 'Delhi', route: 'Mumbai - Delhi Express', status: 'in_transit', risk: 'MEDIUM', clat: 23.26, clng: 77.41, prog: 55, weight: 4500, value: 1250000, cargo: 'Electronics', eta_h: 12 },
      { tid: 'ET-2026-002', orig: 'Delhi', dest: 'Kolkata', route: 'Delhi - Kolkata Corridor', status: 'delayed', risk: 'HIGH', clat: 26.0, clng: 81.5, prog: 30, weight: 8200, value: 3400000, cargo: 'Machinery Parts', eta_h: 22 },
      { tid: 'ET-2026-003', orig: 'Mumbai', dest: 'Chennai', route: 'Mumbai - Chennai Coastal', status: 'in_transit', risk: 'LOW', clat: 17.385, clng: 78.487, prog: 65, weight: 2100, value: 780000, cargo: 'Textiles', eta_h: 8 },
      { tid: 'ET-2026-004', orig: 'Chennai', dest: 'Bangalore', route: 'Chennai - Bangalore Link', status: 'delivered', risk: 'LOW', clat: 12.972, clng: 77.595, prog: 100, weight: 1500, value: 420000, cargo: 'FMCG', eta_h: 0 },
      { tid: 'ET-2026-005', orig: 'Bangalore', dest: 'Hyderabad', route: 'Bangalore - Hyderabad Route', status: 'in_transit', risk: 'LOW', clat: 15.5, clng: 78.0, prog: 50, weight: 3300, value: 920000, cargo: 'Pharmaceuticals', eta_h: 5 },
      { tid: 'ET-2026-006', orig: 'Delhi', dest: 'Jaipur', route: 'Delhi - Jaipur Highway', status: 'in_transit', risk: 'LOW', clat: 27.5, clng: 76.5, prog: 70, weight: 1800, value: 340000, cargo: 'Consumer Goods', eta_h: 2 },
      { tid: 'ET-2026-007', orig: 'Mumbai', dest: 'Ahmedabad', route: 'Mumbai - Ahmedabad Express', status: 'in_transit', risk: 'MEDIUM', clat: 21.5, clng: 72.6, prog: 60, weight: 5600, value: 1800000, cargo: 'Auto Components', eta_h: 4 },
      { tid: 'ET-2026-008', orig: 'Kolkata', dest: 'Guwahati', route: 'Kolkata - Guwahati Corridor', status: 'delayed', risk: 'HIGH', clat: 24.0, clng: 89.5, prog: 40, weight: 7000, value: 2600000, cargo: 'Industrial Equipment', eta_h: 14 },
      { tid: 'ET-2026-009', orig: 'Hyderabad', dest: 'Visakhapatnam', route: 'Hyderabad - Visakhapatnam', status: 'in_transit', risk: 'MEDIUM', clat: 17.0, clng: 80.0, prog: 45, weight: 2700, value: 560000, cargo: 'Chemical Supplies', eta_h: 7 },
      { tid: 'ET-2026-010', orig: 'Bangalore', dest: 'Kochi', route: 'Bangalore - Kochi Expressway', status: 'in_transit', risk: 'LOW', clat: 11.0, clng: 76.9, prog: 55, weight: 1900, value: 310000, cargo: 'Food Products', eta_h: 5 }
    ];

    for (const s of shipmentData) {
      const eta = new Date(Date.now() + s.eta_h * 3600000);
      const dep = new Date(Date.now() - (100 - s.prog) * 600000);
      await client.query(
        `INSERT INTO shipments (tracking_id, origin_city_id, destination_city_id, route_id, status, risk_level, current_lat, current_lng, progress_percent, eta, weight_kg, cargo_value, cargo_type, departure_time)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [s.tid, cityMap[s.orig], cityMap[s.dest], routeMap[s.route], s.status, s.risk, s.clat, s.clng, s.prog, eta, s.weight, s.value, s.cargo, dep]
      );
    }

    // --- RISK ZONES ---
    await client.query(`
      INSERT INTO risk_zones (name, center_lat, center_lng, radius_km, risk_multiplier, reason) VALUES
        ('Lucknow Flood Zone', 26.8467, 80.9462, 80, 2.0, 'Seasonal flooding in the Ganges basin region causes frequent road closures and delays'),
        ('Western Ghats Landslide Area', 16.5, 73.5, 60, 1.8, 'Heavy monsoon rainfall triggers landslides along mountain passes'),
        ('North Bengal Corridor', 24.5, 89.0, 100, 2.2, 'Political unrest and poor road infrastructure increase transit risk'),
        ('Pune Weather Zone', 18.5204, 73.8567, 50, 1.5, 'Frequent heavy rainfall and fog reduce visibility and road safety')
    `);

    // --- ALERTS ---
    await client.query(`
      INSERT INTO alerts (shipment_id, location_name, lat, lng, alert_type, severity, title, description) VALUES
        (2, 'Near Lucknow', 26.85, 80.95, 'weather', 'critical', 'Severe Flooding Alert', 'Heavy rainfall has caused road flooding on NH-2 near Lucknow. Multiple routes affected. Estimated clearance time: 18-24 hours.'),
        (2, 'Varanasi Junction', 25.32, 83.01, 'delay', 'high', 'Road Closure Detected', 'Major road closure due to infrastructure repair on the Delhi-Kolkata corridor. Traffic diverted through alternate routes.'),
        (8, 'Siliguri Corridor', 24.5, 89.5, 'delay', 'critical', 'Corridor Blockage', 'Political demonstrations have blocked the primary transit corridor near Siliguri. Indefinite delay expected.'),
        (1, 'Bhopal Region', 23.26, 77.41, 'weather', 'medium', 'Weather Advisory', 'Moderate rainfall expected in the Bhopal region for the next 12 hours. Minor delays possible on east-bound routes.'),
        (7, 'Gujarat Highway', 21.5, 72.6, 'accident', 'high', 'Highway Accident', 'Multi-vehicle collision reported on NH-48 near Vadodara. One lane blocked. Expect 3-4 hour delay.'),
        (9, 'Vijayawada Region', 16.5, 80.6, 'weather', 'medium', 'Cyclone Warning', 'IMD has issued a cyclone advisory for coastal Andhra Pradesh. Ships and coastal transit may be affected.')
    `);

    await client.query('COMMIT');
    console.log('Database seeded successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
