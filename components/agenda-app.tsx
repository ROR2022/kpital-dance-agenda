'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'motion/react'
import { addDays, addMonths, format, subMonths } from 'date-fns'
import { es } from 'date-fns/locale'
import { BookOpenText, CalendarDays, ChevronLeft, ChevronRight, Clock3, LockKeyhole, Moon, Plus, Search, Sun, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { isEventOnDate } from '@/lib/domain/events'
import { MonthView } from '@/components/calendar/month-view'
import { DayView } from '@/components/calendar/day-view'
import { EventDialog } from '@/components/events/event-dialog'
import { NotesPanel } from '@/components/notes/notes-panel'
import { BusinessCard } from '@/components/business/business-card'
import { MonthCover } from '@/components/business/month-cover'
import { ContactBar } from '@/components/business/contact-bar'
import { StudioPromo } from '@/components/studio-promo'
import { InstallHint } from '@/components/pwa/install-hint'
import { getToday, isValidLocalDate, formatLocalDate, parseLocalDate, monthDays } from '@/lib/dates'
import { useAgendaData } from '@/hooks/use-agenda-data'
import { businessConfig, businessContent, readableOn } from '@/config/business.config'
import { interfaceContent as copy } from '@/config/content'
import { calendarEventSchema, noteSchema, type CalendarEvent, type LocalDate, type Note } from '@/lib/domain/models'

type CalendarMode = 'month' | 'day'
type FilterType = 'all' | 'personal' | 'business'

function readPreference(key: string) {
  try { return window.localStorage.getItem(key) } catch { return null }
}

function writePreference(key: string, value: string) {
  try { window.localStorage.setItem(key, value) } catch { /* Preferences are optional when storage is unavailable. */ }
}

export function AgendaApp() {
  const { repository, events, notes, categories, refresh } = useAgendaData()
  const today = getToday()
  const [selectedDate, setSelectedDate] = useState<LocalDate>(today)
  const [mode, setMode] = useState<CalendarMode>('month')
  const [filter, setFilter] = useState<FilterType>('all')
  const [search, setSearch] = useState('')
  const [dialog, setDialog] = useState<{ open: boolean; event?: CalendarEvent }>({ open: false })
  const [notesOpen, setNotesOpen] = useState(false)
  const [deleted, setDeleted] = useState<CalendarEvent | null>(null)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [hydrated, setHydrated] = useState(false)
  const prefersReducedMotion = useReducedMotion()

  const visibleDate = useMemo(() => parseLocalDate(selectedDate) ?? new Date(), [selectedDate])
  const days = useMemo(() => monthDays(selectedDate), [selectedDate])
  const filteredEvents = useMemo(() => events.filter((event) =>
    (filter === 'all' || event.type === filter) &&
    (!search.trim() || `${event.title} ${event.location ?? ''} ${event.notes ?? ''}`.toLocaleLowerCase('es-MX').includes(search.trim().toLocaleLowerCase('es-MX'))),
  ), [events, filter, search])
  const selectedEvents = useMemo(() => filteredEvents.filter((event) => isEventOnDate(event, selectedDate)), [filteredEvents, selectedDate])

  useEffect(() => {
    const syncLocation = (replace: boolean) => {
      const params = new URLSearchParams(window.location.search)
      const rawDate = params.get('date')
      const rawView = params.get('view')
      const hasRouteState = params.has('date') || params.has('view')
      const validDate = isValidLocalDate(rawDate)
      const validView = rawView === null || rawView === 'month' || rawView === 'day'
      const invalidRouteState = hasRouteState && (!validDate || !validView)
      const nextDate: LocalDate = invalidRouteState ? today : validDate ? rawDate : today
      const savedView = readPreference('agenda-last-view')
      const nextMode: CalendarMode = invalidRouteState ? 'month' : hasRouteState ? rawView === 'day' ? 'day' : 'month' : savedView === 'day' ? 'day' : 'month'
      setSelectedDate(nextDate)
      setMode(nextMode)
      writePreference('agenda-last-view', nextMode)
      if (replace) {
        params.set('date', nextDate)
        params.set('view', nextMode)
        window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`)
      }
    }

    syncLocation(true)
    const savedTheme = readPreference('agenda-theme')
    if (savedTheme === 'dark' || savedTheme === 'light') setTheme(savedTheme)
    setHydrated(true)
    const onPopState = () => syncLocation(false)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [today])

  useEffect(() => {
    if (!hydrated) return
    writePreference('agenda-theme', theme)
    document.documentElement.dataset.theme = theme
  }, [theme, hydrated])
  useEffect(() => {
    if (!deleted) return
    const timeout = window.setTimeout(() => setDeleted(null), 6000)
    return () => window.clearTimeout(timeout)
  }, [deleted])

  const updateLocation = useCallback((date: LocalDate, nextMode: CalendarMode, replace = false) => {
    setSelectedDate(date)
    setMode(nextMode)
    writePreference('agenda-last-view', nextMode)
    const params = new URLSearchParams(window.location.search)
    params.set('date', date)
    params.set('view', nextMode)
    const path = `${window.location.pathname}?${params.toString()}`
    window.history[replace ? 'replaceState' : 'pushState']({}, '', path)
  }, [])
  const setCalendarMode = (nextMode: CalendarMode) => updateLocation(selectedDate, nextMode)
  const shift = (direction: number) => {
    const next = mode === 'month'
      ? (direction > 0 ? addMonths(visibleDate, 1) : subMonths(visibleDate, 1))
      : addDays(visibleDate, direction)
    updateLocation(formatLocalDate(next), mode)
  }
  const saveEvent = async (event: CalendarEvent) => {
    await repository.events.save(calendarEventSchema.parse(event))
    await refresh()
    setDeleted(null)
  }
  const deleteEvent = async (event: CalendarEvent) => {
    const removed = await repository.events.remove(event.id)
    await refresh()
    if (removed) setDeleted(calendarEventSchema.parse(removed))
  }
  const undoDelete = async () => {
    if (!deleted) return
    await repository.events.restore(calendarEventSchema.parse(deleted))
    await refresh()
    setDeleted(null)
  }
  const saveNote = async (note: Note) => {
    await repository.notes.save(noteSchema.parse(note))
    await refresh()
  }
  const deleteNote = async (id: string) => {
    await repository.notes.remove(id)
    await refresh()
  }
  const visibleModeLabel = mode === 'month' ? format(visibleDate, 'MMMM yyyy', { locale: es }) : format(visibleDate, 'EEEE d MMMM yyyy', { locale: es })
  const brandName = businessContent.name
  const brandMark = brandName.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toLowerCase()
  const brandStyle = {
    '--brand': businessConfig.primary,
    '--leaf': businessConfig.accent,
    '--background': theme === 'light' ? businessConfig.background : businessConfig.darkBackground,
    '--foreground': theme === 'light' ? businessConfig.ink : businessConfig.background,
    '--brand-foreground': readableOn(businessConfig.primary),
  } as CSSProperties

  if (!hydrated) {
    return <div className="agenda-app font-sans" data-theme={theme} style={brandStyle}><div className="app-initializer" role="status" aria-live="polite"><span className="loading-indicator" aria-hidden="true" />{copy.app.loading}</div></div>
  }

  return <div className="agenda-app font-sans" data-theme={theme} style={brandStyle}>
    <header className="site-header">
      <a className="brand" href="/" aria-label={`${brandName}, inicio`}>
        {businessContent.logo ? <Image className="brand-logo" src={businessContent.logo} alt="" width={44} height={44} priority /> : <span className="brand-mark" aria-hidden="true">{brandMark}</span>}
        <span className="brand-name"><strong>{brandName}</strong><small>{copy.app.agenda}</small></span>
      </a>
      <div className="header-actions"><ContactBar /><InstallHint /><span className="offline-label"><LockKeyhole aria-hidden="true" />{copy.app.privacy}</span><Button variant="ghost" size="icon" aria-label={theme === 'light' ? copy.home.darkTheme : copy.home.lightTheme} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon /> : <Sun />}</Button></div>
    </header>
    <nav className="desktop-rail" aria-label={copy.navigation.label}>
      <button type="button" className={`rail-link ${!notesOpen ? 'active' : ''}`} aria-current={!notesOpen ? 'page' : undefined} aria-label={copy.navigation.calendar} onClick={() => { setNotesOpen(false); setCalendarMode('month') }}><CalendarDays /><span>{copy.navigation.calendar}</span></button>
      <button type="button" className={`rail-link ${notesOpen ? 'active' : ''}`} aria-current={notesOpen ? 'page' : undefined} aria-label={copy.navigation.notes} onClick={() => setNotesOpen(true)}><BookOpenText /><span>{copy.navigation.notes}</span></button>
    </nav>
    <main className="main-content">
      <motion.div className="welcome-row" initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: prefersReducedMotion ? 0 : .35, ease: 'easeOut' }}>
        <div><span className="eyebrow">{copy.app.agenda}</span><h1 className="font-serif text-balance">{copy.home.greeting}</h1><p>{copy.home.description}</p></div>
        <div className="welcome-note"><span>{copy.home.notesTitle}<br />{copy.app.privacy}</span></div>
      </motion.div>
      <div className="dashboard-layout">
        <section className="calendar-panel" aria-label={copy.navigation.calendar}>
          <MonthCover visibleMonth={selectedDate} />
          <div className="calendar-toolbar">
            <div className="month-heading"><div className="calendar-symbol"><CalendarDays aria-hidden="true" /></div><div><span className="eyebrow">{copy.home.monthTitle}</span><h2>{visibleModeLabel}</h2></div></div>
            <div className="calendar-actions">
              <div className="month-nav">
                <Button variant="ghost" size="icon-sm" aria-label={mode === 'month' ? copy.home.previous : copy.calendar.previous} onClick={() => shift(-1)}><ChevronLeft /></Button>
                <Button variant="ghost" size="icon-sm" onClick={() => updateLocation(today, mode)} className="today-button">{copy.home.today}</Button>
                <Button variant="ghost" size="icon-sm" aria-label={mode === 'month' ? copy.home.next : copy.calendar.next} onClick={() => shift(1)}><ChevronRight /></Button>
              </div>
              <div className="view-switch" role="group" aria-label={copy.calendar.viewLabel}><button type="button" aria-pressed={mode === 'month'} className={mode === 'month' ? 'active' : ''} onClick={() => setCalendarMode('month')}>{copy.calendar.monthView}</button><button type="button" aria-pressed={mode === 'day'} className={mode === 'day' ? 'active' : ''} onClick={() => setCalendarMode('day')}>{copy.calendar.dayView}</button></div>
              <Button className="new-event-button" onClick={() => setDialog({ open: true })}><Plus data-icon="inline-start" /><span>{copy.event.add}</span></Button>
            </div>
          </div>
          <div className="calendar-tools">
            <label className="search-box"><Search aria-hidden="true" /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={copy.home.search} aria-label={copy.home.searchLabel} />{search && <button type="button" onClick={() => setSearch('')} aria-label={copy.home.clearSearch}><X /></button>}</label>
            <div className="filter-options" role="group" aria-label={copy.filters.label}><button type="button" className={filter === 'all' ? 'chosen' : ''} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>{copy.filters.all}</button><button type="button" className={filter === 'personal' ? 'chosen' : ''} aria-pressed={filter === 'personal'} onClick={() => setFilter('personal')}>{copy.filters.personal}</button><button type="button" className={filter === 'business' ? 'chosen' : ''} aria-pressed={filter === 'business'} onClick={() => setFilter('business')}>{copy.filters.business}</button></div>
          </div>
          {mode === 'month' ? <MonthView days={days} selectedDate={selectedDate} visibleMonth={selectedDate} events={filteredEvents} categories={categories} onSelectDate={(date) => updateLocation(date, mode)} onCreate={(date) => { updateLocation(date, mode); setDialog({ open: true }) }} /> : <DayView date={selectedDate} events={filteredEvents.filter((event) => isEventOnDate(event, selectedDate))} categories={categories} onEdit={(event) => setDialog({ open: true, event })} />}
          <div className="calendar-legend"><span><i className="legend-dot personal" />{copy.filters.personal}</span><span><i className="legend-dot business" />{copy.filters.business}</span><span className="timezone-label"><Clock3 aria-hidden="true" />{copy.calendar.localTime} · {Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'}</span></div>
        </section>
        <aside className="side-column">
          <section className="selected-day-card" aria-labelledby="selected-day-heading">
            <div className="selected-day-header"><div><span className="eyebrow">{copy.home.selectedDay}</span><h2 id="selected-day-heading">{format(visibleDate, 'EEEE, d MMMM', { locale: es })}</h2></div><button type="button" className="icon-button" aria-label={copy.calendar.openDay} onClick={() => setCalendarMode('day')}><ChevronRight /></button></div>
            <div className="selected-events">{selectedEvents.slice(0, 3).map((event) => <button key={event.id} type="button" className="side-event" onClick={() => setDialog({ open: true, event })}><span className={`side-event-dot ${event.type}`} /><span className="side-event-copy"><strong>{event.title}</strong><small>{event.allDay ? copy.calendar.allDay : event.startTime}</small></span><ChevronRight /></button>)}{selectedEvents.length === 0 && <p className="no-events">{search.trim() ? copy.home.noSearchResults : copy.empty.events}</p>}</div>
            <Button variant="outline" className="full-width" onClick={() => { setCalendarMode('day'); setDialog({ open: true }) }}><Plus data-icon="inline-start" />{copy.home.addToDate}</Button>
          </section>
          <button className="notes-promo" type="button" onClick={() => setNotesOpen(true)}><span className="notes-icon"><BookOpenText aria-hidden="true" /></span><span className="notes-promo-copy"><span className="eyebrow">{copy.home.notesTitle}</span><strong>{copy.notes.title}</strong><small>{copy.notes.description}</small></span><ChevronRight aria-hidden="true" /></button>
          <BusinessCard />
          <p className="privacy-note"><LockKeyhole aria-hidden="true" /><span>{copy.privacy.note}</span></p>
        </aside>
      </div>
      <footer className="page-footer"><span>{copy.home.footer}</span><span>{brandName} · {copy.app.footerSuffix}</span><StudioPromo /></footer>
    </main>
    <nav className="mobile-nav" aria-label={copy.navigation.label}><button type="button" aria-current={!notesOpen ? 'page' : undefined} onClick={() => { setNotesOpen(false); setCalendarMode('month') }}><CalendarDays /><span>{copy.navigation.calendar}</span></button><button type="button" aria-current={notesOpen ? 'page' : undefined} onClick={() => setNotesOpen(true)}><BookOpenText /><span>{copy.navigation.notes}</span></button><button type="button" aria-label={theme === 'light' ? copy.home.darkTheme : copy.home.lightTheme} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon /> : <Sun />}<span>{copy.theme.label}</span></button></nav>
    <EventDialog open={dialog.open} date={selectedDate} event={dialog.event} categories={categories} services={businessContent.services} onClose={() => setDialog({ open: false })} onSave={saveEvent} onDelete={deleteEvent} />
    {notesOpen && <NotesPanel notes={notes} selectedDate={selectedDate} onSave={saveNote} onDelete={deleteNote} onClose={() => setNotesOpen(false)} />}
    {deleted && <div className="undo-toast" role="status"><span>{copy.event.eventDeleted}</span><button type="button" onClick={undoDelete}>{copy.event.undo}</button><button className="toast-close" type="button" onClick={() => setDeleted(null)} aria-label={copy.toast.close}><X /></button></div>}
  </div>
}
