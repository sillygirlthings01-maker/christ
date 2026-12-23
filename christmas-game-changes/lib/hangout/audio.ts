type Note = [midi: number | null, beats: number]

const n = (name: string): number => {
  const map: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
  const letter = name[0]
  const sharp = name[1] === '#'
  const octave = Number(name.slice(sharp ? 2 : 1))
  return 12 * (octave + 1) + map[letter] + (sharp ? 1 : 0)
}

// Silent Night, 3/4 — slow piano
const SILENT_NIGHT: Note[] = [
  [n('G4'), 1.5], [n('A4'), 0.5], [n('G4'), 1], [n('E4'), 3],
  [n('G4'), 1.5], [n('A4'), 0.5], [n('G4'), 1], [n('E4'), 3],
  [n('D5'), 2], [n('D5'), 1], [n('B4'), 3],
  [n('C5'), 2], [n('C5'), 1], [n('G4'), 3],
  [n('A4'), 2], [n('A4'), 1], [n('C5'), 1.5], [n('B4'), 0.5], [n('A4'), 1],
  [n('G4'), 1.5], [n('A4'), 0.5], [n('G4'), 1], [n('E4'), 3],
  [n('A4'), 2], [n('A4'), 1], [n('C5'), 1.5], [n('B4'), 0.5], [n('A4'), 1],
  [n('G4'), 1.5], [n('A4'), 0.5], [n('G4'), 1], [n('E4'), 3],
  [n('D5'), 2], [n('D5'), 1], [n('F5'), 1.5], [n('D5'), 0.5], [n('B4'), 1],
  [n('C5'), 3], [n('E5'), 3],
  [n('C5'), 1], [n('G4'), 1], [n('E4'), 1], [n('G4'), 1.5], [n('F4'), 0.5], [n('D4'), 1],
  [n('C4'), 6],
]
const SILENT_CHORDS = ['C', 'C', 'C', 'C', 'G', 'G', 'C', 'C', 'F', 'F', 'C', 'C', 'F', 'F', 'C', 'C', 'G', 'G', 'C', 'C', 'C', 'G', 'C', 'C']

// Jingle Bells chorus, 4/4 — warm holiday beat
const JINGLE: Note[] = [
  [n('E5'), 1], [n('E5'), 1], [n('E5'), 2],
  [n('E5'), 1], [n('E5'), 1], [n('E5'), 2],
  [n('E5'), 1], [n('G5'), 1], [n('C5'), 1.5], [n('D5'), 0.5],
  [n('E5'), 4],
  [n('F5'), 1], [n('F5'), 1], [n('F5'), 1.5], [n('F5'), 0.5],
  [n('F5'), 1], [n('E5'), 1], [n('E5'), 1], [n('E5'), 0.5], [n('E5'), 0.5],
  [n('E5'), 1], [n('D5'), 1], [n('D5'), 1], [n('E5'), 1],
  [n('D5'), 2], [n('G5'), 2],
  [n('E5'), 1], [n('E5'), 1], [n('E5'), 2],
  [n('E5'), 1], [n('E5'), 1], [n('E5'), 2],
  [n('E5'), 1], [n('G5'), 1], [n('C5'), 1.5], [n('D5'), 0.5],
  [n('E5'), 4],
  [n('F5'), 1], [n('F5'), 1], [n('F5'), 1.5], [n('F5'), 0.5],
  [n('F5'), 1], [n('E5'), 1], [n('E5'), 1], [n('E5'), 0.5], [n('E5'), 0.5],
  [n('G5'), 1], [n('G5'), 1], [n('F5'), 1], [n('D5'), 1],
  [n('C5'), 4],
]
const JINGLE_CHORDS = ['C', 'C', 'C', 'C', 'F', 'C', 'D', 'G', 'C', 'C', 'C', 'C', 'F', 'C', 'G', 'C']

const CHORD_TONES: Record<string, number[]> = {
  C: [n('C3'), n('E3'), n('G3')],
  F: [n('F2'), n('A2'), n('C3')],
  G: [n('G2'), n('B2'), n('D3')],
  D: [n('D3'), n('F#3'), n('A3')],
}

const freq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12)

type Song = { notes: Note[]; chords: string[]; bpm: number; beatsPerBar: number; party: boolean }

const SONGS: Record<'cozy' | 'party', Song> = {
  cozy: { notes: SILENT_NIGHT, chords: SILENT_CHORDS, bpm: 62, beatsPerBar: 3, party: false },
  party: { notes: JINGLE, chords: JINGLE_CHORDS, bpm: 118, beatsPerBar: 4, party: true },
}

export type SfxName = 'step' | 'chime' | 'whisk' | 'ding' | 'giggle' | 'pop'

class HolidayAudio {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private musicBus: GainNode | null = null
  private sfxBus: GainNode | null = null
  private reverb: ConvolverNode | null = null
  private timer: ReturnType<typeof setInterval> | null = null
  private songKey: 'cozy' | 'party' = 'cozy'
  private nextTime = 0
  private noteIndex = 0
  private beatCursor = 0
  private nextBeatTime = 0
  private beatIndex = 0
  musicOn = false
  sfxOn = true

  private ensure() {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const ctx = new Ctor()
      this.ctx = ctx
      this.master = ctx.createGain()
      this.master.gain.value = 0.9
      this.master.connect(ctx.destination)
      this.reverb = ctx.createConvolver()
      this.reverb.buffer = this.makeImpulse(2.4)
      const wet = ctx.createGain()
      wet.gain.value = 0.35
      this.reverb.connect(wet).connect(this.master)
      this.musicBus = ctx.createGain()
      this.musicBus.gain.value = 0.32
      this.musicBus.connect(this.master)
      this.musicBus.connect(this.reverb)
      this.sfxBus = ctx.createGain()
      this.sfxBus.gain.value = 0.5
      this.sfxBus.connect(this.master)
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
    return this.ctx
  }

  private makeImpulse(seconds: number) {
    const ctx = this.ctx!
    const len = Math.floor(ctx.sampleRate * seconds)
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const data = buf.getChannelData(c)
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
    }
    return buf
  }

  private noiseBuffer(seconds: number) {
    const ctx = this.ctx!
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    return buf
  }

  private piano(midi: number, time: number, duration: number, velocity: number, dest: AudioNode) {
    const ctx = this.ctx!
    const f = freq(midi)
    const gain = ctx.createGain()
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(Math.min(4200, f * 6), time)
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, f * 1.5), time + duration)
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(velocity, time + 0.012)
    gain.gain.exponentialRampToValueAtTime(velocity * 0.35, time + 0.35)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.6)
    filter.connect(gain).connect(dest)
    const partials: [OscillatorType, number, number][] = [
      ['triangle', 1, 1],
      ['sine', 2, 0.35],
      ['sine', 3, 0.12],
    ]
    for (const [type, mult, amp] of partials) {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = type
      osc.frequency.value = f * mult
      g.gain.value = amp
      osc.connect(g).connect(filter)
      osc.start(time)
      osc.stop(time + duration + 0.7)
    }
  }

  private kick(time: number) {
    const ctx = this.ctx!
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.frequency.setValueAtTime(140, time)
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.18)
    g.gain.setValueAtTime(0.55, time)
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.25)
    osc.connect(g).connect(this.musicBus!)
    osc.start(time)
    osc.stop(time + 0.3)
  }

  private shaker(time: number, amp: number) {
    const ctx = this.ctx!
    const src = ctx.createBufferSource()
    src.buffer = this.noiseBuffer(0.08)
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 6500
    const g = ctx.createGain()
    g.gain.setValueAtTime(amp, time)
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.06)
    src.connect(hp).connect(g).connect(this.musicBus!)
    src.start(time)
  }

  private bell(time: number, f: number, amp: number, decay: number, dest: AudioNode) {
    const ctx = this.ctx!
    for (const [mult, a] of [[1, 1], [2.76, 0.3], [5.4, 0.1]] as const) {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = f * mult
      g.gain.setValueAtTime(0.0001, time)
      g.gain.exponentialRampToValueAtTime(amp * a, time + 0.005)
      g.gain.exponentialRampToValueAtTime(0.0001, time + decay)
      osc.connect(g).connect(dest)
      osc.start(time)
      osc.stop(time + decay + 0.05)
    }
  }

  private schedule = () => {
    const ctx = this.ctx
    if (!ctx || !this.musicOn) return
    const song = SONGS[this.songKey]
    const beat = 60 / song.bpm
    const horizon = ctx.currentTime + 0.4

    while (this.nextTime < horizon) {
      const [midi, beats] = song.notes[this.noteIndex]
      if (midi !== null) {
        this.piano(midi, this.nextTime, beats * beat * 0.95, song.party ? 0.22 : 0.26, this.musicBus!)
      }
      this.nextTime += beats * beat
      this.noteIndex = (this.noteIndex + 1) % song.notes.length
      if (this.noteIndex === 0) this.nextTime += beat * (song.party ? 0 : 1)
    }

    while (this.nextBeatTime < horizon) {
      const bar = Math.floor(this.beatIndex / song.beatsPerBar) % song.chords.length
      const beatInBar = this.beatIndex % song.beatsPerBar
      const tones = CHORD_TONES[song.chords[bar]]
      const t = this.nextBeatTime
      if (song.party) {
        if (beatInBar % 2 === 0) this.kick(t)
        this.shaker(t + beat / 2, 0.12)
        this.shaker(t, 0.06)
        this.piano(beatInBar % 2 === 0 ? tones[0] - 12 : tones[0], t, beat * 0.8, 0.16, this.musicBus!)
        if (beatInBar % 2 === 1) for (const tone of tones) this.piano(tone + 12, t, beat * 0.5, 0.05, this.musicBus!)
        if (beatInBar === 3) this.bell(t + beat / 2, freq(n('G6')), 0.04, 0.4, this.musicBus!)
      } else {
        if (beatInBar === 0) this.piano(tones[0] - 12, t, beat * 2.8, 0.14, this.musicBus!)
        this.piano(tones[(beatInBar + 1) % 3], t, beat * 1.6, 0.07, this.musicBus!)
      }
      this.nextBeatTime += beat
      this.beatIndex++
    }
  }

  private resetCursor(delay = 0.15) {
    const now = this.ctx!.currentTime + delay
    this.nextTime = now
    this.nextBeatTime = now
    this.noteIndex = 0
    this.beatIndex = 0
    this.beatCursor = 0
  }

  setMusic(on: boolean) {
    this.musicOn = on
    if (!on) {
      if (this.timer) clearInterval(this.timer)
      this.timer = null
      if (this.musicBus && this.ctx) {
        this.musicBus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2)
      }
      return
    }
    const ctx = this.ensure()
    if (!ctx) return
    this.musicBus!.gain.cancelScheduledValues(ctx.currentTime)
    this.musicBus!.gain.setTargetAtTime(0.32, ctx.currentTime, 0.3)
    this.resetCursor()
    if (this.timer) clearInterval(this.timer)
    this.timer = setInterval(this.schedule, 100)
    this.schedule()
  }

  setSong(key: 'cozy' | 'party') {
    if (this.songKey === key) return
    this.songKey = key
    if (this.musicOn && this.ctx) {
      const ctx = this.ctx
      this.musicBus!.gain.setTargetAtTime(0, ctx.currentTime, 0.15)
      setTimeout(() => {
        if (!this.musicOn || !this.ctx) return
        this.musicBus!.gain.setTargetAtTime(0.32, this.ctx.currentTime, 0.3)
        this.resetCursor(0.05)
      }, 500)
    }
  }

  unlock() {
    this.ensure()
  }

  play(name: SfxName) {
    if (!this.sfxOn) return
    const ctx = this.ensure()
    if (!ctx) return
    const t = ctx.currentTime + 0.01
    const bus = this.sfxBus!
    switch (name) {
      case 'step': {
        const src = ctx.createBufferSource()
        src.buffer = this.noiseBuffer(0.06)
        const lp = ctx.createBiquadFilter()
        lp.type = 'lowpass'
        lp.frequency.value = 700 + Math.random() * 200
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.25, t)
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06)
        src.connect(lp).connect(g).connect(bus)
        src.start(t)
        break
      }
      case 'chime': {
        this.bell(t, freq(n('E6')), 0.18, 1.2, bus)
        this.bell(t + 0.09, freq(n('B6')), 0.12, 1.2, bus)
        break
      }
      case 'ding': {
        this.bell(t, freq(n('G6')), 0.35, 2.4, bus)
        this.bell(t + 0.28, freq(n('G6')), 0.25, 2.4, bus)
        break
      }
      case 'whisk': {
        const src = ctx.createBufferSource()
        src.buffer = this.noiseBuffer(0.25)
        const bp = ctx.createBiquadFilter()
        bp.type = 'bandpass'
        bp.Q.value = 2
        bp.frequency.setValueAtTime(900, t)
        bp.frequency.exponentialRampToValueAtTime(2600, t + 0.2)
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(0.25, t + 0.05)
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24)
        src.connect(bp).connect(g).connect(bus)
        src.start(t)
        break
      }
      case 'giggle': {
        const pitches = [880, 990, 920, 1040, 960, 1100]
        pitches.forEach((p, i) => {
          const time = t + i * 0.09
          const osc = ctx.createOscillator()
          const lfo = ctx.createOscillator()
          const lfoGain = ctx.createGain()
          const g = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(p, time)
          osc.frequency.exponentialRampToValueAtTime(p * 0.82, time + 0.08)
          lfo.frequency.value = 28
          lfoGain.gain.value = 30
          lfo.connect(lfoGain).connect(osc.frequency)
          g.gain.setValueAtTime(0.0001, time)
          g.gain.exponentialRampToValueAtTime(0.14, time + 0.015)
          g.gain.exponentialRampToValueAtTime(0.0001, time + 0.085)
          osc.connect(g).connect(bus)
          osc.start(time)
          lfo.start(time)
          osc.stop(time + 0.1)
          lfo.stop(time + 0.1)
        })
        break
      }
      case 'pop': {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.frequency.setValueAtTime(720, t)
        osc.frequency.exponentialRampToValueAtTime(320, t + 0.09)
        g.gain.setValueAtTime(0.25, t)
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12)
        osc.connect(g).connect(bus)
        osc.start(t)
        osc.stop(t + 0.15)
        break
      }
    }
  }
}

export const holidayAudio = new HolidayAudio()
