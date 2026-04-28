import { FlaskConical, TrendingDown, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import './SimulationPanel.css';

export default function SimulationPanel({ simulation, loading, onRunSimulation, shipment, hasOptimization }) {
  if (!shipment) {
    return (
      <div className="sim-panel glass-card">
        <div className="section-title">
          <div className="icon"><FlaskConical size={14} /></div>
          Simulation Engine
        </div>
        <div className="empty-state">
          <FlaskConical size={28} className="empty-icon" />
          <p>Select a shipment and optimize route to run simulation</p>
        </div>
      </div>
    );
  }

  if (!simulation && !loading) {
    return (
      <div className="sim-panel glass-card">
        <div className="section-title">
          <div className="icon"><FlaskConical size={14} /></div>
          Simulation Engine
        </div>
        <div className="sim-ready">
          <p>Ready to simulate impact of route optimization</p>
          <button
            className="btn btn-primary btn-sm"
            onClick={onRunSimulation}
            disabled={!hasOptimization}
          >
            <FlaskConical size={13} /> Run Simulation
          </button>
          {!hasOptimization && (
            <span className="sim-hint">Requires route optimization first</span>
          )}
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="sim-panel glass-card">
        <div className="section-title">
          <div className="icon"><FlaskConical size={14} /></div>
          Simulation Engine
        </div>
        <div className="sim-running">
          <div className="sim-progress-bar">
            <div className="sim-progress-fill" />
          </div>
          <span>Running simulation...</span>
        </div>
      </div>
    );
  }

  const { before, after, improvement } = simulation;

  return (
    <div className="sim-panel glass-card">
      <div className="section-title">
        <div className="icon"><FlaskConical size={14} /></div>
        Simulation Results
        <span className="improvement-badge">
          <TrendingDown size={12} /> {improvement.overall_percent}% improved
        </span>
      </div>

      <div className="comparison-grid">
        <div className="comparison-col before">
          <div className="col-title">Before Optimization</div>
          <div className="comparison-row">
            <span className="label">Delay</span>
            <span className="value" style={{ color: 'var(--status-red)' }}>{before.delay_hours}h</span>
          </div>
          <div className="comparison-row">
            <span className="label">Cost</span>
            <span className="value">INR {before.cost_inr?.toLocaleString('en-IN')}</span>
          </div>
          <div className="comparison-row">
            <span className="label">Risk Score</span>
            <span className="value">{before.risk_score}/100</span>
          </div>
          <div className="comparison-row">
            <span className="label">Delivery Prob.</span>
            <span className="value">{before.delivery_probability}%</span>
          </div>
        </div>

        <div className="comparison-col after">
          <div className="col-title">After Optimization</div>
          <div className="comparison-row">
            <span className="label">Delay</span>
            <span className="value" style={{ color: 'var(--status-green)' }}>{after.delay_hours}h</span>
          </div>
          <div className="comparison-row">
            <span className="label">Cost</span>
            <span className="value">INR {after.cost_inr?.toLocaleString('en-IN')}</span>
          </div>
          <div className="comparison-row">
            <span className="label">Risk Score</span>
            <span className="value">{after.risk_score}/100</span>
          </div>
          <div className="comparison-row">
            <span className="label">Delivery Prob.</span>
            <span className="value">{after.delivery_probability}%</span>
          </div>
        </div>
      </div>

      <div className="sim-improvements">
        <div className="sim-imp-item">
          <ArrowDownRight size={12} className="imp-icon green" />
          <span>Delay: <strong>{improvement.delay_reduction}</strong></span>
        </div>
        <div className="sim-imp-item">
          <ArrowDownRight size={12} className="imp-icon green" />
          <span>Cost: <strong>{improvement.cost_savings}</strong></span>
        </div>
        <div className="sim-imp-item">
          <ArrowDownRight size={12} className="imp-icon green" />
          <span>Risk: <strong>{improvement.risk_reduction}</strong></span>
        </div>
        <div className="sim-imp-item">
          <ArrowUpRight size={12} className="imp-icon blue" />
          <span>Probability: <strong>+{improvement.probability_gain}</strong></span>
        </div>
      </div>
    </div>
  );
}
