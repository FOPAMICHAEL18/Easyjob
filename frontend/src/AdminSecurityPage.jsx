import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from './Icon.jsx'
import { api } from './api.js'
import { useApp } from './AppContext.jsx'
import { VerificationBadge, PrimaryButton, SecondaryButton, DangerButton } from './UI.jsx'
import BrandLogo from './BrandLogo.jsx'

const REVIEW_TEMPLATE = {
  phoneVerified: true,
  identityVerified: true,
  selfieVerified: true,
  addressVerified: true,
  qualificationVerified: true,
  referencesVerified: false,
  riskScore: 15,
  status: 'VERIFIE',
  adminReviewNote: ''
}

export default function AdminSecurityPage() {
  const navigate = useNavigate()
  const { logout, pushToast } = useApp()
  const [artisans, setArtisans] = useState([])
  const [signalements, setSignalements] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [review, setReview] = useState(REVIEW_TEMPLATE)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [artisanPage, reports] = await Promise.all([
        api.getAdminArtisans({ size: 100 }),
        api.getSignalements().catch(() => [])
      ])
      setArtisans(artisanPage?.content || [])
      setSignalements(reports || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const stats = useMemo(() => ({
    pending: artisans.filter(a => a.verificationStatus === 'EN_VERIFICATION_48H').length,
    verified: artisans.filter(a => a.certified).length,
    suspended: artisans.filter(a => a.suspended).length,
    reports: signalements.filter(s => s.status === 'PENDING').length
  }), [artisans, signalements])

  const openReview = (artisan) => {
    setSelected(artisan)
    setReview({
      phoneVerified: !!artisan.phoneVerified,
      identityVerified: !!artisan.identityVerified,
      selfieVerified: !!artisan.selfieVerified,
      addressVerified: !!artisan.addressVerified,
      qualificationVerified: !!artisan.qualificationVerified,
      referencesVerified: !!artisan.referencesVerified,
      riskScore: artisan.riskScore ?? 50,
      status: artisan.certified ? 'VERIFIE' : 'A_REVOIR',
      adminReviewNote: artisan.adminReviewNote || ''
    })
  }

  const saveReview = async () => {
    if (!selected) return
    setSaving(true)
    try {
      const updated = await api.reviewArtisan(selected.id, review)
      setArtisans(list => list.map(a => a.id === updated.id ? updated : a))
      setSelected(updated)
      pushToast('Dossier de vérification mis à jour', 'success')
    } catch (err) {
      pushToast(err.message || 'Impossible de mettre à jour le dossier', 'warning')
    } finally {
      setSaving(false)
    }
  }

  const suspend = async () => {
    if (!selected) return
    setSaving(true)
    try {
      const updated = await api.suspendArtisan(selected.id, {
        suspensionDays: 30,
        suspensionReason: review.adminReviewNote || 'Suspension sécurité EasyJob',
        adminReviewNote: review.adminReviewNote
      })
      setArtisans(list => list.map(a => a.id === updated.id ? updated : a))
      setSelected(updated)
      pushToast('Prestataire suspendu 30 jours', 'success')
    } catch (err) {
      pushToast(err.message || 'Suspension impossible', 'warning')
    } finally {
      setSaving(false)
    }
  }

  const reinstate = async () => {
    if (!selected) return
    setSaving(true)
    try {
      const updated = await api.reinstateArtisan(selected.id)
      setArtisans(list => list.map(a => a.id === updated.id ? updated : a))
      setSelected(updated)
      pushToast('Prestataire réactivé', 'success')
    } catch (err) {
      pushToast(err.message || 'Réactivation impossible', 'warning')
    } finally {
      setSaving(false)
    }
  }

  const closeReport = async (reportId, status) => {
    try {
      const updated = await api.updateSignalementStatus(reportId, status)
      setSignalements(list => list.map(s => s.id === updated.id ? updated : s))
      pushToast('Signalement mis à jour', 'success')
    } catch (err) {
      pushToast(err.message || 'Impossible de traiter le signalement', 'warning')
    }
  }

  return (
    <div className="min-h-screen bg-surface-50">
      <header className="sticky top-0 z-40 bg-white border-b border-surface-200">
        <div className="max-w-content mx-auto h-16 px-4 lg:px-8 flex items-center gap-4">
          <button onClick={() => navigate('/admin/securite')} className="flex items-center gap-2">
            <BrandLogo markSize={32} className="text-lg" />
          </button>
          <span className="hidden sm:inline-flex px-2.5 py-1 rounded-pill bg-neutral text-white text-xs font-bold">Admin sécurité</span>
          <button onClick={load} className="ml-auto text-sm font-semibold text-primary">Actualiser</button>
          <button onClick={() => { logout(); navigate('/') }} className="text-sm font-semibold text-danger">Déconnexion</button>
        </div>
      </header>

      <main className="max-w-content mx-auto px-4 lg:px-8 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-ink-900">Centre de confiance EasyJob</h1>
          <p className="text-sm text-ink-500 mt-1">Validation des prestataires, suivi des risques et traitement des signalements.</p>
        </div>

        <div className="grid sm:grid-cols-4 gap-3 mb-6">
          <Stat label="À vérifier" value={stats.pending} />
          <Stat label="Vérifiés" value={stats.verified} />
          <Stat label="Suspendus" value={stats.suspended} />
          <Stat label="Signalements ouverts" value={stats.reports} />
        </div>

        {loading ? (
          <div className="py-20 text-center text-sm text-ink-400">Chargement...</div>
        ) : (
          <div className="grid xl:grid-cols-[1fr_380px] gap-6 items-start">
            <section className="bg-white border border-surface-200 rounded-card overflow-hidden">
              <div className="px-4 py-3 border-b border-surface-100">
                <h2 className="font-bold text-ink-900">Prestataires</h2>
              </div>
              <div className="divide-y divide-surface-100">
                {artisans.map(a => (
                  <button key={a.id} onClick={() => openReview(a)} className="w-full text-left px-4 py-3 hover:bg-surface-50 flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-primary-50 text-primary flex items-center justify-center font-bold">{a.firstname?.[0]}{a.lastname?.[0]}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-sm text-ink-900 truncate">{a.firstname} {a.lastname}</span>
                      <span className="block text-xs text-ink-400 truncate">{a.profession} · {a.quartier || a.town || 'Zone non renseignée'}</span>
                    </span>
                    <VerificationBadge level={a.verificationLevel} compact />
                  </button>
                ))}
              </div>
            </section>

            <aside className="space-y-5">
              <section className="bg-white border border-surface-200 rounded-card p-5">
                <h2 className="font-bold text-ink-900 mb-4">Revue admin</h2>
                {!selected ? (
                  <p className="text-sm text-ink-400">Sélectionnez un prestataire à gauche.</p>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <p className="font-bold text-ink-900">{selected.firstname} {selected.lastname}</p>
                      <p className="text-sm text-ink-400">{selected.profession} · {selected.town}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        ['phoneVerified', 'Téléphone'],
                        ['identityVerified', 'Identité'],
                        ['selfieVerified', 'Selfie'],
                        ['addressVerified', 'Adresse'],
                        ['qualificationVerified', 'Métier'],
                        ['referencesVerified', 'Références']
                      ].map(([key, label]) => (
                        <label key={key} className="flex items-center gap-2 text-sm text-ink-900">
                          <input type="checkbox" checked={!!review[key]} onChange={e => setReview(r => ({ ...r, [key]: e.target.checked }))} className="w-4 h-4 accent-primary" />
                          {label}
                        </label>
                      ))}
                    </div>
                    <label className="block">
                      <span className="text-sm font-semibold text-ink-900 block mb-1">Score risque</span>
                      <input type="number" min="0" max="100" value={review.riskScore} onChange={e => setReview(r => ({ ...r, riskScore: Number(e.target.value) }))} className="w-full border border-surface-200 rounded-control px-3 py-2 text-sm" />
                    </label>
                    <label className="block">
                      <span className="text-sm font-semibold text-ink-900 block mb-1">Note admin</span>
                      <textarea value={review.adminReviewNote} onChange={e => setReview(r => ({ ...r, adminReviewNote: e.target.value }))} rows={3} className="w-full border border-surface-200 rounded-control px-3 py-2 text-sm resize-none" />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <PrimaryButton onClick={saveReview} disabled={saving} className="text-sm !px-3">Valider</PrimaryButton>
                      {selected.suspended ? (
                        <SecondaryButton onClick={reinstate} disabled={saving} className="text-sm !px-3">Réactiver</SecondaryButton>
                      ) : (
                        <DangerButton onClick={suspend} disabled={saving} className="text-sm !px-3">Suspendre</DangerButton>
                      )}
                    </div>
                  </div>
                )}
              </section>

              <section className="bg-white border border-surface-200 rounded-card p-5">
                <h2 className="font-bold text-ink-900 mb-4">Signalements récents</h2>
                <div className="space-y-3">
                  {signalements.slice(0, 8).map(s => (
                    <article key={s.id} className="border border-surface-100 rounded-control p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-sm text-ink-900">{s.motif}</p>
                          <p className="text-xs text-ink-400">Prestataire #{s.reportedArtisanId || '-'}</p>
                        </div>
                        <span className="text-[11px] font-bold text-ink-400">{s.status}</span>
                      </div>
                      <p className="text-sm text-ink-600 mt-2 line-clamp-3">{s.description}</p>
                      <div className="flex gap-2 mt-3">
                        <button onClick={() => closeReport(s.id, 'ACTION_TAKEN')} className="text-xs font-semibold text-success">Action prise</button>
                        <button onClick={() => closeReport(s.id, 'DISMISSED')} className="text-xs font-semibold text-ink-400">Rejeter</button>
                      </div>
                    </article>
                  ))}
                  {signalements.length === 0 && <p className="text-sm text-ink-400">Aucun signalement.</p>}
                </div>
              </section>
            </aside>
          </div>
        )}
      </main>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="bg-white border border-surface-200 rounded-card p-4">
      <p className="text-2xl font-extrabold text-ink-900">{value}</p>
      <p className="text-sm text-ink-400">{label}</p>
    </div>
  )
}
