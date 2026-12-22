import { addDays, addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isValid, parse, startOfMonth, startOfWeek } from 'date-fns'
import { es } from 'date-fns/locale'
import type { LocalDate } from '@/lib/domain/models'

export function formatLocalDate(date: Date): LocalDate { return format(date, 'yyyy-MM-dd') }
export function parseLocalDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const parsed = parse(value, 'yyyy-MM-dd', new Date())
  return isValid(parsed) && format(parsed, 'yyyy-MM-dd') === value ? parsed : null
}
export function isValidLocalDate(value: string | null): value is LocalDate {
  return typeof value === 'string' && parseLocalDate(value) !== null
}
export function getToday(): LocalDate { return formatLocalDate(new Date()) }
export function monthDays(value: LocalDate): Date[] {
  const date = parseLocalDate(value) ?? new Date()
  const start = startOfWeek(startOfMonth(date), { weekStartsOn: 1 })
  const end = endOfWeek(endOfMonth(date), { weekStartsOn: 1 })
  return eachDayOfInterval({ start, end })
}
export function shiftDate(value: LocalDate, amount: number, unit: 'day' | 'month'): LocalDate {
  const date = parseLocalDate(value) ?? new Date()
  return formatLocalDate(unit === 'day' ? addDays(date, amount) : addMonths(date, amount))
}
export function monthTitle(value: LocalDate): string { return format(parseLocalDate(value) ?? new Date(), 'LLLL yyyy', { locale: es }) }
export function weekdayName(value: Date, width: 'short' | 'long' = 'short'): string { return format(value, width === 'long' ? 'EEEE' : 'EEEEEE', { locale: es }) }
export function dayLabel(value: LocalDate): string { return format(parseLocalDate(value) ?? new Date(), "EEEE d 'de' MMMM", { locale: es }) }
export function timeLabel(value?: string): string { return value ? format(parse(value, 'HH:mm', new Date()), 'h:mm a', { locale: es }) : 'Todo el día' }
