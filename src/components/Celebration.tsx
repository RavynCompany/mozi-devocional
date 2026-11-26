import { Avatar } from './Avatar'
import { streak, togetherDates } from '../lib/progress'
import { useApp } from '../state/AppContext'

/** 🎉 Os dois leram hoje */
export function Celebration() {
  const { celebrate, dismissCelebrate, snap } = useApp()
  if (!celebrate) return null
  const s = streak(togetherDates(snap.readings))
  return (
    <div className="celebration" onClick={dismissCelebrate} role="dialog">
      <div className="confetti" aria-hidden>
        {Array.from({ length: 24 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 41) % 100}%`, animationDelay: `${(i % 8) * 0.15}s`, background: ['#a855f7', '#3b82f6', '#f472b6', '#fbbf24'][i % 4] }} />
        ))}
      </div>
      <div className="celebration-card">
        <div className="duo">
          <Avatar who="anna" size={80} mood="feliz" bible />
          <span className="heart">♥</span>
          <Avatar who="vini" size={80} mood="feliz" bible />
        </div>
        <h2>Os dois leram hoje! 🙌</h2>
        <p className="muted">{s > 1 ? `${s} dias seguidos juntos na Palavra 🔥` : 'Mais um dia juntos na Palavra 🤍'}</p>
        <p className="verse-quote">“Melhor é serem dois do que um.” <span className="muted small">Eclesiastes 4:9</span></p>
        <button className="btn primary">Amém 🙏</button>
      </div>
    </div>
  )
}
