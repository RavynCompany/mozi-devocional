/** 🌳 A árvore do meio do jardim; stage 0 (semente) até 7 (frondosa, com passarinhos) */
const LEAVES = ['#9cc78e', '#87b97c', '#b1d4a2']

export function Tree({ stage }: { stage: number }) {
  if (stage === 0)
    return (
      <g>
        <ellipse cx="0" cy="0" rx="14" ry="4" fill="#a98467" opacity=".55" />
        <ellipse cx="0" cy="-3" rx="5" ry="3.6" fill="#8b5e3c" />
        <path d="M-1 -6 q1 -2 2 0" stroke="#6b4a2f" strokeWidth="1" fill="none" />
      </g>
    )
  if (stage === 1)
    return (
      <g className="sway">
        <ellipse cx="0" cy="0" rx="12" ry="3.5" fill="#a98467" opacity=".5" />
        <path d="M0 0 Q1 -8 0 -16" stroke="#6f9a6a" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M0 -14 Q-10 -20 -12 -11 Q-5 -8 0 -14 Z" fill="#9cc78e" />
        <path d="M0 -16 Q9 -24 12 -15 Q5 -11 0 -16 Z" fill="#87b97c" />
      </g>
    )
  if (stage === 2)
    return (
      <g className="sway">
        <ellipse cx="0" cy="0" rx="14" ry="4" fill="#a98467" opacity=".5" />
        <path d="M0 0 Q2 -14 0 -30" stroke="#7f6247" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        {[
          [-1, -12, -1],
          [1, -18, 1],
          [-1, -24, -1],
          [1, -29, 1],
        ].map(([s, y], i) => (
          <path key={i} d={`M0 ${y} q${s * 10} -7 ${s * 13} 1 q${s * -6} 4 ${s * -13} -1 z`} fill={LEAVES[i % 3]} />
        ))}
      </g>
    )

  // Árvore de verdade: tronco + copa que cresce
  const r = [0, 0, 0, 22, 32, 36, 40, 46][stage]
  const h = [0, 0, 0, 26, 36, 40, 44, 48][stage]
  const top = -h - r * 0.55
  const blobs: [number, number, number][] = [
    [0, top, r],
    [-r * 0.7, top + r * 0.35, r * 0.7],
    [r * 0.7, top + r * 0.35, r * 0.7],
    [-r * 0.35, top - r * 0.45, r * 0.62],
    [r * 0.4, top - r * 0.4, r * 0.6],
  ]
  return (
    <g>
      <ellipse cx="0" cy="0" rx={r * 0.9} ry="5" fill="#6d8f5f" opacity=".35" />
      <path d={`M-${r * 0.13} 0 Q-${r * 0.08} -${h * 0.5} -${r * 0.06} -${h} L${r * 0.06} -${h} Q${r * 0.08} -${h * 0.5} ${r * 0.13} 0 Z`} fill="#8a6a4d" />
      <path d={`M0 -${h * 0.7} q${r * 0.3} -${h * 0.2} ${r * 0.45} -${h * 0.5}`} stroke="#8a6a4d" strokeWidth={Math.max(2, r * 0.07)} fill="none" strokeLinecap="round" />
      <g className="sway-soft">
        {blobs.map(([x, y, br], i) => (
          <circle key={i} cx={x} cy={y} r={br} fill={LEAVES[i % 3]} />
        ))}
        {/* brilho */}
        <circle cx={-r * 0.3} cy={top - r * 0.2} r={r * 0.25} fill="#fff" opacity=".12" />
        {stage >= 5 &&
          Array.from({ length: 9 }, (_, i) => {
            const a = (i * 137.5 * Math.PI) / 180
            const d = r * 0.75 * Math.sqrt((i + 1) / 9)
            return <circle key={i} cx={Math.cos(a) * d} cy={top + Math.sin(a) * d * 0.8} r="2.6" fill="#f7b2c4" />
          })}
        {stage >= 6 &&
          Array.from({ length: 6 }, (_, i) => {
            const a = ((i * 137.5 + 60) * Math.PI) / 180
            const d = r * 0.7 * Math.sqrt((i + 1) / 6)
            return (
              <g key={i}>
                <circle cx={Math.cos(a) * d} cy={top + Math.sin(a) * d * 0.8 + 3} r="3.4" fill="#e76f6f" />
                <circle cx={Math.cos(a) * d - 1} cy={top + Math.sin(a) * d * 0.8 + 2} r="1" fill="#fff" opacity=".6" />
              </g>
            )
          })}
      </g>
      {stage >= 7 && (
        <g className="birds" stroke="#6b5a74" strokeWidth="1.4" fill="none" strokeLinecap="round">
          <path d={`M${r * 0.9} ${top - r * 0.9} q3 -3 6 0 q3 -3 6 0`} />
          <path d={`M${r * 1.3} ${top - r * 0.55} q2.5 -2.5 5 0 q2.5 -2.5 5 0`} />
        </g>
      )}
    </g>
  )
}
