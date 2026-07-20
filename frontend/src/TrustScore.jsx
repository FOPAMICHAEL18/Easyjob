import { Icon } from './Icon.jsx'

const CRITERIA = [
  { key: 'quality', label: 'Qualité', sub: 'Satisfaction travail', icon: 'sparkle' },
  { key: 'speed', label: 'Délai', sub: 'Respect des délais', icon: 'clock' },
  { key: 'comm', label: 'Communication', sub: 'Temps de réponse', icon: 'message' },
  { key: 'honesty', label: 'Honnêteté', sub: 'Prix conforme devis', icon: 'shield' },
  { key: 'clean', label: 'Propreté', sub: 'Lieu laissé propre', icon: 'check' }
]

// Le Trust Score décompose la note en 5 critères visibles,
// contrairement aux concurrents qui affichent un 4.8/5 opaque.
export function TrustScore({ trust, reviewCount, compact = false }) {
  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <Icon name="shield" size={15} className="text-primary" />
        <span className="font-bold text-ink-900">{trust.total.toFixed(2)}</span>
        <span className="text-ink-400 text-sm">· {reviewCount} avis</span>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-card shadow-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs font-semibold text-ink-400 uppercase tracking-wide">Trust Score transparent</p>
          <p className="text-2xl font-extrabold text-ink-900">{trust.total.toFixed(2)}<span className="text-base font-medium text-ink-400">/5</span></p>
        </div>
        <div className="text-right">
          <p className="text-sm text-ink-600">{reviewCount} avis</p>
          <p className="text-xs text-ink-400">détaillés par critère</p>
        </div>
      </div>
      <div className="space-y-3">
        {CRITERIA.map(c => (
          <div key={c.key} className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-50 text-primary flex items-center justify-center flex-shrink-0">
              <Icon name={c.icon} size={15} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-ink-900">{c.label}</span>
                <span className="text-sm font-bold text-ink-900">{trust[c.key].toFixed(1)}</span>
              </div>
              <div className="h-1.5 bg-surface-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${(trust[c.key] / 5) * 100}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-ink-400 mt-4 pt-4 border-t border-surface-100">
        Chaque critère est noté séparément par les clients précédents — pas juste une moyenne floue.
      </p>
    </div>
  )
}
