import test from 'node:test'
import assert from 'node:assert/strict'
import { NoteTracker, describePitch, detectPitch, freqOf } from './pitch.js'
import { coach, exercisePool, pickNext, record, staffSpot } from './coach.js'
import { BASS_OPEN, GUITAR_OPEN } from './music.js'

function pluck(freq, n, rate, partials) {
  return Float32Array.from({ length: n }, (_, i) =>
    partials.reduce((s, a, k) => s + a * Math.sin((2 * Math.PI * freq * (k + 1) * i) / rate + k), 0) * 0.2)
}

test('detects guitar and bass pitches', () => {
  for (const rate of [44100, 48000]) {
    for (let m = 40; m <= 69; m++) {
      const f = detectPitch(pluck(freqOf(m), 4096, rate, [1, 0.7, 0.5, 0.3]), rate, 75, 1000)
      assert.equal(describePitch(f).midi, m)
    }
    for (let m = 28; m <= 48; m++) {
      const f = detectPitch(pluck(freqOf(m), 8192, rate, [0.4, 1, 0.6, 0.3]), rate, 36, 450)
      assert.equal(describePitch(f).midi, m, `bass ${m}`)
    }
  }
})

test('ignores noise', () => {
  assert.equal(detectPitch(Float32Array.from({ length: 4096 }, () => Math.random() - 0.5), 48000), null)
})

test('tracker reports once per pluck', () => {
  const t = new NoteTracker(3)
  const out = [60, 60, 60, 60, 60, null, null, null, 60, 60, 60].map((m) => t.push(m, m ? 0.1 : 0))
  assert.deepEqual(out.filter(Boolean), [60, 60])
})

test('coach explains a wrong fret and wrong string', () => {
  const pool = exercisePool(GUITAR_OPEN, 'all')
  const g = pool.find((p) => p.midi === 67)
  const c = coach(GUITAR_OPEN, g, 66, 'treble')
  assert.match(c.headline, /F#.*G/)
  assert.match(c.lines[1], /Move 1 fret up/)
  assert.match(c.fix, /finger 3/)
  const open = pool.find((p) => p.midi === 59)
  assert.match(coach(GUITAR_OPEN, open, 55, 'treble').lines[1], /thinner/)
  assert.match(coach(GUITAR_OPEN, open, 47, 'treble').headline, /octave too low/)
})

test('staff positions', () => {
  assert.equal(staffSpot(28, 'bass').spot, 'on the first ledger line below the staff')
  assert.equal(staffSpot(40, 'treble').spot, 'just below the third ledger line')
  assert.equal(staffSpot(55, 'treble').spot, 'on the second line')
  assert.equal(exercisePool(BASS_OPEN, 'open').length, 4)
})

test('missed notes are favored', () => {
  const pool = exercisePool(GUITAR_OPEN, 'open')
  const stats = record({}, pool[0].id, false)
  assert.equal(pickNext(pool, stats, null, () => 0.3).id, pool[0].id)
  assert.equal(record(stats, pool[0].id, true)[pool[0].id].weak, 0)
})
