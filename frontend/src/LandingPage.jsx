import { Link, useNavigate } from 'react-router-dom'
import { Icon, CATEGORY_ICON_BG } from './Icon.jsx'
import { CATEGORIES, ARTISANS } from './data.js'
import { StarRating, Badge } from './UI.jsx'
import { Avatar, ImageBox } from './ImageBox.jsx'
import { useApp } from './AppContext.jsx'

// Vitrine de métiers mise en avant sur la landing — un menuisier, un plombier,
// un électricien, un peintre, comme demandé (photos réelles depuis data.js).
const FEATURED_IDS = ['a1', 'a2', 'a5', 'a4'] // plombier, électricien, peintre, menuisier

const STEPS = [
  { icon: 'search', title: 'Décrivez votre besoin', desc: 'Choisissez un métier ou publiez une demande détaillée en quelques secondes.' },
  { icon: 'shield', title: 'Recevez des profils vérifiés', desc: 'EasyJob vous propose des prestataires notés et contrôlés, avec un Trust Score transparent.' },
  { icon: 'whatsapp', title: 'Échangez sur WhatsApp', desc: 'Contactez directement le prestataire choisi pour discuter du prix et du rendez-vous.' }
]

export default function LandingPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useApp()
  const featured = ARTISANS.filter(a => FEATURED_IDS.includes(a.id))
  const topRated = [...ARTISANS].sort((a, b) => b.trust.total - a.trust.total).slice(0, 4)

  return (
    <div className="min-h-screen bg-white w-full">
      {/* Header public minimal */}
      <header className="sticky top-0 z-40 bg-white border-b border-surface-200">
        <div className="max-w-content mx-auto w-full h-16 flex items-center justify-between px-4 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Icon name="wrench" size={16} className="text-white" />
            </span>
            <span className="font-extrabold text-lg text-ink-900 tracking-tight">EasyJob</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            <Link to="/explorer" className="px-3.5 py-2 rounded-control text-sm font-semibold text-ink-600 hover:bg-surface-100 transition-colors">
              Explorer
            </Link>
            <Link to="/comment-ca-marche" className="px-3.5 py-2 rounded-control text-sm font-semibold text-ink-600 hover:bg-surface-100 transition-colors">
              Comment ça marche
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <button
                onClick={() => navigate('/accueil')}
                className="bg-primary hover:bg-primary-dark text-white font-semibold text-sm rounded-control px-4 py-2.5 transition-colors"
              >
                Mon espace
              </button>
            ) : (
              <>
                <Link to="/connexion" className="px-3.5 py-2 rounded-control text-sm font-semibold text-ink-600 hover:bg-surface-100 transition-colors hidden sm:inline-block">
                  Connexion
                </Link>
                <Link
                  to="/inscription"
                  className="bg-primary hover:bg-primary-dark text-white font-semibold text-sm rounded-control px-4 py-2.5 transition-colors"
                >
                  Créer un compte
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="px-4 lg:px-8 pt-10 lg:pt-16 pb-10 lg:pb-16 bg-gradient-to-b from-primary-50 to-white">
        <div className="max-w-content mx-auto w-full lg:grid lg:grid-cols-2 lg:gap-10 lg:items-center">
          <div>
            <p className="text-secondary font-bold text-sm uppercase tracking-wide mb-2">Cameroun · Mise en relation directe</p>
            <h1 className="text-3xl lg:text-5xl font-extrabold text-ink-900 leading-tight mb-4">
              Trouvez un prestataire vérifié, contactez-le sur WhatsApp
            </h1>
            <p className="text-ink-600 text-base lg:text-lg mb-7">
              Plombiers, électriciens, peintres, menuisiers… EasyJob identifie des professionnels fiables près de chez vous. Vous échangez et vous arrangez directement avec eux.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/explorer"
                className="bg-primary text-white font-semibold rounded-control py-3.5 px-6 flex items-center justify-center gap-2 shadow-card hover:bg-primary-dark transition-colors"
              >
                <Icon name="search" size={18} />
                Trouver un prestataire
              </Link>
              <Link
                to="/inscription"
                className="bg-white text-ink-900 font-semibold rounded-control py-3.5 px-6 flex items-center justify-center gap-2 border border-surface-200 hover:bg-surface-100 transition-colors"
              >
                <Icon name="wrench" size={18} />
                Proposer mes services
              </Link>
            </div>
            <div className="flex items-center gap-6 mt-8">
              <div>
                <p className="text-2xl font-extrabold text-ink-900">{ARTISANS.length * 40}+</p>
                <p className="text-xs text-ink-400">prestataires vérifiés</p>
              </div>
              <div className="w-px h-8 bg-surface-200" />
              <div>
                <p className="text-2xl font-extrabold text-ink-900">10</p>
                <p className="text-xs text-ink-400">métiers couverts</p>
              </div>
              <div className="w-px h-8 bg-surface-200" />
              <div>
                <p className="text-2xl font-extrabold text-ink-900">0 FCFA</p>
                <p className="text-xs text-ink-400">commission app</p>
              </div>
            </div>
          </div>

          {/* Grille de photos de métiers en vedette */}
          <div className="hidden lg:grid grid-cols-2 gap-4 mt-10 lg:mt-0">
            {featured.map((a, i) => (
              <button
                key={a.id}
                onClick={() => navigate(`/artisan/${a.id}`)}
                className={`rounded-card overflow-hidden shadow-card hover:shadow-card-hover transition-shadow text-left bg-white ${i % 2 === 1 ? 'mt-6' : ''}`}
              >
                <ImageBox src={a.cover} alt={a.metier} className="w-full h-32" rounded="rounded-none" />
                <div className="p-3">
                  <div className="flex items-center gap-2 -mt-8 mb-1.5">
                    <Avatar src={a.avatar} alt={a.name} size={40} className="ring-3 ring-white" />
                  </div>
                  <p className="font-semibold text-sm text-ink-900 truncate">{a.name}</p>
                  <p className="text-xs text-ink-400">{a.metier}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Métiers en vedette — mobile (grille simple) */}
      <section className="px-4 lg:hidden pb-10">
        <h2 className="font-bold text-ink-900 text-lg mb-4">Nos prestataires en vedette</h2>
        <div className="grid grid-cols-2 gap-3">
          {featured.map(a => (
            <button
              key={a.id}
              onClick={() => navigate(`/artisan/${a.id}`)}
              className="rounded-card overflow-hidden shadow-card text-left bg-white"
            >
              <ImageBox src={a.cover} alt={a.metier} className="w-full h-24" rounded="rounded-none" />
              <div className="p-2.5 -mt-6">
                <Avatar src={a.avatar} alt={a.name} size={32} className="ring-2 ring-white mb-1" />
                <p className="font-semibold text-xs text-ink-900 truncate">{a.name}</p>
                <p className="text-[11px] text-ink-400">{a.metier}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Catégories de services */}
      <section className="px-4 lg:px-8 py-10 lg:py-14 bg-surface-50">
        <div className="max-w-content mx-auto w-full">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-ink-900 text-xl lg:text-2xl">Tous les métiers</h2>
            <Link to="/explorer" className="text-primary text-sm font-semibold">Tout voir</Link>
          </div>
          <div className="grid grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4">
            {CATEGORIES.map(cat => (
              <Link
                key={cat.id}
                to={`/explorer?categorie=${cat.id}`}
                className="flex flex-col items-center gap-2 bg-white rounded-card shadow-card p-3 lg:p-4 hover:shadow-card-hover transition-shadow"
              >
                <span className={`w-11 h-11 lg:w-14 lg:h-14 rounded-full flex items-center justify-center ${CATEGORY_ICON_BG[cat.id]}`}>
                  <Icon name={cat.icon} size={20} />
                </span>
                <span className="text-xs lg:text-sm font-semibold text-ink-900 text-center leading-tight">{cat.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="px-4 lg:px-8 py-10 lg:py-14">
        <div className="max-w-content mx-auto w-full">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-bold text-ink-900 text-xl lg:text-2xl">Comment ça marche</h2>
            <Link to="/comment-ca-marche" className="text-primary text-sm font-semibold hidden sm:inline">En savoir plus</Link>
          </div>
          <div className="grid lg:grid-cols-3 gap-6">
            {STEPS.map((s, i) => (
              <div key={s.title} className="relative">
                <span className="w-12 h-12 rounded-full bg-primary-50 text-primary flex items-center justify-center mb-4">
                  <Icon name={s.icon} size={22} />
                </span>
                <p className="text-xs font-bold text-secondary mb-1">ÉTAPE {i + 1}</p>
                <h3 className="font-bold text-ink-900 mb-2">{s.title}</h3>
                <p className="text-sm text-ink-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center sm:hidden">
            <Link to="/comment-ca-marche" className="text-primary text-sm font-semibold">En savoir plus →</Link>
          </div>
        </div>
      </section>

      {/* Top prestataires */}
      <section className="px-4 lg:px-8 py-10 lg:py-14 bg-surface-50">
        <div className="max-w-content mx-auto w-full">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-ink-900 text-xl lg:text-2xl">Prestataires les mieux notés</h2>
            <Link to="/explorer" className="text-primary text-sm font-semibold">Tout voir</Link>
          </div>
          <div className="grid lg:grid-cols-4 gap-4">
            {topRated.map(a => (
              <button
                key={a.id}
                onClick={() => navigate(`/artisan/${a.id}`)}
                className="bg-white rounded-card shadow-card overflow-hidden text-left hover:shadow-card-hover transition-shadow"
              >
                <ImageBox src={a.cover} alt={a.metier} className="w-full h-28" rounded="rounded-none" />
                <div className="p-3.5 -mt-8 relative">
                  <Avatar src={a.avatar} alt={a.name} size={52} className="ring-4 ring-white mb-2" />
                  <p className="font-bold text-sm text-ink-900 truncate">{a.name}</p>
                  <p className="text-xs text-ink-400 mb-2">{a.metier} · {a.ville}</p>
                  <StarRating value={a.trust.total} size={13} count={a.reviewCount} />
                  <div className="mt-2">
                    {a.badges.includes('verifie') && <Badge type="verifie" />}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="px-4 lg:px-8 py-12 lg:py-16">
        <div className="max-w-content mx-auto w-full bg-neutral rounded-card p-8 lg:p-12 text-center">
          <h2 className="text-white font-extrabold text-2xl lg:text-3xl mb-3">Prêt à commencer ?</h2>
          <p className="text-white/70 text-sm lg:text-base mb-7 max-w-xl mx-auto">
            Rejoignez EasyJob gratuitement, que vous cherchiez un service ou que vous souhaitiez proposer vos compétences.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/inscription"
              className="bg-primary hover:bg-primary-dark text-white font-semibold rounded-control py-3.5 px-6 transition-colors"
            >
              Créer un compte gratuit
            </Link>
            <Link
              to="/explorer"
              className="bg-white/10 hover:bg-white/20 text-white font-semibold rounded-control py-3.5 px-6 transition-colors"
            >
              Explorer sans compte
            </Link>
          </div>
        </div>
      </section>

      {/* Footer minimal */}
      <footer className="px-4 lg:px-8 py-8 border-t border-surface-200">
        <div className="max-w-content mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <Icon name="wrench" size={14} className="text-white" />
            </span>
            <span className="font-bold text-ink-900">EasyJob</span>
          </div>
          <div className="flex items-center gap-5 text-sm text-ink-600">
            <Link to="/comment-ca-marche" className="hover:text-primary">Comment ça marche</Link>
            <Link to="/explorer" className="hover:text-primary">Explorer</Link>
            <Link to="/connexion" className="hover:text-primary">Connexion</Link>
          </div>
          <p className="text-xs text-ink-400">© 2026 EasyJob — Cameroun</p>
        </div>
      </footer>
    </div>
  )
}
