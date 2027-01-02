import { getAudioContext, keepAwake, resumeAudio } from './music.js'

export class MetronomeEngine {
  constructor() {
    this.bpm = 80
    this.beatsPerBar = 4
    this.volume = 0.7
    this.playing = false
    this.beat = 0
    this.nextNoteTime = 0
    this.timer = null
    this.onBeat = null
  }

  setBpm(bpm) {
    this.bpm = Math.min(208, Math.max(40, Math.round(bpm)))
  }

  setBeatsPerBar(beats) {
    this.beatsPerBar = beats
  }

  setVolume(volume) {
    this.volume = volume
  }

  click(time, accent) {
    const ctx = getAudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = accent ? 1280 : 860
    if (this.volume < 0.002) return
    gain.gain.setValueAtTime(this.volume, time)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(time)
    osc.stop(time + 0.05)
  }

  scheduler = () => {
    const ctx = getAudioContext()
    while (this.nextNoteTime < ctx.currentTime + 0.12) {
      const beatInBar = this.beat % this.beatsPerBar
      this.click(this.nextNoteTime, beatInBar === 0)
      const scheduledBeat = beatInBar
      const delay = Math.max(0, (this.nextNoteTime - ctx.currentTime) * 1000)
      window.setTimeout(() => {
        if (this.playing && this.onBeat) this.onBeat(scheduledBeat)
      }, delay)
      this.nextNoteTime += 60 / this.bpm
      this.beat += 1
    }
  }

  async start() {
    const ctx = await resumeAudio()
    this.stop()
    this.release = keepAwake()
    this.playing = true
    this.beat = 0
    this.nextNoteTime = ctx.currentTime + 0.06
    this.scheduler()
    this.timer = window.setInterval(this.scheduler, 25)
  }

  stop() {
    this.release?.()
    this.playing = false
    if (this.timer) {
      window.clearInterval(this.timer)
      this.timer = null
    }
  }
}
