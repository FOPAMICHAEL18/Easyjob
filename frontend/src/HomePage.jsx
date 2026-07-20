import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageLayout } from './Layout.jsx'
import { Icon, CATEGORY_ICON_BG } from './Icon.jsx'
import { StarRating } from './UI.jsx'
import { Avatar, ImageBox } from './ImageBox.jsx'
import { useApp } from './AppContext.jsx'
import { api } from './api.js'
import { artisanAvatar, artisanCover } from './artisanImages.js'

export default function HomePage() {
  const navigate = useNavigate()
  const { user, professions, demandes } = useApp()
  const [artisans, setArtisans] = useState([])

  useEffect(() => {
    api.getArtisans({ size: 30 }).then(page => setArtisans(page?.content || [])).catch(() => setArtisans([]))
  }, [])

  const visibleArtisans = artisans.filter(a => a.certified && a.completude >= 90)
  const topArtisans = [...visibleArtisans].sort((a, b) => b.trust.total - a.trust.total).slice(0, 6)
  const urgentArtisans = visibleArtisans.filter(a => a.urgent247 && a.trust.total >= 4.5)
  const activeDemandes = demandes.filter(d => !['COMPLETED', 'CANCELLED'].includes(d.status)).slice(0, 2)

  return (
    <PageLayout>
      <section className="px-4 lg:px-8 pt-8 lg:pt-14 pb-8 lg:pb-12 bg-gradient-to-b from-primary-50 to-surface-50">
        <div className="lg:max-w-2xl">
          <p className="text-secondary font-bold text-sm uppercase tracking-wide mb-2">Cameroun · Mise en relation directe</p>
          <h1 className="text-3xl lg:text-5xl font-extrabold text-ink-900 leading-tight mb-3">
            Trouvez un prestataire vérifié, contactez-le sur WhatsApp
          </h1>
          <p className="text-ink-600 text-sm lg:text-lg mb-6">
            EasyJob identifie des professionnels fiables près de vous. Vous échangez et vous arrangez directement avec eux.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => navigate('/nouvelle-demande')}
              className="bg-primary text-white font-semibold rounded-control py-3.5 px-6 flex items-center justify-center gap-2 shadow-card hover:bg-primary-dark transition-colors"
            >
              <Icon name="plus" size={18} />
              Créer une demande
            </button>
            <button
              onClick={() => navigate('/explorer')}
              className="bg-white text-ink-900 font-semibold rounded-control py-3.5 px-6 flex items-center justify-center gap-2 border border-surface-200 hover:bg-surface-100 transition-colors"
            >
              <Icon name="search" size={18} />
              Explorer les prestataires
            </button>
          </div>
        </div>
      </section>

      <section className="px-4 lg:px-8 mt-8 lg:mt-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-ink-900 text-base lg:text-xl">Services populaires</h2>
          <button onClick={() => navigate('/explorer')} className="text-primary text-sm font-semibold">Tout voir</button>
        </div>
        <div className="grid grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4">
          {professions.slice(0, 10).map(cat => (
            <button
              key={cat.id}
              onClick={() => navigate(`/explorer?categorie=${cat.slug}`)}
              className="flex flex-col items-center gap-2 bg-white rounded-card shadow-card p-3 lg:p-4 hover:shadow-card-hover transition-shadow"
            >
              <span className={`w-11 h-11 lg:w-14 lg:h-14 rounded-full flex items-center justify-center ${CATEGORY_ICON_BG[cat.slug]}`}>
                <Icon name={cat.icon} size={20} />
              </span>
              <span className="text-xs lg:text-sm font-semibold text-ink-900 text-center leading-tight">{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      {urgentArtisans.length > 0 && (
        <section className="px-4 lg:px-8 mt-9 lg:mt-12">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-secondary animate-urgent-pulse" />
            <h2 className="font-bold text-ink-900 text-base lg:text-xl">Urgent 24/7 disponible</h2>
          </div>
          <div className="flex lg:grid lg:grid-cols-4 gap-3 lg:gap-4 overflow-x-auto no-scrollbar pb-1">
            {urgentArtisans.map(a => (
              <button
                key={a.id}
                onClick={() => navigate(`/artisan/${a.id}`)}
                className="flex-shrink-0 w-44 lg:w-auto bg-white rounded-card shadow-card overflow-hidden text-left hover:shadow-card-hover transition-shadow"
              >
                <ImageBox src={artisanCover(a.coverPhoto, a.profession)} alt={a.profession} className="w-full h-20" rounded="rounded-none" />
                <div className="p-3 -mt-7">
                  <Avatar src={artisanAvatar(a.picture, a.profession)} alt={`${a.firstname} ${a.lastname}`} size={36} className="ring-3 ring-white mb-1.5" />
                  <p className="font-semibold text-sm text-ink-900 truncate">{a.firstname} {a.lastname}</p>
                  <p className="text-xs text-ink-400 mb-1.5">{a.profession}</p>
                  <span className="inline-flex px-2 py-0.5 rounded-pill text-[10px] font-bold bg-secondary text-white">URGENT</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="px-4 lg:px-8 mt-9 lg:mt-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-ink-900 text-base lg:text-xl">Top prestataires près de vous</h2>
          <button onClick={() => navigate('/explorer')} className="text-primary text-sm font-semibold">Tout voir</button>
        </div>
        <div className="grid lg:grid-cols-3 gap-3 lg:gap-4">
          {topArtisans.map(a => (
            <button
              key={a.id}
              onClick={() => navigate(`/artisan/${a.id}`)}
              className="w-full flex items-center gap-3 bg-white rounded-card shadow-card p-3 lg:p-4 text-left hover:shadow-card-hover transition-shadow"
            >
              <Avatar src={artisanAvatar(a.picture, a.profession)} alt={`${a.firstname} ${a.lastname}`} size={56} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="font-semibold text-sm text-ink-900 truncate">{a.firstname} {a.lastname}</p>
                  {a.badges?.includes('verifie') && <Icon name="checkCircle" size={14} className="text-success flex-shrink-0" />}
                </div>
                <p className="text-xs text-ink-400 mb-1">{a.profession} · {a.town}</p>
                <StarRating value={a.trust.total} size={13} count={a.trust.reviewCount} />
              </div>
              <Icon name="chevronRight" size={18} className="text-ink-400 flex-shrink-0" />
            </button>
          ))}
          {topArtisans.length === 0 && <p className="text-sm text-ink-400 lg:col-span-3 text-center py-6">Aucun prestataire pour l'instant.</p>}
        </div>
      </section>

      {user?.role === 'client' && activeDemandes.length > 0 && (
        <section className="px-4 lg:px-8 mt-9 lg:mt-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-ink-900 text-base lg:text-xl">Vos demandes actives</h2>
            <button onClick={() => navigate('/demandes')} className="text-primary text-sm font-semibold">Tout voir</button>
          </div>
          <div className="grid lg:grid-cols-2 gap-3">
            {activeDemandes.map(d => (
              <button
                key={d.id}
                onClick={() => navigate(`/demande/${d.id}`)}
                className="w-full bg-white rounded-card shadow-card p-4 text-left hover:shadow-card-hover transition-shadow"
              >
                <p className="font-semibold text-sm text-ink-900 mb-1">{d.titre}</p>
                <p className="text-xs text-ink-400">{d.town} · {d.artisanId ? 'Prestataire assigné' : 'En attente de réponse'}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="px-4 lg:px-8 mt-9 lg:mt-12 mb-2">
        <div className="bg-neutral rounded-card p-5 lg:p-7 flex items-start gap-4 lg:max-w-3xl">
          <span className="w-9 h-9 lg:w-11 lg:h-11 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
            <Icon name="shield" size={18} className="text-white" />
          </span>
          <div>
            <p className="text-white font-semibold text-sm lg:text-base mb-1">EasyJob ne gère pas les paiements</p>
            <p className="text-white/70 text-xs lg:text-sm leading-relaxed">
              Nous vérifions et mettons en relation. Le prix, le rendez-vous et le paiement s'arrangent directement avec le prestataire, généralement sur WhatsApp.
            </p>
          </div>
        </div>
      </section>
    </PageLayout>
  )
}
