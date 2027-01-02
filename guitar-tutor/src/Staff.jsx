import { staffStep } from './music.js'

function ledgerSteps(step) {
  const lines = []
  if (step <= -2) {
    for (let value = -2; value >= step; value -= 2) lines.push(value)
  }
  if (step >= 10) {
    for (let value = 10; value <= step; value += 2) lines.push(value)
  }
  return lines
}

function NoteGlyph({ x, y, duration, stemUp }) {
  const open = duration === 'whole' || duration === 'half'
  const stemX = stemUp ? x + 7 : x - 7
  const stemY2 = stemUp ? y - 32 : y + 32
  return (
    <g>
      <ellipse
        cx={x}
        cy={y}
        rx="8"
        ry="5.5"
        transform={`rotate(-20 ${x} ${y})`}
        fill={open ? 'none' : '#2a2118'}
        stroke="#2a2118"
        strokeWidth="1.6"
      />
      {duration !== 'whole' && (
        <line x1={stemX} y1={y} x2={stemX} y2={stemY2} stroke="#2a2118" strokeWidth="1.6" />
      )}
      {duration === 'eighth' && (
        <path
          d={
            stemUp
              ? `M ${stemX} ${stemY2} c 10 4 12 12 8 18`
              : `M ${stemX} ${stemY2} c 10 -4 12 -12 8 -18`
          }
          fill="none"
          stroke="#2a2118"
          strokeWidth="1.6"
        />
      )}
    </g>
  )
}

function Clef({ clef, yFor }) {
  if (clef === 'bass') {
    const fLine = yFor(6)
    return (
      <g aria-hidden="true">
        <path
          d={`M 46 ${fLine - 1}
            c -10 -1 -16 -8 -12 -16
            c 4 -8 16 -8 20 -1
            c 5 9 -1 20 -12 28
            c -8 6 -16 12 -14 20
            c 2 7 12 8 16 2`}
          fill="none"
          stroke="#2a2118"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <circle cx="40" cy={fLine - 1} r="3.1" fill="#2a2118" />
        <circle cx="62" cy={fLine - 6} r="2.3" fill="#2a2118" />
        <circle cx="62" cy={fLine + 6} r="2.3" fill="#2a2118" />
      </g>
    )
  }
  return (
    <text x="26" y={yFor(2) + 18} className="clef">
      𝄞
    </text>
  )
}

export default function Staff({ clef, notes, caption, compact = false }) {
  const width = Math.max(compact ? 220 : 320, 92 + notes.length * 52)
  const height = 168
  const top = 36
  const gap = 12
  const left = 18
  const right = width - 16

  const yFor = (step) => top + (8 - step) * (gap / 2)

  return (
    <figure className="staff-figure">
      <svg className={compact ? 'staff staff-compact' : 'staff'} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={caption || 'Musical staff'}>
        <rect x="0" y="0" width={width} height={height} rx="12" fill="#f6f0e6" />
        {[0, 2, 4, 6, 8].map((step) => (
          <line
            key={step}
            x1={left}
            x2={right}
            y1={yFor(step)}
            y2={yFor(step)}
            stroke="#2a2118"
            strokeWidth="1.2"
          />
        ))}
        <Clef clef={clef} yFor={yFor} />
        {notes.map((note, index) => {
          const step = staffStep(clef, note.letter, note.octave)
          const x = 108 + index * 52
          const y = yFor(step)
          const stemUp = step < 4
          return (
            <g key={`${note.letter}${note.octave}-${index}`}>
              {ledgerSteps(step).map((ledger) => (
                <line
                  key={ledger}
                  x1={x - 14}
                  x2={x + 14}
                  y1={yFor(ledger)}
                  y2={yFor(ledger)}
                  stroke="#2a2118"
                  strokeWidth="1.2"
                />
              ))}
              {note.accidental === '#' && (
                <text x={x - 22} y={y + 4} className="accidental">
                  ♯
                </text>
              )}
              <NoteGlyph x={x} y={y} duration={note.duration || 'quarter'} stemUp={stemUp} />
              {note.showName && (
                <text x={x} y={height - 16} textAnchor="middle" className="staff-label">
                  {note.label || `${note.letter}${note.octave}`}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
