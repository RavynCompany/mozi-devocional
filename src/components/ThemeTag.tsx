import { THEME } from '../lib/themes'
import type { Plan } from '../types'

/** 🌈 O tema do dia (só em planos temáticos) */
export function dayTheme(plan: Plan, index: number) {
  const m = plan.themes?.[index]
  const t = m && THEME[m.t]
  return t ? { ...m, theme: t } : null
}

export function ThemeTag({ plan, index }: { plan: Plan; index: number }) {
  const d = dayTheme(plan, index)
  if (!d) return null
  return (
    <span className="theme-tag" style={{ '--c': d.theme.color } as React.CSSProperties}>
      {d.theme.emoji} {d.theme.name}
    </span>
  )
}

/** Pergunta pra conversarem depois da leitura */
export function Ask({ plan, index }: { plan: Plan; index: number }) {
  const d = dayTheme(plan, index)
  if (!d) return null
  return (
    <div className="ask">
      <span className="eyebrow">Pra conversar juntos 💬</span>
      <span className="hand">{d.ask}</span>
    </div>
  )
}
