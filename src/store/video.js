import { trailerPlayer } from './video-trailers.js'
import { openAmbience } from './video-ambience.js'
import { checkoutComputer } from './video-terminal.js'

const $ = (id) => document.getElementById(id)
const movies = Array.from(document.querySelectorAll('#titles a'), (a) => ({
  a,
  title: a.querySelector('b').textContent,
  badge: a.dataset.rating,
  trailer: a.dataset.trailer,
  year: a.dataset.year,
  img: a.querySelector('img'),
  review: a.querySelector('template').content,
}))
const quiet = matchMedia('(prefers-reduced-motion: reduce)')
const directory = $('directory'),
  review = $('review'),
  article = review.querySelector('article')
const input = directory.querySelector('input')
let rating = '',
  active = 0,
  shop

// Keep the search and review cards available even without a WebGL context.
function filter() {
  const query = input.value.trim().toLowerCase()
  let count = 0
  for (const m of movies) {
    m.a.hidden =
      !!(rating && rating !== m.badge) ||
      ![m.title, m.year, m.review.textContent].join(' ').toLowerCase().includes(query)
    if (!m.a.hidden) count++
  }
  $('reset').hidden = !!count
  for (const b of $('filters').children) b.setAttribute('aria-pressed', b.dataset.rating === rating)
}
input.oninput = filter
for (const b of $('filters').children)
  b.onclick = () => {
    rating = b.dataset.rating
    filter()
  }
$('reset').onclick = () => {
  rating = input.value = ''
  filter()
  input.focus()
}
function browse() {
  if (review.open || directory.open) return
  sound('tick')
  directory.showModal()
}
$('browse').onclick = browse
movies.forEach(
  (m, i) =>
    (m.a.onclick = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
      e.preventDefault()
      read(i)
    }),
)
function read(i) {
  active = (i + movies.length) % movies.length
  if (directory.open) directory.close()
  const m = movies[active]
  $('number').textContent = 'No. ' + String(active + 1).padStart(3, '0') + ' / ' + movies.length
  $('title').textContent = m.title
  $('rating').textContent = [m.year, m.badge === '★' ? '★ All-timer' : m.badge ? '♥ Liked' : '']
    .filter(Boolean)
    .join('  ·  ')
  $('jacket').querySelector('img').src = m.img.src
  $('prose').replaceChildren(m.review.cloneNode(true))
  if (!review.open) review.showModal()
  article.scrollTop = 0
  article.focus({ preventScroll: true })
  sound('case')
}
$('prev').onclick = () => read(active - 1)
$('next').onclick = () => read(active + 1)
$('back').onclick = () => review.close()
review.onclose = () => sound('tick')
$('surprise').onclick = () => read(active + 1 + Math.floor(Math.random() * (movies.length - 1)))
for (const dialog of [review, directory]) {
  dialog.onclick = (e) => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close()
  }
}
document.addEventListener('keydown', (e) => {
  if (directory.open || $('terminal').contains(e.target) || e.altKey || e.ctrlKey || e.metaKey)
    return
  const step = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
  if (step) {
    e.preventDefault()
    if (review.open) read(active + step)
    else shop?.move(step)
  } else if (e.key === 'Escape' && !review.open) shop?.home()
})

// Unlock the sound on a user gesture, including touchend on mobile Safari.
let ctx, noise, moveAudio
function startSound() {
  if (!window.AudioContext || document.hidden) return
  if (!ctx) {
    try {
      ctx = new AudioContext()
    } catch {
      return
    }
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
    const a = noise.getChannelData(0)
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
    moveAudio = openAmbience(ctx, noise)
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {})
}
function sound(name) {
  if (!ctx) return
  const t = ctx.currentTime
  function pulse(delay, duration, freq, volume, tone = false) {
    const src = tone ? ctx.createOscillator() : ctx.createBufferSource()
    const gain = ctx.createGain(),
      filter = ctx.createBiquadFilter()
    if (tone) src.frequency.value = freq
    else src.buffer = noise
    filter.frequency.value = tone ? 4000 : freq
    src.connect(filter).connect(gain).connect(ctx.destination)
    gain.gain.setValueAtTime(0.0001, t + delay)
    gain.gain.exponentialRampToValueAtTime(volume, t + delay + 0.006)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + delay + duration)
    src.start(t + delay)
    src.stop(t + delay + duration)
  }
  if (name === 'scan') pulse(0, 0.16, 1540, 0.075, true)
  else if (name === 'login') {
    pulse(0, 0.095, 1047, 0.024, true)
    pulse(0.085, 0.15, 1397, 0.019, true)
  } else if (name === 'demo') {
    pulse(0, 0.12, 660, 0.042, true)
    pulse(0.09, 0.21, 988, 0.04, true)
  } else if (name === 'channel') {
    pulse(0, 0.24, 4400, 0.09)
    pulse(0.08, 0.14, 498, 0.034, true)
  } else if (name === 'move') {
    pulse(0, 0.46, 500, 0.134)
    pulse(0.23, 0.48, 405, 0.124)
  } else if (name === 'case') {
    pulse(0, 0.24, 1650, 0.13)
    pulse(0.095, 0.1, 3500, 0.13)
    pulse(0.11, 0.085, 420, 0.042, true)
  } else pulse(0, 0.095, 2700, 0.11)
}
for (const type of ['pointerdown', 'touchend', 'keydown', 'click'])
  document.addEventListener(type, startSound, { passive: true, capture: true })
document.addEventListener('visibilitychange', () => {
  if (document.hidden) ctx?.suspend().catch(() => {})
  else if (ctx) startSound()
})

function fallback() {
  shop?.stopTV()
  $('terminal').hidden = $('log-in').hidden = true
  $('watch').hidden = $('kiosk').hidden = true
  $('opening').hidden = true
  $('store').hidden = true
  $('near').hidden = $('route').hidden = $('caption').hidden = true
  $('floor').classList.add('offline')
  if (!directory.open && !review.open) directory.showModal()
}
async function init() {
  const [T, { buildRoom }, { kioskView }] = await Promise.all([
    import('three'),
    import('./video-room.js'),
    import('./video-gate.js'),
  ])
  const canvas = $('store')
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(42, 1, 0.05, 38)
  await Promise.all(movies.map((m) => m.img.decode()))
  const brand = document.querySelector('.logo'),
    gameLogo = $('game-sign')
  await Promise.all([brand.decode(), gameLogo.decode()])
  const room = buildRoom(scene, movies, brand, gameLogo, invalidate)
  const stops = ['Checkout', 'Movie wall', 'Staff picks', 'Game Crazy']
  const playDemo = $('kiosk')
  const canEmbed = isSecureContext && 'credentialless' in HTMLIFrameElement.prototype
  if (canEmbed) playDemo.textContent = 'Play The Simpsons: Hit & Run'
  const returning = location.hash === '#kiosk'
  let pos = returning ? 3 : 1,
    side = returning ? -1 : 0,
    watching = false,
    transition,
    pointed,
    frame = 0,
    selection,
    demoStart,
    demoTimer
  const nav = $('route'),
    near = $('near')
  const player = trailerPlayer(() => changeChannel(1))
  const terminal = $('terminal')
  const atComputer = () => pos === 0 && side !== 0
  const computer = checkoutComputer(movies, sound, () => {
    home()
    $('place').focus({ preventScroll: true })
  })
  $('log-in').onclick = () => travel(0, -1)
  const watch = $('watch')
  const tube = $('tube')
  const currentMovie = () => movies[room.current()]
  const ray = new T.Raycaster(),
    aim = new T.Vector3()
  const activeTargets = () => room.targets.filter((t) => t.parent === room.origins[pos])
  const world = (x, y, z) => room.origins[pos].localToWorld(new T.Vector3(x, y, z))
  function computerView() {
    // Face the angled monitor directly. On tall phones come in close enough
    // to let the sides of the glass extend beyond the viewport.
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const height = Math.max(Math.min(h * 0.701, w * 0.63), Math.min(425, h * 0.93))
    const top = Math.max((h - height) * 0.24, (h - height) / 2 - height * 0.05)
    terminal.style.top = top + 'px'
    terminal.style.height = height + 'px'
    terminal.style.width = Math.min(w, (height * 0.584) / 0.441) + 'px'
    const y = 0.468 + ((top + height * 0.5 - h * 0.5) * 0.441) / height
    const point = (z) => room.computer.terminal.localToWorld(new T.Vector3(0, y, z))
    return {
      eye: point(1.108),
      look: point(0.258),
      fov: (Math.atan((0.441 * h) / (1.7 * height)) * 360) / Math.PI,
    }
  }
  function televisionView() {
    // Match the flat player to the inscribed rectangle of the 4:3 curved glass.
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const height = Math.round(Math.max(200, Math.min(w * 0.67, h * 0.625)))
    const top = Math.round((h - height) / 2 - Math.min(height * 0.126, (h - height) * 0.22))
    tube.style.width = Math.round((height * 4) / 3) + 'px'
    tube.style.height = height + 'px'
    tube.style.top = top + 'px'
    const offset = (top + height / 2 - h / 2) / height
    const screenPoint = (z) => room.screen.localToWorld(new T.Vector3(0, offset, z))
    return {
      eye: screenPoint(2.02),
      look: screenPoint(0.02),
      fov: (Math.atan(h / (4 * height)) * 360) / Math.PI,
    }
  }
  function view() {
    if (watching) return televisionView()
    if (atComputer()) return computerView()
    if (pos === 3 && side) return kioskView(cam.aspect, world)
    const [w, h] = room.sizes[pos]
    const aspect = cam.aspect
    const visibleWidth = side ? w * 0.56 : w
    const visibleHeight = side ? h * 0.784 : h
    const height = Math.max(
      visibleHeight * (side ? 1.01 : 1.205),
      (visibleWidth * (side ? 1.045 : 1.075)) / aspect,
    )
    const front = pos === 2 ? 0.83 : 0.36
    const distance = Math.min(6.55, height / (2 * Math.tan((Math.PI * 21) / 180)))
    const span = height * aspect
    const x = side * Math.max(0.16 * w, (w - span * 0.91) * 0.5)
    const y = side ? h * 0.366 : h * 0.476
    return {
      eye: world(
        x +
          (pos === 0
            ? 0.75
            : side
              ? side * Math.min(1.35, Math.max(0, aspect - 1) * 1.7)
              : pos === 2
                ? -0.255
                : 0),
        y + (pos === 0 ? 0.37 : 0.105),
        front + distance,
      ),
      look: world(x, y, 0),
      fov: (Math.atan(height / (2 * distance)) * 360) / Math.PI,
    }
  }
  function set(eye, look, fov) {
    cam.position.copy(eye)
    cam.lookAt(look)
    aim.copy(look)
    cam.fov = fov
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  function invalidate() {
    if (!frame) frame = requestAnimationFrame(render)
  }
  function label() {
    $('controls').hidden = watching
    $('exit').hidden = watching || atComputer()
    $('log-in').hidden = pos !== 0 || atComputer()
    playDemo.hidden = pos !== 3 || !side
    $('reel').hidden = !watching
    const movie = currentMovie()
    watch.hidden = pos !== 2 || watching || !movie
    if (!watch.hidden) watch.textContent = 'Watch trailer · ' + movie.title
    if (watching) $('on-air').textContent = $('on-air').title = movie.title
    $('place').textContent = atComputer()
      ? 'Terminal'
      : side
        ? pos === 3
          ? 'Demo kiosk'
          : side < 0
            ? 'Left side'
            : 'Right side'
        : stops[pos]
    near.hidden = pos === 0
    near.textContent = side ? 'Step back' : pos === 3 ? 'Enter Game Crazy' : 'Step closer'
    $('place').title = side ? 'Step back' : 'Return to the movie wall'
    const shelf = side && (pos === 1 || pos === 2)
    $('left').setAttribute('aria-label', shelf ? 'Switch sides' : 'Previous view')
    $('right').setAttribute('aria-label', shelf ? 'Switch sides' : 'Next view')
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(
      Math.min(w < 700 ? 2.5 : 1.85, devicePixelRatio, Math.sqrt(4200000 / (w * h))),
    )
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    const next = view()
    transition = null
    set(next.eye, next.look, next.fov)
    invalidate()
  }
  function hint(item) {
    if (item === pointed) return
    pointed = item
    canvas.style.cursor = item ? 'pointer' : 'default'
    const caption = $('caption')
    caption.hidden = !item
    caption.textContent = item
      ? item.i != null
        ? movies[item.i].title
        : {
            computer: 'Use checkout computer',
            play: 'Watch trailer · ' + currentMovie().title,
            channel: 'Next staff pick',
            demo: side ? playDemo.textContent : 'Enter Game Crazy',
          }[item.action] || ''
      : ''
    if (watching || !caption.textContent) caption.hidden = true
    invalidate()
  }
  function travel(nextPos, nextSide, tv = false) {
    if (selection || review.open || directory.open) return
    hint(null)
    const turn = nextPos !== pos
    if (!turn && side === nextSide && watching === tv) return
    if (location.hash === '#kiosk')
      history.replaceState(history.state, '', location.pathname + location.search)
    if (watching) stopTV()
    if (atComputer()) {
      computer.hide()
      room.computer.glass.color.setHex(0xffffff)
    }
    watching = tv
    pos = nextPos
    side = nextSide
    moveAudio?.(pos, !!side, watching)
    label()
    const next = view()
    transition = {
      t: performance.now(),
      start: cam.position.clone(),
      look: aim.clone(),
      fov: cam.fov,
      next,
      length: quiet.matches ? 0 : turn ? 810 : 525,
    }
    sound(watching ? 'channel' : 'move')
    invalidate()
  }
  function stopTV() {
    watching = false
    moveAudio?.(pos, !!side, false)
    player.stop()
    room.screen.material.color.setHex(0xffffff)
    label()
  }
  function changeChannel(direction) {
    room.channel(direction)
    label()
    sound('channel')
    if (watching && !transition) player.play(currentMovie())
    invalidate()
  }
  watch.onclick = () => {
    travel(pos, side, true)
    $('leave-tv').focus({ preventScroll: true })
  }
  $('leave-tv').onclick = () => {
    travel(pos, side)
    watch.focus({ preventScroll: true })
  }
  $('tv-review').onclick = () => {
    $('leave-tv').click()
    read(room.current())
  }
  $('rewind').onclick = () => changeChannel(-1)
  $('forward').onclick = () => changeChannel(1)
  function move(d) {
    if (watching) changeChannel(d)
    else if (side && pos !== 3 && pos !== 0) travel(pos, -side)
    else travel((pos + d + stops.length) % stops.length, 0)
  }
  function home() {
    if (watching) $('leave-tv').click()
    else travel(side ? pos : 1, 0)
  }
  $('place').onclick = home
  playDemo.onclick = () => {
    sound('demo')
    if (canEmbed) {
      // Restore this view even if the browser discards the WebGL page during play.
      history.replaceState(history.state, '', '#kiosk')
      location.assign('game-crazy/')
      return
    }
    demoStart = performance.now()
    invalidate()
  }
  near.onclick = () => travel(pos, side ? 0 : -1)
  $('left').onclick = () => move(-1)
  $('right').onclick = () => move(1)
  function hit(e) {
    if (atComputer()) return
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      {
        x: ((e.clientX - rect.left) * 2) / rect.width - 1,
        y: 1 - ((e.clientY - rect.top) * 2) / rect.height,
      },
      cam,
    )
    let found,
      nearest = Infinity
    for (const t of activeTargets()) {
      if (watching && t.action !== 'channel' && t.i == null) continue
      const [h] = ray.intersectObject(t.obj, true)
      if (h && h.distance < nearest) {
        nearest = h.distance
        found = t
      }
    }
    return found
  }
  canvas.onpointermove = (e) => {
    if (e.pointerType === 'mouse' && !selection && !transition) hint(hit(e))
  }
  canvas.onpointerleave = () => hint(null)
  let start,
    swiped = false
  canvas.onpointerdown = (e) => {
    swiped = false
    if (e.pointerType === 'touch' && e.isPrimary) start = [e.clientX, e.clientY]
  }
  canvas.onpointercancel = () => {
    start = null
  }
  canvas.onpointerup = (e) => {
    if (!start || !e.isPrimary) return
    const dx = e.clientX - start[0],
      dy = e.clientY - start[1]
    start = null
    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      swiped = true
      move(dx < 0 ? 1 : -1)
    }
  }
  canvas.onclick = (e) => {
    if (selection || transition || swiped) return
    if (atComputer()) return home()
    const item = hit(e)
    if (!item) return
    hint(null)
    if (item.action === 'computer') return $('log-in').click()
    if (item.action === 'scan') return sound('scan')
    if (item.action === 'demo') {
      if (!side) return travel(3, -1)
      return playDemo.click()
    }
    if (item.action === 'channel') return changeChannel(1)
    if (item.action === 'play') return watch.click()
    if (watching) $('leave-tv').click()
    if (quiet.matches) return read(item.i)
    selection = { item, t: performance.now() }
    nav.inert = true
    invalidate()
  }
  function render(now) {
    frame = 0
    if (transition) {
      const a = transition,
        k = a.length ? T.MathUtils.smoothstep(now - a.t, 0, a.length) : 1
      // Arc through the center aisle instead of looking straight down on a half turn.
      const eye = a.start.clone().lerp(a.next.eye, k)
      const target = a.look.clone().lerp(a.next.look, k)
      if (Math.abs(a.look.x - a.next.look.x) > 8) {
        eye.z += 1.55 * Math.sin(k * Math.PI)
        target.z -= 3.1 * Math.sin(k * Math.PI)
      } else if (Math.abs(a.look.z - a.next.look.z) > 6) {
        eye.x -= 0.88 * Math.sin(k * Math.PI)
        target.x += 4 * Math.sin(k * Math.PI)
      }
      set(eye, target, T.MathUtils.lerp(a.fov, a.next.fov, k))
      if (k === 1) transition = null
      else invalidate()
    }
    if (atComputer() && !transition && terminal.hidden) {
      room.computer.glass.color.setHex(0x000000)
      computer.show()
    }
    if (watching && !transition && tube.hidden) {
      room.screen.material.color.setHex(0x000000)
      player.play(currentMovie())
    }
    if (selection && now - selection.t > 220) {
      if (!directory.open && !review.open) read(selection.item.i)
      selection = null
      nav.inert = false
    }
    for (const item of room.cases) {
      const g = item.group,
        goal = selection?.item === item ? 0.51 : pointed === item ? 0.21 : 0.118
      const dz = goal - g.position.z
      g.position.z += quiet.matches || Math.abs(dz) < 0.002 ? dz : dz * 0.3
      g.rotation.x = -0.078 + Math.min(0.078, (g.position.z - 0.118) * 0.26)
      if (Math.abs(dz) > 0.002) invalidate()
    }
    if (demoStart != null) {
      clearTimeout(demoTimer)
      const progress = T.MathUtils.clamp((now - demoStart) / 3600, 0, 1)
      const done = progress === 1 || pos !== 3 || !side
      room.demo.draw(done ? 0 : quiet.matches ? 0.25 : Math.floor(progress * 72) / 72)
      if (done) demoStart = null
      else demoTimer = setTimeout(invalidate, quiet.matches ? 3600 * (1 - progress) : 36)
    }
    if (selection) invalidate()
    renderer.render(scene, cam)
    $('opening').hidden = true
  }
  canvas.addEventListener('webglcontextlost', fallback)
  canvas.addEventListener('webglcontextrestored', () => {
    $('floor').classList.remove('offline')
    canvas.hidden = nav.hidden = false
    label()
    resize()
  })
  new ResizeObserver(resize).observe($('floor'))
  label()
  resize()
  return { move, home, stopTV }
}
init()
  .then((api) => (shop = api))
  .catch((error) => {
    console.error(error)
    fallback()
  })
