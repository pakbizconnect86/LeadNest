import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useLang, type Key } from '../lib/i18n'
import { useAuth } from '../lib/auth'

export function LangToggle() {
  const { lang, setLang } = useLang()
  return (
    <button className="btn-ghost !px-3 !py-1.5" onClick={() => setLang(lang === 'en' ? 'ur' : 'en')} aria-label="Language">
      {lang === 'en' ? 'اردو' : 'English'}
    </button>
  )
}

export function Logo() {
  return <span className="text-xl font-bold text-navy">Lead<span className="text-brand">Nest</span></span>
}

const nav: { to: string; k: Key; end?: boolean }[] = [
  { to: '/app', k: 'dashboard', end: true }, { to: '/app/clients', k: 'clients' }, { to: '/app/reminders', k: 'reminders' },
  { to: '/app/quotations', k: 'quotations' }, { to: '/app/settings', k: 'settings' },
]
const link = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand-light text-brand' : 'text-slate-600 hover:bg-slate-50'}`

export default function Layout() {
  const { t } = useLang()
  const { plan } = useAuth()
  const navigate = useNavigate()
  const logout = async () => { await supabase.auth.signOut(); navigate('/') }
  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 start-0 hidden w-60 flex-col border-e border-slate-200 bg-white p-4 md:flex">
        <div className="mb-6 px-2"><Logo /></div>
        <nav className="flex-1 space-y-1">
          {nav.map(n => <NavLink key={n.to} to={n.to} end={n.end} className={link}>{t(n.k)}</NavLink>)}
          <NavLink to="/pricing" className={link}>{t('pricing')}</NavLink>
        </nav>
        <div className="space-y-2">
          <span className="inline-block rounded-full bg-navy px-3 py-1 text-xs font-semibold text-white">{plan === 'pro' ? t('pro') : t('free')}</span>
          <div className="flex gap-2"><LangToggle /><button className="btn-ghost !px-3 !py-1.5" onClick={logout}>{t('logout')}</button></div>
        </div>
      </aside>
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
        <Logo /><LangToggle />
      </header>
      <main className="mx-auto max-w-5xl p-4 pb-24 md:ms-60 md:p-8 md:pb-8"><Outlet /></main>
      <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-slate-200 bg-white md:hidden">
        {nav.map(n => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `py-3 text-center text-[11px] font-medium ${isActive ? 'text-brand' : 'text-slate-500'}`}>{t(n.k)}</NavLink>
        ))}
      </nav>
    </div>
  )
}
