import { useEffect, useState } from 'react'
import { backend } from '../data/backend'
import { Avatar } from '../components/Avatar'
import { PROFILES } from '../profiles'
import type { ProfileId } from '../types'

export function PickProfile({ onPicked }: { onPicked: (me: ProfileId) => void }) {
  const [taken, setTaken] = useState<ProfileId[]>([])
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    backend.takenProfiles().then(setTaken).catch(() => {})
  }, [])

  async function pick(id: ProfileId) {
    try {
      await backend.claimMe(id)
      onPicked(id)
    } catch (e) {
      setErr((e as Error).message)
    }
  }

  return (
    <div className="center-screen">
      <h1 className="brand">Quem é você?</h1>
      <div className="pick-grid">
        {(['anna', 'vini'] as ProfileId[]).map((id) => {
          const p = PROFILES[id]
          const disabled = taken.includes(id)
          return (
            <button key={id} className="pick" style={{ '--c': p.color } as React.CSSProperties} disabled={disabled} onClick={() => pick(id)}>
              <Avatar who={id} size={96} mood="feliz" garden />
              <strong>{p.nickname}</strong>
              <span className="muted small">{disabled ? 'já tem dono 💍' : p.name}</span>
            </button>
          )
        })}
      </div>
      {backend.mode === 'local' && <p className="small muted note">Modo demo: os dados ficam só neste aparelho até conectarmos o Supabase.</p>}
      {err && <p className="small muted">{err}</p>}
    </div>
  )
}
