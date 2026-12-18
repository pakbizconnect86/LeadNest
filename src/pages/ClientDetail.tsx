import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useLang } from '../lib/i18n'
import { ClientForm } from './Clients'
import type { Client, Note, Reminder } from '../types'

export default function ClientDetail() {
  const { id } = useParams()
  const { t, fmt } = useLang()
  const navigate = useNavigate()
  const [client, setClient] = useState<Client | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [rem, setRem] = useState<Reminder[]>([])
  const [text, setText] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const [editing, setEditing] = useState(false)

  const load = async () => {
    const [c, n, r] = await Promise.all([
      supabase.from('clients').select('*').eq('id', id!).maybeSingle(),
      supabase.from('client_notes').select('*').eq('client_id', id!).order('created_at', { ascending: false }),
      supabase.from('reminders').select('*').eq('client_id', id!).order('due_at'),
    ])
    setClient(c.data as Client | null); setNotes((n.data as Note[]) ?? []); setRem((r.data as Reminder[]) ?? [])
  }
  useEffect(() => { load() }, [id])

  const addNote = async () => {
    const body = text.trim().slice(0, 2000)
    if (!body) return
    await supabase.from('client_notes').insert({ client_id: id, body }); setText(''); load()
  }
  const saveNote = async () => {
    const body = editText.trim().slice(0, 2000)
    if (!body || !editId) return
    await supabase.from('client_notes').update({ body, updated_at: new Date().toISOString() }).eq('id', editId); setEditId(null); load()
  }
  const delNote = async (n: Note) => { if (window.confirm(t('confirmDelete'))) { await supabase.from('client_notes').delete().eq('id', n.id); load() } }
  const delClient = async () => { if (window.confirm(t('confirmDelete'))) { await supabase.from('clients').delete().eq('id', id!); navigate('/app/clients') } }

  if (!client) return <p className="text-slate-500">…</p>
  return (
    <div className="space-y-4">
      <Link to="/app/clients" className="text-sm text-brand">← {t('back')}</Link>
      {editing ? <ClientForm initial={client} onCancel={() => setEditing(false)} onDone={() => { setEditing(false); load() }} /> : (
        <div className="card flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">{client.name}</h1>
            <p className="text-sm text-slate-600">{[client.company, client.email, client.phone].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="flex gap-1"><button className="btn-ghost" onClick={() => setEditing(true)}>{t('edit')}</button><button className="btn-danger" onClick={delClient}>{t('delete')}</button></div>
        </div>
      )}
      <div className="card space-y-3">
        <h2 className="font-semibold">{t('notes')}</h2>
        <textarea className="input" rows={2} maxLength={2000} value={text} onChange={e => setText(e.target.value)} />
        <button className="btn-primary" onClick={addNote}>{t('addNote')}</button>
        <ul className="divide-y divide-slate-100">
          {notes.map(n => (
            <li key={n.id} className="py-3 text-sm">
              {editId === n.id ? (
                <div className="space-y-2"><textarea className="input" rows={3} maxLength={2000} value={editText} onChange={e => setEditText(e.target.value)} />
                  <div className="flex gap-2"><button className="btn-primary !py-1.5" onClick={saveNote}>{t('save')}</button><button className="btn-ghost !py-1.5" onClick={() => setEditId(null)}>{t('cancel')}</button></div></div>
              ) : (
                <>
                  <p className="whitespace-pre-wrap">{n.body}</p>
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                    <span>{fmt(n.created_at)}</span>
                    <span><button className="px-2 text-brand" onClick={() => { setEditId(n.id); setEditText(n.body) }}>{t('edit')}</button><button className="px-2 text-red-600" onClick={() => delNote(n)}>{t('delete')}</button></span>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className="card">
        <h2 className="mb-2 font-semibold">{t('reminders')}</h2>
        {rem.length === 0 ? <p className="text-sm text-slate-500">{t('noData')}</p> : rem.map(r => (
          <p key={r.id} className={`py-1 text-sm ${r.completed ? 'text-slate-400 line-through' : !r.completed && new Date(r.due_at) < new Date() ? 'text-red-600' : ''}`}>{r.title} — {fmt(r.due_at)}</p>
        ))}
      </div>
    </div>
  )
}
