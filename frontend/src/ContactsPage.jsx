import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageLayout } from './Layout.jsx'
import { Icon } from './Icon.jsx'
import { WhatsAppButton } from './UI.jsx'
import { useApp } from './AppContext.jsx'
import { api } from './api.js'

// "Contacts" = mise en relation effective (demande avec artisan retenu) :
// l'échange se poursuit sur WhatsApp (pas de chat in-app dans EasyJob).
// Vue différente selon le rôle : le client voit ses prestataires retenus,
// l'artisan voit les clients qui l'ont choisi.
export default function ContactsPage() {
  const navigate = useNavigate()
  const { demandes, role, user } = useApp()
  const [phones, setPhones] = useState({})
  const [artisanContacts, setArtisanContacts] = useState([])
  const [loading, setLoading] = useState(role === 'artisan')

  const clientContacts = demandes.filter(d => d.artisanId)

  useEffect(() => {
    if (role !== 'artisan' || !user?.id) return
    api.getArtisanByUser(user.id)
      .then(artisan => api.getRequestsByArtisan(artisan.id, { size: 50 }))
      .then(page => setArtisanContacts((page?.content || []).filter(d => d.status !== 'PENDING' && d.status !== 'CANCELLED')))
      .catch(() => setArtisanContacts([]))
      .finally(() => setLoading(false))
  }, [role, user?.id])

  useEffect(() => {
    if (role !== 'client') return
    clientContacts.forEach(d => {
      if (phones[d.artisanId] !== undefined) return
      api.getArtisan(d.artisanId)
        .then(a => setPhones(p => ({ ...p, [d.artisanId]: a.whatsapp })))
        .catch(() => {})
    })
  }, [role, clientContacts])

  const isArtisan = role === 'artisan'
  const contacts = isArtisan ? artisanContacts : clientContacts

  return (
    <PageLayout>
      <div className="px-4 lg:px-8 pt-6 lg:pt-10 pb-4">
        <h1 className="text-xl lg:text-2xl font-extrabold text-ink-900 mb-5">{isArtisan ? 'Mes clients' : 'Mes contacts'}</h1>

        {loading ? (
          <div className="py-16 text-center text-sm text-ink-400">Chargement…</div>
        ) : contacts.length === 0 ? (
          <div className="text-center py-16">
            <Icon name="message" size={32} className="text-ink-400 mx-auto mb-3" />
            <p className="text-sm text-ink-600 font-medium mb-1">Aucun contact pour l'instant</p>
            <p className="text-xs text-ink-400">
              {isArtisan ? 'Dès qu\'un client retient l\'une de vos candidatures, il apparaît ici' : 'Dès qu\'un artisan est retenu sur une de vos demandes, il apparaît ici'}
            </p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-3">
            {isArtisan ? contacts.map(d => (
              <div key={d.id} className="bg-white rounded-card shadow-card p-4">
                <div className="mb-2">
                  <p className="font-semibold text-sm text-ink-900">{d.userFirstname} {d.userLastname}</p>
                  <p className="text-xs text-ink-400">{d.titre}</p>
                </div>
                <WhatsAppButton
                  phone={d.userPhone || ''}
                  message={`Bonjour, je vous contacte concernant "${d.titre}" sur EasyJob.`}
                  fullWidth
                  className="!py-2 !text-sm"
                >
                  Continuer sur WhatsApp
                </WhatsAppButton>
              </div>
            )) : contacts.map(d => (
              <div key={d.id} className="bg-white rounded-card shadow-card p-4">
                <button onClick={() => navigate(`/artisan/${d.artisanId}`)} className="flex items-center justify-between w-full mb-2">
                  <div className="text-left">
                    <p className="font-semibold text-sm text-ink-900">{d.artisanFirstname} {d.artisanLastname}</p>
                    <p className="text-xs text-ink-400">{d.titre}</p>
                  </div>
                  <Icon name="chevronRight" size={16} className="text-ink-400" />
                </button>
                <WhatsAppButton
                  phone={phones[d.artisanId] || ''}
                  message={`Bonjour, concernant la demande "${d.titre}" sur EasyJob…`}
                  fullWidth
                  className="!py-2 !text-sm"
                >
                  Continuer sur WhatsApp
                </WhatsAppButton>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  )
}
