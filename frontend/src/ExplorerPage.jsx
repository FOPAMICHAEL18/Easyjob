import { useState, useMemo, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { OSM_TILE_URL, OSM_ATTRIBUTION } from './leafletSetup.js'
import { PageLayout } from './Layout.jsx'
import { Icon } from './Icon.jsx'
import { Badge, StarRating, VerificationBadge } from './UI.jsx'
import { Avatar, ImageBox } from './ImageBox.jsx'
import { useApp } from './AppContext.jsx'
import { api } from './api.js'
import { formatDistance } from './utils.js'
import { artisanAvatar, artisanCover } from './artisanImages.js'

export default function ExplorerPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const initialCat = params.get('categorie') || null
  const { professions, towns, pushToast } = useApp()

  const [query, setQuery] = useState('')
  const [categorie, setCategorie] = useState(initialCat)
  const [sort, setSort] = useState('rating')
  const [showFilters, setShowFilters] = useState(false)
  const [minRating, setMinRating] = useState(0)
  const [onlyCertifie, setOnlyCertifie] = useState(false)
  const [ville, setVille] = useState('')
  const [quartier, setQuartier] = useState('')
  const [view, setView] = useState('liste') // 'liste' | 'carte'

  const [myLocation, setMyLocation] = useState(null)
  const [locating, setLocating] = useState(false)
  const [radiusKm, setRadiusKm] = useState(10)

  const [artisans, setArtisans] = useState([])
  const [loading, setLoading] = useState(true)

  const selectedProf = professions.find(p => p.slug === categorie)
  const selectedTown = towns.find(t => t.name === ville)

  const fetchArtisans = useCallback(() => {
    setLoading(true)
    const searchParams = myLocation
      ? { lat: myLocation.lat, lng: myLocation.lng, radiusKm, professionId: selectedProf?.id, size: 60 }
      : { professionId: selectedProf?.id, townId: selectedTown?.id, quartier, size: 60 }

    api.getArtisans(searchParams)
      .then(page => setArtisans(page?.content || []))
      .catch(() => setArtisans([]))
      .finally(() => setLoading(false))
  }, [selectedProf?.id, selectedTown?.id, quartier, myLocation, radiusKm])

  useEffect(() => { fetchArtisans() }, [fetchArtisans])

  const handlePresDeMoi = () => {
    if (myLocation) { setMyLocation(null); return } // toggle off
    if (!navigator.geolocation) {
      pushToast('La géolocalisation n\'est pas disponible sur cet appareil', 'warning')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMyLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setSort('distance')
        setVille('')
        setQuartier('')
        setLocating(false)
      },
      () => {
        pushToast('Impossible de récupérer votre position — autorisez la géolocalisation', 'warning')
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }

  const results = useMemo(() => {
    let list = artisans.filter(a => {
      if (!a.certified || a.completude < 90) return false
      if (minRating && a.trust.total < minRating) return false
      if (onlyCertifie && !a.certified) return false
      if (query) {
        const q = query.toLowerCase()
        const fullName = `${a.firstname} ${a.lastname}`.toLowerCase()
        if (!fullName.includes(q) && !a.profession?.toLowerCase().includes(q)) return false
      }
      return true
    })
    if (sort === 'rating') list = [...list].sort((a, b) => b.trust.total - a.trust.total)
    if (sort === 'recent') list = [...list].sort((a, b) => b.completedJobs - a.completedJobs)
    if (sort === 'distance') list = [...list].sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999))
    return list
  }, [artisans, minRating, onlyCertifie, query, sort])

  const mappable = results.filter(a => a.latitude != null && a.longitude != null)
  const sortOptions = myLocation
    ? [{ id: 'distance', label: 'Distance' }, { id: 'rating', label: 'Rating' }]
    : [{ id: 'rating', label: 'Rating' }, { id: 'recent', label: 'Récent' }]

  const FilterPanel = (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-ink-600 mb-2">Rating minimum</p>
        <div className="flex flex-wrap gap-2">
          {[0, 3.5, 4, 4.5].map(r => (
            <button
              key={r}
              onClick={() => setMinRating(r)}
              className={`px-3 py-1.5 rounded-control text-xs font-semibold border ${minRating === r ? 'bg-primary text-white border-primary' : 'bg-white text-ink-600 border-surface-200'}`}
            >
              {r === 0 ? 'Tous' : `${r}+`}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold text-ink-600 mb-2">Ville</p>
        <select
          value={ville}
          disabled={!!myLocation}
          onChange={e => setVille(e.target.value)}
          className="w-full bg-white border border-surface-200 rounded-control px-3 py-2 text-sm text-ink-900 disabled:opacity-50"
        >
          <option value="">Toutes les villes</option>
          {towns.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
        </select>
        {myLocation && <p className="text-xs text-ink-400 mt-1">Ignoré pendant "Près de moi"</p>}
      </div>
      <div>
        <p className="text-xs font-semibold text-ink-600 mb-2">Quartier</p>
        <input
          value={quartier}
          disabled={!!myLocation}
          onChange={e => setQuartier(e.target.value)}
          placeholder="Akwa, Bonapriso, Mvan..."
          className="w-full bg-white border border-surface-200 rounded-control px-3 py-2 text-sm text-ink-900 disabled:opacity-50"
        />
        <p className="text-xs text-ink-400 mt-1">{myLocation ? 'Ignoré pendant "Près de moi"' : 'Utile si le client cherche autour de son quartier.'}</p>
      </div>
      {myLocation && (
        <div>
          <p className="text-xs font-semibold text-ink-600 mb-2">Rayon de recherche</p>
          <div className="flex flex-wrap gap-2">
            {[5, 10, 25, 50].map(r => (
              <button
                key={r}
                onClick={() => setRadiusKm(r)}
                className={`px-3 py-1.5 rounded-control text-xs font-semibold border ${radiusKm === r ? 'bg-primary text-white border-primary' : 'bg-white text-ink-600 border-surface-200'}`}
              >
                {r} km
              </button>
            ))}
          </div>
        </div>
      )}
      <label className="flex items-center gap-2 text-sm text-ink-900">
        <input type="checkbox" checked={onlyCertifie} onChange={e => setOnlyCertifie(e.target.checked)} className="w-4 h-4 accent-primary" />
        Prestataires certifiés uniquement
      </label>
    </div>
  )

  return (
    <PageLayout>
      <div className="px-4 lg:px-8 pt-4 lg:pt-6 pb-3 bg-white border-b border-surface-200">
        <div className="flex items-center gap-2 bg-surface-100 rounded-pill px-4 py-2.5 mb-3 lg:max-w-xl">
          <Icon name="search" size={16} className="text-ink-400" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Plombier, électricien, ménage…"
            className="flex-1 bg-transparent outline-none text-sm text-ink-900 placeholder:text-ink-400"
          />
        </div>

        <div className="flex items-center gap-2 mb-3">
          <button
            onClick={handlePresDeMoi}
            disabled={locating}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-pill text-xs font-semibold border flex-shrink-0 ${myLocation ? 'bg-secondary text-white border-secondary' : 'bg-white text-ink-600 border-surface-200'}`}
          >
            <Icon name="mapPin" size={14} />
            {locating ? 'Localisation…' : myLocation ? 'Près de moi ✓' : 'Près de moi'}
          </button>
          <div className="flex items-center gap-1 bg-surface-100 rounded-pill p-0.5">
            <button
              onClick={() => setView('liste')}
              className={`px-3 py-1 rounded-pill text-xs font-semibold ${view === 'liste' ? 'bg-white shadow-sm text-ink-900' : 'text-ink-400'}`}
            >
              Liste
            </button>
            <button
              onClick={() => setView('carte')}
              className={`px-3 py-1 rounded-pill text-xs font-semibold ${view === 'carte' ? 'bg-white shadow-sm text-ink-900' : 'text-ink-400'}`}
            >
              Carte
            </button>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setCategorie(null)}
            className={`flex-shrink-0 px-3.5 py-1.5 rounded-pill text-xs font-semibold border ${!categorie ? 'bg-primary text-white border-primary' : 'bg-white text-ink-600 border-surface-200'}`}
          >
            Toutes
          </button>
          {professions.map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategorie(categorie === cat.slug ? null : cat.slug)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-pill text-xs font-semibold border ${categorie === cat.slug ? 'bg-primary text-white border-primary' : 'bg-white text-ink-600 border-surface-200'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 lg:px-8 py-3 flex items-center justify-between border-b border-surface-200 bg-white">
        <button onClick={() => setShowFilters(s => !s)} className="lg:hidden flex items-center gap-1.5 text-sm font-semibold text-ink-900">
          <Icon name="sliders" size={16} />
          Filtres {(minRating > 0 || onlyCertifie || ville || quartier) && <span className="w-1.5 h-1.5 rounded-full bg-secondary" />}
        </button>
        <span className="hidden lg:block text-sm text-ink-400">{results.length} prestataire{results.length > 1 ? 's' : ''} trouvé{results.length > 1 ? 's' : ''}</span>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {sortOptions.map(opt => (
            <button
              key={opt.id}
              onClick={() => setSort(opt.id)}
              className={`flex-shrink-0 px-3 py-1 rounded-pill text-xs font-medium ${sort === opt.id ? 'bg-primary-50 text-primary' : 'text-ink-400'}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {showFilters && (
        <div className="lg:hidden px-4 py-4 bg-surface-50 border-b border-surface-200 animate-rise">
          {FilterPanel}
        </div>
      )}

      <div className="px-4 lg:px-8 py-4 lg:py-6 lg:grid lg:grid-cols-[240px_1fr] lg:gap-8">
        <aside className="hidden lg:block">
          <div className="bg-white rounded-card shadow-card p-4 sticky top-24">
            <h3 className="font-bold text-sm text-ink-900 mb-4">Filtres</h3>
            {FilterPanel}
          </div>
        </aside>

        <div>
          <p className="text-xs text-ink-400 mb-3 lg:hidden">{results.length} prestataire{results.length > 1 ? 's' : ''} trouvé{results.length > 1 ? 's' : ''}</p>

          {loading ? (
            <div className="py-16 text-center text-sm text-ink-400">Chargement…</div>
          ) : view === 'carte' ? (
            mappable.length === 0 ? (
              <div className="text-center py-12">
                <Icon name="mapPin" size={32} className="text-ink-400 mx-auto mb-3" />
                <p className="text-sm text-ink-600 font-medium">Aucun prestataire géolocalisé pour ces critères</p>
                <p className="text-xs text-ink-400 mt-1">Essayez "Près de moi" ou passez en vue Liste</p>
              </div>
            ) : (
              <div className="rounded-card overflow-hidden border border-surface-200" style={{ height: 500 }}>
                <MapContainer
                  center={myLocation ? [myLocation.lat, myLocation.lng] : [mappable[0].latitude, mappable[0].longitude]}
                  zoom={myLocation ? 13 : 12}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    attribution={OSM_ATTRIBUTION}
                    url={OSM_TILE_URL}
                  />
                  {mappable.map(a => (
                    <Marker key={a.id} position={[a.latitude, a.longitude]}>
                      <Popup>
                        <div className="text-sm">
                          <p className="font-semibold">{a.firstname} {a.lastname}</p>
                          <p className="text-xs text-ink-400 mb-1">{a.profession}{a.distanceKm != null ? ` · ${formatDistance(a.distanceKm)}` : ''}</p>
                          <button onClick={() => navigate(`/artisan/${a.id}`)} className="text-primary text-xs font-semibold">Voir le profil →</button>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            )
          ) : (
            <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {results.map(a => (
                <button
                  key={a.id}
                  onClick={() => navigate(`/artisan/${a.id}`)}
                  className="w-full bg-white rounded-card shadow-card overflow-hidden text-left hover:shadow-card-hover transition-shadow border border-surface-100"
                >
                  <div className="relative h-28">
                    <ImageBox src={artisanCover(a.coverPhoto, a.profession)} alt={a.profession} className="w-full h-full" rounded="rounded-none" icon="image" />
                    <div className="absolute top-2 right-2 flex gap-1.5">
                      {a.badges?.slice(0, 1).map(b => <Badge key={b} type={b} />)}
                    </div>
                    {a.urgent247 && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-pill text-[10px] font-bold bg-secondary text-white animate-urgent-pulse">
                        24/7
                      </span>
                    )}
                    {a.distanceKm != null && (
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-pill text-[10px] font-bold bg-white/90 text-ink-900">
                        {formatDistance(a.distanceKm)}
                      </span>
                    )}
                  </div>
                  <div className="p-3.5 -mt-8 relative">
                    <div className="flex gap-3">
                      <Avatar src={artisanAvatar(a.picture, a.profession)} alt={`${a.firstname} ${a.lastname}`} size={56} className="ring-4 ring-white" />
                      <div className="flex-1 min-w-0 pt-7">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-bold text-sm text-ink-900">{a.firstname} {a.lastname}</p>
                            <p className="text-xs text-ink-400">{a.profession}</p>
                          </div>
                          <p className="font-bold text-sm text-primary flex-shrink-0">
                            {a.calloutFee > 0 ? `${(a.calloutFee / 1000).toFixed(0)}K FCFA` : 'Devis gratuit'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <StarRating value={a.trust.total} size={13} count={a.trust.reviewCount} />
                      <span className="text-xs text-ink-400">{a.town}{a.quartier ? ` · ${a.quartier}` : ''}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
                      <VerificationBadge level={a.verificationLevel} compact />
                      {a.badges?.slice(1).map(b => <Badge key={b} type={b} />)}
                      <span className="text-xs text-ink-400">· {a.completedJobs} missions</span>
                    </div>
                  </div>
                </button>
              ))}
              {results.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <Icon name="search" size={32} className="text-ink-400 mx-auto mb-3" />
                  <p className="text-sm text-ink-600 font-medium">Aucun prestataire ne correspond à ces critères</p>
                  <p className="text-xs text-ink-400 mt-1">Essayez d'élargir votre recherche</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  )
}
