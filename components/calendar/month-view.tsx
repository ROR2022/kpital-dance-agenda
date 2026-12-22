'use client'

import { useEffect, useRef } from 'react'
import { addDays, format, isSameDay, isSameMonth } from 'date-fns'
import { es } from 'date-fns/locale'
import { Plus } from 'lucide-react'
import { interfaceContent as copy } from '@/config/content'
import { formatLocalDate, getToday, parseLocalDate } from '@/lib/dates'
import { isEventOnDate } from '@/lib/domain/events'
import type { CalendarEvent, Category, LocalDate } from '@/lib/domain/models'

interface Props { days: Date[]; selectedDate: LocalDate; visibleMonth: LocalDate; events: CalendarEvent[]; categories: Category[]; onSelectDate: (date: LocalDate) => void; onCreate: (date: LocalDate) => void }

export function MonthView({ days, selectedDate, visibleMonth, events, categories, onSelectDate, onCreate }: Props) {
  const selectedMonth = parseLocalDate(visibleMonth) ?? new Date()
  const today = getToday()
  const dayButtons = useRef(new Map<LocalDate, HTMLButtonElement>())
  const focusAfterKeyboardMove = useRef(false)
  const visibleMonthLabel = format(selectedMonth, 'MMMM yyyy', { locale: es })
  const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, index) => days.slice(index * 7, index * 7 + 7))
  const categoryById = new Map(categories.map((category) => [category.id, category]))

  useEffect(() => {
    if (!focusAfterKeyboardMove.current) return
    focusAfterKeyboardMove.current = false
    dayButtons.current.get(selectedDate)?.focus({ preventScroll: true })
  }, [selectedDate])

  const onDayKeyDown = (keyboardEvent: React.KeyboardEvent<HTMLButtonElement>, day: Date) => {
    const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    let nextDate: Date | null = null
    if (offsets[keyboardEvent.key] !== undefined) nextDate = addDays(day, offsets[keyboardEvent.key])
    else if (keyboardEvent.key === 'Home' || keyboardEvent.key === 'End') {
      const weekday = (day.getDay() + 6) % 7
      nextDate = addDays(day, keyboardEvent.key === 'Home' ? -weekday : 6 - weekday)
    }
    if (!nextDate) return
    keyboardEvent.preventDefault()
    focusAfterKeyboardMove.current = true
    onSelectDate(formatLocalDate(nextDate))
  }

  return <div className="month-shell">
    <div className="weekday-row" role="row">{copy.calendar.weekdays.map((name, index) => <div className="weekday-label" role="columnheader" key={name}><span className="weekday-wide">{copy.calendar.weekdaysFull[index]}</span><span className="weekday-short">{name}</span></div>)}</div>
    <div className="month-grid" role="grid" aria-label={`${copy.navigation.calendar} ${visibleMonthLabel}`}>
      {weeks.map((week) => <div className="month-week" role="row" key={formatLocalDate(week[0])}>{week.map((day) => {
        const date = formatLocalDate(day)
        const dayEvents = events.filter((calendarEvent) => isEventOnDate(calendarEvent, date)).sort((a, b) => (a.startTime ?? '').localeCompare(b.startTime ?? '') || a.title.localeCompare(b.title, 'es-MX'))
        const selected = date === selectedDate
        const dayDescription = `${format(day, 'EEEE d MMMM yyyy', { locale: es })}${isSameDay(day, parseLocalDate(today) ?? new Date()) ? `, ${copy.calendar.today}` : ''}${dayEvents.length ? `, ${dayEvents.length} ${dayEvents.length === 1 ? copy.calendar.event : copy.calendar.events}: ${dayEvents.map((item) => item.title).join(', ')}` : `, ${copy.calendar.noEvents}`}`
        return <div className="day-cell-wrap" role="gridcell" key={date} aria-selected={selected}>
          <button ref={(element) => { if (element) dayButtons.current.set(date, element); else dayButtons.current.delete(date) }} type="button" tabIndex={selected ? 0 : -1} data-date={date} className={`day-cell ${isSameMonth(day, selectedMonth) ? '' : 'outside'} ${selected ? 'selected' : ''}`} onClick={() => onSelectDate(date)} onKeyDown={(keyboardEvent) => onDayKeyDown(keyboardEvent, day)} aria-label={dayDescription}>
            <span className={`day-number ${date === today ? 'today' : ''}`}>{format(day, 'd')}</span>
            <span className="cell-events">{dayEvents.slice(0, 3).map((calendarEvent) => {
              const category = calendarEvent.categoryId ? categoryById.get(calendarEvent.categoryId) : undefined
              return <span key={calendarEvent.id} title={`${calendarEvent.title}${!calendarEvent.allDay && calendarEvent.startTime ? `, ${calendarEvent.startTime}` : ''}`} className={`calendar-event-pill ${calendarEvent.type} ${calendarEvent.status ?? ''}`}><span className="event-dot" style={category ? { backgroundColor: category.color } : undefined} /><span className="event-kind-tag">{calendarEvent.type === 'business' ? copy.filters.business : copy.filters.personal}</span><span className="event-time-label">{calendarEvent.allDay ? '' : calendarEvent.startTime ? `${calendarEvent.startTime} ` : ''}</span><span className="event-label-text">{calendarEvent.title}</span></span>
            })}{dayEvents.length > 3 && <span className="more-events">+{dayEvents.length - 3} {copy.calendar.more}</span>}</span>
            <span className="cell-mobile-dots" aria-hidden="true">{dayEvents.slice(0, 3).map((calendarEvent) => <i key={calendarEvent.id} className={`mobile-dot ${calendarEvent.type}`} style={calendarEvent.categoryId && categoryById.has(calendarEvent.categoryId) ? { backgroundColor: categoryById.get(calendarEvent.categoryId)?.color } : undefined} />)}{dayEvents.length > 3 && <span className="mobile-dot-count">+{dayEvents.length - 3}</span>}</span>
          </button>
          <button type="button" className="cell-add" onClick={() => onCreate(date)} aria-label={`${copy.calendar.addOnDate} ${format(day, 'd MMMM', { locale: es })}`}><Plus /></button>
        </div>
      })}</div>)}
    </div>
  </div>
}
