import { useMemo, useState } from 'react'
import { TopBar } from '../components/ui'
import { BOOK, BOOKS, fmtReading } from '../lib/bible'
import { addDays, todayKey } from '../lib/dates'
import { buildDays, TEMPLATES, type Template } from '../lib/plans'
import { go } from '../lib/router'
import { useApp } from '../state/AppContext'

const PACES = [1, 2, 3, 4, 5]

export function NewPlan() {
  const { plan, startPlan } = useApp()
  const [t, setT] = useState<Template | null>(null)
  const [perDay, setPerDay] = useState(1)
  const [book, setBook] = useState('JHN')
  const [busy, setBusy] = useState(false)

  const days = useMemo(() => (t ? buildDays(t, { perDay, book }) : []), [t, perDay, book])
  const name = t ? (t.id === 'livro' ? BOOK[book].name : t.name) : ''

  async function start() {
    if (!t || !days.length) return
    if (plan && !confirm(`Vocês já estão no plano "${plan.name}". Pausar ele e começar este?`)) return
    setBusy(true)
    await startPlan({ name, template: t.id, days, started_on: todayKey() })
    go('/')
  }

  if (!t)
    return (
      <div className="page">
        <TopBar title="Novo plano" subtitle="Escolham juntos" backTo="/" />
        <div className="list">
          {TEMPLATES.map((x) => (
            <button key={x.id} className="card template" onClick={() => setT(x)}>
              <span className="template-emoji">{x.emoji}</span>
              <div>
                <strong>{x.name}</strong>
                <span className="muted small">{x.desc}</span>
              </div>
              <span className="chev">›</span>
            </button>
          ))}
        </div>
      </div>
    )

  const end = addDays(todayKey(), days.length - 1)
  return (
    <div className="page">
      <TopBar title={`${t.emoji} ${t.name}`} subtitle="Novo plano" backTo="/plano/novo" right={<button className="btn small ghost" onClick={() => setT(null)}>Trocar</button>} />

      {t.id === 'livro' && (
        <section className="card">
          <label className="field-label">Livro</label>
          <select value={book} onChange={(e) => setBook(e.target.value)}>
            <optgroup label="Antigo Testamento">
              {BOOKS.filter((b) => b.testament === 'AT').map((b) => <option key={b.id} value={b.id}>{b.name} ({b.chapters})</option>)}
            </optgroup>
            <optgroup label="Novo Testamento">
              {BOOKS.filter((b) => b.testament === 'NT').map((b) => <option key={b.id} value={b.id}>{b.name} ({b.chapters})</option>)}
            </optgroup>
          </select>
        </section>
      )}

      {!t.fixed && (
        <section className="card">
          <label className="field-label">Capítulos por dia</label>
          <div className="segmented">
            {PACES.map((n) => (
              <button key={n} className={n === perDay ? 'on' : ''} onClick={() => setPerDay(n)}>{n}</button>
            ))}
          </div>
        </section>
      )}

      <section className="card preview">
        <strong>{days.length} dias</strong>
        <span className="muted small">
          Lendo todo dia, terminam em {new Date(`${end}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
        </span>
        <ol className="preview-list">
          {days.slice(0, 4).map((d, i) => <li key={i}><span className="muted">Dia {i + 1}</span> {fmtReading(d)}</li>)}
          {days.length > 4 && <li className="muted">…</li>}
        </ol>
      </section>

      <button className="btn primary big" disabled={busy || !days.length} onClick={start}>
        {busy ? '...' : 'Começar hoje 🙏'}
      </button>
      <p className="muted small note">Não tem problema perder um dia: cada um continua de onde parou.</p>
    </div>
  )
}
