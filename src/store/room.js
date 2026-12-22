import * as T from 'three'
import { brickwork, interior } from './interior.js'
import { shelfArt } from './shelfart.js'
import { plant } from './greenery.js'
import { carpet } from './carpet.js'
import { loft } from './loft.js'
import { stair } from './stair.js'
import { backRoom } from './stacks.js'
import { winterWindow } from './window.js'
import * as props from './props.js'
import {
  timber,
  painted,
  placard,
  rand,
  clockFace,
} from './textures.js'

// The hinge, curved spine and shadow under the shelf above are baked into a
// shared mesh. Keep the artwork in the middle of each jacket at full brightness.
function jacketGeometry() {
  const fold = [[0, .36], [.013, .74], [.033, 1.17], [.055, .92], [.067, .62],
    [.085, 1.04], [.18, 1], [.96, 1], [.99, .88], [1, .48]]
  const light = [[0, .45], [.035, .94], [.18, 1], [.74, 1], [.98, .82], [1, .7]]
  const geo = new T.BoxGeometry(1, 1, 1, fold.length - 1, light.length - 1, 1)
  const { position, uv, normal } = geo.attributes
  const colors = []
  for (let i = 0; i < position.count; i++) {
    const [u, shade] = fold[Math.round((position.getX(i) + .5) * (fold.length - 1))]
    const [v, falloff] = light[Math.round((position.getY(i) + .5) * (light.length - 1))]
    position.setX(i, u - .5)
    position.setY(i, v - .5)
    const front = normal.getZ(i) > 0
    const spine = normal.getX(i) < 0
    if (front || spine || normal.getZ(i) < 0) uv.setXY(i, front ? u : .02, v)
    const value = front ? shade * falloff : spine ? .42 * falloff : normal.getY(i) > 0 ? .86 : .48
    colors.push(value, value * .985, value * .95)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  // Combine box faces into two draws per book, jacket and cut paper.
  const indices = geo.index.array.slice()
  const groups = geo.groups.slice()
  geo.clearGroups()
  let offset = 0
  for (const [material, sides] of [[0, [4, 1, 5]], [1, [0, 2, 3]]]) {
    const start = offset
    for (const side of sides) {
      const { start, count } = groups[side]
      geo.index.array.set(indices.subarray(start, start + count), offset)
      offset += count
    }
    geo.addGroup(start, offset - start, material)
  }
  return geo
}

// Batch repeated boards per material, so the display sizes can be swapped
// independently of the rest of the room when a device rotates.
function woodwork(group, boxGeo) {
  const batches = new Map()
  function box(x, y, z, w, h, d, m, angle = 0) {
    if (!batches.has(m)) batches.set(m, [])
    batches.get(m).push(
      new T.Matrix4()
        .makeRotationZ(angle)
        .scale(new T.Vector3(w, h, d))
        .setPosition(x, y, z),
    )
  }
  function finishBoxes() {
    for (const [m, matrices] of batches) {
      const mesh = new T.InstancedMesh(boxGeo, m, matrices.length)
      matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix))
      group.add(mesh)
    }
  }
  return { box, finishBoxes }
}

export function furnish(scene, books) {
  const targets = [],
    volumes = []
  const add = (object, x, y, z) => {
    scene.add(object)
    object.position.set(x, y, z)
    return object
  }
  const basic = (map) => new T.MeshBasicMaterial({ map })
  const wood = timber('#e7c8aa'),
    trim = timber('#fff2d9'),
    post = timber('#ffe0bd', true),
    dark = timber('#745747'),
    casewood = timber('#896a59'),
    stile = timber('#9e795f', true),
    gold = new T.MeshPhongMaterial({ color: 0xb2884f, specular: 0xffe6ab }),
    iron = new T.MeshLambertMaterial({ color: 0x2b2a23 })
  const boxGeo = new T.BoxGeometry(),
    face = new T.PlaneGeometry()
  const { box, finishBoxes } = woodwork(scene, boxGeo)
  function plane(x, y, z, w, h, m) {
    const part = add(new T.Mesh(face, m), x, y, z)
    part.scale.set(w, h, 1)
    return part
  }
  const glowMap = painted(128, 128, (c) => {
    const gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, '#ffffffff')
    gradient.addColorStop(0.33, '#ffffff66')
    gradient.addColorStop(1, '#ffffff00')
    c.fillStyle = gradient
    c.fillRect(0, 0, 128, 128)
  })
  function pool(x, z, w, d, color = 0x130705, opacity = 0.93) {
    const m = new T.MeshBasicMaterial({
      color,
      map: glowMap,
      transparent: true,
      opacity,
      depthWrite: false,
    })
    const shadow = plane(x, 0.014, z, w, d, m)
    shadow.rotation.x = -Math.PI / 2
    return shadow
  }
  function halo(x, y, z, size, opacity, color = '#ffc36c') {
    const sprite = new T.Sprite(new T.SpriteMaterial({
      map: glowMap, color, opacity, transparent: true, depthWrite: false,
      blending: T.AdditiveBlending,
    }))
    sprite.scale.setScalar(size)
    return add(sprite, x, y, z)
  }
  function light(x, y, z, intensity, range, color = '#ffb559', size = 0) {
    const source = add(new T.PointLight(color, intensity, range, 1.7), x, y, z)
    if (size) source.add(halo(0, 0, 0, size, 0.36, color))
    return source
  }
  scene.background = new T.Color(0x30150d)
  scene.fog = new T.FogExp2(0x805539, 0.024)
  scene.add(new T.HemisphereLight(0xfff2df, 0x92796b, 0.94))
  add(new T.DirectionalLight(0xfff5e7, 0.84), -2, 6, 5)
  const fixtures = []
  // The room continues behind the freestanding year display.
  const brick = brickwork()
  for (const x of [-5.86, 5.86]) {
    const wall = add(new T.Mesh(new T.PlaneGeometry(6.3, 5.4), brick), x, 2.7, -0.14)
    const uv = wall.geometry.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6.3, uv.getY(i) * 5.4)
  }
  box(0, 4.57, -0.1, 6.8, 0.42, 0.35, wood)
  loft({ add, box, plane, halo, wood, trim, post, dark, gold, light })
  box(-7.1, 2.65, 3.25, 0.2, 5.3, 8.6, wood)
  for (let z = 0; z < 7; z += 1.32)
    box(-6.97, 2.65, z, 0.15, 5.3, 0.18, trim)
  for (const x of [-4.88, 4.88]) {
    box(x, 0.44, -0.07, 4.2, 0.88, 0.12, casewood)
    box(x, 0.89, -0.012, 4.28, 0.05, 0.15, wood)
  }
  const win = winterWindow(T)
  add(win.group, -4.74, 2.43, 0)
  const { shelf, finish } = shelfArt(scene)
  for (const x of [-2.82, 2.82]) {
    box(x, 2.38, 0.17, 0.346, 4.76, 0.365, post)
    box(x, 0.14, 0.17, 0.382, 0.28, 0.41, dark)
    box(x, 4.46, 0.17, 0.37, 0.4, 0.387, iron)
    for (const y of [0.6, 2.22, 3.98, 4.35, 4.58])
      box(x, y, 0.366, 0.047, 0.047, 0.039, iron)
    stacks(x < 0 ? -2.31 : 2.31, -1.39, x < 0 ? Math.PI/2 : -Math.PI/2, 2, 2.66, 6)
  }
  stacks(-6.51, 0.28, 0, 1, 0.98, 7)
  stacks(-2.99, 0.67, 0, 1, 0.96, 6)
  stacks(2.84, 0.48, 0, 1, 0.86, 5)
  stacks(6.49, 0.12, 0, 1, 1.08, 8)

  const z = 1.32
  const backing = basic(painted(256, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#0f0907')
    g.addColorStop(0.56, '#41271a')
    g.addColorStop(1, '#1e120b')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  }, 8))
  const jacket = jacketGeometry()
  const edge = basic(
    painted(64, 128, (c, w, h) => {
      for (let j = 0; j < h; j++) {
        c.fillStyle = 'hsl(38 42% ' + (66 + rand() * 20) + '%)'
        c.fillRect(0, j, w, 1)
      }
    }),
  )
  edge.vertexColors = true
  const tags = ['Loved it', 'Life-Changing'].map((title, i) =>
    basic(
      painted(i ? 392 : 256, 80, (c, w, h) => {
        const ink = i ? '#24473b' : '#843b33'
        const paper = c.createLinearGradient(0, 0, 0, h)
        paper.addColorStop(0, '#d7c7a7')
        paper.addColorStop(0.12, i ? '#f9edcc' : '#faf3df')
        paper.addColorStop(1, i ? '#efdbac' : '#eee2c9')
        c.fillStyle = paper
        c.fillRect(0, 0, w, h)
        c.fillStyle = ink
        c.fillRect(6, 6, 50, h - 12)
        c.fillStyle = i ? '#ffe7a7' : '#fff4de'
        c.textAlign = 'center'
        c.font = 'bold 44px Georgia, serif'
        c.fillText(i ? '★' : '♥', 31, 55, 43)
        c.fillStyle = '#b39569'
        c.fillRect(61, h - 8, w - 67, 2)
        c.fillStyle = ink
        c.font = 'bold italic 48px Georgia, "Times New Roman", serif'
        // The long ticket tucks just behind the center stile on the wide case.
        const rightInset = i ? 36 : 9
        c.fillText(title, (w + 63 - rightInset) / 2, 55, w - 63 - rightInset)
      }),
    ),
  )
  const sign = basic(placard('The Books of 2026'))
  const displayPlant = add(plant(7), -1.61, 2.183, z - 0.04)
  displayPlant.scale.setScalar(0.61)
  displayPlant.rotation.y = -Math.PI / 2
  light(-1.09, 2.94, 1.99, 1.8, 3.5, '#ffe8bb')
  light(1.12, 2.81, 1.97, 2, 3.5, '#ffeac8')
  // Reuse the jackets, shelf cards and click targets across shelf arrangements.
  const copies = books.map((book, i) => {
    const vol = add(new T.Group(), 0, 0, 0)
    const image = book.img.naturalWidth ? new T.Texture(book.img) : painted(320, 480, (c, w, h) => {
      c.fillStyle = '#183e2e'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#c89a52'
      c.strokeRect(12, 12, w - 24, h - 24)
      c.fillStyle = '#fff2cf'
      c.textAlign = 'center'
      c.font = '32px Georgia'
      c.fillText(book.title, w / 2, 195, w - 45)
      c.font = 'italic 24px Georgia'
      c.fillText(book.author, w / 2, 260, w - 45)
    })
    image.needsUpdate = true
    image.colorSpace = T.SRGBColorSpace
    image.anisotropy = 4
    const cover = new T.Mesh(jacket, [new T.MeshBasicMaterial({ map: image, vertexColors: true }), edge])
    vol.add(cover)
    vol.rotation.x = -0.08
    volumes.push(vol)
    targets.push({ object: cover, label: book.title, index: i })
    let tag
    if (book.badge) {
      const star = book.badge === '★'
      tag = plane(0, 0, 0, star ? 0.39 : 0.263, 0.081, tags[star ? 1 : 0])
      tag.rotation.z = (rand() - 0.5) * 0.105
      targets.push({ object: tag, label: book.title, index: i })
    }
    return { vol, cover, tag, size: 0.902 + rand() * 0.105 }
  })
  function shelfHeight(columns) {
    if (columns === 4) return 3.24
    if (columns === 6) return 2.48
    return 1.86
  }
  function bookcase(columns) {
    const group = new T.Group()
    scene.add(group)
    const { box, finishBoxes } = woodwork(group, boxGeo)
    const compact = columns === 4
    const rows = Math.max(1, Math.ceil(books.length / columns))
    const span = columns * 0.43
    const height = shelfHeight(columns)
    const step = height / rows
    const top = 0.25 + height
    box(0, top / 2, z - 0.28, span + 0.05, top, 0.066, dark)
    box(0, 0.116, z - 0.09, span - 0.08, 0.228, 0.41, dark)
    box(0, 0.178, z + 0.126, span - 0.01, 0.098, 0.035, casewood)
    const posts = [-span / 2, span / 2]
    if (!compact && books.length % 2 === 0) posts.push(0)
    for (const x of posts) {
      box(x, top - (height + 0.08) / 2, z - 0.058, 0.057, height + 0.08, 0.497, stile)
      box(x, top - (height + 0.08) / 2, z + 0.194, 0.062, height + 0.08, 0.009, casewood)
    }
    for (let row = 0; row <= rows; row++) {
      const y = 0.25 + row * step
      box(0, y - 0.027, z - 0.042, span + 0.02, 0.054, 0.44, casewood)
      box(0, y - 0.005, z + 0.18, span + 0.015, 0.011, 0.016, wood)
      if (row < rows) group.add(plane(0, y + step / 2, z - 0.235, span - 0.024, step, backing))
    }
    box(0, top + 0.025, z - 0.039, span + 0.13, 0.063, 0.565, casewood)
    box(0, top + 0.06, z - 0.039, span + 0.14, 0.019, 0.567, wood)
    box(0, top - 0.024, z + 0.202, span + 0.09, 0.029, 0.03, dark)
    box(0, top - 0.036, z + 0.218, span + 0.07, 0.006, 0.006, gold)
    box(0, 0.119, z + 0.143, span - 0.04, 0.022, 0.024, dark)
    group.add(pool(0, z, span * 1.82, 1.75), pool(0, z, span * 1.56, 1.24))
    const hanging = top + (compact ? 0.39 : 0.45)
    const scale = compact ? 0.86 : 1
    for (const side of [-1, 1]) {
      const x = side * 0.86 * scale
      box(x, (4.65 + hanging) / 2, z + 0.034, 0.009, 4.65 - hanging, 0.009, iron)
      box(x, hanging + 0.253 * scale, z + 0.034, 0.041, 0.058, 0.025, iron)
    }
    box(0, hanging, z + 0.034, 2.17 * scale, 0.511 * scale, 0.08, dark)
    box(0, hanging, z + 0.075, 2.126 * scale, 0.47 * scale, 0.012, wood)
    group.add(plane(0, hanging, z + 0.083, 2.08 * scale, 0.427 * scale, sign))
    if (books.length % columns === columns - 2) {
      const filler = shelfArt(group)
      const h = Math.min(0.43, step * 0.78)
      for (const side of [-1, 1])
        filler.shelf(side * (span / 2 - 0.235), 0.25 + h / 2, z - 0.046, 0.38, h, 0, true)
      filler.finish()
    }
    const placements = copies.map(({ size }, i) => {
      const row = Math.floor(i / columns)
      const count = Math.min(columns, books.length - row * columns)
      const x = (i % columns - (count - 1) / 2) * 0.429
      const y = 0.258 + (rows - row - 1) * step
      const width = Math.min(0.357, step * 0.56) * size
      box(x, y + width / 3, z - 0.077, width * 0.4, width * 0.75, 0.06, dark)
      return { x, y, width }
    })
    finishBoxes()
    return { group, placements }
  }
  const cases = new Map([[8, bookcase(8)], [4, bookcase(4)]])
  let current
  function arrange(columns) {
    if (!cases.has(columns)) cases.set(columns, bookcase(columns))
    const layout = cases.get(columns)
    if (layout === current) return
    current = layout
    for (const item of cases.values()) item.group.visible = item === layout
    displayPlant.visible = columns === 8
    copies.forEach(({ vol, cover, tag }, i) => {
      const { x, y, width } = layout.placements[i]
      cover.scale.set(width, width * 1.5, 0.073)
      vol.position.set(x, y + width * 0.75, z + 0.03)
      vol.userData.home = vol.position.clone()
      if (tag) tag.position.set(x + 0.008, y - 0.034, z + 0.198)
    })
  }

  // Reading nook
  const chair = add(props.armchair(T), -4.22, 0, 3.58)
  chair.lookAt(-0.54, 0, z)
  chair.scale.setScalar(1.25)
  // The cushion top is at local y = 0.55. Place the eyes above its centre.
  const eyes = chair.localToWorld(new T.Vector3(0, 1.15, 0.09))
  const forward = chair.getWorldDirection(new T.Vector3())
  const lamp = add(props.floorLamp(T), -5.62, 0, 0.85)
  lamp.scale.setScalar(1.32)
  add(props.table(T), -3.94, 0, 2.31).scale.setScalar(1.12)
  pool(chair.position.x, chair.position.z, 2.75, 2.38)
  pool(-3.94, 2.31, 1.4, 1.3)
  light(-5.54, 1.98, 1.23, 4, 3.65, '#ffb34e', 1.75)
  light(-3.25, 2.97, 0.85, 1.3, 3, '#a3caff')
  targets.push({
    object: chair,
    label: 'Sit by the window',
    action: 'sit',
  })
  // Staircase to the mezzanine
  const clock = new T.Mesh(new T.CircleGeometry(0.51, 48), basic(clockFace()))
  add(clock, 4.24, 3.28, 0.021)
  const rim = new T.Mesh(new T.CylinderGeometry(0.52, 0.52, 0.16, 48), dark)
  rim.rotation.x = Math.PI / 2
  add(rim, 4.24, 3.28, -0.063)
  stair({ add, box, pool, wood, trim, dark, post, gold })
  const { desk, lamp: banker, bulb, chain, computer, bell, returns } = props.desk(T)
  add(desk, 4.04, 0, 1.87)
  desk.rotation.y = -0.24
  desk.scale.setScalar(1.14)
  const switchLamp = { object: banker, label: 'Turn off the lamp', action: 'lamp' }
  targets.push(
    switchLamp,
    { object: computer, label: 'Use the computer', action: 'computer' },
    { object: bell, label: 'Ring the bell', action: 'bell' },
  )
  pool(4.04, 1.96, 3.78, 2.52)
  const deskLight = light(3.27, 1.5, 1.76, 1.25, 2.2, '#ffcc7a', 0.78)
  function toggleLamp() {
    const on = !bulb.visible
    bulb.visible = on
    deskLight.intensity = on ? 1.25 : 0
    deskLight.children[0].visible = on
    switchLamp.label = on ? 'Turn off the lamp' : 'Turn on the lamp'
    return on
  }
  light(5.25, 3.94, 1.1, 4.4, 4.6, '#ffbc60')
  function stacks(x, z, angle, count, span, rows = 8) {
    const dx = Math.round(Math.cos(angle)), dz = -Math.round(Math.sin(angle))
    function rail(u, y, v, length, h, depth, m) {
      box(x + dx * u - dz * v, y, z + dz * u + dx * v,
        dx ? length : depth, h, dx ? depth : length, m)
    }
    const width = span / count
    fixtures.push([x, z, span, 0.34, angle])
    pool(x, z, dx ? span * 1.5 : 1.8, dx ? 1.8 : span * 1.5, 0x110805, 0.75)
    const top = 0.16 + rows * 0.414
    rail(0, top / 2, -0.12, span, top, 0.23, dark)
    rail(0, 0.08, 0, span, 0.16, 0.36, wood)
    rail(0, top + 0.04, 0, span + 0.08, 0.086, 0.44, casewood)
    rail(0, top + 0.092, 0, span + 0.1, 0.014, 0.46, casewood)
    for (let i = 0; i <= count; i++) {
      const u = i * width - span / 2
      rail(u, top / 2, 0, 0.051, top, 0.345, stile)
      rail(u, top / 2, 0.17, 0.043, top, 0.015, stile)
    }
    for (let r = 0; r < rows; r++) {
      const y = 0.16 + r * 0.414
      rail(0, y, 0, span, 0.034, 0.294, casewood)
      rail(0, y + 0.012, 0.15, span, 0.007, 0.014, wood)
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) * width - span / 2
        shelf(x + dx * u, y + 0.207, z + dz * u, width - 0.038, 0.396, angle)
      }
    }
  }
  const rack = interior({ add, box, plane, pool, halo, light, stacks, wood, trim, dark, post, gold, brick })
  function openStacks(sections, invalidate) {
    return backRoom(scene, sections, invalidate, {
      jacket, edge, woodwork, boxGeo, wood, trim, dark, post, casewood, stile, gold, glowMap,
    })
  }
  carpet(scene, fixtures)
  finish()
  finishBoxes()
  return { arrange, shelfHeight, rack, eyes, forward, targets, volumes, openStacks,
    windowPane: win.pane, update: win.update, toggleLamp, chain, bell, returns }
}
