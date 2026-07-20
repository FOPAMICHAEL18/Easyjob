import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SubPageHeader } from './Layout.jsx'
import { Icon, CATEGORY_ICON_BG } from './Icon.jsx'
import { PrimaryButton, SecondaryButton, UrgenceTag } from './UI.jsx'
import { useApp } from './AppContext.jsx'
import { ImageBox } from './ImageBox.jsx'

const STEPS = ['Catégorie', 'Description', 'Photos', 'Localité', 'Urgence', 'Récap']

const URGENCE_TO_BACKEND = { standard: 'STANDARD', '24h': 'URGENT_24H', urgent: 'URGENT' }

export default function NewDemandePage() {
  const navigate = useNavigate()
  const { professions, towns, addDemande, pushToast } = useApp()
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({
    categorie: '',
    titre: '',
    description: '',
    photos: [],
    ville: '',
    quartier: '',
    exactAddress: '',
    urgence: 'standard',
    urgenceJustification: '',
    budgetMin: '',
    budgetMax: '',
    devisOuvert: true,
    certifieOnly: false
  })

  const update = (patch) => setForm(f => ({ ...f, ...patch }))

  const readPhotos = (files) => {
    const selected = Array.from(files || []).slice(0, 5 - form.photos.length)
    if (!selected.length) return
    selected.forEach(file => {
      if (!file.type.startsWith('image/')) {
        pushToast('Choisissez une image JPEG ou PNG', 'warning')
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        pushToast('Chaque photo doit faire moins de 5MB', 'warning')
        return
      }
      const reader = new FileReader()
      reader.onload = () => {
        setForm(prev => ({ ...prev, photos: [...prev.photos, reader.result].slice(0, 5) }))
      }
      reader.readAsDataURL(file)
    })
  }

  const canNext = () => {
    if (step === 0) return !!form.categorie
    if (step === 1) return form.description.trim().length >= 20 && (form.devisOuvert || (form.budgetMin && form.budgetMax))
    if (step === 2) return true
    if (step === 3) return !!form.ville
    if (step === 4) return form.urgence !== 'urgent' || form.urgenceJustification.trim().length >= 20
    return true
  }

  const handleSubmit = async () => {
    const prof = professions.find(c => c.slug === form.categorie)
    const town = towns.find(t => t.name === form.ville)
    if (!prof || !town) {
      pushToast('Catégorie ou ville invalide', 'warning')
      return
    }
    setSubmitting(true)
    try {
      await addDemande({
        titre: form.titre || `Besoin ${prof.name.toLowerCase()}`,
        professionId: prof.id,
        townId: town.id,
        description: form.description,
        district: form.quartier,
        exactAddress: form.exactAddress || form.quartier,
        budgetOuvert: form.devisOuvert,
        budgetMin: form.devisOuvert ? null : Number(form.budgetMin) || null,
        budgetMax: form.devisOuvert ? null : Number(form.budgetMax) || null,
        urgence: URGENCE_TO_BACKEND[form.urgence] || 'STANDARD',
        urgenceJustification: form.urgence === 'urgent' ? form.urgenceJustification : null,
        certifiedOnly: form.certifieOnly,
        photos: form.photos
      })
      pushToast('Demande publiée ! Les artisans vont être notifiés.', 'success')
      navigate('/demandes')
    } catch (err) {
      pushToast(err.message || 'Impossible de publier la demande', 'warning')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface-50 w-full pb-28">
      <SubPageHeader title="Nouvelle demande" />

      <div className="max-w-2xl mx-auto w-full px-4 lg:px-8 pt-4 lg:pt-8">
        <div className="flex items-center gap-1.5 mb-6">
          {STEPS.map((s, i) => (
            <div key={s} className={`flex-1 h-1.5 rounded-full ${i <= step ? 'bg-primary' : 'bg-surface-200'}`} />
          ))}
        </div>
        <p className="text-xs font-semibold text-ink-400 uppercase tracking-wide mb-1">Étape {step + 1}/{STEPS.length}</p>
        <h1 className="text-xl lg:text-2xl font-extrabold text-ink-900 mb-5">{STEPS[step]}</h1>

        {step === 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 animate-rise">
            {professions.map(cat => (
              <button
                key={cat.id}
                onClick={() => update({ categorie: cat.slug })}
                className={`flex flex-col items-center gap-2 p-4 rounded-card border-2 ${form.categorie === cat.slug ? 'border-primary bg-primary-50' : 'border-surface-200 bg-white'}`}
              >
                <span className={`w-11 h-11 rounded-full flex items-center justify-center ${CATEGORY_ICON_BG[cat.slug]}`}>
                  <Icon name={cat.icon} size={20} />
                </span>
                <span className="text-sm font-semibold text-ink-900">{cat.name}</span>
                <span className="text-xs text-ink-400">{cat.priceRange}</span>
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4 animate-rise">
            <div>
              <label className="text-sm font-semibold text-ink-900 mb-1.5 block">Titre (optionnel)</label>
              <input
                value={form.titre}
                onChange={e => update({ titre: e.target.value })}
                placeholder="Ex: Robinet cuisine qui fuit"
                className="w-full border border-surface-200 rounded-control px-3.5 py-3 text-sm focus:border-primary outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-ink-900 mb-1.5 block">Description <span className="text-ink-400">(min. 20 caractères)</span></label>
              <textarea
                value={form.description}
                onChange={e => update({ description: e.target.value })}
                placeholder="Décrivez le problème ou le travail souhaité…"
                rows={5}
                className="w-full border border-surface-200 rounded-control px-3.5 py-3 text-sm focus:border-primary outline-none resize-none"
              />
              <p className="text-xs text-ink-400 mt-1">{form.description.length}/500</p>
            </div>
            <div>
              <label className="text-sm font-semibold text-ink-900 mb-1.5 block">Budget</label>
              <label className="flex items-center gap-2 text-sm text-ink-600 mb-2">
                <input type="checkbox" checked={form.devisOuvert} onChange={e => update({ devisOuvert: e.target.checked })} className="w-4 h-4 accent-primary" />
                Ouvert à devis (recommandé)
              </label>
              {!form.devisOuvert && (
                <div className="flex gap-2">
                  <input value={form.budgetMin} onChange={e => update({ budgetMin: e.target.value })} placeholder="Min FCFA" type="number" className="flex-1 border border-surface-200 rounded-control px-3 py-2.5 text-sm outline-none focus:border-primary" />
                  <input value={form.budgetMax} onChange={e => update({ budgetMax: e.target.value })} placeholder="Max FCFA" type="number" className="flex-1 border border-surface-200 rounded-control px-3 py-2.5 text-sm outline-none focus:border-primary" />
                </div>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-rise">
            <label className="w-full border-2 border-dashed border-surface-200 rounded-card py-10 flex flex-col items-center gap-2 text-ink-400 mb-4 cursor-pointer hover:border-primary hover:bg-primary-50 transition-colors">
              <Icon name="camera" size={28} />
              <span className="text-sm font-medium">Ajouter une photo</span>
              <span className="text-xs">JPEG/PNG, max 5MB · jusqu'à 5 photos</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/*"
                multiple
                className="hidden"
                onChange={e => {
                  readPhotos(e.target.files)
                  e.target.value = ''
                }}
              />
            </label>
            {form.photos.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {form.photos.map((p, i) => (
                  <div key={i} className="relative aspect-square rounded-control overflow-hidden">
                    <ImageBox src={p} alt={`Photo ${i + 1}`} className="w-full h-full" rounded="rounded-control" />
                    <button
                      onClick={() => update({ photos: form.photos.filter((_, idx) => idx !== i) })}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-danger rounded-full flex items-center justify-center"
                    >
                      <Icon name="x" size={12} className="text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-ink-400 mt-3">
              {form.photos.length === 0
                ? 'Photo optionnelle : elle aide l\'artisan à comprendre le problème et à proposer un prix juste.'
                : `${form.photos.length} photo(s) ajoutée(s).`}
            </p>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 animate-rise">
            <div>
              <label className="text-sm font-semibold text-ink-900 mb-1.5 block">Ville</label>
              <select value={form.ville} onChange={e => update({ ville: e.target.value })} className="w-full border border-surface-200 rounded-control px-3.5 py-3 text-sm outline-none focus:border-primary">
                <option value="">Sélectionner une ville</option>
                {towns.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-ink-900 mb-1.5 block">Quartier / adresse</label>
              <div className="flex items-center gap-2 border border-surface-200 rounded-control px-3.5 py-3">
                <Icon name="mapPin" size={16} className="text-ink-400" />
                <input
                  value={form.quartier}
                  onChange={e => update({ quartier: e.target.value, exactAddress: e.target.value })}
                  placeholder="Ex: Akwa, rue des Manguiers"
                  className="flex-1 outline-none text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3 animate-rise">
            {[
              { id: 'standard', label: 'Standard', desc: 'Délai habituel 3-5 jours' },
              { id: '24h', label: '24h', desc: "L'artisan doit accepter dans 24h" },
              { id: 'urgent', label: 'URGENT', desc: "L'artisan doit accepter dans 4h" }
            ].map(opt => (
              <button
                key={opt.id}
                onClick={() => update({ urgence: opt.id })}
                className={`w-full flex items-center justify-between p-4 rounded-card border-2 ${form.urgence === opt.id ? 'border-primary bg-primary-50' : 'border-surface-200 bg-white'}`}
              >
                <div className="text-left">
                  <p className="font-semibold text-sm text-ink-900">{opt.label}</p>
                  <p className="text-xs text-ink-400">{opt.desc}</p>
                </div>
                <UrgenceTag urgence={opt.id} />
              </button>
            ))}
            <label className="flex items-center gap-2 text-sm text-ink-600 pt-2">
              <input type="checkbox" checked={form.certifieOnly} onChange={e => update({ certifieOnly: e.target.checked })} className="w-4 h-4 accent-primary" />
              Artisans certifiés uniquement
            </label>

            {form.urgence === 'urgent' && (
              <div className="bg-secondary/5 border border-secondary/20 rounded-card p-4 space-y-3 animate-rise">
                <p className="text-xs text-ink-600 leading-relaxed">
                  <span className="font-semibold text-secondary">Règles URGENT :</span> +1000 FCFA de frais ajoutés au budget,
                  max 1 demande urgente/semaine et 3/mois. Les 5 meilleurs artisans certifiés disponibles 24/7 près de vous
                  sont notifiés immédiatement.
                </p>
                <div>
                  <label className="text-sm font-semibold text-ink-900 mb-1.5 block">
                    Justifiez l'urgence <span className="text-ink-400">(min. 20 caractères)</span>
                  </label>
                  <textarea
                    value={form.urgenceJustification}
                    onChange={e => update({ urgenceJustification: e.target.value })}
                    placeholder="Ex: Fuite d'eau active qui inonde la cuisine…"
                    maxLength={200}
                    rows={3}
                    className="w-full border border-surface-200 rounded-control px-3.5 py-3 text-sm outline-none focus:border-primary resize-none"
                  />
                  <p className="text-xs text-ink-400 mt-1">{form.urgenceJustification.length}/200</p>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4 animate-rise">
            <div className="bg-white rounded-card shadow-card p-4 space-y-3">
              <RecapRow label="Catégorie" value={professions.find(c => c.slug === form.categorie)?.name} />
              <RecapRow label="Description" value={form.description} />
              <RecapRow label="Photos" value={`${form.photos.length} photo(s)`} />
              <RecapRow label="Localité" value={`${form.quartier ? form.quartier + ', ' : ''}${form.ville}`} />
              <RecapRow label="Urgence" value={form.urgence === 'urgent' ? 'URGENT (+1000 FCFA)' : form.urgence === '24h' ? '24h' : 'Standard'} />
              <RecapRow label="Budget" value={form.devisOuvert ? 'Ouvert à devis' : `${form.budgetMin || 0}–${form.budgetMax || 0} FCFA`} />
            </div>
            <p className="text-xs text-ink-400 bg-info/5 border border-info/20 rounded-control p-3">
              Rappel : EasyJob est une plateforme de mise en relation. Le paiement s'arrange directement avec l'artisan.
            </p>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-surface-200 p-4">
        <div className="max-w-2xl mx-auto w-full flex gap-3">
          {step > 0 && (
            <SecondaryButton className="flex-1" onClick={() => setStep(s => s - 1)}>Retour</SecondaryButton>
          )}
          {step < STEPS.length - 1 ? (
            <PrimaryButton className="flex-1" disabled={!canNext()} onClick={() => setStep(s => s + 1)}>Continuer</PrimaryButton>
          ) : (
            <PrimaryButton className="flex-1" onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Publication…' : 'Publier la demande'}
            </PrimaryButton>
          )}
        </div>
      </div>
    </div>
  )
}

function RecapRow({ label, value }) {
  return (
    <div>
      <p className="text-xs text-ink-400">{label}</p>
      <p className="text-sm text-ink-900 font-medium">{value || '—'}</p>
    </div>
  )
}
