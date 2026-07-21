import { Icon } from './Icon.jsx'
import { BADGE_LABELS, VERIFICATION_LEVELS } from './data.js'

export function Badge({ type }) {
  const cfg = BADGE_LABELS[type]
  if (!cfg) return null
  const colorMap = {
    success: 'bg-success/10 text-success',
    gold: 'bg-gold/15 text-amber-700',
    newbadge: 'bg-newbadge/15 text-blue-600',
    secondary: 'bg-secondary/10 text-secondary',
    pink: 'bg-pink-50 text-pink-600'
  }
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-pill text-xs font-semibold ${colorMap[cfg.color]}`}>
      {type === 'verifie' && <Icon name="check" size={12} />}
      {type === 'populaire' && <Icon name="heart" size={12} />}
      {cfg.label}
    </span>
  )
}

export function VerificationBadge({ level, status, compact = false }) {
  const key = level || (status === 'VERIFIE' ? 'IDENTITE_VERIFIEE' : 'NON_VERIFIE')
  const cfg = VERIFICATION_LEVELS[key] || VERIFICATION_LEVELS.NON_VERIFIE
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill text-xs font-bold ${cfg.cls}`} title={cfg.desc}>
      <Icon name={key === 'SUSPENDU' ? 'alert' : 'shield'} size={13} />
      {compact ? cfg.short : cfg.label}
    </span>
  )
}

export function StarRating({ value, size = 16, showValue = true, count }) {
  const full = Math.floor(value)
  const frac = value - full
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-flex">
        {[0, 1, 2, 3, 4].map(i => {
          const fillPct = i < full ? 100 : i === full ? frac * 100 : 0
          return (
            <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
              <Icon name="starOutline" size={size} className="absolute inset-0 text-surface-200" />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fillPct}%` }}>
                <Icon name="star" size={size} className="text-gold" />
              </span>
            </span>
          )
        })}
      </span>
      {showValue && <span className="text-sm font-semibold text-ink-900">{value.toFixed(1)}</span>}
      {count !== undefined && <span className="text-sm text-ink-400">· {count} avis</span>}
    </span>
  )
}

export function UrgenceTag({ urgence }) {
  const map = {
    urgent: { label: 'URGENT', cls: 'bg-secondary text-white animate-urgent-pulse' },
    '24h': { label: '24h', cls: 'bg-warning/15 text-amber-700' },
    standard: { label: 'Standard', cls: 'bg-surface-100 text-ink-600' }
  }
  const cfg = map[urgence] || map.standard
  return <span className={`px-2.5 py-1 rounded-pill text-xs font-bold ${cfg.cls}`}>{cfg.label}</span>
}

export function StatusBadge({ status }) {
  const map = {
    publiee: { label: 'Publiée', cls: 'bg-info/10 text-info' },
    devis_recus: { label: 'Devis reçus', cls: 'bg-secondary/10 text-secondary' },
    en_cours: { label: 'En cours', cls: 'bg-warning/15 text-amber-700' },
    completee: { label: 'Complétée', cls: 'bg-success/10 text-success' },
    annulee: { label: 'Annulée', cls: 'bg-danger/10 text-danger' }
  }
  const cfg = map[status] || map.publiee
  return <span className={`px-2.5 py-1 rounded-pill text-xs font-semibold ${cfg.cls}`}>{cfg.label}</span>
}

export function ToastStack({ toasts, onDismiss }) {
  if (!toasts.length) return null
  const borderColor = { success: '#10B981', error: '#EF4444', warning: '#F59E0B', info: '#3B82F6' }
  return (
    <div className="fixed bottom-20 left-0 right-0 z-50 flex flex-col items-center gap-2 px-4 pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className="animate-toast pointer-events-auto w-full max-w-mobile bg-white rounded-control shadow-toast px-4 py-3 flex items-center justify-between gap-3"
          style={{ borderLeft: `4px solid ${borderColor[t.type] || borderColor.success}` }}
        >
          <span className="text-sm text-ink-900">{t.message}</span>
          <button onClick={() => onDismiss(t.id)} aria-label="Fermer" className="text-ink-400 hover:text-ink-600">
            <Icon name="x" size={16} />
          </button>
        </div>
      ))}
    </div>
  )
}

// Bouton WhatsApp — coeur du flow de mise en relation.
// EasyJob ne gère ni paiement ni chat : une fois le contact établi,
// client et prestataire échangent directement sur WhatsApp.
export function WhatsAppButton({ phone, message, className = '', children, fullWidth = false }) {
  const cleanPhone = phone.replace(/\D/g, '')
  const url = `https://wa.me/${cleanPhone}${message ? `?text=${encodeURIComponent(message)}` : ''}`
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EBE5A] text-white font-semibold text-base rounded-control px-6 py-3 transition-colors duration-150 ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      <Icon name="whatsapp" size={19} />
      {children || 'Contacter sur WhatsApp'}
    </a>
  )
}

export function PrimaryButton({ children, className = '', ...rest }) {
  return (
    <button
      className={`bg-primary hover:bg-primary-dark active:bg-primary-darker text-white font-semibold text-base rounded-control px-6 py-3 transition-colors duration-150 disabled:bg-surface-200 disabled:text-ink-400 disabled:cursor-not-allowed ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function SecondaryButton({ children, className = '', ...rest }) {
  return (
    <button
      className={`bg-surface-100 hover:bg-surface-200 text-neutral font-semibold text-base rounded-control px-6 py-3 border border-surface-200 transition-colors duration-150 ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function GhostButton({ children, className = '', ...rest }) {
  return (
    <button
      className={`bg-transparent text-primary font-semibold text-base rounded-control px-6 py-3 border border-primary hover:bg-primary-50 transition-colors duration-150 ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function DangerButton({ children, className = '', ...rest }) {
  return (
    <button
      className={`bg-danger hover:bg-red-600 text-white font-semibold text-base rounded-control px-6 py-3 transition-colors duration-150 ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
