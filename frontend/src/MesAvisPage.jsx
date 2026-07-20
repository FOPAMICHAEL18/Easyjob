import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageLayout } from './Layout.jsx'
import { Icon } from './Icon.jsx'
import { StarRating, SecondaryButton, DangerButton } from './UI.jsx'
import { useApp } from './AppContext.jsx'
import { api } from './api.js'

// §1.12 — Historique des avis donnés par le client, modifiable/supprimable.
export default function MesAvisPage() {
  const navigate = useNavigate()
  const { user, pushToast } = useApp()
  const [avisList, setAvisList] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [editComment, setEditComment] = useState('')

  const load = () => {
    if (!user?.id) return
    setLoading(true)
    api.getAvisByUser(user.id)
      .then(setAvisList)
      .catch(() => setAvisList([]))
      .finally(() => setLoading(false))
  }

  useEffect(load, [user?.id])

  const startEdit = (a) => {
    setEditingId(a.id)
    setEditComment(a.message || '')
  }

  const saveEdit = async (id) => {
    try {
      await api.updateAvis(id, { message: editComment })
      pushToast('Avis modifié', 'success')
      setEditingId(null)
      load()
    } catch (err) {
      pushToast(err.message || 'Impossible de modifier cet avis', 'warning')
    }
  }

  const remove = async (id) => {
    try {
      await api.deleteAvis(id)
      pushToast('Avis supprimé', 'info')
      load()
    } catch (err) {
      pushToast(err.message || 'Impossible de supprimer cet avis', 'warning')
    }
  }

  return (
    <PageLayout>
      <div className="px-4 lg:px-8 pt-6 lg:pt-10 pb-4">
        <h1 className="text-xl lg:text-2xl font-extrabold text-ink-900 mb-5">Mes avis</h1>

        {loading ? (
          <div className="py-16 text-center text-sm text-ink-400">Chargement…</div>
        ) : avisList.length === 0 ? (
          <div className="text-center py-16">
            <Icon name="star" size={32} className="text-ink-400 mx-auto mb-3" />
            <p className="text-sm text-ink-600 font-medium mb-1">Aucun avis laissé pour l'instant</p>
            <p className="text-xs text-ink-400">Vos évaluations après une intervention complétée apparaîtront ici</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-3">
            {avisList.map(a => (
              <div key={a.id} className="bg-white rounded-card shadow-card p-4">
                <div className="flex items-center justify-between mb-1.5">
                  <button onClick={() => navigate(`/artisan/${a.artisanId}`)} className="text-sm font-semibold text-ink-900">
                    {a.artisanFirstname} {a.artisanLastname}
                  </button>
                  <StarRating value={a.averageNote} size={13} showValue={false} />
                </div>
                <p className="text-xs text-ink-400 mb-2">{a.createdAt ? new Date(a.createdAt).toLocaleDateString('fr-FR') : ''}</p>

                {editingId === a.id ? (
                  <div className="space-y-2">
                    <textarea
                      value={editComment}
                      onChange={e => setEditComment(e.target.value)}
                      maxLength={300}
                      rows={3}
                      className="w-full border border-surface-200 rounded-control px-3 py-2 text-sm outline-none focus:border-primary resize-none"
                    />
                    <div className="flex gap-2">
                      <SecondaryButton className="!py-1.5 !px-3 text-xs flex-1" onClick={() => setEditingId(null)}>Annuler</SecondaryButton>
                      <button onClick={() => saveEdit(a.id)} className="flex-1 bg-primary text-white text-xs font-semibold rounded-control py-1.5">Enregistrer</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-ink-600 leading-relaxed mb-3">{a.message}</p>
                    {a.reponseArtisan && a.reponseValidee && (
                      <div className="bg-surface-50 rounded-control p-2.5 mb-3">
                        <p className="text-xs font-semibold text-ink-900 mb-0.5">Réponse de l'artisan</p>
                        <p className="text-xs text-ink-600">{a.reponseArtisan}</p>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <SecondaryButton className="!py-1.5 !px-3 text-xs flex-1" onClick={() => startEdit(a)}>Modifier</SecondaryButton>
                      <DangerButton className="!py-1.5 !px-3 text-xs flex-1" onClick={() => remove(a.id)}>Supprimer</DangerButton>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  )
}
