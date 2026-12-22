import type { CalendarEvent, LocalDate } from './models'

export interface TimedEventGroup {
  id: string
  startTime: string
  endMinute: number
  events: CalendarEvent[]
}

export function isEventOnDate(event: CalendarEvent, date: LocalDate): boolean {
  if (!event.endDate) return event.date === date
  return event.date <= date && event.endDate >= date
}

export function groupOverlappingEvents(events: CalendarEvent[]): TimedEventGroup[] {
  const toMinutes = (time: string | undefined) => {
    if (!time) return 0
    const [hours, minutes] = time.split(':').map(Number)
    return hours * 60 + minutes
  }
  const timedEvents = events
    .filter((event) => !event.allDay)
    .slice()
    .sort((a, b) => (a.startTime ?? '').localeCompare(b.startTime ?? '') || a.title.localeCompare(b.title, 'es-MX'))
  const groups: TimedEventGroup[] = []

  for (const event of timedEvents) {
    const startMinute = toMinutes(event.startTime)
    const endMinute = event.endTime ? toMinutes(event.endTime) : startMinute + 60
    const group = groups.at(-1)

    if (group && startMinute < group.endMinute) {
      group.events.push(event)
      group.endMinute = Math.max(group.endMinute, endMinute)
    } else {
      groups.push({ id: event.id, startTime: event.startTime ?? '', endMinute, events: [event] })
    }
  }

  return groups
}
