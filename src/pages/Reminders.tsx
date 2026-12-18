import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useLang } from '../lib/i18n'
import { errText } from '../lib/errors'
import type { Client, Reminder } from '../types'

export default function Reminders() {
  const { t, fmt } = useLang()
  const [rows, setRows] = useState<Reminder[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [tab, setTab] = useState<'open' | 'done'>('open')
  const [f, setF] = useState({ client_id: '', title: '', due: '' })
  const [err, setErr] = useState('')

  const load = async () => {
    const [r, c] = await Promise.all([
      supabase.from('reminders').select('*, clients(name)').order('due_at'),
      supabase.from('clients').select('id,name').order('name'),
    ])
    setRows((r.data as Reminder[]) ?? []); setClients((c.data as Client[]) ?? [])
  }
  useEffect(() => { load() }, [])

  const add = async (e: FormEvent) => {
    e.preventDefault(); setErr('')
    const title = f.title.trim()
    const due = new Date(f.due)
    if (!f.client_id || !title || isNaN(+due)) return setErr(t('required'))
    const { error } = await supabase.from('reminders').insert({ client_id: f.client_id, title, due_at: due.toISOString() })
    if (error) return setErr(errText(error, t('limitReached')))
    setF({ client_id: f.client_id, title: '', due: '' }); load()
  }
  const toggle = async (r: Reminder) => {
    const { error } = await supabase.from('reminders').update({ completed: !r.completed, completed_at: r.completed ? null : new Date().toISOString() }).eq('id', r.id)
    if (error) setErr(errText(error, t('limitReached'))); else load()
  }
  const del = async (r: Reminder) => { if (window.confirm(t('confirmDelete'))) { await supabase.from('reminders').delete().eq('id', r.id); load() } }

  const now = new Date()
  const shown = rows.filter(r => (tab === 'open' ? !r.completed : r.completed))
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('reminders')}</h1>
      <form onSubmit={add} className="card grid gap-3 sm:grid-cols-4" noValidate>
        <select className="input" value={f.client_id} onChange={e => setF({ ...f, client_id: e.target.value })}>
          <option value="">{t('selectClient')}</option>{clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input className="input" placeholder={t('title')} maxLength={200} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} />
        <input className="input" type="datetime-local" value={f.due} onChange={e => setF({ ...f, due: e.target.value })} />
        <button className="btn-primary">{t('addReminder')}</button>
        {err && <p className="text-sm text-red-600 sm:col-span-4">{err} {err === t('limitReached') && <Link to="/pricing" className="underline">{t('pricing')}</Link>}</p>}
      </form>
      <div className="flex gap-2">
        {(['open', 'done'] as const).map(k => <button key={k} onClick={() => setTab(k)} className={`rounded-full px-4 py-1.5 text-sm font-medium ${tab === k ? 'bg-navy text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>{k === 'open' ? t('upcoming') : t('completed')}</button>)}
      </div>
      {shown.length === 0 ? <p className="text-sm text-slate-500">{t('noData')}</p> : (
        <ul className="space-y-2">
          {shown.map(r => {
            const late = !r.completed && new Date(r.due_at) < now
            return (
              <li key={r.id} className={`card flex flex-wrap items-center justify-between gap-2 !p-4 ${late ? 'border-red-300 bg-red-50' : ''}`}>
                <div>
                  <p className="font-medium">{r.title} {late && <span className="ms-1 rounded bg-red-600 px-1.5 py-0.5 text-xs text-white">{t('overdue')}</span>}</p>
                  <p className="text-sm text-slate-500"><Link to={`/app/clients/${r.client_id}`} className="hover:text-brand">{r.clients?.name}</Link> · {fmt(r.due_at)}</p>
                </div>
                <div className="flex gap-1"><button className="btn-ghost !py-1.5" onClick={() => toggle(r)}>{r.completed ? t('upcoming') : t('markDone')}</button><button className="btn-danger !py-1.5" onClick={() => del(r)}>{t('delete')}</button></div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
