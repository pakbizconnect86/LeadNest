import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useLang } from '../lib/i18n'
import { useAuth } from '../lib/auth'
import { emailOk, phoneOk } from '../lib/validate'
import { errText } from '../lib/errors'
import type { Client } from '../types'

export function ClientForm({ initial, onDone, onCancel }: { initial?: Client; onDone: () => void; onCancel: () => void }) {
  const { t } = useLang()
  const [f, setF] = useState({ name: initial?.name ?? '', email: initial?.email ?? '', phone: initial?.phone ?? '', company: initial?.company ?? '', note: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr('')
    const name = f.name.trim(), email = f.email.trim(), phone = f.phone.trim(), company = f.company.trim()
    if (!name) return setErr(t('required'))
    if (email && !emailOk(email)) return setErr(t('invalidEmail'))
    if (phone && !phoneOk(phone)) return setErr(t('invalidPhone'))
    setBusy(true)
    const row = { name, email: email || null, phone: phone || null, company: company || null }
    if (initial) {
      const { error } = await supabase.from('clients').update(row).eq('id', initial.id)
      if (error) { setBusy(false); return setErr(errText(error, t('limitReached'))) }
    } else {
      const { data, error } = await supabase.from('clients').insert(row).select('id').single()
      if (error) { setBusy(false); return setErr(errText(error, t('limitReached'))) }
      if (f.note.trim()) await supabase.from('client_notes').insert({ client_id: data.id, body: f.note.trim().slice(0, 2000) })
    }
    setBusy(false); onDone()
  }
  return (
    <form onSubmit={submit} className="card space-y-3" noValidate>
      <h2 className="font-semibold">{initial ? t('editClient') : t('addClient')}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label">{t('name')} *</label><input className="input" maxLength={120} value={f.name} onChange={set('name')} /></div>
        <div><label className="label">{t('company')}</label><input className="input" maxLength={120} value={f.company} onChange={set('company')} /></div>
        <div><label className="label">{t('email')}</label><input className="input" type="email" value={f.email} onChange={set('email')} /></div>
        <div><label className="label">{t('phone')}</label><input className="input" type="tel" value={f.phone} onChange={set('phone')} /></div>
      </div>
      {!initial && <div><label className="label">{t('firstNote')}</label><textarea className="input" rows={2} maxLength={2000} value={f.note} onChange={set('note')} /></div>}
      {err && <p className="text-sm text-red-600">{err} {err === t('limitReached') && <Link to="/pricing" className="underline">{t('pricing')}</Link>}</p>}
      <div className="flex gap-2"><button className="btn-primary" disabled={busy}>{t('save')}</button><button type="button" className="btn-ghost" onClick={onCancel}>{t('cancel')}</button></div>
    </form>
  )
}

export default function Clients() {
  const { t } = useLang()
  const { plan } = useAuth()
  const [rows, setRows] = useState<Client[]>([])
  const [q, setQ] = useState('')
  const [form, setForm] = useState<Client | 'new' | null>(null)

  const load = async () => {
    let query = supabase.from('clients').select('*').order('created_at', { ascending: false })
    const s = q.replace(/[,()%*\\]/g, ' ').trim()
    if (s) query = query.or(`name.ilike.%${s}%,email.ilike.%${s}%,phone.ilike.%${s}%,company.ilike.%${s}%`)
    const { data } = await query
    setRows((data as Client[]) ?? [])
  }
  useEffect(() => { const h = setTimeout(load, 250); return () => clearTimeout(h) }, [q])

  const remove = async (c: Client) => {
    if (!window.confirm(t('confirmDelete'))) return
    await supabase.from('clients').delete().eq('id', c.id); load()
  }
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{t('clients')}</h1>
        <button className="btn-primary" onClick={() => setForm('new')}>{t('addClient')}</button>
      </div>
      {form && <ClientForm initial={form === 'new' ? undefined : form} onCancel={() => setForm(null)} onDone={() => { setForm(null); load() }} />}
      <input className="input" placeholder={t('search')} value={q} onChange={e => setQ(e.target.value)} />
      {plan === 'free' && <p className="text-xs text-slate-500">{rows.length}/10 · {t('freePlan')}</p>}
      {rows.length === 0 ? <p className="text-sm text-slate-500">{t('noData')}</p> : (
        <ul className="space-y-2">
          {rows.map(c => (
            <li key={c.id} className="card flex flex-wrap items-center justify-between gap-2 !p-4">
              <div className="min-w-0">
                <Link to={`/app/clients/${c.id}`} className="font-semibold hover:text-brand">{c.name}</Link>
                <p className="truncate text-sm text-slate-500">{[c.company, c.email, c.phone].filter(Boolean).join(' · ')}</p>
              </div>
              <div className="flex gap-1"><button className="btn-ghost !py-1.5" onClick={() => setForm(c)}>{t('edit')}</button><button className="btn-danger !py-1.5" onClick={() => remove(c)}>{t('delete')}</button></div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
