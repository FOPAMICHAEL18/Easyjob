import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from './Icon.jsx'
import { useApp } from './AppContext.jsx'
import BrandLogo from './BrandLogo.jsx'

const AUTH_IMAGE_URL = 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1400&q=80'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, pushToast } = useApp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) {
      pushToast('Veuillez remplir tous les champs', 'warning')
      return
    }
    setLoading(true)
    try {
      const user = await login(email, password)
      pushToast('Connexion réussie', 'success')
      navigate(user.role === 'admin' ? '/admin/securite' : user.role === 'artisan' ? '/dashboard-artisan' : '/accueil', { replace: true })
    } catch (err) {
      pushToast(err.message || 'Email ou mot de passe incorrect', 'warning')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white grid lg:grid-cols-[40%_60%]">
      <div className="px-8 sm:px-16 lg:px-24 py-10 flex flex-col justify-center">
        <Link to="/" className="flex items-center gap-2 mb-16">
          <BrandLogo markSize={38} className="text-xl" />
        </Link>

        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-extrabold text-ink-900 mb-2">Connexion</h1>
          <p className="text-sm text-ink-400 mb-8">Heureux de vous revoir sur EasyJob.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Field icon="message" label="Adresse e-mail">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="vous@exemple.com" autoComplete="email" className="auth-input" />
            </Field>
            <Field icon="shield" label="Mot de passe">
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" className="auth-input" />
            </Field>
            <button type="button" className="w-full text-right text-sm font-semibold text-secondary">Mot de passe oublié ?</button>
            <button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary-dark text-white font-bold rounded-control py-3.5 disabled:opacity-60">
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <p className="text-sm text-ink-600 text-center mt-6">
            Pas encore inscrit ? <Link to="/inscription" className="text-secondary font-bold">Créer un compte</Link>
          </p>
        </div>
      </div>
      <AuthVisual />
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
      <img src={AUTH_IMAGE_URL} alt="Professionnels africains" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-ink-900/45" />
      <div className="relative z-10 h-full flex items-center px-14">
        <div className="max-w-xl text-white">
          <BrandLogo dark markSize={58} className="text-6xl mb-8" />
          <h2 className="text-4xl font-extrabold leading-tight mb-5">Des professionnels qualifiés, à votre service.</h2>
          <p className="text-lg text-white/80 mb-10">Trouvez des artisans de confiance ou développez votre activité et touchez plus de clients.</p>
          <div className="space-y-6">
            <VisualPoint icon="shield" title="Confiance" text="Des profils vérifiés et évalués." />
            <VisualPoint icon="list" title="Opportunités" text="Des demandes sérieuses, proches de vous." />
            <VisualPoint icon="checkCircle" title="Simplicité" text="Une expérience claire, rapide et sécurisée." />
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
