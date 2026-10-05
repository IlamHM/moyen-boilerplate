"use client"

// Leaflet map view for the /map page.
// - Client-only: Leaflet touches `window` at import time, so the parent page
//   loads this via next/dynamic with ssr:false.
// - Theme-aware tiles: CARTO light/dark, switched via next-themes.
// - Custom divIcon markers (avoids the classic broken default-marker-icon
//   asset issue when bundling Leaflet).

import * as React from "react"
import { useTheme } from "next-themes"
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

export type MapPoint = {
  id: number
  name: string
  description: string
  lat: number
  lng: number
}

const TILES = {
  light: {
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
} as const

// Simple themed pin marker (no image assets → no bundler path issues).
function pinIcon(active: boolean) {
  return L.divIcon({
    className: "",
    html: `<span style="display:block;width:14px;height:14px;border-radius:9999px;background:${active ? "var(--primary)" : "#6b7280"};border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,.4)"></span>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -8],
  })
}

export function MapView({
  points,
  center,
  zoom = 11,
  selectedId,
}: {
  points: MapPoint[]
  center: [number, number]
  zoom?: number
  selectedId?: number
}) {
  const { resolvedTheme } = useTheme()
  const tiles = resolvedTheme === "dark" ? TILES.dark : TILES.light

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom
      className="z-0 h-full w-full"
    >
      <TileLayer url={tiles.url} attribution={tiles.attribution} />
      {points.map((p) => (
        <Marker
          key={p.id}
          position={[p.lat, p.lng]}
          icon={pinIcon(p.id === selectedId)}
        >
          <Popup>
            <span className="font-medium">{p.name}</span>
            <br />
            {p.description}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
