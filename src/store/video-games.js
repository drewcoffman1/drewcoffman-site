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

// Original miniature box art. The last row of the atlas is blister packs.
function merchandise(random) {
  const names = [
    'FLUX',
    'DOWNHILL',
    'ACE',
    'RALLY',
    'RIFT',
    'NIGHT SHIFT',
    'FUSION',
    'WILD',
    'BLITZ',
    'SPIN',
    'EVOLUTION',
    'SPEED',
  ]
  const inks = [
    '#e53f22',
    '#ffc52a',
    '#2668d4',
    '#442756',
    '#2591a3',
    '#265c31',
    '#971834',
    '#19c8ba',
    '#6245e7',
    '#ed6947',
    '#f6e8c0',
    '#927148',
  ]
  function circle(c, x, y, r, color) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  return painted(
    1536,
    800,
    (c) => {
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 12; i++) {
          c.save()
          c.translate(i * 128, j * 160)
          c.beginPath()
          c.rect(1, 1, 126, 158)
          c.clip()
          const hue = inks[Math.floor(random() * inks.length)]
          const bg = c.createLinearGradient(0, 0, 80, 160)
          bg.addColorStop(0, '#181626')
          bg.addColorStop(0.48, hue)
          bg.addColorStop(1, '#151222')
          c.fillStyle = bg
          c.fillRect(0, 0, 128, 160)
          if (j === 4) {
            const plastic = ['#252432', '#47358f', '#d5342b', '#454953'][i % 4]
            c.fillStyle = systems[i % 4][1]
            c.fillRect(0, 0, 128, 160)
            c.fillStyle = '#141319'
            c.fillRect(0, 18, 128, 18)
            c.fillStyle = '#ffffec'
            c.font = 'bold 13px Arial'
            c.fillText(['GAME PAD', 'AV CABLE', 'MEMORY CARD', 'LINK CABLE'][i % 4], 7, 32, 114)
            c.fillStyle = '#c9bde4'
            c.fillRect(5, 40, 118, 112)
            c.fillStyle = '#474359'
            c.fillRect(8, 43, 112, 106)
            c.fillStyle = plastic
            if (i % 4 === 0 || i % 4 === 3) {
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
            } else if (i % 4 === 1) {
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
          } else {
            function poly(color, ...pts) {
              c.fillStyle = color
              c.beginPath()
              for (let k = 0; k < pts.length; k += 2) c.lineTo(pts[k], pts[k + 1])
              c.fill()
            }
            const dark = '#121320',
              bright = '#fff6ce'
            if ([0, 4, 6].includes(i)) {
              // Space covers, with a luminous crescent and a ship in silhouette.
              for (let n = 0; n < 65; n++)
                circle(c, random() * 128, random() * 160, random() * 1.8, bright)
              circle(c, 92, 86, 48, bright)
              circle(c, 98, 96, 48, dark)
              poly('#dce8f8', 0, 120, 95, 46, 63, 126, 49, 102)
              poly('#37456b', 12, 117, 95, 46, 49, 102)
              poly(dark, 0, 120, 51, 95, 63, 126, 40, 115)
              poly('#fa6d2d', 24, 111, 46, 112, -15, 171)
            } else if ([1, 7].includes(i)) {
              // Alpine ranges and a forest of firs.
              circle(c, 36, 74, 32, '#fff5cd')
              for (const [x, y] of [
                [20, 71],
                [101, 43],
                [60, 60],
              ]) {
                poly('#cfe9ed', x - 66, 132, x, y, x + 76, 132)
                poly('#336580', x - 4, 85, x, y, x + 76, 132, x - 25, 132)
                poly(
                  '#fff',
                  x - 24,
                  y + 26,
                  x,
                  y,
                  x + 32,
                  y + 31,
                  x + 11,
                  y + 19,
                  x + 9,
                  y + 26,
                  x - 3,
                  y + 17,
                )
              }
              for (let x = -5; x < 145; x += 9) {
                const y = 82 + random() * 45
                poly('#102336', x - 15, 153, x, y, x + 21, 153)
              }
            } else if ([2, 8, 9].includes(i)) {
              // Sports editions.
              for (let k = 0; k < 13; k++) {
                poly(
                  k % 2 ? '#fff6ce40' : '#19152566',
                  0,
                  k * 15,
                  128,
                  k * 15 - 53,
                  128,
                  k * 15 - 41,
                  0,
                  k * 15 + 9,
                )
              }
              c.save()
              c.translate(67, 86)
              c.rotate(-0.55)
              circle(c, 0, 0, 46, dark)
              circle(c, 0, -2, 42, i === 2 ? '#f9f4df' : i === 8 ? '#e97512' : '#c5de43')
              c.strokeStyle = i === 9 ? '#fff' : i === 8 ? dark : '#b71714'
              c.lineWidth = 5
              for (const d of [-1, 1]) {
                c.beginPath()
                c.arc(d * 53, 0, 36, d > 0 ? 2.05 : -1.1, d > 0 ? 4.24 : 1.1)
                c.stroke()
              }
              if (i === 8) {
                c.fillStyle = dark
                c.fillRect(-2, -45, 4, 89)
                c.fillRect(-44, -3, 88, 4)
              }
              c.restore()
            } else {
              const x = 35 + random() * 54
              circle(c, x, 74, 24 + random() * 22, random() > 0.5 ? '#ffedbb' : '#9ff7ff')
              for (let k = 0; k < 16; k++) {
                const a = random() * 128
                c.fillStyle = random() > 0.5 ? '#17142b' : '#fcdd87'
                c.fillRect(a, 89 - random() * 30, random() * 18, 45)
              }
              c.fillStyle = '#1c1826'
              c.fillRect(0, 93, 128, 67)
              c.fillStyle = hue
              c.beginPath()
              c.moveTo(x, 85)
              c.lineTo(0, 155)
              c.lineTo(124, 160)
              c.fill()
              c.strokeStyle = '#ffe090aa'
              c.lineWidth = 1
              for (let k = 0; k < 6; k++) {
                c.beginPath()
                c.moveTo(x, 95)
                c.lineTo(320 * random() - 80, 160)
                c.stroke()
              }
              poly(dark, 18, 138, 23, 110, 40, 93, 90, 93, 106, 113, 111, 138)
              poly('#7fb6d6', 32, 110, 42, 96, 87, 96, 97, 110)
              c.fillStyle = '#ff4124'
              c.fillRect(25, 117, 21, 7)
              c.fillRect(84, 117, 21, 7)
            }
            c.save()
            c.translate(64, [2, 4, 6, 7].includes(i) ? 130 : 49)
            c.rotate(random() * 0.3 - 0.15)
            c.font = [
              'italic 1000 33px Arial',
              'bold 27px Georgia',
              'bold 37px Impact, sans-serif',
            ][i % 3]
            c.textAlign = 'center'
            c.lineWidth = 5
            c.strokeStyle = '#1d1120'
            c.strokeText(names[i], 0, 0, 118)
            c.fillStyle = random() > 0.35 ? 'white' : '#ffbb45'
            c.fillText(names[i], 0, 0, 118)
            c.restore()
            c.fillStyle = '#ece5d7'
            c.fillRect(6, 132, 15, 21)
            c.fillStyle = '#15131b'
            c.fillRect(0, 0, 128, 18)
            c.fillRect(8, 135, 11, 15)
            c.fillStyle = systems[j][1]
            c.fillRect(0, 16, 128, 2)
            c.fillStyle = '#f5eddb'
            c.font = 'bold 12px Arial'
            c.fillText(systems[j][0], 9, 13, 105)
          }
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

export function games() {
  const group = new T.Group()
  let seed = 2003
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const chrome = 0xb3b4ae,
    black = 0x17161c,
    slate = 0x36353d,
    lime = 0x8bc032
  const atlas = merchandise(random)
  const signs = systems.map(label)
  const solid = new T.MeshLambertMaterial({ vertexColors: true })
  const clear = new T.MeshBasicMaterial({
    color: 0xc4f4fe,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  })
  const covers = new T.MeshBasicMaterial({ map: atlas })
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
  function product(j, x, y, z, w, h) {
    const g = new T.PlaneGeometry(w, h)
    const uv = g.attributes.uv
    const col = Math.floor(random() * 12)
    for (let i = 0; i < 4; i++)
      uv.setXY(i, (col + 0.02 + 0.96 * uv.getX(i)) / 12, (4 - j + 0.02 + 0.96 * uv.getY(i)) / 5)
    add(g.translate(x, y, z), covers)
    box(systems[j][2], x, y, z - 0.052, w + 0.015, h + 0.012, 0.099)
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
          product(j, x, y + 0.204, 0.235, 0.273, 0.352)
          box(chrome, x, y + 0.386, 0.25, 0.032, 0.042, 0.022)
        } else {
          product(j, x, y + 0.195, 0.29, pitch - 0.027, 0.326)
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
    for (let row = 0; row < 2; row++)
      for (let k = 0; k < 8; k++) {
        product((k + row) % 4, (k - 3.5) * 0.309, 0.46 + row * 0.394, 0.23, 0.236, 0.312)
      }
    add(new T.PlaneGeometry(width, 0.78).translate(0, 0.665, 0.371), clear)
    box(black, 0, 1.096, 0, width + 0.025, 0.059, 0.78)
    for (let i = 0; i < 4; i++) product(4, (i - 1.5) * 0.274, 1.274, 0.06, 0.235, 0.29)
  }
  for (const [m, parts] of batches) group.add(new T.Mesh(mergeGeometries(parts), m))
  return group
}
