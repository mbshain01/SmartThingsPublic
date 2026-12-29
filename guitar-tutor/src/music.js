const LETTERS = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 }
const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export const GUITAR_OPEN = [
  { string: 6, name: 'E', octave: 2, label: 'Low E' },
  { string: 5, name: 'A', octave: 2, label: 'A' },
  { string: 4, name: 'D', octave: 3, label: 'D' },
  { string: 3, name: 'G', octave: 3, label: 'G' },
  { string: 2, name: 'B', octave: 3, label: 'B' },
  { string: 1, name: 'E', octave: 4, label: 'High E' },
]

export const BASS_OPEN = [
  { string: 4, name: 'E', octave: 1, label: 'Low E' },
  { string: 3, name: 'A', octave: 1, label: 'A' },
  { string: 2, name: 'D', octave: 2, label: 'D' },
  { string: 1, name: 'G', octave: 2, label: 'G' },
]

export function openStrings(instrument) {
  return instrument === 'bass' ? BASS_OPEN : GUITAR_OPEN
}

export function pitchClassIndex(name) {
  const letter = name[0]
  const sharp = name.includes('#')
  const flat = name.includes('b')
  let index = SHARP_NAMES.indexOf(letter)
  if (sharp) index += 1
  if (flat) index -= 1
  return (index + 12) % 12
}

export function noteAtFret(open, fret) {
  const start = pitchClassIndex(open.name)
  const index = (start + fret) % 12
  const octaveBump = Math.floor((start + fret) / 12)
  return {
    name: SHARP_NAMES[index],
    octave: open.octave + octaveBump,
    letter: SHARP_NAMES[index][0],
  }
}

export function frequencyFor(open, fret) {
  const midiBase = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
  const midi = (open.octave + 1) * 12 + midiBase[open.name] + fret
  return 440 * 2 ** ((midi - 69) / 12)
}

export function staffStep(clef, letter, octave) {
  const abs = octave * 7 + LETTERS[letter]
  if (clef === 'bass') {
    const g2 = 2 * 7 + LETTERS.G
    return abs - g2
  }
  const e4 = 4 * 7 + LETTERS.E
  return abs - e4
}

export function writtenPitch(instrument, sounding) {
  void instrument
  return { ...sounding, octave: sounding.octave + 1 }
}

let audioCtx

export function getAudioContext() {
  if (!audioCtx) audioCtx = new AudioContext()
  return audioCtx
}

export async function playTone(frequency, duration = 0.7) {
  const ctx = getAudioContext()
  if (ctx.state === 'suspended') await ctx.resume()
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const filter = ctx.createBiquadFilter()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(frequency, now)
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(Math.min(2400, frequency * 6), now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

export function fingerForFret(fret) {
  if (fret <= 0) return 0
  if (fret <= 4) return fret
  return null
}
