import { midiOf, nameOf } from './pitch.js'

const FINGERS = ['', 'index', 'middle', 'ring', 'pinky']
const LETTERS = 'CDEFGAB'

export const isNatural = (midi) => !nameOf(midi).includes('#')

export function positions(strings, maxFret = 4) {
  return strings.flatMap((open) =>
    Array.from({ length: maxFret + 1 }, (_, fret) => ({
      id: `${open.string}-${fret}`,
      string: open.string,
      stringName: open.label,
      fret,
      midi: midiOf(open, fret),
    })),
  )
}

// One preferred spot per pitch: the lowest fret available.
export function exercisePool(strings, level) {
  const all = positions(strings).filter((p) => isNatural(p.midi))
  let chosen
  if (level === 'open') chosen = all.filter((p) => p.fret === 0)
  else if (level === 'first') {
    const top = strings.length === 4 ? [4, 3] : [1, 2, 3]
    chosen = all.filter((p) => top.includes(p.string))
  } else chosen = all
  const byMidi = new Map()
  for (const p of chosen) {
    const prev = byMidi.get(p.midi)
    if (!prev || p.fret < prev.fret) byMidi.set(p.midi, p)
  }
  return [...byMidi.values()]
}

export function placement(p) {
  const where = `string ${p.string} (${p.stringName})`
  if (p.fret === 0) return `Play ${where} open, with no finger pressing it.`
  return `Put finger ${p.fret} (${FINGERS[p.fret]}) on fret ${p.fret} of ${where}.`
}

export function staffSpot(midi, clef) {
  const written = midi + 12
  const letter = nameOf(written)[0]
  const abs = (Math.floor(written / 12) - 1) * 7 + LETTERS.indexOf(letter)
  const step = abs - (clef === 'bass' ? 18 : 30)
  const lines = ['bottom', 'second', 'middle', 'fourth', 'top']
  const spaces = ['bottom', 'second', 'third', 'top']
  let spot
  if (step >= 0 && step <= 8) spot = step % 2 === 0 ? `on the ${lines[step / 2]} line` : `in the ${spaces[(step - 1) / 2]} space`
  else if (step === -1) spot = 'just below the bottom line'
  else if (step === 9) spot = 'just above the top line'
  else if (step < 0) {
    const k = Math.floor(-step / 2)
    const nth = ['', 'first', 'second', 'third', 'fourth'][k] || `${k}th`
    spot = step % 2 === 0 ? `on the ${nth} ledger line below the staff` : `just below the ${nth} ledger line`
  } else {
    const k = Math.floor((step - 8) / 2)
    spot = step % 2 === 0 ? `on ledger line ${k} above the staff` : `just above ledger line ${k}`
  }
  return { letter, octave: Math.floor(written / 12) - 1, spot }
}

// Guess where the wrong note was played, preferring the target string.
export function locate(strings, midi, target) {
  const open = strings.find((s) => s.string === target.string)
  const fret = midi - midiOf(open, 0)
  const all = positions(strings, 5).filter((p) => p.midi === midi)
  const near = all.find((p) => p.string === target.string && Math.abs(p.fret - target.fret) <= 3)
  if (near) return near
  if (all.length) {
    return [...all].sort(
      (a, b) =>
        Math.abs(a.string - target.string) * 2 + Math.abs(a.fret - target.fret) -
        (Math.abs(b.string - target.string) * 2 + Math.abs(b.fret - target.fret)),
    )[0]
  }
  if (fret >= 0 && fret <= 12) return { ...target, fret, midi, id: `${target.string}-${fret}` }
  return null
}

export function coach(strings, target, heard, clef) {
  const diff = heard - target.midi
  const want = nameOf(target.midi)
  const got = nameOf(heard)
  const guess = locate(strings, heard, target)
  const steps = Math.abs(diff)
  const lines = []
  let headline
  if (steps % 12 === 0) {
    headline = `Right note name, ${steps === 12 ? 'an octave' : `${steps / 12} octaves`} too ${diff > 0 ? 'high' : 'low'}.`
    lines.push(`You played ${got}, but in a ${diff > 0 ? 'higher' : 'lower'} register than the one written.`)
  } else {
    headline = `I heard ${got}. The target is ${want}.`
    lines.push(`That was ${steps} ${steps === 1 ? 'half step' : 'half steps'} too ${diff > 0 ? 'high' : 'low'}. One fret equals one half step.`)
  }
  if (guess && guess.string === target.string) {
    const move = Math.abs(target.fret - guess.fret)
    const dir = target.fret > guess.fret ? 'up toward the body' : 'back toward the headstock'
    lines.push(
      target.fret === 0
        ? `It sounds like you pressed fret ${guess.fret} on the right string. Lift that finger off.`
        : `It sounds like you played ${guess.fret === 0 ? 'the open string' : `fret ${guess.fret}`} on the right string. Move ${move} ${move === 1 ? 'fret' : 'frets'} ${dir}.`,
    )
  } else if (guess) {
    const dir = target.string < guess.string ? 'thinner' : 'thicker'
    lines.push(
      `That note is often played on string ${guess.string} (${guess.fret === 0 ? 'open' : `fret ${guess.fret}`}). Try a ${dir} string. String 1 is the thinnest.`,
    )
  }
  const { spot } = staffSpot(target.midi, clef)
  return {
    headline,
    lines,
    fix: placement(target),
    reading: `${want} sits ${spot}.`,
    guess: guess && guess.fret <= 5 ? guess : null,
  }
}

export function tuningTip(cents, fret) {
  if (Math.abs(cents) < 20) return ''
  if (cents > 0) return fret ? 'A little sharp. Ease off the pressure or check your tuning.' : 'A little sharp. Loosen the tuning peg slightly.'
  return fret ? 'A little flat. Press closer behind the fret wire or check your tuning.' : 'A little flat. Tighten the tuning peg slightly.'
}

export function pickNext(pool, stats, previousId, rand = Math.random) {
  const options = pool.length > 1 ? pool.filter((p) => p.id !== previousId) : pool
  const weights = options.map((p) => 1 + 3 * (stats[p.id]?.weak || 0))
  let r = rand() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < options.length; i += 1) {
    r -= weights[i]
    if (r <= 0) return options[i]
  }
  return options[options.length - 1]
}

export function record(stats, id, firstTry) {
  const s = stats[id] || { hits: 0, misses: 0, weak: 0 }
  const next = firstTry
    ? { ...s, hits: s.hits + 1, weak: Math.max(0, s.weak - 1) }
    : { ...s, misses: s.misses + 1, weak: Math.min(3, s.weak + 1) }
  return { ...stats, [id]: next }
}
