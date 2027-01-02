export default function ChordDiagram({ chord, stringCount = 6, leftHanded = false, title }) {
  const frets = chord.frets
  const fingers = chord.fingers
  const width = 168
  const height = 198
  const left = 28
  const top = 42
  const stringGap = stringCount === 4 ? 32 : 20
  const fretGap = 28
  const strings = stringCount

  const xFor = (indexFromLow) => {
    const visual = leftHanded ? strings - 1 - indexFromLow : indexFromLow
    return left + visual * stringGap
  }

  return (
    <svg className="chord-diagram" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title || chord.name}>
      <text x={width / 2} y="20" textAnchor="middle" className="chord-title">
        {title || chord.short || chord.name}
      </text>
      {frets.map((fret, index) => {
        const x = xFor(index)
        if (fret < 0) {
          return (
            <text key={`m-${index}`} x={x} y="36" textAnchor="middle" className="chord-mark">
              ×
            </text>
          )
        }
        if (fret === 0) {
          return <circle key={`o-${index}`} cx={x} cy="32" r="5" fill="none" stroke="#2a2118" strokeWidth="1.4" />
        }
        return null
      })}
      <line x1={left} x2={xFor(strings - 1)} y1={top} y2={top} stroke="#2a2118" strokeWidth="4" />
      {[1, 2, 3, 4, 5].map((fret) => (
        <line
          key={fret}
          x1={left}
          x2={xFor(strings - 1)}
          y1={top + fret * fretGap}
          y2={top + fret * fretGap}
          stroke="#2a2118"
          strokeWidth="1.2"
        />
      ))}
      {Array.from({ length: strings }, (_, index) => (
        <line
          key={index}
          x1={xFor(index)}
          x2={xFor(index)}
          y1={top}
          y2={top + 5 * fretGap}
          stroke="#2a2118"
          strokeWidth="1.2"
        />
      ))}
      {frets.map((fret, index) => {
        if (fret <= 0) return null
        const x = xFor(index)
        const y = top + (fret - 0.5) * fretGap
        return (
          <g key={`f-${index}`}>
            <circle cx={x} cy={y} r="9" fill="#c9784a" />
            <text x={x} y={y + 4} textAnchor="middle" className="finger-num">
              {fingers[index]}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
