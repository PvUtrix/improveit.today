import { useEffect, useRef } from 'react';
import { CircleMarker, MapContainer, TileLayer, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export function StreetTiles() {
  return (
    <TileLayer
      url={import.meta.env.VITE_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'}
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      maxZoom={19}
    />
  );
}

type PickerProps = {
  point: [number, number] | null;
  onPick: (lat: number, lng: number) => void;
};

function Pin({ point, onPick }: PickerProps) {
  const fromMap = useRef(false);
  const map = useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng.wrap();
      fromMap.current = true;
      onPick(lat, lng);
    },
  });
  const lat = point?.[0];
  const lng = point?.[1];
  useEffect(() => {
    if (fromMap.current) {
      fromMap.current = false;
      return;
    }
    if (lat !== undefined && lng !== undefined) {
      map.setView([lat, lng], Math.max(15, map.getZoom()));
    }
  }, [map, lat, lng]);
  return point && <CircleMarker center={point} radius={9} pathOptions={markerStyle} />;
}

export const markerStyle = { color: '#fff', weight: 3, fillColor: '#15803d', fillOpacity: 1 };

export function LocationPicker(props: PickerProps) {
  return (
    <MapContainer
      className="pin-picker"
      center={[25, 10]}
      zoom={2}
      minZoom={2}
      worldCopyJump
      scrollWheelZoom={false}
    >
      <StreetTiles />
      <Pin {...props} />
    </MapContainer>
  );
}
