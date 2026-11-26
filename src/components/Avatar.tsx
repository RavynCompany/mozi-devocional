import type { ProfileId } from '../types'

export type Mood = 'feliz' | 'paz' | 'sono' | 'normal'

const DARK = '#3d2f4a'

// Rosto de cada um
const FACE = {
  anna: { eyes: [[37, 55], [63, 55]], top: 22 },
  vini: { eyes: [[38, 56], [62, 56]], top: 28 },
} as const

function CatBase() {
  return (
    <>
      <polygon points="16,44 24,6 47,30" fill="#b79ae6" />
      <polygon points="84,44 76,6 53,30" fill="#b79ae6" />
      <polygon points="23,36 27,17 40,30" fill="#f3e8ff" />
      <polygon points="77,36 73,17 60,30" fill="#f3e8ff" />
      <circle cx="50" cy="58" r="36" fill="#b79ae6" />
      <ellipse cx="29" cy="68" rx="6" ry="4" fill="#f9a8d4" opacity=".6" />
      <ellipse cx="71" cy="68" rx="6" ry="4" fill="#f9a8d4" opacity=".6" />
      <path d="M45.5 65 h9 l-4.5 5 z" fill="#f472b6" />
      <path d="M27 66 L7 62 M27 71 L9 75 M73 66 L93 62 M73 71 L91 75" stroke="#f3e8ff" strokeWidth="1.8" strokeLinecap="round" />
    </>
  )
}

function MouseBase() {
  return (
    <>
      <circle cx="21" cy="30" r="19" fill="#8fb8e8" />
      <circle cx="79" cy="30" r="19" fill="#8fb8e8" />
      <circle cx="21" cy="30" r="11" fill="#e0efff" />
      <circle cx="79" cy="30" r="11" fill="#e0efff" />
      <ellipse cx="50" cy="60" rx="34" ry="32" fill="#8fb8e8" />
      <ellipse cx="30" cy="70" rx="6" ry="4" fill="#f9a8d4" opacity=".5" />
      <ellipse cx="70" cy="70" rx="6" ry="4" fill="#f9a8d4" opacity=".5" />
      <circle cx="50" cy="68" r="5" fill="#f472b6" />
      <path d="M50 73 v3" stroke={DARK} strokeWidth="2" strokeLinecap="round" />
      <rect x="46.5" y="76" width="7" height="6" rx="1.5" fill="#fff" />
      <path d="M28 68 L8 64 M28 73 L10 77 M72 68 L92 64 M72 73 L90 77" stroke="#e0efff" strokeWidth="1.8" strokeLinecap="round" />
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

/** 🌼 Florzinha na orelha da Gatinha / folhinha no Ratinho */
function GardenBit({ who }: { who: ProfileId }) {
  if (who === 'anna')
    return (
      <g transform="translate(76 22)">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="0" cy="-5" rx="3.4" ry="5" fill="#f7b2c4" transform={`rotate(${a})`} />
        ))}
        <circle r="3" fill="#f6c453" />
      </g>
    )
  return (
    <g transform="translate(50 30)">
      <path d="M0 0 Q0 -6 0 -10" stroke="#6f9a6a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M0 -8 Q-9 -14 -10 -6 Q-4 -3 0 -8 Z" fill="#9cc78e" />
      <path d="M0 -10 Q8 -18 10 -9 Q4 -6 0 -10 Z" fill="#87b97c" />
    </g>
  )
}

export function Avatar({ who, size = 40, mood = 'normal', bible, garden, className }: { who: ProfileId; size?: number; mood?: Mood; bible?: boolean; garden?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible" className={`avatar av-${mood} ${className ?? ''}`} role="img" aria-label={who === 'anna' ? 'Gatinha' : 'Ratinho'}>
      <g className="av-body">
        {who === 'anna' ? <CatBase /> : <MouseBase />}
        <Face who={who} mood={mood} />
        {bible && <LittleBible />}
        {garden && <GardenBit who={who} />}
      </g>
    </svg>
  )
}
