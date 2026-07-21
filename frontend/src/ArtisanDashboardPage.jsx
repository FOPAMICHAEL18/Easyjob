import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageLayout } from './Layout.jsx'
import { Icon } from './Icon.jsx'
import { StarRating, PrimaryButton, VerificationBadge } from './UI.jsx'
import { Avatar } from './ImageBox.jsx'
import { LEVEL_INFO, VERIFICATION_LEVELS } from './data.js'
import { useApp } from './AppContext.jsx'
import { api } from './api.js'
import { artisanAvatar } from './artisanImages.js'

export default function ArtisanDashboardPage() {
  const navigate = useNavigate()
  const { user } = useApp()
  const [artisan, setArtisan] = useState(null)
  const [avisRecus, setAvisRecus] = useState([])
  const [candidatures, setCandidatures] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.id) return
    setLoading(true)
    api.getArtisanByUser(user.id)
      .then(async a => {
        setArtisan(a)
        const [avis, cands] = await Promise.all([
          api.getAvisByArtisan(a.id).catch(() => []),
          api.getCandidaturesByArtisan(a.id, { size: 20 }).catch(() => ({ content: [] }))
        ])
        setAvisRecus(avis || [])
        setCandidatures(cands?.content || [])
      })
      .catch(() => {
        setArtisan(null)
        setAvisRecus([])
        setCandidatures([])
      })
      .finally(() => setLoading(false))
  }, [user?.id])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-ink-400">Chargement...</div>
  }

  const completion = artisan?.completude || 0
  const trust = artisan?.trust?.total || 0
  const reviewCount = artisan?.trust?.reviewCount || 0
  const level = LEVEL_INFO[artisan?.level] || {}
  const pendingVerification = artisan && !artisan.certified && completion >= 90
  const missingProfile = !artisan
  const verification = VERIFICATION_LEVELS[artisan?.verificationLevel] || VERIFICATION_LEVELS.NON_VERIFIE

  return (
    <PageLayout>
      <div className="px-4 lg:px-8 pt-6 lg:pt-8 pb-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-7">
          <div className="flex items-center gap-3">
            <Avatar src={artisanAvatar(artisan?.picture || user?.picture, artisan?.profession)} alt={`${user?.firstname || ''} ${user?.lastname || ''}`} size={60} />
            <div>
              <h1 className="text-2xl font-extrabold text-ink-900">Tableau de bord</h1>
              <p className="text-sm text-ink-400">Bienvenue, voici un aperçu de votre activité sur EasyJob.</p>
            </div>
          </div>
          <PrimaryButton onClick={() => navigate('/mon-profil')} className="lg:w-auto">
            <Icon name="user" size={17} className="mr-2" /> Mon profil
          </PrimaryButton>
        </div>

        {missingProfile && (
          <div className="bg-primary-50 border border-primary/20 rounded-card p-4 mb-6">
            <p className="font-bold text-ink-900">Profil professionnel non complété</p>
            <p className="text-sm text-ink-600 mt-1">Complétez votre profil. Il ne sera visible par les clients qu'après 90% de complétude et vérification sous 48h.</p>
          </div>
        )}

        {pendingVerification && (
          <div className="bg-secondary/10 border border-secondary/20 rounded-card p-4 mb-6">
            <p className="font-bold text-secondary">Profil en attente de vérification</p>
            <p className="text-sm text-ink-600 mt-1">Notre équipe vérifie vos informations. Délai maximum : 48h.</p>
          </div>
        )}

        {artisan?.suspended && (
          <div className="bg-danger/10 border border-danger/20 rounded-card p-4 mb-6">
            <p className="font-bold text-danger">Profil suspendu</p>
            <p className="text-sm text-ink-600 mt-1">{artisan.suspensionReason || 'Votre profil est retiré le temps de la revue sécurité.'}</p>
          </div>
        )}

        <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-8">
          <Metric icon="eye" value={artisan ? '1284' : '0'} label="Vues du profil" />
          <Metric icon="message" value={candidatures.length} label="Contacts reçus" />
          <Metric icon="star" value={reviewCount} label="Avis reçus" />
          <Metric icon="trend" value={trust ? `${trust.toFixed(1)}/5` : '0/5'} label="Note moyenne" />
          <Metric icon="list" value={completion} suffix="%" label="Profil complété" />
        </div>

        <div className="grid xl:grid-cols-[1fr_360px] gap-6">
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-ink-900">Retours clients récents</h2>
              <button onClick={() => navigate('/candidatures')} className="text-sm font-semibold text-primary">Candidatures</button>
            </div>
            <div className="space-y-3">
              {avisRecus.slice(0, 5).map(avis => (
                <article key={avis.id} className="bg-white border border-surface-200 rounded-card p-4">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <p className="font-bold text-sm text-ink-900">{avis.userFirstname} {avis.userLastname?.[0]}.</p>
                      <StarRating value={avis.averageNote || 0} size={13} showValue />
                    </div>
                    <span className="text-xs text-ink-400">{avis.createdAt ? new Date(avis.createdAt).toLocaleDateString('fr-FR') : ''}</span>
                  </div>
                  <p className="text-sm text-ink-600 leading-relaxed">{avis.message}</p>
                  {avis.averageNote < 3 && (
                    <p className="mt-3 text-xs font-semibold text-danger">Avis à traiter avec attention</p>
                  )}
                </article>
              ))}
              {avisRecus.length === 0 && (
                <div className="bg-white border border-surface-200 rounded-card p-8 text-center">
                  <Icon name="starOutline" size={30} className="mx-auto text-ink-400 mb-3" />
                  <p className="font-semibold text-ink-900">Aucun avis pour le moment</p>
                  <p className="text-sm text-ink-400 mt-1">Vos appréciations clients apparaîtront ici après vos premières missions.</p>
                </div>
              )}
            </div>
          </section>

          <aside className="space-y-5">
            <div className="bg-white border border-surface-200 rounded-card p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="font-bold text-ink-900">Qualité du profil</p>
                <span className="text-sm font-extrabold text-primary">{completion}%</span>
              </div>
              <div className="h-2.5 bg-surface-100 rounded-full overflow-hidden mb-3">
                <div className={`h-full rounded-full ${completion >= 90 ? 'bg-success' : completion >= 50 ? 'bg-primary' : 'bg-danger'}`} style={{ width: `${completion}%` }} />
              </div>
              <p className="text-xs text-ink-400">Visible aux clients uniquement après 90% et vérification EasyJob.</p>
            </div>

            <div className="bg-white border border-surface-200 rounded-card p-5">
              <p className="font-bold text-ink-900 mb-3">Réputation</p>
              <div className="space-y-3 text-sm">
                <Row label="Niveau" value={artisan?.level || 'Nouveau'} />
                <Row label="Badge vérifié" value={artisan?.certified ? 'Actif' : 'Non actif'} />
                <Row label="Confiance" value={<VerificationBadge level={artisan?.verificationLevel} compact />} />
                <Row label="Éligible urgent" value={artisan?.certified && trust >= 4.5 ? 'Oui' : 'Non'} />
              </div>
              {artisan?.level && <p className="text-xs text-ink-400 mt-3">{level.desc}</p>}
              <p className="text-xs text-ink-400 mt-2">{verification.desc}</p>
              <div className="grid grid-cols-2 gap-2 mt-4">
                <Check label="Identité" done={artisan?.identityVerified} />
                <Check label="Métier" done={artisan?.qualificationVerified} />
                <Check label="Adresse" done={artisan?.addressVerified} />
                <Check label="Références" done={artisan?.referencesVerified} />
              </div>
            </div>

            <div className="bg-neutral rounded-card p-5 text-white">
              <p className="font-bold mb-2">Règle de visibilité</p>
              <p className="text-sm text-white/75 leading-relaxed">Les profils incomplets restent privés. À 90%, EasyJob vérifie les informations sous 48h avant d'afficher le badge vérifié.</p>
            </div>
          </aside>
        </div>
      </div>
    </PageLayout>
  )
}

function Metric({ icon, value, suffix = '', label }) {
  return (
    <div className="bg-white border border-surface-200 rounded-card p-5 flex items-center gap-4">
      <span className="w-11 h-11 rounded-control bg-primary-50 text-secondary flex items-center justify-center">
        <Icon name={icon} size={19} />
      </span>
      <span>
        <span className="block text-2xl font-extrabold text-ink-900">{value}{suffix}</span>
        <span className="text-sm text-ink-400">{label}</span>
      </span>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-400">{label}</span>
      <span className="font-bold text-ink-900">{value}</span>
    </div>
  )
}

function Check({ label, done }) {
  return (
    <div className="flex items-center gap-1.5 text-xs">
      <Icon name={done ? 'checkCircle' : 'circle'} size={14} className={done ? 'text-success' : 'text-surface-200'} />
      <span className={done ? 'text-ink-900 font-semibold' : 'text-ink-400'}>{label}</span>
    </div>
  )
}
