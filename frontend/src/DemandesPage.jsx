import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageLayout } from './Layout.jsx'
import { Icon } from './Icon.jsx'
import { StatusBadge, UrgenceTag, PrimaryButton } from './UI.jsx'
import { useApp } from './AppContext.jsx'
import { statusToUi, urgenceToUi, formatFcfa } from './utils.js'

const FILTERS = [
  { id: 'all', label: 'Toutes' },
  { id: 'active', label: 'Actives' },
  { id: 'completed', label: 'Complétées' },
  { id: 'cancelled', label: 'Annulées' }
]

export default function DemandesPage() {
  const navigate = useNavigate()
  const { demandes } = useApp()
  const [filter, setFilter] = useState('all')

  const filtered = demandes.filter(d => {
    if (filter === 'active') return ['PENDING', 'ACCEPTED', 'IN_PROGRESS'].includes(d.status)
    if (filter === 'completed') return d.status === 'COMPLETED'
    if (filter === 'cancelled') return d.status === 'CANCELLED'
    return true
  })

  return (
    <PageLayout>
      <div className="px-4 lg:px-8 pt-6 lg:pt-10 pb-4">
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-xl lg:text-2xl font-extrabold text-ink-900">Mes demandes</h1>
          <button onClick={() => navigate('/nouvelle-demande')} className="flex items-center gap-1.5 text-primary text-sm font-semibold">
            <Icon name="plus" size={16} /> Nouvelle
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-5">
          {FILTERS.map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-pill text-xs font-semibold border ${filter === f.id ? 'bg-primary text-white border-primary' : 'bg-white text-ink-600 border-surface-200'}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <Icon name="list" size={32} className="text-ink-400 mx-auto mb-3" />
            <p className="text-sm text-ink-600 font-medium mb-1">Aucune demande pour l'instant</p>
            <p className="text-xs text-ink-400 mb-5">Créez votre première demande d'intervention</p>
            <PrimaryButton onClick={() => navigate('/nouvelle-demande')}>Créer une demande</PrimaryButton>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-3">
            {filtered.map(d => (
              <button
                key={d.id}
                onClick={() => navigate(`/demande/${d.id}`)}
                className="w-full bg-white rounded-card shadow-card p-4 text-left hover:shadow-card-hover transition-shadow"
              >
                <div className="flex items-start justify-between mb-2 gap-2">
                  <p className="font-semibold text-sm text-ink-900 flex-1">{d.titre}</p>
                  <StatusBadge status={statusToUi(d.status)} />
                </div>
                <p className="text-xs text-ink-400 mb-2 line-clamp-2">{d.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-ink-400">{d.town} · {d.profession}</span>
                  <UrgenceTag urgence={urgenceToUi(d.urgence)} />
                </div>
                {d.artisanFirstname && (
                  <p className="text-xs text-success font-medium mt-2">
                    Accepté par {d.artisanFirstname} {d.artisanLastname}
                  </p>
                )}
                {!d.budgetOuvert && (
                  <p className="text-xs text-ink-400 mt-1">{formatFcfa(d.budgetMin)} – {formatFcfa(d.budgetMax)}</p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  )
}
