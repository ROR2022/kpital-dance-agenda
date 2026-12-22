'use client'

import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import type { Resolver } from 'react-hook-form'
import type { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { interfaceContent as copy } from '@/config/content'
import { calendarEventDraftSchema, type CalendarEvent, type Category, type LocalDate } from '@/lib/domain/models'
import type { businessContentSchema } from '@/config/business.schema'
import type { z as Zod } from 'zod'

type BusinessService = Zod.infer<typeof businessContentSchema>['services'][number]

interface Props {
  open: boolean
  date: LocalDate
  event?: CalendarEvent
  categories: Category[]
  services: BusinessService[]
  onClose: () => void
  onSave: (event: CalendarEvent) => Promise<void>
  onDelete: (event: CalendarEvent) => Promise<void>
}

const initialForm = (date: LocalDate, event?: CalendarEvent) => ({
  title: event?.title ?? '',
  date: event?.date ?? date,
  endDate: event?.endDate ?? undefined,
  allDay: event?.allDay ?? false,
  startTime: event?.startTime ?? '09:00',
  endTime: event?.endTime ?? '10:00',
  type: event?.type ?? 'personal' as const,
  status: event?.status ?? (event?.type === 'business' ? 'confirmed' as const : undefined),
  categoryId: event?.categoryId ?? '',
  serviceId: event?.serviceId ?? '',
  location: event?.location ?? '',
  notes: event?.notes ?? '',
  timezone: event?.timezone ?? (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'),
})

function trapDialogFocus(event: ReactKeyboardEvent<HTMLElement>) {
  if (event.key !== 'Tab') return
  const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'))
    .filter((element) => !element.hasAttribute('hidden'))
  if (!focusable.length) return
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
}

export function EventDialog({ open, date, event, categories, services, onClose, onSave, onDelete }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const dialogRef = useRef<HTMLElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<z.input<typeof calendarEventDraftSchema>, unknown, z.output<typeof calendarEventDraftSchema>>({
    resolver: zodResolver(calendarEventDraftSchema) as Resolver<z.input<typeof calendarEventDraftSchema>, unknown, z.output<typeof calendarEventDraftSchema>>,
    defaultValues: initialForm(date, event),
  })
  const type = watch('type')
  const allDay = watch('allDay')

  useEffect(() => {
    if (open) {
      reset(initialForm(date, event))
      setError('')
      setConfirmDelete(false)
    }
  }, [open, date, event, reset])

  useEffect(() => {
    if (!open) return
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const firstInput = dialogRef.current?.querySelector<HTMLElement>('input, select, textarea, button')
    firstInput?.focus()
    return () => returnFocusRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (type === 'business' && !watch('status')) setValue('status', 'confirmed')
  }, [type, setValue, watch])

  if (!open) return null

  const submit = handleSubmit(async (values) => {
    setBusy(true)
    setError('')
    try {
      const now = new Date().toISOString()
      await onSave({
        ...values,
        id: event?.id ?? crypto.randomUUID(),
        endDate: values.endDate || undefined,
        status: values.type === 'business' ? values.status ?? 'confirmed' : undefined,
        categoryId: values.categoryId || undefined,
        serviceId: values.serviceId || undefined,
        startTime: values.allDay ? undefined : values.startTime || undefined,
        endTime: values.allDay ? undefined : values.endTime || undefined,
        createdAt: event?.createdAt ?? now,
        updatedAt: now,
      })
      onClose()
    } catch {
      setError(copy.event.saveError)
    } finally {
      setBusy(false)
    }
  })

  const removeEvent = async () => {
    if (!event) return
    setBusy(true)
    setError('')
    try {
      await onDelete(event)
      onClose()
    } catch {
      setError(copy.event.deleteError)
      setConfirmDelete(false)
    } finally {
      setBusy(false)
    }
  }

  return <div className="dialog-backdrop" onMouseDown={(mouseEvent) => { if (mouseEvent.target === mouseEvent.currentTarget) onClose() }}>
    <section ref={dialogRef} className="event-dialog" role="dialog" aria-modal="true" aria-labelledby="event-dialog-title" onKeyDown={(keyboardEvent) => { if (keyboardEvent.key === 'Escape') { keyboardEvent.preventDefault(); onClose(); return } trapDialogFocus(keyboardEvent) }}>
      <div className="dialog-heading">
        <div><span className="eyebrow">{event ? copy.event.editEyebrow : copy.event.createEyebrow}</span><h2 id="event-dialog-title">{event ? copy.event.edit : copy.event.add}</h2></div>
        <button className="icon-button dialog-close" onClick={onClose} type="button" aria-label={copy.event.close}><span aria-hidden="true">×</span></button>
      </div>
      {confirmDelete ? <div className="delete-confirmation" role="alertdialog" aria-labelledby="delete-event-title" aria-describedby="delete-event-description">
        <h3 id="delete-event-title">{copy.event.confirmRemoveTitle}</h3><p id="delete-event-description">{copy.event.confirmRemoveDescription}</p>
        <div className="dialog-actions"><Button type="button" variant="outline" onClick={() => setConfirmDelete(false)} disabled={busy}>{copy.event.keepEvent}</Button><Button type="button" variant="destructive" onClick={removeEvent} disabled={busy}>{copy.event.confirmRemove}</Button></div>
      </div> : <form onSubmit={submit} noValidate>
        <label className="form-field"><span>{copy.event.title}</span><input autoFocus maxLength={120} {...register('title')} placeholder={copy.event.titleExample} aria-invalid={!!errors.title} />{errors.title && <small>{errors.title.message?.toString()}</small>}</label>
        <div className="form-row">
          <label className="form-field"><span>{copy.event.date}</span><input type="date" {...register('date')} aria-invalid={!!errors.date} />{errors.date && <small>{copy.event.invalidDate}</small>}</label>
          <label className="form-field"><span>{copy.event.type}</span><select {...register('type')}><option value="personal">{copy.event.personal}</option><option value="business">{copy.event.business}</option></select></label>
        </div>
        {type === 'business' && <label className="form-field"><span>{copy.event.status}</span><select {...register('status')}><option value="requested">{copy.event.requested}</option><option value="confirmed">{copy.event.confirmed}</option><option value="completed">{copy.event.completed}</option><option value="cancelled">{copy.event.cancelled}</option></select></label>}
        {type === 'business' && services.length > 0 && <label className="form-field"><span>{copy.event.service}</span><select {...register('serviceId')}><option value="">{copy.event.noService}</option>{services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}</select></label>}
        {categories.length > 0 && <label className="form-field"><span>{copy.event.category}</span><select {...register('categoryId')}><option value="">{copy.event.noCategory}</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>}
        <label className="check-row"><input type="checkbox" {...register('allDay')} /><span>{copy.event.allDayLabel}</span></label>
        {!allDay && <div className="form-row"><label className="form-field"><span>{copy.event.startTime}</span><input type="time" {...register('startTime')} aria-invalid={!!errors.startTime} />{errors.startTime && <small>{errors.startTime.message?.toString()}</small>}</label><label className="form-field"><span>{copy.event.endTime}</span><input type="time" {...register('endTime')} aria-invalid={!!errors.endTime} />{errors.endTime && <small>{errors.endTime.message?.toString()}</small>}</label></div>}
        {allDay && <label className="form-field"><span>{copy.event.endDateLabel} <em>{copy.event.optional}</em></span><input type="date" {...register('endDate')} aria-invalid={!!errors.endDate} />{errors.endDate && <small>{errors.endDate.message?.toString()}</small>}</label>}
        <label className="form-field"><span>{copy.event.location} <em>{copy.event.optional}</em></span><input maxLength={180} {...register('location')} placeholder={copy.event.locationPlaceholder} /></label>
        <label className="form-field"><span>{copy.event.notes} <em>{copy.event.optional}</em></span><textarea maxLength={2000} {...register('notes')} placeholder={copy.event.notesPlaceholder} rows={3} /></label>
        <p className="timezone-note">{copy.event.timezoneNote}: {Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'}.</p>
        {error && <p role="alert" className="form-error">{error}</p>}
        <div className="dialog-actions">
          {event && <Button type="button" variant="destructive" onClick={() => setConfirmDelete(true)} disabled={busy}>{copy.event.remove}</Button>}
          <Button type="button" variant="outline" onClick={onClose} disabled={busy}>{copy.event.cancel}</Button>
          <Button type="submit" disabled={busy}>{busy ? copy.event.saving : event ? copy.event.save : copy.event.create}</Button>
        </div>
      </form>}
    </section>
  </div>
}
