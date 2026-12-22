import { describe, expect, it } from 'vitest'
import { formatLocalDate, isValidLocalDate, monthDays, parseLocalDate } from '@/lib/dates'

describe('local calendar dates', () => {
  it('round-trips a civil date without converting it through UTC', () => {
    const parsed = parseLocalDate('2026-01-01')
    expect(parsed).not.toBeNull()
    expect(formatLocalDate(parsed!)).toBe('2026-01-01')
  })

  it('rejects impossible calendar dates', () => {
    expect(isValidLocalDate('2026-02-29')).toBe(false)
    expect(isValidLocalDate('2024-02-29')).toBe(true)
    expect(isValidLocalDate('2026-13-01')).toBe(false)
  })

  it('renders complete Monday-to-Sunday month rows', () => {
    const days = monthDays('2026-05-15')
    expect(days.length % 7).toBe(0)
    expect(days[0].getDay()).toBe(1)
    expect(days.at(-1)?.getDay()).toBe(0)
    expect(days.some((day) => formatLocalDate(day) === '2026-05-15')).toBe(true)
  })
})
