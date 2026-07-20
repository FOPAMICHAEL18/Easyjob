import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageLayout } from './Layout.jsx'
import { Icon } from './Icon.jsx'
import { Badge, StarRating } from './UI.jsx'
import { Avatar } from './ImageBox.jsx'
import { useApp } from './AppContext.jsx'
import { api } from './api.js'
import { artisanAvatar } from './artisanImages.js'

export default function FavorisPage() {
  const navigate = useNavigate()
  const { favoris, pushToast } = useApp()
  const [artisans, setArtisans] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (favoris.length === 0) { setArtisans([]); setLoading(false); return }
    setLoading(true)
    Promise.all(favoris.map(id => api.getArtisan(id).catch(() => null)))
      .then(list => setArtisans(list.filter(Boolean)))
      .finally(() => setLoading(false))
  }, [favoris])

  // §1.12 — Recommandation par lien : partage natif si disponible, sinon copie le lien.
  const recommander = async (e, a) => {
    e.stopPropagation()
    const url = `${window.location.origin}/artisan/${a.id}`
    const text = `Je recommande ${a.firstname} ${a.lastname} (${a.profession}) sur EasyJob`
    if (navigator.share) {
      try { await navigator.share({ title: 'EasyJob', text, url }) } catch { /* annulé par l'utilisateur */ }
    } else {
      await navigator.clipboard.writeText(url)
      pushToast('Lien copié — partagez-le où vous voulez', 'success')
    }
  }

  return (
    <PageLayout>
      <div className="px-4 lg:px-8 pt-6 lg:pt-10 pb-4">
        <h1 className="text-xl lg:text-2xl font-extrabold text-ink-900 mb-5">Mes favoris</h1>

        {loading ? (
          <div className="py-16 text-center text-sm text-ink-400">Chargement…</div>
        ) : artisans.length === 0 ? (
          <div className="text-center py-16">
            <Icon name="heart" size={32} className="text-ink-400 mx-auto mb-3" />
            <p className="text-sm text-ink-600 font-medium mb-1">Aucun favori pour l'instant</p>
            <p className="text-xs text-ink-400">Ajoutez des prestataires depuis leur profil</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-3">
            {artisans.map(a => (
              <div key={a.id} className="w-full bg-white rounded-card shadow-card p-4 flex items-center gap-3">
                <button onClick={() => navigate(`/artisan/${a.id}`)} className="flex items-center gap-3 flex-1 min-w-0 text-left">
                  <Avatar src={artisanAvatar(a.picture, a.profession)} alt={`${a.firstname} ${a.lastname}`} size={56} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-ink-900">{a.firstname} {a.lastname}</p>
                    <p className="text-xs text-ink-400 mb-1">{a.profession} · {a.town}</p>
                    <StarRating value={a.trust.total} size={12} count={a.trust.reviewCount} />
                  </div>
                </button>
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  {a.badges?.includes('verifie') && <Badge type="verifie" />}
                  <button onClick={(e) => recommander(e, a)} className="text-ink-400" aria-label="Recommander">
                    <Icon name="share" size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  )
}
