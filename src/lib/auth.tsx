import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

type Plan = 'free' | 'pro'
interface Ctx { session: Session | null; loading: boolean; plan: Plan; refreshPlan: () => void }
const AuthCtx = createContext<Ctx>({ session: null, loading: true, plan: 'free', refreshPlan: () => {} })
export const useAuth = () => useContext(AuthCtx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [plan, setPlan] = useState<Plan>('free')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false) })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  // Display only. The database enforces limits independently of this value.
  const refreshPlan = useCallback(async () => {
    if (!session) return setPlan('free')
    const { data } = await supabase.from('subscriptions').select('plan,status,current_period_end').maybeSingle()
    const ok = data && data.plan === 'pro' && data.status === 'active' && (!data.current_period_end || new Date(data.current_period_end) > new Date())
    setPlan(ok ? 'pro' : 'free')
  }, [session])
  useEffect(() => { refreshPlan() }, [refreshPlan])

  return <AuthCtx.Provider value={{ session, loading, plan, refreshPlan }}>{children}</AuthCtx.Provider>
}
