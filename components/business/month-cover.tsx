import Image from 'next/image'
import { businessContent } from '@/config/business.config'
import { greetings } from '@/config/greetings.config'
import { selectGreeting } from '@/lib/domain/greetings'
import { getToday } from '@/lib/dates'
import type { LocalDate } from '@/lib/domain/models'

interface Props { visibleMonth: LocalDate }

export function MonthCover({ visibleMonth }: Props) {
  const greeting = selectGreeting(greetings, visibleMonth, getToday())
  return <section className="month-cover" aria-label={`Portada de ${businessContent.name}`}>
    <div className="month-cover-copy">
      <span className="eyebrow">UN NUEVO MES, A TU RITMO</span>
      <p>{businessContent.coverMessage}</p>
      {greeting && <p className="month-cover-greeting">{greeting.message}</p>}
      <span className="cover-signature">{businessContent.name}</span>
    </div>
    <Image src={businessContent.coverImage} alt={businessContent.coverImageAlt} width={560} height={360} priority className="month-cover-image" />
  </section>
}

