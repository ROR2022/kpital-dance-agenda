import { businessContentSchema, businessThemeSchema } from './business.schema'
import contentJson from '@/public/content.json'
import themeJson from './business.config.json'

// Único lugar donde se cargan los datos de un negocio. Para dar de alta un
// cliente nuevo, edita business.config.json (identidad y tema) y
// public/content.json (contenido), y reemplaza las imágenes en public/.
// No hace falta tocar este archivo ni ningún componente.
export const businessContent = businessContentSchema.parse(contentJson)
export const businessConfig = businessThemeSchema.parse(themeJson)

export type BusinessService = (typeof businessContent.services)[number]

function luminance(hex: string) {
  const channels = hex.match(/[a-f\d]{2}/gi)?.map((part) => Number.parseInt(part, 16) / 255) ?? []
  if (channels.length !== 3) throw new Error('El color de marca debe usar formato hexadecimal de seis dígitos.')
  const [red, green, blue] = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

export function readableOn(color: string) {
  const light = '#FFFFFF'
  const dark = businessConfig.ink
  const background = luminance(color)
  const contrast = (candidate: string) => {
    const foreground = luminance(candidate)
    return (Math.max(background, foreground) + 0.05) / (Math.min(background, foreground) + 0.05)
  }
  return contrast(light) >= contrast(dark) ? light : dark
}
