'use client'

import { businessConfig } from '@/config/business.config'
import { DexieRepository } from './dexie-repository'
import { MemoryRepository } from './memory-repository'
import type { AgendaRepository } from './repository'

let repository: AgendaRepository | undefined
export function getRepository(): AgendaRepository {
  if (repository) return repository
  const namespace = typeof window === 'undefined' ? businessConfig.namespace : `${window.location.hostname}:${businessConfig.namespace}`
  try {
    repository = typeof indexedDB !== 'undefined' ? new DexieRepository(namespace) : new MemoryRepository()
  } catch {
    repository = new MemoryRepository()
  }
  return repository
}
