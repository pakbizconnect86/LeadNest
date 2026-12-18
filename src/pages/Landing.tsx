import { Link } from 'react-router-dom'
import { useLang, type Key } from '../lib/i18n'
import { useAuth } from '../lib/auth'
import { Logo, LangToggle } from '../components/Layout'

export default function Landing() {
  const { t } = useLang()
  const { session } = useAuth()
  const feats: [Key, Key][] = [['dashboard', 'fd1'], ['clients', 'fd2'], ['reminders', 'fd3'], ['notes', 'fd4'], ['quotations', 'fd5']]
  return (
    <div>
      <header className="mx-auto flex max-w-5xl items-center justify-between p-4">
        <Logo />
        <div className="flex items-center gap-2">
          <LangToggle />
          <Link to="/pricing" className="hidden px-2 text-sm font-medium sm:block">{t('pricing')}</Link>
          <Link to={session ? '/app' : '/login'} className="btn-ghost">{session ? t('dashboard') : t('login')}</Link>
        </div>
      </header>
      <section className="bg-gradient-to-b from-brand-light to-white px-4 py-16 text-center md:py-24">
        <h1 className="mx-auto max-w-2xl text-3xl font-bold text-navy md:text-5xl">{t('tagline')}</h1>
        <p className="mx-auto mt-4 max-w-xl text-slate-600">{t('heroSub')}</p>
        <Link to="/signup" className="btn-primary mt-8 !px-6 !py-3">{t('getStarted')}</Link>
      </section>
      <section className="mx-auto grid max-w-5xl gap-4 px-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {feats.map(([a, b]) => (
          <div key={a} className="card"><h3 className="font-semibold text-brand">{t(a)}</h3><p className="mt-1 text-sm text-slate-600">{t(b)}</p></div>
        ))}
      </section>
      <section className="bg-navy px-4 py-12 text-center text-white">
        <p className="text-lg font-semibold">{t('freePlan')} {t('proPlan')}</p>
        <Link to="/pricing" className="btn mt-4 bg-white text-navy hover:bg-brand-light">{t('pricing')}</Link>
      </section>
    </div>
  )
}
