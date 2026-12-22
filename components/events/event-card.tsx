'use client'

import type { CSSProperties } from 'react'
import { Clock3, MapPin } from 'lucide-react'
import { interfaceContent as copy } from '@/config/content'
import type { CalendarEvent, Category } from '@/lib/domain/models'

interface Props {
  event: CalendarEvent
  category?: Category
  onEdit: (event: CalendarEvent) => void
  compact?: boolean
}

const statusText: Record<NonNullable<CalendarEvent['status']>, string> = {
  requested: copy.calendar.status.requested,
  confirmed: copy.calendar.status.confirmed,
  completed: copy.calendar.status.completed,
  cancelled: copy.calendar.status.cancelled,
}

export function EventCard({ event, category, onEdit, compact = false }: Props) {
  const kindLabel = event.type === 'business' ? copy.filters.business : copy.filters.personal
  const time = event.allDay ? copy.calendar.allDay : event.startTime
  const label = `${copy.event.edit}: ${event.title}, ${kindLabel}${event.status ? `, ${statusText[event.status]}` : ''}`
  const eventStyle = { '--event-color': category?.color ?? 'var(--brand)' } as CSSProperties

  if (compact) return <button type="button" className={`side-event ${event.type}`} onClick={() => onEdit(event)} aria-label={label} style={eventStyle}>
    <span className={`side-event-dot ${event.type}`} aria-hidden="true" />
    <span className="side-event-copy"><strong>{event.title}</strong><small>{kindLabel}{time ? ` · ${time}` : ''}</small></span>
    <span className="side-event-category">{category?.name ?? kindLabel}</span>
  </button>

  return <button type="button" className={`day-event-card ${event.type} ${event.status ?? ''}`} onClick={() => onEdit(event)} aria-label={label} style={eventStyle}>
    <span className="event-copy"><span className="event-title-line"><strong>{event.title}</strong><span className="event-kind-tag">{kindLabel}</span>{category && <span className="category-tag" style={{ color: category.color }}>{category.name}</span>}{event.status && <span className={`status-tag ${event.status}`}>{statusText[event.status]}</span>}</span>
      {event.location && <span className="event-subline"><MapPin aria-hidden="true" />{event.location}</span>}
      {event.notes && <span className="event-note-preview">{event.notes}</span>}
      {event.serviceId && <span className="event-subline"><Clock3 aria-hidden="true" />{event.serviceId}</span>}
    </span>
    {event.endTime && <span className="event-end-time font-mono">{copy.event.until} {event.endTime}</span>}
  </button>
}
