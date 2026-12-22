'use client'

import { useCallback, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { getRepository } from '@/lib/data'
import type { CalendarEvent, Category, Note } from '@/lib/domain/models'

const repository = getRepository()

export function useAgendaData() {
  const [revision, setRevision] = useState(0)
  const events = useLiveQuery(() => repository.events.all(), [revision], [] as CalendarEvent[])
  const notes = useLiveQuery(() => repository.notes.all(), [revision], [] as Note[])
  const categories = useLiveQuery(() => repository.categories.all(), [revision], [] as Category[])
  const refresh = useCallback(() => setRevision((current) => current + 1), [])
  return { repository, events: events ?? [], notes: notes ?? [], categories: categories ?? [], refresh }
}
