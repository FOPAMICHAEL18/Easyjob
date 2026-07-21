import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import { OSM_TILE_URL, OSM_ATTRIBUTION } from './leafletSetup.js'
import { SubPageHeader } from './Layout.jsx'
import { Icon } from './Icon.jsx'
import { Badge, StarRating, WhatsAppButton, GhostButton, VerificationBadge } from './UI.jsx'
import { Avatar, ImageBox } from './ImageBox.jsx'
import { TrustScore } from './TrustScore.jsx'
import { LEVEL_INFO, VERIFICATION_LEVELS } from './data.js'
import { useApp } from './AppContext.jsx'
import { api } from './api.js'
import { artisanAvatar, artisanCover } from './artisanImages.js'

export default function ArtisanProfilePage() {
  const { id } = useParams()
  const { favoris, toggleFavori, pushToast, user } = useApp()
  const [reviewFilter, setReviewFilter] = useState(0)
  const [artisan, setArtisan] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [showReport, setShowReport] = useState(false)
  const [reportMotif, setReportMotif] = useState('')
  const [reportDescription, setReportDescription] = useState('')
  const [submittingReport, setSubmittingReport] = useState(false)

  useEffect(() => {
    setLoading(true)
    Promise.all([api.getArtisan(id), api.getAvisByArtisan(id)])
      .then(([a, avis]) => { setArtisan(a); setReviews(avis || []) })
      .catch(() => setArtisan(null))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-ink-400">Chargement…</div>
  }

  if (!artisan) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-ink-600">Prestataire introuvable.</p>
      </div>
    )
  }

  const filteredReviews = reviews.filter(r => reviewFilter === 0 || Math.round(r.averageNote) === reviewFilter)
  const isFav = favoris.includes(artisan.id)
  const fullName = `${artisan.firstname} ${artisan.lastname}`
  const waMessage = `Bonjour ${artisan.firstname}, je vous ai trouvé sur EasyJob pour un service de ${(artisan.profession || '').toLowerCase()}. Êtes-vous disponible ?`
  const verification = VERIFICATION_LEVELS[artisan.verificationLevel] || VERIFICATION_LEVELS.NON_VERIFIE

  const handleShare = async () => {
    const url = `${window.location.origin}/artisan/${artisan.id}`
    try {
      if (navigator.share) {
        await navigator.share({ title: `${fullName} — EasyJob`, url })
      } else {
        await navigator.clipboard.writeText(url)
        pushToast('Lien du profil copié !', 'success')
      }
    } catch {
      // partage annulé
    }
  }

  return (
    <div className="min-h-screen bg-surface-50 w-full pb-28 lg:pb-12">
      <SubPageHeader
        title=""
        action={
          <div className="flex items-center gap-1">
            <button onClick={handleShare} aria-label="Partager ce profil" className="text-ink-400 hover:text-ink-600 p-1.5">
              <Icon name="send" size={20} />
            </button>
            <button
              onClick={async () => {
                const active = await toggleFavori(artisan.id)
                if (active !== undefined) pushToast(active ? 'Ajouté aux favoris' : 'Retiré des favoris', 'success')
              }}
              aria-label="Favoris"
              className={`p-1.5 ${isFav ? 'text-secondary' : 'text-ink-400'}`}
            >
              <Icon name="heart" size={22} className={isFav ? 'fill-current' : ''} />
            </button>
          </div>
        }
      />

      <ImageBox src={artisanCover(artisan.coverPhoto, artisan.profession)} alt={artisan.profession} className="w-full h-40 lg:h-64" rounded="rounded-none" icon="image" />

      <div className="max-w-content mx-auto w-full px-4 lg:px-8">
        <div className="lg:grid lg:grid-cols-[1fr_360px] lg:gap-8">
          <div>
            <div className="-mt-10 lg:-mt-14 relative mb-3">
              <Avatar src={artisanAvatar(artisan.picture, artisan.profession)} alt={fullName} size={96} className="ring-4 ring-white shadow-card" />
            </div>
            <h1 className="text-xl lg:text-3xl font-extrabold text-ink-900 mb-1">{fullName}</h1>
            <p className="text-sm lg:text-base text-ink-600 mb-2">{artisan.profession}{artisan.quartier ? ` · ${artisan.quartier}, ${artisan.town}` : ` · ${artisan.town}`}</p>

            <div className="flex items-center gap-2 flex-wrap mb-4">
              <VerificationBadge level={artisan.verificationLevel} />
              {artisan.badges?.map(b => <Badge key={b} type={b} />)}
              <span className={`text-xs font-bold px-2 py-1 rounded-pill ${LEVEL_INFO[artisan.level]?.text || ''} ${LEVEL_INFO[artisan.level]?.bg || ''}`}>{artisan.level}</span>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-6 lg:max-w-md">
              <Stat label="Missions" value={artisan.completedJobs} />
              <Stat label="Expérience" value={`${artisan.years} ans`} />
              <Stat label="Avis" value={artisan.trust.reviewCount} />
            </div>

            <div className="lg:hidden mb-6">
              <div className="flex gap-2 mb-2">
                <WhatsAppButton phone={artisan.whatsapp} message={waMessage} className="flex-1" />
                <GhostButton className="!px-4" onClick={() => pushToast(`Numéro : +${artisan.whatsapp}`, 'info')} aria-label="Voir le numéro">
                  <Icon name="phone" size={17} />
                </GhostButton>
              </div>
              <p className="text-xs text-ink-400 text-center">
                EasyJob met en relation — l'échange se poursuit directement sur WhatsApp.
              </p>
            </div>

            <Section title="À propos">
              <p className="text-sm lg:text-base text-ink-600 leading-relaxed">{artisan.bio}</p>
              <p className="text-xs text-ink-400 mt-2">{artisan.horaires}</p>
            </Section>

            <Section title="Confiance et sécurité">
              <div className="bg-white rounded-card shadow-card p-4">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <p className="font-bold text-ink-900">Niveau EasyJob</p>
                    <p className="text-sm text-ink-600 mt-1">{verification.desc}</p>
                  </div>
                  <VerificationBadge level={artisan.verificationLevel} />
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  <TrustItem label="Téléphone" done={artisan.phoneVerified} />
                  <TrustItem label="Identité" done={artisan.identityVerified} />
                  <TrustItem label="Selfie / présence réelle" done={artisan.selfieVerified} />
                  <TrustItem label="Adresse ou zone" done={artisan.addressVerified} />
                  <TrustItem label="Métier / qualification" done={artisan.qualificationVerified} />
                  <TrustItem label="Références" done={artisan.referencesVerified} />
                </div>
                <p className="text-xs text-ink-400 mt-4 pt-4 border-t border-surface-100">
                  Les documents d'identité restent privés. EasyJob affiche uniquement le résultat de la vérification.
                </p>
              </div>
            </Section>

            {(artisan.diplomas?.length > 0 || artisan.certifications?.length > 0) && (
              <Section title="Diplômes et certifications">
                <div className="grid sm:grid-cols-2 gap-3">
                  {artisan.diplomas?.length > 0 && (
                    <CredentialBlock title="Diplômes" items={artisan.diplomas} />
                  )}
                  {artisan.certifications?.length > 0 && (
                    <CredentialBlock title="Certifications" items={artisan.certifications} />
                  )}
                </div>
              </Section>
            )}

            {artisan.latitude != null && artisan.longitude != null && (
              <Section title="Localisation">
                <div className="rounded-card overflow-hidden border border-surface-200" style={{ height: 220 }}>
                  <MapContainer
                    center={[artisan.latitude, artisan.longitude]}
                    zoom={14}
                    style={{ height: '100%', width: '100%' }}
                    scrollWheelZoom={false}
                  >
                    <TileLayer
                      attribution={OSM_ATTRIBUTION}
                      url={OSM_TILE_URL}
                    />
                    <Marker position={[artisan.latitude, artisan.longitude]} />
                  </MapContainer>
                </div>
                <p className="text-xs text-ink-400 mt-2">
                  Position indicative — l'adresse exacte s'échange directement avec {artisan.firstname} au moment du rendez-vous.
                </p>
              </Section>
            )}

            <Section title="Trust Score">
              <div className="lg:max-w-lg">
                <TrustScore trust={artisan.trust} reviewCount={artisan.trust.reviewCount} />
              </div>
            </Section>

            {artisan.portfolio?.length > 0 && (
              <Section title={`Portfolio (${artisan.portfolio.length})`}>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 lg:gap-3">
                  {artisan.portfolio.map((p, i) => (
                    <div key={i}>
                      <ImageBox src={p.imageUrl} alt={p.caption} className="w-full aspect-square" icon="camera" />
                      <p className="text-xs text-ink-400 mt-1 leading-snug">{p.caption}</p>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {artisan.businessPhotos?.length > 0 && (
              <Section title="Structure physique">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 lg:gap-3">
                  {artisan.businessPhotos.map((src, i) => (
                    <ImageBox key={i} src={src} alt="Structure physique" className="w-full aspect-square" icon="image" />
                  ))}
                </div>
              </Section>
            )}

            <Section title="Avis clients">
              <div className="flex gap-1.5 mb-3 overflow-x-auto no-scrollbar">
                <button onClick={() => setReviewFilter(0)} className={`flex-shrink-0 px-3 py-1 rounded-pill text-xs font-semibold ${reviewFilter === 0 ? 'bg-primary text-white' : 'bg-surface-100 text-ink-600'}`}>Tous</button>
                {[5, 4, 3, 2, 1].map(r => (
                  <button key={r} onClick={() => setReviewFilter(r)} className={`flex-shrink-0 px-3 py-1 rounded-pill text-xs font-semibold ${reviewFilter === r ? 'bg-primary text-white' : 'bg-surface-100 text-ink-600'}`}>{r}★</button>
                ))}
              </div>
              <div className="grid lg:grid-cols-2 gap-3">
                {filteredReviews.map((r) => (
                  <div key={r.id} className="bg-white rounded-card shadow-card p-4">
                    <div className="flex items-center justify-between mb-1">
                      <StarRating value={r.averageNote} size={13} showValue={false} />
                      <span className="text-xs text-ink-400">{r.createdAt ? new Date(r.createdAt).toLocaleDateString('fr-FR') : ''}</span>
                    </div>
                    <p className="text-sm text-ink-600 leading-relaxed mb-1.5">{r.message}</p>
                    <p className="text-xs text-ink-400">— {r.userFirstname} {r.userLastname?.[0]}.</p>
                  </div>
                ))}
                {filteredReviews.length === 0 && <p className="text-sm text-ink-400 text-center py-4 lg:col-span-2">Aucun avis pour ce filtre.</p>}
              </div>
            </Section>

            <button
              onClick={() => setShowReport(true)}
              className="flex items-center gap-2 text-danger text-sm font-semibold mt-2 mb-4"
            >
              <Icon name="flag" size={16} /> Signaler ce prestataire
            </button>
          </div>

          <div className="hidden lg:block">
            <div className="sticky top-24 bg-white rounded-card shadow-card p-5 mt-2">
              <p className="text-xs font-semibold text-ink-400 uppercase tracking-wide mb-1">Tarif de base</p>
              <p className="text-2xl font-extrabold text-ink-900 mb-4">
                {artisan.calloutFee > 0 ? `${(artisan.calloutFee / 1000).toFixed(0)}K FCFA` : 'Devis gratuit'}
              </p>
              <WhatsAppButton phone={artisan.whatsapp} message={waMessage} fullWidth className="mb-2">
                Discuter sur WhatsApp
              </WhatsAppButton>
              <GhostButton className="w-full mb-2" onClick={() => pushToast(`Numéro : +${artisan.whatsapp}`, 'info')}>
                <Icon name="phone" size={16} className="mr-2" /> Voir le numéro
              </GhostButton>
              <button onClick={handleShare} className="w-full flex items-center justify-center gap-2 text-ink-600 text-sm font-semibold py-2.5 mb-3 hover:text-primary transition-colors">
                <Icon name="send" size={15} /> Copier le lien du profil
              </button>
              <p className="text-xs text-ink-400 leading-relaxed border-t border-surface-100 pt-3">
                EasyJob vérifie et met en relation. Prix, rendez-vous et paiement s'arrangent directement avec {artisan.firstname}, généralement sur WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-surface-200 p-4">
        <WhatsAppButton phone={artisan.whatsapp} message={waMessage} fullWidth>
          Discuter sur WhatsApp
        </WhatsAppButton>
      </div>

      {showReport && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end lg:items-center justify-center p-0 lg:p-4">
          <div className="bg-white rounded-t-card lg:rounded-card w-full lg:max-w-md max-h-[90vh] overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-ink-900">Signaler ce prestataire</h2>
              <button onClick={() => setShowReport(false)}><Icon name="x" size={20} className="text-ink-400" /></button>
            </div>

            <p className="text-sm font-medium text-ink-900 mb-1.5">Motif</p>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {REPORT_MOTIFS.map(m => (
                <button
                  key={m.value}
                  onClick={() => setReportMotif(m.value)}
                  className={`text-xs font-semibold px-3 py-2.5 rounded-control border text-left ${reportMotif === m.value ? 'bg-danger/10 border-danger text-danger' : 'bg-white border-surface-200 text-ink-600'}`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <textarea
              value={reportDescription}
              onChange={e => setReportDescription(e.target.value)}
              placeholder="Décrivez ce qui s'est passé (max 500 caractères)…"
              maxLength={500}
              rows={4}
              className="w-full border border-surface-200 rounded-control px-3.5 py-3 text-sm outline-none focus:border-danger resize-none mb-4"
            />

            <button
              onClick={async () => {
                if (!reportMotif || reportDescription.trim().length < 10) {
                  pushToast('Choisissez un motif et décrivez le problème', 'warning')
                  return
                }
                setSubmittingReport(true)
                try {
                  await api.createSignalement({
                    reporterId: user.id,
                    reportedArtisanId: artisan.id,
                    motif: reportMotif,
                    description: reportDescription
                  })
                  pushToast('Signalement envoyé — notre équipe répond sous 48h', 'success')
                  setShowReport(false)
                  setReportMotif('')
                  setReportDescription('')
                } catch (err) {
                  pushToast(err.message || "Impossible d'envoyer le signalement", 'warning')
                } finally {
                  setSubmittingReport(false)
                }
              }}
              disabled={submittingReport}
              className="w-full bg-danger text-white font-semibold text-sm rounded-control py-3"
            >
              {submittingReport ? 'Envoi…' : 'Envoyer le signalement'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const REPORT_MOTIFS = [
  { value: 'ARNAQUE', label: 'Arnaque' },
  { value: 'QUALITE_FAIBLE', label: 'Qualité faible' },
  { value: 'NON_PROFESSIONNEL', label: 'Non-professionnel' },
  { value: 'HARCELEMENT', label: 'Harcèlement' },
  { value: 'NON_PAIEMENT', label: 'Litige paiement' },
  { value: 'ABSENCE_RDV', label: 'Absent au rendez-vous' },
  { value: 'AUTRE', label: 'Autre' }
]

function Stat({ label, value }) {
  return (
    <div className="bg-white rounded-control p-2.5 text-center shadow-card">
      <p className="font-bold text-sm text-ink-900">{value}</p>
      <p className="text-xs text-ink-400">{label}</p>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div className="mb-6 lg:mb-8">
      <h2 className="font-bold text-ink-900 text-base lg:text-lg mb-3">{title}</h2>
      {children}
    </div>
  )
}

function CredentialBlock({ title, items }) {
  return (
    <div className="bg-white rounded-card shadow-card p-4">
      <p className="font-semibold text-sm text-ink-900 mb-2">{title}</p>
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={`${item}-${index}`} className="flex items-center gap-2 text-sm text-ink-600">
            <Icon name="shield" size={15} className="text-primary flex-shrink-0" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function TrustItem({ label, done }) {
  return (
    <div className="flex items-center gap-2 rounded-control border border-surface-100 px-3 py-2">
      <Icon name={done ? 'checkCircle' : 'circle'} size={16} className={done ? 'text-success' : 'text-surface-200'} />
      <span className={`text-sm ${done ? 'text-ink-900 font-semibold' : 'text-ink-400'}`}>{label}</span>
    </div>
  )
}
