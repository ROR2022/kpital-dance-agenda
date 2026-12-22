'use client'

import { useEffect, useState } from 'react'

export function InstallHint() {
  const [available, setAvailable] = useState(false)
  const [deferred, setDeferred] = useState<Event | null>(null)
  useEffect(() => {
    const listener = (event: Event) => { event.preventDefault(); setDeferred(event); setAvailable(true) }
    window.addEventListener('beforeinstallprompt', listener)
    return () => window.removeEventListener('beforeinstallprompt', listener)
  }, [])
  if (!available || !deferred) return null
  return <button type="button" className="install-link" onClick={async () => { const promptEvent = deferred as Event & { prompt: () => Promise<void> }; await promptEvent.prompt(); setAvailable(false); setDeferred(null) }}>Instalar en este dispositivo <span aria-hidden="true">↗</span></button>
}
