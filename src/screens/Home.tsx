import { Avatar } from '../components/Avatar'
import { Progress, SyncBadge } from '../components/ui'
import { chapterCount, fmtReading } from '../lib/bible'
import { dayKey, todayKey } from '../lib/dates'
import { goals } from '../lib/goals'
import { bestStreak, bothDone, nextDay, readOn, readSet, streak, togetherDates } from '../lib/progress'
import { go } from '../lib/router'
import { verseOfDay } from '../lib/verses'
import { other, PROFILES, withArticle } from '../profiles'
import { useApp } from '../state/AppContext'
import type { ProfileId } from '../types'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'
}

export function Home() {
  const { me, snap, plan, loading, error } = useApp()
  const partner = other(me)
  const verse = verseOfDay()
  const dates = togetherDates(snap.readings)
  const s = streak(dates)
  const best = bestStreak(dates)
  const nextGoal = goals(snap.plans, snap.readings).find((g) => !g.done && g.id.startsWith('streak'))

  return (
    <div className="page">
      <SyncBadge />
      <header className="hello">
        <Avatar who={me} size={52} mood={readOn(snap.readings, me) ? 'feliz' : 'normal'} />
        <div>
          <span className="eyebrow">{greeting()},</span>
          <h1>{PROFILES[me].nickname} 🙏</h1>
        </div>
        <button className="icon-btn" onClick={() => go('/ajustes')} aria-label="Ajustes">⚙︎</button>
      </header>

      <p className="verse">
        <span className="verse-title">“{verse.title}”</span>
        <span className="muted small"> · {verse.ref}</span>
      </p>

      {loading && !snap.plans.length ? (
        <div className="card center"><div className="spinner" /></div>
      ) : error && !snap.plans.length ? (
        <div className="card">Não deu pra carregar: {error}</div>
      ) : !plan ? (
        <button className="card empty-plan" onClick={() => go('/plano/novo')}>
          <div className="duo">
            <Avatar who="anna" size={64} mood="paz" bible />
            <Avatar who="vini" size={64} mood="paz" bible />
          </div>
          <h2>Escolham um plano de leitura</h2>
          <p className="muted">Bíblia em 1 ano, Evangelhos, Salmos… vocês leem juntos, cada um na sua Bíblia 📖</p>
          <span className="btn primary">Começar</span>
        </button>
      ) : (
        <>
          <TodayCard />

          <section className="card couple">
            {(['anna', 'vini'] as ProfileId[]).map((who) => {
              const done = readSet(plan, snap.readings, who)
              const n = nextDay(plan, done)
              const today = readOn(snap.readings, who)
              return (
                <div key={who} className="couple-side" style={{ '--c': PROFILES[who].color } as React.CSSProperties}>
                  <Avatar who={who} size={60} mood={today ? 'feliz' : 'paz'} bible={today} />
                  <strong>{who === me ? 'Você' : PROFILES[who].nickname}</strong>
                  <span className={`status ${today ? 'ok' : ''}`}>{today ? 'leu hoje ✓' : 'ainda não leu hoje'}</span>
                  <span className="muted small">{n === null ? 'terminou o plano 🏁' : `no dia ${n + 1} de ${plan.days.length}`}</span>
                </div>
              )
            })}
            <p className="couple-msg small">{coupleMessage(me, readOn(snap.readings, me), readOn(snap.readings, partner))}</p>
          </section>

          <button className="card streak" onClick={() => go('/metas')}>
            <div className="streak-flame">{s ? '🔥' : '🕯️'}</div>
            <div className="streak-info">
              <strong>{s === 0 ? 'Comecem uma sequência hoje' : s === 1 ? '1 dia juntos' : `${s} dias seguidos juntos`}</strong>
              <span className="muted small">
                {best > s ? `Recorde dos dois: ${best} dias · ` : ''}
                {nextGoal ? `Próxima meta: ${nextGoal.emoji} ${nextGoal.title}` : 'Todas as metas de sequência 👑'}
              </span>
              {nextGoal && <Progress value={nextGoal.progress} />}
            </div>
            <span className="chev">›</span>
          </button>

          <button className="card plan-card" onClick={() => go('/plano')}>
            <div className="plan-info">
              <span className="eyebrow">Plano de vocês</span>
              <strong>{plan.name}</strong>
              <Progress value={bothDone(plan, snap.readings) / plan.days.length} />
              <span className="muted small">
                {bothDone(plan, snap.readings)} de {plan.days.length} dias lidos pelos dois · desde {new Date(`${plan.started_on}T12:00:00`).toLocaleDateString('pt-BR')}
              </span>
            </div>
            <span className="chev">›</span>
          </button>
        </>
      )}

      <nav className="quick">
        <button className="btn" onClick={() => go('/metas')}>🎯 Metas</button>
        <button className="btn" onClick={() => go(plan ? '/plano' : '/plano/novo')}>📖 Plano</button>
      </nav>
    </div>
  )
}

function coupleMessage(me: ProfileId, mine: boolean, theirs: boolean) {
  const p = withArticle(other(me))
  if (mine && theirs) return 'Os dois leram hoje. “O cordão de três dobras não se quebra tão depressa.” 💜💙'
  if (mine) return `Você já leu! Agora é esperar ${p} 🤍`
  if (theirs) return `${p.charAt(0).toUpperCase() + p.slice(1)} já leu hoje. Bora fazer companhia? 📖`
  return 'Nenhum dos dois leu ainda hoje. Que tal agora? ☕'
}

/** 📖 A leitura de hoje de quem está usando */
function TodayCard() {
  const { me, snap, plan, toggleRead } = useApp()
  if (!plan) return null
  const done = readSet(plan, snap.readings, me)
  const next = nextDay(plan, done)
  // O que eu já li hoje (neste plano)
  const todayIdx = snap.readings
    .filter((r) => r.plan_id === plan.id && r.profile_id === me && dayKey(r.read_at) === todayKey())
    .map((r) => r.day_index)
    .sort((a, b) => a - b)

  if (next === null)
    return (
      <section className="card today done">
        <span className="eyebrow">Plano concluído 🏁</span>
        <h2 className="ref">Você leu tudo!</h2>
        <p className="muted">Glória a Deus! Quando os dois terminarem, comecem outro plano 🙌</p>
        <button className="btn" onClick={() => go('/plano')}>Ver plano</button>
      </section>
    )

  if (todayIdx.length)
    return (
      <section className="card today done">
        <span className="eyebrow">Sua leitura de hoje ✓</span>
        <h2 className="ref">{todayIdx.map((i) => fmtReading(plan.days[i])).join(' · ')}</h2>
        <p className="muted small">Lido! Que a Palavra fique no coração hoje 🤍</p>
        <div className="row">
          <button className="btn ghost small" onClick={() => go(`/dia/${todayIdx[todayIdx.length - 1]}`)}>Ver dia</button>
          <button className="btn small" onClick={() => go(`/dia/${next}`)}>Adiantar o dia {next + 1} ›</button>
        </div>
      </section>
    )

  const day = plan.days[next]
  const n = chapterCount(day)
  return (
    <section className="card today">
      <span className="eyebrow">Sua leitura de hoje · dia {next + 1} de {plan.days.length}</span>
      <button className="ref-btn" onClick={() => go(`/dia/${next}`)}>
        <h2 className="ref">{fmtReading(day)}</h2>
      </button>
      <p className="muted small">{n} capítulo{n > 1 ? 's' : ''} · abra na sua Bíblia 📖</p>
      <button className="btn primary big" onClick={() => toggleRead(next, me)}>Li ✓</button>
    </section>
  )
}
