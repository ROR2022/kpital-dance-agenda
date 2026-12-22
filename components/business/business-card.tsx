import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { businessContent } from '@/config/business.config'

export function BusinessCard() {
  const hasWebsite = businessContent.links.length > 0
  const website = businessContent.links[0]
  return <section className="business-card" aria-label={`Acerca de ${businessContent.name}`}>
    <Image className="business-card-image" src={businessContent.coverImage} alt="" aria-hidden="true" width={640} height={420} />
    <div className="business-card-shade" aria-hidden="true" />
    <div className="business-mark" aria-hidden="true">{businessContent.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toLowerCase()}</div>
    <div className="business-copy"><span className="eyebrow">UN RECORDATORIO AMABLE</span><h2>{businessContent.name}</h2><p>{businessContent.tagline}</p><span className="business-message">{businessContent.coverMessage}</span></div>
    {hasWebsite && website && <a className="business-link" href={website.href} target="_blank" rel="noopener noreferrer">{website.label}<ArrowUpRight aria-hidden="true" /></a>}
  </section>
}
