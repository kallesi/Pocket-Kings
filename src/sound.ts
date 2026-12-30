// Download before the first gesture. iOS permits playback after a user action.
let ctx: AudioContext,
  master: GainNode,
  enabled = localStorage.mute !== 'yes'
let theme = '',
  loading = '',
  track: AudioBufferSourceNode,
  level: GainNode

function mix() {
  if (!level) return
  const audible = theme && !document.hidden
  level.gain.setTargetAtTime(audible && !reading ? 0.32 : 0, ctx.currentTime, 0.09)
}

async function startMusic() {
  if (!ctx || !theme || loading === theme) return
  const name = (loading = theme)
  try {
    const response = await fetch('./music-' + name + '.mp3')
    if (!response.ok) throw new Error('Missing soundtrack')
    const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
    if (name !== theme || track) return
    track = ctx.createBufferSource()
    track.buffer = buffer
    track.loop = true
    level = ctx.createGain()
    level.gain.value = 0
    track.connect(level).connect(ctx.destination)
    track.start()
    mix()
  } catch {
    // Don't block play on a failed download. Retry on the next gesture.
    if (loading === name) loading = ''
  }
}
// iOS treats Web Audio as ambient unless a media session is requested.
// Release exclusive playback on mute/background so other apps can resume.
function audioSession(active: boolean) {
  try {
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
    const type = active ? 'playback' : 'auto'
    if (session && session.type !== type) session.type = type
  } catch {
    /* Older WebKit or a read-only session. */
  }
}
function sleepAudio() {
  if (!ctx) return
  void ctx.suspend().catch(() => {})
  audioSession(false)
}
function restoreAudio() {
  if (ctx && !document.hidden) unlock()
}
document.addEventListener('visibilitychange', () => (document.hidden ? sleepAudio() : restoreAudio()))
window.addEventListener('pagehide', sleepAudio)
window.addEventListener('pageshow', restoreAudio)
window.addEventListener('focus', restoreAudio)
const clips = new Map(),
  voices = new Set<AudioScheduledSourceNode>()
const files = ['chips', 'laser', 'boing', 'jackpot'].map(async (name) => {
  try {
    const res = await fetch('./' + name + '.wav')
    if (res.ok) return [name, await res.arrayBuffer()] as const
  } catch {}
})
export function unlock() {
  if (document.hidden || (!enabled && !theme)) return
  audioSession(true)
  try {
    if (!ctx || ctx.state === 'closed') {
      track = level = undefined
      loading = ''
      ctx = new AudioContext()
      let recovering = false
      ctx.addEventListener('statechange', () => {
        if (ctx.state === 'running') recovering = false
        if (
          !recovering &&
          String(ctx.state) === 'interrupted' &&
          !document.hidden &&
          (enabled || theme)
        ) {
          recovering = true
          void ctx.resume().catch(() => {})
        }
      })
      master = ctx.createGain()
      master.gain.value = 0.78
      master.connect(ctx.destination)
      for (const file of files)
        file
          .then(async (pair) => {
            if (pair) clips.set(pair[0], await ctx.decodeAudioData(pair[1].slice(0)))
          })
          .catch(() => {})
    }
    if (ctx.state !== 'running')
      void ctx
        .resume()
        .then(mix)
        .catch(() => {})
    void startMusic()
  } catch {}
}
for (const event of ['pointerdown', 'touchend', 'keydown'])
  document.addEventListener(event, unlock, { passive: true })
export function setAudio(effects: boolean, music: string) {
  enabled = effects
  if (!enabled) {
    for (const node of voices) node.stop()
    voices.clear()
  }
  if (music !== theme) {
    theme = music
    loading = ''
    if (track) {
      level.gain.setTargetAtTime(0, ctx.currentTime, 0.05)
      track.stop(ctx.currentTime + (music ? 0.3 : 0))
      track = level = undefined
    }
  }
  if (!enabled && !theme) sleepAudio()
  else if (ctx) unlock()
}
function connect(node: AudioScheduledSourceNode, volume: number, start: number, fade?: number) {
  const amp = ctx.createGain()
  amp.gain.setValueAtTime(volume, start)
  if (fade) amp.gain.exponentialRampToValueAtTime(0.0001, start + fade)
  node.connect(amp).connect(master)
  voices.add(node)
  node.onended = () => {
    voices.delete(node)
    node.disconnect()
    amp.disconnect()
  }
  node.start(start)
  if (fade) node.stop(start + fade)
}
function hit(high: number, low: number, length: number, volume: number, delay = 0) {
  if (!enabled || !master || document.hidden) return
  const osc = ctx.createOscillator(),
    t = ctx.currentTime + delay
  osc.frequency.setValueAtTime(high, t)
  osc.frequency.exponentialRampToValueAtTime(low, t + length)
  connect(osc, volume, t, length)
}
export function clickSound() {
  hit(1150, 310, 0.065, 0.09)
}
function playSound(name: string, volume = 1, rate = 1, delay = 0) {
  if (!enabled || !master || document.hidden) return
  const buffer = clips.get(name)
  if (!buffer) return hit(400, 75, 0.16, 0.18, delay)
  const src = ctx.createBufferSource()
  src.buffer = buffer
  src.playbackRate.value = rate
  connect(src, volume, ctx.currentTime + delay)
}
export function cue(action: string, allIn = false) {
  if (!enabled || !master || document.hidden) return
  const rate = 0.96 + Math.random() * 0.12
  if (allIn) {
    playSound('laser', 0.95, 0.76)
    hit(168, 35, 0.56, 0.47, 0.12)
    playSound('chips', 0.86, 1.3, 0.28)
    return
  }
  switch (action) {
    case 'Check':
      for (const d of [0, 0.105]) {
        hit(320, 82, 0.105, 0.36, d)
        hit(1280, 380, 0.04, 0.12, d)
      }
      break
    case 'Fold':
      playSound('boing', 0.85, rate * 1.22)
      break
    case 'Call':
      playSound('chips', 1, rate)
      break
    case 'Raise':
    case 'Bet':
      playSound('chips', 0.68, 1.18)
      playSound('laser', 0.72, rate * 1.22, 0.04)
      hit(162, 42, 0.27, 0.25)
      break
    case 'Win':
      playSound('jackpot', 1, 1, 0.18)
      playSound('chips', 0.65, 1.25, 0.67)
      hit(170, 38, 0.44, 0.34, 0.18)
      break
    case 'Lose':
      hit(235, 46, 0.55, 0.3, 0.2)
      break
  }
}

// A short paper scrape followed by the edge tapping the felt.
let paper: AudioBuffer
export function cardSound(delay: number, travel: number) {
  if (!enabled || !ctx || document.hidden) return
  if (!paper) {
    paper = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.095), ctx.sampleRate)
    const data = paper.getChannelData(0)
    let prev = 0
    for (let i = 0; i < data.length; i++) {
      const noise = Math.random() - 0.5
      data[i] = (noise - prev) * Math.sin((Math.PI * i) / data.length) ** 2
      prev = noise
    }
  }
  const src = ctx.createBufferSource()
  src.buffer = paper
  src.playbackRate.value = 0.87 + Math.random() * 0.24
  connect(src, 0.065, ctx.currentTime + delay / 1000)
  hit(460, 105, 0.049, 0.075, (delay + travel) / 1000)
}

// A soft, filtered wash of rain at the garage. Keep the existing music clock running.
let reading = false
let rain: AudioBufferSourceNode
export function roomTone(inside: boolean, wet = false) {
  if (reading !== inside) {
    reading = inside
    mix()
  }
  if (!wet && rain) {
    rain.stop()
    rain = undefined
  }
  if (!wet || rain || !enabled || !master) return
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
  const samples = buffer.getChannelData(0)
  let prev = 0
  for (let i = 0; i < samples.length; i++) {
    prev = prev * 0.82 + (Math.random() - 0.5) * 0.24
    samples[i] = prev
  }
  rain = ctx.createBufferSource()
  rain.buffer = buffer
  rain.loop = true
  connect(rain, 0.14, ctx.currentTime)
}
export function storyFoley(moment: string) {
  switch (moment) {
    case 'garage':
      for (const d of [0, 0.16, 0.51]) hit(173, 51, 0.24, 0.31, d)
      break
    case 'phone':
      for (const d of [0, 0.15, 0.3, 0.45, 0.6]) hit(920, 890, 0.14, 0.08, d)
      break
    case 'blinds':
      cue('Call')
      break
    case 'turn':
      cue('Check')
      break
    case 'flop':
      cardSound(30, 210)
      cardSound(170, 210)
      cardSound(320, 210)
      break
    case 'peek':
    case 'river':
    case 'show':
      cardSound(40, 210)
      break
    case 'tin':
      hit(180, 51, 0.33, 0.32)
      break
  }
}
