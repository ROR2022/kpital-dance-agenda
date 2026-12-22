import { z } from 'zod'

export type LocalDate = string
export type LocalTime = string

export interface Recurrence {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
  interval: number
  until?: LocalDate
  exceptions: LocalDate[]
}

export interface CalendarEvent {
  id: string
  title: string
  date: LocalDate
  endDate?: LocalDate
  allDay: boolean
  startTime?: LocalTime
  endTime?: LocalTime
  timezone: string
  type: 'personal' | 'business'
  status?: 'requested' | 'confirmed' | 'completed' | 'cancelled'
  serviceId?: string
  categoryId?: string
  location?: string
  notes?: string
  reminderMinutes?: number
  recurrence?: Recurrence
  createdAt: string
  updatedAt: string
}

export interface Note {
  id: string
  title: string
  body: string
  checklist?: { id: string; text: string; done: boolean }[]
  date?: LocalDate
  pinned: boolean
  color?: string
  createdAt: string
  updatedAt: string
}

export interface DayMark { id: string; date: LocalDate; stickerId: string }
export interface Category { id: string; name: string; color: string; icon: string }

export const localDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const [year, month, day] = value.split('-').map(Number)
  if (year < 1 || month < 1 || month > 12) return false
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return day >= 1 && day <= daysInMonth[month - 1]
}, 'Escribe una fecha válida.')
const localTimeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)
const timeZoneSchema = z.string().min(1).max(100).refine((value) => {
  try { new Intl.DateTimeFormat('es-MX', { timeZone: value }); return true } catch { return false }
}, 'Selecciona una zona horaria IANA válida.')
const recurrenceSchema = z.object({ frequency: z.enum(['daily', 'weekly', 'monthly', 'yearly']), interval: z.number().int().positive(), until: localDateSchema.optional(), exceptions: z.array(localDateSchema) })

const eventFieldsSchema = z.object({
  id: z.string().min(1).max(128), title: z.string().trim().min(1, 'El título es obligatorio.').max(120), date: localDateSchema, endDate: localDateSchema.optional(),
  allDay: z.boolean(), startTime: localTimeSchema.optional(), endTime: localTimeSchema.optional(), timezone: timeZoneSchema,
  type: z.enum(['personal', 'business']), status: z.enum(['requested', 'confirmed', 'completed', 'cancelled']).optional(),
  serviceId: z.string().max(80).optional(), categoryId: z.string().max(80).optional(), location: z.string().max(180).optional(), notes: z.string().max(2000).optional(),
  reminderMinutes: z.number().int().nonnegative().optional(), recurrence: recurrenceSchema.optional(),
  createdAt: z.string().datetime(), updatedAt: z.string().datetime(),
})

function validateEventRelations(event: Pick<CalendarEvent, 'date' | 'endDate' | 'startTime' | 'endTime' | 'allDay' | 'type' | 'status'>, context: z.RefinementCtx) {
  if (event.endDate && event.endDate < event.date) context.addIssue({ code: 'custom', path: ['endDate'], message: 'La fecha final no puede ser anterior a la inicial.' })
  if (!event.allDay && (!event.startTime || !event.endTime)) context.addIssue({ code: 'custom', path: ['endTime'], message: 'Agrega ambas horas o marca el evento como de día completo.' })
  if (!event.allDay && event.startTime && event.endTime && (!event.endDate || event.endDate === event.date) && event.endTime <= event.startTime) context.addIssue({ code: 'custom', path: ['endTime'], message: 'La hora final debe ser posterior a la inicial.' })
  if (event.type === 'personal' && event.status) context.addIssue({ code: 'custom', path: ['status'], message: 'El estado solo aplica a citas del negocio.' })
}

export const calendarEventDraftSchema = eventFieldsSchema.omit({ id: true, createdAt: true, updatedAt: true }).superRefine(validateEventRelations)
export const calendarEventSchema = eventFieldsSchema.superRefine(validateEventRelations)
export const categorySchema = z.object({ id: z.string().min(1).max(80), name: z.string().trim().min(1).max(80), color: z.string().regex(/^#[0-9a-fA-F]{6}$/), icon: z.string().min(1).max(32) })
export const noteSchema = z.object({ id: z.string().min(1).max(128), title: z.string().trim().min(1).max(120), body: z.string().max(4000), checklist: z.array(z.object({ id: z.string().min(1).max(128), text: z.string().trim().min(1).max(300), done: z.boolean() })).max(50).optional(), date: localDateSchema.optional(), pinned: z.boolean(), color: z.string().optional(), createdAt: z.string().datetime(), updatedAt: z.string().datetime() })
export const dayMarkSchema = z.object({ id: z.string().min(1).max(128), date: localDateSchema, stickerId: z.string().min(1).max(80) })
