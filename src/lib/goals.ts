import type { Plan, Reading } from '../types'
import { bestStreak, bothDone, togetherDates } from './progress'

/** 🎯 Metas dos dois juntos (nada de placar: ou os dois conquistam, ou ninguém) */
export interface Goal {
  id: string
  emoji: string
  title: string
  desc: string
  /** 0–1 */
  progress: number
  done: boolean
  hint: string
}

const STREAKS: [number, string, string][] = [
  [3, '🌱', 'Sementinha'],
  [7, '🕯️', 'Uma semana juntos'],
  [14, '🌿', 'Duas semanas firmes'],
  [30, '🔥', 'Um mês na Palavra'],
  [50, '⛪', 'Cinquenta dias'],
  [100, '🏔️', 'Cem dias juntos'],
  [200, '🌳', 'Árvore plantada junto às águas'],
  [365, '👑', 'Um ano inteiro'],
]

const TOTAL: [number, string, string][] = [
  [1, '🙏', 'Primeira leitura juntos'],
  [10, '📜', '10 dias lendo juntos'],
  [40, '🏜️', '40 dias'],
  [120, '📚', '120 dias'],
]

export function goals(plans: Plan[], readings: Reading[]): Goal[] {
  const dates = togetherDates(readings)
  const best = bestStreak(dates)
  const total = dates.size
  const finished = plans.filter((p) => p.finished_at).length

  const out: Goal[] = [
    ...TOTAL.map(([n, emoji, title]) => ({
      id: `total-${n}`,
      emoji,
      title,
      desc: n === 1 ? 'Os dois leram no mesmo dia' : `${n} dias em que os dois leram`,
      progress: Math.min(1, total / n),
      done: total >= n,
      hint: `${Math.min(total, n)}/${n}`,
    })),
    ...STREAKS.map(([n, emoji, title]) => ({
      id: `streak-${n}`,
      emoji,
      title,
      desc: `${n} dias seguidos, os dois`,
      progress: Math.min(1, best / n),
      done: best >= n,
      hint: `${Math.min(best, n)}/${n}`,
    })),
    {
      id: 'plano-1',
      emoji: '🏁',
      title: 'Primeiro plano concluído',
      desc: 'Os dois terminaram um plano inteiro',
      progress: finished ? 1 : Math.max(0, ...plans.map((p) => bothDone(p, readings) / Math.max(1, p.days.length))),
      done: finished >= 1,
      hint: finished ? '✓' : 'em andamento',
    },
  ]
  return out
}
