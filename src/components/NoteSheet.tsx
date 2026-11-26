import { useState } from 'react'
import { useApp } from '../state/AppContext'
import { Avatar } from './Avatar'
import { Sheet } from './Sheet'

const PROMPTS = [
  'O que ficou no seu coração?',
  'Um versículo que te marcou…',
  'O que Deus te falou hoje?',
  'Uma frase pra guardar desse dia…',
]

/** 🌱 Depois de ler: uma frasezinha que fica guardada na flor do dia */
export function NoteSheet({ readingId, initial, onClose }: { readingId: string; initial?: string | null; onClose: () => void }) {
  const { me, saveNote } = useApp()
  const [text, setText] = useState(initial ?? '')
  const [prompt] = useState(() => PROMPTS[Math.floor(Math.random() * PROMPTS.length)])

  async function save() {
    if (text.trim() !== (initial ?? '').trim()) await saveNote(readingId, text)
    onClose()
  }

  return (
    <Sheet onClose={onClose}>
      <div className="row" style={{ justifyContent: 'center' }}>
        <Avatar who={me} size={64} mood="feliz" garden />
      </div>
      <h2 style={{ textAlign: 'center' }}>{initial === undefined ? 'Semente plantada 🌱' : 'Sua anotação'}</h2>
      <p className="muted small note">{prompt} Fica guardado na flor de hoje, e o seu mozi pode ler 🤍</p>
      <textarea className="hand" rows={3} maxLength={280} value={text} onChange={(e) => setText(e.target.value)} placeholder="escreva aqui (opcional)" autoFocus={initial !== undefined} />
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button className="btn ghost" onClick={onClose}>{initial === undefined ? 'Agora não' : 'Cancelar'}</button>
        <button className="btn primary" onClick={save} disabled={!text.trim() && !initial}>Guardar</button>
      </div>
    </Sheet>
  )
}
