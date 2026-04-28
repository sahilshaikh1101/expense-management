import {
  AlertTriangle, CloudRain, Clock, Car, X, MapPin
} from 'lucide-react';
import './AlertsPanel.css';

const TYPE_ICONS = {
  weather: CloudRain,
  delay: Clock,
  accident: Car,
};

const SEVERITY_CLASS = {
  critical: 'critical',
  high: 'high',
  medium: 'medium',
  low: 'medium',
};

export default function AlertsPanel({ alerts, onAlertClick, onDismiss }) {
  if (!alerts || alerts.length === 0) {
    return (
      <div className="alerts-panel glass-card">
        <div className="section-title">
          <div className="icon"><AlertTriangle size={14} /></div>
          Active Alerts
        </div>
        <div className="empty-state">
          <AlertTriangle size={28} className="empty-icon" />
          <p>No active alerts</p>
        </div>
      </div>
    );
  }

  return (
    <div className="alerts-panel glass-card">
      <div className="section-title">
        <div className="icon"><AlertTriangle size={14} /></div>
        Active Alerts
        <span className="badge badge-red">{alerts.length}</span>
      </div>
      <div className="alerts-list">
        {alerts.map((alert, i) => {
          const Icon = TYPE_ICONS[alert.alert_type] || AlertTriangle;
          return (
            <div
              key={alert.id}
              className={`alert-item ${SEVERITY_CLASS[alert.severity] || 'medium'}`}
              style={{ animationDelay: `${i * 80}ms` }}
              onClick={() => onAlertClick?.(alert)}
            >
              <div className="alert-item-header">
                <div className="alert-icon-wrap">
                  <Icon size={13} />
                </div>
                <div className="alert-meta">
                  <span className="alert-title">{alert.title}</span>
                  <span className="alert-location">
                    <MapPin size={10} /> {alert.location_name}
                  </span>
                </div>
                <div className="alert-actions">
                  <span className={`badge badge-${SEVERITY_CLASS[alert.severity]}`}>
                    {alert.severity}
                  </span>
                  {onDismiss && (
                    <button
                      className="dismiss-btn"
                      onClick={(e) => { e.stopPropagation(); onDismiss(alert.id); }}
                      title="Dismiss"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>
              {alert.tracking_id && (
                <div className="alert-shipment">
                  Shipment: {alert.tracking_id}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
