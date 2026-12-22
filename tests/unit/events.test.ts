import { describe, expect, it } from 'vitest'
import { groupOverlappingEvents, isEventOnDate } from '@/lib/domain/events'
import type { CalendarEvent } from '@/lib/domain/models'

function timedEvent(id: string, startTime: string, endTime: string): CalendarEvent {
  return {
    id,
    title: id,
    date: '2026-01-01',
    allDay: false,
    startTime,
    endTime,
    timezone: 'America/Mexico_City',
    type: 'personal',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }
}

describe('event date and time helpers', () => {
  it('shows a multi-day event on every covered local date', () => {
    const event: CalendarEvent = {
      ...timedEvent('appointment', '09:00', '10:00'),
      allDay: true,
      startTime: undefined,
      endTime: undefined,
      endDate: '2026-01-03',
    }

    expect(isEventOnDate(event, '2026-01-01')).toBe(true)
    expect(isEventOnDate(event, '2026-01-02')).toBe(true)
    expect(isEventOnDate(event, '2026-01-03')).toBe(true)
    expect(isEventOnDate(event, '2026-01-04')).toBe(false)
  })

  it('keeps a single-day event off the following dates', () => {
    const event = timedEvent('appointment', '09:00', '10:00')

    expect(isEventOnDate(event, '2026-01-01')).toBe(true)
    expect(isEventOnDate(event, '2026-01-02')).toBe(false)
  })

  it('groups overlapping appointments together but keeps adjacent times separate', () => {
    const groups = groupOverlappingEvents([
      timedEvent('primera', '09:00', '10:00'),
      timedEvent('solapada', '09:30', '10:30'),
      timedEvent('siguiente', '10:30', '11:00'),
    ])

    expect(groups).toHaveLength(2)
    expect(groups[0]?.events.map((event) => event.id)).toEqual(['primera', 'solapada'])
    expect(groups[1]?.events.map((event) => event.id)).toEqual(['siguiente'])
  })
})
