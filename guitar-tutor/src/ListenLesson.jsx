import { useEffect, useRef, useState } from 'react'
import Fretboard from './Fretboard.jsx'
import Staff from './Staff.jsx'
import { coach, exercisePool, pickNext, placement, positions, record, staffSpot, tuningTip } from './coach.js'
import { getAudioContext, keepAwake, openStrings, playTone, setAudioSession } from './music.js'
import { NoteTracker, describePitch, detectPitch, freqOf, fullName, nameOf, rms } from './pitch.js'

const LEVELS = [
  { id: 'open', label: 'Open strings' },
  { id: 'first', label: 'First notes' },
  { id: 'all', label: 'All first position' },
  { id: 'review', label: 'Review missed notes' },
]

function loadStats(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}') || {}
  } catch {
    return {}
  }
}

function endSession(s) {
  clearInterval(s.timer)
  s.stream?.getTracks().forEach((t) => t.stop())
  s.source?.disconnect()
  s.release?.()
  setAudioSession('playback')
}

function micError(err) {
  if (err?.name === 'NotAllowedError' && window.Capacitor?.isNativePlatform?.())
    return 'Microphone access is off. Turn it on in the Settings app under Fret Lesson, or tap the note you played on the fretboard below.'
  if (err?.name === 'NotAllowedError' || err?.name === 'SecurityError')
    return 'Microphone access was blocked. Allow the microphone in your browser settings (on iPad, tap the page menu in the Safari address bar) and try again, or tap the note you played on the fretboard below.'
  if (err?.name === 'NotFoundError') return 'No microphone was found. Connect one, or tap the note you played on the fretboard below.'
  return 'The microphone could not start. Try again, or tap the note you played on the fretboard below.'
}

export default function ListenLesson({ instrument, leftHanded }) {
  const bass = instrument === 'bass'
  const clef = bass ? 'bass' : 'treble'
  const strings = openStrings(instrument)
  const storeKey = `fret-lesson-listen-${bass ? 'bass' : 'guitar'}`
  const [stats, setStats] = useState(() => loadStats(storeKey))
  const [level, setLevel] = useState('open')
  const [target, setTarget] = useState(() => pickNext(exercisePool(strings, 'open'), {}))
  const [listening, setListening] = useState(false)
  const [error, setError] = useState('')
  const [live, setLive] = useState(null)
  const [lesson, setLesson] = useState(null)
  const [done, setDone] = useState(null)
  const [hint, setHint] = useState(false)
  const [manual, setManual] = useState(false)
  const [score, setScore] = useState({ right: 0, total: 0 })

  const session = useRef(null)
  const muteUntil = useRef(0)
  const advance = useRef(null)
  const boardRef = useRef(null)
  const answerRef = useRef(null)
  const statsRef = useRef(stats)
  const missedRef = useRef(false)
  const doneRef = useRef(false)

  const reviewPool = positions(strings).filter((p) => stats[p.id]?.weak > 0)
  const poolFor = (lvl, st) => {
    if (lvl !== 'review') return exercisePool(strings, lvl)
    const weak = positions(strings).filter((p) => st[p.id]?.weak > 0)
    return weak.length ? weak : exercisePool(strings, 'all')
  }

  function save(next) {
    statsRef.current = next
    setStats(next)
    try {
      localStorage.setItem(storeKey, JSON.stringify(next))
    } catch {
      // Progress stays in memory when storage is unavailable.
    }
  }

  function stop() {
    const s = session.current
    session.current = null
    if (s) endSession(s)
    setListening(false)
    setLive(null)
  }

  useEffect(
    () => () => {
      clearTimeout(advance.current)
      const s = session.current
      session.current = null
      if (s) endSession(s)
    },
    [],
  )

  function go(lvl, previousId) {
    clearTimeout(advance.current)
    missedRef.current = false
    doneRef.current = false
    setLesson(null)
    setDone(null)
    setHint(false)
    setTarget(pickNext(poolFor(lvl, statsRef.current), statsRef.current, previousId))
  }

  function chooseLevel(lvl) {
    setLevel(lvl)
    go(lvl)
  }

  function answer(midi, cents = 0) {
    if (doneRef.current) return
    if (midi === target.midi) {
      doneRef.current = true
      const firstTry = !missedRef.current
      if (firstTry) {
        save(record(statsRef.current, target.id, true))
        setScore((s) => ({ right: s.right + 1, total: s.total + 1 }))
      }
      setDone({ firstTry, tip: tuningTip(cents, target.fret) })
      setLesson(null)
      advance.current = setTimeout(() => go(level, target.id), firstTry ? 1600 : 2400)
      return
    }
    if (!missedRef.current) {
      missedRef.current = true
      save(record(statsRef.current, target.id, false))
      setScore((s) => ({ ...s, total: s.total + 1 }))
    }
    setLesson({ ...coach(strings, target, midi, clef), heard: midi })
  }

  useEffect(() => {
    answerRef.current = answer
  })

  async function start() {
    if (session.current) return
    setError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('This browser cannot use the microphone here. Tap the note you played on the fretboard below.')
      setManual(true)
      return
    }
    const s = {}
    session.current = s
    try {
      const ctx = getAudioContext()
      setAudioSession('play-and-record')
      ctx.resume().catch(() => {})
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      })
      if (session.current !== s) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      s.stream = stream
      ctx.resume().catch(() => {})
      s.release = keepAwake()
      s.source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = bass ? 8192 : 4096
      s.source.connect(analyser)
      const buf = new Float32Array(analyser.fftSize)
      const tracker = new NoteTracker(bass ? 4 : 3)
      s.timer = setInterval(() => {
        if (performance.now() < muteUntil.current) return
        analyser.getFloatTimeDomainData(buf)
        const levelNow = rms(buf)
        const freq = levelNow > 0.008 ? detectPitch(buf, ctx.sampleRate, bass ? 36 : 75, bass ? 450 : 1000) : null
        const pitch = freq ? describePitch(freq) : null
        setLive(pitch)
        const note = tracker.push(pitch ? pitch.midi : null, levelNow)
        if (note != null) answerRef.current(note, pitch.cents)
      }, 60)
      setListening(true)
    } catch (err) {
      endSession(s)
      if (session.current === s) session.current = null
      setError(micError(err))
      setManual(true)
    }
  }

  function hear(midi) {
    muteUntil.current = performance.now() + 1400
    setLive(null)
    playTone(freqOf(midi), 1)
  }

  const written = staffSpot(target.midi, clef)
  const showBoard = lesson || hint || manual || done
  const marked = Boolean(lesson || hint || done)

  // Keep the target in view when the neck is wider than the screen.
  useEffect(() => {
    const box = boardRef.current
    if (!box || !marked || box.scrollWidth <= box.clientWidth) return
    const x = leftHanded ? (target.fret ? 100 + (5.5 - target.fret) * 90 : 578) : target.fret ? 100 + (target.fret - 0.5) * 90 : 68
    box.scrollLeft = Math.max(0, x - box.clientWidth / 2)
  }, [marked, target, leftHanded])

  return (
    <article className="stack">
      <p className="eyebrow">Listen and learn</p>
      <h1>Play the note you see</h1>
      <p>
        Turn on the microphone and play the written note. If it is off, the coach shows what you played and how to fix it.
        Sound is analyzed on this device and is never recorded or uploaded.
      </p>
      <div className="choice-row">
        {LEVELS.map((l) => (
          <button
            key={l.id}
            type="button"
            className={level === l.id ? 'chip on' : 'chip'}
            disabled={l.id === 'review' && !reviewPool.length && level !== 'review'}
            onClick={() => chooseLevel(l.id)}
          >
            {l.id === 'review' ? `${l.label} (${reviewPool.length})` : l.label}
          </button>
        ))}
      </div>

      <div className="listen-grid">
      <section className="card">
        <div className="metro-controls">
          <button type="button" className="primary" onClick={listening ? stop : start}>
            {listening ? 'Stop listening' : 'Start listening'}
          </button>
          <button type="button" onClick={() => setManual((m) => !m)}>
            {manual ? 'Hide tap input' : 'Answer by tapping'}
          </button>
        </div>
        {error && <p className="result" role="alert">{error}</p>}
        {listening && (
          <div aria-live="off">
            <p className="hint">Hearing now</p>
            <div className="heard">{live ? fullName(live.midi) : '…'}</div>
            <div className="meter" aria-hidden="true">
              {live && <span style={{ left: `${50 + live.cents}%` }} />}
            </div>
            <p className="hint">
              {live
                ? `${Math.abs(live.cents)} cents ${live.cents === 0 ? 'off, right in tune' : live.cents > 0 ? 'sharp' : 'flat'}`
                : 'Play one string and let it ring.'}
            </p>
          </div>
        )}
        {instrument !== 'acoustic' && (
          <p className="hint">
            {bass ? 'Bass notes are low, so plug into an amp and keep this device near it.' : 'Plug into an amp with a clean sound and keep this device near it.'}
          </p>
        )}
      </section>

      <section className="card quiz">
        <p>First-try score: {score.right} of {score.total}</p>
        <Staff clef={clef} notes={[{ letter: written.letter, octave: written.octave, duration: 'whole' }]} caption="Play this note." compact />
        <div aria-live="polite">
          {done && (
            <p className="result good">
              {done.firstTry ? `Correct! That was ${nameOf(target.midi)}.` : `You got it. That was ${nameOf(target.midi)}.`} {done.tip}
            </p>
          )}
          {hint && !lesson && !done && (
            <p>{nameOf(target.midi)} sits {written.spot}. {placement(target)}</p>
          )}
        </div>
        <div className="metro-controls">
          <button type="button" onClick={() => setHint(true)} disabled={hint || Boolean(lesson)}>Show hint</button>
          <button type="button" onClick={() => hear(target.midi)}>Hear target note</button>
          <button type="button" onClick={() => go(level, target.id)}>Next note</button>
        </div>
      </section>

      </div>

      {lesson && (
        <section className="card coach" aria-live="polite">
          <p className="eyebrow">Coach</p>
          <h2>{lesson.headline}</h2>
          <ul>{lesson.lines.map((line) => <li key={line}>{line}</li>)}</ul>
          <p><strong>Try this:</strong> {lesson.fix}</p>
          <p><strong>On the staff:</strong> {lesson.reading}</p>
          <div className="metro-controls">
            <button type="button" onClick={() => hear(lesson.heard)}>Hear what you played</button>
            <button type="button" onClick={() => hear(target.midi)}>Hear the right note</button>
          </div>
          <p className="hint">Play it again when you are ready. This note will come back more often until you get it on the first try.</p>
        </section>
      )}

      {showBoard && (
        <section className="card">
          <div className="legend">
            {(lesson || hint || done) && <span><i />Target note</span>}
            {lesson?.guess && <span><i className="miss" />Likely spot you played</span>}
            {manual && <span>Tap the note you played.</span>}
          </div>
          <div className="fretboard-scroll" ref={boardRef}>
            <Fretboard
              instrument={instrument}
              leftHanded={leftHanded}
              highlight={lesson || hint || done ? target : null}
              wrong={lesson?.guess}
              onSelect={manual ? (hit) => answer(positions(strings, 5).find((p) => p.id === `${hit.string}-${hit.fret}`).midi) : undefined}
            />
          </div>
        </section>
      )}

      <section className="card">
        <h2>Notes to review</h2>
        {reviewPool.length ? (
          <ul className="finger-list">
            {reviewPool.map((p) => (
              <li key={p.id}>
                {nameOf(p.midi)}: string {p.string}, {p.fret ? `fret ${p.fret}` : 'open'} (missed {stats[p.id].misses}×)
              </li>
            ))}
          </ul>
        ) : (
          <p>Nothing to review yet. Notes you miss show up here.</p>
        )}
        {Object.keys(stats).length > 0 && (
          <div className="metro-controls" style={{ marginTop: '0.8rem' }}>
            <button type="button" onClick={() => { save({}); setScore({ right: 0, total: 0 }); chooseLevel('open') }}>
              Reset progress
            </button>
          </div>
        )}
      </section>
    </article>
  )
}
