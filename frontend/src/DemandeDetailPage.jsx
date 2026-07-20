import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { SubPageHeader } from './Layout.jsx'
import { Icon } from './Icon.jsx'
import { StatusBadge, UrgenceTag, PrimaryButton, SecondaryButton, DangerButton, WhatsAppButton, StarRating, Badge } from './UI.jsx'
import { Avatar } from './ImageBox.jsx'
import { LEVEL_INFO } from './data.js'
import { useApp } from './AppContext.jsx'
import { statusToUi, urgenceToUi, statusLabel, formatFcfa } from './utils.js'
import { api } from './api.js'

const CRITERIA = [
  { key: 'qualityNote', label: 'Qualité du travail' },
  { key: 'speedNote', label: 'Respect du délai' },
  { key: 'communicationNote', label: 'Communication' },
  { key: 'honestyNote', label: 'Honnêteté (prix conforme)' },
  { key: 'cleanlinessNote', label: 'Propreté' }
]

const SUPPORT_WHATSAPP = '699000000'

function isStale(createdAt) {
  if (!createdAt) return false
  const days = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24)
  return days > 7
}

export default function DemandeDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, pushToast, refreshDemandes } = useApp()

  const [demande, setDemande] = useState(null)
  const [artisanDetail, setArtisanDetail] = useState(null)
  const [candidatures, setCandidatures] = useState([])
  const [loading, setLoading] = useState(true)
  const [choosingId, setChoosingId] = useState(null)
  const [showRating, setShowRating] = useState(false)
  const [notes, setNotes] = useState({ qualityNote: 0, speedNote: 0, communicationNote: 0, honestyNote: 0, cleanlinessNote: 0 })
  const [comment, setComment] = useState('')
  const [avisPhotos, setAvisPhotos] = useState([])
  const [submittingAvis, setSubmittingAvis] = useState(false)
  const [refusingId, setRefusingId] = useState(null)

  const load = () => {
    setLoading(true)
    api.getRequest(id)
      .then(d => {
        setDemande(d)
        if (d.artisanId) {
          api.getArtisan(d.artisanId).then(setArtisanDetail).catch(() => {})
        }
        if (d.status === 'PENDING') {
          api.getCandidaturesByRequest(id).then(setCandidatures).catch(() => setCandidatures([]))
        }
      })
      .catch(() => setDemande(null))
      .finally(() => setLoading(false))
  }

  useEffect(load, [id])

  if (loading) return <div className="min-h-screen flex items-center justify-center text-sm text-ink-400">Chargement…</div>
  if (!demande) return <div className="min-h-screen flex items-center justify-center"><p className="text-ink-600">Demande introuvable.</p></div>

  const handleCancel = async () => {
    try {
      await api.cancelRequest(id)
      pushToast('Demande annulée', 'info')
      refreshDemandes()
      load()
    } catch (err) {
      pushToast(err.message || "Impossible d'annuler", 'warning')
    }
  }

  const handleChoisir = async (candidatureId) => {
    setChoosingId(candidatureId)
    try {
      await api.choisirCandidature(candidatureId)
      pushToast('Prestataire retenu — vous pouvez le contacter sur WhatsApp', 'success')
      refreshDemandes()
      load()
    } catch (err) {
      pushToast(err.message || 'Impossible de retenir cette candidature', 'warning')
    } finally {
      setChoosingId(null)
    }
  }

  const handleRefuser = async (candidatureId) => {
    setRefusingId(candidatureId)
    try {
      await api.refuserCandidature(candidatureId)
      pushToast('Devis refusé', 'info')
      load()
    } catch (err) {
      pushToast(err.message || 'Impossible de refuser ce devis', 'warning')
    } finally {
      setRefusingId(null)
    }
  }

  const submitAvis = async () => {
    if (Object.values(notes).some(n => n === 0)) {
      pushToast('Merci de noter tous les critères', 'warning')
      return
    }
    if (!comment.trim()) {
      pushToast('Merci de laisser un commentaire', 'warning')
      return
    }
    setSubmittingAvis(true)
    try {
      await api.createAvis({
        requestId: Number(id),
        artisanId: demande.artisanId,
        userId: user.id,
        message: comment,
        photos: avisPhotos,
        ...notes
      })
      pushToast('Merci pour votre évaluation !', 'success')
      setShowRating(false)
      setAvisPhotos([])
    } catch (err) {
      pushToast(err.message || "Impossible d'envoyer l'évaluation", 'warning')
    } finally {
      setSubmittingAvis(false)
    }
  }

  const waMessage = `Bonjour, je vous contacte concernant la demande "${demande.titre}" sur EasyJob.`

  return (
    <div className="min-h-screen bg-surface-50 w-full pb-10">
      <SubPageHeader title="Détail de la demande" />

      <div className="max-w-2xl mx-auto w-full px-4 lg:px-8 pt-4 lg:pt-8">
        <div className="bg-white rounded-card shadow-card p-5 mb-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h1 className="font-bold text-lg text-ink-900">{demande.titre}</h1>
            <StatusBadge status={statusToUi(demande.status)} />
          </div>
          <p className="text-sm text-ink-600 leading-relaxed mb-3">{demande.description}</p>
          <div className="flex items-center gap-2 flex-wrap mb-3">
            <UrgenceTag urgence={urgenceToUi(demande.urgence)} />
            <span className="text-xs text-ink-400">{demande.profession} · {demande.town}</span>
          </div>
          <p className="text-xs text-ink-400">{demande.district}{demande.exactAddress ? `, ${demande.exactAddress}` : ''}</p>
          <p className="text-sm font-semibold text-ink-900 mt-2">
            {demande.budgetOuvert
              ? 'Ouvert à devis'
              : `${formatFcfa(demande.budgetMin)} – ${formatFcfa(demande.budgetMax)}`}
            {demande.urgenceFrais > 0 && <span className="text-xs text-secondary font-normal"> (+{formatFcfa(demande.urgenceFrais)} urgence)</span>}
          </p>
          <p className="text-xs text-ink-400 mt-3 pt-3 border-t border-surface-100">{statusLabel(demande.status)}</p>
        </div>

        {demande.artisanId && (
          <div className="bg-white rounded-card shadow-card p-5 mb-4">
            <h2 className="font-bold text-sm text-ink-900 mb-3">Prestataire retenu</h2>
            <button
              onClick={() => navigate(`/artisan/${demande.artisanId}`)}
              className="flex items-center justify-between w-full mb-3"
            >
              <span className="text-sm font-medium text-ink-900">{demande.artisanFirstname} {demande.artisanLastname}</span>
              <Icon name="chevronRight" size={16} className="text-ink-400" />
            </button>
            <div className="flex gap-2">
              <WhatsAppButton phone={artisanDetail?.whatsapp || ''} message={waMessage} className="flex-1" />
            </div>
          </div>
        )}

        {/* Candidatures reçues — le client choisit, jamais d'assignation automatique */}
        {demande.status === 'PENDING' && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-base text-ink-900">Candidatures reçues ({candidatures.filter(c => c.status !== 'REJECTED').length})</h2>
            </div>

            {candidatures.filter(c => c.status !== 'REJECTED').length === 0 ? (
              <div className="bg-white rounded-card shadow-card p-5 text-center">
                <Icon name="list" size={26} className="text-ink-400 mx-auto mb-2" />
                <p className="text-sm text-ink-600 font-medium">Aucune candidature pour l'instant</p>
                <p className="text-xs text-ink-400 mt-1">Les artisans de la catégorie concernée seront notifiés</p>
              </div>
            ) : (
              <div className="space-y-3">
                {candidatures.filter(c => c.status !== 'REJECTED').map(c => {
                  const level = LEVEL_INFO[c.artisanLevel] || {}
                  return (
                    <div key={c.id} className="bg-white rounded-card shadow-card p-4">
                      <button onClick={() => navigate(`/artisan/${c.artisanId}`)} className="flex items-center gap-3 w-full mb-3">
                        <Avatar src={c.artisanPicture} alt={`${c.artisanFirstname} ${c.artisanLastname}`} size={48} />
                        <div className="flex-1 min-w-0 text-left">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="font-semibold text-sm text-ink-900">{c.artisanFirstname} {c.artisanLastname}</p>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-pill ${level.text} ${level.bg}`}>{c.artisanLevel}</span>
                          </div>
                          <StarRating value={c.artisanTrust?.total || 0} size={12} count={c.artisanTrust?.reviewCount || 0} />
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 flex-wrap mb-2">
                        {c.artisanBadges?.map(b => <Badge key={b} type={b} />)}
                      </div>

                      <p className="text-sm text-ink-600 leading-relaxed mb-2">{c.message}</p>

                      {isStale(c.createdAt) && (
                        <p className="text-xs text-secondary font-medium mb-2 flex items-center gap-1">
                          <Icon name="alert" size={12} /> En attente depuis plus de 7 jours
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-surface-100 mb-2">
                        {c.proposedPrice != null ? (
                          <p className="text-sm font-bold text-primary">{formatFcfa(c.proposedPrice)}</p>
                        ) : <span />}
                      </div>

                      <div className="flex gap-2">
                        <SecondaryButton
                          className="!px-3 !py-2 text-sm flex-1"
                          onClick={() => handleRefuser(c.id)}
                          disabled={refusingId === c.id}
                        >
                          {refusingId === c.id ? '…' : 'Refuser'}
                        </SecondaryButton>
                        <PrimaryButton
                          className="!px-4 !py-2 text-sm flex-1"
                          onClick={() => handleChoisir(c.id)}
                          disabled={choosingId === c.id}
                        >
                          {choosingId === c.id ? 'Sélection…' : 'Choisir'}
                        </PrimaryButton>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3">
          {demande.status === 'PENDING' && (
            <DangerButton className="flex-1" onClick={handleCancel}>Annuler la demande</DangerButton>
          )}
          {demande.status === 'COMPLETED' && (
            <PrimaryButton className="flex-1" onClick={() => setShowRating(true)}>Laisser une évaluation</PrimaryButton>
          )}
          {demande.status !== 'PENDING' && demande.status !== 'COMPLETED' && (
            <SecondaryButton className="flex-1" onClick={() => navigate('/demandes')}>Retour aux demandes</SecondaryButton>
          )}
        </div>

        <a
          href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(`Bonjour EasyJob, j'ai besoin d'aide concernant ma demande "${demande.titre}" (#${demande.id}).`)}`}
          target="_blank" rel="noreferrer"
          className="flex items-center justify-center gap-1.5 text-xs text-ink-400 font-medium mt-4"
        >
          <Icon name="message" size={13} /> Contacter le support
        </a>
      </div>

      {showRating && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end lg:items-center justify-center p-0 lg:p-4">
          <div className="bg-white rounded-t-card lg:rounded-card w-full lg:max-w-md max-h-[90vh] overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-ink-900">Évaluer le prestataire</h2>
              <button onClick={() => setShowRating(false)}><Icon name="x" size={20} className="text-ink-400" /></button>
            </div>
            <p className="text-xs text-ink-400 mb-4">Trust Score transparent : notez chaque critère séparément.</p>

            <div className="space-y-4 mb-4">
              {CRITERIA.map(c => (
                <div key={c.key}>
                  <p className="text-sm font-medium text-ink-900 mb-1.5">{c.label}</p>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button
                        key={n}
                        onClick={() => setNotes(v => ({ ...v, [c.key]: n }))}
                        className="p-0.5"
                      >
                        <Icon name={n <= notes[c.key] ? 'star' : 'starOutline'} size={22} className={n <= notes[c.key] ? 'text-gold' : 'text-surface-200'} />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Décrivez votre expérience (max 300 caractères)…"
              maxLength={300}
              rows={4}
              className="w-full border border-surface-200 rounded-control px-3.5 py-3 text-sm outline-none focus:border-primary resize-none mb-3"
            />

            <p className="text-sm font-medium text-ink-900 mb-1.5">Photos du résultat <span className="text-ink-400 font-normal">(optionnel, max 3)</span></p>
            <div className="flex gap-2 mb-4">
              {avisPhotos.map((p, i) => (
                <div key={i} className="relative w-14 h-14 bg-primary-50 rounded-control flex items-center justify-center">
                  <Icon name="image" size={16} className="text-primary/50" />
                  <button
                    onClick={() => setAvisPhotos(ph => ph.filter((_, idx) => idx !== i))}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-danger rounded-full flex items-center justify-center"
                  >
                    <Icon name="x" size={12} className="text-white" />
                  </button>
                </div>
              ))}
              {avisPhotos.length < 3 && (
                <button
                  onClick={() => setAvisPhotos(ph => [...ph, `avis-photo-${Date.now()}`])}
                  className="w-14 h-14 border-2 border-dashed border-surface-200 rounded-control flex items-center justify-center text-ink-400"
                >
                  <Icon name="camera" size={18} />
                </button>
              )}
            </div>

            <PrimaryButton className="w-full" onClick={submitAvis} disabled={submittingAvis}>
              {submittingAvis ? 'Envoi…' : 'Envoyer mon évaluation'}
            </PrimaryButton>
          </div>
        </div>
      )}
    </div>
  )
}
