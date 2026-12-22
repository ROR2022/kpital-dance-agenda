import { MessageCircle } from 'lucide-react'
import { studioPromo } from '@/config/studio'

/** Link discreto de la agencia en el footer, fijo para toda copia de la plantilla (ver config/studio.ts). */
export function StudioPromo() {
  const href = `https://wa.me/${studioPromo.whatsappNumber}?text=${encodeURIComponent(studioPromo.whatsappMessage)}`
  return <a className="studio-promo" href={href} target="_blank" rel="noopener noreferrer">
    <MessageCircle aria-hidden="true" />
    <span>{studioPromo.text} <strong>{studioPromo.cta}</strong></span>
  </a>
}
