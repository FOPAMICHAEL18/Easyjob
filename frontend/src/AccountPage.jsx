import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageLayout } from './Layout.jsx'
import { Icon } from './Icon.jsx'
import { Avatar } from './ImageBox.jsx'
import { useApp } from './AppContext.jsx'
import { api } from './api.js'

const SUPPORT_WHATSAPP = '699000000' // numéro support EasyJob (placeholder à remplacer en prod)

export default function AccountPage() {
  const navigate = useNavigate()
  const { user, demandes, favoris, pushToast, logout } = useApp()
  const [avisCount, setAvisCount] = useState(null)

  useEffect(() => {
    if (user?.role !== 'artisan' && user?.id) {
      api.getAvisByUser(user.id).then(list => setAvisCount(list.length)).catch(() => setAvisCount(null))
    }
  }, [user?.id, user?.role])

  const menuItemsClient = [
    { icon: 'list', label: 'Mes demandes', to: '/demandes' },
    { icon: 'heart', label: 'Artisans favoris', to: '/favoris', count: favoris.length },
    { icon: 'star', label: 'Mes avis', to: '/mes-avis' },
    { icon: 'message', label: 'Mes contacts', to: '/contacts' },
    { icon: 'shield', label: 'Comment ça marche', to: '/comment-ca-marche' }
  ]

  const menuItemsArtisan = [
    { icon: 'sliders', label: 'Tableau de bord', to: '/dashboard-artisan' },
    { icon: 'user', label: 'Mon profil', to: '/mon-profil' },
    { icon: 'list', label: 'Mes candidatures', to: '/candidatures' },
    { icon: 'whatsapp', label: 'Mes clients', to: '/contacts' },
    { icon: 'shield', label: 'Certification', action: () => pushToast('Vérification admin en cours (1-3 jours)', 'info') }
  ]

  const items = user?.role === 'artisan' ? menuItemsArtisan : menuItemsClient

  const handleLogout = () => {
    logout()
    pushToast('Vous avez été déconnecté', 'info')
    navigate('/')
  }

  return (
    <PageLayout>
      <div className="px-4 lg:px-8 pt-6 lg:pt-10 pb-2 lg:max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <Avatar src={user?.picture} alt={`${user?.firstname} ${user?.lastname}`} size={64} />
          <div>
            <p className="font-bold text-lg text-ink-900">{user?.firstname} {user?.lastname}</p>
            <p className="text-sm text-ink-400">{user?.email}</p>
            <p className="text-xs text-primary font-semibold capitalize mt-0.5">
              {user?.role === 'artisan' ? 'Compte Prestataire' : 'Compte Client'}
            </p>
          </div>
        </div>

        {user?.role !== 'artisan' && (
          <div className="grid grid-cols-3 gap-2 mb-6">
            <StatBox value={demandes.length} label="Demandes publiées" />
            <StatBox value={demandes.filter(d => d.artisanId).length} label="Prestataires contactés" />
            <StatBox value={avisCount ?? '—'} label="Avis laissés" />
          </div>
        )}

        <div className="bg-white rounded-card shadow-card divide-y divide-surface-100 mb-6">
          {items.map(item => (
            <button
              key={item.label}
              onClick={() => item.to ? navigate(item.to) : item.action?.()}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-left"
            >
              <Icon name={item.icon} size={19} className="text-ink-600 flex-shrink-0" />
              <span className="flex-1 text-sm font-medium text-ink-900">{item.label}</span>
              {item.count !== undefined && item.count > 0 && (
                <span className="text-xs font-semibold text-primary bg-primary-50 px-2 py-0.5 rounded-pill">{item.count}</span>
              )}
              <Icon name="chevronRight" size={16} className="text-ink-400 flex-shrink-0" />
            </button>
          ))}
        </div>

        <div className="bg-white rounded-card shadow-card divide-y divide-surface-100 mb-6">
          <button onClick={() => navigate('/parametres')} className="w-full flex items-center gap-3 px-4 py-3.5 text-left">
            <Icon name="sliders" size={19} className="text-ink-600" />
            <span className="flex-1 text-sm font-medium text-ink-900">Paramètres</span>
            <Icon name="chevronRight" size={16} className="text-ink-400" />
          </button>
          <a
            href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent('Bonjour EasyJob, j\'ai besoin d\'aide concernant : ')}`}
            target="_blank" rel="noreferrer"
            className="w-full flex items-center gap-3 px-4 py-3.5 text-left"
          >
            <Icon name="message" size={19} className="text-ink-600" />
            <span className="flex-1 text-sm font-medium text-ink-900">Aide & support</span>
            <Icon name="chevronRight" size={16} className="text-ink-400" />
          </a>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 text-danger text-sm font-semibold py-3"
        >
          <Icon name="logout" size={17} /> Se déconnecter
        </button>
      </div>
    </PageLayout>
  )
}

function StatBox({ value, label }) {
  return (
    <div className="bg-white rounded-card shadow-card p-3 text-center">
      <p className="font-bold text-lg text-ink-900">{value}</p>
      <p className="text-[11px] text-ink-400 leading-tight mt-0.5">{label}</p>
    </div>
  )
}
