import type { MetadataRoute } from 'next'
import { businessConfig, businessContent } from '@/config/business.config'
import { interfaceContent } from '@/config/content'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  const appIcon = businessContent.logo ?? '/icon.svg'
  const iconType = appIcon.endsWith('.svg') ? 'image/svg+xml' : appIcon.endsWith('.jpg') || appIcon.endsWith('.jpeg') ? 'image/jpeg' : 'image/png'
  const icons: MetadataRoute.Manifest['icons'] = [{ src: appIcon, sizes: 'any', type: iconType, purpose: 'any' }]
  if (businessContent.logoMaskable) icons.push({ src: businessContent.logoMaskable, sizes: '512x512', type: 'image/png', purpose: 'maskable' })

  return {
    name: `${businessContent.name} · ${interfaceContent.app.metadataSuffix}`,
    short_name: businessContent.name,
    description: `${businessContent.tagline} ${interfaceContent.app.metadataDescription}`,
    start_url: '/?view=month',
    scope: '/',
    display: 'standalone',
    background_color: businessConfig.background,
    theme_color: businessConfig.primary,
    icons,
  }
}
