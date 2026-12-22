'use client'

import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { CalendarDays, Clock3 } from 'lucide-react'
import { interfaceContent as copy } from '@/config/content'
import { parseLocalDate, timeLabel } from '@/lib/dates'
import { groupOverlappingEvents, isEventOnDate } from '@/lib/domain/events'
import { EventCard } from '@/components/events/event-card'
import type { CalendarEvent, Category, LocalDate } from '@/lib/domain/models'

interface Props { date: LocalDate; events: CalendarEvent[]; categories: Category[]; onEdit: (event: CalendarEvent) => void }

export function DayView({ date, events, categories, onEdit }: Props) {
  const dateValue = parseLocalDate(date) ?? new Date()
  const categoryById = new Map(categories.map((category) => [category.id, category]))
  const dayEvents = events.filter((event) => isEventOnDate(event, date))
  const allDayEvents = dayEvents.filter((event) => event.allDay)
  const timedGroups = groupOverlappingEvents(dayEvents)

  return <section className="day-view" aria-label={`${copy.calendar.agendaFor} ${format(dateValue, 'd MMMM yyyy', { locale: es })}`}>
    <div className="day-view-heading"><div><span className="eyebrow">{copy.calendar.dayHeading}</span><h2>{format(dateValue, 'EEEE d MMMM', { locale: es })}</h2></div><span className="day-count">{dayEvents.length} {dayEvents.length === 1 ? copy.calendar.event : copy.calendar.events}</span></div>
    {events.length === 0 ? <div className="empty-day"><CalendarDays className="empty-day-icon" aria-hidden="true" /><h3>{copy.calendar.emptyTitle}</h3><p>{copy.calendar.emptyDescription}</p></div> : <div className="day-event-list">
      {allDayEvents.length > 0 && <section className="time-group" aria-label={copy.calendar.allDay}><div className="time-group-heading">{copy.calendar.allDay}</div><div className="time-group-events">{allDayEvents.map((event) => <EventCard key={event.id} event={event} category={event.categoryId ? categoryById.get(event.categoryId) : undefined} onEdit={onEdit} />)}</div></section>}
      {timedGroups.map((group) => {
        const label = timeLabel(group.startTime)
        return <section className="time-group" key={group.id} aria-label={`${copy.calendar.eventsAt} ${label}`}><div className="time-group-heading"><Clock3 aria-hidden="true" /><span className="font-mono">{label}</span></div><div className="time-group-events">{group.events.map((event) => <EventCard key={event.id} event={event} category={event.categoryId ? categoryById.get(event.categoryId) : undefined} onEdit={onEdit} />)}</div></section>
      })}
    </div>}
  </section>
}
