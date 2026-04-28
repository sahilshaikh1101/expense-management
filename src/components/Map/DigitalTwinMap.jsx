import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polyline, CircleMarker, Circle, Popup, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './DigitalTwinMap.css';

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const STATUS_COLORS = {
  in_transit: '#3b82f6',
  delayed: '#ef4444',
  delivered: '#10b981',
  at_risk: '#f59e0b',
};

const RISK_COLORS = {
  LOW: '#10b981',
  MEDIUM: '#f59e0b',
  HIGH: '#ef4444',
};

const CITY_COLORS = {
  hub: '#3b82f6',
  port: '#06b6d4',
  warehouse: '#8b5cf6',
};

function createShipmentIcon(status) {
  const color = STATUS_COLORS[status] || '#3b82f6';
  return L.divIcon({
    className: 'shipment-marker-wrapper',
    html: `<div class="shipment-marker" style="--marker-color: ${color}">
      <div class="shipment-marker-inner"></div>
      <div class="shipment-marker-ring"></div>
    </div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function MapFlyTo({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, zoom || 7, { duration: 1.2 });
  }, [center, zoom, map]);
  return null;
}

export default function DigitalTwinMap({
  cities, routes, shipments, riskZones, alerts,
  selectedShipment, onSelectShipment,
  optimizedRoute, flyTo
}) {
  const mapRef = useRef(null);

  const primaryRoutes = routes?.filter(r => !r.is_alternative) || [];

  return (
    <div className="map-wrapper">
      <MapContainer
        center={[22.5, 79.0]}
        zoom={5}
        className="digital-twin-map"
        ref={mapRef}
        zoomControl={true}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='CartoDB'
        />

        {flyTo && <MapFlyTo center={flyTo.center} zoom={flyTo.zoom} />}

        {/* Risk Zones */}
        {riskZones?.map(zone => (
          <Circle
            key={zone.id}
            center={[parseFloat(zone.center_lat), parseFloat(zone.center_lng)]}
            radius={parseFloat(zone.radius_km) * 1000}
            pathOptions={{
              color: 'rgba(239, 68, 68, 0.4)',
              fillColor: 'rgba(239, 68, 68, 0.08)',
              fillOpacity: 0.8,
              weight: 1,
              dashArray: '6 4',
            }}
          >
            <Popup className="custom-popup">
              <div className="popup-title">{zone.name}</div>
              <div className="popup-row">
                <span className="popup-label">Risk Multiplier</span>
                <span className="popup-value">{zone.risk_multiplier}x</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
                {zone.reason}
              </div>
            </Popup>
          </Circle>
        ))}

        {/* Route Lines */}
        {primaryRoutes.map(route => {
          const isSelected = selectedShipment && selectedShipment.route_id === route.id;
          const riskColor = RISK_COLORS[route.risk_level] || '#3b82f6';
          return (
            <Polyline
              key={route.id}
              positions={route.waypoints}
              pathOptions={{
                color: isSelected ? riskColor : 'rgba(100, 116, 139, 0.35)',
                weight: isSelected ? 3.5 : 2,
                opacity: isSelected ? 1 : 0.6,
                dashArray: null,
              }}
            >
              <Popup className="custom-popup">
                <div className="popup-title">{route.name}</div>
                <div className="popup-row">
                  <span className="popup-label">Distance</span>
                  <span className="popup-value">{route.distance_km} km</span>
                </div>
                <div className="popup-row">
                  <span className="popup-label">Est. Time</span>
                  <span className="popup-value">{route.estimated_hours}h</span>
                </div>
                <div className="popup-row">
                  <span className="popup-label">Risk</span>
                  <span className="popup-value" style={{ color: riskColor }}>{route.risk_level}</span>
                </div>
              </Popup>
            </Polyline>
          );
        })}

        {/* Optimized Route Overlay */}
        {optimizedRoute && optimizedRoute.waypoints && (
          <Polyline
            positions={optimizedRoute.waypoints}
            pathOptions={{
              color: '#10b981',
              weight: 3.5,
              opacity: 0.9,
              dashArray: '8 6',
            }}
          >
            <Popup className="custom-popup">
              <div className="popup-title">Optimized: {optimizedRoute.name}</div>
              <div className="popup-row">
                <span className="popup-label">Distance</span>
                <span className="popup-value">{optimizedRoute.distance_km} km</span>
              </div>
              <div className="popup-row">
                <span className="popup-label">Risk</span>
                <span className="popup-value" style={{ color: '#10b981' }}>{optimizedRoute.risk_level}</span>
              </div>
            </Popup>
          </Polyline>
        )}

        {/* City Nodes */}
        {cities?.map(city => (
          <CircleMarker
            key={city.id}
            center={[parseFloat(city.lat), parseFloat(city.lng)]}
            radius={6}
            pathOptions={{
              color: CITY_COLORS[city.city_type] || '#3b82f6',
              fillColor: CITY_COLORS[city.city_type] || '#3b82f6',
              fillOpacity: 0.7,
              weight: 2,
            }}
          >
            <Popup className="custom-popup">
              <div className="popup-title">{city.name}</div>
              <div className="popup-row">
                <span className="popup-label">Type</span>
                <span className="popup-value" style={{ textTransform: 'capitalize' }}>{city.city_type}</span>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {/* Shipment Markers */}
        {shipments?.map(ship => (
          <Marker
            key={ship.id}
            position={[parseFloat(ship.current_lat), parseFloat(ship.current_lng)]}
            icon={createShipmentIcon(ship.status)}
            eventHandlers={{ click: () => onSelectShipment?.(ship) }}
          >
            <Popup className="custom-popup">
              <div className="popup-title">{ship.tracking_id}</div>
              <div className="popup-row">
                <span className="popup-label">Route</span>
                <span className="popup-value">{ship.origin_name} → {ship.destination_name}</span>
              </div>
              <div className="popup-row">
                <span className="popup-label">Cargo</span>
                <span className="popup-value">{ship.cargo_type}</span>
              </div>
              <div className="popup-row">
                <span className="popup-label">Status</span>
                <span className="popup-value" style={{ color: STATUS_COLORS[ship.status], textTransform: 'capitalize' }}>{ship.status.replace('_', ' ')}</span>
              </div>
              <div className="popup-row">
                <span className="popup-label">Progress</span>
                <span className="popup-value">{ship.progress_percent}%</span>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Alert Markers */}
        {alerts?.filter(a => a.lat && a.lng).map(alert => (
          <CircleMarker
            key={`alert-${alert.id}`}
            center={[parseFloat(alert.lat), parseFloat(alert.lng)]}
            radius={8}
            pathOptions={{
              color: alert.severity === 'critical' ? '#ef4444' : alert.severity === 'high' ? '#f59e0b' : '#3b82f6',
              fillColor: alert.severity === 'critical' ? 'rgba(239,68,68,0.3)' : alert.severity === 'high' ? 'rgba(245,158,11,0.3)' : 'rgba(59,130,246,0.3)',
              fillOpacity: 0.8,
              weight: 2,
            }}
          >
            <Popup className="custom-popup">
              <div className="popup-title">{alert.title}</div>
              <div className="popup-row">
                <span className="popup-label">Type</span>
                <span className="popup-value" style={{ textTransform: 'capitalize' }}>{alert.alert_type}</span>
              </div>
              <div className="popup-row">
                <span className="popup-label">Severity</span>
                <span className="popup-value" style={{ textTransform: 'capitalize' }}>{alert.severity}</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
                {alert.description}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      {/* Map Legend */}
      <div className="map-legend glass-card">
        <div className="legend-title">Legend</div>
        <div className="legend-items">
          <div className="legend-group">
            <div className="legend-item"><span className="legend-dot" style={{ background: '#10b981' }} />On Time / Low Risk</div>
            <div className="legend-item"><span className="legend-dot" style={{ background: '#f59e0b' }} />At Risk / Medium</div>
            <div className="legend-item"><span className="legend-dot" style={{ background: '#ef4444' }} />Delayed / High Risk</div>
          </div>
          <div className="legend-group">
            <div className="legend-item"><span className="legend-dot" style={{ background: '#3b82f6' }} />Hub City</div>
            <div className="legend-item"><span className="legend-dot" style={{ background: '#06b6d4' }} />Port City</div>
            <div className="legend-item"><span className="legend-dot" style={{ background: '#8b5cf6' }} />Warehouse</div>
          </div>
          <div className="legend-group">
            <div className="legend-item"><span className="legend-line solid" />Active Route</div>
            <div className="legend-item"><span className="legend-line dashed" />Optimized Route</div>
          </div>
        </div>
      </div>
    </div>
  );
}
