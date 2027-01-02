import { fingerForFret, noteAtFret, openStrings } from './music.js'

export default function Fretboard({
  instrument,
  leftHanded = false,
  selected,
  onSelect,
  highlight,
  wrong,
}) {
  const strings = [...openStrings(instrument)].reverse()
  const frets = [0, 1, 2, 3, 4, 5]
  const width = 600
  const left = 100
  const top = 30
  const fretW = 90
  const stringGap = 38
  const height = top + stringGap * (strings.length - 1) + 62

  const yFor = (index) => {
    const visual = leftHanded ? strings.length - 1 - index : index
    return top + visual * stringGap
  }
  const nutX = leftHanded ? left + fretW * 5 : left - 10
  const xForFret = (fret) => {
    if (!leftHanded) return fret === 0 ? left - 32 : left + (fret - 0.5) * fretW
    return fret === 0 ? left + fretW * 5 + 28 : left + (5.5 - fret) * fretW
  }
  const xForWire = (fret) => (leftHanded ? left + (5 - fret) * fretW : left + fret * fretW)

  return (
    <svg className="fretboard" viewBox={`0 0 ${width} ${height}`} role="group" aria-label="Guitar fretboard, frets 0 through 5">
      <rect x="0" y="0" width={width} height={height} rx="16" fill="#3a2a22" />
      <rect x={left} y={top - 16} width={fretW * 5} height={stringGap * (strings.length - 1) + 32} fill="#5a3b2a" />
      <rect x={nutX} y={top - 18} width="12" height={stringGap * (strings.length - 1) + 36} fill="#efe4d4" />
      {frets.slice(1).map((fret) => (
        <line
          key={fret}
          x1={xForWire(fret)}
          x2={xForWire(fret)}
          y1={top - 16}
          y2={top + stringGap * (strings.length - 1) + 16}
          stroke="#d9c7b0"
          strokeWidth="3"
        />
      ))}
      {[3, 5].map((fret) => (
        <circle
          key={fret}
          cx={leftHanded ? left + (5.5 - fret) * fretW : left + (fret - 0.5) * fretW}
          cy={top + stringGap * (strings.length - 1) + 28}
          r="4"
          fill="#e8a06a"
        />
      ))}
      {strings.map((open, index) => {
        const y = yFor(index)
        return (
          <g key={open.string}>
            <text x="14" y={y + 4} className="string-label">
              {open.string}  {open.name}
            </text>
            <line
              x1={leftHanded ? left : left - 10}
              x2={leftHanded ? left + fretW * 5 + 12 : left + fretW * 5}
              y1={y}
              y2={y}
              stroke="#f3e6d4"
              strokeWidth={instrument === 'bass' ? 3.2 : 1.4 + (strings.length - index) * 0.25}
            />
            {frets.map((fret) => {
              const note = noteAtFret(open, fret)
              const active = selected && selected.string === open.string && selected.fret === fret
              const lit = highlight && highlight.string === open.string && highlight.fret === fret
              const miss = wrong && wrong.string === open.string && wrong.fret === fret
              const x = xForFret(fret)
              return (
                <g
                  key={`${open.string}-${fret}`}
                  className="fret-hit"
                  onClick={() => onSelect && onSelect({ string: open.string, fret, open, note })}
                >
                  <circle cx={x} cy={y} r="19" fill="transparent" />
                  <circle cx={x} cy={y} r="15" fill={miss ? '#b3261e' : active || lit ? '#c9784a' : 'rgba(26,18,14,0.35)'}
                    stroke={miss ? '#ffd6d2' : 'none'}
                    strokeWidth="2"
                    strokeDasharray="3 2"
                  />
                  {fret !== 0 && (
                    <text x={x} y={y + 4} textAnchor="middle" className="fret-note">
                      {note.name}
                    </text>
                  )}
                </g>
              )
            })}
          </g>
        )
      })}
      <text x={leftHanded ? width - 48 : left + 8} y={height - 10} className="fret-caption">
        Nut
      </text>
      {selected && (
        <text x={width - 16} y={height - 10} textAnchor="end" className="fret-caption">
          {selected.fret === 0
            ? `Open ${selected.note.name}`
            : `${selected.note.name}, finger ${fingerForFret(selected.fret) ?? 'shift'}`}
        </text>
      )}
    </svg>
  )
}
