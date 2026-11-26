import { useState } from 'react'
import { Avatar } from '../components/Avatar'
import { Sheet } from '../components/Sheet'
import { TopBar } from '../components/ui'
import { UNLOCK_OPTIONS } from '../lib/letters'
import { togetherDates } from '../lib/progress'
import { other, PROFILES } from '../profiles'
import { useApp } from '../state/AppContext'
import type { Letter } from '../types'

/** 💌 Cartinhas seladas: só abrem quando os dois completam X dias lendo juntos */
export function LettersScreen() {
  const { me, snap, openLetter, deleteLetter } = useApp()
  const [writing, setWriting] = useState(false)
  const [reading, setReading] = useState<Letter | null>(null)
  const days = togetherDates(snap.readings).size
  const toMe = snap.letters.filter((l) => l.to_profile === me).sort((a, b) => a.unlock_days - b.unlock_days)
  const fromMe = snap.letters.filter((l) => l.from_profile === me).sort((a, b) => a.unlock_days - b.unlock_days)
  const partner = PROFILES[other(me)]

  async function open(l: Letter) {
    if (days < l.unlock_days) return
    if (!l.opened_at) await openLetter(l.id)
    setReading(l)
  }

  return (
    <div className="page">
      <TopBar title="Cartinhas" subtitle={`${days} dia${days === 1 ? '' : 's'} lendo juntos`} backTo="/" />
      <p className="muted small note">
        Escreva uma carta pro seu mozi. Ela fica <b>selada</b> até vocês completarem os dias que você escolher lendo juntos 🤍
      </p>
      <button className="btn blush big" onClick={() => setWriting(true)}>✍️ Escrever pr{other(me) === 'anna' ? 'a Gatinha' : 'o Ratinho'}</button>

      <h2 className="section-title">Pra você</h2>
      {toMe.length ? (
        <div className="letters">
          {toMe.map((l) => {
            const ready = days >= l.unlock_days
            return (
              <button key={l.id} className={`envelope ${ready && !l.opened_at ? 'ready' : ''} ${l.opened_at ? 'opened' : ''}`} onClick={() => open(l)}>
                <span className="seal">{l.opened_at ? '♥' : ready ? '✉' : '🔒'}</span>
                <span className="env-label">
                  {l.opened_at ? 'Ler de novo' : ready ? 'Pode abrir! 💗' : `abre com ${l.unlock_days} dias · faltam ${l.unlock_days - days}`}
                </span>
              </button>
            )
          })}
        </div>
      ) : (
        <p className="muted small note">Nenhuma carta pra você ainda… quem sabe {partner.name} não está escrevendo uma? 👀</p>
      )}

      {fromMe.length > 0 && (
        <>
          <h2 className="section-title">Que você escreveu</h2>
          <div className="list">
            {fromMe.map((l) => (
              <div key={l.id} className="card other-plan">
                <div>
                  <strong>💌 Abre com {l.unlock_days} dias</strong>
                  <span className="muted small">{l.opened_at ? `${partner.nickname} já abriu 💗` : days >= l.unlock_days ? 'Já pode ser aberta!' : `Faltam ${l.unlock_days - days} dias`}</span>
                </div>
                {!l.opened_at && (
                  <button className="icon-btn small danger" aria-label="Apagar" onClick={() => confirm('Apagar esta carta?') && deleteLetter(l.id)}>🗑</button>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {writing && <WriteSheet days={days} onClose={() => setWriting(false)} />}
      {reading && (
        <Sheet onClose={() => setReading(null)}>
          <div className="row" style={{ justifyContent: 'center' }}>
            <Avatar who={reading.from_profile} size={64} mood="feliz" garden />
          </div>
          <span className="eyebrow note">Carta d{reading.from_profile === 'anna' ? 'a' : 'o'} {PROFILES[reading.from_profile].nickname} · {reading.unlock_days} dias juntos</span>
          <div className="letter-paper">
            {reading.text}
            <span className="sign">— {PROFILES[reading.from_profile].nickname} {reading.from_profile === 'anna' ? '🐱' : '🐭'}</span>
          </div>
          <button className="btn" onClick={() => setReading(null)}>Guardar no coração 🤍</button>
        </Sheet>
      )}
    </div>
  )
}

function WriteSheet({ days, onClose }: { days: number; onClose: () => void }) {
  const { me, writeLetter } = useApp()
  const options = UNLOCK_OPTIONS.filter((n) => n > days)
  const [text, setText] = useState('')
  const [unlock, setUnlock] = useState(options[0] ?? days + 30)
  const [busy, setBusy] = useState(false)
  const to = PROFILES[other(me)]

  async function send() {
    setBusy(true)
    await writeLetter(text, unlock)
    onClose()
  }

  return (
    <Sheet onClose={onClose}>
      <h2>Carta pr{other(me) === 'anna' ? 'a' : 'o'} {to.nickname} 💌</h2>
      <textarea className="letter-paper" rows={7} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} placeholder={`Querid${other(me) === 'anna' ? 'a' : 'o'} ${to.name}…`} />
      <label className="field-label">Abre quando completarem quantos dias lendo juntos?</label>
      <select value={unlock} onChange={(e) => setUnlock(Number(e.target.value))}>
        {(options.length ? options : [days + 30]).map((n) => (
          <option key={n} value={n}>{n} dias (faltam {n - days})</option>
        ))}
      </select>
      <p className="muted small">{to.nickname} vai ver o envelope selado, mas só consegue ler quando chegar lá 😉</p>
      <button className="btn blush big" disabled={busy || !text.trim()} onClick={send}>{busy ? '...' : 'Selar e enviar 💗'}</button>
    </Sheet>
  )
}
