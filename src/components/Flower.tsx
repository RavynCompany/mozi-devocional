import type { FlowerKind } from '../lib/garden'

const STEM = '#6f9a6a'
const LEAF = '#8dbb7f'

/** 🌸 Uma flor desenhada em (0,0) = chão; cresce pra cima */
export function Flower({ kind, color }: { kind: FlowerKind; color: string }) {
  const head = (() => {
    switch (kind) {
      case 'margarida':
        return (
          <g transform="translate(0 -22)">
            {Array.from({ length: 8 }, (_, i) => (
              <ellipse key={i} cx="0" cy="-5.5" rx="2.6" ry="5" fill={color} transform={`rotate(${i * 45})`} />
            ))}
            <circle r="3" fill="#f6c453" />
          </g>
        )
      case 'tulipa':
        return (
          <g transform="translate(0 -22)">
            <path d="M-6 -2 Q-7 -11 -3 -12 L0 -7 L3 -12 Q7 -11 6 -2 Q0 4 -6 -2 Z" fill={color} />
            <path d="M0 -7 L0 1" stroke="#fff" strokeOpacity=".35" strokeWidth="1" />
          </g>
        )
      case 'lavanda':
        return (
          <g>
            {[-17, -21, -25, -29, -33].map((y, i) => (
              <g key={y}>
                <circle cx={-1.6} cy={y} r={2.3 - i * 0.15} fill={color} />
                <circle cx={1.6} cy={y - 1.6} r={2.3 - i * 0.15} fill={color} />
              </g>
            ))}
          </g>
        )
      case 'rosa':
        return (
          <g transform="translate(0 -23)">
            {[0, 72, 144, 216, 288].map((r) => (
              <circle key={r} cx="0" cy="-4.2" r="4.3" fill={color} transform={`rotate(${r})`} />
            ))}
            <circle r="4.2" fill={color} />
            <circle r="4.2" fill="#7a3550" opacity=".12" />
            <path d="M-2.2 0.4 Q0 -3 2.4 -0.6 Q1 2 -1 1.1" stroke="#7a3550" strokeOpacity=".35" strokeWidth="1" fill="none" strokeLinecap="round" />
          </g>
        )
      case 'girassol':
        return (
          <g transform="translate(0 -26)">
            {Array.from({ length: 12 }, (_, i) => (
              <ellipse key={i} cx="0" cy="-6.5" rx="2.2" ry="4.5" fill="#f6c453" transform={`rotate(${i * 30})`} />
            ))}
            <circle r="4.2" fill="#9a6a45" />
            <circle r="2.2" fill="#7d5236" />
          </g>
        )
      case 'campanula':
        return (
          <g>
            <path d="M0 -26 Q5 -28 7 -24" stroke={STEM} strokeWidth="1.3" fill="none" />
            <path d="M3.5 -24 Q7 -26 10.5 -24 L11.5 -18 Q7 -16 2.5 -18 Z" fill={color} />
            <path d="M0 -20 Q-5 -22 -6 -18" stroke={STEM} strokeWidth="1.3" fill="none" />
            <path d="M-9.5 -18 Q-6 -20 -2.5 -18 L-1.8 -12.5 Q-6 -10.5 -10.2 -12.5 Z" fill={color} />
          </g>
        )
    }
  })()
  return (
    <g>
      <path d={`M0 0 Q-1.5 -10 0 ${kind === 'girassol' ? -24 : -20}`} stroke={STEM} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <ellipse cx="-4" cy="-8" rx="4" ry="1.8" fill={LEAF} transform="rotate(-25 -4 -8)" />
      <ellipse cx="4" cy="-12" rx="3.6" ry="1.6" fill={LEAF} transform="rotate(25 4 -12)" />
      {head}
    </g>
  )
}

/** 🌱 Brotinho (só um dos dois leu naquele dia) */
export function Sprout({ color }: { color: string }) {
  return (
    <g>
      <path d="M0 0 Q0 -5 0 -9" stroke={STEM} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M0 -8 Q-7 -12 -8 -6 Q-3 -4 0 -8 Z" fill={LEAF} />
      <path d="M0 -9 Q6 -15 8 -9 Q3 -6 0 -9 Z" fill={LEAF} />
      <circle cx="0" cy="-10" r="1.4" fill={color} opacity=".8" />
    </g>
  )
}
