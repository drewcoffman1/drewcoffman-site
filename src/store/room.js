import * as T from 'three'
import { brickwork, interior } from './interior.js'
import { shelfArt } from './shelfart.js'
import { winterWindow } from './window.js'
import * as props from './props.js'
import {
  surface,
  painted,
  plaque,
  rug,
  rand,
  clockFace,
} from './textures.js'

export function furnish(scene, books) {
  const targets = [],
    volumes = []
  const add = (object, x, y, z) => {
    scene.add(object)
    object.position.set(x, y, z)
    return object
  }
  const basic = (map) => new T.MeshBasicMaterial({ map })
  const lit = (map) => new T.MeshLambertMaterial({ map })
  const wood = lit(surface('#884421')),
    trim = lit(surface('#be7440')),
    post = lit(surface('#924a24', true)),
    dark = lit(surface('#4c2419')),
    gold = new T.MeshLambertMaterial({ color: '#e9a949' })
  const boxGeo = new T.BoxGeometry(),
    face = new T.PlaneGeometry()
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
  scene.fog = new T.FogExp2(0x432317, 0.024)
  scene.add(new T.HemisphereLight(0xffe8ce, 0xb67866, 1.06))
  add(new T.DirectionalLight(0xffdfc1, 1.08), -2, 6, 5)
  const carpet = painted(
    256,
    256,
    (c) => {
      c.fillStyle = '#1e5140'
      c.fillRect(0, 0, 256, 256)
    },
    42,
  )
  carpet.wrapS = carpet.wrapT = T.RepeatWrapping
  carpet.repeat.set(14, 15)
  plane(3.5, 0, 8, 24, 20, lit(carpet)).rotation.x = -Math.PI / 2
  plane(0, 0.008, 2.86, 6.3, 3.93, lit(rug())).rotation.x = -Math.PI / 2
  const brick = brickwork()
  const frontWall = add(new T.Mesh(new T.PlaneGeometry(18, 5.4), brick), 0, 2.7, -0.14)
  const uv = frontWall.geometry.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 18, uv.getY(i) * 5.4)
  box(0, 5.4, 3, 18, 0.2, 9, dark)
  for (let z = 0; z <= 7.5; z += 1.5) box(0, 5.15, z, 18, 0.28, 0.22, wood)
  for (let x of [-7, -3.4, 0, 3.4, 7]) box(x, 5.01, 3, 0.22, 0.28, 9, dark)
  // Opaline pendants above the aisle
  for (const x of [-1.06, 1.06]) {
    const z = 3.84
    box(x, 4.81, z, 0.018, 0.94, 0.018, gold)
    for (const [y, r1, r2, h, m] of [
      [4.46, 0.046, 0.185, 0.14, gold],
      [4.378, 0.185, 0.25, 0.04, dark],
      [4.26, 0.245, 0.14, 0.2, new T.MeshBasicMaterial({ color: '#ffda91' })],
      [4.14, 0.142, 0.06, 0.05, gold],
    ]) {
      add(new T.Mesh(new T.CylinderGeometry(r1, r2, h, 12), m), x, y, z)
    }
    light(x, 4.18, z + 0.19, 0.85, 2.5, '#ffcb76', 1.46)
  }
  box(-7.1, 2.65, 3.25, 0.2, 5.3, 8.6, wood)
  for (let z = 0; z < 7; z += 1.32)
    box(-6.97, 2.65, z, 0.15, 5.3, 0.18, trim)
  for (let y of [0.11, 0.97, 4.44, 4.55, 4.85])
    box(0, y, -0.04, 16, 0.09, 0.24, wood)
  for (let x = -7; x <= 7; x += 0.35)
    box(x, 0.51, -0.061, 0.34, 0.89, 0.08, post)
  const win = winterWindow(T)
  add(win.group, -4.74, 2.43, 0)
  // Draw the surrounding books in one batch. Each bay samples a different
  // part of the atlas, inset to prevent neighboring tiles bleeding into it.
  const vertices = [], coords = [], indices = []
  const recent = []
  function shelf(x, y, z, w, h, angle = 0) {
    const start = vertices.length / 3
    const display = rand() < 0.36
    let tile = display ? 20 + Math.floor(rand() * 12) : Math.floor(rand() * 20)
    while (recent.includes(tile)) tile = (tile + 5) % 32
    recent.push(tile)
    if (recent.length > 12) recent.shift()
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const offset = w * (u - 0.5)
      vertices.push(x + offset * Math.cos(angle), y + (v - 0.5) * h, z - offset * Math.sin(angle))
      coords.push(((tile % 4) * 512 + 3 + 506 * u) / 2048,
        ((7 - Math.floor(tile / 4)) * 256 + 3 + 250 * v) / 2048)
    }
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3)
  }
  function stack(x, y, w, h, z) {
    shelf(x, y, z, w, h)
    box(x, y - h / 2, z - 0.08, w, 0.06, 0.25, wood)
    box(x, y - h / 2 + 0.025, z + 0.055, w, 0.012, 0.025, trim)
  }
  function pilaster(x, h, z) {
    box(x, h / 2, z, 0.17, h, 0.17, post)
    for (let offset of [-0.057, 0.057])
      box(x + offset, h / 2, z + 0.09, 0.018, h, 0.018, trim)
    for (let y of [0.14, h - 0.15]) {
      box(x, y, z, 0.24, 0.23, 0.22, wood)
      for (let o of [-0.12, 0.12]) box(x, y + o, z, 0.255, 0.035, 0.24, trim)
    }
  }
  for (let x of [-6.52, -2.94, 2.94, 6.55]) {
    box(x, 2.2, 0.05, 0.98, 4.4, 0.32, dark)
    for (let i = 0; i < 9; i++) stack(x, 0.4 + i * 0.466, 0.91, 0.46, 0.24)
    pilaster(x - 0.48, 4.4, 0.26)
    pilaster(x + 0.48, 4.4, 0.26)
    box(x, 4.4, 0.21, 1.2, 0.12, 0.45, wood)
  }
  // The face-out display is sized from the year's archive.
  const rows = Math.ceil(books.length / 8),
    step = 2.69 / rows
  const backing = basic(
    painted(
      1024,
      256,
      (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, '#1c0b05')
        g.addColorStop(0.34, '#733818')
        g.addColorStop(0.9, '#45200f')
        g.addColorStop(1, '#100403')
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        for (let x = 0; x < w; x += 64) {
          c.fillStyle = '#12060066'
          c.fillRect(x, 0, 4, h)
        }
      },
      13,
    ),
  )
  box(0, 1.62, 0.04, 4.86, 3.24, 0.24, dark)
  for (let x of [-2.45, 2.45]) pilaster(x, 3.32, 0.44)
  for (let i = 0; i <= rows; i++) {
    const y = 0.49 + i * step
    box(0, y - 0.04, 0.34, 4.85, 0.09, 0.51, wood)
    box(0, y, 0.59, 4.8, 0.018, 0.032, trim)
    box(0, y - 0.062, 0.6, 4.81, 0.008, 0.01, gold)
    if (i < rows) plane(0, y + step / 2, 0.18, 4.8, step, backing)
  }
  for (let x of [-1.8, -0.6, 0.6, 1.8]) {
    box(x, 0.228, 0.39, 1.17, 0.34, 0.35, wood)
    box(x, 0.228, 0.58, 1.04, 0.24, 0.04, dark)
    box(x, 0.228, 0.603, 0.975, 0.197, 0.02, wood)
    box(x, 0.228, 0.626, 0.22, 0.059, 0.033, gold)
  }
  for (let [y, w, h, d, m] of [
    [0.04, 5.1, 0.085, 0.74, dark],
    [3.2, 5.11, 0.09, 0.7, trim],
    [3.29, 5.28, 0.12, 0.77, wood],
    [3.36, 5.4, 0.04, 0.8, trim],
  ])
    box(0, y, 0.32, w, h, d, m)
  box(0, 3.92, 0.09, 4.95, 1.16, 0.48, dark)
  box(0, 3.91, 0.34, 4.76, 1.02, 0.1, trim)
  plane(
    0,
    3.91,
    0.402,
    4.63,
    0.913,
    basic(plaque('The Books of 2026')),
  )
  for (let x of [-2.49, 2.49]) {
    box(x, 3.94, 0.44, 0.085, 0.76, 0.13, gold)
    box(x, 3.86, 0.59, 0.14, 0.1, 0.38, dark)
    box(
      x,
      4,
      0.72,
      0.185,
      0.34,
      0.185,
      new T.MeshBasicMaterial({ color: 0xffe5a5 }),
    )
    for (let y of [3.82, 4.18]) box(x, y, 0.72, 0.26, 0.06, 0.26, wood)
    light(x, 4, 0.94, 1.8, 2.65, '#ffb650', 1.48)
  }
  const loader = new T.TextureLoader()
  const edge = basic(
    painted(64, 128, (c, w, h) => {
      for (let j = 0; j < h; j++) {
        c.fillStyle = 'hsl(38 42% ' + (66 + rand() * 20) + '%)'
        c.fillRect(0, j, w, 1)
      }
    }),
  )
  const tags = ['Loved it', 'Life-Changing'].map((title, i) =>
    basic(
      painted(i ? 392 : 256, 80, (c, w, h) => {
        c.fillStyle = i ? '#ffce67' : '#fff4c8'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#6e2415'
        c.textAlign = 'center'
        c.font = 'bold italic 44px Georgia'
        c.fillText((i ? '★ ' : '♥ ') + title, w / 2, 54, w - 17)
      }),
    ),
  )
  books.forEach((book, i) => {
    const row = Math.floor(i / 8),
      count = Math.min(8, books.length - row * 8)
    const x = ((i % 8) - (count - 1) / 2) * 0.582,
      y = 0.5 + (rows - 1 - row) * step
    const width = Math.min(0.488, step * 0.54) * (0.956 + rand() * 0.062),
      height = width * 1.5
    const vol = add(new T.Group(), x, y + height / 2, 0.46)
    const image = loader.load(book.img.src)
    image.colorSpace = T.SRGBColorSpace
    image.anisotropy = 4
    const jacket = basic(image)
    const cover = new T.Mesh(boxGeo, [edge, dark, edge, edge, jacket, dark])
    cover.scale.set(width, height, 0.103)
    vol.add(cover)
    vol.rotation.x = -0.08
    volumes.push(vol)
    targets.push({ object: cover, label: book.title, index: i })
    if (book.badge) {
      const tag = plane(
        x + 0.026,
        y - 0.036,
        0.626,
        book.badge === '★' ? 0.49 : 0.32,
        0.1,
        tags[book.badge === '★' ? 1 : 0],
      )
      tag.rotation.z = (rand() - 0.5) * 0.18
      targets.push({ object: tag, label: book.title, index: i })
    }
  })
  if (books.length % 8 === 6) {
    for (let x of [-2.04, 2.04]) stack(x, 0.89, 0.53, 0.73, 0.36)
  }
  pool(0, 0.55, 10, 1.13)
  // Reading nook
  const chair = add(props.armchair(T), -4.22, 0, 3.58)
  chair.lookAt(-0.86, 0, 0.5)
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
  // Velvet stair runner, with brass rods at each riser
  for (let i = 0; i < 13; i++) {
    const x = 3.42 + i * 0.276,
      h = 0.2 * (i + 1)
    box(x, h / 2, 0.43, 0.28, h, 1, dark)
    box(x, h, 0.43, 0.31, 0.052, 1.08, trim)
    box(x, h + 0.032, 0.43, 0.31, 0.013, 0.57, dark)
    box(x + 0.115, h + 0.054, 0.43, 0.024, 0.022, 0.65, gold)
    box(x, h + 0.42, 0.89, 0.063, 0.86, 0.063, post)
    box(x, h + 0.65, 0.89, 0.088, 0.07, 0.085, trim)
  }
  box(5.06, 2.25, 0.89, 4.53, 0.12, 0.14, wood, 0.627)
  box(3.39, 0.64, 0.89, 0.18, 1.28, 0.175, wood)
  add(new T.Mesh(new T.SphereGeometry(0.13, 10, 8), gold), 3.39, 1.32, 0.89)
  const { desk, lamp: banker, bulb, computer, bell, returns } = props.desk(T)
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
    const on = !deskLight.visible
    deskLight.visible = bulb.visible = on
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
    pool(x, z, dx ? span * 1.5 : 1.8, dx ? 1.8 : span * 1.5, 0x110805, 0.75)
    const top = 0.26 + rows * 0.47
    rail(0, top / 2, -0.12, span, top, 0.23, dark)
    rail(0, 0.13, 0, span, 0.26, 0.36, wood)
    rail(0, top + 0.04, 0, span + 0.08, 0.16, 0.44, wood)
    rail(0, top + 0.13, 0, span + 0.1, 0.035, 0.48, trim)
    for (let i = 0; i <= count; i++) {
      const u = i * width - span / 2
      rail(u, top / 2, 0, 0.105, top, 0.32, post)
      rail(u, top / 2, 0.17, 0.038, top, 0.025, trim)
    }
    for (let r = 0; r < rows; r++) {
      const y = 0.26 + r * 0.47
      rail(0, y, 0, span, 0.055, 0.27, wood)
      rail(0, y + 0.02, 0.14, span, 0.012, 0.015, trim)
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) * width - span / 2
        shelf(x + dx * u, y + 0.24, z + dz * u, width - 0.08, 0.45, angle)
      }
    }
  }
  const rack = interior({ add, box, plane, pool, halo, light, stacks, wood, trim, dark, post, gold, brick })
  const bays = new T.BufferGeometry()
  bays.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  bays.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
  bays.setIndex(indices)
  bays.computeVertexNormals()
  scene.add(new T.Mesh(bays, lit(shelfArt())))
  for (let [m, matrices] of batches) {
    const mesh = new T.InstancedMesh(boxGeo, m, matrices.length)
    matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix))
    scene.add(mesh)
  }
  return { rack, eyes, forward, targets, volumes, update: win.update, toggleLamp, bell, returns }
}
