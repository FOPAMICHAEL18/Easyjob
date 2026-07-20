import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from './Icon.jsx'
import { QUIZ_CLIENT, QUIZ_ARTISAN } from './data.js'

// Contenu éducatif repris du quiz d'onboarding, désormais présenté comme un
// guide consultable librement plutôt qu'imposé avant l'accès à l'app.
const FAQ_CLIENT = QUIZ_CLIENT.map(q => ({
  question: q.q,
  reponse: q.explication
}))

const FAQ_ARTISAN = QUIZ_ARTISAN.map(q => ({
  question: q.q,
  reponse: q.explication
}))

const STEPS = [
  { icon: 'search', title: 'Décrivez votre besoin', desc: "Parcourez les métiers ou publiez une demande détaillée : catégorie, description, photos, localité et budget." },
  { icon: 'shield', title: 'Recevez des profils vérifiés', desc: "EasyJob affiche des prestataires notés sur 5 critères transparents (qualité, délai, communication, honnêteté, propreté) — le Trust Score." },
  { icon: 'whatsapp', title: 'Échangez sur WhatsApp', desc: "Une fois le bon profil trouvé, contactez-le directement sur WhatsApp pour discuter du prix, du rendez-vous et des détails." },
  { icon: 'checkCircle', title: 'Le service est réalisé', desc: "Vous vous arrangez directement avec le prestataire pour le paiement — EasyJob ne prend aucune commission et ne touche pas à l'argent." }
]

function FaqSection({ title, icon, items, accent }) {
  const [openIndex, setOpenIndex] = useState(null)
  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <span className={`w-9 h-9 rounded-full flex items-center justify-center ${accent}`}>
          <Icon name={icon} size={17} />
        </span>
        <h3 className="font-bold text-ink-900 text-lg">{title}</h3>
      </div>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="bg-white rounded-card shadow-card overflow-hidden">
            <button
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
              className="w-full flex items-center justify-between gap-3 p-4 text-left"
            >
              <span className="text-sm font-semibold text-ink-900">{item.question}</span>
              <Icon name="chevronDown" size={18} className={`text-ink-400 flex-shrink-0 transition-transform ${openIndex === i ? 'rotate-180' : ''}`} />
            </button>
            {openIndex === i && (
              <div className="px-4 pb-4 animate-rise">
                <p className="text-sm text-ink-600 leading-relaxed">{item.reponse}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-white w-full">
      <header className="sticky top-0 z-40 bg-white border-b border-surface-200">
        <div className="max-w-content mx-auto w-full h-16 flex items-center gap-3 px-4 lg:px-8">
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <span className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Icon name="wrench" size={16} className="text-white" />
            </span>
            <span className="font-extrabold text-lg text-ink-900 tracking-tight">EasyJob</span>
          </Link>
          <div className="flex-1" />
          <Link to="/explorer" className="text-sm font-semibold text-primary">Explorer les prestataires</Link>
        </div>
      </header>

      <section className="px-4 lg:px-8 pt-10 lg:pt-14 pb-8 bg-gradient-to-b from-primary-50 to-white">
        <div className="max-w-content mx-auto w-full text-center">
          <p className="text-secondary font-bold text-sm uppercase tracking-wide mb-2">Guide</p>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-ink-900 mb-3">Comment fonctionne EasyJob ?</h1>
          <p className="text-ink-600 text-base max-w-xl mx-auto">
            Une plateforme simple, sans commission ni paiement en ligne : nous vous mettons en relation avec des prestataires fiables, vous faites le reste sur WhatsApp.
          </p>
        </div>
      </section>

      <section className="px-4 lg:px-8 py-10 lg:py-14">
        <div className="max-w-content mx-auto w-full">
          <div className="grid lg:grid-cols-4 gap-6">
            {STEPS.map((s, i) => (
              <div key={s.title} className="bg-surface-50 rounded-card p-5">
                <span className="w-11 h-11 rounded-full bg-primary-50 text-primary flex items-center justify-center mb-3">
                  <Icon name={s.icon} size={20} />
                </span>
                <p className="text-xs font-bold text-secondary mb-1">ÉTAPE {i + 1}</p>
                <h3 className="font-bold text-ink-900 mb-1.5">{s.title}</h3>
                <p className="text-sm text-ink-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 lg:px-8 py-6">
        <div className="max-w-content mx-auto w-full bg-neutral rounded-card p-6 lg:p-8 flex items-start gap-4">
          <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
            <Icon name="shield" size={18} className="text-white" />
          </span>
          <div>
            <p className="text-white font-semibold mb-1">L'essentiel à retenir</p>
            <p className="text-white/70 text-sm leading-relaxed">
              EasyJob ne gère ni paiement ni messagerie interne. Nous vérifions les prestataires et facilitons la mise en relation ; le prix, le rendez-vous et le règlement s'arrangent directement entre vous, généralement sur WhatsApp.
            </p>
          </div>
        </div>
      </section>

      <section className="px-4 lg:px-8 py-10 lg:py-14 bg-surface-50">
        <div className="max-w-content mx-auto w-full">
          <h2 className="font-bold text-ink-900 text-xl lg:text-2xl mb-8 text-center">Questions fréquentes</h2>
          <div className="grid lg:grid-cols-2 gap-8">
            <FaqSection title="Pour les clients" icon="search" accent="bg-primary-50 text-primary" items={FAQ_CLIENT} />
            <FaqSection title="Pour les prestataires" icon="wrench" accent="bg-secondary/10 text-secondary" items={FAQ_ARTISAN} />
          </div>
        </div>
      </section>

      <section className="px-4 lg:px-8 py-12 lg:py-16 text-center">
        <div className="max-w-content mx-auto w-full">
          <h2 className="text-xl lg:text-2xl font-extrabold text-ink-900 mb-3">Encore des questions ?</h2>
          <p className="text-sm text-ink-600 mb-6">Créez votre compte et commencez dès maintenant.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/inscription" className="bg-primary hover:bg-primary-dark text-white font-semibold rounded-control py-3 px-6 transition-colors">
              Créer un compte gratuit
            </Link>
            <Link to="/explorer" className="bg-white text-ink-900 font-semibold rounded-control py-3 px-6 border border-surface-200 hover:bg-surface-100 transition-colors">
              Explorer les prestataires
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
