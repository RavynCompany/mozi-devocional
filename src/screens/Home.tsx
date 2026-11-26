import { useState } from 'react'
import { Avatar } from '../components/Avatar'
import { FlowerSheet } from '../components/FlowerSheet'
import { Garden } from '../components/Garden'
import { NoteSheet } from '../components/NoteSheet'
import { Progress, SyncBadge } from '../components/ui'
import { fmtReading, sizeLabel } from '../lib/bible'
import { Ask, dayTheme, ThemeTag } from '../components/ThemeTag'
import { dayKey, todayKey } from '../lib/dates'
import { plots, skyNow, stageFor } from '../lib/garden'
import { unlockedFor } from '../lib/letters'
import { nextDay, readOn, readSet, streak, togetherDates } from '../lib/progress'
import { go } from '../lib/router'
import { verseOfDay } from '../lib/verses'
import { other, PROFILES, withArticle } from '../profiles'
import { useApp } from '../state/AppContext'
import type { ProfileId } from '../types'

function greeting() {
  const h = new Date().getHours()
  return h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'
}

export function Home() {
  const { me, snap, plan, loading, error } = useApp()
  const [flower, setFlower] = useState<string | null>(null)
  const partner = other(me)
  const verse = verseOfDay()
  const dates = togetherDates(snap.readings)
  const s = streak(dates)
  const stage = stageFor(dates.size)
  const sky = skyNow()
  const readA = readOn(snap.readings, 'anna')
  const readV = readOn(snap.readings, 'vini')
  const night = sky === 'noite'
  const mood = (read: boolean) => (read ? 'feliz' : night ? 'sono' : 'paz') as 'feliz' | 'sono' | 'paz'
  const allPlots = plots(snap.readings)
  const flowers = allPlots.filter((p) => p.bloom).length
  const newLetters = unlockedFor(snap.letters, me, dates.size).length

  return (
    <div className="page">
      <SyncBadge />
      <header className="hello">
        <div>
          <span className="hand">{greeting()},</span>
          <h1>{PROFILES[me].nickname} 🌷</h1>
        </div>
        <button className="icon-btn" onClick={() => go('/ajustes')} aria-label="Ajustes">⚙︎</button>
      </header>

      <div className={`garden-wrap ${night ? 'night' : ''}`}>
        <Garden plots={allPlots} stage={stage.index} moods={{ anna: mood(readA), vini: mood(readV) }} sky={sky} onPick={setFlower} />
        <div className="garden-caption">
          <strong>Nosso jardim</strong>
          <span>{flowers ? `${flowers} flor${flowers > 1 ? 'es' : ''} · ${stage.name.toLowerCase()}` : 'esperando a primeira flor'}</span>
        </div>
        {allPlots.length > 0 && <span className="garden-hint">toque numa flor 🌸</span>}
      </div>

      <p className="note">
        <span className="hand" style={{ color: 'var(--sage-d)' }}>“{verse.title}”</span>
        <span className="muted small"> · {verse.ref}</span>
      </p>

      {loading && !snap.plans.length ? (
        <div className="card center"><div className="spinner" /></div>
      ) : error && !snap.plans.length ? (
        <div className="card">Não deu pra carregar: {error}</div>
      ) : !plan ? (
        <button className="card empty-plan" onClick={() => go('/plano/novo')}>
          <span className="hand" style={{ color: 'var(--sage-d)' }}>o jardim começa com uma semente</span>
          <h2>Escolham um plano de leitura</h2>
          <p className="muted small">Cada dia que os dois lerem, nasce uma flor aqui em cima 🌸</p>
          <span className="btn primary">Plantar a primeira semente</span>
        </button>
      ) : (
        <>
          <TodayCard />

          <section className="couple">
            {(['anna', 'vini'] as ProfileId[]).map((who) => {
              const today = who === 'anna' ? readA : readV
              const n = nextDay(plan, readSet(plan, snap.readings, who))
              return (
                <div key={who} className="couple-side" style={{ '--c': PROFILES[who].color } as React.CSSProperties}>
                  <Avatar who={who} size={40} mood={today ? 'feliz' : 'paz'} />
                  <div>
                    <strong>{who === me ? 'Você' : PROFILES[who].nickname}</strong>
                    <span className={`status ${today ? 'ok' : ''}`}>{today ? 'leu hoje ✓' : n === null ? 'terminou 🏁' : `no dia ${n + 1}`}</span>
                  </div>
                </div>
              )
            })}
            <p className="couple-msg hand" style={{ fontSize: 19, color: 'var(--muted)' }}>{coupleMessage(me, readOn(snap.readings, me), readOn(snap.readings, partner))}</p>
          </section>
        </>
      )}

      <button className="card season" onClick={() => go('/estacoes')}>
        <span className="season-emoji">{stage.emoji}</span>
        <div className="season-info">
          <span className="eyebrow">A árvore de vocês</span>
          <strong>{stage.name}</strong>
          {stage.next ? (
            <>
              <Progress value={(dates.size - stage.min) / (stage.next.min - stage.min)} />
              <span className="muted small">
                {s > 1 ? `🔥 ${s} dias seguidos · ` : ''}
                {stage.next.min - dates.size > 1 ? `faltam ${stage.next.min - dates.size} dias` : "falta 1 dia"} juntos pra virar {stage.next.name.toLowerCase()}
              </span>
            </>
          ) : (
            <span className="muted small">{stage.desc}</span>
          )}
        </div>
        <span className="chev">›</span>
      </button>

      <nav className="tiles">
        <button className="tile" onClick={() => go('/cartinhas')}>
          <span>💌</span>Cartinhas
          {newLetters > 0 && <i className="dot-badge" />}
        </button>
        <button className="tile" onClick={() => go(plan ? '/plano' : '/plano/novo')}>
          <span>📖</span>Plano
        </button>
        <button className="tile" onClick={() => go('/estacoes')}>
          <span>🌳</span>Estações
        </button>
      </nav>

      {flower && <FlowerSheet date={flower} onClose={() => setFlower(null)} />}
    </div>
  )
}

function coupleMessage(me: ProfileId, mine: boolean, theirs: boolean) {
  const p = withArticle(other(me))
  if (mine && theirs) return 'Os dois leram hoje, nasceu uma flor 🌸'
  if (mine) return `Sua semente tá plantada. Falta ${p} regar 💧`
  if (theirs) return `${p.charAt(0).toUpperCase() + p.slice(1)} já leu… vem florir com ${me === 'vini' ? 'ela' : 'ele'}? 🌷`
  return 'O jardim tá esperando vocês hoje ☕'
}

/** 📖 Marcador com a leitura de hoje de quem está usando */
function TodayCard() {
  const { me, snap, plan, toggleRead } = useApp()
  const [noteFor, setNoteFor] = useState<{ id: string; initial?: string | null } | null>(null)
  if (!plan) return null
  const done = readSet(plan, snap.readings, me)
  const next = nextDay(plan, done)
  const todays = snap.readings
    .filter((r) => r.plan_id === plan.id && r.profile_id === me && dayKey(r.read_at) === todayKey())
    .sort((a, b) => a.day_index - b.day_index)

  async function read(i: number) {
    const id = await toggleRead(i, me)
    if (id) setNoteFor({ id })
  }

  const sheet = noteFor && <NoteSheet readingId={noteFor.id} initial={noteFor.initial} onClose={() => setNoteFor(null)} />

  if (next === null && !todays.length)
    return (
      <section className="bookmark done">
        <span className="eyebrow">Plano concluído 🏁</span>
        <h2 className="ref">Você leu tudo!</h2>
        <p className="muted">Glória a Deus! Quando os dois terminarem, escolham o próximo plano 🙌</p>
        <button className="btn" onClick={() => go('/plano')}>Ver plano</button>
      </section>
    )

  if (todays.length) {
    const last = todays[todays.length - 1]
    const note = todays.map((r) => r.note).filter(Boolean).pop()
    return (
      <section className="bookmark done">
        <span className="eyebrow">Sua leitura de hoje ✓</span>
        <ThemeTag plan={plan} index={last.day_index} />
        {dayTheme(plan, last.day_index) && <h3 className="day-title">{dayTheme(plan, last.day_index)!.title}</h3>}
        <h2 className={`ref ${dayTheme(plan, last.day_index) ? 'sub' : ''}`}>{todays.map((r) => fmtReading(plan.days[r.day_index])).join(' · ')}</h2>
        <Ask plan={plan} index={last.day_index} />
        {note ? (
          <button className="my-note" onClick={() => setNoteFor({ id: last.id, initial: note })}>“{note}”</button>
        ) : (
          <button className="link small" style={{ alignSelf: 'flex-start' }} onClick={() => setNoteFor({ id: last.id, initial: '' })}>
            + escrever o que ficou no coração
          </button>
        )}
        {next !== null && (
          <div className="row">
            <button className="btn small" onClick={() => go(`/dia/${next}`)}>Adiantar o dia {next + 1} ›</button>
          </div>
        )}
        {sheet}
      </section>
    )
  }

  const day = plan.days[next!]
  const th = dayTheme(plan, next!)
  return (
    <section className="bookmark">
      <span className="eyebrow">Hoje · dia {next! + 1} de {plan.days.length}</span>
      <ThemeTag plan={plan} index={next!} />
      <button className="ref-btn" onClick={() => go(`/dia/${next}`)}>
        {th && <h3 className="day-title">{th.title}</h3>}
        <h2 className={`ref ${th ? 'sub' : ''}`}>{fmtReading(day)}</h2>
      </button>
      <p className="muted small">{sizeLabel(day)} · abra na sua Bíblia 📖</p>
      <button className="btn primary big" onClick={() => read(next!)}>Li, plantar semente 🌱</button>
      {sheet}
    </section>
  )
}
