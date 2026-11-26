import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { backend } from '../data/backend'
import type { SyncStatus } from '../data/offline'
import { fmtReading } from '../lib/bible'
import { todayKey } from '../lib/dates'
import { activePlan, readOn } from '../lib/progress'
import { PROFILES } from '../profiles'
import type { Letter, Plan, ProfileId, SettingKey, Snapshot } from '../types'

interface Ctx {
  me: ProfileId
  snap: Snapshot
  loading: boolean
  error: string | null
  plan: Plan | null
  sync: SyncStatus | null
  /** Os dois acabaram de completar a leitura de hoje (mostra a comemoração) */
  celebrate: boolean
  dismissCelebrate(): void
  /** Marca/desmarca; devolve o id da leitura criada (pra escrever o "ficou no coração") */
  toggleRead(dayIndex: number, who: ProfileId): Promise<string | null>
  saveNote(readingId: string, note: string): Promise<void>
  writeLetter(text: string, unlockDays: number): Promise<void>
  openLetter(id: string): Promise<void>
  deleteLetter(id: string): Promise<void>
  /** Segura a comemoração enquanto uma janelinha está aberta */
  setHold(v: boolean): void
  startPlan(p: Omit<Plan, 'id' | 'created_at' | 'active' | 'finished_at' | 'created_by' | 'themes'> & { themes?: Plan['themes'] }): Promise<void>
  finishPlan(id: string): Promise<void>
  stopPlan(id: string): Promise<void>
  resumePlan(id: string): Promise<void>
  deletePlan(id: string): Promise<void>
  setSetting(key: SettingKey, value: string | null): Promise<void>
  logout(): void
}

const AppCtx = createContext<Ctx | null>(null)
const empty: Snapshot = { plans: [], readings: [], letters: [], settings: {} }
const CELEBRATED = 'mozi-devocional:celebrated'

export function AppProvider({ me, onLogout, children }: { me: ProfileId; onLogout: () => void; children: ReactNode }) {
  const [snap, setSnap] = useState<Snapshot>(empty)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sync, setSync] = useState<SyncStatus | null>(null)
  const [celebrate, setCelebrate] = useState(false)
  const [hold, setHold] = useState(false)
  const loadingRef = useRef(false)

  const reload = useCallback(async () => {
    if (loadingRef.current) return
    loadingRef.current = true
    try {
      setSnap(await backend.load())
      setError(null)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      loadingRef.current = false
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
    const off = backend.subscribe(reload)
    const offStatus = backend.onStatus?.(setSync)
    return () => {
      off()
      offStatus?.()
    }
  }, [reload])

  // 🎉 Quando os dois completam o dia (uma vez por dia, em cada celular)
  const bothToday = readOn(snap.readings, 'anna') && readOn(snap.readings, 'vini')
  useEffect(() => {
    if (loading || !bothToday) return
    try {
      if (localStorage.getItem(CELEBRATED) === todayKey()) return
      localStorage.setItem(CELEBRATED, todayKey())
    } catch {
      /* sem storage */
    }
    setCelebrate(true)
  }, [bothToday, loading])

  /** Mostra na hora (antes do servidor responder) */
  const local = (f: (s: Snapshot) => Snapshot) => setSnap((s) => f(s))

  const plan = activePlan(snap.plans)

  const value = useMemo<Ctx>(
    () => ({
      me,
      snap,
      loading,
      error,
      plan,
      sync,
      celebrate: celebrate && !hold,
      setHold,
      dismissCelebrate: () => setCelebrate(false),
      async toggleRead(dayIndex, who) {
        if (!plan) return null
        const existing = snap.readings.find((r) => r.plan_id === plan.id && r.day_index === dayIndex && r.profile_id === who)
        if (existing) {
          local((s) => ({ ...s, readings: s.readings.filter((r) => r.id !== existing.id) }))
          await backend.remove('readings', existing.id)
          await reload()
          return null
        } else {
          const row = { id: crypto.randomUUID(), plan_id: plan.id, day_index: dayIndex, profile_id: who, marked_by: me, read_at: new Date().toISOString() }
          local((s) => ({ ...s, readings: [...s.readings, row] }))
          await backend.insert('readings', row)
          const ref = fmtReading(plan.days[dayIndex] ?? [])
          const nick = PROFILES[who].nickname
          // Avisa o mozi só na primeira leitura do dia
          if (who === me && !readOn(snap.readings, me)) await backend.notifyPartner('read', `${who === 'anna' ? 'A' : 'O'} ${nick} leu ${ref} e plantou uma semente 🌱`)
          await reload()
          return row.id
        }
      },
      async saveNote(readingId, note) {
        const text = note.trim().slice(0, 280) || null
        local((s) => ({ ...s, readings: s.readings.map((r) => (r.id === readingId ? { ...r, note: text } : r)) }))
        await backend.update('readings', readingId, { note: text })
        if (text) await backend.notifyPartner('note', text)
        await reload()
      },
      async writeLetter(text, unlockDays) {
        const row: Letter = { id: crypto.randomUUID(), from_profile: me, to_profile: me === 'anna' ? 'vini' : 'anna', text: text.trim(), unlock_days: unlockDays, opened_at: null, created_at: new Date().toISOString() }
        local((s) => ({ ...s, letters: [...s.letters, row] }))
        await backend.insert('letters', row)
        await backend.notifyPartner('letter', `Abre quando vocês completarem ${unlockDays} dias lendo juntos`)
        await reload()
      },
      async openLetter(id) {
        local((s) => ({ ...s, letters: s.letters.map((l) => (l.id === id ? { ...l, opened_at: new Date().toISOString() } : l)) }))
        await backend.update('letters', id, { opened_at: new Date().toISOString() })
        await reload()
      },
      async deleteLetter(id) {
        local((s) => ({ ...s, letters: s.letters.filter((l) => l.id !== id) }))
        await backend.remove('letters', id)
        await reload()
      },
      async startPlan(p) {
        // Só um plano por vez: pausa o atual
        for (const old of snap.plans.filter((x) => x.active)) await backend.update('plans', old.id, { active: false })
        const row: Plan = { ...p, id: crypto.randomUUID(), created_at: new Date().toISOString(), active: true, finished_at: null, created_by: me }
        local((s) => ({ ...s, plans: [...s.plans.map((x) => ({ ...x, active: false })), row] }))
        await backend.insert('plans', row)
        await backend.notifyPartner('plan', `Plano novo: ${p.name} 📖`)
        await reload()
      },
      async finishPlan(id) {
        await backend.update('plans', id, { active: false, finished_at: new Date().toISOString() })
        await reload()
      },
      async stopPlan(id) {
        await backend.update('plans', id, { active: false })
        await reload()
      },
      async resumePlan(id) {
        for (const old of snap.plans.filter((x) => x.active)) await backend.update('plans', old.id, { active: false })
        await backend.update('plans', id, { active: true })
        await reload()
      },
      async deletePlan(id) {
        await backend.remove('plans', id)
        await reload()
      },
      async setSetting(key, v) {
        await backend.setSetting(key, v)
        await reload()
      },
      logout: onLogout,
    }),
    [me, snap, loading, error, plan, sync, celebrate, hold, reload, onLogout],
  )

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export function useApp() {
  const c = useContext(AppCtx)
  if (!c) throw new Error('useApp fora do AppProvider')
  return c
}
