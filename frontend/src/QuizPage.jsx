import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from './Icon.jsx'
import { QUIZ_CLIENT, QUIZ_ARTISAN } from './data.js'
import { PrimaryButton, SecondaryButton } from './UI.jsx'
import { useApp } from './AppContext.jsx'

export default function QuizPage() {
  const navigate = useNavigate()
  const { user, role, completeQuiz, pushToast } = useApp()
  const effectiveRole = role || user?.role
  const questions = effectiveRole === 'artisan' ? QUIZ_ARTISAN : QUIZ_CLIENT
  const passThreshold = Math.ceil(questions.length * 0.7)

  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState([])
  const [selected, setSelected] = useState(null)
  const [showExplain, setShowExplain] = useState(false)
  const [attempt, setAttempt] = useState(1)
  const [finished, setFinished] = useState(false)
  const [saving, setSaving] = useState(false)

  const q = questions[step]
  const score = answers.filter(a => a.correct).length
  const passed = score >= passThreshold

  const confirmAnswer = () => {
    if (selected === null) return
    setShowExplain(true)
  }

  const next = () => {
    setAnswers(a => [...a, { correct: selected === q.correct }])
    setSelected(null)
    setShowExplain(false)
    if (step + 1 < questions.length) {
      setStep(s => s + 1)
    } else {
      setFinished(true)
    }
  }

  const retry = () => {
    setStep(0)
    setAnswers([])
    setSelected(null)
    setShowExplain(false)
    setFinished(false)
    setAttempt(a => a + 1)
  }

  const finish = async () => {
    setSaving(true)
    try {
      await completeQuiz()
      pushToast('Bienvenue sur EasyJob !', 'success')
      navigate('/accueil', { replace: true })
    } catch {
      pushToast("Une erreur est survenue, réessayez", 'warning')
    } finally {
      setSaving(false)
    }
  }

  if (finished) {
    return (
      <div className="min-h-screen bg-surface-50 w-full flex items-center justify-center px-6 py-8">
        <div className="w-full max-w-md lg:bg-white lg:rounded-card lg:shadow-card lg:p-10 flex flex-col items-center text-center">
          <span className={`w-20 h-20 rounded-full flex items-center justify-center mb-5 ${passed ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
            <Icon name={passed ? 'checkCircle' : 'alert'} size={36} />
          </span>
          <h1 className="text-xl font-extrabold text-ink-900 mb-2">
            {passed ? 'Bravo, vous avez réussi !' : 'Pas tout à fait…'}
          </h1>
          <p className="text-sm text-ink-600 mb-1">Score: {score}/{questions.length}</p>
          <p className="text-sm text-ink-600 mb-8 max-w-xs">
            {passed
              ? effectiveRole === 'artisan'
                ? "Paiement 100% direct avec le client, réponse rapide, contact via WhatsApp, signalement en cas d'abus. Vous êtes prêt(e) !"
                : "Mise en relation seulement, paiement direct, contact via WhatsApp pour échanger en toute simplicité, signalement en cas de problème. Vous êtes prêt(e) !"
              : attempt >= 2
                ? 'Contactez le support pour continuer votre inscription.'
                : "Relisez les explications puis retentez le quiz — c'est important pour votre sécurité."}
          </p>
          {passed ? (
            <PrimaryButton className="w-full" onClick={finish} disabled={saving}>
              {saving ? 'Un instant…' : 'Commencer sur EasyJob'}
            </PrimaryButton>
          ) : attempt >= 2 ? (
            <SecondaryButton className="w-full" onClick={() => navigate('/')}>Contacter le support</SecondaryButton>
          ) : (
            <PrimaryButton className="w-full" onClick={retry}>Relancer le quiz</PrimaryButton>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface-50 w-full flex items-center justify-center px-6 py-8">
      <div className="w-full max-w-lg lg:bg-white lg:rounded-card lg:shadow-card lg:p-10 flex flex-col">
        <div className="flex items-center gap-1.5 mb-6">
          {questions.map((_, i) => (
            <div key={i} className={`flex-1 h-1.5 rounded-full ${i <= step ? 'bg-primary' : 'bg-surface-200'}`} />
          ))}
        </div>
        <p className="text-xs font-semibold text-ink-400 uppercase tracking-wide mb-2">
          Question {step + 1}/{questions.length} · Quiz {effectiveRole === 'artisan' ? 'artisan' : 'client'}
        </p>
        <h1 className="text-lg font-bold text-ink-900 mb-6 leading-snug">{q.q}</h1>

        <div className="space-y-3 mb-6">
          {q.options.map((opt, i) => {
            let cls = 'border-surface-200 bg-white'
            if (showExplain) {
              if (i === q.correct) cls = 'border-success bg-success/5'
              else if (i === selected) cls = 'border-danger bg-danger/5'
            } else if (selected === i) {
              cls = 'border-primary bg-primary-50'
            }
            return (
              <button
                key={i}
                disabled={showExplain}
                onClick={() => setSelected(i)}
                className={`w-full text-left p-4 rounded-card border-2 text-sm font-medium text-ink-900 ${cls}`}
              >
                <div className="flex items-center justify-between">
                  {opt}
                  {showExplain && i === q.correct && <Icon name="check" size={16} className="text-success" />}
                  {showExplain && i === selected && i !== q.correct && <Icon name="x" size={16} className="text-danger" />}
                </div>
              </button>
            )
          })}
        </div>

        {showExplain && (
          <div className="bg-info/5 border border-info/20 rounded-control p-4 mb-6 animate-rise">
            <p className="text-sm text-ink-600 leading-relaxed">{q.explication}</p>
          </div>
        )}

        <div className="mt-auto">
          {!showExplain ? (
            <PrimaryButton className="w-full" disabled={selected === null} onClick={confirmAnswer}>Valider</PrimaryButton>
          ) : (
            <PrimaryButton className="w-full" onClick={next}>
              {step + 1 < questions.length ? 'Question suivante' : 'Voir mon résultat'}
            </PrimaryButton>
          )}
        </div>
      </div>
    </div>
  )
}
