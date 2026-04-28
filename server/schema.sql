-- NeuroTwin AI Database Schema

DROP TABLE IF EXISTS simulation_results CASCADE;
DROP TABLE IF EXISTS alerts CASCADE;
DROP TABLE IF EXISTS shipments CASCADE;
DROP TABLE IF EXISTS route_waypoints CASCADE;
DROP TABLE IF EXISTS routes CASCADE;
DROP TABLE IF EXISTS risk_zones CASCADE;
DROP TABLE IF EXISTS cities CASCADE;

-- Cities / Nodes
CREATE TABLE cities (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  lat DECIMAL(10,6) NOT NULL,
  lng DECIMAL(10,6) NOT NULL,
  city_type VARCHAR(50) DEFAULT 'hub',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Routes between cities
CREATE TABLE routes (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150),
  source_city_id INTEGER REFERENCES cities(id) ON DELETE CASCADE,
  destination_city_id INTEGER REFERENCES cities(id) ON DELETE CASCADE,
  distance_km DECIMAL(10,2) NOT NULL,
  estimated_hours DECIMAL(6,2) NOT NULL,
  risk_level VARCHAR(20) DEFAULT 'LOW',
  is_alternative BOOLEAN DEFAULT false,
  parent_route_id INTEGER REFERENCES routes(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Waypoints for route polylines
CREATE TABLE route_waypoints (
  id SERIAL PRIMARY KEY,
  route_id INTEGER REFERENCES routes(id) ON DELETE CASCADE,
  lat DECIMAL(10,6) NOT NULL,
  lng DECIMAL(10,6) NOT NULL,
  sequence_order INTEGER NOT NULL
);

-- Risk zones
CREATE TABLE risk_zones (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  center_lat DECIMAL(10,6) NOT NULL,
  center_lng DECIMAL(10,6) NOT NULL,
  radius_km DECIMAL(10,2) NOT NULL,
  risk_multiplier DECIMAL(3,2) DEFAULT 1.5,
  reason VARCHAR(300),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Shipments
CREATE TABLE shipments (
  id SERIAL PRIMARY KEY,
  tracking_id VARCHAR(50) UNIQUE NOT NULL,
  origin_city_id INTEGER REFERENCES cities(id) ON DELETE CASCADE,
  destination_city_id INTEGER REFERENCES cities(id) ON DELETE CASCADE,
  route_id INTEGER REFERENCES routes(id) ON DELETE SET NULL,
  status VARCHAR(20) DEFAULT 'in_transit',
  risk_level VARCHAR(20) DEFAULT 'LOW',
  current_lat DECIMAL(10,6),
  current_lng DECIMAL(10,6),
  progress_percent DECIMAL(5,2) DEFAULT 0,
  eta TIMESTAMP,
  weight_kg DECIMAL(10,2),
  cargo_value DECIMAL(12,2),
  cargo_type VARCHAR(100),
  departure_time TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Alerts
CREATE TABLE alerts (
  id SERIAL PRIMARY KEY,
  shipment_id INTEGER REFERENCES shipments(id) ON DELETE SET NULL,
  location_name VARCHAR(100),
  lat DECIMAL(10,6),
  lng DECIMAL(10,6),
  alert_type VARCHAR(50) NOT NULL,
  severity VARCHAR(20) NOT NULL,
  title VARCHAR(200),
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Simulation results
CREATE TABLE simulation_results (
  id SERIAL PRIMARY KEY,
  shipment_id INTEGER REFERENCES shipments(id) ON DELETE CASCADE,
  original_route_id INTEGER REFERENCES routes(id) ON DELETE SET NULL,
  optimized_route_id INTEGER REFERENCES routes(id) ON DELETE SET NULL,
  original_delay_hours DECIMAL(6,2),
  optimized_delay_hours DECIMAL(6,2),
  original_cost DECIMAL(12,2),
  optimized_cost DECIMAL(12,2),
  original_risk_score DECIMAL(5,2),
  optimized_risk_score DECIMAL(5,2),
  improvement_percent DECIMAL(5,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_shipments_status ON shipments(status);
CREATE INDEX idx_shipments_risk ON shipments(risk_level);
CREATE INDEX idx_alerts_active ON alerts(is_active);
CREATE INDEX idx_route_waypoints_route ON route_waypoints(route_id, sequence_order);
