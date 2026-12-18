import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useAuth } from '../lib/auth'
import { isPakistan } from '../lib/validate'
import { Logo, LangToggle } from '../components/Layout'

const checkoutUrl = (import.meta.env.VITE_CHECKOUT_URL as string | undefined) || ''

export default function Pricing() {
  const { t } = useLang()
  const { session, plan } = useAuth()
  const [pk, setPk] = useState(isPakistan())
  return (
    <div className="mx-auto max-w-3xl p-4">
      <header className="mb-8 flex items-center justify-between"><Link to={session ? '/app' : '/'}><Logo /></Link><LangToggle /></header>
      <h1 className="mb-1 text-2xl font-bold">{t('pricing')}</h1>
      <p className="mb-4 text-slate-600">{t('bestFor')}</p>
      <div className="mb-6 inline-flex rounded-lg border border-slate-200 p-1 text-sm">
        {[false, true].map(v => (
          <button key={String(v)} onClick={() => setPk(v)} className={`rounded-md px-3 py-1.5 ${pk === v ? 'bg-navy text-white' : 'text-slate-600'}`}>{v ? t('pakistan') : t('international')}</button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card">
          <h2 className="font-semibold">{t('free')}</h2>
          <p className="my-2 text-3xl font-bold">{pk ? 'PKR 0' : '$0'}</p>
          <p className="text-sm text-slate-600">{t('freeF')}</p>
          {plan === 'free' && session && <p className="mt-4 text-sm font-medium text-brand">{t('currentPlan')}</p>}
          {!session && <Link to="/signup" className="btn-ghost mt-4 w-full">{t('getStarted')}</Link>}
        </div>
        <div className="card border-brand ring-2 ring-brand/20">
          <h2 className="font-semibold text-brand">{t('pro')}</h2>
          <p className="my-2 text-3xl font-bold">{pk ? 'PKR 499' : '$5'}<span className="text-sm font-normal text-slate-500">{t('perMonth')}</span></p>
          <p className="text-sm text-slate-600">{t('proF')}</p>
          {plan === 'pro' ? <p className="mt-4 text-sm font-medium text-brand">{t('currentPlan')}</p>
            : checkoutUrl && session ? <a href={checkoutUrl} className="btn-primary mt-4 w-full">{t('upgrade')}</a>
            : <><button className="btn-primary mt-4 w-full" disabled>{t('upgrade')}</button><p className="mt-2 text-xs text-slate-500">{t('paymentsOff')}</p></>}
        </div>
      </div>
    </div>
  )
}
