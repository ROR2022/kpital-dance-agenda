import { Mail, MessageCircle, Music2 } from 'lucide-react'
import { businessContent } from '@/config/business.config'

// Glifos genéricos (no son los logotipos oficiales) para Facebook e Instagram, ya que
// lucide-react no incluye íconos de marca. TikTok usa una nota musical como símbolo neutro.
function FacebookGlyph() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.6h2.6l.4-3h-3v-1.9c0-.87.24-1.46 1.5-1.46h1.6V4.33C15.9 4.23 14.98 4.14 13.9 4.14c-2.24 0-3.78 1.37-3.78 3.87v2.3H7.5v3h2.62V21h3.38Z" /></svg>
}
function InstagramGlyph() {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><circle cx="12" cy="12" r="3.8" /><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" /></svg>
}

/** Enlaces de contacto, todos opcionales: cada uno solo se muestra si el dato existe en content.json → contact. */
export function ContactBar() {
  const contact = businessContent.contact
  if (!contact) return null
  const whatsappHref = contact.whatsapp ? `https://wa.me/${contact.whatsapp}` : undefined
  const items = [
    { key: 'facebook', href: contact.facebook, label: 'Facebook', icon: <FacebookGlyph /> },
    { key: 'instagram', href: contact.instagram, label: 'Instagram', icon: <InstagramGlyph /> },
    { key: 'tiktok', href: contact.tiktok, label: 'TikTok', icon: <Music2 aria-hidden="true" /> },
    { key: 'whatsapp', href: whatsappHref, label: 'WhatsApp', icon: <MessageCircle aria-hidden="true" /> },
    { key: 'email', href: contact.email ? `mailto:${contact.email}` : undefined, label: 'Correo', icon: <Mail aria-hidden="true" /> },
  ].filter((item): item is typeof item & { href: string } => Boolean(item.href))

  if (items.length === 0) return null

  return <div className="contact-bar" aria-label="Contacto">
    {items.map((item) => <a key={item.key} href={item.href} target={item.key === 'email' ? undefined : '_blank'} rel="noopener noreferrer" aria-label={item.label} title={item.label}>{item.icon}</a>)}
  </div>
}
