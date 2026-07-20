// Icônes SVG custom — trait 2px, style cohérent (remplace emojis selon easyjob.md)
export function Icon({ name, size = 20, className = '', strokeWidth = 2 }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className
  }

  switch (name) {
    case 'wrench':
      return <svg {...props}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
    case 'bolt':
      return <svg {...props}><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg>
    case 'broom':
      return <svg {...props}><path d="M3 21l4-4M19 3l-9 9M14.5 7.5 19 3M2 22l5-1 1-5-5 1-1 5z"/><path d="M9.5 12.5 17 5"/></svg>
    case 'hammer':
      return <svg {...props}><path d="M15 12l-8.5 8.5a1.5 1.5 0 1 1-2-2L13 10"/><path d="M13 6l5-2 2 2-2 5-3-1z"/><path d="M16 9l3 3"/></svg>
    case 'palette':
      return <svg {...props}><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.67-.76 1.67-1.69 0-.44-.17-.84-.45-1.14-.27-.3-.44-.7-.44-1.13 0-.94.76-1.7 1.7-1.7H17c2.76 0 5-2.24 5-5C22 6 17.5 2 12 2z"/></svg>
    case 'tv':
      return <svg {...props}><rect x="3" y="5" width="18" height="13" rx="2"/><path d="M9 21h6M12 18v3"/></svg>
    case 'needle':
      return <svg {...props}><path d="M19 5 7 17"/><circle cx="20" cy="4" r="1.5"/><path d="M3 21l3-1 1-3-4 4z"/><path d="M11 13l3 3"/></svg>
    case 'leaf':
      return <svg {...props}><path d="M11 20A7 7 0 0 1 4 13c0-5 5-10 13-11 0 8-3 13-6 16-.7.7-1.5 1.3-2.3 1.8z"/><path d="M4 13c4 0 7 2 7 7"/></svg>
    case 'box':
      return <svg {...props}><path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>
    case 'brick':
      return <svg {...props}><rect x="3" y="4" width="8" height="6"/><rect x="13" y="4" width="8" height="6"/><rect x="7" y="14" width="8" height="6"/><rect x="3" y="14" width="2" height="6"/><rect x="19" y="14" width="2" height="6"/></svg>
    case 'search':
      return <svg {...props}><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
    case 'home':
      return <svg {...props}><path d="m3 11 9-8 9 8"/><path d="M5 10v10a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V10"/></svg>
    case 'compass':
      return <svg {...props}><circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/></svg>
    case 'list':
      return <svg {...props}><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/></svg>
    case 'message':
      return <svg {...props}><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
    case 'user':
      return <svg {...props}><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 14 0v1"/></svg>
    case 'star':
      return <svg {...props} fill="currentColor" stroke="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>
    case 'starOutline':
      return <svg {...props}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>
    case 'check':
      return <svg {...props}><path d="M20 6 9 17l-5-5"/></svg>
    case 'checkCircle':
      return <svg {...props}><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
    case 'circle':
      return <svg {...props}><circle cx="12" cy="12" r="10"/></svg>
    case 'x':
      return <svg {...props}><path d="M18 6 6 18M6 6l12 12"/></svg>
    case 'chevronLeft':
      return <svg {...props}><path d="m15 18-6-6 6-6"/></svg>
    case 'chevronRight':
      return <svg {...props}><path d="m9 18 6-6-6-6"/></svg>
    case 'chevronDown':
      return <svg {...props}><path d="m6 9 6 6 6-6"/></svg>
    case 'mapPin':
      return <svg {...props}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>
    case 'clock':
      return <svg {...props}><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
    case 'shield':
      return <svg {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
    case 'camera':
      return <svg {...props}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
    case 'phone':
      return <svg {...props}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
    case 'flag':
      return <svg {...props}><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22V15"/></svg>
    case 'share':
      return <svg {...props}><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5 15.4 17.5M15.4 6.5 8.6 10.5"/></svg>
    case 'heart':
      return <svg {...props}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>
    case 'plus':
      return <svg {...props}><path d="M12 5v14M5 12h14"/></svg>
    case 'filter':
      return <svg {...props}><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/></svg>
    case 'image':
      return <svg {...props}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>
    case 'logout':
      return <svg {...props}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>
    case 'send':
      return <svg {...props}><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
    case 'bell':
      return <svg {...props}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
    case 'calendar':
      return <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
    case 'sliders':
      return <svg {...props}><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/></svg>
    case 'gps':
      return <svg {...props}><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>
    case 'alert':
      return <svg {...props}><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/></svg>
    case 'eye':
      return <svg {...props}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>
    case 'trend':
      return <svg {...props}><path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>
    case 'edit':
      return <svg {...props}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
    case 'trash':
      return <svg {...props}><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6"/></svg>
    case 'arrowRight':
      return <svg {...props}><path d="M5 12h14M12 5l7 7-7 7"/></svg>
    case 'sparkle':
      return <svg {...props}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/></svg>
    case 'whatsapp':
      return <svg {...props} fill="currentColor" stroke="none" viewBox="0 0 24 24"><path d="M17.6 6.32A8.86 8.86 0 0 0 12.05 4a8.86 8.86 0 0 0-7.67 13.27L3 21l3.84-1.34a8.86 8.86 0 0 0 5.21 1.66h0a8.86 8.86 0 0 0 8.86-8.85 8.84 8.84 0 0 0-2.65-6.31zM12.05 19.9h0a7.34 7.34 0 0 1-4.46-1.52l-.32-.19-2.27.79.76-2.21-.21-.34a7.4 7.4 0 0 1-1.13-3.93A7.41 7.41 0 0 1 19 12.5a7.36 7.36 0 0 1-6.95 7.4zm4.06-5.54c-.22-.11-1.31-.65-1.52-.72-.2-.07-.35-.11-.5.11-.15.21-.57.72-.7.87-.13.15-.26.16-.48.05-.65-.32-1.27-.71-1.84-1.16-.5-.41-1.01-.94-1.43-1.5-.13-.18-.02-.36.07-.49.1-.13.22-.29.32-.43.1-.14.13-.24.2-.4.06-.16.03-.29-.04-.4-.07-.1-.42-1.02-.58-1.4-.15-.36-.31-.31-.43-.32-.11 0-.24-.01-.37-.01-.13 0-.34.05-.52.25-.18.21-.69.68-.69 1.65s.7 1.92.8 2.06c.1.13 1.39 2.13 3.41 2.9 1.69.65 2.04.52 2.41.49.37-.04 1.21-.49 1.39-.97.17-.47.17-.88.12-.97-.06-.08-.21-.13-.43-.24z"/></svg>
    default:
      return null
  }
}

export const CATEGORY_ICON_BG = {
  plomberie: 'bg-blue-50 text-primary',
  electricite: 'bg-amber-50 text-secondary',
  nettoyage: 'bg-emerald-50 text-success',
  menuiserie: 'bg-orange-50 text-secondary',
  peinture: 'bg-purple-50 text-purple-600',
  electromenager: 'bg-sky-50 text-info',
  couture: 'bg-pink-50 text-pink-600',
  jardinage: 'bg-green-50 text-success',
  demenagement: 'bg-yellow-50 text-warning',
  maconnerie: 'bg-stone-100 text-ink-600'
}
