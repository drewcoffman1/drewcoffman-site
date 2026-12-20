import { clickSwitch, ring, turnPage, walk } from './sound.js'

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
  reader = $('reader'),
  terminal = $('terminal')
let active = -1,
  shop = null
function show(i, animate = false) {
  const direction = review.open ? Math.sign(i - active) : 0
  if (drawer.open) drawer.close()
  if (terminal.open) terminal.close()
  active = (i + books.length) % books.length
  const b = books[active]
  turnPage()
  $('title').textContent = b.title
  $('author').textContent = b.author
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
    // Keep the binding and controls steady when turning to another review.
    if (direction && !reduced.matches) {
      for (const page of [$('jacket'), review.querySelector('article')])
        page.animate(
          [{ opacity: 0.2, transform: 'translateX(' + direction * 10 + 'px)' },
            { opacity: 1, transform: 'translateX(0)' }],
          { duration: 190, easing: 'ease-out' },
        )
    }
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
  turnPage()
  drawer.showModal()
}
$('pick').onclick = () => pick()
$('prev').onclick = () => show(active - 1)
$('next').onclick = () => show(active + 1)
$('back').onclick = () => review.close()
review.onclose = () => {
  $('prose').replaceChildren()
  turnPage()
  shop?.putBack()
}
reader.onclose = () => {
  if (reader.open) return
  reader.querySelector('iframe')?.remove()
  $('newsstand').focus({ preventScroll: true })
}
for (const dialog of [review, drawer, terminal, reader])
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
    $('titles').scrollTop = 0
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

document.addEventListener('keydown', (e) => {
  if (e.target.closest('review-audio')) return
  if (reader.open || drawer.open || terminal.open || e.altKey || e.metaKey || e.ctrlKey) return
  if (!$('stand').hidden) {
    if (e.key === 'Escape') $('stand').click()
    else if (shop?.turn(e.key)) e.preventDefault()
    return
  }
  if (e.key === 'Escape' && !review.open && $('approach').getAttribute('aria-pressed') === 'true') {
    $('approach').click()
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
  // Decode the existing catalog jackets while the room is downloaded. The
  // first displayed frame should already have every cover in its place.
  const [T, { furnish }] = await Promise.all([
    import('three'),
    import('./room.js'),
    import('./textures.js').then(({ loadMaterials }) => loadMaterials()),
    Promise.allSettled(books.map(({ img }) => img.decode())),
  ])
  const canvas = $('scene')
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(45, 1, 0.05, 45)
  const room = furnish(scene, books)
  room.windowPane.updateWorldMatrix(true, false)
  const windowBounds = new T.Box3().setFromObject(room.windowPane)
  const frustum = new T.Frustum(), projection = new T.Matrix4()
  let snowVisible = false, sliding = false
  let view = 1,
    seated = false,
    chainStart = -Infinity,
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
  // Short portrait windows fit four rows without shrinking the covers to eight across.
  let shelfSide = 0
  const shelfColumns = () => {
    if (cam.aspect < 0.57) return 4
    return cam.aspect < 0.96 ? 6 : 8
  }
  function layout() {
    const ratio = cam.aspect
    const portrait = ratio < 1
    // Each pose gives the eye position, point of interest and vertical field of view.
    const locations = [
      [-0.94, 1.87, portrait ? 6.75 : 6.05, -4.46, 1.46, 2.45, portrait ? 65 : 54],
      [0, 1.71, 5.96, 0, 1.42, 1.32, 0],
      [3.07, 1.92, portrait ? 6.12 : 5.6, 4.08, 1.7, 1.87, portrait ? 64 : 49],
      [-1.1, 1.65, 1.77, portrait ? 2.21 : 1.18, 1.25, 5.85, portrait ? 80 : 62],
    ]
    if (shelfSide) {
      // Frame half the case at the jacket plane, leaving room for Exit and Step back.
      const columns = shelfColumns()
      const halfWidth = columns * 0.43 / 2
      const height = room.shelfHeight(columns)
      const top = document.querySelector('.corners').offsetTop + 48
      const bottom = canvas.clientHeight - $('actions').offsetTop + 4
      const roomHeight = Math.max(0.45, 1 - (top + bottom) / canvas.clientHeight)
      const halfHeight = Math.max((halfWidth / 2 + 0.055) / ratio, (height / 2 + 0.08) / roomHeight)
      // Anchor each shot to its own bay even on ultrawide screens.
      const x = shelfSide * halfWidth / 2
      const y = 0.22 + height / 2 + halfHeight * (top - bottom) / canvas.clientHeight
      return {
        pos: new T.Vector3(x, y, 3.95),
        look: new T.Vector3(x, y, 1.32),
        fov: 2 * Math.atan(halfHeight / (3.95 - 1.53)) * 180 / Math.PI,
      }
    }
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
    if (view === 1 && shelfColumns() === 4) {
      y = v = 2.05
      // Leave room for the top controls on short screens and below a safe area.
      const margin = document.querySelector('.corners').offsetTop + 48
      const halfHeight = 2.02 / Math.max(0.66, 1 - 2 * margin / canvas.clientHeight)
      fov = 2 * Math.atan(Math.max(2.44, halfHeight, 1.09 / ratio) / 4.39) * 180 / Math.PI
    } else if (view === 1 && shelfColumns() === 6) {
      y = v = 1.8
      const margin = document.querySelector('.corners').offsetTop + 52
      const halfHeight = Math.max(2.06, 1.43 / ratio, 1.58 / Math.max(.6, 1 - 2 * margin / canvas.clientHeight))
      fov = 2 * Math.atan(halfHeight / 4.39) * 180 / Math.PI
    } else if (view === 1) {
      // On wide screens frame the clock and window around the shelf, keeping
      // the same amount of the frame available to the books as we move in.
      const wide = T.MathUtils.smoothstep(ratio, 1.42, 1.78)
      z -= 1.08 * wide
      const halfHeight = T.MathUtils.clamp(3.48 / ratio, 1.83, 2.09)
      fov = 2 * Math.atan(halfHeight / (z - 1.57)) * 180 / Math.PI
    }
    return { pos: new T.Vector3(x, y, z), look: new T.Vector3(u, v, w), fov }
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    needsRender = true
    renderer.setPixelRatio(Math.min(w <= 500 ? 2.5 : 1.8, devicePixelRatio))
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    room.arrange(shelfColumns())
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
  // A quick second tap should work even while the last book is sliding back.
  function finishReturn() {
    if (!selected?.returning) return
    const vol = room.volumes[selected.index]
    vol.position.copy(vol.userData.home)
    vol.rotation.set(-0.08, 0, 0)
    vol.updateMatrixWorld()
    selected = null
    needsRender = true
  }
  function move(delta, sit = false, destination = null) {
    finishReturn()
    if (selected) return
    const wasClose = shelfSide !== 0
    if (!delta && !destination && !sit && view === 1 && !wasClose) return
    if (destination === 'approach') {
      shelfSide = -1
      destination = null
    } else {
      shelfSide = wasClose && delta === -shelfSide ? delta : 0
    }
    const changingSeat = seated !== sit
    seated = sit
    drag = null
    goal.set(0, 0)
    gaze.copy(goal)
    const wasInAisle = detail === 'aisle'
    const previousView = view
    detail = destination === 'newsstand' ? null : destination
    if (shelfSide) view = 1
    else if (destination) view = 3
    else if (changingSeat) view = 0
    else view = wasClose || delta === 0 ? 1 : (view + delta + views.length) % views.length
    $('shop').classList.toggle('seated', seated)
    $('stand').hidden = !seated
    $('stand').classList.toggle('guide', seated)
    $('approach').hidden = view !== 1
    $('approach').textContent = shelfSide ? 'Step back' : 'Step closer'
    $('approach').setAttribute('aria-pressed', !!shelfSide)
    const sideLabel = shelfSide < 0 ? 'Left shelf' : 'Right shelf'
    const leftLabel = shelfSide < 0 ? 'Step back' : 'Left shelf'
    const rightLabel = shelfSide > 0 ? 'Step back' : 'Right shelf'
    $('left').setAttribute('aria-label', shelfSide ? leftLabel : 'Previous view')
    $('right').setAttribute('aria-label', shelfSide ? rightLabel : 'Next view')
    $('place').textContent = shelfSide ? sideLabel : detail === 'aisle' ? 'Back Room' : detail === 'magazines' ? 'Magazines' : views[view]
    $('aisle').hidden = $('magazines').hidden = view !== 3 || !!detail
    $('newsstand').hidden = !detail
    $('actions').hidden = seated
    $('sit').hidden = view !== 0
    $('computer').hidden = view !== 2
    if (destination) $(detail ? 'newsstand' : 'magazines').focus({ preventScroll: true })
    if (changingSeat) $(seated ? 'stand' : 'sit').focus({ preventScroll: true })
    walk()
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
  $('actions').hidden = false
  $('approach').onclick = () => move(0, false, shelfSide ? null : 'approach')
  $('left').onclick = () => move(-1)
  $('right').onclick = () => move(1)
  $('place').onclick = () => move(0)
  $('sit').onclick = () => move(0, true)
  $('stand').onclick = () => move(0)
  function hint(hit) {
    if (hit?.index !== hover?.index) sliding = true
    if (hover?.action) $(hover.action)?.classList.remove('pointed')
    if (hit?.action) $(hit.action)?.classList.add('pointed')
    hover = hit
    canvas.style.cursor = hit ? 'pointer' : 'default'
    $('hint').hidden = seated || !!shelfSide || !hit?.label || (view !== 1 && hit.index == null)
    $('hint').textContent = hit?.label || ''
  }
  const ray = new T.Raycaster()
  const shelfFace = new T.Plane(new T.Vector3(0, 0, 1), -1.39)
  const passage = new T.Plane(new T.Vector3(0, 0, 1), -7.25)
  // The stack in front of the lamp blocks clicks. Transparent shadows don't.
  const objects = [room.returns, room.rack, ...room.targets.map((item) => item.object)]
  function hit(e) {
    if (seated || detail === 'aisle') return null
    const rect = canvas.getBoundingClientRect()
    const point = new T.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2,
    )
    ray.setFromCamera(point, cam)
    if (view === 3) {
      const [cover] = ray.intersectObject(room.rack)
      if (detail === 'magazines') {
        return room.rack.userData.issueAt(cover)
      }
      if (cover) return { action: 'magazines' }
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
    // On touch screens let the space immediately beside a cover count too.
    if (view === 1 && e.pointerType !== 'mouse' && ray.ray.intersectPlane(shelfFace, target)) {
      const index = room.volumes.findIndex(({ position, children }) =>
        Math.abs(position.x - target.x) < 0.211 &&
        Math.abs(position.y - target.y) < children[0].scale.y / 2 + 0.025)
      if (index !== -1) return { index }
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
    finishReturn()
    if (selected || transition) return
    const item = hit(e)
    if (!item) return
    if (item.embed) {
      hint(null)
      turnPage()
      $('issue-title').textContent = item.title
      reader.querySelector('a').href = item.url
      const loading = $('issue-loading')
      loading.hidden = false
      reader.querySelector('iframe')?.remove()
      const frame = document.createElement('iframe')
      frame.allowFullscreen = true
      frame.title = item.title + ' magazine reader'
      frame.onload = () => {
        if (frame.isConnected) loading.hidden = true
      }
      frame.src = item.embed
      reader.append(frame)
      reader.showModal()
    } else if (item.url) {
      window.open(item.url, '_blank', 'noopener,noreferrer')
    } else if (item.action === 'lamp') {
      const on = room.toggleLamp()
      clickSwitch(on)
      chainStart = performance.now()
      needsRender = true
    } else if (item.action === 'bell') {
      ring()
      bellStart = performance.now()
    } else if (item.action) $(item.action).click()
    else show(item.index, true)
  }
  canvas.addEventListener('webglcontextlost', fallback)
  function take(index, cb) {
    selected = { index, origin: room.volumes[index].position.clone(), start: performance.now(), cb }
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
    if (!needsRender && (review.open || drawer.open || terminal.open)) return
    const turning = seated && !gaze.equals(goal)
    const moving = selected || transition || turning || sliding || chainStart !== -Infinity || bellStart !== -Infinity
    if (!needsRender && !moving && (!snowVisible || reduced.matches)) return
    if (!needsRender && now - last < (moving ? 15 : 32)) return
    const elapsed = Math.min(40, now - last)
    last = now
    const cameraChanged = needsRender || transition || turning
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
    if (cameraChanged) {
      cam.updateMatrixWorld()
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse))
      snowVisible = frustum.intersectsBox(windowBounds)
    }
    if (snowVisible && !reduced.matches) room.update(now / 1000)
    if (chainStart !== -Infinity) {
      const t = (now - chainStart) / 1000
      const moving = !reduced.matches && t < .85
      room.chain.scale.y = moving ? 1 + .19 * Math.max(0, Math.sin(Math.PI * Math.min(t / .14, 1))) : 1
      room.chain.rotation.z = moving ? .43 * Math.sin(23 * t) * Math.exp(-4.8 * t) : 0
      if (!moving) chainStart = -Infinity
    }
    if (bellStart !== -Infinity) {
      const press = Math.min(1, Math.max(0, (now - bellStart) / 180))
      room.bell.position.y = reduced.matches ? 0 : -0.022 * Math.sin(press * Math.PI)
      if (press === 1) bellStart = -Infinity
    }
    sliding = false
    room.volumes.forEach((vol, i) => {
      const home = vol.userData.home
      if (i === selected?.index) {
        const duration = selected.returning ? 320 : 440
        const part = Math.max(0, Math.min(1, (now - selected.start) / duration))
        const t = ease(selected.returning ? 1 - part : part)
        target.set(0, 0, -1.7).applyQuaternion(cam.quaternion).add(cam.position)
        vol.position.lerpVectors(selected.returning ? home : selected.origin, target, t)
        vol.position.y += Math.sin(t * Math.PI) * 0.19
        vol.rotation.y = Math.sin(t * Math.PI) * 0.55
        vol.rotation.x = -0.08 * (1 - t)
        if (part === 1) {
          if (selected.returning) selected = null
          else if (selected.cb) {
            selected.cb()
            selected.cb = null
          }
        }
      } else {
        const out = hover?.index === i && !reduced.matches
        const z = home.z + (out ? 0.13 : 0)
        if (Math.abs(z - vol.position.z) < 0.001) vol.position.z = z
        else {
          vol.position.z += (z - vol.position.z) * (1 - Math.exp(-elapsed / 72))
          sliding = true
        }
      }
    })
    renderer.render(scene, cam)
    needsRender = false
  }
  frame(performance.now())
  canvas.classList.add('ready')
  $('route').inert = false
  $('loading').hidden = true
  return { move, take, putBack, turn }
}
init()
  .then((result) => (shop = result))
  .catch((error) => {
    console.error(error)
    fallback()
  })
