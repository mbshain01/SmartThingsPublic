const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

export const midiOf = (open, fret) => (open.octave + 1) * 12 + BASE[open.name] + fret
export const freqOf = (midi) => 440 * 2 ** ((midi - 69) / 12)
export const nameOf = (midi) => NAMES[((midi % 12) + 12) % 12]
export const fullName = (midi) => `${nameOf(midi)}${Math.floor(midi / 12) - 1}`

export function describePitch(freq) {
  const exact = 69 + 12 * Math.log2(freq / 440)
  const midi = Math.round(exact)
  return { midi, cents: Math.round((exact - midi) * 100), freq }
}

export function rms(buf) {
  let sum = 0
  for (let i = 0; i < buf.length; i += 1) sum += buf[i] * buf[i]
  return Math.sqrt(sum / buf.length)
}

// YIN pitch detection on a downsampled copy of the buffer.
export function detectPitch(buf, sampleRate, minFreq = 70, maxFreq = 1100) {
  const factor = Math.max(1, Math.floor(sampleRate / 11025))
  const rate = sampleRate / factor
  const n = Math.floor(buf.length / factor)
  const x = new Float32Array(n)
  for (let i = 0; i < n; i += 1) {
    let s = 0
    for (let j = 0; j < factor; j += 1) s += buf[i * factor + j]
    x[i] = s / factor
  }
  const maxLag = Math.min(Math.floor(rate / minFreq), Math.floor(n / 2))
  const minLag = Math.max(2, Math.floor(rate / maxFreq))
  const w = n - maxLag
  const d = new Float32Array(maxLag + 1)
  d[0] = 1
  let running = 0
  for (let lag = 1; lag <= maxLag; lag += 1) {
    let sum = 0
    for (let i = 0; i < w; i += 1) {
      const diff = x[i] - x[i + lag]
      sum += diff * diff
    }
    running += sum
    d[lag] = running ? (sum * lag) / running : 1
  }
  let lag = -1
  for (let t = minLag; t < maxLag; t += 1) {
    if (d[t] < 0.15) {
      while (t + 1 < maxLag && d[t + 1] < d[t]) t += 1
      lag = t
      break
    }
  }
  if (lag < 0) return null
  const a = d[lag - 1]
  const b = d[lag]
  const c = d[lag + 1]
  const denom = a - 2 * b + c
  const shift = denom ? (0.5 * (a - c)) / denom : 0
  return rate / (lag + shift)
}

// Turns a stream of pitch readings into one stable note per pluck.
export class NoteTracker {
  constructor(stableFrames = 4) {
    this.stableFrames = stableFrames
    this.reset()
  }
  reset() {
    this.candidate = null
    this.count = 0
    this.last = null
    this.quiet = 0
    this.prevLevel = 0
  }
  push(midi, level) {
    const attack = level > this.prevLevel * 1.8 && level > 0.02
    this.prevLevel = level
    if (midi == null) {
      this.quiet += 1
      this.count = 0
      this.candidate = null
      if (this.quiet >= 3) this.last = null
      return null
    }
    this.quiet = 0
    if (attack && midi === this.last) {
      this.last = null
      this.count = 0
    }
    if (midi === this.candidate) this.count += 1
    else {
      this.candidate = midi
      this.count = 1
    }
    if (this.count === this.stableFrames && midi !== this.last) {
      this.last = midi
      return midi
    }
    return null
  }
}
