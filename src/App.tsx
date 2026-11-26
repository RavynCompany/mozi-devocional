import { useEffect, useState } from 'react'
import { backend } from './data/backend'
import { supabase } from './data/supabase'
import { isNetworkError, ME_KEY } from './data/offline'
import { AppProvider } from './state/AppContext'
import { useRoute } from './lib/router'
import { PROFILES } from './profiles'
import type { ProfileId } from './types'
import { Celebration } from './components/Celebration'
import { Login } from './screens/Login'
import { PickProfile } from './screens/PickProfile'
import { OfflineScreen } from './screens/OfflineScreen'
import { Home } from './screens/Home'
import { DayScreen } from './screens/DayScreen'
import { PlanScreen } from './screens/PlanScreen'
import { NewPlan } from './screens/NewPlan'
import { GoalsScreen } from './screens/GoalsScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { LettersScreen } from './screens/LettersScreen'

type Gate = { step: 'loading' } | { step: 'login' } | { step: 'pick' } | { step: 'offline' } | { step: 'ready'; me: ProfileId }

export default function App() {
  const [gate, setGate] = useState<Gate>({ step: 'loading' })

  async function resolve() {
    if (supabase) {
      const { data } = await supabase.auth.getSession()
      if (!data.session) {
        // Sem internet o login não renova: se este aparelho já tem conta e perfil, entra assim mesmo
        const stored = Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token'))
        const cachedMe = localStorage.getItem(ME_KEY)
        if (stored && cachedMe) return setGate({ step: 'ready', me: JSON.parse(cachedMe) as ProfileId })
        return setGate({ step: 'login' })
      }
    }
    let me: ProfileId | null
    try {
      me = await backend.getMe()
    } catch (e) {
      if (isNetworkError(e)) return setGate({ step: 'offline' })
      me = null
    }
    setGate(me ? { step: 'ready', me } : { step: 'pick' })
  }

  useEffect(() => {
    resolve()
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') resolve()
    })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (gate.step !== 'ready') return
    try {
      localStorage.setItem(ME_KEY, JSON.stringify(gate.me))
    } catch {
      /* sem storage */
    }
  }, [gate])

  // Cor do app = cor de quem está usando
  useEffect(() => {
    document.documentElement.style.setProperty('--me', gate.step === 'ready' ? PROFILES[gate.me].color : '#b79ae6')
  }, [gate])

  if (gate.step === 'loading') return <div className="center-screen"><div className="spinner" /></div>
  if (gate.step === 'offline') return <OfflineScreen onRetry={resolve} />
  if (gate.step === 'login') return <Login />
  if (gate.step === 'pick') return <PickProfile onPicked={(me) => setGate({ step: 'ready', me })} />

  return (
    <AppProvider
      me={gate.me}
      onLogout={async () => {
        await backend.signOut()
        location.hash = '/'
        resolve()
      }}
    >
      <Router />
      <Celebration />
    </AppProvider>
  )
}

function Router() {
  const route = useRoute()
  switch (route.name) {
    case 'day':
      return <DayScreen key={route.index} index={route.index} />
    case 'plan':
      return <PlanScreen />
    case 'new-plan':
      return <NewPlan />
    case 'goals':
      return <GoalsScreen />
    case 'letters':
      return <LettersScreen />
    case 'settings':
      return <SettingsScreen />
    default:
      return <Home />
  }
}
