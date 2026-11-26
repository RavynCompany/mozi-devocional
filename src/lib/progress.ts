import type { Plan, ProfileId, Reading } from '../types'
import { addDays, dayKey, todayKey } from './dates'

export const activePlan = (plans: Plan[]) => plans.find((p) => p.active) ?? null

/** Dias do plano que a pessoa já leu */
export function readSet(plan: Plan, readings: Reading[], who: ProfileId) {
  return new Set(readings.filter((r) => r.plan_id === plan.id && r.profile_id === who).map((r) => r.day_index))
}

/** Próxima leitura da pessoa (o primeiro dia ainda não lido); null = terminou */
export function nextDay(plan: Plan, done: Set<number>) {
  for (let i = 0; i < plan.days.length; i++) if (!done.has(i)) return i
  return null
}

/** Datas (AAAA-MM-DD) em que a pessoa leu alguma coisa */
export function readDates(readings: Reading[], who: ProfileId) {
  return new Set(readings.filter((r) => r.profile_id === who).map((r) => dayKey(r.read_at)))
}

export const readOn = (readings: Reading[], who: ProfileId, date = todayKey()) => readDates(readings, who).has(date)

/** Datas em que OS DOIS leram */
export function togetherDates(readings: Reading[]) {
  const a = readDates(readings, 'anna')
  const v = readDates(readings, 'vini')
  return new Set([...a].filter((d) => v.has(d)))
}

/**
 * 🔥 Sequência dos dois juntos: dias seguidos em que os dois leram.
 * Se hoje ainda não leram, conta até ontem (a sequência não quebra antes do fim do dia).
 */
export function streak(dates: Set<string>) {
  let d = dates.has(todayKey()) ? todayKey() : addDays(todayKey(), -1)
  let n = 0
  while (dates.has(d)) {
    n++
    d = addDays(d, -1)
  }
  return n
}

/** Maior sequência que já fizeram */
export function bestStreak(dates: Set<string>) {
  const sorted = [...dates].sort()
  let best = 0
  let run = 0
  let prev: string | null = null
  for (const d of sorted) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  return best
}

/** Dias seguidos de uma pessoa (pra mostrar baixinho, sem comparar) */
export const personalStreak = (readings: Reading[], who: ProfileId) => streak(readDates(readings, who))

/** Quantos dias do plano os dois já leram */
export function bothDone(plan: Plan, readings: Reading[]) {
  const a = readSet(plan, readings, 'anna')
  const v = readSet(plan, readings, 'vini')
  return [...a].filter((i) => v.has(i)).length
}
