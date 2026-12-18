import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useLang } from '../lib/i18n'

interface Act { at: string; label: string; to: string }

export default function Dashboard() {
  const { t, fmt } = useLang()
  const [c, setC] = useState<[number, number, number]>([0, 0, 0])
  const [acts, setActs] = useState<Act[]>([])

  useEffect(() => {
    const count = (tbl: string, f?: (q: any) => any) => {
      let q = supabase.from(tbl).select('id', { count: 'exact', head: true })
      if (f) q = f(q)
      return q.then(r => r.count ?? 0)
    }
    Promise.all([count('clients'), count('reminders', q => q.eq('completed', false)), count('quotations')]).then(v => setC(v as [number, number, number]))
    Promise.all([
      supabase.from('clients').select('id,name,created_at').order('created_at', { ascending: false }).limit(5),
      supabase.from('reminders').select('title,created_at,client_id').order('created_at', { ascending: false }).limit(5),
      supabase.from('quotations').select('number,client_name,created_at').order('created_at', { ascending: false }).limit(5),
    ]).then(([a, b, q]) => {
      const list: Act[] = [
        ...(a.data ?? []).map(x => ({ at: x.created_at, label: `${t('actClient')}: ${x.name}`, to: `/app/clients/${x.id}` })),
        ...(b.data ?? []).map(x => ({ at: x.created_at, label: `${t('actReminder')}: ${x.title}`, to: `/app/clients/${x.client_id}` })),
        ...(q.data ?? []).map(x => ({ at: x.created_at, label: `${t('actQuote')} ${x.number} — ${x.client_name}`, to: '/app/quotations' })),
      ]
      setActs(list.sort((x, y) => +new Date(y.at) - +new Date(x.at)).slice(0, 8))
    })
  }, [])

  const stats = [[t('totalClients'), c[0]], [t('pendingFollowups'), c[1]], [t('totalQuotations'), c[2]]] as const
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('dashboard')}</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(([l, v]) => <div key={l} className="card"><p className="text-sm text-slate-500">{l}</p><p className="mt-1 text-3xl font-bold text-brand">{v}</p></div>)}
      </div>
      <div className="card">
        <h2 className="mb-3 font-semibold">{t('recentActivity')}</h2>
        {acts.length === 0 ? <p className="text-sm text-slate-500">{t('noData')}</p> : (
          <ul className="divide-y divide-slate-100">
            {acts.map((a, i) => <li key={i} className="flex flex-col gap-0.5 py-2 text-sm sm:flex-row sm:justify-between"><Link to={a.to} className="font-medium hover:text-brand">{a.label}</Link><span className="text-slate-500">{fmt(a.at)}</span></li>)}
          </ul>
        )}
      </div>
    </div>
  )
}
