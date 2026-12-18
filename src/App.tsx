import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { useAuth } from './lib/auth'
import { useLang } from './lib/i18n'
import { configured } from './lib/supabase'
import Landing from './pages/Landing'
import { AuthPage } from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Clients from './pages/Clients'
import ClientDetail from './pages/ClientDetail'
import Reminders from './pages/Reminders'
import Quotations from './pages/Quotations'
import Pricing from './pages/Pricing'
import Settings from './pages/Settings'

function Protected() {
  const { session, loading } = useAuth()
  if (loading) return <div className="p-8 text-slate-500">…</div>
  return session ? <Layout /> : <Navigate to="/login" replace />
}

export default function App() {
  const { t } = useLang()
  if (!configured) return <div className="m-6 rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm">{t('configMissing')}</div>
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/signup" element={<AuthPage mode="signup" />} />
      <Route path="/reset" element={<AuthPage mode="reset" />} />
      <Route path="/update-password" element={<AuthPage mode="update" />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/app" element={<Protected />}>
        <Route index element={<Dashboard />} />
        <Route path="clients" element={<Clients />} />
        <Route path="clients/:id" element={<ClientDetail />} />
        <Route path="reminders" element={<Reminders />} />
        <Route path="quotations" element={<Quotations />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
