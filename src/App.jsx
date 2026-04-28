import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import DigitalTwinMap from './components/Map/DigitalTwinMap';
import ShipmentList from './components/Panels/ShipmentList';
import AlertsPanel from './components/Panels/AlertsPanel';
import AIExplanationPanel from './components/Panels/AIExplanationPanel';
import RouteOptimizationPanel from './components/Panels/RouteOptimizationPanel';
import SimulationPanel from './components/Panels/SimulationPanel';
import Dashboard from './components/Dashboard/Dashboard';
import { api } from './api/api';
import './App.css';

export default function App() {
  // Data state
  const [cities, setCities] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [riskZones, setRiskZones] = useState([]);
  const [dashboardMetrics, setDashboardMetrics] = useState(null);

  // Interaction state
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [optimization, setOptimization] = useState(null);
  const [simulation, setSimulation] = useState(null);
  const [optimizedRoute, setOptimizedRoute] = useState(null);
  const [flyTo, setFlyTo] = useState(null);

  // Loading states
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const [loadingOptimization, setLoadingOptimization] = useState(false);
  const [loadingSimulation, setLoadingSimulation] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initial data load
  useEffect(() => {
    async function loadData() {
      try {
        const [citiesData, routesData, shipmentsData, alertsData, zonesData, dashData] = await Promise.all([
          api.getCities(),
          api.getRoutes(),
          api.getShipments(),
          api.getAlerts(),
          api.getRiskZones(),
          api.getDashboard(),
        ]);
        setCities(citiesData);
        setRoutes(routesData);
        setShipments(shipmentsData);
        setAlerts(alertsData);
        setRiskZones(zonesData);
        setDashboardMetrics(dashData);
        setError(null);
      } catch (err) {
        console.error('Failed to load data:', err);
        setError('Failed to connect to server. Make sure the backend is running on port 3001.');
      } finally {
        setInitialLoading(false);
      }
    }
    loadData();
  }, []);

  // Handle shipment selection
  const handleSelectShipment = useCallback(async (ship) => {
    setSelectedShipment(ship);
    setExplanation(null);
    setOptimization(null);
    setSimulation(null);
    setOptimizedRoute(null);

    // Fly to shipment
    setFlyTo({ center: [parseFloat(ship.current_lat), parseFloat(ship.current_lng)], zoom: 7 });

    // Load AI explanation
    setLoadingExplanation(true);
    try {
      const exp = await api.getExplanation(ship.id);
      setExplanation(exp);
    } catch (err) {
      console.error('Explanation error:', err);
    } finally {
      setLoadingExplanation(false);
    }

    // Load optimization
    setLoadingOptimization(true);
    try {
      const opt = await api.getOptimization(ship.id);
      setOptimization(opt);
    } catch (err) {
      console.error('Optimization error:', err);
    } finally {
      setLoadingOptimization(false);
    }

    // Run risk detection
    try {
      await api.detectRisk(ship.id);
    } catch (err) {
      console.error('Risk detection error:', err);
    }
  }, []);

  // Handle alert click - fly to alert location
  const handleAlertClick = useCallback((alert) => {
    if (alert.lat && alert.lng) {
      setFlyTo({ center: [parseFloat(alert.lat), parseFloat(alert.lng)], zoom: 8 });
    }
    // If alert has a shipment, select it
    if (alert.shipment_id) {
      const ship = shipments.find(s => s.id === alert.shipment_id);
      if (ship) handleSelectShipment(ship);
    }
  }, [shipments, handleSelectShipment]);

  // Handle alert dismiss
  const handleDismissAlert = useCallback(async (alertId) => {
    try {
      await api.dismissAlert(alertId);
      setAlerts(prev => prev.filter(a => a.id !== alertId));
      // Refresh dashboard
      const dashData = await api.getDashboard();
      setDashboardMetrics(dashData);
    } catch (err) {
      console.error('Dismiss error:', err);
    }
  }, []);

  // Show optimized route on map
  const handleShowOnMap = useCallback((route) => {
    setOptimizedRoute(route);
  }, []);

  // Apply optimized route
  const handleApplyRoute = useCallback(async (routeId) => {
    if (!selectedShipment) return;
    try {
      await api.applyOptimization(selectedShipment.id, routeId);
      // Refresh data
      const [shipmentsData, dashData] = await Promise.all([
        api.getShipments(),
        api.getDashboard(),
      ]);
      setShipments(shipmentsData);
      setDashboardMetrics(dashData);

      // Update selection
      const updated = shipmentsData.find(s => s.id === selectedShipment.id);
      if (updated) setSelectedShipment(updated);
    } catch (err) {
      console.error('Apply route error:', err);
    }
  }, [selectedShipment]);

  // Run simulation
  const handleRunSimulation = useCallback(async () => {
    if (!selectedShipment || !optimization?.recommended_route) return;
    setLoadingSimulation(true);
    try {
      const result = await api.runSimulation(selectedShipment.id, optimization.recommended_route.id);
      setSimulation(result);
      // Refresh dashboard
      const dashData = await api.getDashboard();
      setDashboardMetrics(dashData);
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setLoadingSimulation(false);
    }
  }, [selectedShipment, optimization]);

  if (initialLoading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner" />
        <div className="loading-text">Initializing NeuroTwin AI Platform...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-loading">
        <div className="error-icon">!</div>
        <div className="loading-text" style={{ color: 'var(--status-red)' }}>{error}</div>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Header alerts={alerts} shipments={shipments} />

      <div className="app-main">
        {/* Left: Map */}
        <div className="main-map">
          <DigitalTwinMap
            cities={cities}
            routes={routes}
            shipments={shipments}
            riskZones={riskZones}
            alerts={alerts}
            selectedShipment={selectedShipment}
            onSelectShipment={handleSelectShipment}
            optimizedRoute={optimizedRoute}
            flyTo={flyTo}
          />
        </div>

        {/* Right: Panels */}
        <div className="main-panels">
          <div className="panels-scroll">
            <ShipmentList
              shipments={shipments}
              selectedId={selectedShipment?.id}
              onSelect={handleSelectShipment}
            />

            <AlertsPanel
              alerts={alerts}
              onAlertClick={handleAlertClick}
              onDismiss={handleDismissAlert}
            />

            <AIExplanationPanel
              explanation={explanation}
              loading={loadingExplanation}
              shipment={selectedShipment}
            />

            <RouteOptimizationPanel
              optimization={optimization}
              loading={loadingOptimization}
              onApplyRoute={handleApplyRoute}
              onShowOnMap={handleShowOnMap}
              shipment={selectedShipment}
            />

            <SimulationPanel
              simulation={simulation}
              loading={loadingSimulation}
              onRunSimulation={handleRunSimulation}
              shipment={selectedShipment}
              hasOptimization={optimization?.has_alternative}
            />
          </div>
        </div>
      </div>

      {/* Bottom: Dashboard */}
      <div className="app-dashboard">
        <Dashboard metrics={dashboardMetrics} />
      </div>
    </div>
  );
}
