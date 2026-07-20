import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix classique Leaflet + bundlers (Vite/Webpack) : les icônes de marqueur
// par défaut ne se chargent pas car les chemins d'assets ne sont pas résolus
// correctement par le bundler. On pointe simplement vers le CDN officiel
// Leaflet (léger, gratuit, aucune clé requise). Effectué une seule fois,
// au premier import de ce module, par tous les composants qui affichent
// une carte (LocationPicker, ExplorerPage, ArtisanProfilePage).
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
})

// Attribution standard OpenStreetMap, à réutiliser sur chaque <TileLayer>
// (obligatoire selon la licence ODbL des données OSM).
export const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
export const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
