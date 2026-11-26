import { useEffect, useRef } from 'react'
import { Progress, TopBar } from '../components/ui'
import { fmtReading } from '../lib/bible'
import { bothDone, nextDay, readSet } from '../lib/progress'
import { go } from '../lib/router'
import { TEMPLATE } from '../lib/plans'
import { dayTheme } from '../components/ThemeTag'
import { useApp } from '../state/AppContext'

export function PlanScreen() {
  const { me, snap, plan, finishPlan, stopPlan, resumePlan, deletePlan } = useApp()
  const current = useRef<HTMLButtonElement>(null)
  const others = snap.plans.filter((p) => !p.active).sort((a, b) => b.created_at.localeCompare(a.created_at))

  useEffect(() => {
    current.current?.scrollIntoView({ block: 'center' })
  }, [plan?.id])

  const anna = plan ? readSet(plan, snap.readings, 'anna') : new Set<number>()
  const vini = plan ? readSet(plan, snap.readings, 'vini') : new Set<number>()
  const mine = me === 'anna' ? anna : vini
  const next = plan ? nextDay(plan, mine) : null
  const both = plan ? bothDone(plan, snap.readings) : 0
  const allDone = plan && both === plan.days.length

  return (
    <div className="page">
      <TopBar title={plan?.name ?? 'Planos'} subtitle={plan ? `${TEMPLATE[plan.template]?.emoji ?? '📖'} Plano atual` : undefined} backTo="/" right={<button className="btn small" onClick={() => go('/plano/novo')}>+ Novo</button>} />

      {plan ? (
        <>
          <section className="card">
            <Progress value={both / plan.days.length} />
            <p className="muted small">{both} de {plan.days.length} dias lidos pelos dois ({Math.round((both / plan.days.length) * 100)}%)</p>
            {allDone && (
              <button className="btn primary big" onClick={() => finishPlan(plan.id)}>🏁 Concluir plano</button>
            )}
          </section>

          <div className="legend-row small muted">
            <span><i className="dot anna" /> Gatinha</span>
            <span><i className="dot vini" /> Ratinho</span>
          </div>

          <div className="day-list">
            {plan.days.map((d, i) => {
              const th = dayTheme(plan, i)
              const newTheme = th && (i === 0 || plan.themes?.[i - 1]?.t !== th.t)
              const weekly = plan.themes && plan.themes.length > 1 && plan.themes[0].t === plan.themes[1].t
              return (
              <div key={i} style={{ display: 'contents' }}>
              {newTheme && weekly && (
                <div className="theme-head" style={{ '--c': th.theme.color } as React.CSSProperties}>
                  {th.theme.emoji} {th.theme.name} <span className="muted small">· {th.theme.motto}</span>
                </div>
              )}
              <button ref={i === next ? current : undefined} className={`day-row ${i === next ? 'current' : ''}`} onClick={() => go(`/dia/${i}`)}>
                <span className="day-n">{i + 1}</span>
                <span className="day-ref">
                  {th ? <>{!weekly && `${th.theme.emoji} `}{th.title}<small>{fmtReading(d)}</small></> : fmtReading(d)}
                </span>
                <span className="dots">
                  <i className={`dot anna ${anna.has(i) ? 'on' : ''}`} />
                  <i className={`dot vini ${vini.has(i) ? 'on' : ''}`} />
                </span>
              </button>
              </div>
              )
            })}
          </div>

          <button className="link center-text" onClick={() => confirm('Pausar este plano? Vocês podem retomar depois.') && stopPlan(plan.id)}>Pausar este plano</button>
        </>
      ) : (
        <button className="card empty-plan" onClick={() => go('/plano/novo')}>
          <h2>Nenhum plano em andamento</h2>
          <span className="btn primary">Escolher um plano</span>
        </button>
      )}

      {others.length > 0 && (
        <>
          <h2 className="section-title">Outros planos</h2>
          <div className="list">
            {others.map((p) => {
              const b = bothDone(p, snap.readings)
              return (
                <div key={p.id} className="card other-plan">
                  <div>
                    <strong>{TEMPLATE[p.template]?.emoji ?? '📖'} {p.name}</strong>
                    <span className="muted small">
                      {p.finished_at ? `Concluído em ${new Date(p.finished_at).toLocaleDateString('pt-BR')} 🏁` : `Pausado · ${b}/${p.days.length} dias`}
                    </span>
                  </div>
                  <div className="row">
                    {!p.finished_at && <button className="btn small" onClick={() => resumePlan(p.id)}>Retomar</button>}
                    <button className="icon-btn small danger" aria-label="Apagar" onClick={() => confirm(`Apagar "${p.name}" e as leituras marcadas nele?`) && deletePlan(p.id)}>🗑</button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
