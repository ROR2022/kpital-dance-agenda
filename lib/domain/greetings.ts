import type { greetingSchema } from '@/config/greetings.schema'
import type { LocalDate } from './models'
import { parseLocalDate } from '@/lib/dates'
import type { z } from 'zod'

export type Greeting = z.infer<typeof greetingSchema>

function monthDayOf(date: Date): string {
  return `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function matchesRange(from: string, to: string, current: string): boolean {
  return from <= to ? current >= from && current <= to : current >= from || current <= to
}

/**
 * Elige el mensaje de saludo más específico para la portada del mes:
 * un día fijo o un rango (evaluados contra la fecha real de hoy, solo si el mes
 * visible es el mes actual) ganan sobre un mensaje de mes completo.
 */
export function selectGreeting(greetings: Greeting[], visibleMonth: LocalDate, today: LocalDate): Greeting | undefined {
  const visibleDate = parseLocalDate(visibleMonth)
  const todayDate = parseLocalDate(today)
  if (!visibleDate || !todayDate) return undefined

  const isViewingCurrentMonth = visibleDate.getFullYear() === todayDate.getFullYear() && visibleDate.getMonth() === todayDate.getMonth()
  if (isViewingCurrentMonth) {
    const todayMonthDay = monthDayOf(todayDate)
    const dayMatch = greetings.find((greeting) => greeting.day === todayMonthDay)
    if (dayMatch) return dayMatch
    const rangeMatch = greetings.find((greeting) => greeting.from && greeting.to && matchesRange(greeting.from, greeting.to, todayMonthDay))
    if (rangeMatch) return rangeMatch
  }

  return greetings.find((greeting) => greeting.month === visibleDate.getMonth() + 1)
}
