import { useState, useEffect } from 'react'
import { SubPageHeader } from './Layout.jsx'
import { Icon } from './Icon.jsx'
import { useApp } from './AppContext.jsx'
import { api } from './api.js'

export default function NotificationsPage() {
  const { user } = useApp()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.id) return
    api.getNotifications(user.id).then(setItems).catch(() => setItems([])).finally(() => setLoading(false))
  }, [user?.id])

  const markRead = (id) => {
    api.markNotificationRead(id).catch(() => {})
    setItems(list => list.map(n => n.id === id ? { ...n, unread: false } : n))
  }

  return (
    <div className="min-h-screen bg-surface-50 w-full pb-10">
      <SubPageHeader title="Notifications" />
      <div className="max-w-2xl mx-auto w-full px-4 lg:px-8 pt-4 lg:pt-8">
        {loading ? (
          <div className="py-16 text-center text-sm text-ink-400">Chargement…</div>
        ) : items.length === 0 ? (
          <div className="text-center py-16">
            <Icon name="bell" size={32} className="text-ink-400 mx-auto mb-3" />
            <p className="text-sm text-ink-600 font-medium">Aucune notification</p>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map(n => (
              <button
                key={n.id}
                onClick={() => markRead(n.id)}
                className={`w-full text-left flex items-start gap-3 p-4 rounded-card shadow-card ${n.unread ? 'bg-primary-50' : 'bg-white'}`}
              >
                <span className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                  <Icon name={n.icon || 'bell'} size={16} />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-ink-900">{n.title}</p>
                  <p className="text-xs text-ink-600 mt-0.5">{n.description}</p>
                  <p className="text-xs text-ink-400 mt-1">{n.createdAt ? new Date(n.createdAt).toLocaleString('fr-FR') : ''}</p>
                </div>
                {n.unread && <span className="w-2 h-2 rounded-full bg-secondary flex-shrink-0 mt-1.5" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
