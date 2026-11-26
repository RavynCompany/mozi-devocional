import { useState } from 'react'
import { supabase } from '../data/supabase'
import { Avatar } from '../components/Avatar'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    const { error, data } =
      mode === 'in' ? await supabase!.auth.signInWithPassword({ email, password }) : await supabase!.auth.signUp({ email, password })
    setBusy(false)
    if (error) return setMsg(error.message)
    if (mode === 'up' && !data.session) setMsg('Conta criada! Confirma no seu e-mail e depois entra aqui 💌')
  }

  return (
    <div className="center-screen">
      <div className="duo">
        <Avatar who="anna" size={84} mood="feliz" garden />
        <span className="heart">♥</span>
        <Avatar who="vini" size={84} mood="feliz" garden />
      </div>
      <h1 className="brand">Nosso <em>Jardim</em></h1>
      <p className="hand" style={{ color: 'var(--sage-d)' }}>cada dia que lemos juntos, nasce uma flor 🌸</p>

      <form className="card form" onSubmit={submit}>
        <input type="email" placeholder="e-mail" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input
          type="password"
          placeholder="senha"
          autoComplete={mode === 'in' ? 'current-password' : 'new-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />
        <button className="btn primary" disabled={busy}>{busy ? '...' : mode === 'in' ? 'Entrar' : 'Criar conta'}</button>
        {msg && <p className="small muted">{msg}</p>}
      </form>
      <button className="link" onClick={() => setMode(mode === 'in' ? 'up' : 'in')}>
        {mode === 'in' ? 'Primeira vez? Criar conta' : 'Já tenho conta'}
      </button>
    </div>
  )
}
