import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageLayout } from './Layout.jsx'
import { Icon } from './Icon.jsx'
import { formatFcfa } from './utils.js'
import { useApp } from './AppContext.jsx'
import { api } from './api.js'

const STATUS_INFO = {
  PENDING: { label: 'En attente de réponse du client', color: 'text-amber-600 bg-amber-50' },
  ACCEPTED: { label: 'Retenue — contactez le client', color: 'text-success bg-success/10' },
  REJECTED: { label: 'Non retenue', color: 'text-ink-400 bg-surface-100' }
}

// Vue artisan : liste de TOUTES les candidatures envoyées, avec leur statut.
// Équivalent de l'onglet "Proposals" côté freelance sur Upwork.
export default function CandidaturesPage() {
  const navigate = useNavigate()
  const { user } = useApp()
  const [candidatures, setCandidatures] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (!user?.id) return
    api.getArtisanByUser(user.id)
      .then(artisan => api.getCandidaturesByArtisan(artisan.id, { size: 50 }))
      .then(page => setCandidatures(page?.content || []))
      .catch(() => setCandidatures([]))
      .finally(() => setLoading(false))
  }, [user?.id])

  const filtered = candidatures.filter(c => filter === 'all' || c.status === filter)

  return (
    <PageLayout>
      <div className="px-4 lg:px-8 pt-6 lg:pt-10 pb-4">
        <h1 className="text-xl lg:text-2xl font-extrabold text-ink-900 mb-5">Mes candidatures</h1>

        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-5">
          {[
            { id: 'all', label: 'Toutes' },
            { id: 'PENDING', label: 'En attente' },
            { id: 'ACCEPTED', label: 'Retenues' },
            { id: 'REJECTED', label: 'Non retenues' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-pill text-xs font-semibold border ${filter === f.id ? 'bg-primary text-white border-primary' : 'bg-white text-ink-600 border-surface-200'}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-ink-400">Chargement…</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Icon name="list" size={32} className="text-ink-400 mx-auto mb-3" />
            <p className="text-sm text-ink-600 font-medium mb-1">Aucune candidature pour l'instant</p>
            <p className="text-xs text-ink-400">Postulez à une demande depuis votre tableau de bord</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-3">
            {filtered.map(c => (
              <button
                key={c.id}
                onClick={() => navigate(`/demande/${c.requestId}`)}
                className="w-full bg-white rounded-card shadow-card p-4 text-left"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-semibold text-sm text-ink-900 flex-1">{c.requestTitre}</p>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-pill flex-shrink-0 ${STATUS_INFO[c.status]?.color}`}>
                    {c.status === 'ACCEPTED' ? '✓ Retenue' : c.status === 'REJECTED' ? 'Non retenue' : 'En attente'}
                  </span>
                </div>
                <p className="text-xs text-ink-600 line-clamp-2 mb-2">{c.message}</p>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-ink-400">{STATUS_INFO[c.status]?.label}</p>
                  {c.proposedPrice != null && <p className="text-xs font-semibold text-primary">{formatFcfa(c.proposedPrice)}</p>}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  )
}
