import { z } from 'zod'
import { categorySchema } from '@/lib/domain/models'

const localAssetPath = z.string().regex(/^\/(?!\/)[a-zA-Z0-9/_-]+\.(?:png|jpe?g|webp|avif|svg)$/i, 'Usa una ruta de imagen dentro de public/.')
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Usa un color hexadecimal de seis dígitos, por ejemplo #6B4FA0.')
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Usa solo minúsculas, números y guiones, por ejemplo mi-negocio.')
const httpsUrl = z.string().url().refine((value) => value.startsWith('https://'), 'Usa una URL que empiece con https://.')

// Trata una cadena vacía ("") como si el campo no existiera, para que editar
// el JSON a mano y "borrar" un dato dejando comillas vacías también sea válido.
function optional<T extends z.ZodTypeAny>(schema: T) {
  return z.preprocess((value) => (typeof value === 'string' && value.trim() === '' ? undefined : value), schema.optional())
}

/** Identidad y tema de un negocio: valores fijos que requieren un nuevo deploy para cambiar. */
export const businessThemeSchema = z.object({
  tenantId: slug.max(80),
  namespace: slug.max(80),
  primary: hexColor,
  accent: hexColor,
  background: hexColor,
  ink: hexColor,
  darkBackground: hexColor,
  defaultCategories: z.array(categorySchema).min(1).max(20),
})

export const businessContentSchema = z.object({
  name: z.string().trim().min(1).max(100),
  tagline: z.string().max(200),
  coverMessage: z.string().max(200),
  logo: optional(localAssetPath),
  logoMaskable: optional(localAssetPath),
  coverImage: localAssetPath,
  coverImageAlt: z.string().trim().min(1).max(180),
  links: z.array(z.object({ label: z.string().trim().min(1).max(60), href: httpsUrl })).max(8),
  contact: z.object({
    facebook: optional(httpsUrl),
    instagram: optional(httpsUrl),
    tiktok: optional(httpsUrl),
    whatsapp: optional(z.string().regex(/^\d{10,15}$/, 'Usa solo dígitos con lada de país, sin espacios ni símbolos, por ejemplo 5215512345678.')),
    email: optional(z.string().trim().email('Usa un correo válido, por ejemplo hola@minegocio.com.')),
  }).optional(),
  services: z.array(z.object({ id: z.string().min(1).max(80), name: z.string().trim().min(1).max(100), durationMinutes: z.number().int().positive().optional(), description: z.string().max(300).optional() })).max(100),
  menu: z.array(z.object({ id: z.string().min(1).max(80), name: z.string().trim().min(1).max(100), description: z.string().max(300).optional(), priceLabel: z.string().max(40).optional() })).max(100),
  testimonials: z.array(z.object({ id: z.string().min(1).max(80), name: z.string().trim().min(1).max(100), quote: z.string().trim().min(1).max(500) })).max(100),
})

