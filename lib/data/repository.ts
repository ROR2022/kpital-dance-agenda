import type { CalendarEvent, Category, DayMark, Note } from '@/lib/domain/models'

export interface AgendaRepository {
  events: { all(): Promise<CalendarEvent[]>; byDate(date: string): Promise<CalendarEvent[]>; save(event: CalendarEvent): Promise<void>; remove(id: string): Promise<CalendarEvent | undefined>; restore(event: CalendarEvent): Promise<void> }
  notes: { all(): Promise<Note[]>; save(note: Note): Promise<void>; remove(id: string): Promise<void> }
  categories: { all(): Promise<Category[]> }
  dayMarks: { all(): Promise<DayMark[]>; set(mark: DayMark): Promise<void>; remove(id: string): Promise<void> }
}
