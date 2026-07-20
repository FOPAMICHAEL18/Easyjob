import { useEffect, useState } from 'react'
import { Icon } from './Icon.jsx'

// Affiche une image (à terme, vraies photos) avec fallback élégant
// si l'image n'est pas fournie/chargée — jamais de carré gris vide.
export function ImageBox({ src, alt = '', className = '', rounded = 'rounded-card', icon = 'image' }) {
  const [error, setError] = useState(!src)

  useEffect(() => {
    setError(!src)
  }, [src])

  if (error || !src) {
    return (
      <div className={`${className} ${rounded} bg-gradient-to-br from-primary-50 to-surface-100 flex items-center justify-center`}>
        <Icon name={icon} size={28} className="text-primary/40" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`${className} ${rounded} object-cover`}
      onError={() => setError(true)}
    />
  )
}

export function Avatar({ src, alt = '', size = 56, className = '' }) {
  const [error, setError] = useState(!src)
  const style = { width: size, height: size }

  useEffect(() => {
    setError(!src)
  }, [src])

  if (error || !src) {
    const initial = (alt || '?').trim().charAt(0).toUpperCase()
    return (
      <div style={style} className={`rounded-full bg-primary text-white flex items-center justify-center font-bold flex-shrink-0 ${className}`} >
        {initial}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      style={style}
      className={`rounded-full object-cover flex-shrink-0 ${className}`}
      onError={() => setError(true)}
    />
  )
}
