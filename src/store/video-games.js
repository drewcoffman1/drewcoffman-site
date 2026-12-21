import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { painted } from './textures.js'

const systems = [
  ['XBOX', '#a1dd28', 0x549831],
  ['PlayStation 2', '#fa483f', 0x16161a],
  ['NINTENDO  GAMECUBE', '#8c7cfa', 0x19181e],
  ['GAME BOY ADVANCE', '#728dcc', 0x3e3b79],
  ['ACCESSORIES', '#acd637', 0x332f39],
]

function label([name, color]) {
  return painted(
    768,
    96,
    (c, w, h) => {
      c.fillStyle = '#1f1e24'
      c.fillRect(0, 0, w, h)
      c.fillStyle = color
      c.fillRect(0, 10, w, 30)
      c.beginPath()
      c.moveTo(682, 39)
      c.lineTo(737, 39)
      c.lineTo(737, 65)
      c.lineTo(762, 65)
      c.lineTo(710, h)
      c.lineTo(657, 65)
      c.lineTo(682, 65)
      c.fill()
      c.fillStyle = '#efeee6'
      c.fillRect(87, 0, 532, 82)
      c.fillStyle = '#191a20'
      c.textAlign = 'center'
      c.font = 'bold 50px Arial'
      c.fillText(name, 353, 58, 488)
      c.fillStyle = '#ffffffaf'
      c.fillRect(0, 0, w, 3)
    },
    8,
  )
}

// The four accessory packs still hang from the pegboard behind the kiosk.
function accessories() {
  function circle(c, x, y, r, color) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  return painted(
    512,
    160,
    (c) => {
      for (let i = 0; i < 4; i++) {
        c.save()
        c.translate(i * 128, 0)
        const plastic = ['#252432', '#47358f', '#d5342b', '#454953'][i]
        c.fillStyle = systems[i][1]
        c.fillRect(0, 0, 128, 160)
        c.fillStyle = '#141319'
        c.fillRect(0, 18, 128, 18)
        c.fillStyle = '#ffffec'
        c.font = 'bold 13px Arial'
        c.fillText(['GAME PAD', 'AV CABLE', 'MEMORY CARD', 'LINK CABLE'][i], 7, 32, 114)
        c.fillStyle = '#c9bde4'
        c.fillRect(5, 40, 118, 112)
        c.fillStyle = '#474359'
        c.fillRect(8, 43, 112, 106)
        c.fillStyle = plastic
        if (i === 0 || i === 3) {
          c.fillRect(24, 69, 79, 28)
          for (const x of [29, 99]) {
            circle(c, x, 79, 21, plastic)
            circle(c, x, 96, 16, plastic)
          }
          c.fillStyle = '#121217'
          c.fillRect(26, 68, 6, 22)
          c.fillRect(18, 76, 22, 6)
          circle(c, 94, 83, 5, '#38bc46')
          circle(c, 104, 75, 5, '#ff4444')
        } else if (i === 1) {
          c.strokeStyle = '#23212b'
          c.lineWidth = 12
          c.beginPath()
          c.ellipse(58, 95, 25, 35, 0.5, 0, 2 * Math.PI)
          c.stroke()
          c.fillRect(90, 81, 14, 35)
        } else {
          c.fillRect(34, 55, 60, 74)
          c.fillStyle = '#fff7dd'
          c.fillRect(39, 69, 50, 24)
          c.fillStyle = '#222'
          c.fillText('8 MB', 44, 85)
        }
        c.fillStyle = '#fff7dc'
        c.fillRect(5, 130, 40, 17)
        c.fillStyle = '#f2ffff25'
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(120, 0)
        c.lineTo(0, 130)
        c.fill()
        c.strokeStyle = '#eaeaf650'
        c.lineWidth = 3
        c.strokeRect(2, 2, 124, 156)
        c.restore()
      }
    },
    14,
  )
}

export function games(invalidate) {
  const group = new T.Group()
  let seed = 2003
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const chrome = 0xb3b4ae,
    black = 0x17161c,
    slate = 0x36353d,
    lime = 0x8bc032
  const packs = new T.MeshBasicMaterial({ map: accessories() })
  // The entrance faces away from the initial camera. Load the sheet in
  // parallel without holding up the movie wall or showing blank white fronts.
  const covers = new T.MeshBasicMaterial({ visible: false })
  covers.map = new T.TextureLoader().load('/store/game-covers.webp', () => {
    covers.visible = true
    invalidate()
  })
  covers.map.colorSpace = T.SRGBColorSpace
  covers.map.anisotropy = 4
  const signs = systems.map(label)
  const solid = new T.MeshLambertMaterial({ vertexColors: true })
  const clear = new T.MeshBasicMaterial({
    color: 0xc4f4fe,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  })
  const batches = new Map()
  const origin = new T.Object3D()
  function orient(x, y, z, angle = 0) {
    origin.position.set(x, y, z)
    origin.rotation.y = angle
    origin.updateMatrix()
  }
  function add(g, m) {
    g.applyMatrix4(origin.matrix)
    if (!batches.has(m)) batches.set(m, [])
    batches.get(m).push(g)
  }
  function box(color, x, y, z, w, h, d) {
    const g = new T.BoxGeometry(w, h, d)
    const rgb = new Float32Array(g.attributes.position.count * 3)
    const tint = new T.Color(color)
    for (let i = 0; i < rgb.length; i += 3) tint.toArray(rgb, i)
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    add(g.translate(x, y, z), solid)
  }
  function accessory(x, y, z, w, h) {
    const g = new T.PlaneGeometry(w, h)
    const uv = g.attributes.uv
    const col = Math.floor(random() * 4)
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (col + 0.02 + 0.96 * uv.getX(i)) / 4, 0.02 + 0.96 * uv.getY(i))
    add(g.translate(x, y, z), packs)
    box(systems[4][2], x, y, z - 0.052, w + 0.015, h + 0.012, 0.099)
  }

  // See scripts/game-covers.cjs. Eight rows of DVD cases, then two rows
  // of square GBA cartons. Leave the four-pixel bleed out of every face.
  const first = [0, 36, 72, 96]
  function game(system, index, x, base, z) {
    const tile = first[system] + index
    const handheld = system === 3
    const left = (tile % 12) * 112 + 4
    const top = handheld
      ? 8 * 152 + Math.floor(index / 12) * 112 + 4
      : Math.floor(tile / 12) * 152 + 4
    const w = handheld ? 0.268 : 0.234
    const h = handheld ? w : 0.324
    const y = base + h / 2 + 0.006
    const g = new T.PlaneGeometry(w, h)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) {
      const u = left + uv.getX(i) * 104
      const v = top + (1 - uv.getY(i)) * (handheld ? 104 : 144)
      uv.setXY(i, u / 1344, 1 - v / 1440)
    }
    add(g.translate(x, y, z), covers)
    box(systems[system][2], x, y, z - 0.052, w + 0.015, h + 0.012, 0.099)
  }
  function rack(j, w) {
    const count = j === 4 ? 7 : Math.round(w / 0.31),
      pitch = w / (count + 0.25)
    box(slate, 0, 1.4, 0, w, 2.8, 0.1)
    for (let i = 0; i < 30; i++) box(black, 0, 0.19 + i * 0.086, 0.053, w, 0.015, 0.012)
    box(black, 0, 0.096, 0.12, w, 0.19, 0.38)
    for (const side of [-1, 1]) box(black, side * (w / 2 - 0.02), 1.38, 0.1, 0.05, 2.75, 0.31)
    box(black, 0, 2.73, 0.14, w, 0.356, 0.34)
    add(
      new T.PlaneGeometry(w - 0.04, 0.34).translate(0, 2.73, 0.314),
      new T.MeshBasicMaterial({ map: signs[j] }),
    )
    for (let row = 0; row < (j === 4 ? 5 : 6); row++) {
      const y = 0.22 + row * (j === 4 ? 0.465 : 0.386)
      if (j !== 4) {
        box(black, 0, y, 0.185, w, 0.05, 0.34)
        box(systems[j][1], 0, y + 0.012, 0.36, w, 0.019, 0.008)
      }
      for (let k = 0; k < count; k++) {
        const x = (k - (count - 1) / 2) * pitch
        if (j === 4) {
          box(chrome, x, y + 0.406, 0.145, 0.014, 0.013, 0.18)
          if (random() < 0.15) continue
          accessory(x, y + 0.204, 0.235, 0.273, 0.352)
          box(chrome, x, y + 0.386, 0.25, 0.032, 0.042, 0.022)
        } else {
          // One of each on the entrance racks. Stagger repeat copies on the walls.
          const slot = (5 - row) * count + k
          const index = count === 6 ? slot : (slot * 7 + 3) % (j < 2 ? 36 : 24)
          game(j, index, x, y + 0.025, 0.29)
          box(0xf5f2e2, x - 0.044, y - 0.01, 0.367, 0.105, 0.034, 0.009)
        }
      }
    }
  }
  orient(0, 0, -3.97)
  box(lime, 0, 2.65, 0, 10, 5.3, 0.05)
  for (const x of [-3, 0, 3]) {
    orient(x, 0, -3.84)
    rack(x === 0 ? 4 : x < 0 ? 0 : 1, 2.985)
  }
  for (const s of [-1, 1]) {
    // The front row is on the rental side of the chain-link partition.
    orient(s * 3.08, 0, 0.16)
    rack(s < 0 ? 0 : 1, 1.88)
    orient(4.44 * s, 0, -1.96, (-s * Math.PI) / 2)
    box(lime, 0, 2.65, -0.1, 3.92, 5.3, 0.04)
    rack(s < 0 ? 2 : 3, 3.12)
    // Low, silver-framed glass showcases separate the kiosk and wall stock.
    orient(s * 2.18, 0, -1.91, -s * 1.18)
    const width = 2.51
    box(black, 0, 0.14, 0, width, 0.25, 0.76)
    box(slate, 0, 0.658, -0.34, width, 0.795, 0.045)
    for (const x of [-1.23, 0, 1.23])
      for (const z of [-0.344, 0.344]) box(chrome, x, 0.65, z, 0.045, 0.87, 0.045)
    for (const y of [0.27, 0.66, 1.06]) {
      box(chrome, 0, y, 0, width, 0.032, 0.737)
      box(black, 0, y - 0.012, 0.37, width, 0.017, 0.01)
    }
    // Feature the Nintendo systems on top. The two outer slots are
    // usually off camera, so put the first titles closer to the kiosk.
    for (let k = 0; k < 8; k++) {
      const x = (k - 3.5) * 0.309
      const index = s < 0 ? k : 7 - k
      game(s < 0 ? 0 : 1, s < 0 ? index : (index + 6) % 8, x, 0.286, 0.23)
      game(s < 0 ? 2 : 3, (index + 6) % 8, x, 0.676, 0.23)
    }
    add(new T.PlaneGeometry(width, 0.78).translate(0, 0.665, 0.371), clear)
    box(black, 0, 1.096, 0, width + 0.025, 0.059, 0.78)
    for (let i = 0; i < 4; i++) accessory((i - 1.5) * 0.274, 1.274, 0.06, 0.235, 0.29)
  }
  for (const [m, parts] of batches) group.add(new T.Mesh(mergeGeometries(parts), m))
  return group
}
