import { describe, expect, it } from 'vitest'
import { selectGreeting, type Greeting } from '@/lib/domain/greetings'

const monthGreeting: Greeting = { id: 'ano-nuevo', month: 12, message: 'Mes de diciembre' }
const dayGreeting: Greeting = { id: 'navidad', day: '12-25', message: 'Feliz Navidad' }
const rangeGreeting: Greeting = { id: 'aniversario', from: '12-20', to: '01-05', message: 'Aniversario' }

describe('selectGreeting', () => {
  it('matches a month-level greeting when browsing that month', () => {
    expect(selectGreeting([monthGreeting], '2026-12-01', '2026-06-15')?.id).toBe('ano-nuevo')
  })

  it('returns undefined when no greeting matches the visible month', () => {
    expect(selectGreeting([monthGreeting], '2026-05-01', '2026-06-15')).toBeUndefined()
  })

  it('prefers a day-specific greeting over a month-level one for the current month', () => {
    expect(selectGreeting([monthGreeting, dayGreeting], '2026-12-01', '2026-12-25')?.id).toBe('navidad')
  })

  it('prefers a range greeting over a month-level one when no day matches', () => {
    expect(selectGreeting([monthGreeting, rangeGreeting], '2026-12-01', '2026-12-22')?.id).toBe('aniversario')
  })

  it('matches a range that wraps across the new year', () => {
    expect(selectGreeting([rangeGreeting], '2027-01-01', '2027-01-02')?.id).toBe('aniversario')
  })

  it('ignores day/range matches when not viewing the current month', () => {
    expect(selectGreeting([dayGreeting], '2027-03-01', '2026-12-25')).toBeUndefined()
  })
})
