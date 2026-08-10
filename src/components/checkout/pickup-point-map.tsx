"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";

// Leaflet по умолчанию тянет иконки маркеров относительным путём, который
// ломается в сборке Next.js (webpack меняет пути ассетов) — переопределяем
// на CDN-иконки один раз при загрузке модуля.
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const selectedIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [30, 48],
  iconAnchor: [15, 48],
  className: "hue-rotate-[220deg]", // визуально выделяем выбранный пункт фиолетовым оттенком
});

export interface PickupPointMarker {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

interface PickupPointMapProps {
  points: PickupPointMarker[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function FlyToSelected({ points, selectedId }: { points: PickupPointMarker[]; selectedId: string | null }) {
  const map = useMap();
  useEffect(() => {
    const point = points.find((p) => p.id === selectedId);
    if (point) map.flyTo([point.latitude, point.longitude], 15, { duration: 0.6 });
  }, [selectedId, points, map]);
  return null;
}

export function PickupPointMap({ points, selectedId, onSelect }: PickupPointMapProps) {
  if (points.length === 0) {
    return (
      <div className="flex h-[320px] items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-ink-50)] text-sm text-[var(--color-ink-500)]">
        Нет доступных пунктов выдачи в этом городе
      </div>
    );
  }

  const center: [number, number] = [points[0]!.latitude, points[0]!.longitude];

  return (
    <MapContainer center={center} zoom={12} scrollWheelZoom={false} className="h-[320px] w-full rounded-[var(--radius-md)]">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url={process.env.NEXT_PUBLIC_MAP_TILE_URL ?? "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"}
      />
      <FlyToSelected points={points} selectedId={selectedId} />
      {points.map((point) => (
        <Marker
          key={point.id}
          position={[point.latitude, point.longitude]}
          icon={point.id === selectedId ? selectedIcon : undefined}
          eventHandlers={{ click: () => onSelect(point.id) }}
        >
          <Popup>
            <strong>{point.name}</strong>
            <br />
            {point.address}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
