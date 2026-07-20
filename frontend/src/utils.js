// Traduit les enums backend (anglais, majuscules) vers les clés attendues
// par les composants UI existants (StatusBadge, UrgenceTag), qui utilisent
// des libellés français en minuscules.

export function statusToUi(status) {
  switch (status) {
    case 'PENDING': return 'publiee'
    case 'ACCEPTED': return 'devis_recus'
    case 'IN_PROGRESS': return 'en_cours'
    case 'COMPLETED': return 'completee'
    case 'CANCELLED': return 'annulee'
    default: return 'publiee'
  }
}

export function urgenceToUi(urgence) {
  switch (urgence) {
    case 'URGENT': return 'urgent'
    case 'URGENT_24H': return '24h'
    default: return 'standard'
  }
}

export function statusLabel(status) {
  switch (status) {
    case 'PENDING': return 'Publiée — en attente de réponse'
    case 'ACCEPTED': return 'Acceptée — contactez le prestataire'
    case 'IN_PROGRESS': return 'En cours'
    case 'COMPLETED': return 'Complétée'
    case 'CANCELLED': return 'Annulée'
    default: return status
  }
}

export function formatFcfa(amount) {
  if (!amount && amount !== 0) return '—'
  return `${Number(amount).toLocaleString('fr-FR')} FCFA`
}

// Affiche une distance en mètres sous les 1km (plus lisible : "450 m" plutôt
// que "0.5 km"), sinon en km avec 1 décimale.
export function formatDistance(km) {
  if (km == null) return ''
  if (km < 1) return `${Math.round(km * 1000)} m`
  return `${km.toFixed(1)} km`
}
