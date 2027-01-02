import { useEffect, useState } from 'react'
import ListenLesson from './ListenLesson.jsx'
import ChordDiagram from './ChordDiagram.jsx'
import Fretboard from './Fretboard.jsx'
import MetronomePanel from './MetronomePanel.jsx'
import Staff from './Staff.jsx'
import { GUITAR_CHORDS, INSTRUMENTS, READING_NOTES, RHYTHMS } from './data.js'
import {
  fingerForFret,
  frequencyFor,
  noteAtFret,
  openStrings,
  playTone,
  writtenPitch,
} from './music.js'

const NAV = [
  { id: 'start', label: 'Start' },
  { id: 'hold', label: 'Hold' },
  { id: 'read', label: 'Read music' },
  { id: 'fingers', label: 'Fingers' },
  { id: 'chords', label: 'Chords' },
  { id: 'listen', label: 'Listen' },
  { id: 'practice', label: 'Practice' },
  { id: 'metro', label: 'Metronome' },
]

const STORE_KEY = 'fret-lesson-settings'

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || '{}')
  } catch {
    return {}
  }
}

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function readingPool(instrument) {
  return instrument === 'bass' ? READING_NOTES.bass : READING_NOTES.guitar
}

function clefFor(instrument) {
  return instrument === 'bass' ? 'bass' : 'treble'
}

export default function App() {
  const saved = loadSettings()
  const [instrument, setInstrument] = useState(saved.instrument || '')
  const [leftHanded, setLeftHanded] = useState(Boolean(saved.leftHanded))
  const [view, setView] = useState(saved.instrument ? 'start' : 'welcome')
  const [metroOpen, setMetroOpen] = useState(false)
  const [metroPlaying, setMetroPlaying] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORE_KEY, JSON.stringify({ instrument, leftHanded }))
  }, [instrument, leftHanded])

  const current = INSTRUMENTS.find((item) => item.id === instrument)
  const nav = NAV.filter((item) => !(instrument === 'bass' && item.id === 'chords'))

  function choose(id) {
    setInstrument(id)
    setView('start')
  }

  if (!instrument || view === 'welcome') {
    return (
      <main className="welcome">
        <p className="eyebrow">Fret Lesson</p>
        <h1>Learn to play guitar, one clear step at a time.</h1>
        <p className="lede">
          Choose acoustic, electric, or bass. Then work through sheet music, finger placement, and a metronome you can practice with.
        </p>
        <div className="choice-grid">
          {INSTRUMENTS.map((item) => (
            <button key={item.id} type="button" className="choice" onClick={() => choose(item.id)}>
              <strong>{item.name}</strong>
              <span>{item.blurb}</span>
            </button>
          ))}
        </div>
        <label className="hand-toggle">
          <input
            type="checkbox"
            checked={leftHanded}
            onChange={(event) => setLeftHanded(event.target.checked)}
          />
          I play left-handed. Mirror the diagrams.
        </label>
      </main>
    )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Fret Lesson</p>
          <strong>{current.name}</strong>
        </div>
        <div className="top-actions">
          <button type="button" onClick={() => setView('welcome')}>
            Change instrument
          </button>
          <button type="button" className="primary" onClick={() => setMetroOpen((open) => !open)}>
            {metroOpen ? 'Hide metronome' : metroPlaying ? 'Click playing' : 'Metronome'}
          </button>
        </div>
      </header>

      <nav className="nav" aria-label="Lessons">
        {nav.map((item) => (
          <button
            key={item.id}
            type="button"
            className={view === item.id ? 'nav-btn on' : 'nav-btn'}
            onClick={() => setView(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className={metroOpen && view !== 'metro' ? 'workspace with-metro' : 'workspace'}>
        {view !== 'metro' && (
          <main className="lesson">
            {view === 'start' && <StartLesson instrument={instrument} onGo={setView} />}
            {view === 'hold' && <HoldLesson instrument={instrument} leftHanded={leftHanded} />}
            {view === 'read' && <ReadLesson instrument={instrument} />}
            {view === 'fingers' && <FingerLesson instrument={instrument} leftHanded={leftHanded} />}
            {view === 'chords' && instrument !== 'bass' && <ChordLesson leftHanded={leftHanded} />}
            {view === 'listen' && <ListenLesson key={instrument} instrument={instrument} leftHanded={leftHanded} />}
            {view === 'practice' && <PracticeLesson instrument={instrument} leftHanded={leftHanded} />}
          </main>
        )}
        <div
          className={view === 'metro' ? 'lesson metro-page' : 'metro-dock'}
          hidden={view !== 'metro' && !metroOpen}
        >
          <MetronomePanel compact={view !== 'metro'} onPlayingChange={setMetroPlaying} />
        </div>
      </div>
    </div>
  )
}

function StartLesson({ instrument, onGo }) {
  const bass = instrument === 'bass'
  const electric = instrument === 'electric'
  return (
    <article className="stack">
      <p className="eyebrow">Lesson 1</p>
      <h1>{bass ? 'Meet the bass' : electric ? 'Meet the electric guitar' : 'Meet the acoustic guitar'}</h1>
      <p>
        {bass
          ? 'A bass has four strings. From thickest to thinnest they are E, A, D, and G. The thick E string is the lowest note.'
          : 'A guitar has six strings. From thickest to thinnest they are E, A, D, G, B, and E. The thick E is the lowest note, and the thin E is the highest.'}
      </p>
      <ol className="steps">
        <li>Tune before you practice. Open strings should match the names above.</li>
        <li>Sit tall, with the instrument resting against your body so both hands stay relaxed.</li>
        <li>Use the metronome at 60 BPM for every new exercise until the motion feels even.</li>
      </ol>
      {electric && (
        <p>
          Start with the volume low and a clean sound. Plug in only after the cable is seated, and turn the amp down before you switch it on.
        </p>
      )}
      {instrument === 'acoustic' && (
        <p>Press firmly enough that each note rings, then ease off. Extra force makes your hand tired and can pull notes sharp.</p>
      )}
      <div className="string-row">
        {openStrings(instrument).map((string) => (
          <button
            key={string.string}
            type="button"
            className="string-pill"
            onClick={() => playTone(frequencyFor(string, 0))}
          >
            {string.string}. {string.label}
          </button>
        ))}
      </div>
      <p className="hint">Tap a string name to hear a reference pitch for that open string.</p>
      <div className="metro-controls">
        <button type="button" className="primary" onClick={() => onGo('hold')}>
          Next: how to hold it
        </button>
        <button type="button" onClick={() => onGo('read')}>
          Jump to sheet music
        </button>
        <button type="button" onClick={() => onGo('listen')}>
          Practice with the microphone
        </button>
      </div>
    </article>
  )
}

function HoldLesson({ instrument, leftHanded }) {
  const fretting = leftHanded ? 'right' : 'left'
  const picking = leftHanded ? 'left' : 'right'
  const bass = instrument === 'bass'
  return (
    <article className="stack">
      <p className="eyebrow">Lesson 2</p>
      <h1>How to hold the {bass ? 'bass' : 'guitar'}</h1>
      <div className="card-grid">
        <section className="card">
          <h2>Body and neck</h2>
          <p>
            Rest the waist of the instrument on your {leftHanded ? 'right' : 'left'} leg, or use a strap if you stand.
            The neck should angle slightly upward so the fretting hand does not have to reach down.
          </p>
        </section>
        <section className="card">
          <h2>{fretting === 'left' ? 'Left' : 'Right'} hand frets</h2>
          <p>
            The {fretting} thumb stays behind the neck, roughly opposite the middle finger. Press with the fingertips, close behind the fret wire, not on top of it.
          </p>
        </section>
        <section className="card">
          <h2>{picking === 'right' ? 'Right' : 'Left'} hand plays</h2>
          <p>
            {bass
              ? `Anchor the ${picking} thumb on a pickup or the lowest string you are not using. Pluck with the index and middle fingers, alternating i-m-i-m.`
              : `Hold a pick between the ${picking} thumb and index finger, with just the tip showing. Rest the forearm on the body so the hand can swing from the wrist.`}
          </p>
        </section>
        <section className="card">
          <h2>Finger numbers</h2>
          <p>1 is the index finger, 2 the middle, 3 the ring, and 4 the pinky. Charts and this app use those numbers on every diagram.</p>
        </section>
      </div>
      {instrument === 'electric' && (
        <p>Electric strings are lighter, so a clean note needs less pressure than on an acoustic. If the note buzzes, move the fingertip closer to the fret and press a little more.</p>
      )}
    </article>
  )
}

function ReadLesson({ instrument }) {
  const clef = clefFor(instrument)
  const pool = readingPool(instrument)
  const openNotes = openStrings(instrument).map((string) => {
    const written = writtenPitch(instrument, { letter: string.name, octave: string.octave, name: string.name })
    return {
      letter: written.letter || written.name,
      octave: written.octave,
      duration: 'quarter',
      showName: true,
      label: string.name,
    }
  })
  const [quizNote, setQuizNote] = useState(() => pool[Math.floor(Math.random() * pool.length)])
  const [guess, setGuess] = useState('')
  const [result, setResult] = useState('')

  function nextQuiz() {
    const next = pool[Math.floor(Math.random() * pool.length)]
    setQuizNote(next)
    setGuess('')
    setResult('')
  }

  function check() {
    if (!guess) return
    setResult(guess === quizNote.letter ? 'Correct. That note is ' + quizNote.letter + '.' : 'Not yet. This note is ' + quizNote.letter + '.')
  }

  return (
    <article className="stack">
      <p className="eyebrow">Lesson 3</p>
      <h1>How to read sheet music</h1>
      <p>
        Music is written on a staff of five lines and four spaces. Notes higher on the staff are higher in pitch.
        {instrument === 'bass'
          ? ' Bass uses the bass clef. The two dots of the clef sit around the F line. Bass music is written one octave higher than it sounds, so the open E string is written on the first ledger line below the staff.'
          : ' Guitar uses the treble clef. Guitar music is written one octave higher than it sounds, so the notes sit in a readable range.'}
      </p>
      <Staff
        clef={clef}
        notes={openNotes}
        caption={
          instrument === 'bass'
            ? 'Open bass strings in bass clef, low E to G.'
            : 'Open guitar strings as written in treble clef, low E to high E.'
        }
      />
      <section className="card">
        <h2>Remember the lines and spaces</h2>
        {clef === 'treble' ? (
          <p>Treble lines, bottom to top: E G B D F. Spaces: F A C E. A quick check for the spaces is the word FACE.</p>
        ) : (
          <p>Bass lines, bottom to top: G B D F A. Spaces: A C E G. Written open strings are E on the first ledger line below the staff, A in the bottom space, D on the middle line, and G in the top space.</p>
        )}
      </section>
      <h2>Rhythm and the metronome</h2>
      <p>The note shape tells you how long to hold the sound. Set the metronome to a slow tempo and count out loud with the click.</p>
      <div className="rhythm-grid">
        {RHYTHMS.map((rhythm) => (
          <section key={rhythm.id} className="card">
            <Staff clef={clef} notes={[{ letter: clef === 'bass' ? 'D' : 'B', octave: clef === 'bass' ? 3 : 4, duration: rhythm.id }]} />
            <h3>{rhythm.name}</h3>
            <p>{rhythm.hint}</p>
            <p className="hint">{rhythm.beats} {rhythm.beats === 1 ? 'beat' : 'beats'} in 4/4.</p>
          </section>
        ))}
      </div>
      <section className="card">
        <h2>Time signatures</h2>
        <p>
          4/4 means four quarter-note beats in each bar. 3/4 means three. The top number is how many beats you count. The bottom number tells you which note gets one beat. Start every reading exercise in 4/4 at 60 BPM.
        </p>
      </section>
      <section className="card quiz">
        <h2>Name the note</h2>
        <Staff
          clef={clef}
          notes={[{ letter: quizNote.letter, octave: quizNote.octave, duration: 'quarter' }]}
          caption="Which letter is this note?"
          compact
        />
        <div className="choice-row">
          {['C', 'D', 'E', 'F', 'G', 'A', 'B'].map((letter) => (
            <button
              key={letter}
              type="button"
              className={guess === letter ? 'chip on' : 'chip'}
              onClick={() => setGuess(letter)}
            >
              {letter}
            </button>
          ))}
        </div>
        <div className="metro-controls">
          <button type="button" className="primary" onClick={check}>
            Check
          </button>
          <button type="button" onClick={nextQuiz}>
            Next note
          </button>
        </div>
        {result && <p className={result.startsWith('Correct') ? 'result good' : 'result'}>{result}</p>}
      </section>
    </article>
  )
}

function FingerLesson({ instrument, leftHanded }) {
  const [selected, setSelected] = useState(null)
  const strings = openStrings(instrument)

  async function choose(hit) {
    setSelected(hit)
    await playTone(frequencyFor(hit.open, hit.fret))
  }

  const finger = selected ? fingerForFret(selected.fret) : null

  return (
    <article className="stack">
      <p className="eyebrow">Lesson 4</p>
      <h1>Finger placement</h1>
      <p>
        In first position, each finger owns one fret: index on fret 1, middle on fret 2, ring on fret 3, and pinky on fret 4.
        To reach fret 5, shift the hand up one fret so the pinky lands there. Tap any note on the neck to hear it and see the finger.
      </p>
      <div className="fretboard-scroll">
        <Fretboard instrument={instrument} leftHanded={leftHanded} selected={selected} onSelect={choose} />
      </div>
      <div className="card-grid">
        <section className="card">
          <h2>Where to press</h2>
          <p>Place the fingertip just behind the fret, on the side toward the tuning pegs. Keep unused fingers close to the strings so the next note is ready.</p>
        </section>
        <section className="card">
          <h2>{selected ? `${selected.note.name} on string ${selected.string}` : 'Pick a note'}</h2>
          {selected ? (
            <p>
              {selected.fret === 0
                ? `Leave string ${selected.string} open. Do not press a finger on it.`
                : finger
                ? `Press fret ${selected.fret} with finger ${finger}. That finger is the ${['', 'index', 'middle', 'ring', 'pinky'][finger]}.`
                : `Fret ${selected.fret} is just past first position. Shift the whole hand up one fret so the pinky can press it, or stretch the pinky from fret 4 if that reach is comfortable.`}
            </p>
          ) : (
            <p>Choose a string and fret on the diagram.</p>
          )}
        </section>
      </div>
      <section className="card">
        <h2>First-position map</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>String</th>
                {[0, 1, 2, 3, 4].map((fret) => (
                  <th key={fret}>{fret === 0 ? 'Open' : `Fret ${fret}`}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {strings.map((string) => (
                <tr key={string.string}>
                  <th>
                    {string.string}. {string.label}
                  </th>
                  {[0, 1, 2, 3, 4].map((fret) => (
                    <td key={fret}>{noteAtFret(string, fret).name}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {instrument === 'bass' && (
        <p>On bass, keep one finger per fret and pluck with alternating index and middle fingers. Let the fretting finger release as soon as the next note starts, so the line stays clean.</p>
      )}
    </article>
  )
}

function ChordLesson({ leftHanded }) {
  const [chordId, setChordId] = useState('em')
  const chord = GUITAR_CHORDS.find((item) => item.id === chordId)

  return (
    <article className="stack">
      <p className="eyebrow">Lesson 5</p>
      <h1>Open chords and finger placement</h1>
      <p>
        A chord chart is the neck turned upright. The thick nut is at the top. For a right-handed player, the low E string is on the left.
        Numbers on the dots are fingers, not frets. An open circle means play the string open. An × means do not play that string.
      </p>
      <div className="choice-row">
        {GUITAR_CHORDS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={chordId === item.id ? 'chip on' : 'chip'}
            onClick={() => setChordId(item.id)}
          >
            {item.short}
          </button>
        ))}
      </div>
      <div className="chord-layout">
        <ChordDiagram chord={chord} leftHanded={leftHanded} />
        <section className="card">
          <h2>{chord.name}</h2>
          <p>{chord.tip}</p>
          <ul className="finger-list">
            {chord.frets.map((fret, index) => {
              const stringNumber = 6 - index
              if (fret < 0) return <li key={stringNumber}>String {stringNumber}: do not play</li>
              if (fret === 0) return <li key={stringNumber}>String {stringNumber}: open</li>
              return (
                <li key={stringNumber}>
                  String {stringNumber}: fret {fret}, finger {chord.fingers[index]}
                </li>
              )
            })}
          </ul>
        </section>
      </div>
      <p className="hint">Form the chord, pick each string slowly, and fix any string that buzzes or stays silent before you strum.</p>
    </article>
  )
}

function makeFingerQuestion(instrument) {
  const strings = openStrings(instrument)
  const open = strings[Math.floor(Math.random() * strings.length)]
  const fret = 1 + Math.floor(Math.random() * 4)
  return { open, fret, note: noteAtFret(open, fret), finger: fingerForFret(fret) }
}

function makeChordChoices(answerChord) {
  const others = shuffle(GUITAR_CHORDS.filter((chord) => chord.id !== answerChord.id)).slice(0, 3)
  return shuffle([answerChord, ...others])
}

function PracticeLesson({ instrument, leftHanded }) {
  const bass = instrument === 'bass'
  const pool = readingPool(instrument)
  const [mode, setMode] = useState('notes')
  const [score, setScore] = useState({ right: 0, total: 0 })
  const [noteQuestion, setNoteQuestion] = useState(() => pool[Math.floor(Math.random() * pool.length)])
  const [chordQuestion, setChordQuestion] = useState(() => GUITAR_CHORDS[0])
  const [chordChoices, setChordChoices] = useState(() => makeChordChoices(GUITAR_CHORDS[0]))
  const [fingerQuestion, setFingerQuestion] = useState(() => makeFingerQuestion(instrument))
  const [feedback, setFeedback] = useState('')
  const [locked, setLocked] = useState(false)

  function nextQuestion() {
    setFeedback('')
    setLocked(false)
    setNoteQuestion(pool[Math.floor(Math.random() * pool.length)])
    const nextChord = GUITAR_CHORDS[Math.floor(Math.random() * GUITAR_CHORDS.length)]
    setChordQuestion(nextChord)
    setChordChoices(makeChordChoices(nextChord))
    setFingerQuestion(makeFingerQuestion(instrument))
  }

  function answer(correct, message) {
    if (locked) return
    setLocked(true)
    setScore((prev) => ({ right: prev.right + (correct ? 1 : 0), total: prev.total + 1 }))
    setFeedback(message)
  }

  return (
    <article className="stack">
      <p className="eyebrow">Practice</p>
      <h1>Check what you can do</h1>
      <p>
        Score: {score.right} of {score.total}
      </p>
      <div className="choice-row">
        <button type="button" className={mode === 'notes' ? 'chip on' : 'chip'} onClick={() => { setMode('notes'); nextQuestion() }}>
          Read notes
        </button>
        <button type="button" className={mode === 'fingers' ? 'chip on' : 'chip'} onClick={() => { setMode('fingers'); nextQuestion() }}>
          Name the finger
        </button>
        {!bass && (
          <button type="button" className={mode === 'chords' ? 'chip on' : 'chip'} onClick={() => { setMode('chords'); nextQuestion() }}>
            Name the chord
          </button>
        )}
      </div>

      {mode === 'notes' && (
        <section className="card quiz">
          <Staff
            clef={clefFor(instrument)}
            notes={[{ letter: noteQuestion.letter, octave: noteQuestion.octave, duration: 'quarter' }]}
            caption="Name this note."
            compact
          />
          <div className="choice-row">
            {['C', 'D', 'E', 'F', 'G', 'A', 'B'].map((letter) => (
              <button
                key={letter}
                type="button"
                className="chip"
                onClick={() =>
                  answer(
                    letter === noteQuestion.letter,
                    letter === noteQuestion.letter ? 'Correct.' : `That note is ${noteQuestion.letter}.`,
                  )
                }
              >
                {letter}
              </button>
            ))}
          </div>
        </section>
      )}

      {mode === 'fingers' && (
        <section className="card quiz">
          <h2>
            String {fingerQuestion.open.string}, fret {fingerQuestion.fret}
          </h2>
          <p>Which finger frets this note in first position?</p>
          <div className="fretboard-scroll">
            <Fretboard
              instrument={instrument}
              leftHanded={leftHanded}
              highlight={{ string: fingerQuestion.open.string, fret: fingerQuestion.fret }}
            />
          </div>
          <div className="choice-row">
            {[1, 2, 3, 4].map((finger) => (
              <button
                key={finger}
                type="button"
                className="chip"
                onClick={() =>
                  answer(
                    finger === fingerQuestion.finger,
                    finger === fingerQuestion.finger
                      ? `Correct. Finger ${finger} plays fret ${fingerQuestion.fret}.`
                      : `Use finger ${fingerQuestion.finger} for fret ${fingerQuestion.fret}.`,
                  )
                }
              >
                Finger {finger}
              </button>
            ))}
          </div>
        </section>
      )}

      {mode === 'chords' && !bass && (
        <section className="card quiz">
          <ChordDiagram chord={chordQuestion} leftHanded={leftHanded} title="?" />
          <div className="choice-row">
            {chordChoices.map((chord) => (
              <button
                key={chord.id}
                type="button"
                className="chip"
                onClick={() =>
                  answer(
                    chord.id === chordQuestion.id,
                    chord.id === chordQuestion.id ? 'Correct.' : `This shape is ${chordQuestion.short}.`,
                  )
                }
              >
                {chord.short}
              </button>
            ))}
          </div>
          <p className="hint">Look at the finger numbers and which strings are muted.</p>
        </section>
      )}

      {feedback && <p className={feedback.startsWith('Correct') ? 'result good' : 'result'}>{feedback}</p>}
      {locked && (
        <button type="button" className="primary" onClick={nextQuestion}>
          Next question
        </button>
      )}
    </article>
  )
}
