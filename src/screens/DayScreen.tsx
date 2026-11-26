import { Avatar } from '../components/Avatar'
import { TopBar } from '../components/ui'
import { BOOK, chapterCount, fmtPassage } from '../lib/bible'
import { go } from '../lib/router'
import { PROFILES } from '../profiles'
import { useApp } from '../state/AppContext'
import type { ProfileId } from '../types'

export function DayScreen({ index }: { index: number }) {
  const { me, snap, plan, toggleRead } = useApp()
  if (!plan || !plan.days[index]) {
    return (
      <div className="page">
        <TopBar title="Dia não encontrado" backTo="/" />
      </div>
    )
  }
  const day = plan.days[index]
  const n = chapterCount(day)
  const reading = (who: ProfileId) => snap.readings.find((r) => r.plan_id === plan.id && r.day_index === index && r.profile_id === who)

  function toggle(who: ProfileId) {
    const r = reading(who)
    if (who !== me && !r && !confirm(`Marcar que ${who === 'anna' ? 'a Gatinha' : 'o Ratinho'} leu este dia?`)) return
    if (r && !confirm(who === me ? 'Desmarcar sua leitura deste dia?' : `Desmarcar a leitura ${who === 'anna' ? 'da Gatinha' : 'do Ratinho'}?`)) return
    void toggleRead(index, who)
  }

  return (
    <div className="page">
      <TopBar title={`Dia ${index + 1}`} subtitle={plan.name} backTo="/" />

      <section className="card today">
        <span className="eyebrow">Leitura · {n} capítulo{n > 1 ? 's' : ''}</span>
        <div className="passages">
          {day.map((p) => (
            <div key={p.join('-')} className="passage">
              <h2 className="ref">{fmtPassage(p)}</h2>
              <span className="muted small">{BOOK[p[0]].testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento'}</span>
            </div>
          ))}
        </div>
        <p className="muted small">Abra na sua Bíblia, leiam com calma e conversem sobre o que Deus falou 🤍</p>
      </section>

      <section className="checks">
        {(['anna', 'vini'] as ProfileId[]).map((who) => {
          const r = reading(who)
          return (
            <button key={who} className={`check ${r ? 'on' : ''}`} style={{ '--c': PROFILES[who].color } as React.CSSProperties} onClick={() => toggle(who)}>
              <Avatar who={who} size={48} mood={r ? 'feliz' : 'paz'} />
              <div>
                <strong>{who === me ? 'Você' : PROFILES[who].nickname}</strong>
                <span className="muted small">
                  {r
                    ? `leu em ${new Date(r.read_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}${r.marked_by !== who ? ` (marcado ${r.marked_by === 'anna' ? 'pela Gatinha' : 'pelo Ratinho'})` : ''}`
                    : who === me
                      ? 'toque quando terminar'
                      : 'ainda não leu'}
                </span>
              </div>
              <span className="tick">{r ? '✓' : ''}</span>
            </button>
          )
        })}
      </section>

      <nav className="row between">
        <button className="btn small" disabled={index === 0} onClick={() => go(`/dia/${index - 1}`)}>‹ Dia {index}</button>
        <button className="btn small" disabled={index >= plan.days.length - 1} onClick={() => go(`/dia/${index + 1}`)}>Dia {index + 2} ›</button>
      </nav>
    </div>
  )
}
