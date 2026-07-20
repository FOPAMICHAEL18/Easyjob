import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from './Icon.jsx'
import { useApp } from './AppContext.jsx'
import BrandLogo from './BrandLogo.jsx'

export default function SignupPage() {
  const navigate = useNavigate()
  const { register, pushToast } = useApp()
  const [role, setRole] = useState(null)
  const [name, setName] = useState('')
  const [professionalName, setProfessionalName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!role) {
      pushToast('Choisissez client ou freelance', 'warning')
      return
    }
    if (!name || !email || !phone || !password || !confirmPassword) {
      pushToast('Veuillez remplir tous les champs', 'warning')
      return
    }
    if (password.length < 8) {
      pushToast('Le mot de passe doit contenir au moins 8 caractères', 'warning')
      return
    }
    if (password !== confirmPassword) {
      pushToast('Les mots de passe ne correspondent pas', 'warning')
      return
    }
    setLoading(true)
    try {
      const user = await register({ name, email, phone, password, role })
      if (professionalName) localStorage.setItem('easyjob_professional_name', professionalName)
      pushToast('Compte créé avec succès', 'success')
      navigate(user.role === 'artisan' ? '/dashboard-artisan' : '/accueil', { replace: true })
    } catch (err) {
      pushToast(err.message || 'Impossible de créer le compte', 'warning')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white grid lg:grid-cols-[40%_60%]">
      <div className="px-8 sm:px-16 lg:px-24 py-8 flex flex-col justify-center">
        <Link to="/" className="flex items-center gap-2 mb-10">
          <BrandLogo markSize={38} className="text-xl" />
        </Link>

        <div className="w-full max-w-sm">
          {!role ? (
            <RoleChoice onPick={setRole} />
          ) : (
            <>
              <button type="button" onClick={() => setRole(null)} className="text-sm text-ink-400 mb-3">
                Changer de profil
              </button>
              <h1 className="text-3xl font-extrabold text-ink-900 mb-2">{role === 'artisan' ? 'Inscription pro' : 'Inscription client'}</h1>
              <p className="text-sm text-ink-400 mb-8">
                {role === 'artisan' ? 'Créez votre profil pro et soyez visible après vérification.' : 'Publiez vos demandes et trouvez un prestataire fiable.'}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <Field icon="user" label="Nom d'utilisateur">
                  <input value={name} onChange={e => setName(e.target.value)} placeholder="Votre pseudo" autoComplete="name" className="auth-input" />
                </Field>
                {role === 'artisan' && (
                  <Field icon="box" label="Nom professionnel">
                    <input value={professionalName} onChange={e => setProfessionalName(e.target.value)} placeholder="Ex : Jean-Paul Etoundi Plomberie" className="auth-input" />
                  </Field>
                )}
                <Field icon="message" label="Adresse e-mail">
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="vous@exemple.com" autoComplete="email" className="auth-input" />
                </Field>
                <Field icon="phone" label="Téléphone">
                  <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+237 6XX XX XX XX" autoComplete="tel" className="auth-input" />
                </Field>
                <Field icon="shield" label="Mot de passe">
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" className="auth-input" />
                </Field>
                <Field icon="shield" label="Confirmation du mot de passe">
                  <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" className="auth-input" />
                </Field>
                <button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary-dark text-white font-bold rounded-control py-3.5 disabled:opacity-60">
                  <Icon name="check" size={16} className="inline mr-2" /> {loading ? 'Création...' : 'Créer mon compte'}
                </button>
              </form>

              <p className="text-sm text-ink-600 text-center mt-6">
                Déjà inscrit ? <Link to="/connexion" className="text-secondary font-bold">Se connecter</Link>
              </p>
            </>
          )}
        </div>
      </div>
      <AuthVisual />
    </div>
  )
}

function RoleChoice({ onPick }) {
  return (
    <div className="animate-rise">
      <p className="text-sm font-semibold text-secondary uppercase tracking-wide mb-2">Créer un compte</p>
      <h1 className="text-3xl font-extrabold text-ink-900 mb-2">Vous êtes qui ?</h1>
      <p className="text-sm text-ink-400 mb-6">Choisissez votre espace avant de remplir le formulaire.</p>
      <div className="grid gap-3">
        <button type="button" onClick={() => onPick('client')} className="text-left rounded-card border-2 border-surface-200 hover:border-primary hover:bg-primary-50 bg-white p-4 transition-colors">
          <span className="w-11 h-11 rounded-full bg-primary-50 text-primary flex items-center justify-center mb-3"><Icon name="user" size={20} /></span>
          <span className="block font-extrabold text-ink-900">Client</span>
          <span className="block text-sm text-ink-500 mt-1">Je cherche un prestataire pour un problème ou un service.</span>
        </button>
        <button type="button" onClick={() => onPick('artisan')} className="text-left rounded-card border-2 border-surface-200 hover:border-primary hover:bg-primary-50 bg-white p-4 transition-colors">
          <span className="w-11 h-11 rounded-full bg-success/10 text-success flex items-center justify-center mb-3"><Icon name="wrench" size={20} /></span>
          <span className="block font-extrabold text-ink-900">Freelance</span>
          <span className="block text-sm text-ink-500 mt-1">Je propose mes services et je veux recevoir des demandes.</span>
        </button>
      </div>
      <p className="text-sm text-ink-600 text-center mt-6">
        Déjà inscrit ? <Link to="/connexion" className="text-secondary font-bold">Se connecter</Link>
      </p>
    </div>
  )
}

function Field({ label, icon, children }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-ink-900 mb-1.5 block">{label}</span>
      <span className="relative block">
        <Icon name={icon} size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        {children}
      </span>
    </label>
  )
}

function AuthVisual() {
  return (
    <div className="hidden lg:block relative min-h-screen overflow-hidden">
      <img src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1400&q=80" alt="Professionnels africains" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-ink-900/45" />
      <div className="relative z-10 h-full flex items-center px-14">
        <div className="max-w-xl text-white">
          <BrandLogo dark markSize={58} className="text-6xl mb-8" />
          <h2 className="text-4xl font-extrabold leading-tight mb-5">Des professionnels qualifiés, à votre service.</h2>
          <p className="text-lg text-white/80 mb-10">Rejoignez EasyJob pour trouver des artisans de confiance ou développer votre activité.</p>
          <div className="space-y-6">
            <VisualPoint icon="shield" title="Confiance" text="Des professionnels vérifiés et évalués." />
            <VisualPoint icon="list" title="Opportunités" text="Trouvez des clients ou des services en quelques clics." />
            <VisualPoint icon="checkCircle" title="Simplicité" text="Une expérience simple, rapide et sécurisée." />
          </div>
        </div>
      </div>
    </div>
  )
}

function VisualPoint({ icon, title, text }) {
  return (
    <div className="flex items-center gap-4">
      <span className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center"><Icon name={icon} size={24} /></span>
      <span><span className="block font-bold text-xl">{title}</span><span className="text-white/75">{text}</span></span>
    </div>
  )
}
