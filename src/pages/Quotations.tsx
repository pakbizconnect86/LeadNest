import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useLang } from '../lib/i18n'
import { useAuth } from '../lib/auth'
import { totals, money } from '../lib/calc'
import { downloadPdf } from '../lib/pdf'
import { emailOk, isPakistan } from '../lib/validate'
import type { Client, QItem, Quotation } from '../types'

const blank = (): QItem => ({ description: '', quantity: 1, unit_price: 0 })

export default function Quotations() {
  const { t, fmt } = useLang()
  const { plan } = useAuth()
  const [list, setList] = useState<Quotation[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [open, setOpen] = useState(false)
  const [err, setErr] = useState('')
  const [f, setF] = useState({ client_id: '', name: '', email: '', company: '', number: '', currency: isPakistan() ? 'PKR' : 'USD', discount: 0 })
  const [items, setItems] = useState<QItem[]>([blank()])

  const load = async () => {
    const [q, c] = await Promise.all([
      supabase.from('quotations').select('*, quotation_items(*)').order('created_at', { ascending: false }),
      supabase.from('clients').select('*').order('name'),
    ])
    const rows = (q.data as Quotation[]) ?? []
    setList(rows); setClients((c.data as Client[]) ?? [])
    setF(p => ({ ...p, number: p.number || `Q-${String(rows.length + 1).padStart(4, '0')}` }))
  }
  useEffect(() => { load() }, [])

  const pick = (id: string) => {
    const c = clients.find(x => x.id === id)
    setF({ ...f, client_id: id, name: c?.name ?? f.name, email: c?.email ?? f.email, company: c?.company ?? f.company })
  }
  const setItem = (i: number, patch: Partial<QItem>) => setItems(items.map((x, j) => (j === i ? { ...x, ...patch } : x)))
  const sum = totals(items, f.discount)

  const save = async (e: FormEvent) => {
    e.preventDefault(); setErr('')
    const clean = items.filter(i => i.description.trim())
    if (!f.name.trim() || !f.number.trim() || clean.length === 0) return setErr(t('required'))
    if (f.email.trim() && !emailOk(f.email.trim())) return setErr(t('invalidEmail'))
    if (clean.some(i => !(i.quantity > 0) || i.unit_price < 0 || isNaN(i.unit_price))) return setErr(t('required'))
    if (f.discount < 0 || f.discount > 100) return setErr(t('required'))
    const { data, error } = await supabase.from('quotations').insert({
      client_id: f.client_id || null, number: f.number.trim(), client_name: f.name.trim(), client_email: f.email.trim() || null,
      client_company: f.company.trim() || null, currency: f.currency, discount_percent: f.discount,
    }).select('id').single()
    if (error) return setErr(error.message)
    const { error: e2 } = await supabase.from('quotation_items').insert(clean.map(i => ({ quotation_id: data.id, description: i.description.trim(), quantity: i.quantity, unit_price: i.unit_price })))
    if (e2) { await supabase.from('quotations').delete().eq('id', data.id); return setErr(e2.message) }
    setOpen(false); setItems([blank()]); setF(p => ({ ...p, client_id: '', name: '', email: '', company: '', number: '', discount: 0 })); load()
  }
  const del = async (q: Quotation) => { if (window.confirm(t('confirmDelete'))) { await supabase.from('quotations').delete().eq('id', q.id); load() } }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">{t('quotations')}</h1><button className="btn-primary" onClick={() => setOpen(true)}>{t('newQuotation')}</button></div>
      {open && (
        <form onSubmit={save} className="card space-y-3" noValidate>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label">{t('client')}</label><select className="input" value={f.client_id} onChange={e => pick(e.target.value)}><option value="">{t('selectClient')}</option>{clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            <div><label className="label">{t('number')}</label><input className="input" maxLength={40} value={f.number} onChange={e => setF({ ...f, number: e.target.value })} /></div>
            <div><label className="label">{t('name')} *</label><input className="input" maxLength={120} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></div>
            <div><label className="label">{t('company')}</label><input className="input" maxLength={120} value={f.company} onChange={e => setF({ ...f, company: e.target.value })} /></div>
            <div><label className="label">{t('email')}</label><input className="input" type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></div>
            <div><label className="label">{t('currency')}</label><select className="input" value={f.currency} onChange={e => setF({ ...f, currency: e.target.value })}><option>USD</option><option>PKR</option></select></div>
          </div>
          <h3 className="pt-2 text-sm font-semibold">{t('items')}</h3>
          {items.map((it, i) => (
            <div key={i} className="grid grid-cols-6 gap-2">
              <input className="input col-span-6 sm:col-span-3" placeholder={t('description')} maxLength={300} value={it.description} onChange={e => setItem(i, { description: e.target.value })} />
              <input className="input col-span-2 sm:col-span-1" type="number" min="0.01" step="any" placeholder={t('quantity')} value={it.quantity} onChange={e => setItem(i, { quantity: parseFloat(e.target.value) || 0 })} />
              <input className="input col-span-3 sm:col-span-1" type="number" min="0" step="any" placeholder={t('unitPrice')} value={it.unit_price} onChange={e => setItem(i, { unit_price: parseFloat(e.target.value) || 0 })} />
              <button type="button" className="btn-danger col-span-1 !px-0" onClick={() => setItems(items.length > 1 ? items.filter((_, j) => j !== i) : items)} aria-label={t('delete')}>✕</button>
            </div>
          ))}
          <button type="button" className="btn-ghost" onClick={() => setItems([...items, blank()])}>{t('addItem')}</button>
          <div className="flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="w-32"><label className="label">{t('discount')}</label><input className="input" type="number" min="0" max="100" step="any" value={f.discount} onChange={e => setF({ ...f, discount: parseFloat(e.target.value) || 0 })} /></div>
            <div className="text-end text-sm"><p>{t('subtotal')}: {money(sum.subtotal, f.currency)}</p><p>− {money(sum.discount, f.currency)}</p><p className="text-lg font-bold text-brand">{t('total')}: {money(sum.total, f.currency)}</p></div>
          </div>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <div className="flex gap-2"><button className="btn-primary">{t('saveQuotation')}</button><button type="button" className="btn-ghost" onClick={() => setOpen(false)}>{t('cancel')}</button></div>
        </form>
      )}
      {list.length === 0 ? <p className="text-sm text-slate-500">{t('noData')}</p> : (
        <ul className="space-y-2">
          {list.map(q => (
            <li key={q.id} className="card flex flex-wrap items-center justify-between gap-2 !p-4">
              <div><p className="font-semibold">{q.number} · {q.client_name}</p><p className="text-sm text-slate-500">{fmt(q.created_at)} · {money(totals(q.quotation_items, q.discount_percent).total, q.currency)}</p></div>
              <div className="flex items-center gap-1">
                {plan === 'pro' ? <button className="btn-ghost !py-1.5" onClick={() => downloadPdf(q)}>{t('downloadPdf')}</button>
                  : <Link to="/pricing" className="btn-ghost !py-1.5 opacity-70" title={t('proOnly')}>{t('downloadPdf')} 🔒</Link>}
                <button className="btn-danger !py-1.5" onClick={() => del(q)}>{t('delete')}</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
