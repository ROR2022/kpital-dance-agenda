'use client'

import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Pin, Plus, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { interfaceContent as copy } from '@/config/content'
import { dayLabel } from '@/lib/dates'
import { noteSchema, type LocalDate, type Note } from '@/lib/domain/models'

interface Props {
  notes: Note[]
  selectedDate: LocalDate
  onSave: (note: Note) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onClose: () => void
}

const emptyDraft = (date: LocalDate): Note => ({ id: crypto.randomUUID(), title: '', body: '', checklist: [], date, pinned: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })

function trapPanelFocus(event: ReactKeyboardEvent<HTMLElement>) {
  if (event.key !== 'Tab') return
  const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'))
    .filter((element) => !element.hasAttribute('hidden'))
  if (!focusable.length) return
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
}

export function NotesPanel({ notes, selectedDate, onSave, onDelete, onClose }: Props) {
  const [draft, setDraft] = useState<Note | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null)
  const panelRef = useRef<HTMLElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const draftChecklist = draft?.checklist ?? []
  const sorted = [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt))

  useEffect(() => {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    panelRef.current?.querySelector<HTMLElement>('button, input, textarea')?.focus()
    return () => returnFocusRef.current?.focus()
  }, [])

  const save = async () => {
    if (!draft) return
    const now = new Date().toISOString()
    const candidate = { ...draft, title: draft.title.trim(), date: draft.date || undefined, updatedAt: now }
    const parsed = noteSchema.safeParse(candidate)
    if (!parsed.success) { setError(copy.notes.saveError); return }
    setBusy(true); setError('')
    try { await onSave(parsed.data); setDraft(null) } catch { setError(copy.notes.saveError) } finally { setBusy(false) }
  }

  const updateSavedNote = async (candidate: Note) => {
    const parsed = noteSchema.safeParse({ ...candidate, updatedAt: new Date().toISOString() })
    if (!parsed.success) { setError(copy.notes.saveError); return }
    setBusy(true); setError('')
    try { await onSave(parsed.data) } catch { setError(copy.notes.saveError) } finally { setBusy(false) }
  }

  const removeSavedNote = async (id: string) => {
    setBusy(true); setError('')
    try { await onDelete(id); setConfirmingDelete(null) } catch { setError(copy.notes.deleteError) } finally { setBusy(false) }
  }

  return <div className="dialog-backdrop notes-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section ref={panelRef} className="notes-panel" role="dialog" aria-modal="true" aria-labelledby="notes-title" onKeyDown={trapPanelFocus}>
      <header className="notes-panel-header"><div><span className="eyebrow">{copy.notes.panelEyebrow}</span><h2 id="notes-title">{copy.notes.panelTitle}</h2></div><button className="icon-button" type="button" onClick={onClose} aria-label={copy.notes.close}><X /></button></header>
      {draft ? <div className="note-editor">
        <label className="form-field"><span>{copy.notes.titleLabel}</span><input autoFocus value={draft.title} maxLength={120} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder={copy.notes.addPlaceholder} /></label>
        <label className="form-field"><span>{copy.notes.bodyLabel}</span><textarea value={draft.body} maxLength={4000} onChange={(event) => setDraft({ ...draft, body: event.target.value })} placeholder={copy.notes.bodyPlaceholder} rows={5} /></label>
        <label className="form-field"><span>{copy.notes.checklistLabel} <em>{copy.notes.optional} · {copy.notes.onePerLine}</em></span><textarea value={draftChecklist.map((item) => item.text).join('\n')} onChange={(event) => setDraft({ ...draft, checklist: event.target.value.split('\n').filter((line) => line.trim()).slice(0, 50).map((text, index) => ({ id: draftChecklist[index]?.id ?? crypto.randomUUID(), text: text.slice(0, 300), done: draftChecklist[index]?.done ?? false })) })} placeholder={copy.notes.checklistPlaceholder} rows={3} /></label>
        <label className="form-field"><span>{copy.notes.dateLabel} <em>{copy.notes.optional}</em></span><input type="date" value={draft.date ?? ''} onChange={(event) => setDraft({ ...draft, date: event.target.value || undefined })} /></label>
        <label className="check-row"><input type="checkbox" checked={draft.pinned} onChange={(event) => setDraft({ ...draft, pinned: event.target.checked })} /><span>{copy.notes.pinCheckbox}</span></label>
        {error && <p role="alert" className="form-error">{error}</p>}
        <div className="dialog-actions"><Button type="button" variant="outline" onClick={() => { setDraft(null); setError('') }} disabled={busy}>{copy.event.cancel}</Button><Button type="button" onClick={save} disabled={busy}>{busy ? copy.notes.saving : draft.title ? copy.notes.save : copy.notes.create}</Button></div>
      </div> : <>
        <Button className="new-note-button" onClick={() => { setDraft(emptyDraft(selectedDate)); setError('') }}><Plus data-icon="inline-start" />{copy.notes.write}</Button>
        {error && <p role="alert" className="form-error">{error}</p>}
        <div className="notes-list">{sorted.length === 0 ? <div className="notes-empty"><span className="eyebrow">{copy.notes.blankEyebrow}</span><h3>{copy.notes.emptyTitle}</h3><p>{copy.notes.emptyBody}</p></div> : sorted.map((note) => <article className="note-card" key={note.id}>
          <div className="note-card-heading"><h3>{note.title}</h3><button type="button" className={`icon-button pin-button ${note.pinned ? 'is-pinned' : ''}`} aria-label={note.pinned ? `${copy.notes.unpin}: ${note.title}` : `${copy.notes.pin}: ${note.title}`} aria-pressed={note.pinned} onClick={() => void updateSavedNote({ ...note, pinned: !note.pinned })} disabled={busy}><Pin /></button></div>
          {note.body && <p>{note.body}</p>}
          {(note.checklist ?? []).length > 0 && <ul className="note-checklist">{(note.checklist ?? []).map((item) => <li key={item.id}><label><input type="checkbox" checked={item.done} onChange={(event) => void updateSavedNote({ ...note, checklist: (note.checklist ?? []).map((row) => row.id === item.id ? { ...row, done: event.target.checked } : row) })} /><span>{item.text}</span></label></li>)}</ul>}
          <div className="note-card-footer"><span>{note.date ? copy.notes.forDate.replace('{date}', dayLabel(note.date)) : copy.notes.freeNote}</span><div><button type="button" onClick={() => { setDraft({ ...note, checklist: [...(note.checklist ?? [])] }); setError('') }} disabled={busy}>{copy.notes.editAction}</button><button type="button" aria-label={`${copy.notes.delete}: ${note.title}`} onClick={() => setConfirmingDelete(confirmingDelete === note.id ? null : note.id)} disabled={busy}><Trash2 /></button></div></div>
          {confirmingDelete === note.id && <div className="note-delete-confirmation" role="alertdialog" aria-label={copy.notes.deleteConfirm}><p>{copy.notes.deleteConfirm}</p><Button type="button" variant="outline" onClick={() => setConfirmingDelete(null)} disabled={busy}>{copy.event.cancel}</Button><Button type="button" variant="destructive" onClick={() => void removeSavedNote(note.id)} disabled={busy}>{copy.notes.delete}</Button></div>}
        </article>)}</div>
      </>}
    </section>
  </div>
}
