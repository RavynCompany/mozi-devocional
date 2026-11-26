import { Garden } from '../components/Garden'
import { TopBar } from '../components/ui'
import { plots, STAGES, stageFor } from '../lib/garden'
import { bestStreak, personalStreak, streak, togetherDates } from '../lib/progress'
import { PROFILES } from '../profiles'
import { useApp } from '../state/AppContext'
import type { ProfileId } from '../types'

/** 🌳 As estações da árvore (as metas, sem placar: só os dois juntos) */
export function GoalsScreen() {
  const { snap } = useApp()
  const dates = togetherDates(snap.readings)
  const stage = stageFor(dates.size)

  return (
    <div className="page">
      <TopBar title="Estações da árvore" subtitle="Nosso jardim" backTo="/" />

      <section className="card stats">
        <div><strong>{dates.size}</strong><span className="muted small">dias lendo juntos</span></div>
        <div><strong>{streak(dates)}</strong><span className="muted small">seguidos agora</span></div>
        <div><strong>{bestStreak(dates)}</strong><span className="muted small">maior sequência</span></div>
      </section>

      <p className="hand note" style={{ color: 'var(--sage-d)' }}>
        “Ele é como árvore plantada junto a ribeiros de águas, a qual dá o seu fruto na estação própria.” <span className="muted small" style={{ fontFamily: 'Nunito' }}>Salmos 1:3</span>
      </p>

      <div className="seasons">
        {STAGES.map((s, i) => (
          <div key={s.name} className={`season-step ${i <= stage.index ? 'done' : ''} ${i === stage.index ? 'now' : ''}`}>
            <span className="season-emoji">{s.emoji}</span>
            <div>
              <strong>{s.name}</strong>
              <span className="muted small">{s.min === 0 ? 'o começo' : `${s.min} dia${s.min > 1 ? 's' : ''} juntos`} · {s.desc}</span>
            </div>
          </div>
        ))}
      </div>

      {stage.next && (
        <section className="card">
          <span className="eyebrow">Como vai ficar</span>
          <p className="muted small">A próxima estação: {stage.next.emoji} {stage.next.name}</p>
          <div className="garden-wrap" style={{ marginTop: 10 }}>
            <Garden plots={plots(snap.readings)} stage={stage.index + 1} moods={{ anna: 'feliz', vini: 'feliz' }} sky="dia" />
          </div>
        </section>
      )}

      <p className="muted small note">
        Ninguém ganha sozinho aqui: a árvore só cresce quando os dois leem no mesmo dia 💜💙
        <br />
        {(['anna', 'vini'] as ProfileId[]).map((w) => `${PROFILES[w].nickname}: ${personalStreak(snap.readings, w)} dia(s) seguidos`).join(' · ')}
      </p>
    </div>
  )
}
