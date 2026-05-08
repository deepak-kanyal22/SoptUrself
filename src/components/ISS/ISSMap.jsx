import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';

// Fix Leaflet default icon issue with Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const issIcon = L.divIcon({
  html: `<div style="font-size:36px;filter:drop-shadow(0 0 10px #00d4ff);animation:float 3s ease-in-out infinite;">🛸</div>`,
  className: '',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

function FlyTo({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo([position.lat, position.lon], map.getZoom(), {
        animate: true,
        duration: 1.5,
      });
    }
  }, [position, map]);
  return null;
}

export default function ISSMap({ position, history }) {
  if (!position) {
    return (
      <div className="h-96 flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="text-4xl animate-bounce mb-3">🛸</div>
          <p className="text-cyan-400 font-mono text-sm tracking-wider">
            Acquiring ISS signal...
          </p>
        </div>
      </div>
    );
  }

  const pathCoords = history.map(p => [p.lat, p.lon]);

  return (
    <MapContainer
      center={[position.lat, position.lon]}
      zoom={3}
      style={{ height: '420px' }}
      className="z-0"
      zoomControl={true}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://carto.com/">CARTO</a>'
        maxZoom={18}
      />
      {pathCoords.length > 1 && (
        <Polyline
          positions={pathCoords}
          color="#00d4ff"
          weight={2}
          opacity={0.7}
          dashArray="6 4"
        />
      )}
      <Marker position={[position.lat, position.lon]} icon={issIcon}>
        <Popup>
          <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: '12px', lineHeight: '1.6' }}>
            <strong style={{ color: '#00d4ff' }}>🛸 ISS Live Position</strong>
            <br />
            Lat: <span style={{ color: '#00d4ff' }}>{position.lat.toFixed(4)}°</span>
            <br />
            Lon: <span style={{ color: '#7c3aed' }}>{position.lon.toFixed(4)}°</span>
          </div>
        </Popup>
      </Marker>
      <FlyTo position={position} />
    </MapContainer>
  );
}
