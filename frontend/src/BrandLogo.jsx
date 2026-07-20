export function BrandMark({ size = 36, className = '' }) {
  return (
    <span
      className={`inline-flex items-center justify-center flex-shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-full h-full" role="img">
        <rect x="6" y="6" width="52" height="52" rx="14" fill="#FF7A00" />
        <path d="M18 41.5 35.5 24a8.5 8.5 0 0 1 10.9-1.1l-8.3 8.3 4.7 4.7 8.3-8.3A8.5 8.5 0 0 1 50 38.5L32.5 56H18V41.5Z" fill="#FFFFFF" />
        <path d="M13 22.5C19.5 12 34.5 9 45 16.8l-5.2 5.2c-6.8-3.8-15.9-1.5-20.2 5.4L13 22.5Z" fill="#16A34A" />
        <circle cx="24" cy="46" r="3.5" fill="#16A34A" />
      </svg>
    </span>
  )
}

export default function BrandLogo({ dark = false, markSize = 36, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark size={markSize} />
      <span className={`font-extrabold tracking-tight ${dark ? 'text-white' : 'text-ink-900'}`}>EasyJob</span>
    </span>
  )
}
