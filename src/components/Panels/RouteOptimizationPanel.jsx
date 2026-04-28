import { Route, ArrowRight, Check, Navigation } from 'lucide-react';
import './RouteOptimizationPanel.css';

export default function RouteOptimizationPanel({ optimization, loading, onApplyRoute, onShowOnMap, shipment }) {
  if (!shipment) {
    return (
      <div className="optimize-panel glass-card">
        <div className="section-title">
          <div className="icon"><Route size={14} /></div>
          Route Optimization
        </div>
        <div className="empty-state">
          <Navigation size={28} className="empty-icon" />
          <p>Select a shipment to view route options</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="optimize-panel glass-card">
        <div className="section-title">
          <div className="icon"><Route size={14} /></div>
          Route Optimization
        </div>
        <div className="skeleton" style={{ height: 80, margin: '8px 0' }} />
        <div className="skeleton" style={{ height: 40, margin: '4px 0' }} />
      </div>
    );
  }

  if (!optimization || !optimization.has_alternative) {
    return (
      <div className="optimize-panel glass-card">
        <div className="section-title">
          <div className="icon"><Route size={14} /></div>
          Route Optimization
        </div>
        <div className="opt-no-alt">
          <Check size={16} />
          <span>Current route is optimal. No alternative routes available for this corridor.</span>
        </div>
      </div>
    );
  }

  const curr = optimization.current_route;
  const rec = optimization.recommended_route;
  const comp = optimization.comparison;

  return (
    <div className="optimize-panel glass-card">
      <div className="section-title">
        <div className="icon"><Route size={14} /></div>
        Route Optimization
        {optimization.improvement_percent > 0 && (
          <span className="improvement-badge">
            {optimization.improvement_percent}% better
          </span>
        )}
      </div>

      <div className="route-comparison">
        <div className="route-card current">
          <div className="route-card-label">Current Route</div>
          <div className="route-card-name">{curr.name}</div>
          <div className="route-card-stats">
            <div><span className="stat-label">Distance</span><span className="stat-value">{curr.distance_km} km</span></div>
            <div><span className="stat-label">Time</span><span className="stat-value">{curr.estimated_hours}h</span></div>
            <div><span className="stat-label">Risk</span><span className={`stat-value risk-${curr.risk_level?.toLowerCase()}`}>{curr.risk_level}</span></div>
          </div>
        </div>

        <div className="route-arrow">
          <ArrowRight size={16} />
        </div>

        <div className="route-card recommended">
          <div className="route-card-label">Recommended</div>
          <div className="route-card-name">{rec.name}</div>
          <div className="route-card-stats">
            <div><span className="stat-label">Distance</span><span className="stat-value">{rec.distance_km} km</span></div>
            <div><span className="stat-label">Time</span><span className="stat-value">{rec.estimated_hours}h</span></div>
            <div><span className="stat-label">Risk</span><span className={`stat-value risk-${rec.risk_level?.toLowerCase()}`}>{rec.risk_level}</span></div>
          </div>
        </div>
      </div>

      <div className="route-changes">
        <span className="change-item">
          Distance: <strong>{comp.distance_change > 0 ? '+' : ''}{comp.distance_change} km</strong>
        </span>
        <span className="change-item">
          Time: <strong>{comp.time_change > 0 ? '+' : ''}{comp.time_change}h</strong>
        </span>
        <span className="change-item">
          Risk: <strong>{comp.risk_change}</strong>
        </span>
      </div>

      <div className="route-actions">
        <button className="btn btn-ghost btn-sm" onClick={() => onShowOnMap?.(rec)}>
          <Navigation size={13} /> Show on Map
        </button>
        <button className="btn btn-primary btn-sm" onClick={() => onApplyRoute?.(rec.id)}>
          <Check size={13} /> Apply Route
        </button>
      </div>
    </div>
  );
}
