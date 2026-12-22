import type { AgendaRepository } from './repository'
import { businessConfig } from '@/config/business.config'
import { calendarEventSchema, categorySchema, dayMarkSchema, noteSchema, type CalendarEvent, type Category, type DayMark, type Note } from '@/lib/domain/models'

export class MemoryRepository implements AgendaRepository {
  private eventRows: CalendarEvent[] = []
  private noteRows: Note[] = []
  private categoryRows: Category[] = businessConfig.defaultCategories.map((category) => categorySchema.parse(category))
  private markRows: DayMark[] = []
  events = {
    all: async () => [...this.eventRows],
    byDate: async (date: string) => this.eventRows.filter((event) => event.date === date),
    save: async (event: CalendarEvent) => { const valid = calendarEventSchema.parse(event); this.eventRows = [...this.eventRows.filter((row) => row.id !== valid.id), valid] },
    remove: async (id: string) => { const event = this.eventRows.find((row) => row.id === id); this.eventRows = this.eventRows.filter((row) => row.id !== id); return event },
    restore: async (event: CalendarEvent) => { const valid = calendarEventSchema.parse(event); this.eventRows = [...this.eventRows.filter((row) => row.id !== valid.id), valid] },
  }
  notes = {
    all: async () => [...this.noteRows],
    save: async (note: Note) => { const valid = noteSchema.parse(note); this.noteRows = [...this.noteRows.filter((row) => row.id !== valid.id), valid] },
    remove: async (id: string) => { this.noteRows = this.noteRows.filter((row) => row.id !== id) },
  }
  categories = { all: async () => [...this.categoryRows] }
  dayMarks = { all: async () => [...this.markRows], set: async (mark: DayMark) => { const valid = dayMarkSchema.parse(mark); this.markRows = [...this.markRows.filter((row) => row.date !== valid.date), valid] }, remove: async (id: string) => { this.markRows = this.markRows.filter((row) => row.id !== id) } }
}
