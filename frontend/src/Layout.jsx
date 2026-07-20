import { NavLink, useNavigate } from 'react-router-dom'
import { Icon } from './Icon.jsx'
import { useApp } from './AppContext.jsx'

const NAV_LINKS_CLIENT = [
  { to: '/accueil', label: 'Accueil' },
  { to: '/explorer', label: 'Explorer' },
  { to: '/demandes', label: 'Mes demandes' },
  { to: '/contacts', label: 'Contacts' }
]

const NAV_LINKS_ARTISAN = [
  { to: '/dashboard-artisan', label: 'Tableau de bord' },
  { to: '/mon-profil', label: 'Mon profil' },
  { to: '/candidatures', label: 'Mes candidatures' },
  { to: '/contacts', label: 'Mes clients' }
]

const TABS_CLIENT = [
  { to: '/accueil', icon: 'home', label: 'Accueil' },
  { to: '/explorer', icon: 'compass', label: 'Explorer' },
  { to: '/demandes', icon: 'list', label: 'Demandes' },
  { to: '/contacts', icon: 'whatsapp', label: 'Contacts' },
  { to: '/compte', icon: 'user', label: 'Compte' }
]

const TABS_ARTISAN = [
  { to: '/dashboard-artisan', icon: 'home', label: 'Tableau de bord' },
  { to: '/mon-profil', icon: 'user', label: 'Profil' },
  { to: '/candidatures', icon: 'list', label: 'Candidatures' },
  { to: '/contacts', icon: 'whatsapp', label: 'Clients' },
  { to: '/notifications', icon: 'bell', label: 'Alertes' }
]

export function Header() {
  const navigate = useNavigate()
  const { role } = useApp()
  const isArtisan = role === 'artisan'
  const navLinks = isArtisan ? NAV_LINKS_ARTISAN : NAV_LINKS_CLIENT
  const homeRoute = isArtisan ? '/dashboard-artisan' : '/accueil'

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-surface-200">
      <div className="max-w-content mx-auto w-full h-16 flex items-center gap-4 px-4 lg:px-8">
        <button onClick={() => navigate(homeRoute)} className="flex items-center gap-2 flex-shrink-0" aria-label="EasyJob accueil">
          <span className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Icon name="wrench" size={16} className="text-white" />
          </span>
          <span className="font-extrabold text-lg text-ink-900 tracking-tight">EasyJob</span>
        </button>

        <nav className="hidden lg:flex items-center gap-1 flex-shrink-0">
          {navLinks.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-control text-sm font-semibold transition-colors ${
                  isActive ? 'text-primary bg-primary-50' : 'text-ink-600 hover:bg-surface-100'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {!isArtisan && (
          <button
            onClick={() => navigate('/explorer')}
            className="flex-1 flex items-center gap-2 bg-surface-100 rounded-pill px-4 py-2.5 text-ink-400 text-sm max-w-md"
            aria-label="Rechercher un service"
          >
            <Icon name="search" size={16} />
            <span className="truncate">Rechercher un service, un métier…</span>
          </button>
        )}
        {isArtisan && <div className="flex-1" />}

        <div className="flex items-center gap-3 flex-shrink-0">
          <button onClick={() => navigate('/notifications')} className="relative text-ink-600" aria-label="Notifications">
            <Icon name="bell" size={22} />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-secondary rounded-full" />
          </button>
          {!isArtisan && (
            <button
              onClick={() => navigate('/nouvelle-demande')}
              className="hidden lg:inline-flex bg-primary hover:bg-primary-dark text-white font-semibold text-sm rounded-control px-4 py-2.5 transition-colors"
            >
              Créer une demande
            </button>
          )}
          {isArtisan && (
            <button
              onClick={() => navigate('/dashboard-artisan')}
              className="hidden lg:inline-flex bg-primary hover:bg-primary-dark text-white font-semibold text-sm rounded-control px-4 py-2.5 transition-colors"
            >
              Mon tableau de bord
            </button>
          )}
          <button onClick={() => navigate('/compte')} className="hidden lg:flex text-ink-600" aria-label="Mon compte">
            <Icon name="user" size={22} />
          </button>
        </div>
      </div>
    </header>
  )
}

export function BottomTabBar() {
  const { role } = useApp()
  const tabs = role === 'artisan' ? TABS_ARTISAN : TABS_CLIENT

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-surface-200 h-16">
      <div className="grid h-full max-w-mobile mx-auto" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
        {tabs.map(tab => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                isActive ? 'text-primary' : 'text-ink-400'
              }`
            }
          >
            <Icon name={tab.icon} size={22} />
            {tab.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

export function PageLayout({ children, withHeader = true, withTabBar = true }) {
  return (
    <div className="min-h-screen bg-surface-50 flex flex-col w-full relative">
      {withHeader && <Header />}
      <main className={`flex-1 w-full max-w-content mx-auto ${withTabBar ? 'pb-24 lg:pb-10' : 'pb-6'}`}>
        {children}
      </main>
      {withTabBar && <BottomTabBar />}
    </div>
  )
}

export function SubPageHeader({ title, onBack, action }) {
  const navigate = useNavigate()

  // Si la page a été ouverte directement (lien de profil partagé, ex: WhatsApp),
  // il n'y a pas d'historique de navigation interne à l'app : on revient à la
  // landing plutôt que de faire sortir la personne du site avec navigate(-1).
  const handleBack = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1)
    } else {
      navigate('/')
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-surface-200">
      <div className="max-w-content mx-auto w-full h-16 flex items-center px-4 lg:px-8 gap-3">
        <button onClick={onBack || handleBack} aria-label="Retour" className="text-ink-600 flex-shrink-0">
          <Icon name="chevronLeft" size={24} />
        </button>
        <h1 className="font-bold text-lg text-ink-900 flex-1 truncate">{title}</h1>
        {action}
      </div>
    </header>
  )
}
