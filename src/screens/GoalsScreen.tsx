import { Progress, TopBar } from '../components/ui'
import { goals } from '../lib/goals'
import { bestStreak, personalStreak, streak, togetherDates } from '../lib/progress'
import { PROFILES } from '../profiles'
import { useApp } from '../state/AppContext'
import type { ProfileId } from '../types'

export function GoalsScreen() {
  const { snap } = useApp()
  const dates = togetherDates(snap.readings)
  const list = goals(snap.plans, snap.readings)
  const done = list.filter((g) => g.done).length

  return (
    <div className="page">
      <TopBar title="Metas dos dois" subtitle={`${done} de ${list.length} conquistadas`} backTo="/" />

      <section className="card stats">
        <div><strong>{streak(dates)}</strong><span className="muted small">dias seguidos juntos</span></div>
        <div><strong>{bestStreak(dates)}</strong><span className="muted small">recorde juntos</span></div>
        <div><strong>{dates.size}</strong><span className="muted small">dias lendo juntos</span></div>
      </section>

      <p className="muted small note">
        Aqui ninguém ganha sozinho: a meta só conta quando os dois leem no mesmo dia 💜💙
        <br />
        {(['anna', 'vini'] as ProfileId[]).map((w) => `${PROFILES[w].nickname}: ${personalStreak(snap.readings, w)} dia(s) seguidos`).join(' · ')}
      </p>

      <div className="goal-grid">
        {list.map((g) => (
          <div key={g.id} className={`card goal ${g.done ? 'done' : ''}`}>
            <span className="goal-emoji">{g.emoji}</span>
            <strong>{g.title}</strong>
            <span className="muted small">{g.desc}</span>
            {!g.done && <Progress value={g.progress} />}
            <span className="goal-hint small">{g.done ? 'Conquistada ✓' : g.hint}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
