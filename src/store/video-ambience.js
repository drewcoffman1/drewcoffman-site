// Spatial sound for Hollywood Video. All levels are relative to the foreground
// case, VCR and navigation sounds. Moving around never restarts the music.
export function openAmbience(ctx, noise) {
  const room = ctx.createGain()
  const music = ctx.createGain()
  const speaker = ctx.createBiquadFilter()
  const pan = ctx.createStereoPanner()
  let area = 1,
    close = false,
    watching = false,
    timer,
    arrival,
    lastEvent
  const browsing = () => document.querySelector('dialog[open]')
  room.gain.value = 0.78
  room.connect(ctx.destination)
  music.connect(speaker).connect(pan).connect(room)

  function mix() {
    const t = ctx.currentTime
    room.gain.setTargetAtTime(watching ? 0.13 : browsing() ? 0.53 : 1, t, watching ? 0.09 : 0.34)
    // Heard down the aisle from checkout, head-on at the wall of TVs,
    // then through the partition at Game Crazy.
    const [level, cutoff, position] = [
      [0.047, 2050, 0.32],
      [0.071, 3250, 0.19],
      [close ? 0.094 : 0.084, 4500, 0],
      [close ? 0.026 : 0.042, close ? 1350 : 2050, -0.38],
    ][area]
    music.gain.setTargetAtTime(watching ? 0 : level, t, watching ? 0.075 : 0.36)
    speaker.frequency.setTargetAtTime(cutoff, t, 0.27)
    pan.pan.setTargetAtTime(position, t, 0.32)
  }

  // Both tracks have a second of matching audio at each end. Stay inside
  // that overlap so decoder padding can't introduce a pause at the seam.
  async function loop(file, length, level, output, offset = 1) {
    const response = await fetch('/store/' + file + '.mp3')
    if (!response.ok) throw new Error(file + ' unavailable')
    const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
    const track = ctx.createBufferSource()
    track.buffer = buffer
    track.loop = true
    track.loopStart = 1
    track.loopEnd = 1 + length
    const fade = ctx.createGain()
    fade.gain.value = 0
    track.connect(fade).connect(output)
    fade.gain.setTargetAtTime(level, ctx.currentTime, 0.46)
    track.start(0, offset)
  }

  const vent = ctx.createBufferSource()
  const air = ctx.createBiquadFilter()
  const low = ctx.createGain()
  vent.buffer = noise
  vent.loop = true
  air.frequency.value = 290
  low.gain.value = 0.015
  vent.connect(air).connect(low).connect(room)
  vent.start()
  // Original score and the public-domain mall recording credited in sound.js.
  const crowd = ctx.createBiquadFilter()
  crowd.frequency.value = 1850
  crowd.Q.value = -0.8
  crowd.connect(room)
  loop('friday-night', 96, 1, music).catch(console.warn)
  loop('bookshop', 40, 0.106, crowd, 1 + Math.random() * 40).catch(console.warn)

  // Short reflections put incidental sounds a few aisles away.
  const reverb = ctx.createConvolver()
  const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 0.7), ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const samples = impulse.getChannelData(ch)
    for (let i = Math.floor(0.019 * ctx.sampleRate); i < samples.length; i++)
      samples[i] = (Math.random() * 2 - 1) * Math.exp((-9 * i) / ctx.sampleRate)
  }
  reverb.buffer = impulse
  const wet = ctx.createGain()
  wet.gain.value = 0.52
  reverb.connect(wet).connect(room)

  function detail(name) {
    if (watching || browsing() || document.hidden) return
    lastEvent = name
    const place = ctx.createStereoPanner()
    place.pan.value =
      name === 'arcade'
        ? area === 3
          ? 0.22
          : 0.68
        : name === 'case'
          ? Math.random() * 1.5 - 0.75
          : area === 0
            ? -0.18
            : -0.64
    place.connect(room)
    place.connect(reverb)
    const now = ctx.currentTime
    function note(delay, frequency, duration, volume, type = 'sine') {
      const source = type === 'noise' ? ctx.createBufferSource() : ctx.createOscillator()
      const gain = ctx.createGain()
      const filter = ctx.createBiquadFilter()
      if (type === 'noise') {
        source.buffer = noise
        filter.frequency.value = frequency
      } else {
        source.type = type
        source.frequency.value = frequency
        filter.frequency.value = 3200
      }
      const start = now + delay
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(volume, start + 0.004)
      gain.gain.exponentialRampToValueAtTime(0.00001, start + duration)
      source.connect(filter).connect(gain).connect(place)
      source.start(start)
      source.stop(start + duration)
    }
    if (name === 'door') {
      // Two soft notes from the door, plus the faint rattle as it slides shut.
      for (const [delay, pitch] of [
        [0.09, 987.77],
        [0.368, 739.99],
      ]) {
        note(delay, pitch, 1.82, 0.041)
        note(delay, pitch * 2.013, 0.58, 0.008)
      }
      note(0.76, 1900, 0.68, 0.023, 'noise')
      note(1.2, 540, 0.17, 0.05, 'noise')
    } else if (name === 'arcade') {
      const level = area === 3 ? 0.029 : 0.009
      const tune = Math.random() < 0.5 ? [440, 554, 659, 988, 880] : [659, 880, 988, 1318, 1109]
      tune.forEach((f, i) => note(i * 0.091, f, i === 4 ? 0.53 : 0.18, level, 'triangle'))
    } else if (name === 'scan') {
      note(0, 1520, 0.26, area === 0 ? 0.029 : 0.014)
      for (let j = 0; j < 6; j++) note(0.26 + j * 0.046, 1700, 0.088, 0.021, 'noise')
    } else {
      const f = 750 + Math.random() * 510
      note(0, f, 0.19, 0.052, 'noise')
      note(0.103, 3600, 0.07, 0.034, 'noise')
      note(0.122, 630, 0.12, 0.011, 'triangle')
    }
  }

  function next() {
    if (document.hidden) return
    const options = ['case', 'door', 'scan', 'arcade']
    const choices = options.filter((name) => name !== lastEvent)
    if (ctx.state === 'running') detail(choices[Math.floor(Math.random() * choices.length)])
    timer = setTimeout(next, (area === 0 || area === 3 ? 7500 : 11500) + Math.random() * 11000)
  }
  function schedule() {
    clearTimeout(timer)
    if (!document.hidden) timer = setTimeout(next, 8500 + Math.random() * 6000)
  }
  document.addEventListener('visibilitychange', schedule)
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.addEventListener('toggle', mix)
  }
  music.gain.value = 0
  mix()
  schedule()
  detail('door')
  const lastVisit = new Map()
  return (stop, near, tv) => {
    const entering = stop !== area
    area = stop
    close = near
    watching = tv
    mix()
    if (!entering) return
    clearTimeout(arrival)
    if ((stop !== 3 && stop !== 0) || ctx.currentTime - (lastVisit.get(stop) ?? -30) < 14) return
    schedule()
    arrival = setTimeout(() => {
      lastVisit.set(stop, ctx.currentTime)
      detail(stop === 3 ? 'arcade' : 'scan')
    }, 950)
  }
}
