import Dexie, { type Table } from 'dexie'
import type { AgendaRepository } from './repository'
import { businessConfig } from '@/config/business.config'
import { calendarEventSchema, categorySchema, dayMarkSchema, noteSchema, type CalendarEvent, type Category, type DayMark, type Note } from '@/lib/domain/models'

class AgendaDatabase extends Dexie {
  events!: Table<CalendarEvent, string>
  notes!: Table<Note, string>
  dayMarks!: Table<DayMark, string>
  categories!: Table<Category, string>

  constructor(namespace: string) {
    super(namespace)
    this.version(1).stores({ events: 'id,date,type,categoryId', notes: 'id,date,pinned,updatedAt', dayMarks: 'id,date', categories: 'id' }).upgrade(async (transaction) => {
      await transaction.table('events').toCollection().modify((event: CalendarEvent) => { event.updatedAt ||= event.createdAt })
      await transaction.table('notes').toCollection().modify((note: Note) => { note.pinned ??= false })
    })
    this.version(2).stores({ events: 'id,date,type,categoryId', notes: 'id,date,pinned,updatedAt', dayMarks: 'id,date', categories: 'id' }).upgrade(async (transaction) => {
      await transaction.table('events').toCollection().modify((event: CalendarEvent) => { event.updatedAt ||= event.createdAt })
      await transaction.table('notes').toCollection().modify((note: Note) => { note.pinned ??= false })
      await transaction.table('categories').bulkPut([...businessConfig.defaultCategories])
    })
    this.version(3).stores({ events: 'id,date,type,categoryId', notes: 'id,date,pinned,updatedAt', dayMarks: 'id,date', categories: 'id' }).upgrade(async (transaction) => {
      await transaction.table('events').toCollection().modify((event: CalendarEvent) => { event.updatedAt ||= event.createdAt })
      await transaction.table('notes').toCollection().modify((note: Note) => { note.pinned ??= false })
      const categoryTable = transaction.table('categories')
      if (await categoryTable.count() === 0) await categoryTable.bulkPut([...businessConfig.defaultCategories])
    })
    this.version(4).stores({ events: 'id,date,type,categoryId', notes: 'id,date,pinned,updatedAt', dayMarks: 'id,date', categories: 'id' }).upgrade(async (transaction) => {
      await transaction.table('events').toCollection().modify((event: CalendarEvent) => {
        const legacy = event as CalendarEvent & { timeZone?: string; reminderMinutes?: number | number[] }
        legacy.timezone ||= legacy.timeZone || 'UTC'
        delete legacy.timeZone
        if (Array.isArray(legacy.reminderMinutes)) {
          if (legacy.reminderMinutes.length) legacy.reminderMinutes = legacy.reminderMinutes[0]
          else delete legacy.reminderMinutes
        }
        legacy.updatedAt ||= legacy.createdAt
      })
      const marks = await transaction.table('dayMarks').toArray() as DayMark[]
      const dates = new Set<string>()
      const duplicateIds: string[] = []
      for (const mark of marks) {
        if (dates.has(mark.date)) duplicateIds.push(mark.id)
        else dates.add(mark.date)
      }
      if (duplicateIds.length) await transaction.table('dayMarks').bulkDelete(duplicateIds)
    })
    this.version(5).stores({ events: 'id,date,type,categoryId', notes: 'id,date,pinned,updatedAt', dayMarks: 'id,&date', categories: 'id' })
    this.version(6).stores({ events: 'id,date,type,categoryId', notes: 'id,date,pinned,updatedAt', dayMarks: 'id,&date', categories: 'id' }).upgrade(async (transaction) => {
      const categoryTable = transaction.table('categories')
      if (await categoryTable.count() === 0) await categoryTable.bulkPut([...businessConfig.defaultCategories])
    })
  }
}

export class DexieRepository implements AgendaRepository {
  private db: AgendaDatabase
  constructor(namespace: string) { this.db = new AgendaDatabase(namespace) }
  events = {
    all: () => this.db.events.toArray(),
    byDate: (date: string) => this.db.events.where('date').equals(date).toArray(),
    save: async (event: CalendarEvent) => { await this.db.events.put(calendarEventSchema.parse(event)) },
    remove: async (id: string) => { const event = await this.db.events.get(id); await this.db.events.delete(id); return event },
    restore: async (event: CalendarEvent) => { await this.db.events.put(calendarEventSchema.parse(event)) },
  }
  notes = {
    all: () => this.db.notes.toArray(),
    save: async (note: Note) => { await this.db.notes.put(noteSchema.parse(note)) },
    remove: async (id: string) => { await this.db.notes.delete(id) },
  }
  categories = { all: async () => (await this.db.categories.toArray()).map((category) => categorySchema.parse(category)) }
  dayMarks = { all: async () => (await this.db.dayMarks.toArray()).map((mark) => dayMarkSchema.parse(mark)), set: async (mark: DayMark) => { const valid = dayMarkSchema.parse(mark); await this.db.transaction('rw', this.db.dayMarks, async () => { const existing = await this.db.dayMarks.where('date').equals(valid.date).first(); if (existing) await this.db.dayMarks.delete(existing.id); await this.db.dayMarks.put(valid) }) }, remove: async (id: string) => { await this.db.dayMarks.delete(id) } }
}
