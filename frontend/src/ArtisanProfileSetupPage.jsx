import { useEffect, useMemo, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Icon } from './Icon.jsx'
import { Avatar, ImageBox } from './ImageBox.jsx'
import { PrimaryButton, GhostButton, SecondaryButton } from './UI.jsx'
import LocationPicker from './LocationPicker.jsx'
import { useApp } from './AppContext.jsx'
import { api } from './api.js'
import BrandLogo from './BrandLogo.jsx'

const blankForm = {
  firstname: '',
  lastname: '',
  phone: '',
  picture: '',
  professionalName: '',
  email: '',
  whatsapp: '',
  bio: '',
  townId: '',
  professionId: '',
  quartier: '',
  years: '',
  calloutFee: '',
  hourlyRate: '',
  horaires: '',
  urgent247: false,
  diplomas: [],
  certifications: [],
  businessPhotos: [],
  verificationDocuments: [],
  identityDocumentType: '',
  identityDocumentRef: '',
  portfolio: []
}

const sidebarLinks = [
  { to: '/dashboard-artisan', icon: 'home', label: 'Tableau de bord' },
  { to: '/mon-profil', icon: 'user', label: 'Mon profil' },
  { to: '/candidatures', icon: 'list', label: 'Mes candidatures' },
  { to: '/contacts', icon: 'whatsapp', label: 'Clients' },
  { to: '/notifications', icon: 'bell', label: 'Alertes' },
  { to: '/parametres', icon: 'sliders', label: 'Parametres' }
]

function cleanList(list) {
  return (list || []).map(v => String(v).trim()).filter(Boolean)
}

function scoreProfile(form, location) {
  const checks = [
    { label: 'Infos personnelles', done: !!form.firstname && !!form.lastname && !!form.phone, points: 12 },
    { label: 'Photo de profil', done: !!form.picture, points: 8 },
    { label: 'Metier et ville', done: !!form.professionId && !!form.townId && !!form.quartier, points: 15 },
    { label: 'Bio professionnelle', done: form.bio.trim().length >= 40, points: 15 },
    { label: 'Experience et tarifs', done: Number(form.years) > 0 && (Number(form.calloutFee) > 0 || Number(form.hourlyRate) > 0), points: 10 },
    { label: 'Horaires et disponibilite', done: !!form.horaires, points: 10 },
    { label: 'Portfolio', done: form.portfolio.length >= 3, points: 12 },
    { label: 'Structure physique', done: form.businessPhotos.length > 0, points: 8 },
    { label: 'Diplomes', done: form.diplomas.length > 0, points: 7 },
    { label: 'Certificats', done: form.certifications.length > 0, points: 5 },
    { label: 'Preuves de verification', done: form.identityDocumentType && form.identityDocumentRef && form.verificationDocuments.length >= 2, points: 8 },
    { label: 'Position carte', done: !!location, points: 3 }
  ]
  return {
    total: Math.min(100, checks.reduce((sum, item) => sum + (item.done ? item.points : 0), 0)),
    checks
  }
}

export default function ArtisanProfileSetupPage() {
  const navigate = useNavigate()
  const { user, professions, towns, pushToast, updateCurrentUser, logout } = useApp()
  const [artisan, setArtisan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(blankForm)
  const [location, setLocation] = useState(null)
  const [portfolioCaption, setPortfolioCaption] = useState('')
  const [portfolioImage, setPortfolioImage] = useState('')
  const [diplomaText, setDiplomaText] = useState('')
  const [certificationText, setCertificationText] = useState('')
  const [verificationDocText, setVerificationDocText] = useState('')

  const readFile = (file, callback) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => callback(reader.result)
    reader.readAsDataURL(file)
  }

  useEffect(() => {
    if (!user?.id) return
    setLoading(true)
    api.getArtisanByUser(user.id)
      .then(a => {
        setArtisan(a)
        setForm({
          firstname: user.firstname || '',
          lastname: user.lastname || '',
          phone: user.phone || '',
          picture: user.picture || '',
          professionalName: `${user.firstname || ''} ${user.lastname || ''}`.trim(),
          email: user.email || '',
          whatsapp: a?.whatsapp || user.phone || '',
          bio: a?.bio || '',
          townId: a?.townId ? String(a.townId) : '',
          professionId: a?.professionId ? String(a.professionId) : '',
          quartier: a?.quartier || '',
          years: a?.years ? String(a.years) : '',
          calloutFee: a?.calloutFee ? String(a.calloutFee) : '',
          hourlyRate: a?.hourlyRate ? String(a.hourlyRate) : '',
          horaires: a?.horaires || '',
          urgent247: !!a?.urgent247,
          diplomas: cleanList(a?.diplomas),
          certifications: cleanList(a?.certifications),
          businessPhotos: a?.businessPhotos || [],
          verificationDocuments: cleanList(a?.verificationDocuments),
          identityDocumentType: a?.identityDocumentType || '',
          identityDocumentRef: a?.identityDocumentRef || '',
          portfolio: a?.portfolio || []
        })
        if (a?.latitude != null && a?.longitude != null) {
          setLocation({ lat: a.latitude, lng: a.longitude })
        }
      })
      .catch(() => {
        setArtisan(null)
        setForm(f => ({
          ...f,
          firstname: user.firstname || '',
          lastname: user.lastname || '',
          phone: user.phone || '',
          picture: user.picture || '',
          professionalName: `${user.firstname || ''} ${user.lastname || ''}`.trim(),
          email: user.email || '',
          whatsapp: user.phone || ''
        }))
      })
      .finally(() => setLoading(false))
  }, [user?.id])

  const completion = useMemo(() => scoreProfile(form, location), [form, location])
  const fullName = `${form.firstname} ${form.lastname}`.trim() || 'Mon profil'

  const setField = (field, value) => setForm(prev => ({ ...prev, [field]: value }))

  const addListItem = (field, value, reset) => {
    const clean = value.trim()
    if (!clean) return
    setForm(prev => ({ ...prev, [field]: [...prev[field], clean] }))
    reset('')
  }

  const addVerificationFile = (file) => {
    if (!file) return
    const allowed = file.type.startsWith('image/') || file.type === 'application/pdf'
    if (!allowed) {
      pushToast('Ajoutez une image ou un PDF', 'warning')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const payload = `${file.name}::${reader.result}`
      setForm(prev => ({ ...prev, verificationDocuments: [...prev.verificationDocuments, payload] }))
      pushToast('Preuve ajoutée', 'success')
    }
    reader.readAsDataURL(file)
  }

  const removeListItem = (field, index) => {
    setForm(prev => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }))
  }

  const addPortfolioItem = () => {
    const caption = portfolioCaption.trim()
    if (!caption) {
      pushToast('Ajoutez une legende de realisation', 'warning')
      return
    }
    setForm(prev => ({
      ...prev,
      portfolio: [...prev.portfolio, { imageUrl: portfolioImage || `https://source.unsplash.com/600x500/?african,artisan,work,${Date.now()}`, caption }]
    }))
    setPortfolioCaption('')
    setPortfolioImage('')
  }

  const removePortfolioItem = (index) => {
    setForm(prev => ({ ...prev, portfolio: prev.portfolio.filter((_, i) => i !== index) }))
  }

  const persistProfile = async () => {
    if (!form.firstname || !form.lastname || !form.phone || !form.bio || !form.townId || !form.professionId) {
      pushToast('Remplissez au moins les champs obligatoires', 'warning')
      return
    }
    setSaving(true)
    try {
      await updateCurrentUser({
        firstname: form.firstname,
        lastname: form.lastname,
        phone: form.phone,
        picture: form.picture
      })
      const payload = {
        userId: user.id,
        bio: form.bio,
        townId: Number(form.townId),
        professionId: Number(form.professionId),
        quartier: form.quartier,
        whatsapp: form.whatsapp || form.phone,
        years: Number(form.years) || 0,
        calloutFee: Number(form.calloutFee) || 0,
        hourlyRate: Number(form.hourlyRate) || 0,
        horaires: form.horaires,
        urgent247: form.urgent247,
        diplomas: cleanList(form.diplomas),
        certifications: cleanList(form.certifications),
        businessPhotos: form.businessPhotos,
        verificationDocuments: cleanList(form.verificationDocuments),
        identityDocumentType: form.identityDocumentType,
        identityDocumentRef: form.identityDocumentRef,
        portfolio: form.portfolio,
        latitude: location?.lat ?? null,
        longitude: location?.lng ?? null
      }
      const updated = artisan?.id
        ? await api.updateArtisan(artisan.id, payload)
        : await api.createArtisan(payload)
      setArtisan(updated)
      pushToast(completion.total >= 90 ? 'Profil envoyé en vérification. Réponse sous 48h max.' : 'Profil freelance enregistré', 'success')
    } catch (err) {
      pushToast(err.message || 'Impossible de sauvegarder le profil', 'warning')
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-ink-400">Chargement...</div>
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 h-16 bg-white border-b border-surface-200">
        <div className="max-w-content mx-auto h-full px-4 lg:px-8 flex items-center gap-4">
          <button onClick={() => navigate('/dashboard-artisan')} className="flex items-center gap-2">
            <BrandLogo markSize={32} className="text-lg" />
          </button>
          <nav className="hidden lg:flex items-center gap-1 mx-auto">
            <NavLink to="/dashboard-artisan" className="px-3 py-2 text-sm font-semibold text-ink-600 hover:text-primary">Accueil</NavLink>
            <NavLink to="/explorer" className="px-3 py-2 text-sm font-semibold text-ink-600 hover:text-primary">Explorer</NavLink>
            <NavLink to="/comment-ca-marche" className="px-3 py-2 text-sm font-semibold text-ink-600 hover:text-primary">Comment ca marche</NavLink>
            <NavLink to="/candidatures" className="px-3 py-2 text-sm font-semibold text-ink-600 hover:text-primary">Mes candidatures</NavLink>
          </nav>
          <button onClick={() => navigate('/compte')} className="ml-auto lg:ml-0 flex items-center gap-2 border border-surface-200 rounded-pill py-1.5 pl-1.5 pr-3">
            <Avatar src={form.picture} alt={fullName} size={28} />
            <span className="hidden sm:inline text-sm font-semibold text-ink-900">{fullName}</span>
            <Icon name="chevronDown" size={15} className="text-ink-400" />
          </button>
        </div>
      </header>

      <div className="max-w-content mx-auto lg:grid lg:grid-cols-[208px_1fr]">
        <aside className="hidden lg:flex min-h-[calc(100vh-64px)] border-r border-surface-200 py-6 flex-col">
          <nav className="space-y-1 pr-3">
            {sidebarLinks.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-control transition-colors ${
                    isActive ? 'bg-secondary/10 text-success' : 'text-ink-600 hover:bg-surface-100'
                  }`
                }
              >
                <Icon name={link.icon} size={17} />
                {link.label}
              </NavLink>
            ))}
          </nav>
          <button onClick={handleLogout} className="mt-auto flex items-center gap-3 px-4 py-3 text-sm font-semibold text-danger">
            <Icon name="logout" size={17} />
            Deconnexion
          </button>
        </aside>

        <main className="px-4 lg:px-7 py-6 lg:py-8 pb-24 lg:pb-12 bg-white">
          <div className="max-w-4xl">
            <div className="mb-6">
              <h1 className="text-2xl font-extrabold text-ink-900">Mon profil</h1>
              <p className="text-sm text-ink-400 mt-1">Ces informations sont visibles publiquement sur votre profil freelance.</p>
            </div>

            <div className="grid lg:grid-cols-[1fr_280px] gap-5 items-start">
              <div className="space-y-5">
                <Panel title="Infos personnelles">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
                    <Avatar src={form.picture} alt={fullName} size={72} />
                    <div className="flex-1">
                      <label className="text-sm font-semibold text-ink-900 mb-1.5 block">URL de la photo</label>
                      <label className="inline-flex items-center justify-center gap-2 bg-transparent text-primary font-semibold text-sm rounded-control px-4 py-3 border border-primary hover:bg-primary-50 cursor-pointer">
                        <Icon name="camera" size={16} /> Changer la photo
                        <input type="file" accept="image/*" className="hidden" onChange={e => readFile(e.target.files?.[0], src => setField('picture', src))} />
                      </label>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field label="Prenom">
                      <Input value={form.firstname} onChange={e => setField('firstname', e.target.value)} />
                    </Field>
                    <Field label="Nom">
                      <Input value={form.lastname} onChange={e => setField('lastname', e.target.value)} />
                    </Field>
                    <Field label="Telephone">
                      <Input value={form.phone} onChange={e => setField('phone', e.target.value)} placeholder="+237 690 12 34 56" />
                    </Field>
                    <Field label="E-mail">
                      <Input value={form.email} disabled />
                    </Field>
                  </div>
                </Panel>

                <Panel title="Vérification EasyJob">
                  <div className="rounded-control bg-primary-50 border border-primary/15 p-4 mb-5">
                    <p className="font-bold text-ink-900 text-sm">Objectif sécurité</p>
                    <p className="text-sm text-ink-600 mt-1">
                      Ces éléments permettent à EasyJob de confirmer votre identité, votre métier et vos références avant d'afficher un badge de confiance.
                    </p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4 mb-5">
                    <Field label="Type de pièce">
                      <Select value={form.identityDocumentType} onChange={e => setField('identityDocumentType', e.target.value)}>
                        <option value="">Sélectionner</option>
                        <option value="CNI">CNI</option>
                        <option value="PASSEPORT">Passeport</option>
                        <option value="CARTE_SEJOUR">Carte de séjour</option>
                        <option value="AUTRE">Autre pièce officielle</option>
                      </Select>
                    </Field>
                    <Field label="Référence masquée">
                      <Input value={form.identityDocumentRef} onChange={e => setField('identityDocumentRef', e.target.value)} placeholder="Ex: derniers chiffres CNI" />
                    </Field>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink-900 mb-2">Preuves fournies</p>
                    <div className="grid sm:grid-cols-[1fr_auto] gap-2 mb-3">
                      <Input
                        value={verificationDocText}
                        onChange={e => setVerificationDocText(e.target.value)}
                        placeholder="Ex: CNI recto, selfie, justificatif domicile..."
                      />
                      <button
                        type="button"
                        onClick={() => addListItem('verificationDocuments', verificationDocText, setVerificationDocText)}
                        className="inline-flex items-center justify-center gap-2 bg-white text-primary font-bold rounded-control px-4 py-3 border border-primary hover:bg-primary-50"
                      >
                        <Icon name="plus" size={16} /> Texte
                      </button>
                    </div>
                    <label className="inline-flex items-center justify-center gap-2 bg-primary text-white font-bold rounded-control px-5 py-3 cursor-pointer mb-4">
                      <Icon name="camera" size={16} /> Importer CNI / selfie / PDF
                      <input
                        type="file"
                        accept="image/*,application/pdf,.pdf"
                        className="hidden"
                        onChange={e => {
                          addVerificationFile(e.target.files?.[0])
                          e.target.value = ''
                        }}
                      />
                    </label>
                    <VerificationDocumentList
                      items={form.verificationDocuments}
                      onRemove={index => removeListItem('verificationDocuments', index)}
                    />
                  </div>
                  <p className="text-xs text-ink-400 mt-4">
                    Les preuves servent à la revue admin. Le public voit seulement le niveau de confiance, jamais vos documents.
                  </p>
                </Panel>

                <Panel title="Structure physique">
                  <p className="text-sm text-ink-400 mb-4">Ajoutez des photos de votre atelier, boutique, bureau ou espace de travail si vous en avez un.</p>
                  <label className="inline-flex items-center justify-center gap-2 bg-primary text-white font-bold rounded-control px-5 py-3 cursor-pointer mb-4">
                    <Icon name="camera" size={16} /> Ajouter une photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => readFile(e.target.files?.[0], src => setForm(prev => ({ ...prev, businessPhotos: [...prev.businessPhotos, src] })))}
                    />
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {form.businessPhotos.map((src, index) => (
                      <div key={index} className="relative">
                        <ImageBox src={src} alt="Structure physique" className="w-full aspect-square" icon="image" />
                        <button onClick={() => setForm(prev => ({ ...prev, businessPhotos: prev.businessPhotos.filter((_, i) => i !== index) }))} className="absolute top-2 right-2 bg-white/95 rounded-full p-1.5 shadow-card text-danger" aria-label="Retirer">
                          <Icon name="x" size={13} />
                        </button>
                      </div>
                    ))}
                    {form.businessPhotos.length === 0 && (
                      <div className="col-span-2 sm:col-span-3 border border-dashed border-surface-200 rounded-control p-6 text-center text-sm text-ink-400">
                        Aucune photo de structure ajoutée.
                      </div>
                    )}
                  </div>
                </Panel>

                <Panel title="Infos professionnelles">
                  <div className="space-y-4">
                    <Field label="Nom professionnel">
                      <Input value={form.professionalName} onChange={e => setField('professionalName', e.target.value)} placeholder="Ex: Jean-Paul Etoundi" />
                    </Field>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <Field label="Profession">
                        <Select value={form.professionId} onChange={e => setField('professionId', e.target.value)}>
                          <option value="">Selectionner</option>
                          {professions.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </Select>
                      </Field>
                      <Field label="Ville">
                        <Select value={form.townId} onChange={e => setField('townId', e.target.value)}>
                          <option value="">Selectionner</option>
                          {towns.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </Select>
                      </Field>
                      <Field label="Quartier">
                        <Input value={form.quartier} onChange={e => setField('quartier', e.target.value)} placeholder="Akwa, Mvan, Bonapriso..." />
                      </Field>
                      <Field label="WhatsApp professionnel">
                        <Input value={form.whatsapp} onChange={e => setField('whatsapp', e.target.value)} />
                      </Field>
                      <Field label="Annees d'experience">
                        <Input type="number" min="0" value={form.years} onChange={e => setField('years', e.target.value)} />
                      </Field>
                      <Field label="Tarif de deplacement">
                        <Input type="number" min="0" value={form.calloutFee} onChange={e => setField('calloutFee', e.target.value)} placeholder="FCFA" />
                      </Field>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <Field label="Tarif horaire indicatif">
                        <Input type="number" min="0" value={form.hourlyRate} onChange={e => setField('hourlyRate', e.target.value)} placeholder="FCFA" />
                      </Field>
                      <Field label="Horaires">
                        <Input value={form.horaires} onChange={e => setField('horaires', e.target.value)} placeholder="Lun-Sam 8h-18h" />
                      </Field>
                    </div>

                    <label className="flex items-center justify-between gap-4 rounded-control border border-surface-200 px-3.5 py-3">
                      <span>
                        <span className="block text-sm font-semibold text-ink-900">Disponible en urgence 24/7</span>
                        <span className="block text-xs text-ink-400">Permet de recevoir les demandes urgentes correspondant a votre metier.</span>
                      </span>
                      <input type="checkbox" checked={form.urgent247} onChange={e => setField('urgent247', e.target.checked)} className="w-5 h-5 accent-primary" />
                    </label>

                    <Field label="Bio">
                      <textarea
                        value={form.bio}
                        onChange={e => setField('bio', e.target.value)}
                        rows={5}
                        placeholder="Decrivez votre experience, vos specialites, votre zone d'intervention et votre maniere de travailler."
                        className="w-full border border-surface-200 rounded-control px-3.5 py-3 text-sm outline-none focus:border-primary resize-none"
                      />
                    </Field>
                  </div>
                </Panel>

                <Panel title="Diplomes et certificats">
                  <div className="grid lg:grid-cols-2 gap-5">
                    <ListEditor
                      title="Diplomes"
                      value={diplomaText}
                      onChange={setDiplomaText}
                      onAdd={() => addListItem('diplomas', diplomaText, setDiplomaText)}
                      items={form.diplomas}
                      onRemove={index => removeListItem('diplomas', index)}
                      placeholder="CAP plomberie, BTS batiment..."
                    />
                    <ListEditor
                      title="Certificats"
                      value={certificationText}
                      onChange={setCertificationText}
                      onAdd={() => addListItem('certifications', certificationText, setCertificationText)}
                      items={form.certifications}
                      onRemove={index => removeListItem('certifications', index)}
                      placeholder="Attestation RCCM, formation securite..."
                    />
                  </div>
                </Panel>

                <Panel title="Portfolio">
                  <div className="flex flex-col sm:flex-row gap-2 mb-4">
                    <Input value={portfolioCaption} onChange={e => setPortfolioCaption(e.target.value)} placeholder="Ex: Installation sanitaire a Bonanjo" />
                    <label className="inline-flex items-center justify-center gap-2 bg-white text-primary font-bold rounded-control px-4 py-3 border border-primary cursor-pointer">
                      <Icon name="camera" size={16} /> Image
                      <input type="file" accept="image/*" className="hidden" onChange={e => readFile(e.target.files?.[0], setPortfolioImage)} />
                    </label>
                    <PrimaryButton type="button" onClick={addPortfolioItem} className="!py-2.5 text-sm sm:w-auto"><Icon name="plus" size={16} className="mr-2" /> Ajouter</PrimaryButton>
                  </div>
                  {portfolioImage && <ImageBox src={portfolioImage} alt="Aperçu réalisation" className="w-full max-w-xs aspect-video mb-4" icon="camera" />}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {form.portfolio.map((item, index) => (
                      <div key={`${item.caption}-${index}`} className="relative">
                        <ImageBox src={item.imageUrl} alt={item.caption} className="w-full aspect-square" icon="camera" />
                        <p className="text-xs text-ink-600 mt-1 line-clamp-2">{item.caption}</p>
                        <button onClick={() => removePortfolioItem(index)} className="absolute top-2 right-2 bg-white/95 rounded-full p-1.5 shadow-card text-danger" aria-label="Retirer">
                          <Icon name="x" size={13} />
                        </button>
                      </div>
                    ))}
                    {form.portfolio.length === 0 && (
                      <div className="col-span-2 sm:col-span-3 border border-dashed border-surface-200 rounded-control p-6 text-center text-sm text-ink-400">
                        Ajoutez au moins 3 realisations pour faire monter la jauge.
                      </div>
                    )}
                  </div>
                </Panel>

                <Panel title="Localisation">
                  <p className="text-sm text-ink-400 mb-3">La position precise aide les clients a vous trouver avec le filtre "Pres de moi".</p>
                  <LocationPicker value={location} onChange={setLocation} onError={message => pushToast(message, 'warning')} />
                </Panel>

                <div className="flex flex-col sm:flex-row gap-3">
                  <PrimaryButton onClick={persistProfile} disabled={saving} className="sm:w-auto">
                    {saving ? 'Sauvegarde...' : 'Sauvegarder le profil'}
                  </PrimaryButton>
                  <SecondaryButton onClick={() => navigate('/dashboard-artisan')} className="sm:w-auto">
                    Retour au tableau de bord
                  </SecondaryButton>
                </div>
              </div>

              <aside className="lg:sticky lg:top-24 space-y-5">
                <div className="border border-surface-200 rounded-card p-5 bg-white shadow-card">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-bold text-ink-900">Jauge profil</p>
                    <span className="text-sm font-extrabold text-primary">{completion.total}%</span>
                  </div>
                  <div className="h-2.5 bg-surface-100 rounded-full overflow-hidden mb-3">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${completion.total >= 80 ? 'bg-success' : completion.total >= 45 ? 'bg-secondary' : 'bg-danger'}`}
                      style={{ width: `${completion.total}%` }}
                    />
                  </div>
                  <p className="text-xs text-ink-400 mb-4">
                    À 90%, votre profil part en vérification. Validation sous 48h maximum avant affichage public et badge vérifié.
                  </p>
                  {completion.total >= 90 && (
                    <div className="mb-4 rounded-control bg-secondary/10 text-secondary px-3 py-2 text-xs font-semibold">
                      Prêt pour vérification sous 48h.
                    </div>
                  )}
                  <div className="space-y-2">
                    {completion.checks.map(item => (
                      <div key={item.label} className="flex items-center gap-2 text-xs">
                        <Icon name={item.done ? 'checkCircle' : 'circle'} size={15} className={item.done ? 'text-success' : 'text-surface-200'} />
                        <span className={item.done ? 'text-ink-900 font-semibold' : 'text-ink-400'}>{item.label}</span>
                        <span className="ml-auto text-ink-400">+{item.points}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-surface-200 rounded-card p-5 bg-white shadow-card">
                  <p className="font-bold text-ink-900 mb-3">Apercu public</p>
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar src={form.picture} alt={fullName} size={48} />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-ink-900 truncate">{form.professionalName || fullName}</p>
                      <p className="text-xs text-ink-400 truncate">
                        {professions.find(p => String(p.id) === form.professionId)?.name || 'Metier'} · {towns.find(t => String(t.id) === form.townId)?.name || 'Ville'}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-ink-600 leading-relaxed line-clamp-4">{form.bio || 'Votre presentation apparaitra ici.'}</p>
                </div>
              </aside>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

function Panel({ title, children }) {
  return (
    <section className="border border-surface-200 rounded-card bg-white p-5 lg:p-6 shadow-card">
      <h2 className="font-bold text-lg text-ink-900 mb-5">{title}</h2>
      {children}
    </section>
  )
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-ink-900 mb-1.5 block">{label}</span>
      {children}
    </label>
  )
}

function Input(props) {
  return <input {...props} className={`w-full border border-surface-200 rounded-control px-3.5 py-3 text-sm outline-none focus:border-primary disabled:bg-surface-50 disabled:text-ink-400 ${props.className || ''}`} />
}

function Select(props) {
  return <select {...props} className={`w-full border border-surface-200 rounded-control px-3.5 py-3 text-sm outline-none focus:border-primary bg-white ${props.className || ''}`} />
}

function ListEditor({ title, value, onChange, onAdd, items, onRemove, placeholder }) {
  return (
    <div>
      <p className="text-sm font-semibold text-ink-900 mb-2">{title}</p>
      <div className="flex gap-2 mb-3">
        <Input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
        <button type="button" onClick={onAdd} className="w-11 h-11 flex-shrink-0 rounded-control bg-primary text-white flex items-center justify-center" aria-label={`Ajouter ${title}`}>
          <Icon name="plus" size={18} />
        </button>
      </div>
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={`${item}-${index}`} className="flex items-center gap-2 bg-surface-50 border border-surface-200 rounded-control px-3 py-2">
            <Icon name="shield" size={15} className="text-primary" />
            <span className="flex-1 text-sm text-ink-900">{item}</span>
            <button type="button" onClick={() => onRemove(index)} className="text-ink-400 hover:text-danger" aria-label="Retirer">
              <Icon name="x" size={15} />
            </button>
          </div>
        ))}
        {items.length === 0 && <p className="text-xs text-ink-400">Aucun element ajoute pour le moment.</p>}
      </div>
    </div>
  )
}

function VerificationDocumentList({ items, onRemove }) {
  if (!items.length) {
    return <p className="text-xs text-ink-400">Aucune preuve ajoutée pour le moment.</p>
  }

  return (
    <div className="space-y-2">
      {items.map((item, index) => {
        const { name, src, isFile } = parseVerificationDocument(item)
        const isImage = src?.startsWith('data:image/')
        return (
          <div key={`${name}-${index}`} className="flex items-center gap-3 bg-surface-50 border border-surface-200 rounded-control px-3 py-2">
            {isImage ? (
              <img src={src} alt={name} className="w-10 h-10 rounded-control object-cover border border-surface-200" />
            ) : (
              <span className="w-10 h-10 rounded-control bg-primary-50 text-primary flex items-center justify-center flex-shrink-0">
                <Icon name={isFile ? 'image' : 'shield'} size={17} />
              </span>
            )}
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-semibold text-ink-900 truncate">{name}</span>
              <span className="block text-xs text-ink-400">{isFile ? 'Fichier importé' : 'Preuve déclarée'}</span>
            </span>
            <button type="button" onClick={() => onRemove(index)} className="text-ink-400 hover:text-danger" aria-label="Retirer">
              <Icon name="x" size={15} />
            </button>
          </div>
        )
      })}
    </div>
  )
}

function parseVerificationDocument(item) {
  const text = String(item || '')
  const marker = '::data:'
  const markerIndex = text.indexOf(marker)
  if (markerIndex > -1) {
    return {
      name: text.slice(0, markerIndex) || 'Preuve importée',
      src: text.slice(markerIndex + 2),
      isFile: true
    }
  }
  return { name: text, src: '', isFile: false }
}
