import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useLang } from '../lib/i18n'
import { useAuth } from '../lib/auth'
import { emailOk } from '../lib/validate'
import { Logo, LangToggle } from '../components/Layout'

type Mode = 'login' | 'signup' | 'reset' | 'update'

export function AuthPage({ mode }: { mode: Mode }) {
  const { t } = useLang()
  const { session } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  if (session && (mode === 'login' || mode === 'signup')) return <Navigate to="/app" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(''); setMsg('')
    if (mode !== 'update' && !emailOk(email.trim())) return setErr(t('invalidEmail'))
    if ((mode === 'signup' || mode === 'update') && password.length < 8) return setErr(t('passShort'))
    if (mode === 'signup' && !name.trim()) return setErr(t('required'))
    if (mode === 'login' && !password) return setErr(t('required'))
    if (mode === 'update' && !session) return setErr(t('needLink'))
    setBusy(true)
    const em = email.trim()
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email: em, password })
      error ? setErr(error.message) : navigate('/app')
    } else if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email: em, password, options: { data: { full_name: name.trim().slice(0, 100) } } })
      if (error) setErr(error.message)
      else if (data.session) navigate('/app')
      else setMsg(t('checkEmail'))
    } else if (mode === 'reset') {
      await supabase.auth.resetPasswordForEmail(em, { redirectTo: `${window.location.origin}/update-password` })
      setMsg(t('resetSent'))
    } else {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) setErr(error.message); else { setMsg(t('passwordUpdated')); setTimeout(() => navigate('/app'), 1200) }
    }
    setBusy(false)
  }

  const title = mode === 'login' ? t('login') : mode === 'signup' ? t('signup') : mode === 'reset' ? t('sendReset') : t('newPassword')
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-light p-4">
      <div className="mb-4 flex w-full max-w-sm items-center justify-between"><Link to="/"><Logo /></Link><LangToggle /></div>
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4" noValidate>
        <h1 className="text-lg font-semibold">{title}</h1>
        {mode === 'signup' && <div><label className="label">{t('fullName')}</label><input className="input" maxLength={100} value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></div>}
        {mode !== 'update' && <div><label className="label">{t('email')}</label><input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></div>}
        {mode !== 'reset' && <div><label className="label">{mode === 'update' ? t('newPassword') : t('password')}</label><input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></div>}
        {err && <p className="text-sm text-red-600">{err}</p>}
        {msg && <p className="text-sm text-green-700">{msg}</p>}
        <button className="btn-primary w-full" disabled={busy}>{mode === 'update' ? t('updatePassword') : title}</button>
        <div className="space-y-1 text-center text-sm text-slate-600">
          {mode === 'login' && <><Link className="block text-brand" to="/reset">{t('forgot')}</Link><p>{t('noAccount')} <Link className="text-brand" to="/signup">{t('signup')}</Link></p></>}
          {mode === 'signup' && <p>{t('haveAccount')} <Link className="text-brand" to="/login">{t('login')}</Link></p>}
          {mode === 'reset' && <Link className="text-brand" to="/login">{t('back')}</Link>}
        </div>
      </form>
    </div>
  )
}
