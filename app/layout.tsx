import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Figtree } from 'next/font/google'
import './globals.css'
import { businessConfig, businessContent } from '@/config/business.config'
import { interfaceContent } from '@/config/content'

const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree' })
const bricolage = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage' })

export const metadata: Metadata = {
  title: `${businessContent.name} · ${interfaceContent.app.metadataSuffix}`,
  description: `${businessContent.tagline} ${interfaceContent.app.metadataDescription}`,
  applicationName: `${businessContent.name} ${interfaceContent.app.metadataSuffix}`,
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: businessContent.name, statusBarStyle: 'default' },
}

export const viewport: Viewport = {
  themeColor: businessConfig.primary,
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es" className="bg-background"><body className={`${figtree.variable} ${bricolage.variable} font-sans antialiased`}>{children}</body></html>
}
