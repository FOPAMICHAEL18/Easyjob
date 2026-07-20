import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { UrgenceTag, StatusBadge, Badge, StarRating } from './UI.jsx'

describe('<StarRating />', () => {
  it('affiche la valeur formatée à 1 décimale', () => {
    render(<StarRating value={4.78} />)
    expect(screen.getByText('4.8')).toBeInTheDocument()
  })

  it("affiche le nombre d'avis quand count est fourni", () => {
    render(<StarRating value={4.5} count={23} />)
    expect(screen.getByText('· 23 avis')).toBeInTheDocument()
  })

  it('masque la valeur numérique quand showValue est false', () => {
    render(<StarRating value={4.5} showValue={false} />)
    expect(screen.queryByText('4.5')).not.toBeInTheDocument()
  })
})

// Tests de composants (React Testing Library) : on vérifie ce que l'utilisateur
// voit réellement à l'écran, pas les détails d'implémentation internes.

describe('<UrgenceTag />', () => {
  it('affiche "URGENT" pour une urgence critique', () => {
    render(<UrgenceTag urgence="urgent" />)
    expect(screen.getByText('URGENT')).toBeInTheDocument()
  })

  it('affiche "24h" pour une urgence modérée', () => {
    render(<UrgenceTag urgence="24h" />)
    expect(screen.getByText('24h')).toBeInTheDocument()
  })

  it('retombe sur "Standard" si la valeur est inconnue (jamais de badge vide)', () => {
    render(<UrgenceTag urgence="valeur-inexistante" />)
    expect(screen.getByText('Standard')).toBeInTheDocument()
  })
})

describe('<StatusBadge />', () => {
  it('affiche le bon libellé pour chaque statut de demande', () => {
    const { rerender } = render(<StatusBadge status="publiee" />)
    expect(screen.getByText('Publiée')).toBeInTheDocument()

    rerender(<StatusBadge status="completee" />)
    expect(screen.getByText('Complétée')).toBeInTheDocument()

    rerender(<StatusBadge status="annulee" />)
    expect(screen.getByText('Annulée')).toBeInTheDocument()
  })
})

describe('<Badge />', () => {
  it('affiche le libellé "Vérifié" pour le badge verifie', () => {
    render(<Badge type="verifie" />)
    expect(screen.getByText('Vérifié')).toBeInTheDocument()
  })

  it('affiche le libellé "Top-noté" pour le badge top-note', () => {
    render(<Badge type="top-note" />)
    expect(screen.getByText('Top-noté')).toBeInTheDocument()
  })

  it("ne rend rien pour un type de badge inconnu (pas de crash)", () => {
    const { container } = render(<Badge type="badge-inexistant" />)
    expect(container).toBeEmptyDOMElement()
  })
})
