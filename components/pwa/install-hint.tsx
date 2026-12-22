'use client'

import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import { interfaceContent as copy } from '@/config/content'

type InstallPromptEvent = Event & { prompt: () => Promise<void> }

function isStandalone() {
  if (typeof window === 'undefined') return false
  const nav = window.navigator as Navigator & { standalone?: boolean }
  return window.matchMedia?.('(display-mode: standalone)').matches || nav.standalone === true
}

function isIOS() {
  if (typeof window === 'undefined') return false
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent)
}

export function InstallHint() {
  const [deferred, setDeferred] = useState<InstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(false)
  const [showIosHint, setShowIosHint] = useState(false)
  const [standalone, setStandalone] = useState(false)
  const [iosDevice, setIosDevice] = useState(false)

  useEffect(() => {
    setStandalone(isStandalone())
    setIosDevice(isIOS())
    const onBeforeInstallPrompt = (event: Event) => { event.preventDefault(); setDeferred(event as InstallPromptEvent) }
    const onAppInstalled = () => { setInstalled(true); setDeferred(null) }
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onAppInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
      window.removeEventListener('appinstalled', onAppInstalled)
    }
  }, [])

  if (installed || standalone) return null
  if (!deferred && !iosDevice) return null

  const handleClick = async () => {
    if (deferred) {
      await deferred.prompt()
      setDeferred(null)
      return
    }
    setShowIosHint(true)
  }

  return <div className="install-hint">
    <button type="button" className="install-link" onClick={handleClick}><Download aria-hidden="true" />{copy.install.label}</button>
    {showIosHint && <div className="install-ios-hint" role="status">
      <span>{copy.install.iosHint}</span>
      <button type="button" aria-label={copy.install.iosHintClose} onClick={() => setShowIosHint(false)}><X aria-hidden="true" /></button>
    </div>}
  </div>
}
