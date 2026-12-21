import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { painted } from './textures.js'

function star(c, x, y, r) {
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const t = (i * 0.2 - 0.5) * Math.PI
    const d = r * (i % 2 ? 0.44 : 1)
    c.lineTo(x + d * Math.cos(t), y + d * Math.sin(t))
  }
  c.closePath()
  c.fill()
}

function fascia(c, w, h, brand) {
  c.fillStyle = '#37265c'
  c.fillRect(0, 0, w, h)
  for (let k = 0; k < 4; k++) {
    c.fillStyle = ['#8665a4', '#ab99c3', '#ddbc65', '#b59348'][k]
    c.fillRect(0, 167 + k * 22, w, 19)
  }
  c.fillStyle = '#221b44'
  c.fillRect(w / 2 - 435, 0, 870, h)
  c.drawImage(brand, w / 2 - 394, 11, 788, 388)
}

function display(c, w, h) {
  const bg = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.59)
  bg.addColorStop(0, '#184132')
  bg.addColorStop(1, '#020d11')
  c.fillStyle = bg
  c.fillRect(0, 0, w, h)
  c.strokeStyle = c.fillStyle = c.shadowColor = '#81f2a3'
  c.shadowBlur = 7
  c.font = 'bold 28px monospace'
  c.fillText('H V   /   STORE 0111', 57, 77)
  c.fillText('11:11', w - 145, 77)
  c.strokeRect(59, 100, w - 118, 1)
  c.textAlign = 'center'
  c.font = 'bold 42px monospace'
  c.fillText('MOVIE CATALOG', w / 2, 212)
  c.font = 'bold 26px monospace'
  c.fillText('★   2 0 2 6   ★', w / 2, 161)
  c.fillRect(135, 254, w - 270, 52)
  c.fillStyle = '#0a2723'
  c.shadowBlur = 0
  c.fillText('> BROWSE TITLES', w / 2, 289)
  c.strokeRect(59, 376, w - 118, 1)
  c.fillStyle = '#80f6ac'
  c.fillText('HOLLYWOOD VIDEO   /   POS 4.1', w / 2, 425)
  c.fillStyle = '#031f144d'
  for (let i = 0; i < h; i += 4) c.fillRect(0, i, w, 1.5)
  const sheen = c.createLinearGradient(0, 0, 0, 145)
  sheen.addColorStop(0, '#bbd8ff42')
  sheen.addColorStop(1, '#bbd8ff00')
  c.fillStyle = sheen
  c.fillRect(0, 0, w, 145)
}

function packaging(c) {
  const labels = [
    ['STAR POP', '#f01a27', '#ffe43e'],
    ['COSMIC', '#234fd8', '#ffffff'],
    ['SOUR BITES', '#7ac835', '#feffc0'],
    ['MILK CHOC', '#613424', '#fffad4'],
    ['CARAMELS', '#e6651a', '#ffebaf'],
    ['JELLY BEANS', '#aa145e', '#fff2cf'],
  ]
  labels.forEach(([title, base, ink], i) => {
    c.save()
    c.translate(0, 128 * i)
    c.fillStyle = base
    c.fillRect(0, 0, 512, 128)
    c.fillStyle = '#ffffff29'
    for (let j = 20; j < 530; j += 71) star(c, j, 16 + (j % 90), 36)
    c.font = 'italic 900 82px "Arial Black",Arial,sans-serif'
    c.textAlign = 'center'
    c.lineWidth = 12
    c.strokeStyle = '#331542'
    c.strokeText(title, 252, 94, 455)
    c.fillStyle = ink
    c.fillText(title, 252, 94, 455)
    c.restore()
  })
  c.fillStyle = '#fffce4'
  c.fillRect(0, 768, 512, 256)
  c.fillStyle = '#311449'
  c.font = 'bold 59px Arial'
  c.fillText('REWIND', 22, 857)
  c.font = 'italic bold 47px Arial'
  c.fillText('HOLLYWOOD VIDEO', 16, 1004)
  for (let i = 312; i < 490; i += 7) c.fillRect(i, 790, (i % 5) + 1, 79)
}

// Separate static batches for the counter and each interactive prop.
export function counter(brand) {
  const group = new T.Group(),
    terminal = new T.Group(),
    scanner = new T.Group()
  group.add(terminal, scanner)
  group.name = 'Checkout'
  terminal.name = 'Movie catalog'
  scanner.name = 'Barcode scanner'
  const batches = new Map()
  const matte = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x18151d, shininess: 22 })
  const lit = new T.MeshBasicMaterial({ vertexColors: true })
  const graphic = (w, h, fn) =>
    new T.MeshBasicMaterial({ map: painted(w, h, fn, 8), vertexColors: true })
  const labels = graphic(512, 1024, packaging)
  const shade = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    map: painted(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, '#070318b8')
      g.addColorStop(0.55, '#07031859')
      g.addColorStop(1, '#07031800')
      c.fillStyle = g
      c.fillRect(0, 0, 128, 128)
    }),
  })
  let part = group
  function add(geo, x, y, z, tint, mat = matte) {
    const col = new T.Color(tint)
    const colors = new Float32Array(geo.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) col.toArray(colors, i)
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    geo.translate(x, y, z)
    if (!batches.has(part)) batches.set(part, new Map())
    const set = batches.get(part)
    if (!set.has(mat)) set.set(mat, [])
    set.get(mat).push(geo.index ? geo.toNonIndexed() : geo)
  }
  function box(x, y, z, w, h, d, tint, r = 0, angle = 0, mat = matte) {
    const g = r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d)
    add(g.rotateX(angle), x, y, z, tint, mat)
  }
  function shadow(x, z, w, d) {
    add(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), x, 1.021, z, 'white', shade)
  }
  function decal(x, y, z, w, h, row) {
    const p = new T.PlaneGeometry(w, h),
      uv = p.attributes.uv
    for (let j = 0; j < uv.count; j++) uv.setY(j, 1 - (row + 1 - 0.95 * uv.getY(j)) / 8)
    add(p, x, y, z, 'white', labels)
  }
  const purple = '#49216a',
    black = '#1c1926',
    silver = '#aaa5a1',
    ivory = '#e7dfce'
  box(0, 0.062, 0, 3.89, 0.124, 0.75, black)
  box(0, 0.525, 0, 3.98, 0.84, 0.82, purple, 0.036)
  add(
    new T.PlaneGeometry(3.9, 0.78),
    0,
    0.516,
    0.411,
    'white',
    graphic(2048, 410, (c, w, h) => fascia(c, w, h, brand)),
  )
  box(0, 0.126, 0, 4, 0.048, 0.843, black, 0.014)
  box(0, 0.89, 0, 4, 0.085, 0.859, '#2c192f', 0.019)
  box(0, 0.892, 0, 4.003, 0.034, 0.87, '#d8b866', 0.012, 0, lit)
  box(0, 0.893, 0.435, 3.99, 0.01, 0.002, '#fff8cc', 0, 0, lit)
  box(0, 0.944, 0, 4, 0.033, 0.87, silver, 0.012)
  box(0, 0.987, 0, 4.05, 0.066, 0.902, '#e5dccf', 0.023)
  for (let i = 0; i < 3; i++) box(0, 0.97 + i * 0.012, 0.451, 4, 0.003, 0.001, '#a09997')

  // Tilted theater candy display.
  shadow(1.295, 0, 1.3, 0.85)
  box(1.29, 1.058, 0, 1.02, 0.071, 0.68, black, 0.012)
  for (const x of [0.794, 1.786]) box(x, 1.245, -0.245, 0.032, 0.38, 0.144, purple, 0.009)
  for (let i = 0; i < 3; i++) {
    const y = 1.09 + i * 0.122,
      z = 0.229 - i * 0.224
    box(1.29, y, z, 0.978, 0.033, 0.229, '#353040')
    box(1.29, y - 0.026, z + 0.1, 0.987, 0.079, 0.036, '#ae2362', 0.006)
    box(1.29, y + 0.01, z + 0.115, 0.987, 0.012, 0.013, '#ffa72e')
    for (let j = 0; j < 3; j++) {
      const x = 0.984 + j * 0.306,
        row = (2 * i + j) % 6
      for (let n = 0; n < 2; n++)
        box(x, y + 0.08, z + 0.03 - n * 0.058, 0.289, 0.151, 0.056, ivory, 0.005)
      for (let k = 0; k < 2; k++) decal(x, y + 0.045 + 0.071 * k, z + 0.059, 0.285, 0.069, row)
    }
  }
  // Rental cases, raised rims and spine labels.
  function tapes(x, z, count) {
    shadow(x, z, 0.57, 0.51)
    for (let i = 0; i < count; i++) {
      const u = x + 0.016 * Math.sin(i * 5),
        v = z + 0.018 * Math.cos(i * 2),
        y = 1.043 + i * 0.046
      box(u, y, v, 0.32, 0.044, 0.194, i % 3 === 0 ? '#372074' : black, 0.009)
      box(u, y + 0.014, v, 0.316, 0.004, 0.197, '#41394b')
      decal(u, y - 0.003, v + 0.099, 0.17, 0.033, 6)
      box(u - 0.125, y, v + 0.098, 0.036, 0.027, 0.003, i % 2 ? '#ffa51e' : '#f02a44')
    }
  }
  tapes(-1.62, -0.09, 8)
  tapes(-1.26, 0.063, 5)
  tapes(-1.01, -0.194, 3)

  // A slightly bowed tube recessed in a warm grey, vented case.
  shadow(-0.3, -0.02, 1.15, 0.76)
  shadow(-0.3, 0.291, 0.85, 0.29)
  part = terminal
  terminal.position.set(-0.3, 1.02, -0.05)
  terminal.rotation.y = 0.105
  box(0, 0.041, -0.035, 0.54, 0.082, 0.38, '#a39889', 0.025)
  box(0, 0.102, -0.035, 0.31, 0.121, 0.24, '#c2b6a4', 0.034)
  box(0, 0.445, -0.07, 0.6, 0.533, 0.48, '#c2bcad', 0.062)
  box(0, 0.446, 0.128, 0.724, 0.617, 0.235, ivory, 0.041)
  box(0, 0.468, 0.244, 0.63, 0.489, 0.012, '#948c81', 0.006)
  box(0, 0.468, 0.25, 0.608, 0.47, 0.014, '#302e2d', 0.005)
  const tube = new T.PlaneGeometry(0.584, 0.441, 16, 12)
  const pos = tube.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const a = pos.getX(i) / 0.292,
      b = pos.getY(i) / 0.2205
    pos.setXYZ(
      i,
      a * (0.292 - 0.009 * b ** 6),
      b * (0.2205 - 0.009 * a ** 6),
      0.022 * (1 - a * a) * (1 - b * b),
    )
  }
  const glass = graphic(640, 480, display)
  add(tube, 0, 0.468, 0.258, 'white', glass)
  for (let i = 0; i < 19; i++) box(-0.16 + i * 0.011, 0.187, 0.246, 0.005, 0.032, 0.002, '#736f65')
  for (let i = 0; i < 4; i++)
    box(0.126 + i * 0.034, 0.184, 0.247, 0.022, 0.014, 0.009, '#b8ae9f', 0.004)
  box(0.295, 0.184, 0.247, 0.044, 0.037, 0.014, '#a0998a', 0.007)
  box(0.253, 0.184, 0.247, 0.01, 0.007, 0.003, '#a9ff6b', 0, 0, lit)
  box(-0.25, 0.185, 0.246, 0.102, 0.027, 0.004, '#54505a')
  box(-0.25, 0.185, 0.249, 0.08, 0.006, 0.002, '#d4c6ae')
  box(0, 0.02, 0.348, 0.67, 0.04, 0.197, '#b9af9e', 0.011)
  for (let y = 0; y < 5; y++)
    for (let i = 0; i < 16; i++) {
      if (y === 0 && i > 3 && i < 10) continue
      const wide = y === 0 && i === 3
      box(
        (i - 7.5 + (wide ? 3 : 0)) * 0.04,
        0.046 + 0.002 * y,
        0.42 - y * 0.036,
        wide ? 0.276 : 0.036,
        0.022,
        0.032,
        i === 15 && y === 2 ? '#e67837' : i > 12 || !y ? '#928b82' : ivory,
      )
    }

  // Hand scanner in its cradle, with a cable disappearing over the back edge.
  part = group
  shadow(0.371, 0.14, 0.47, 0.47)
  const cord = [
    [0.37, 1.064, 0.1],
    [0.4, 1.03, -0.14],
    [0.26, 1.03, -0.26],
    [0.38, 1.03, -0.43],
    [0.39, 0.97, -0.48],
    [0.36, 0.56, -0.46],
  ]
  add(
    new T.TubeGeometry(new T.CatmullRomCurve3(cord.map((p) => new T.Vector3(...p))), 28, 0.009, 6),
    0,
    0,
    0,
    black,
  )
  part = scanner
  scanner.position.set(0.37, 1.02, 0.148)
  scanner.rotation.y = -0.25
  box(0, 0.032, 0, 0.215, 0.064, 0.256, '#292636', 0.028)
  box(0, 0.085, 0, 0.143, 0.086, 0.129, '#4d4752', 0.028)
  box(0, 0.18, -0.015, 0.088, 0.248, 0.088, '#28212d', 0.026, -0.32)
  box(0, 0.208, 0.015, 0.06, 0.07, 0.054, '#df303c', 0.011, -0.32)
  box(0, 0.294, 0.011, 0.203, 0.142, 0.249, black, 0.037, 0.27)
  box(0, 0.266, 0.128, 0.183, 0.109, 0.047, '#4d4550', 0.015, 0.27)
  box(0, 0.261, 0.151, 0.153, 0.077, 0.011, '#240c1a', 0.005, 0.27)
  box(0, 0.26, 0.159, 0.133, 0.013, 0.003, '#ff1d27', 0, 0.27, lit)
  box(0, 0.261, 0.161, 0.107, 0.004, 0.002, '#ffb1a6', 0, 0.27, lit)
  for (const [target, set] of batches)
    for (const [mat, geos] of set) target.add(new T.Mesh(mergeGeometries(geos), mat))
  return { group, terminal, glass, scanner }
}
