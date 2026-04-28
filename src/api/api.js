const API_BASE = '/api';

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  // Health
  health: () => request('/health'),

  // Cities
  getCities: () => request('/cities'),

  // Shipments
  getShipments: () => request('/shipments'),
  getShipment: (id) => request(`/shipments/${id}`),
  updateShipment: (id, data) => request(`/shipments/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  // Routes
  getRoutes: () => request('/routes'),
  getAlternatives: (routeId) => request(`/routes/${routeId}/alternatives`),

  // Alerts
  getAlerts: () => request('/alerts'),
  createAlert: (data) => request('/alerts', { method: 'POST', body: JSON.stringify(data) }),
  dismissAlert: (id) => request(`/alerts/${id}/dismiss`, { method: 'PATCH' }),

  // Risk detection
  detectRisk: (shipmentId) => request(`/risk/detect/${shipmentId}`),
  getRiskZones: () => request('/risk/zones'),

  // AI explanation
  getExplanation: (shipmentId) => request(`/ai/explain/${shipmentId}`),

  // Optimization
  getOptimization: (shipmentId) => request(`/optimize/${shipmentId}`),
  applyOptimization: (shipmentId, routeId) => request(`/optimize/${shipmentId}/apply`, { method: 'POST', body: JSON.stringify({ route_id: routeId }) }),

  // Simulation
  runSimulation: (shipmentId, optimizedRouteId) => request(`/simulate/${shipmentId}`, { method: 'POST', body: JSON.stringify({ optimized_route_id: optimizedRouteId }) }),

  // Dashboard
  getDashboard: () => request('/dashboard/metrics'),
};
