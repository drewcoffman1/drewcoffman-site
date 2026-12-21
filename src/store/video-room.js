import { storefront } from './video-window.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { painted, rand } from './textures.js'
import { counter } from './video-counter.js'
import { gameStore } from './video-gate.js'
import { television } from './video-tv.js'
import { quotations, fascia, category, backdrop, sleeve, ticket, tvProgram } from './video-art.js'

const pi = Math.PI
const ink = 0x18152b,
  purple = 0x502582,
  steel = 0x756f85
const basic = (opts) => new T.MeshBasicMaterial(opts)
function place(parent, obj, x = 0, y = 0, z = 0, angle = 0) {
  obj.position.set(x, y, z)
  obj.rotation.y = angle
  parent.add(obj)
  return obj
}
function surface(parent, map, x, y, z, w, h, color = 0xffffff) {
  const plane = new T.Mesh(new T.PlaneGeometry(w, h), basic({ map, color }))
  return place(parent, plane, x, y, z)
}

// Batch the fixed fixtures by finish. Keep each case independent for picking.
function fixtures(parent) {
  const batches = new Map()
  const solid = new T.MeshLambertMaterial({ vertexColors: true })
  const lit = basic({ vertexColors: true })
  function part(g, x, y, z, color, mat) {
    const rgb = new T.Color(color),
      array = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < array.length; i += 3) rgb.toArray(array, i)
    g.setAttribute('color', new T.BufferAttribute(array, 3))
    if (!batches.has(mat)) batches.set(mat, [])
    batches.get(mat).push(g.translate(x, y, z))
  }
  function box(x, y, z, w, h, d, color, light = false) {
    part(new T.BoxGeometry(w, h, d), x, y, z, color, light ? lit : solid)
  }
  function finish() {
    for (const [mat, geos] of batches) parent.add(new T.Mesh(mergeGeometries(geos), mat))
    batches.clear()
  }
  return { box, finish }
}

function roomShell(scene, images, brand) {
  const pattern = painted(
    1024,
    1024,
    (c, w, h) => {
      c.fillStyle = '#57545b'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 150000; i++) {
        c.fillStyle = rand() < 0.5 ? '#fffadd1f' : '#14111a40'
        c.fillRect(rand() * w, rand() * h, rand() * 3, rand() * 3)
      }
      c.strokeStyle = '#100f171c'
      c.lineWidth = 2
      for (let x = 0; x < 1024; x += 256)
        for (let y = 0; y < 1024; y += 256) c.strokeRect(x, y, 256, 256)
    },
    22,
  )
  pattern.wrapS = pattern.wrapT = T.RepeatWrapping
  pattern.repeat.set(16 / 3, 18 / 3)
  const floor = new T.PlaneGeometry(16, 18, 120, 120).rotateX(-pi / 2)
  const colors = []
  const position = floor.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      z = position.getZ(i)
    const edge = Math.min(8 - Math.abs(x), 9 - Math.abs(z))
    const t = 0.95 + 0.14 * Math.cos(x * 1.8) * Math.cos(z * 1.8)
    const light = Math.max(0.09, Math.min(1, (edge - 0.15) * 0.85)) * t
    colors.push(light, light * 0.94, light)
  }
  floor.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  place(scene, new T.Mesh(floor, basic({ map: pattern, vertexColors: true })), 0, 0, 3.5)
  const shade = painted(256, 256, (c) => {
    c.filter = 'blur(16px)'
    c.fillStyle = '#060019'
    c.fillRect(33, 33, 190, 190)
  })
  function shadow(parent, x, z, w, d) {
    const s = surface(parent, shade, x, 0.007, z, w * 1.38, d * 1.7)
    s.rotation.x = -pi / 2
    Object.assign(s.material, { transparent: true, depthWrite: false, opacity: 0.9 })
  }
  const rug = painted(
    1024,
    508,
    (c, w, h) => {
      c.drawImage(brand, 0, 0, w, h)
      c.fillStyle = '#12102e4a'
      c.fillRect(0, 0, w, h)
    },
    86,
  )
  const mat = surface(scene, rug, 0, 0.011, 2.12, 2.35, 1.17)
  mat.rotation.x = -pi / 2
  const tiles = painted(
    512,
    512,
    (c, w, h) => {
      c.fillStyle = '#e5e2da'
      c.fillRect(0, 0, w, h)
      for (let x = 0; x < 512; x += 256)
        for (let y = 0; y < 512; y += 128) {
          c.fillStyle = ['#b4ab9e', '#bfb8ab', '#bcb2a4'][Math.floor(rand() * 3)]
          c.fillRect(x + 2, y + 2, 252, 124)
          c.strokeStyle = '#3e364b'
          c.strokeRect(x + 2, y + 2, 252, 124)
        }
    },
    22,
  )
  tiles.wrapS = tiles.wrapT = T.RepeatWrapping
  tiles.repeat.set(6, 6)
  const roof = surface(scene, tiles, 0, 5.32, 3.5, 16, 18)
  roof.rotation.x = pi / 2
  const ceiling = fixtures(scene)
  const lamp = painted(256, 128, (c, w, h) => {
    c.fillStyle = '#fcfff5'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#cbc6d550'
    for (let y = 0; y < 128; y += 8) c.fillRect(0, y, w, 1)
    for (let x = 0; x < 256; x += 8) c.fillRect(x, 0, 1, h)
  })
  for (let x = -6; x < 8; x += 8 / 3)
    for (let z = -3.83; z < 11; z += 8 / 3) {
      ceiling.box(x, 5.26, z, 1.35, 0.095, 0.68, steel)
      const p = surface(scene, lamp, x, 5.206, z, 1.28, 0.61)
      p.rotation.x = pi / 2
    }
  ceiling.finish()
  const mural = quotations(),
    rows = backdrop(images)
  const departments = [
    'PREMIERES',
    'COMEDY',
    'DRAMA',
    'SCI-FI',
    'NEW RELEASES',
    'ACTION',
    'THRILLERS',
    'FAMILY',
  ]
  const signs = departments.map(category)
  function stock(parent, f, x, width, height, sign, offset) {
    f.box(x, height / 2, 0, width, height, 0.38, ink)
    const map = rows.clone()
    map.wrapS = T.RepeatWrapping
    map.repeat.x = width / 4.9
    map.offset.x = offset / 16
    surface(parent, map, x, height / 2, 0.193, width - 0.075, height - 0.12, 0xb6abcb)
    for (let i = 0; i < 6; i++)
      f.box(x, 0.065 + ((height - 0.13) * i) / 5, 0.211, width, 0.036, 0.12, 0x333044)
    for (let side of [-1, 1])
      f.box(x + side * (width / 2 - 0.024), height / 2, 0.035, 0.05, height, 0.51, 0x342647)
    const h = width * 0.137
    f.box(x, height + h / 2, 0.04, width, h, 0.36, purple)
    surface(parent, sign, x, height + h / 2, 0.225, width - 0.04, h - 0.02)
  }
  for (const i of [0, 1, 3]) {
    const wall = place(
      scene,
      new T.Group(),
      -8 * Math.sin((i * pi) / 2),
      0,
      2.5 - 8 * Math.cos((i * pi) / 2),
      (i * pi) / 2,
    )
    const f = fixtures(wall)
    f.box(0, 2.65, -0.08, 16, 5.35, 0.15, purple)
    const skylineBand = surface(wall, mural, 0, 3.93, 0.014, 16, 2.12)
    skylineBand.material.color.setHex(0xfff8ff)
    f.box(0, 5.13, 0.11, 16, 0.25, 0.25, 0x6c558e)
    f.box(0, 2.8, 0.1, 16, 0.22, 0.3, 0x796198)
    f.box(0, 2.875, 0.28, 16, 0.02, 0.02, 0xddbd76)
    for (let j = 0; j < 5; j++)
      stock(wall, f, (j - 2) * 3.03, 3.02, 2.26, signs[(j + 3 * i) % signs.length], i * 4 + j * 7)
    f.finish()
  }
  // Low double-sided rental aisles leave clear sight lines to the counter.
  for (let side of [-1, 1])
    for (let row = 0; row < 2; row++) {
      const aisle = place(
        scene,
        new T.Group(),
        side * (row ? 2.5 : 5.35),
        0,
        -2.55,
        (side * pi) / 2,
      )
      for (let j = 0; j < 2; j++) {
        const half = place(aisle, new T.Group(), 0, 0, 0, j * pi)
        const f = fixtures(half)
        stock(half, f, 0, 3.66, 1.42, signs[row * 2 + j + (side > 0 ? 4 : 0)], row + j + 3)
        // Face-out one-sheet at the end of each aisle.
        const panel = place(half, new T.Group(), 1.85, 0.94, 0, pi / 2)
        surface(panel, imagesToMap(images[4 + row + (side > 0 ? 2 : 0)]), 0, 0.07, 0, 0.5, 0.76)
        f.finish()
      }
      shadow(aisle, 0, 0, 3.85, 1)
    }
  return shadow
}
function imagesToMap(image) {
  const map = new T.Texture(image)
  map.colorSpace = T.SRGBColorSpace
  map.needsUpdate = true
  return map
}

export function buildRoom(scene, movies, brand, gameLogo, invalidate) {
  scene.background = new T.Color(0x241635)
  scene.fog = new T.FogExp2(0x2b1350, 0.039)
  scene.add(new T.HemisphereLight(0xfffaff, 0xaba0d9, 1.85))
  place(scene, new T.DirectionalLight(0xfff3dc, 1.4), 1, 6, 5)
  const shadow = roomShell(
    scene,
    movies.map((m) => m.img),
    brand,
  )
  place(scene, storefront(), -7.47, 0, 3.15, pi / 2)
  const targets = [],
    cases = [],
    stock = movies.map((m) => sleeve(m.img))
  const caseGeo = new RoundedBoxGeometry(0.456, 0.676, 0.096, 1, 0.012)
  const plastic = new T.MeshPhongMaterial({ color: 0x151423, specular: 0x878290, shininess: 24 })
  const faceGeo = new T.PlaneGeometry(0.435, 0.645)
  const labels = movies.map((m, i) => ticket(m.badge, i + 1))
  const main = place(scene, new T.Group())
  const staff = place(scene, new T.Group(), 6.8, 0, 3.15, -pi / 2)
  const till = place(scene, new T.Group(), -5.95, 0, 3.15, pi / 2)
  const { group: games, sign: gate, demo } = gameStore(imagesToMap(gameLogo), invalidate)
  place(scene, games, 0, 0, 7.47, pi)
  for (const side of [-1, 1]) shadow(games, side * 3.08, 0.25, 2.04, 1.05)
  const origins = [till, main, staff, games]
  for (const obj of [gate, demo.screen, demo.pad])
    targets.push({ obj, parent: games, action: 'demo' })
  const picks = movies.map((m, i) => (m.badge ? i : null)).filter((i) => i !== null)
  const rows = Math.ceil(movies.length / 9),
    columns = Math.ceil(movies.length / rows)
  const staffRows = Math.max(3, Math.ceil(picks.length / 4))
  const step = 0.788
  function tape(parent, x, y, i) {
    const group = place(parent, new T.Group(), x, y + 0.353, 0.118)
    group.rotation.x = -0.078
    group.add(new T.Mesh(caseGeo, plastic))
    const cover = place(group, new T.Mesh(faceGeo, basic({ map: stock[i] })), 0, 0, 0.049)
    const item = { obj: cover, group, i, parent }
    targets.push(item)
    cases.push(item)
    surface(parent, labels[i], x, y - 0.047, 0.328, 0.334, 0.07)
  }
  function display(parent, n, width, label) {
    const f = fixtures(parent)
    const top = 0.27 + step * n
    shadow(parent, 0, 0, width + 0.2, 1.26)
    f.box(0, 0.11, 0, width - 0.17, 0.21, 0.6, ink)
    f.box(0, top / 2 + 0.1, -0.155, width, top - 0.17, 0.17, 0x19142c)
    const backing = painted(
      256,
      512,
      (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h)
        for (const [v, col] of [
          [0, '#070717'],
          [0.33, '#352753'],
          [0.82, '#261e42'],
          [1, '#060711'],
        ])
          g.addColorStop(v, col)
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        for (let i = 0; i < w; i += 12) {
          c.fillStyle = '#100d1e'
          c.fillRect(i, 0, 5, h)
          c.fillStyle = '#766387'
          c.fillRect(i + 4, 0, 1, h)
        }
      },
      7,
    )
    backing.wrapS = T.RepeatWrapping
    backing.repeat.x = width * 1.9
    for (let r = 0; r < n; r++)
      surface(parent, backing, 0, top - (r + 0.5) * step, -0.065, width, step)
    for (const s of [-1, 1]) {
      f.box(s * (width / 2 - 0.034), top / 2 + 0.085, 0, 0.08, top - 0.16, 0.64, 0x251938)
      f.box(s * (width / 2 - 0.034), top / 2 + 0.085, 0.331, 0.071, top - 0.16, 0.024, steel)
      f.box(s * (width / 2 - 0.034), top / 2 + 0.085, 0.348, 0.041, top - 0.16, 0.015, 0x291b46)
    }
    for (let row = 0; row <= n; row++) {
      const y = top - row * step
      f.box(0, y - 0.046, 0.02, width, 0.084, 0.6, ink)
      for (let x = -width / 2 + 0.06; x < width / 2; x += 0.049)
        f.box(x, y - 0.003, 0.022, 0.01, 0.016, 0.597, 0x534968)
      f.box(0, y + 0.006, 0.303, width, 0.018, 0.019, 0x554a6a)
      f.box(0, y - 0.044, 0.32, width, 0.067, 0.008, 0x27243a)
      if (row) {
        f.box(0, y + 0.035, 0.249, width, 0.021, 0.018, 0x0c091a)
        f.box(0, y + 0.044, 0.251, width, 0.006, 0.022, 0x82798e)
      }
    }
    f.box(0, 0.155, 0, width + 0.08, 0.066, 0.7, purple)
    f.box(0, 0.123, 0.354, width + 0.025, 0.042, 0.026, 0x191626)
    const height = ((width + 0.08) * 304) / 2048
    f.box(0, top + height / 2, 0, width + 0.14, height + 0.078, 0.706, ink)
    surface(parent, fascia(label, brand), 0, top + height / 2, 0.357, width + 0.085, height)
    f.box(0, top - 0.032, 0.36, width + 0.11, 0.018, 0.024, 0xe1b86e)
    f.box(0, top + height + 0.025, 0.36, width + 0.11, 0.024, 0.024, 0xedd39b)
    return { f, top, height: top + height + 0.08 }
  }
  const width = columns * 0.555 + 0.21
  const wall = display(main, rows, width, 'MOVIES OF 2026')
  for (let i = 0; i < movies.length; i++) {
    const row = Math.floor(i / columns),
      count = Math.min(columns, movies.length - row * columns)
    const x = ((i % columns) - (count - 1) / 2) * 0.555
    tape(main, x, wall.top - (row + 1) * step, i)
  }
  wall.f.finish()
  const fav = display(staff, staffRows, 4.65, 'STAFF PICKS')
  const { f } = fav
  const tv = television()
  const base = fav.top - 2 * step
  f.box(0, (fav.top + 0.1) / 2 - 0.04, 0.32, 1.98, fav.top - 0.17, 0.24, 0x161023)
  for (const s of [-1, 1])
    f.box(s * 0.982, (fav.top + 0.1) / 2 - 0.04, 0.33, 0.05, fav.top - 0.17, 0.88, 0x332154)
  f.box(0, base - 0.063, 0.427, 2, 0.109, 1.01, 0x312942)
  f.box(0, base - 0.12, 0.94, 2, 0.044, 0.03, 0xf0be56)
  place(staff, tv.group, 0, base - 0.008, 0.455).scale.setScalar(0.94)
  const screenMat = tv.screen.material
  // Keep all the cases on the shelf even if a new pick has no trailer yet.
  const reel = picks.filter((i) => movies[i].trailer)
  let program = 0
  function tune() {
    screenMat.map?.dispose()
    screenMat.map = tvProgram(movies[reel[program]])
    screenMat.needsUpdate = true
  }
  if (reel.length) {
    tune()
    targets.push(
      { obj: tv.screen, parent: staff, action: 'play' },
      { obj: tv.vcr, parent: staff, action: 'channel' },
    )
  } else {
    screenMat.color.setHex(0x090912)
  }
  surface(staff, imagesToMap(brand), 0, 0.595, 0.47, 1.46, 0.716)
  for (let j = 0; j < picks.length; j++) {
    const x = [-1.956, -1.389, 1.389, 1.956][j % 4]
    tape(staff, x, fav.top - (1 + Math.floor(j / 4)) * step, picks[j])
  }
  f.finish()
  const check = counter(brand, invalidate)
  till.add(check.group)
  shadow(till, 0, 0, 4.42, 1.7)
  targets.push(
    { obj: check.terminal, parent: till, action: 'computer' },
    { obj: check.scanner, parent: till, action: 'scan' },
  )
  const sign = fixtures(till)
  for (const side of [-1, 1]) sign.box(side * 1.55, 3.94, -0.59, 0.024, 2.7, 0.024, ink)
  sign.box(0, 2.54, -0.59, 4.24, 0.706, 0.17, ink)
  surface(till, fascia('CHECKOUT', brand), 0, 2.54, -0.5, 4.19, 0.622)
  sign.box(0, 2.88, -0.49, 4.24, 0.028, 0.022, 0xf1d779)
  sign.box(0, 2.2, -0.49, 4.24, 0.028, 0.022, 0xf1d779)
  sign.finish()
  scene.updateMatrixWorld(true)
  return {
    origins,
    cases,
    targets,
    demo,
    sizes: [
      [4.35, 2.95],
      [width + 0.2, wall.height],
      [4.9, fav.height],
      [6.78, 4.47],
    ],
    screen: tv.screen,
    computer: check,
    current: () => reel[program],
    channel(direction = 1) {
      program = (program + direction + reel.length) % reel.length
      tune()
    },
  }
}
