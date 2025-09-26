"use client"

import React, { useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

// Dynamically import react-leaflet parts to ensure no SSR issues
const MapContainer = dynamic(() => import('react-leaflet').then(m => m.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import('react-leaflet').then(m => m.TileLayer), { ssr: false })
const Marker = dynamic(() => import('react-leaflet').then(m => m.Marker), { ssr: false })
const Popup = dynamic(() => import('react-leaflet').then(m => m.Popup), { ssr: false })

import L from 'leaflet'
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png'
import iconUrl from 'leaflet/dist/images/marker-icon.png'
import shadowUrl from 'leaflet/dist/images/marker-shadow.png'

// Fix default icon paths for Leaflet markers in bundlers
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(L.Icon.Default as any).mergeOptions({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
})

type LatLng = { lat: number; lng: number }

type AlertPoint = {
  id: string
  type: string
  severity: string
  description: string
  touristName: string
  location: LatLng
}

type TouristPoint = {
  id: string
  name: string
  isOnline: boolean
  nationality: string
  lastLocation?: LatLng
}

interface InteractiveMapProps {
  alerts: AlertPoint[]
  tourists: TouristPoint[]
  focusLocation?: LatLng | null
  focusZoom?: number
  onTouristClick?: (touristId: string) => void
}

export default function InteractiveMap({ alerts, tourists, focusLocation, focusZoom = 14, onTouristClick }: InteractiveMapProps) {
  const [zoom, setZoom] = useState<number>(12)

  const points: LatLng[] = useMemo(() => {
    const alertPoints = alerts.map(a => a.location)
    const touristPoints = tourists.flatMap(t => (t.lastLocation ? [t.lastLocation] : []))
    return [...alertPoints, ...touristPoints]
  }, [alerts, tourists])

  const center: LatLng = useMemo(() => {
    if (points.length === 0) return { lat: 28.6139, lng: 77.2090 } // Default: New Delhi
    const avgLat = points.reduce((sum, p) => sum + p.lat, 0) / points.length
    const avgLng = points.reduce((sum, p) => sum + p.lng, 0) / points.length
    return { lat: avgLat, lng: avgLng }
  }, [points])

  // Build a unified list to support basic clustering without extra deps
  type UnifiedPoint = {
    id: string
    kind: 'alert' | 'tourist'
    location: LatLng
    label: string
    sublabel?: string
    color: string
    sourceId?: string
  }

  const unifiedPoints: UnifiedPoint[] = useMemo(() => {
    const alertPoints: UnifiedPoint[] = alerts.map(a => ({
      id: `alert-${a.id}`,
      kind: 'alert',
      location: a.location,
      label: `${a.type.replace('_', ' ')} (${a.severity})`,
      sublabel: `${a.touristName}: ${a.description}`,
      color: a.severity === 'CRITICAL' ? '#ef4444' : a.severity === 'HIGH' ? '#f97316' : a.severity === 'MEDIUM' ? '#eab308' : '#22c55e'
    }))
    const touristPoints: UnifiedPoint[] = tourists.filter(t => t.lastLocation).map(t => ({
      id: `tourist-${t.id}`,
      kind: 'tourist',
      // non-null after filter
      location: t.lastLocation as LatLng,
      label: `${t.name}`,
      sublabel: `${t.nationality} • ${t.isOnline ? 'Online' : 'Offline'}`,
      color: t.isOnline ? '#22c55e' : '#6b7280',
      sourceId: t.id
    }))
    return [...alertPoints, ...touristPoints]
  }, [alerts, tourists])

  function getClusterPrecision(currentZoom: number): number {
    if (currentZoom <= 5) return 1.0
    if (currentZoom <= 7) return 0.5
    if (currentZoom <= 9) return 0.25
    if (currentZoom <= 11) return 0.15
    return 0 // 0 = disable clustering
  }

  function roundTo(n: number, precision: number): number {
    if (precision === 0) return n
    const inv = 1 / precision
    return Math.round(n * inv) / inv
  }

  type Cluster = { key: string; lat: number; lng: number; items: UnifiedPoint[] }

  const clusters: Cluster[] = useMemo(() => {
    const precision = getClusterPrecision(zoom)
    if (precision === 0) {
      return unifiedPoints.map(p => ({ key: p.id, lat: p.location.lat, lng: p.location.lng, items: [p] }))
    }
    const map = new Map<string, Cluster>()
    for (const p of unifiedPoints) {
      const lat = roundTo(p.location.lat, precision)
      const lng = roundTo(p.location.lng, precision)
      const key = `${lat}:${lng}`
      const existing = map.get(key)
      if (existing) {
        existing.items.push(p)
      } else {
        map.set(key, { key, lat, lng, items: [p] })
      }
    }
    return Array.from(map.values())
  }, [unifiedPoints, zoom])

  function ZoomListener() {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const map = (useMapEvents as unknown as typeof import('react-leaflet').useMapEvents)({
      zoomend: () => setZoom(map.getZoom()),
      load: () => setZoom(map.getZoom()),
    })
    return null
  }

  function FocusController() {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const map = (useMap as unknown as typeof import('react-leaflet').useMap)()
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useEffect(() => {
      if (focusLocation) {
        map.flyTo([focusLocation.lat, focusLocation.lng], focusZoom, { duration: 0.8 })
      }
    }, [focusLocation, focusZoom, map])
    return null
  }

  return (
    <div className="h-[70vh] w-full overflow-hidden rounded-lg">
      <MapContainer center={[center.lat, center.lng]} zoom={12} style={{ height: '100%', width: '100%' }}>
        <ZoomListener />
        <FocusController />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {clusters.map(cluster => {
          if (cluster.items.length === 1) {
            const p = cluster.items[0]
            const html = `<div style="background:${p.color};width:10px;height:10px;border-radius:50%;border:2px solid white;box-shadow:0 0 0 2px rgba(0,0,0,0.15);"></div>`
            const icon = L.divIcon({ html, className: '', iconSize: [14, 14] })
            return (
              <Marker
                key={cluster.key}
                position={[cluster.lat, cluster.lng]}
                icon={icon}
                eventHandlers={{
                  click: () => {
                    if (p.kind === 'tourist' && p.sourceId && onTouristClick) {
                      onTouristClick(p.sourceId)
                    }
                  }
                }}
              >
                <Popup>
                  <div className="space-y-1">
                    <div className="font-medium">{p.label}</div>
                    {p.sublabel && <div className="text-xs">{p.sublabel}</div>}
                  </div>
                </Popup>
              </Marker>
            )
          }
          // Cluster marker
          const count = cluster.items.length
          const anyAlert = cluster.items.some(i => i.kind === 'alert')
          const color = anyAlert ? '#f97316' : '#2563eb'
          const html = `
            <div style="
              background:${color};
              color:white;
              width:28px;height:28px;line-height:28px;text-align:center;
              border-radius:14px;
              box-shadow:0 2px 6px rgba(0,0,0,0.25);
              border:2px solid white;
              font-weight:600;"
            >${count}</div>`
          const icon = L.divIcon({ html, className: '', iconSize: [28, 28] })
          return (
            <Marker key={cluster.key} position={[cluster.lat, cluster.lng]} icon={icon}>
              <Popup>
                <div className="space-y-1">
                  <div className="font-medium">{count} items</div>
                  <div className="text-xs text-muted-foreground">Zoom in to see details</div>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}


