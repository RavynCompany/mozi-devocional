import { Garden } from './Garden'
import { plots, stageFor } from '../lib/garden'
import { streak, togetherDates } from '../lib/progress'
import { useApp } from '../state/AppContext'

const COLORS = ['#f7b2c4', '#f9c9a7', '#c9b6f2', '#a9cdf0', '#f6d78b']

/** 🌸 Os dois leram hoje: nasce uma flor */
export function Celebration() {
  const { celebrate, dismissCelebrate, snap } = useApp()
  if (!celebrate) return null
  const dates = togetherDates(snap.readings)
  const s = streak(dates)
  const stage = stageFor(dates.size)
  const grew = stage.min === dates.size && dates.size > 0
  return (
    <div className="celebration" onClick={dismissCelebrate} role="dialog">
      <div className="petals" aria-hidden>
        {Array.from({ length: 22 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 47) % 100}%`, animationDelay: `${(i % 9) * 0.25}s`, background: COLORS[i % COLORS.length] }} />
        ))}
      </div>
      <div className="celebration-card">
        <Garden plots={plots(snap.readings)} stage={stage.index} moods={{ anna: 'feliz', vini: 'feliz' }} sky="dia" />
        <h2>{grew ? `A árvore virou ${stage.name.toLowerCase()}! ${stage.emoji}` : 'Nasceu uma flor 🌸'}</h2>
        <p className="muted">{s > 1 ? `Os dois leram hoje, ${s} dias seguidos juntos na Palavra 🤍` : 'Os dois leram hoje. Mais um dia juntos na Palavra 🤍'}</p>
        <p className="verse-quote">“Melhor é serem dois do que um.” <span className="muted small">Eclesiastes 4:9</span></p>
        <button className="btn primary">Amém 🙏</button>
      </div>
    </div>
  )
}
