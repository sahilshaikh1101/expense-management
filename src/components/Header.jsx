import { useState, useEffect } from 'react';
import {
  Activity, Bell, Zap, Clock
} from 'lucide-react';
import './Header.css';

export default function Header({ alerts, shipments }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const activeAlerts = alerts?.filter(a => a.is_active)?.length || 0;
  const delayed = shipments?.filter(s => s.status === 'delayed')?.length || 0;

  return (
    <header className="app-header">
      <div className="header-left">
        <div className="logo-group">
          <div className="logo-icon">
            <Zap size={18} />
          </div>
          <div className="logo-text">
            <span className="logo-name">NeuroTwin AI</span>
            <span className="logo-sub">Digital Twin Logistics Intelligence</span>
          </div>
        </div>
      </div>

      <div className="header-center">
        <div className="status-pills">
          <div className="status-pill">
            <span className="pulse-dot green" />
            <span>System Online</span>
          </div>
          <div className="status-pill">
            <Activity size={13} />
            <span>Live Monitoring</span>
          </div>
        </div>
      </div>

      <div className="header-right">
        <div className="header-metric">
          <Bell size={14} />
          <span className={activeAlerts > 0 ? 'metric-warn' : ''}>{activeAlerts} Alert{activeAlerts !== 1 ? 's' : ''}</span>
        </div>
        <div className="header-metric">
          <Activity size={14} />
          <span className={delayed > 0 ? 'metric-danger' : ''}>{delayed} Delayed</span>
        </div>
        <div className="header-clock">
          <Clock size={13} />
          <span>{time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}</span>
        </div>
      </div>
    </header>
  );
}
