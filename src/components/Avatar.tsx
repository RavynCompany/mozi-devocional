import type { ProfileId } from '../types'

export type Mood = 'feliz' | 'paz' | 'sono' | 'normal'

const DARK = '#1b1030'

// Rosto de cada um
const FACE = {
  anna: { eyes: [[37, 55], [63, 55]], top: 22 },
  vini: { eyes: [[38, 56], [62, 56]], top: 28 },
} as const

function CatBase() {
  return (
    <>
      <polygon points="16,44 24,6 47,30" fill="#a855f7" />
      <polygon points="84,44 76,6 53,30" fill="#a855f7" />
      <polygon points="23,36 27,17 40,30" fill="#e9d5ff" />
      <polygon points="77,36 73,17 60,30" fill="#e9d5ff" />
      <circle cx="50" cy="58" r="36" fill="#a855f7" />
      <ellipse cx="29" cy="68" rx="6" ry="4" fill="#f9a8d4" opacity=".6" />
      <ellipse cx="71" cy="68" rx="6" ry="4" fill="#f9a8d4" opacity=".6" />
      <path d="M45.5 65 h9 l-4.5 5 z" fill="#f472b6" />
      <path d="M27 66 L7 62 M27 71 L9 75 M73 66 L93 62 M73 71 L91 75" stroke="#e9d5ff" strokeWidth="1.8" strokeLinecap="round" />
    </>
  )
}

function MouseBase() {
  return (
    <>
      <circle cx="21" cy="30" r="19" fill="#3b82f6" />
      <circle cx="79" cy="30" r="19" fill="#3b82f6" />
      <circle cx="21" cy="30" r="11" fill="#bfdbfe" />
      <circle cx="79" cy="30" r="11" fill="#bfdbfe" />
      <ellipse cx="50" cy="60" rx="34" ry="32" fill="#3b82f6" />
      <ellipse cx="30" cy="70" rx="6" ry="4" fill="#f9a8d4" opacity=".5" />
      <ellipse cx="70" cy="70" rx="6" ry="4" fill="#f9a8d4" opacity=".5" />
      <circle cx="50" cy="68" r="5" fill="#f472b6" />
      <path d="M50 73 v3" stroke={DARK} strokeWidth="2" strokeLinecap="round" />
      <rect x="46.5" y="76" width="7" height="6" rx="1.5" fill="#fff" />
      <path d="M28 68 L8 64 M28 73 L10 77 M72 68 L92 64 M72 73 L90 77" stroke="#bfdbfe" strokeWidth="1.8" strokeLinecap="round" />
    </>
  )
}
/** Olhos e boquinha conforme o humor */
function Face({ who, mood }: { who: ProfileId; mood: Mood }) {
  const eyes = FACE[who].eyes
  const cat = who === 'anna'
  const catMouth = 'M50 70 q-4 5 -8 3 M50 70 q4 5 8 3'

  // 😊 leu hoje: olhinhos de sorriso + boquinha aberta
  if (mood === 'feliz')
    return (
      <>
        {eyes.map(([x, y]) => (
          <path key={x} d={`M${x - 5.5} ${y + 1.5} Q${x} ${y - 6.5} ${x + 5.5} ${y + 1.5}`} stroke={DARK} strokeWidth="3" fill="none" strokeLinecap="round" />
        ))}
        {cat ? (
          <>
            <path d="M43 71 q7 9 14 0 z" fill={DARK} />
            <path d="M46.5 74 q3.5 3 7 0" fill="#f472b6" />
          </>
        ) : (
          <path d="M43 80 q7 6 14 0" stroke={DARK} strokeWidth="2" fill="none" strokeLinecap="round" />
        )}
      </>
    )

  // 🙏 em paz (orando / lendo): olhos fechadinhos e sorriso calmo
  if (mood === 'paz' || mood === 'sono')
    return (
      <>
        {eyes.map(([x, y]) => (
          <path key={x} d={`M${x - 5.5} ${y} Q${x} ${y + 4.5} ${x + 5.5} ${y}`} stroke={DARK} strokeWidth="2.8" fill="none" strokeLinecap="round" />
        ))}
        {cat ? <path d={catMouth} stroke={DARK} strokeWidth="2" fill="none" strokeLinecap="round" /> : <path d="M45 80 q5 4 10 0" stroke={DARK} strokeWidth="2" fill="none" strokeLinecap="round" />}
        {mood === 'sono' && (
          <g className="av-zzz" fill="#c7d2fe" fontWeight="900" fontFamily="Nunito, sans-serif">
            <text x="78" y="24" fontSize="12">z</text>
            <text x="86" y="12" fontSize="15">z</text>
          </g>
        )}
      </>
    )

  return (
    <>
      {eyes.map(([x, y]) => (
        <g key={x} className="av-eye">
          <ellipse cx={x} cy={y} rx="5" ry="6.5" fill={DARK} />
          <circle cx={x + 1.8} cy={y - 2.5} r="1.8" fill="#fff" />
        </g>
      ))}
      {cat && <path d={catMouth} stroke={DARK} strokeWidth="2" fill="none" strokeLinecap="round" />}
    </>
  )
}

/** 📖 Bibliazinha nas patinhas */
function LittleBible() {
  return (
    <g transform="translate(34 78)">
      <rect x="0" y="0" width="32" height="20" rx="3" fill="#7c2d12" stroke="#431407" strokeWidth="1.2" />
      <rect x="2.5" y="2" width="27" height="16" rx="1.5" fill="#fef3c7" />
      <path d="M16 2 V18" stroke="#92400e" strokeWidth="1.4" />
      <path d="M5 7 h8 M5 11 h8 M19 7 h8 M19 11 h8" stroke="#d6b98c" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M22 18 v6 l2.5 -2 l2.5 2 v-6" fill="#f472b6" />
    </g>
  )
}

export function Avatar({ who, size = 40, mood = 'normal', bible, className }: { who: ProfileId; size?: number; mood?: Mood; bible?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible" className={`avatar av-${mood} ${className ?? ''}`} role="img" aria-label={who === 'anna' ? 'Gatinha' : 'Ratinho'}>
      <g className="av-body">
        {who === 'anna' ? <CatBase /> : <MouseBase />}
        <Face who={who} mood={mood} />
        {bible && <LittleBible />}
      </g>
    </svg>
  )
}
