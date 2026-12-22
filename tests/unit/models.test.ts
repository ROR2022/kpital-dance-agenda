import { describe, expect, it } from 'vitest'
import { calendarEventSchema, noteSchema, dayMarkSchema } from '@/lib/domain/models'

const validEvent = {
  id: 'event-1',
  title: 'Consulta inicial',
  date: '2026-06-15',
  allDay: false,
  startTime: '09:00',
  endTime: '10:00',
  timezone: 'America/Mexico_City',
  type: 'business' as const,
  status: 'confirmed' as const,
  createdAt: '2026-06-01T12:00:00.000Z',
  updatedAt: '2026-06-01T12:00:00.000Z',
}

describe('domain validation', () => {
  it('accepts a valid business event with a local date and IANA timezone', () => {
    expect(calendarEventSchema.safeParse(validEvent).success).toBe(true)
  })

  it('rejects invalid dates, non-IANA zones, and reversed same-day times', () => {
    expect(calendarEventSchema.safeParse({ ...validEvent, date: '2026-02-30' }).success).toBe(false)
    expect(calendarEventSchema.safeParse({ ...validEvent, timezone: 'Not/AZone' }).success).toBe(false)
    expect(calendarEventSchema.safeParse({ ...validEvent, startTime: '11:00', endTime: '10:00' }).success).toBe(false)
  })

  it('requires time bounds unless an event is all-day', () => {
    expect(calendarEventSchema.safeParse({ ...validEvent, startTime: undefined, endTime: undefined }).success).toBe(false)
    expect(calendarEventSchema.safeParse({ ...validEvent, allDay: true, startTime: undefined, endTime: undefined }).success).toBe(true)
  })

  it('keeps business status off personal events', () => {
    expect(calendarEventSchema.safeParse({ ...validEvent, type: 'personal' }).success).toBe(false)
    expect(calendarEventSchema.safeParse({ ...validEvent, type: 'personal', status: undefined }).success).toBe(true)
  })

  it('validates notes and single-day marks before persistence', () => {
    const note = { id: 'note-1', title: 'Pendiente', body: '', pinned: false, createdAt: '2026-06-01T12:00:00.000Z', updatedAt: '2026-06-01T12:00:00.000Z' }
    expect(noteSchema.safeParse(note).success).toBe(true)
    expect(noteSchema.safeParse({ ...note, checklist: [{ id: 'item-1', text: '', done: false }] }).success).toBe(false)
    expect(dayMarkSchema.safeParse({ id: 'mark-1', date: '2026-06-15', stickerId: 'flower' }).success).toBe(true)
  })
})
