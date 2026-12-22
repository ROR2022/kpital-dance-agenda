import { describe, expect, it } from 'vitest'
import { businessContentSchema } from '@/config/business.schema'

const baseContent = {
  name: 'Negocio de prueba',
  tagline: 'Tagline',
  coverMessage: 'Mensaje',
  coverImage: '/portada.png',
  coverImageAlt: 'alt',
  links: [],
  services: [],
  menu: [],
  testimonials: [],
}

describe('businessContentSchema optional fields', () => {
  it('treats an empty string as an absent optional field', () => {
    const result = businessContentSchema.safeParse({ ...baseContent, logo: '', contact: { facebook: '', instagram: '', whatsapp: '', email: '' } })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.logo).toBeUndefined()
      expect(result.data.contact?.facebook).toBeUndefined()
      expect(result.data.contact?.instagram).toBeUndefined()
    }
  })

  it('still rejects a malformed, non-empty value', () => {
    const result = businessContentSchema.safeParse({ ...baseContent, contact: { instagram: 'not-a-url' } })
    expect(result.success).toBe(false)
  })

  it('accepts a valid https url', () => {
    const result = businessContentSchema.safeParse({ ...baseContent, contact: { instagram: 'https://www.instagram.com/kpitaldance' } })
    expect(result.success).toBe(true)
  })
})
