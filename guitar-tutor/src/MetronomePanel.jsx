import { useEffect, useRef, useState } from 'react'
import { MetronomeEngine } from './metronome.js'

const SIGNATURES = [
  { id: '2/4', beats: 2 },
  { id: '3/4', beats: 3 },
  { id: '4/4', beats: 4 },
  { id: '6/8', beats: 6 },
]

export default function MetronomePanel({ compact = false, onPlayingChange }) {
  const engineRef = useRef(null)
  const tapsRef = useRef([])
  const [bpm, setBpm] = useState(80)
  const [signature, setSignature] = useState('4/4')
  const [playing, setPlaying] = useState(false)
  const [beat, setBeat] = useState(-1)
  const [volume, setVolume] = useState(0.7)

  const beats = SIGNATURES.find((item) => item.id === signature)?.beats ?? 4

  useEffect(() => {
    const engine = new MetronomeEngine()
    engine.onBeat = (nextBeat) => setBeat(nextBeat)
    engineRef.current = engine
    return () => engine.stop()
  }, [])

  useEffect(() => {
    engineRef.current?.setBpm(bpm)
  }, [bpm])

  useEffect(() => {
    engineRef.current?.setBeatsPerBar(beats)
  }, [beats])

  useEffect(() => {
    engineRef.current?.setVolume(volume)
  }, [volume])

  useEffect(() => {
    onPlayingChange?.(playing)
  }, [playing, onPlayingChange])

  useEffect(() => () => onPlayingChange?.(false), [onPlayingChange])

  async function toggle() {
    const engine = engineRef.current
    if (!engine) return
    if (playing) {
      engine.stop()
      setPlaying(false)
      setBeat(-1)
      return
    }
    engine.setBpm(bpm)
    engine.setBeatsPerBar(beats)
    await engine.start()
    setPlaying(true)
  }

  function tap() {
    const now = performance.now()
    const taps = tapsRef.current.filter((time) => now - time < 2500)
    taps.push(now)
    tapsRef.current = taps
    if (taps.length >= 2) {
      const intervals = []
      for (let i = 1; i < taps.length; i += 1) intervals.push(taps[i] - taps[i - 1])
      const average = intervals.reduce((sum, value) => sum + value, 0) / intervals.length
      setBpm(Math.round(60000 / average))
    }
  }

  return (
    <section className={compact ? 'metro metro-compact' : 'metro'} aria-label="Metronome">
      <div className="metro-head">
        <div>
          <p className="eyebrow">Metronome</p>
          <h2>{bpm} BPM</h2>
        </div>
        <button type="button" className="primary" onClick={toggle}>
          {playing ? 'Stop' : 'Start'}
        </button>
      </div>
      <div className="beat-row" aria-hidden="true">
        {Array.from({ length: beats }, (_, index) => (
          <span key={index} className={beat === index ? 'beat on' : 'beat'} />
        ))}
      </div>
      <label className="slider-label">
        Tempo
        <input
          type="range"
          min="40"
          max="208"
          value={bpm}
          onChange={(event) => setBpm(Number(event.target.value))}
        />
      </label>
      <div className="metro-controls">
        <button type="button" onClick={() => setBpm((value) => Math.max(40, value - 1))}>
          −1
        </button>
        <button type="button" onClick={() => setBpm((value) => Math.min(208, value + 1))}>
          +1
        </button>
        <button type="button" onClick={tap}>
          Tap tempo
        </button>
      </div>
      <div className="sig-row" role="group" aria-label="Time signature">
        {SIGNATURES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={signature === item.id ? 'chip on' : 'chip'}
            onClick={() => setSignature(item.id)}
          >
            {item.id}
          </button>
        ))}
      </div>
      {!compact && (
        <label className="slider-label">
          Click volume
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
          />
        </label>
      )}
      <p className="hint">The first beat of each bar is the higher click. Practice one motion on each click.</p>
    </section>
  )
}
