import { describe, it, expect } from 'vitest'
import { statusToUi, urgenceToUi, statusLabel, formatFcfa, formatDistance } from './utils.js'

// Tests unitaires purs sur les fonctions de mapping backend -> UI.
// Ce sont des fonctions critiques : une erreur ici affiche un mauvais badge
// de statut à l'utilisateur sans qu'aucune erreur ne remonte visuellement.
describe('statusToUi', () => {
  it('traduit chaque statut backend connu', () => {
    expect(statusToUi('PENDING')).toBe('publiee')
    expect(statusToUi('ACCEPTED')).toBe('devis_recus')
    expect(statusToUi('IN_PROGRESS')).toBe('en_cours')
    expect(statusToUi('COMPLETED')).toBe('completee')
    expect(statusToUi('CANCELLED')).toBe('annulee')
  })

  it('retombe sur "publiee" pour un statut inconnu (ne doit jamais planter l\'UI)', () => {
    expect(statusToUi('UN_STATUT_QUI_N_EXISTE_PAS')).toBe('publiee')
    expect(statusToUi(undefined)).toBe('publiee')
  })
})

describe('urgenceToUi', () => {
  it('traduit chaque niveau d\'urgence backend', () => {
    expect(urgenceToUi('URGENT')).toBe('urgent')
    expect(urgenceToUi('URGENT_24H')).toBe('24h')
    expect(urgenceToUi('STANDARD')).toBe('standard')
  })

  it('retombe sur "standard" par défaut', () => {
    expect(urgenceToUi(undefined)).toBe('standard')
  })
})

describe('formatFcfa', () => {
  // Intl.NumberFormat/toLocaleString('fr-FR') utilise une espace insécable
  // fine (U+202F) comme séparateur de milliers, pas une espace classique :
  // on normalise avant de comparer pour ne pas dépendre de ce détail d'ICU.
  const normalize = (s) => s.replace(/\s/g, ' ')

  it('formate un montant avec le séparateur de milliers français', () => {
    expect(normalize(formatFcfa(15000))).toBe('15 000 FCFA')
  })

  it('gère explicitement zéro (piège classique : 0 est falsy en JS)', () => {
    expect(formatFcfa(0)).toBe('0 FCFA')
  })

  it('affiche un tiret quand le montant est absent', () => {
    expect(formatFcfa(null)).toBe('—')
    expect(formatFcfa(undefined)).toBe('—')
  })
})

describe('statusLabel', () => {
  it('retourne un libellé explicite pour chaque statut', () => {
    expect(statusLabel('PENDING')).toContain('attente')
    expect(statusLabel('COMPLETED')).toBe('Complétée')
  })
})

describe('formatDistance', () => {
  it('affiche en mètres sous 1km (plus lisible que "0.5 km")', () => {
    expect(formatDistance(0.45)).toBe('450 m')
  })

  it('affiche en km avec 1 décimale au-delà de 1km', () => {
    expect(formatDistance(3.456)).toBe('3.5 km')
  })

  it('retourne une chaîne vide quand la distance est absente (pas de pin GPS)', () => {
    expect(formatDistance(null)).toBe('')
    expect(formatDistance(undefined)).toBe('')
  })

  it('gère explicitement zéro (piège classique : 0 est falsy en JS)', () => {
    expect(formatDistance(0)).toBe('0 m')
  })
})
