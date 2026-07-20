import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SubPageHeader } from './Layout.jsx'
import { Icon } from './Icon.jsx'
import { useApp } from './AppContext.jsx'

const LANGUES = [
  { code: 'fr', label: 'Français' },
  { code: 'en', label: 'English' }
]

// §1.13 / §2.11 — Paramètres : infos perso, notifications, langue, déconnexion.
// La traduction complète de l'UI reste une évolution future ; la préférence
// de langue est enregistrée localement et respectée par les futurs textes.
export default function SettingsPage() {
  const navigate = useNavigate()
  const { user, pushToast, logout } = useApp()
  const [langue, setLangue] = useState(localStorage.getItem('easyjob_langue') || 'fr')
  const [notifPush, setNotifPush] = useState(localStorage.getItem('easyjob_notif_push') !== 'false')
  const [notifEmail, setNotifEmail] = useState(localStorage.getItem('easyjob_notif_email') === 'true')

  const changeLangue = (code) => {
    setLangue(code)
    localStorage.setItem('easyjob_langue', code)
    pushToast(code === 'fr' ? 'Langue mise à jour' : 'Language updated', 'success')
  }

  const toggleNotifPush = () => {
    const next = !notifPush
    setNotifPush(next)
    localStorage.setItem('easyjob_notif_push', String(next))
  }

  const toggleNotifEmail = () => {
    const next = !notifEmail
    setNotifEmail(next)
    localStorage.setItem('easyjob_notif_email', String(next))
  }

  const handleLogout = () => {
    logout()
    pushToast('Vous avez été déconnecté', 'info')
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-surface-50 w-full pb-10">
      <SubPageHeader title="Paramètres" />

      <div className="max-w-xl mx-auto w-full px-4 lg:px-8 pt-4 lg:pt-8 space-y-5">
        <section>
          <h2 className="text-xs font-semibold text-ink-400 uppercase tracking-wide mb-2">Informations personnelles</h2>
          <div className="bg-white rounded-card shadow-card p-4">
            <p className="text-sm font-semibold text-ink-900">{user?.firstname} {user?.lastname}</p>
            <p className="text-xs text-ink-400 mt-0.5">{user?.email} · {user?.phone}</p>
            <p className="text-xs text-ink-400 mt-2">Pour modifier vos informations, contactez le support — la modification en libre-service arrive bientôt.</p>
          </div>
        </section>

        <section>
          <h2 className="text-xs font-semibold text-ink-400 uppercase tracking-wide mb-2">Langue</h2>
          <div className="bg-white rounded-card shadow-card p-2 flex gap-2">
            {LANGUES.map(l => (
              <button
                key={l.code}
                onClick={() => changeLangue(l.code)}
                className={`flex-1 text-sm font-semibold rounded-control py-2.5 ${langue === l.code ? 'bg-primary text-white' : 'text-ink-600'}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xs font-semibold text-ink-400 uppercase tracking-wide mb-2">Notifications</h2>
          <div className="bg-white rounded-card shadow-card divide-y divide-surface-100">
            <label className="flex items-center justify-between px-4 py-3.5">
              <span className="text-sm font-medium text-ink-900">Notifications push</span>
              <input type="checkbox" checked={notifPush} onChange={toggleNotifPush} className="w-4 h-4 accent-primary" />
            </label>
            <label className="flex items-center justify-between px-4 py-3.5">
              <span className="text-sm font-medium text-ink-900">Résumés par email</span>
              <input type="checkbox" checked={notifEmail} onChange={toggleNotifEmail} className="w-4 h-4 accent-primary" />
            </label>
          </div>
        </section>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 text-danger text-sm font-semibold py-3"
        >
          <Icon name="logout" size={17} /> Se déconnecter
        </button>
      </div>
    </div>
  )
}
