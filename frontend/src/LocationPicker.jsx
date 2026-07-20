import { useEffect, useState, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet'
import { OSM_TILE_URL, OSM_ATTRIBUTION } from './leafletSetup.js'
import { Icon } from './Icon.jsx'

// Centre par défaut : Douala (utilisé si l'artisan n'a pas encore de pin)
const DEFAULT_CENTER = [4.0511, 9.7679]

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng })
    }
  })
  return null
}

function Recenter({ center }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, 15)
  }, [center, map])
  return null
}

/**
 * Carte Leaflet + OpenStreetMap (100% gratuit, aucune clé API, aucune carte
 * bancaire) permettant de placer un pin en cliquant sur la carte.
 *
 * value: { lat, lng } | null
 * onChange: ({ lat, lng }) => void
 */
export default function LocationPicker({ value, onChange, height = 260, onError }) {
  const [locating, setLocating] = useState(false)
  const center = value ? [value.lat, value.lng] : DEFAULT_CENTER

  const useMyLocation = useCallback(() => {
    if (!navigator.geolocation) {
      onError?.("La géolocalisation n'est pas disponible sur cet appareil")
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setLocating(false)
      },
      () => {
        onError?.("Impossible d'utiliser votre position. Autorisez la géolocalisation dans le navigateur.")
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }, [onChange])

  return (
    <div>
      <div className="rounded-control overflow-hidden border border-surface-200" style={{ height }}>
        <MapContainer center={center} zoom={value ? 15 : 12} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution={OSM_ATTRIBUTION}
            url={OSM_TILE_URL}
          />
          <ClickHandler onPick={onChange} />
          <Recenter center={center} />
          {value && <Marker position={[value.lat, value.lng]} />}
        </MapContainer>
      </div>
      <div className="flex items-center justify-between mt-2">
        <p className="text-xs text-ink-400">
          {value ? `Position définie (${value.lat.toFixed(4)}, ${value.lng.toFixed(4)})` : 'Cliquez sur la carte pour placer votre position'}
        </p>
        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="flex items-center gap-1.5 text-xs font-semibold text-primary flex-shrink-0 ml-3"
        >
          <Icon name="mapPin" size={14} />
          {locating ? 'Localisation…' : 'Utiliser ma position'}
        </button>
      </div>
    </div>
  )
}
