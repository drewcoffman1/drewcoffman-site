import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { painted } from './textures.js'

// A short attract-mode loop drawn in the style of a low-poly coastal racer.
function race(c, w, h, progress = 0) {
  const turn = Math.sin(progress * Math.PI * 2)
  function shape(color, ...points) {
    c.fillStyle = color
    c.beginPath()
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.closePath()
    c.fill()
  }
  function rect(color, ...xy) {
    c.fillStyle = color
    c.fillRect(...xy)
  }
  let sky = c.createLinearGradient(0, 0, 0, 245)
  sky.addColorStop(0, '#0966ce')
  sky.addColorStop(0.72, '#68defd')
  sky.addColorStop(1, '#ffeeb7')
  rect(sky, 0, 0, w, 245)
  for (let i = 0; i < 8; i++) {
    const x = ((i * 143) % 810) - 35,
      y = 55 + ((i * 51) % 105)
    shape(
      '#fffefa',
      x,
      y,
      x + 85,
      y - 8,
      x + 114,
      y - 22,
      x + 136,
      y - 21,
      x + 152,
      y - 10,
      x + 201,
      y,
    )
  }
  rect('#2bb9cd', 0, 245, w, 110)
  for (let i = 0; i < 11; i++) {
    const x = 65 * i,
      y = 170 + Math.cos(i * 1.8) * 49
    shape('#405695', x - 95, 245, x, y, x + 110, 245)
    shape('#628bc1', x - 95, 245, x, y, x + 26, 245)
  }
  for (let i = 0; i < 9; i++) rect('#70e7e8', 73 * i - 5, 248 + (i % 3) * 6, 76, 3)
  shape('#0e613c', 0, 136, 126, 177, 250, 252, 0, 400)
  shape('#91c538', 0, 179, 125, 233, 784, 328, 784, 576, 0, 576)
  // Perspective lane dividers and alternating rumble strips.
  function lane(t, fraction) {
    const center = 410 - (175 - 112 * turn) * Math.sin(Math.PI * t) + 5 * t
    return [center + (30 + 790 * t) * fraction, 249 + 330 * t]
  }
  const shift = (progress * 48) % 4
  for (let n = -4; n < 35; n++) {
    if (n + shift + 1 <= 0 || n + shift >= 35) continue
    const a = (Math.max(0, n + shift) / 35) ** 2,
      b = ((n + shift + 1) / 35) ** 2
    const strip = (col, l, r) =>
      shape(col, ...lane(a, l), ...lane(a, r), ...lane(b, r), ...lane(b, l))
    strip(n % 2 ? '#535c6c' : '#596171', -1, 1)
    for (const d of [-1, 1]) {
      strip(n % 2 ? '#f63720' : '#faf9f0', d * 0.94, d)
      strip('#fff4d8', d * 0.88, d * 0.9)
      if ((n + 4) % 4 < 2) strip('#faf8dd', d * 0.31, d * 0.34)
    }
    if (n % 2) {
      const [x, y] = lane(a, 1)
      c.save()
      c.translate(x, y)
      const s = a * 3 + 0.12
      c.scale(s, s)
      rect('#dbe0e5', 14, -58, 5, 59)
      rect('#252432', -2, -55, 43, 36)
      shape('#ffed36', 1, -38, 16, -53, 31, -53, 16, -38, 31, -22, 16, -22)
      c.restore()
    }
  }
  // Fan palms on the verge.
  for (const [x, y, s] of [
    [140, 244, 0.57],
    [45, 288, 1],
    [604, 270, 0.72],
    [712, 282, 1.15],
  ]) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    shape('#814628', -7, 0, 4, -128, 9, -128, 7, 0)
    c.translate(6, -128)
    for (let j = 0; j < 7; j++) {
      c.rotate((Math.PI * 2) / 7)
      shape(j % 2 ? '#0c6237' : '#339522', 0, 0, 35, -18, 57, -9, 82, 30, 42, 4)
    }
    c.restore()
  }
  // Rear three-quarter silhouette with two circular taillights.
  c.save()
  c.translate(65 * turn, Math.sin(progress * Math.PI * 54) * 1.6)
  shape('#1b263d', 235, 480, 263, 410, 542, 398, 569, 465, 484, 495, 295, 500)
  for (const x of [279, 453]) rect('#121328', x, 419, 44, 67)
  shape('#a81f17', 255, 454, 270, 376, 318, 324, 437, 324, 489, 369, 509, 473, 273, 473)
  shape('#ff481c', 254, 430, 270, 376, 317, 322, 437, 322, 484, 374, 505, 425, 496, 446, 267, 446)
  shape('#fc9e44', 271, 373, 310, 328, 328, 321, 424, 321, 447, 333, 476, 370)
  shape('#192b49', 290, 371, 320, 331, 433, 331, 467, 371)
  shape('#497297', 290, 371, 320, 331, 384, 331, 319, 371)
  rect('#37152a', 270, 400, 219, 28)
  for (const x of [292, 322, 439, 469]) {
    c.fillStyle = '#ff4332'
    c.beginPath()
    c.arc(x, 413, 11, 0, Math.PI * 2)
    c.fill()
    rect('#ffe46e', x - 6, 408, 12, 4)
  }
  rect('#343148', 278, 454, 199, 13)
  rect('#fff8db', 356, 420, 52, 21)
  for (const x of [314, 443]) rect('#181328', x, 373, 8, 19)
  rect('#4b1723', 257, 364, 256, 12)
  rect('#ff5926', 257, 362, 256, 5)
  c.restore()
  shape('#17204bca', 0, 24, 228, 24, 209, 85, 0, 85)
  shape('#14204bde', 553, 442, 768, 442, 768, 513, 528, 513)
  c.font = 'italic 900 43px Arial'
  c.fillStyle = '#fff8cf'
  c.fillText('LAP 1/3', 35, 70)
  c.fillText(String(Math.round(138 + turn * 14)), 561, 496)
  c.font = 'italic 900 25px Arial'
  c.fillText('MPH', 652, 496)
  for (let i = 0; i < 16; i++) rect(i < 12 ? '#a6ff1c' : '#fe391c', 543 + 11 * i, 450, 8, 8)
  c.font = 'italic bold 33px Arial'
  c.fillText('02 / 08', 605, 66)
  for (let y = 0; y < h; y += 4) rect('#17132834', 0, y, w, 1.7)
  const shade = c.createRadialGradient(364, 277, 160, 384, 288, 490)
  shade.addColorStop(0, '#fffbe000')
  shade.addColorStop(0.8, '#121d3945')
  shade.addColorStop(1, '#141429a6')
  rect(shade, 0, 0, w, h)
  shape('#ffffff25', 0, 0, 370, 0, 300, 32, 0, 149)
}

export function kiosk() {
  const group = new T.Group(),
    pad = new T.Group()
  group.add(pad)
  const silver = 0xc8cbd0,
    black = 0x17171d,
    steel = 0x707377
  const plastic = new T.MeshPhongMaterial({ vertexColors: true, shininess: 31, specular: 0x232329 })
  const shapes = []
  function add(geometry, color, x = 0, y = 0, z = 0) {
    const geo = geometry.index ? geometry.toNonIndexed() : geometry
    const rgb = new Float32Array(geo.attributes.position.count * 3)
    const tint = new T.Color(color)
    for (let i = 0; i < rgb.length; i += 3) tint.toArray(rgb, i)
    geo.setAttribute('color', new T.BufferAttribute(rgb, 3))
    shapes.push(geo.translate(x, y, z))
  }
  function box(color, x, y, z, w, h, d, r) {
    add(r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), color, x, y, z)
  }
  function cyl(color, x, y, z, r, h, front = false, sides = 48) {
    const g = new T.CylinderGeometry(r, r, h, sides)
    if (front) g.rotateX(Math.PI / 2)
    add(g, color, x, y, z)
  }
  function wire(points, r = 0.008) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    add(new T.TubeGeometry(curve, 32, r, 6), black)
  }
  function finish(parent) {
    parent.add(new T.Mesh(mergeGeometries(shapes), plastic))
    shapes.length = 0
  }
  function label(map, x, y, z, w, h) {
    const panel = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    panel.position.set(x, y, z)
    group.add(panel)
    return panel
  }

  // Weighted pedestal and bolted steel plinth.
  const occlusion = painted(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 18, 128, 128, 128)
    g.addColorStop(0, '#0a0516de')
    g.addColorStop(0.4, '#0a05167a')
    g.addColorStop(1, '#0a051600')
    c.fillStyle = g
    c.fillRect(0, 0, 256, 256)
  })
  function shadow(x, y, z, w, d) {
    const plate = label(occlusion, x, y, z, w, d)
    plate.rotation.x = -Math.PI / 2
    plate.material.transparent = true
    plate.material.depthWrite = false
  }
  shadow(0, 0.006, 0, 2.7, 2.46)
  cyl(black, 0, 0.019, 0, 0.423, 0.038)
  cyl(silver, 0, 0.044, 0, 0.412, 0.019)
  cyl(steel, 0, 0.067, 0, 0.205, 0.04)
  cyl(silver, 0, 0.354, 0, 0.168, 0.59)
  cyl(black, 0, 0.633, 0, 0.31, 0.058)
  for (let i = 0; i < 12; i++)
    cyl(
      steel,
      0.356 * Math.sin((i * Math.PI) / 6),
      0.059,
      0.356 * Math.cos((i * Math.PI) / 6),
      0.014,
      0.011,
      false,
      6,
    )
  for (const y of [0.667, 1.022]) {
    cyl(black, 0, y, 0, 0.852, 0.057, false, 80)
    cyl(steel, 0, y - 0.018, 0, 0.854, 0.005, false, 80)
  }
  const mesh = painted(
    1024,
    256,
    (c, w, h) => {
      c.fillStyle = '#666867'
      c.fillRect(0, 0, w, h)
      for (let j = 0; j < 32; j++)
        for (let i = 0; i < 128; i++) {
          const x = i * 8 + (j % 2) * 4
          c.fillStyle = '#a8a9a6'
          c.fillRect(x, j * 8 + 1, 4, 5)
          c.fillStyle = '#1f2025'
          c.fillRect(x, j * 8, 4, 5)
        }
    },
    8,
  )
  mesh.wrapS = T.RepeatWrapping
  mesh.repeat.x = 4
  group.add(
    new T.Mesh(
      new T.CylinderGeometry(0.823, 0.823, 0.328, 96, 1, true).translate(0, 0.841, 0),
      new T.MeshLambertMaterial({ map: mesh }),
    ),
  )
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * (i + 0.5)) / 6
    const x = Math.sin(a),
      z = Math.cos(a)
    cyl(black, 0.819 * x, 0.84, 0.819 * z, 0.016, 0.322)
    for (const y of [0.709, 0.978])
      add(new T.SphereGeometry(0.009, 8, 6), silver, 0.835 * x, y, 0.835 * z)
  }
  const sticker = painted(
    480,
    224,
    (c, w, h) => {
      c.fillStyle = '#201c20'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#a6d72f'
      c.fillRect(5, 5, w - 10, h - 10)
      c.textAlign = 'center'
      c.fillStyle = '#121414'
      c.font = 'italic 1000 94px Arial'
      c.fillText('PLAY ANY', w / 2, 96, w - 40)
      c.font = 'italic 1000 126px Arial'
      c.fillText('GAME', w / 2, 200, w - 30)
    },
    12,
  )
  group.add(
    new T.Mesh(
      new T.CylinderGeometry(0.826, 0.826, 0.182, 22, 1, true, -0.234, 0.468).translate(
        0,
        0.844,
        0,
      ),
      new T.MeshBasicMaterial({ map: sticker }),
    ),
  )
  wire([
    [-0.53, 1.05, 0.48],
    [-0.68, 0.86, 0.65],
    [-0.51, 0.37, 0.68],
    [-0.31, 0.27, 0.66],
    [-0.26, 0.66, 0.58],
  ])
  wire([
    [0.38, 0.69, 0.56],
    [0.42, 0.42, 0.63],
    [0.62, 0.36, 0.63],
    [0.69, 0.69, 0.52],
  ])
  wire(
    [
      [0.4, 0.65, -0.33],
      [0.27, 0.42, -0.24],
      [0.142, 0.17, 0],
    ],
    0.012,
  )

  // Silver cabinet with folded black air vents, convex glass and speaker grilles.
  shadow(0, 1.051, -0.07, 1.6, 1.34)
  box(steel, 0, 1.5, -0.261, 0.87, 0.751, 0.51, 0.09)
  box(black, 0, 1.507, -0.015, 1.039, 0.835, 0.28, 0.058)
  box(silver, 0, 1.504, 0.114, 1.08, 0.86, 0.265, 0.038)
  box(steel, 0, 1.55, 0.246, 0.906, 0.696, 0.045, 0.017)
  box(black, 0, 1.55, 0.265, 0.881, 0.668, 0.033, 0.016)
  const grill = painted(72, 640, (c, w, h) => {
    c.fillStyle = '#c2c4c6'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#646268'
    for (let i = 2; i < h; i += 6) c.fillRect(0, i, w, 3)
  })
  for (const sign of [-1, 1]) {
    box(black, sign * 0.391, 1.066, 0, 0.168, 0.031, 0.43, 0.009)
    for (let i = 0; i < 10; i++)
      box(black, sign * 0.436, 1.598 + 0.019 * i, -0.252, 0.004, 0.008, 0.19)
    label(grill, sign * 0.49, 1.54, 0.248, 0.058, 0.605)
  }
  box(steel, 0, 1.144, 0.247, 0.833, 0.07, 0.012, 0.005)
  for (let i = 0; i < 5; i++)
    box(silver, -0.33 + 0.048 * i, 1.146, 0.257, 0.034, 0.02, 0.012, 0.003)
  for (const [i, color] of [0xefeaea, 0xe9d528, 0xd44141].entries())
    cyl(color, 0.129 + i * 0.048, 1.144, 0.258, 0.016, 0.013, true)
  cyl(black, 0.356, 1.144, 0.255, 0.026, 0.014, true)
  cyl(0xb9ff71, 0.304, 1.144, 0.255, 0.007, 0.012, true)
  const screen = label(painted(768, 576, race, 9), 0, 1.55, 0.284, 0.84, 0.63)
  screen.geometry = new T.PlaneGeometry(0.84, 0.63, 24, 18)
  const p = screen.geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / 0.42,
      v = p.getY(i) / 0.315
    p.setXYZ(
      i,
      0.42 * u * (1 - 0.02 * v * v),
      0.315 * v * (1 - 0.02 * u * u),
      0.019 * (1 - 0.5 * (u * u + v * v)),
    )
  }

  // The pad sits tilted in the cradle with its cable tethered to the cabinet.
  box(black, 0, 1.085, 0.638, 0.274, 0.071, 0.22, 0.022)
  shadow(0, 1.053, 0.59, 0.59, 0.44)
  wire(
    [
      [0, 1.226, 0.625],
      [-0.05, 1.235, 0.55],
      [-0.158, 1.105, 0.49],
      [-0.19, 1.055, 0.43],
      [-0.39, 1.059, 0.374],
      [-0.498, 1.057, 0.228],
      [-0.51, 1.066, 0.024],
    ],
    0.007,
  )
  finish(group)

  pad.position.set(0, 1.167, 0.694)
  pad.rotation.x = -0.72
  const violet = 0x4a40ab,
    deep = 0x271c70
  function oval(color, x, y, z, rx, ry, rz, rotation = 0) {
    const shape = new T.SphereGeometry(1, 24, 12).scale(rx, ry, rz).rotateZ(rotation)
    add(shape, color, x, y, z)
  }
  box(violet, 0, 0.04, 0, 0.273, 0.126, 0.093, 0.04)
  for (const side of [-1, 1]) {
    oval(violet, 0.154 * side, -0.037, -0.005, 0.059, 0.142, 0.059, side * 0.296)
    oval(violet, 0.133 * side, 0.034, 0.006, 0.095, 0.09, 0.059)
    oval(violet, 0.063 * side, -0.036, 0.025, 0.064, 0.065, 0.056)
    oval(steel, 0.153 * side, 0.116, -0.004, 0.045, 0.018, 0.033)
  }
  function stick(x, y, color, size) {
    cyl(deep, x, y, 0.059, 0.048, 0.022, true, 8)
    cyl(black, x, y, 0.072, 0.039, 0.01, true)
    cyl(color, x, y, 0.088, 0.016, 0.032, true)
    cyl(color, x, y, 0.104, size, 0.014, true)
    add(new T.TorusGeometry(size * 0.72, 0.0018, 5, 24), color, x, y, 0.112)
  }
  stick(-0.134, 0.048, 0xbbbdc5, 0.033)
  stick(0.067, -0.047, 0xffc718, 0.025)
  cyl(deep, -0.065, -0.046, 0.077, 0.042, 0.013, true)
  box(steel, -0.065, -0.046, 0.09, 0.066, 0.022, 0.015, 0.004)
  box(steel, -0.065, -0.046, 0.09, 0.022, 0.066, 0.015, 0.004)
  cyl(deep, 0.132, 0.051, 0.062, 0.04, 0.015, true)
  cyl(0x0ed798, 0.132, 0.051, 0.076, 0.032, 0.015, true)
  cyl(0xf3322c, 0.074, 0.034, 0.066, 0.021, 0.02, true)
  oval(0xc9cacf, 0.131, 0.101, 0.056, 0.031, 0.013, 0.016)
  oval(0xc9cacf, 0.186, 0.052, 0.054, 0.013, 0.03, 0.015, -0.12)
  cyl(0xbcbcc8, 0, 0.021, 0.049, 0.013, 0.012, true)
  finish(pad)
  function draw(progress) {
    const map = screen.material.map
    const canvas = map.image
    race(canvas.getContext('2d'), canvas.width, canvas.height, progress)
    map.needsUpdate = true
  }
  return { group, screen, pad, draw }
}
