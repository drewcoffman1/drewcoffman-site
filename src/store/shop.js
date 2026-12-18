const $ = (id) => document.getElementById(id)
const books = Array.from(document.querySelectorAll('#titles a'), (a) => ({
  a,
  img: a.querySelector('img'),
  title: a.querySelector('b').textContent,
  author: a.querySelector('i').textContent,
  badge: a.dataset.badge,
  review: a.querySelector('template').content,
}))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const review = $('review'),
  drawer = $('drawer'),
  terminal = $('terminal')
let active = -1,
  shop = null
let audio
// Brief, non-musical paper and footstep sounds. Silent until enabled.
function noise(walk = false) {
  if (!audio || $('sound').getAttribute('aria-pressed') !== 'true') return
  const length = walk ? 0.21 : 0.37
  const buffer = audio.createBuffer(
    1,
    Math.floor(length * audio.sampleRate),
    audio.sampleRate,
  )
  const channel = buffer.getChannelData(0)
  for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1
  for (let n = 0; n < (walk ? 2 : 1); n++) {
    const start = audio.currentTime + n * 0.34
    const source = audio.createBufferSource(),
      filter = audio.createBiquadFilter(),
      gain = audio.createGain()
    source.buffer = buffer
    filter.type = walk ? 'lowpass' : 'bandpass'
    filter.frequency.setValueAtTime(walk ? 300 : 950, start)
    filter.frequency.exponentialRampToValueAtTime(
      walk ? 90 : 4200,
      start + length,
    )
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(
      walk ? 0.46 : 0.075,
      start + (walk ? 0.026 : 0.1),
    )
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    source.connect(filter).connect(gain).connect(audio.destination)
    source.start(start)
  }
}
$('sound').onclick = () => {
  audio ??= new AudioContext()
  audio.resume()
  const on = $('sound').getAttribute('aria-pressed') !== 'true'
  $('sound').setAttribute('aria-pressed', on)
  $('sound').textContent = on ? 'Steps & pages on' : 'Steps & pages off'
  noise()
}
function show(i, animate = false) {
  if (drawer.open) drawer.close()
  if (terminal.open) terminal.close()
  active = (i + books.length) % books.length
  const b = books[active]
  noise()
  $('title').textContent = b.title
  $('author').textContent = b.author
  $('full').href = b.a.href
  $('number').textContent = 'Book ' + (active + 1) + ' of ' + books.length
  $('jacket').firstElementChild.src = b.img.src
  const rating = b.badge === '★' ? '★ Life-Changing' : b.badge ? '♥ Loved it' : ''
  $('jacket').lastElementChild.textContent = rating
  $('rating').textContent = rating
  $('prose').replaceChildren(b.review.cloneNode(true))
  const reveal = () => {
    if (!review.open) review.showModal()
    $('binding').scrollTop = 0
    review.querySelector('article').scrollTop = 0
    review.querySelector('article').focus({ preventScroll: true })
    if (!reduced.matches)
      $('binding').animate(
        [
          { opacity: 0.3, transform: 'scale(.965)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 200 },
      )
  }
  if (animate && shop && !reduced.matches) shop.take(active, reveal)
  else reveal()
}
function pick() {
  const options = books
    .map((b, i) => i)
    .filter((i) => i !== active)
  show(options[Math.floor(Math.random() * options.length)])
}
$('catalog').onclick = () => {
  noise()
  drawer.showModal()
}
$('pick').onclick = () => pick()
$('prev').onclick = () => show(active - 1)
$('next').onclick = () => show(active + 1)
$('back').onclick = () => review.close()
review.onclose = () => {
  $('prose').replaceChildren()
  noise()
  shop?.putBack()
}
for (const dialog of [review, drawer, terminal])
  dialog.onclick = (e) => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close()
  }
for (const button of document.querySelectorAll('[data-filter]'))
  button.onclick = () => {
    for (const other of document.querySelectorAll('[data-filter]'))
      other.setAttribute('aria-pressed', other === button)
    for (const b of books)
      b.a.hidden = !!button.dataset.filter && button.dataset.filter !== b.badge
  }
books.forEach(
  (b, i) =>
    (b.a.onclick = (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return
      e.preventDefault()
      show(i)
    }),
)
// The reference computer searches the full text of the same archive as the shelves.
const query = $('query')
const records = books.map((book, index) => {
  const row = document.createElement('button')
  row.textContent = [String(index + 1).padStart(2, '0'), book.title, book.author].join('  ')
  row.onclick = () => show(index)
  $('results').append(row)
  return { row, text: [book.title, book.author, book.review.textContent].join(' ').toLowerCase() }
})
function search() {
  const terms = query.value.toLowerCase().trim().split(/\s+/)
  let count = 0
  for (const { row, text } of records) {
    row.hidden = !terms.every((term) => text.includes(term))
    if (!row.hidden) count++
  }
  $('results').scrollTop = 0
  $('matches').textContent = count + (count === 1 ? ' record' : ' records') + ' found'
}
query.oninput = search
query.onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing) $('results').querySelector('button:not([hidden])')?.click()
}
$('computer').onclick = () => {
  const authors = new Set(books.map((b) => b.author))
  const count = (mark) => books.filter((b) => b.badge === mark).length
  $('totals').textContent = [
    '2026', books.length + ' books', authors.size + ' authors',
    count('❤') + ' loved', count('★') + ' life-changing',
  ].join(' · ')
  search()
  terminal.showModal()
  query.focus()
}

// A deliberate bell press works independently of the optional footsteps and page turns.
function ring() {
  if (!window.AudioContext) return
  audio ??= new AudioContext()
  audio.resume()
  const now = audio.currentTime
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
document.addEventListener('keydown', (e) => {
  if (e.target.closest('review-audio')) return
  if (drawer.open || terminal.open || e.altKey || e.metaKey || e.ctrlKey) return
  if (!$('stand').hidden) {
    if (e.key === 'Escape') $('stand').click()
    else if (shop?.turn(e.key)) e.preventDefault()
    return
  }
  if (e.key === 'Escape' && !review.open && !$('newsstand').hidden) {
    $('newsstand').click()
    return
  }
  const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (delta) {
    e.preventDefault()
    if (review.open) show(active + delta)
    else shop?.move(delta)
  }
})
function fallback() {
  $('console').inert = false
  $('shop').classList.remove('seated')
  $('stand').hidden = $('actions').hidden = true
  $('scene').hidden = true
  $('route').hidden = true
  $('hint').hidden = true
  $('loading').hidden = false
  $('loading').textContent = 'Browse the 2026 card catalog'
  if (!review.open && !drawer.open && !terminal.open) drawer.showModal()
}
async function init() {
  const T = await import('three')
  const { furnish } = await import('./room.js')
  const { loadMaterials } = await import('./textures.js')
  await loadMaterials()
  const canvas = $('scene')
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(45, 1, 0.05, 45)
  const room = furnish(scene, books)
  let view = 1,
    seated = false,
    bellStart = -Infinity,
    transition = null,
    hover = null,
    selected = null
  const views = ['Window Seat', 'Bookshelf', 'Reference Desk', 'Newsstand']
  let detail = null, needsRender = true
  const center = new T.Vector3(),
    target = new T.Vector3()
  // Angles are relative to the physical chair. Keep the view inside the furnished room.
  const gaze = new T.Vector2()
  const goal = new T.Vector2()
  const head = new T.Euler(0, 0, 0, 'YXZ')
  const straight = Math.atan2(room.forward.x, -room.forward.z)
  const aim = () => target.set(0, 0, -5)
    .applyEuler(head.set(gaze.y, -straight - gaze.x, 0))
    .add(room.eyes)
  const narrow = () => cam.aspect < 0.74
  function layout() {
    const ratio = cam.aspect
    const portrait = ratio < 1
    // Each pose gives the eye position, point of interest and vertical field of view.
    const locations = [
      [-0.94, 1.87, portrait ? 6.75 : 5.75, -4.46, 1.54, 2.45, portrait ? 65 : 52],
      [0, 1.71, 5.96, 0, 1.42, 1.32, Math.max(42, Math.min(55, 78 / ratio))],
      [3.07, 1.92, portrait ? 6.12 : 5.6, 4.08, 1.7, 1.87, portrait ? 64 : 49],
      [-1.1, 1.65, 1.77, portrait ? 2.21 : 1.18, 1.25, 5.85, portrait ? 80 : 62],
    ]
    if (detail === 'aisle') {
      return {
        pos: new T.Vector3(portrait ? 0.73 : -0.43, 1.72, 7.75),
        look: new T.Vector3(portrait ? 0.94 : 0.26, 1.56, 11.57),
        fov: portrait ? 74 : 65,
      }
    }
    if (detail === 'magazines') {
      const distance = Math.min(3.33, Math.max(1.96, 0.38 + 1.34 / ratio))
      return {
        pos: room.rack.localToWorld(new T.Vector3(0, 1.15, distance)),
        look: room.rack.localToWorld(new T.Vector3(0, 0.76, 0)),
        fov: Math.min(78, Math.max(53, Math.atan(1.07 / (ratio * (distance - 0.31))) * 360 / Math.PI)),
      }
    }
    if (seated) {
      const fov = T.MathUtils.clamp(2 * Math.atan(1.48 / ratio) * 180 / Math.PI, 54, 87)
      return { pos: room.eyes, look: aim().clone(), fov }
    }
    let [x, y, z, u, v, w, fov] = locations[view]
    if (view === 1 && narrow()) {
      y = v = 2.05
      // Leave room for the top controls on short screens and below a safe area.
      const margin = document.querySelector('.corners').offsetTop + 48
      const halfHeight = 2.02 / Math.max(0.66, 1 - 2 * margin / canvas.clientHeight)
      fov = 2 * Math.atan(Math.max(2.44, halfHeight, 1.09 / ratio) / 4.39) * 180 / Math.PI
    } else if (view === 1 && ratio < 1.25)
      fov = Math.max(46, (2 * Math.atan(2 / (4.39 * ratio)) * 180) / Math.PI)
    return { pos: new T.Vector3(x, y, z), look: new T.Vector3(u, v, w), fov }
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    needsRender = true
    renderer.setPixelRatio(Math.min(1.8, devicePixelRatio))
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    room.arrange(narrow())
    if (transition) {
      transition.end = layout()
      cam.updateProjectionMatrix()
      return
    }
    const end = layout()
    cam.position.copy(end.pos)
    cam.fov = end.fov
    center.copy(end.look)
    cam.lookAt(center)
    cam.updateProjectionMatrix()
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  function move(delta, sit = false, destination = null) {
    if (selected) return
    const changingSeat = seated !== sit
    seated = sit
    drag = null
    goal.set(0, 0)
    gaze.copy(goal)
    const wasInAisle = detail === 'aisle'
    const previousView = view
    detail = destination === 'newsstand' ? null : destination
    if (destination) view = 3
    else if (changingSeat) view = 0
    else view = delta === 0 ? 1 : (view + delta + views.length) % views.length
    $('shop').classList.toggle('seated', seated)
    $('stand').hidden = !seated
    $('stand').classList.toggle('guide', seated)
    $('place').textContent = detail === 'aisle' ? 'Back Room' : detail === 'magazines' ? 'Magazines' : views[view]
    $('aisle').hidden = $('magazines').hidden = view !== 3 || !!detail
    $('newsstand').hidden = !detail
    $('actions').hidden = seated || view === 1
    $('sit').hidden = view !== 0
    for (const id of ['lamp', 'bell', 'computer']) $(id).hidden = view !== 2
    if (destination) $(detail ? 'newsstand' : 'magazines').focus({ preventScroll: true })
    if (changingSeat) $(seated ? 'stand' : 'sit').focus({ preventScroll: true })
    noise(true)
    hint(null)
    const turningAround = (previousView === 3) !== (view === 3)
    transition = {
      from: cam.position.clone(),
      look: center.clone(),
      fov: cam.fov,
      start: performance.now(),
      changingSeat,
      turningAround,
      duration: wasInAisle || detail === 'aisle' ? 1650 : changingSeat || turningAround ? 1350 : 890,
      end: layout(),
    }
  }
  for (const id of ['magazines', 'aisle', 'newsstand']) {
    $(id).onclick = () => move(0, false, id)
  }
  $('left').onclick = () => move(-1)
  $('right').onclick = () => move(1)
  $('place').onclick = () => move(0)
  $('sit').onclick = () => move(0, true)
  $('stand').onclick = () => move(0)
  $('lamp').onclick = () => {
    const on = room.toggleLamp()
    $('lamp').setAttribute('aria-pressed', on)
    $('lamp').textContent = on ? 'Lamp off' : 'Lamp on'
    hint(null)
  }
  $('bell').onclick = () => {
    ring()
    bellStart = performance.now()
  }
  function hint(hit) {
    if (hover?.action) $(hover.action).classList.remove('pointed')
    if (hit?.action) $(hit.action).classList.add('pointed')
    hover = hit
    canvas.style.cursor = hit ? 'pointer' : 'default'
    $('hint').hidden = seated || (view !== 1 && hit?.index == null)
    $('hint').textContent = hit?.label || 'Choose a book to read its review'
  }
  const ray = new T.Raycaster()
  const passage = new T.Plane(new T.Vector3(0, 0, 1), -7.25)
  // The stack in front of the lamp blocks clicks. Transparent shadows don't.
  const objects = [room.returns, room.rack, ...room.targets.map((item) => item.object)]
  function hit(e) {
    if (seated || detail) return null
    const rect = canvas.getBoundingClientRect()
    const point = new T.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    )
    ray.setFromCamera(point, cam)
    if (view === 3) {
      if (ray.intersectObject(room.rack).length) return { action: 'magazines' }
      const entry = ray.ray.intersectPlane(passage, target)
      if (entry && Math.abs(entry.x - 0.36) < 2.64 && entry.y > 0 && entry.y < 3.6)
        return { action: 'aisle' }
      return null
    }
    let node = ray.intersectObjects(objects)
      .find(({ object }) => object.visible && !object.material.transparent)?.object
    while (node) {
      if (node === room.rack) return { action: 'newsstand', label: 'Visit the newsstand' }
      const match = room.targets.find((t) => t.object === node)
      if (match) return match
      node = node.parent
    }
    return null
  }
  let drag = null
  function look(x, y) {
    $('stand').classList.remove('guide')
    goal.set(T.MathUtils.clamp(x, -1.07, 1.12), T.MathUtils.clamp(y, -0.68, 0.39))
  }
  function turn(key) {
    const steps = {
      ArrowLeft: [-0.18, 0],
      ArrowRight: [0.18, 0],
      ArrowUp: [0, 0.12],
      ArrowDown: [0, -0.12],
    }
    if (key === 'Home') look(0, 0)
    else if (Object.hasOwn(steps, key)) {
      const [dx, dy] = steps[key]
      look(goal.x + dx, goal.y + dy)
    } else return false
    return true
  }
  canvas.onpointerdown = (e) => {
    if (!seated || !e.isPrimary || e.pointerType === 'mouse') return
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: goal.clone() }
  }
  canvas.onlostpointercapture = () => { drag = null }
  canvas.onpointermove = (e) => {
    if (seated) {
      const w = canvas.clientWidth, h = canvas.clientHeight
      if (drag?.id === e.pointerId) {
        const scale = 2.45 / Math.min(w, h)
        look(drag.start.x + (drag.x - e.clientX) * scale,
          drag.start.y + (e.clientY - drag.y) * scale)
      } else if (e.pointerType === 'mouse' && !transition) {
        // A small neutral area makes it easy to settle back on the books.
        const offset = (n) => Math.sign(n) * Math.max(0, (Math.abs(n) - 0.1) / 0.9)
        const x = offset(2 * e.offsetX / w - 1)
        const y = offset(1 - 2 * e.offsetY / h)
        look(x * (x < 0 ? 1.07 : 1.12), y * (y < 0 ? 0.68 : 0.39))
      }
      return
    }
    if (!transition && !selected && e.pointerType === 'mouse') hint(hit(e))
  }
  canvas.onpointerleave = () => hint(null)
  canvas.onclick = (e) => {
    if (selected || transition) return
    const item = hit(e)
    if (!item) return
    if (item.action) $(item.action).click()
    else show(item.index, true)
  }
  canvas.addEventListener('webglcontextlost', fallback)
  function take(index, cb) {
    selected = { index, start: performance.now(), cb }
    hint(null)
    $('console').inert = true
  }
  function putBack() {
    $('console').inert = false
    if (selected) {
      selected.returning = true
      selected.start = performance.now()
    }
  }
  let last = -100
  const ease = (t) => t * t * (3 - 2 * t)
  function frame(now) {
    if (canvas.hidden) return
    requestAnimationFrame(frame)
    if (review.open || drawer.open || terminal.open) return
    // The snowy window is behind us at the newsstand. Render these still
    // views only on arrival or resize, especially on battery-powered devices.
    if (view === 3 && !transition && !needsRender) return
    const turning = seated && !gaze.equals(goal)
    if (now - last < (selected || transition || turning ? 15 : 32)) return
    const elapsed = now - last
    last = now
    if (transition) {
      const t = reduced.matches
        ? 1
        : ease(Math.min(1, Math.max(0, (now - transition.start) / transition.duration)))
      const { from, look, fov, end } = transition
      cam.position.lerpVectors(from, end.pos, t)
      if (transition.changingSeat) cam.position.y += 0.32 * Math.sin(t * Math.PI)
      if (transition.turningAround) {
        // Turn at eye level. Blending opposite look targets can pitch the
        // camera straight through the floor halfway through a turn.
        const a = new T.Spherical().setFromVector3(target.subVectors(look, from))
        const b = new T.Spherical().setFromVector3(target.subVectors(end.look, end.pos))
        const angle = b.theta - a.theta
        center.setFromSphericalCoords(
          T.MathUtils.lerp(a.radius, b.radius, t),
          T.MathUtils.lerp(a.phi, b.phi, t),
          a.theta + t * Math.atan2(Math.sin(angle), Math.cos(angle)),
        ).add(cam.position)
      } else center.lerpVectors(look, end.look, t)
      cam.fov = T.MathUtils.lerp(fov, end.fov, t)
      cam.lookAt(center)
      cam.updateProjectionMatrix()
      if (t === 1) transition = null
    } else if (turning) {
      gaze.lerp(goal, reduced.matches ? 1 : 1 - Math.exp(-elapsed / 95))
      if (gaze.distanceToSquared(goal) < 1e-7) gaze.copy(goal)
      center.copy(aim())
      cam.lookAt(center)
    }
    if (!reduced.matches) {
      room.update(now / 1000)
      const press = Math.min(1, Math.max(0, (now - bellStart) / 180))
      room.bell.position.y = -0.022 * Math.sin(press * Math.PI)
    }
    room.volumes.forEach((vol, i) => {
      const home = vol.userData.home
      if (i === selected?.index) {
        const part = Math.max(0, Math.min(1, (now - selected.start) / 480))
        const t = ease(selected.returning ? 1 - part : part)
        target.set(0, 0, -1.7).applyQuaternion(cam.quaternion).add(cam.position)
        vol.position.lerpVectors(home, target, t)
        vol.position.y += Math.sin(t * Math.PI) * 0.19
        vol.rotation.y = Math.sin(t * Math.PI) * 0.55
        vol.rotation.x = -0.08 * (1 - t)
        if (part === 1) {
          if (selected.returning) selected = null
          else selected.cb()
        }
      } else {
        const out = hover?.index === i && !reduced.matches
        vol.position.z += (home.z + (out ? 0.13 : 0) - vol.position.z) * 0.3
      }
    })
    renderer.render(scene, cam)
    needsRender = false
  }
  frame(performance.now())
  $('loading').hidden = true
  $('sound').hidden = !window.AudioContext
  return { move, take, putBack, turn }
}
init()
  .then((result) => (shop = result))
  .catch((error) => {
    console.error(error)
    fallback()
  })
