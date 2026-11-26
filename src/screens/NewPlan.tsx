import { useMemo, useState } from 'react'
import { TopBar } from '../components/ui'
import { BOOK, BOOKS, fmtReading } from '../lib/bible'
import { addDays, todayKey } from '../lib/dates'
import { buildDays, TEMPLATES, type Template } from '../lib/plans'
import { buildJourney, THEME, THEMES } from '../lib/themes'
import { go } from '../lib/router'
import { useApp } from '../state/AppContext'

const PACES = [1, 2, 3, 4, 5]

export function NewPlan() {
  const { plan, startPlan } = useApp()
  const [t, setT] = useState<Template | null>(null)
  const [perDay, setPerDay] = useState(1)
  const [book, setBook] = useState('JHN')
  const [busy, setBusy] = useState(false)
  const [picked, setPicked] = useState<string[]>(THEMES.map((x) => x.id))
  const [mode, setMode] = useState<'semana' | 'misturado'>('semana')

  const themed = t?.id === 'temas'
  const journey = useMemo(() => (themed ? buildJourney(picked, mode) : null), [themed, picked, mode])
  const days = useMemo(() => (journey ? journey.days : t ? buildDays(t, { perDay, book }) : []), [journey, t, perDay, book])
  const name = t ? (t.id === 'livro' ? BOOK[book].name : themed && picked.length === 1 ? `Tema: ${THEME[picked[0]].name}` : t.name) : ''
  const toggleTheme = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : THEMES.map((x) => x.id).filter((x) => p.includes(x) || x === id)))

  async function start() {
    if (!t || !days.length) return
    if (plan && !confirm(`Vocês já estão no plano "${plan.name}". Pausar ele e começar este?`)) return
    setBusy(true)
    await startPlan({ name, template: t.id, days, themes: journey?.themes ?? null, started_on: todayKey() })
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

      {themed && (
        <>
          <section className="card">
            <div className="row between">
              <label className="field-label">Temas ({picked.length})</label>
              <button className="link small" onClick={() => setPicked(picked.length === THEMES.length ? [] : THEMES.map((x) => x.id))}>
                {picked.length === THEMES.length ? 'limpar' : 'todos'}
              </button>
            </div>
            <div className="theme-chips">
              {THEMES.map((x) => (
                <button key={x.id} className={`theme-chip ${picked.includes(x.id) ? 'on' : ''}`} style={{ '--c': x.color } as React.CSSProperties} onClick={() => toggleTheme(x.id)}>
                  {x.emoji} {x.name}
                </button>
              ))}
            </div>
          </section>
          <section className="card">
            <label className="field-label">Como organizar</label>
            <div className="segmented two">
              <button className={mode === 'semana' ? 'on' : ''} onClick={() => setMode('semana')}>Uma semana por tema</button>
              <button className={mode === 'misturado' ? 'on' : ''} onClick={() => setMode('misturado')}>Um tema por dia</button>
            </div>
            <p className="muted small" style={{ marginTop: 8 }}>
              {mode === 'semana' ? '7 dias mergulhando em cada tema antes de ir pro próximo.' : 'Cada dia um tema diferente, bem variado: Oração, Sabedoria, Obediência…'}
            </p>
          </section>
        </>
      )}

      {!t.fixed && !themed && (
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
        <strong>{days.length ? `${days.length} dias` : 'Escolham pelo menos um tema'}</strong>
        {days.length > 0 && <span className="muted small">
          Lendo todo dia, terminam em {new Date(`${end}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
        </span>}
        <ol className="preview-list">
          {days.slice(0, 4).map((d, i) => (
            <li key={i}>
              <span className="muted">Dia {i + 1}</span>{' '}
              {journey ? <>{THEME[journey.themes[i].t].emoji} <b>{journey.themes[i].title}</b> <span className="muted">· {fmtReading(d)}</span></> : fmtReading(d)}
            </li>
          ))}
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
