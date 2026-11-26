import { useId, useMemo } from 'react'
import { hash, isToday, skyNow, type Plot, type Sky } from '../lib/garden'
import { Avatar, type Mood } from './Avatar'
import { Flower, Sprout } from './Flower'
import { Tree } from './Tree'

const W = 360
const H = 270
const GROUND = 146

const SKY: Record<Sky, [string, string]> = {
  amanhecer: ['#f9c6c0', '#fde9cf'],
  dia: ['#b9dcf2', '#eaf5f9'],
  entardecer: ['#f2a98f', '#fbdcae'],
  noite: ['#28305c', '#59609a'],
}
const HILLS: Record<Sky, [string, string, string]> = {
  amanhecer: ['#d9e8c6', '#c2dcae', '#aed09b'],
  dia: ['#d4ebc5', '#bfe0ac', '#a9d397'],
  entardecer: ['#dfdcae', '#c9d39d', '#b3c78b'],
  noite: ['#5d7a72', '#4f6c64', '#435f58'],
}

/**
 * Onde cada flor nasce: espalhadas por igual pelo chão (sequência R2),
 * longe da árvore, dos dois bichinhos e do riozinho
 */
const SLOTS: { x: number; y: number }[] = []
let tried = 0
function ok(x: number, y: number, gap: number) {
  if (Math.abs(x - W / 2) < 34 && y < GROUND + 62) return false // árvore
  if (x < 98 && y < GROUND + 70) return false // Gatinha
  if (x > W - 98 && y < GROUND + 70) return false // Ratinho
  if (y > H - 34 && x > 150) return false // riozinho
  return !SLOTS.some((p) => Math.hypot(p.x - x, (p.y - y) * 1.6) < gap)
}
function slot(i: number) {
  while (SLOTS.length <= i) {
    tried++
    const x = 14 + ((0.5 + tried * 0.7548776662) % 1) * (W - 28)
    const y = GROUND + 30 + ((0.5 + tried * 0.569840291) % 1) * (H - GROUND - 40)
    // quando o jardim enche, as flores podem ficar mais pertinho
    const gap = tried < 600 ? 16 : tried < 1500 ? 9 : 0
    if (ok(x, y, gap)) SLOTS.push({ x, y })
  }
  return SLOTS[i]
}

export function Garden({
  plots,
  stage,
  moods,
  onPick,
  sky = skyNow(),
}: {
  plots: Plot[]
  stage: number
  moods: { anna: Mood; vini: Mood }
  onPick?: (date: string) => void
  sky?: Sky
}) {
  // As mais recentes ficam no jardim (até 90); as antigas viram o "canteiro de memórias"
  const shown = plots.slice(-90)
  const items = useMemo(
    () =>
      shown
        .map((p, i) => ({ p, ...slot(i) }))
        .sort((a, b) => a.y - b.y),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shown.map((p) => p.date + p.bloom).join()],
  )
  // ids únicos: pode ter mais de um jardim na tela (ex.: comemoração por cima)
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [skyTop, skyBottom] = SKY[sky]
  const [h1, h2, h3] = HILLS[sky]
  const night = sky === 'noite'

  return (
    <svg className={`garden sky-${sky}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="O jardim de vocês">
      <defs>
        <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="1" stopColor={skyBottom} />
        </linearGradient>
        <linearGradient id={`river${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={night ? '#7d8fc4' : '#a9d6ee'} />
          <stop offset="1" stopColor={night ? '#9aa9d8' : '#cdeaf6'} />
        </linearGradient>
        <radialGradient id={`glow${uid}`}>
          <stop offset="0" stopColor={night ? '#fff8d6' : '#fff6c9'} stopOpacity=".9" />
          <stop offset="1" stopColor={night ? '#fff8d6' : '#fff6c9'} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width={W} height={GROUND + 20} fill={`url(#sky${uid})`} />

      {/* sol / lua / estrelas / nuvens */}
      {night ? (
        <g>
          {Array.from({ length: 26 }, (_, i) => (
            <circle key={i} className="star" style={{ animationDelay: `${(i % 7) * 0.4}s` }} cx={hash(`sx${i}`) * W} cy={hash(`sy${i}`) * (GROUND - 40)} r={hash(`sr${i}`) * 1.1 + 0.5} fill="#fff" />
          ))}
          <circle cx="292" cy="44" r="34" fill={`url(#glow${uid})`} />
          <circle cx="292" cy="44" r="15" fill="#fdf3c4" />
          <circle cx="299" cy="39" r="13" fill={skyTop} />
        </g>
      ) : (
        <g>
          <circle cx={sky === 'dia' ? 300 : sky === 'amanhecer' ? 60 : 300} cy={sky === 'dia' ? 42 : 120} r="44" fill={`url(#glow${uid})`} />
          <circle cx={sky === 'dia' ? 300 : sky === 'amanhecer' ? 60 : 300} cy={sky === 'dia' ? 42 : 120} r="17" fill={sky === 'dia' ? '#ffe28a' : '#ffd29a'} />
          <g className="clouds" fill="#fff" opacity=".85">
            <g className="cloud">
              <ellipse cx="80" cy="46" rx="24" ry="9" />
              <ellipse cx="94" cy="40" rx="14" ry="10" />
              <ellipse cx="70" cy="42" rx="11" ry="8" />
            </g>
            <g className="cloud slow">
              <ellipse cx="200" cy="72" rx="20" ry="7" />
              <ellipse cx="212" cy="67" rx="11" ry="8" />
            </g>
          </g>
        </g>
      )}

      {/* colinas */}
      <path d={`M0 ${GROUND - 18} Q70 ${GROUND - 52} 150 ${GROUND - 22} T300 ${GROUND - 30} T${W} ${GROUND - 24} V${H} H0 Z`} fill={h1} />
      <path d={`M0 ${GROUND + 2} Q90 ${GROUND - 22} 190 ${GROUND - 2} T${W} ${GROUND - 6} V${H} H0 Z`} fill={h2} />
      <rect y={GROUND + 6} width={W} height={H - GROUND} fill={h3} />
      <path d={`M0 ${GROUND + 8} Q${W / 2} ${GROUND - 6} ${W} ${GROUND + 8}`} fill={h3} />

      {/* ribeiro de águas (Salmo 1) */}
      <path d={`M${W} ${H - 46} C300 ${H - 40} 270 ${H - 16} 210 ${H - 12} S120 ${H + 4} 90 ${H}`} stroke={`url(#river${uid})`} strokeWidth="13" fill="none" strokeLinecap="round" />
      <path className="ripple" d={`M${W - 20} ${H - 44} C300 ${H - 38} 272 ${H - 18} 216 ${H - 14}`} stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="6 10" fill="none" />

      <g transform={`translate(${W / 2} ${GROUND + 44}) scale(1.35)`}>
        <Tree stage={stage} />
      </g>

      {items.map(({ p, x, y }) => {
        const s = 1 + ((y - GROUND) / (H - GROUND)) * 0.6
        const fresh = isToday(p.date)
        return (
          <g key={p.date} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})`} className={`plot ${fresh ? 'fresh' : ''}`} onClick={() => onPick?.(p.date)}>
            <circle cy="-14" r="14" fill="transparent" />
            <g className="sway-flower" style={{ animationDelay: `${(hash(p.date) * 3).toFixed(2)}s` }}>
              {p.bloom ? <Flower kind={p.kind} color={p.color} /> : <Sprout color={p.color} />}
            </g>
            {fresh && p.bloom && <circle className="sparkle" cy="-24" r="16" fill="none" stroke="#fff" strokeWidth="1.5" />}
          </g>
        )
      })}

      {/* Gatinha e Ratinho */}
      <g transform={`translate(18 ${GROUND - 4})`}>
        <ellipse cx="34" cy="68" rx="26" ry="5" fill="#000" opacity=".08" />
        <Avatar who="anna" size={68} mood={moods.anna} garden />
      </g>
      <g transform={`translate(${W - 86} ${GROUND - 4})`}>
        <ellipse cx="34" cy="68" rx="26" ry="5" fill="#000" opacity=".08" />
        <Avatar who="vini" size={68} mood={moods.vini} garden />
      </g>

      {night && <rect width={W} height={H} fill="#1b2147" opacity=".12" pointerEvents="none" />}
    </svg>
  )
}
