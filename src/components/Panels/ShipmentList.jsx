import { Package, ChevronRight } from 'lucide-react';
import './ShipmentList.css';

const STATUS_COLORS = {
  in_transit: 'var(--accent-blue)',
  delayed: 'var(--status-red)',
  delivered: 'var(--status-green)',
};

export default function ShipmentList({ shipments, selectedId, onSelect }) {
  if (!shipments || shipments.length === 0) {
    return (
      <div className="shipment-list glass-card">
        <div className="section-title">
          <div className="icon"><Package size={14} /></div>
          Shipments
        </div>
        <div className="skeleton" style={{ height: 40 }} />
      </div>
    );
  }

  return (
    <div className="shipment-list glass-card">
      <div className="section-title">
        <div className="icon"><Package size={14} /></div>
        Shipments
        <span className="badge badge-blue">{shipments.length}</span>
      </div>
      <div className="ship-items">
        {shipments.map(ship => (
          <div
            key={ship.id}
            className={`ship-item ${selectedId === ship.id ? 'active' : ''}`}
            onClick={() => onSelect(ship)}
          >
            <div className="ship-status-dot" style={{ background: STATUS_COLORS[ship.status] || 'var(--text-muted)' }} />
            <div className="ship-info">
              <span className="ship-tid">{ship.tracking_id}</span>
              <span className="ship-route">{ship.origin_name} - {ship.destination_name}</span>
            </div>
            <div className="ship-right">
              <span className={`badge badge-${ship.risk_level === 'HIGH' ? 'red' : ship.risk_level === 'MEDIUM' ? 'yellow' : 'green'}`}>
                {ship.risk_level}
              </span>
              <ChevronRight size={14} className="ship-chevron" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
