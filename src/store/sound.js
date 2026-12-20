// All sound here belongs to the bookstore. The archive can play narration alone.
let audio, paper

// Autoplay policies differ. Try on arrival, then retry synchronously inside
// the first permitted interaction (touch can require pointerup or click).
function resume() {
  if (!document.hidden && audio.state !== 'running')
    audio.resume().catch(() => {})
}
function suspend() {
  audio.suspend().catch(() => {})
}

async function sample(name) {
  const response = await fetch('/store/' + name + '.mp3')
  if (!response.ok) throw new Error('Could not load ' + name)
  return audio.decodeAudioData(await response.arrayBuffer())
}

// Public-domain field recordings, filtered and layered for the back of the shop:
// https://commons.wikimedia.org/wiki/File:1_minute_at_the_alexa_mall_in_berlin.ogg (thore)
// https://commons.wikimedia.org/wiki/File:Turning_a_page.ogg (planish)
function openShop() {
  if (!window.AudioContext) return
  try {
    audio = new AudioContext()
  } catch {
    return
  }
  for (const event of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'])
    document.addEventListener(event, resume, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => document.hidden ? suspend() : resume())
  window.addEventListener('pagehide', suspend)
  window.addEventListener('pageshow', resume)
  if (document.hidden) suspend()
  else if (audio.state !== 'running') resume()

  sample('paper').then(buffer => { paper = buffer }).catch(console.warn)
  sample('bookshop').then(buffer => {
    const murmur = audio.createBufferSource()
    murmur.buffer = buffer
    // Two seconds of matching room tone surround the join. Loop inside
    // that overlap to avoid encoder padding and gaps on mobile browsers.
    murmur.loop = true
    murmur.loopStart = 1
    murmur.loopEnd = 41
    const room = audio.createGain()
    room.gain.value = 0
    murmur.connect(room).connect(audio.destination)
    room.gain.setTargetAtTime(0.15, audio.currentTime, 0.4)
    murmur.start(0, 1)
  }).catch(console.warn)
}
openShop()

export function turnPage() {
  if (!audio) return
  if (!paper) return rustle(audio.currentTime, false)
  const source = audio.createBufferSource()
  source.buffer = paper
  source.playbackRate.value = 1.12 + Math.random() * 0.18
  const gain = audio.createGain()
  gain.gain.value = 0.42
  source.connect(gain).connect(audio.destination)
  source.start()
}

export function walk() {
  if (!audio) return
  rustle(audio.currentTime, true)
  rustle(audio.currentTime + 0.34, true)
}

// A pair of soft footsteps on carpet. The brighter filter also supplies
// a page turn if the recorded page hasn't loaded yet.
function rustle(start, step) {
  const length = step ? 0.21 : 0.37
  const buffer = audio.createBuffer(1, Math.floor(length * audio.sampleRate), audio.sampleRate)
  const channel = buffer.getChannelData(0)
  for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1
  const source = audio.createBufferSource()
  const filter = audio.createBiquadFilter()
  const gain = audio.createGain()
  source.buffer = buffer
  filter.type = step ? 'lowpass' : 'bandpass'
  filter.frequency.setValueAtTime(step ? 300 : 950, start)
  filter.frequency.exponentialRampToValueAtTime(step ? 90 : 4200, start + length)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(step ? 0.46 : 0.075, start + (step ? 0.026 : 0.1))
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  source.connect(filter).connect(gain).connect(audio.destination)
  source.start(start)
}

// A dry switch snap followed by the lighter tick of the brass pull chain.
export function clickSwitch(on) {
  if (!audio) return
  resume()
  for (const [delay, pitch, level] of [[0, on ? 960 : 790, .12], [.037, 2450, .037]]) {
    const start = audio.currentTime + delay
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.setValueAtTime(pitch, start)
    oscillator.frequency.exponentialRampToValueAtTime(pitch * .54, start + .023)
    gain.gain.setValueAtTime(.0001, start)
    gain.gain.exponentialRampToValueAtTime(level, start + .001)
    gain.gain.exponentialRampToValueAtTime(.0001, start + .032)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start(start)
    oscillator.stop(start + .034)
  }
}

// A burst of rings advances the joke without stacking voices.
const replies = new Map()
let rings = 0, lastRing = -Infinity, pendingReply = 0, speaking = false

async function answerBell() {
  if (speaking || !pendingReply) return
  speaking = true
  const line = pendingReply
  pendingReply = 0
  const finish = () => {
    speaking = false
    answerBell()
  }
  try {
    if (!replies.has(line)) replies.set(line, sample('audio/desk-reply-' + line))
    const voice = audio.createBufferSource()
    voice.buffer = await replies.get(line)
    const gain = audio.createGain()
    gain.gain.value = 0.76
    voice.connect(gain).connect(audio.destination)
    voice.onended = finish
    voice.start(audio.currentTime + 0.45)
  } catch (error) {
    replies.delete(line)
    console.warn(error)
    finish()
  }
}

export function ring() {
  if (!audio) return
  const now = audio.currentTime
  if (now - lastRing > 30) rings = 0
  lastRing = now
  rings++
  if (rings <= 4) {
    pendingReply = rings
    answerBell()
  }
  for (const [frequency, level, decay] of [[1340, 0.09, 1.6], [2173, 0.037, 0.82], [3546, 0.021, 0.29], [5180, 0.012, 0.064]]) {
    const mode = audio.createOscillator()
    const gain = audio.createGain()
    mode.frequency.value = frequency
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(level, now + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.00001, now + decay)
    mode.connect(gain).connect(audio.destination)
    mode.start(now)
    mode.stop(now + decay)
  }
}
