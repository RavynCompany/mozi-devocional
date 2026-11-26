import { fmtReading } from '../lib/bible'
import { dayKey } from '../lib/dates'
import { kindFor, petalFor } from '../lib/garden'
import { PROFILES } from '../profiles'
import { useApp } from '../state/AppContext'
import type { ProfileId } from '../types'
import { Avatar } from './Avatar'
import { Flower, Sprout } from './Flower'
import { Sheet } from './Sheet'
import { dayTheme } from './ThemeTag'

const NAMES: Record<string, string> = { margarida: 'Margarida', tulipa: 'Tulipa', lavanda: 'Lavanda', rosa: 'Rosinha', girassol: 'Girassol', campanula: 'Campânula' }

/** 🌸 Tocou numa flor: o que leram naquele dia e o que ficou no coração */
export function FlowerSheet({ date, onClose }: { date: string; onClose: () => void }) {
  const { snap } = useApp()
  const day = snap.readings.filter((r) => dayKey(r.read_at) === date)
  const both = new Set(day.map((r) => r.profile_id)).size === 2
  const kind = kindFor(date)
  const color = petalFor(date)
  const label = new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <Sheet onClose={onClose}>
      <div className="row" style={{ justifyContent: 'center' }}>
        <svg width="90" height="90" viewBox="-30 -50 60 56">
          <ellipse cx="0" cy="1" rx="18" ry="4" fill="#d7e8cd" />
          {both ? <Flower kind={kind} color={color} /> : <Sprout color={color} />}
        </svg>
      </div>
      <div style={{ textAlign: 'center' }}>
        <span className="eyebrow">{label}</span>
        <h2>{both ? `${NAMES[kind]} de vocês dois` : 'Um brotinho'}</h2>
        {!both && <p className="muted small">Só um leu nesse dia. Brotinho também é vida 🌱</p>}
      </div>

      <div className="notes">
        {(['anna', 'vini'] as ProfileId[]).map((who) => {
          const rs = day.filter((r) => r.profile_id === who)
          if (!rs.length) return null
          const plan = snap.plans.find((p) => p.id === rs[0].plan_id)
          const refs = rs.map((r) => (plan ? fmtReading(plan.days[r.day_index] ?? []) : '')).filter(Boolean).join(' · ')
          const notes = rs.map((r) => r.note).filter(Boolean)
          const th = plan ? dayTheme(plan, rs[0].day_index) : null
          return (
            <div key={who} className="note-card" style={{ '--c': PROFILES[who].color } as React.CSSProperties}>
              <div className="row">
                <Avatar who={who} size={30} mood="feliz" />
                <strong>{PROFILES[who].nickname}</strong>
                <span className="muted small">leu {refs}</span>
              </div>
              {th && <span className="muted small">{th.theme.emoji} {th.theme.name} · {th.title}</span>}
              {notes.length ? notes.map((n, i) => <span key={i} className="hand">“{n}”</span>) : <span className="muted small">sem anotação nesse dia</span>}
            </div>
          )
        })}
      </div>
      <button className="btn" onClick={onClose}>Fechar</button>
    </Sheet>
  )
}
