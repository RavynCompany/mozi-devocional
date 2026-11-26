import { useEffect, useState } from 'react'
import { TopBar } from '../components/ui'
import { backend } from '../data/backend'
import { currentSubscription, disablePush, enablePush, isIOS, isStandalone, pushSupported, sendTestPush } from '../lib/push'
import { PROFILES } from '../profiles'
import { useApp } from '../state/AppContext'

const HOURS = [6, 7, 8, 9, 12, 18, 19, 20, 21, 22]

export function SettingsScreen() {
  const { me, snap, setSetting, logout } = useApp()
  const [pushOn, setPushOn] = useState<boolean | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    currentSubscription().then((s) => setPushOn(!!s)).catch(() => setPushOn(false))
  }, [])

  async function togglePush() {
    setBusy(true)
    setMsg(null)
    try {
      if (pushOn) {
        await disablePush()
        setPushOn(false)
      } else {
        await enablePush(me)
        setPushOn(true)
        setMsg('Notificações ligadas neste celular 🔔')
      }
    } catch (e) {
      setMsg((e as Error).message)
    }
    setBusy(false)
  }

  async function test() {
    setMsg(null)
    try {
      const r = await sendTestPush()
      setMsg(r.sent ? 'Enviada! Deve chegar em instantes 🔔' : 'Nenhum aparelho com notificação ligada.')
    } catch (e) {
      setMsg((e as Error).message)
    }
  }

  const hour = snap.settings.lembrete_hora ?? ''

  return (
    <div className="page">
      <TopBar title="Ajustes" subtitle={`${PROFILES[me].nickname} · ${PROFILES[me].name}`} backTo="/" />

      <section className="card settings">
        <h2 className="section-title">🔔 Notificações</h2>
        {backend.mode === 'local' ? (
          <p className="muted small">No modo demo não tem notificação.</p>
        ) : !pushSupported() ? (
          <p className="muted small">
            {isIOS() && !isStandalone()
              ? 'No iPhone, primeiro adicione o app à Tela de Início (Compartilhar → Adicionar à Tela de Início) e abra por lá.'
              : 'Este navegador não suporta notificações.'}
          </p>
        ) : (
          <>
            <p className="muted small">Avisa quando o mozi terminar a leitura e lembra vocês no horário escolhido, se ainda não leram.</p>
            <div className="row">
              <button className={`btn ${pushOn ? '' : 'primary'}`} disabled={busy || pushOn === null} onClick={togglePush}>
                {pushOn ? 'Desligar neste celular' : 'Ligar neste celular'}
              </button>
              {pushOn && <button className="btn ghost" onClick={test}>Testar</button>}
            </div>
          </>
        )}

        <label className="field-label">⏰ Lembrete diário (pros dois)</label>
        <select value={hour} onChange={(e) => setSetting('lembrete_hora', e.target.value || null)}>
          <option value="">Sem lembrete</option>
          {HOURS.map((h) => <option key={h} value={String(h)}>{String(h).padStart(2, '0')}:00</option>)}
        </select>
        <p className="muted small">Só chega pra quem ainda não leu naquele dia.</p>
        {msg && <p className="small">{msg}</p>}
      </section>

      <section className="card settings">
        <h2 className="section-title">📖 Bíblia</h2>
        <p className="muted small">O app mostra só a referência (ex.: “João 3”). Vocês leem na Bíblia de vocês, de papel ou no app que preferirem.</p>
      </section>

      <button className="btn" onClick={() => confirm('Sair da conta neste celular?') && logout()}>Sair</button>
      {backend.mode === 'local' && <p className="small muted note">Modo demo: os dados ficam só neste aparelho.</p>}
    </div>
  )
}
