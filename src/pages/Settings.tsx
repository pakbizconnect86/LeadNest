import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useLang } from '../lib/i18n'
import { useAuth } from '../lib/auth'

export default function Settings() {
  const { t, lang, setLang } = useLang()
  const { session, plan } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => { supabase.from('profiles').select('full_name').maybeSingle().then(r => setName(r.data?.full_name ?? '')) }, [])

  const save = async () => {
    const { error } = await supabase.from('profiles').update({ full_name: name.trim().slice(0, 100), language: lang }).eq('id', session!.user.id)
    setMsg(error ? error.message : t('saved'))
  }
  const logout = async () => { await supabase.auth.signOut(); navigate('/') }
  return (
    <div className="max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">{t('settings')}</h1>
      <div className="card space-y-3">
        <div><label className="label">{t('email')}</label><input className="input bg-slate-50" value={session?.user.email ?? ''} disabled /></div>
        <div><label className="label">{t('fullName')}</label><input className="input" maxLength={100} value={name} onChange={e => setName(e.target.value)} /></div>
        <div><label className="label">{t('language')}</label>
          <select className="input" value={lang} onChange={e => setLang(e.target.value as 'en' | 'ur')}><option value="en">English</option><option value="ur">اردو</option></select></div>
        <div className="flex items-center gap-3"><button className="btn-primary" onClick={save}>{t('save')}</button>{msg && <span className="text-sm text-slate-600">{msg}</span>}</div>
      </div>
      <div className="card flex items-center justify-between">
        <div><p className="text-sm text-slate-500">{t('plan')}</p><p className="font-semibold">{plan === 'pro' ? t('pro') : t('free')}</p></div>
        {plan === 'free' && <Link to="/pricing" className="btn-ghost">{t('pricing')}</Link>}
      </div>
      <button className="btn-ghost" onClick={logout}>{t('logout')}</button>
    </div>
  )
}
