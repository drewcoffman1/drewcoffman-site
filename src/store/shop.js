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
  drawer = $('drawer')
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
  $('sound').textContent = on ? 'Sound on' : 'Sound off'
  noise()
}
function show(i, animate = false) {
  if (drawer.open) drawer.close()
  active = (i + books.length) % books.length
  const b = books[active]
  noise()
  $('title').textContent = b.title
  $('author').textContent = b.author
  $('full').href = b.a.href
  $('number').textContent = 'Book ' + (active + 1) + ' of ' + books.length
  $('jacket').firstElementChild.src = b.img.src
  const rating = b.badge === '★' ? '★ Life-Changing' : b.badge ? '♥ Liked' : ''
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
function pick(favorites = false) {
  const options = books
    .map((b, i) => i)
    .filter((i) => i !== active && (!favorites || books[i].badge))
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
  noise()
  shop?.putBack()
}
for (const dialog of [review, drawer])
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
document.addEventListener('keydown', (e) => {
  if (drawer.open || e.altKey || e.metaKey || e.ctrlKey) return
  const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (delta) {
    e.preventDefault()
    if (review.open) show(active + delta)
    else shop?.move(delta)
  }
})
function fallback() {
  $('console').inert = false
  $('scene').hidden = true
  $('route').hidden = true
  $('hint').hidden = true
  $('loading').hidden = false
  $('loading').textContent = 'Browse the 2026 card catalog'
  if (!review.open && !drawer.open) drawer.showModal()
}
async function init() {
  const T = await import('three')
  const { furnish } = await import('./room.js')
  const canvas = $('scene')
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(45, 1, 0.05, 45)
  const room = furnish(scene, books)
  let view = 2,
    transition = null,
    hover = null,
    selected = null
  const views = [
    'Window seat',
    'Left shelves',
    'Main floor',
    'Right shelves',
    'Checkout',
  ]
  const center = new T.Vector3(),
    target = new T.Vector3()
  function layout() {
    const ratio = cam.aspect
    const portrait = ratio < 1
    // Camera travel is measured in metres. Side views lean in toward the furniture.
    const focus = portrait ? 1.12 : 0.73
    const locations = [
      [-3.18, 1.59, 4.64, -4.25, 1.81, 0.74, portrait ? 60 : 47],
      [
        -focus,
        1.87,
        portrait ? 4.65 : 4.25,
        -focus,
        1.82,
        0.43,
        portrait ? 62 : 48,
      ],
      [
        0,
        2.47,
        7,
        0,
        1.82,
        0,
        Math.max(46, Math.min(58, 530 / ratio / 6)),
      ],
      [
        focus,
        1.87,
        portrait ? 4.65 : 4.25,
        focus,
        1.82,
        0.43,
        portrait ? 62 : 48,
      ],
      [3.07, 1.92, 5.6, 4.14, 1.43, 1.56, portrait ? 58 : 44],
    ]
    let [x, y, z, u, v, w, fov] = locations[view]
    if (view === 2 && ratio < 1.25)
      fov = Math.max(46, (2 * Math.atan(2.78 / (6.45 * ratio)) * 180) / Math.PI)
    return { pos: new T.Vector3(x, y, z), look: new T.Vector3(u, v, w), fov }
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(1.8, devicePixelRatio))
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    transition = null
    const end = layout()
    cam.position.copy(end.pos)
    cam.fov = end.fov
    center.copy(end.look)
    cam.lookAt(center)
    cam.updateProjectionMatrix()
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  function move(delta) {
    if (selected) return
    view = delta === 0 ? 2 : (view + delta + views.length) % views.length
    $('place').textContent = views[view]
    noise(true)
    hint(null)
    transition = {
      from: cam.position.clone(),
      look: center.clone(),
      fov: cam.fov,
      start: performance.now(),
      end: layout(),
    }
  }
  $('left').onclick = () => move(-1)
  $('right').onclick = () => move(1)
  $('place').onclick = () => move(0)
  function hint(hit) {
    hover = hit
    canvas.style.cursor = hit ? 'pointer' : 'default'
    $('hint').textContent =
      hit?.label ||
      [
        'Choose the chair for a staff pick',
        'Select a book',
        'Choose a book to read its review',
        'Select a book',
        'Select the desk for the catalog',
      ][view]
  }
  const ray = new T.Raycaster()
  function hit(e) {
    const rect = canvas.getBoundingClientRect()
    const point = new T.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    )
    ray.setFromCamera(point, cam)
    const intersections = ray.intersectObjects(
      room.targets.map((i) => i.object),
    )
    let node = intersections[0]?.object
    while (node) {
      const match = room.targets.find((t) => t.object === node)
      if (match) return match
      node = node.parent
    }
    return null
  }
  canvas.onpointermove = (e) => {
    if (!transition && !selected && e.pointerType === 'mouse') hint(hit(e))
  }
  canvas.onpointerleave = () => hint(null)
  canvas.onclick = (e) => {
    if (selected || transition) return
    const item = hit(e)
    if (!item) return
    if (item.action === 'favorite') pick(true)
    else if (item.action === 'catalog') $('catalog').click()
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
    if (review.open || drawer.open) return
    if (now - last < (selected || transition ? 15 : 32)) return
    last = now
    if (transition) {
      const t = reduced.matches
        ? 1
        : ease(Math.min(1, Math.max(0, (now - transition.start) / 790)))
      const { from, look, fov, end } = transition
      cam.position.lerpVectors(from, end.pos, t)
      center.lerpVectors(look, end.look, t)
      cam.fov = T.MathUtils.lerp(fov, end.fov, t)
      cam.lookAt(center)
      cam.updateProjectionMatrix()
      if (t === 1) transition = null
    }
    if (!reduced.matches) room.update(now / 1000)
    room.volumes.forEach((vol, i) => {
      vol.userData.home ??= vol.position.clone()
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
  }
  frame(performance.now())
  $('loading').hidden = true
  $('sound').hidden = !window.AudioContext
  return { move, take, putBack }
}
init()
  .then((result) => (shop = result))
  .catch((error) => {
    console.error(error)
    fallback()
  })
