import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { painted, plaque, surface } from './textures.js'

// One print sheet for both sides. Each row has seven individual pockets.
const editions = [
  ['Mile High', 'skyline', '#272843', '#ef8256', '#ffe6ba'],
  ['Citrus', 'orange', '#ffe9b7', '#ef4a20', '#00584b'],
  ['Orbit', 'planet', '#151832', '#7788bf', '#fed94b'],
  ['Corsa', 'racing', '#e33124', '#1b2331', '#ffeacf'],
  ['Hiking', 'peaks', '#31808d', '#f1a52c', '#fffadd'],
  ['FORM', 'design', '#efc941', '#d23e12', '#17152a'],
  ['Sound', 'record', '#5d203b', '#f6566b', '#ffcd7a'],
  ['FLORA', 'leaves', '#f7d6b4', '#d25934', '#266054'],
  ['Highline', 'peaks', '#143732', '#769797', '#f6e6a6'],
  ['Byte Club', 'design', '#604c98', '#e38bc2', '#aaffce'],
  ['Quarterly', 'skyline', '#f0b96a', '#d36138', '#412035'],
  ['Sonic', 'record', '#008991', '#f09e36', '#faf6d1'],
  ['Night Sky', 'planet', '#242841', '#f79673', '#cff8fb'],
  ['Auto', 'racing', '#f0c022', '#0e312c', '#af231e'],
  ['Motion', 'racing', '#224b74', '#e59849', '#fffaee'],
  ['The Grove', 'leaves', '#38654e', '#ea9770', '#f5e2aa'],
  ['STEREO', 'record', '#f0882c', '#7e2037', '#222c38'],
  ['ALPINE', 'peaks', '#344367', '#cc768a', '#f8f4de'],
  ['Kitchen', 'orange', '#792d27', '#f9b22f', '#fcf0bc'],
  ['METRO', 'skyline', '#406674', '#83b8b3', '#ffe5a3'],
  ['folio', 'design', '#fff4d6', '#227ca0', '#bd2a21'],
]

function cover(c, [title, art, paper, accent, ink], index) {
  const rect = (color, ...args) => {
    c.fillStyle = color
    c.fillRect(...args)
  }
  const oval = (color, x, y, rx, ry = rx, tilt = 0) => {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, rx, ry, tilt, 0, 2 * Math.PI)
    c.fill()
  }
  const shape = (color, points) => {
    c.beginPath()
    c.fillStyle = color
    for (const [x, y] of points) c.lineTo(x, y)
    c.fill()
  }
  const cream = '#fff1d1', black = '#181526'
  rect(paper, 0, 0, 224, 304)
  const x = index % 2 ? 152 : 72
  if (art === 'peaks') {
    oval(accent, x, 138, 65)
    for (let i = 0; i < 3; i++) {
      const a = [75, 169, 22][i], y = [98, 147, 172][i]
      shape(ink, [[a - 145, 280], [a, y], [a + 130, 280]])
      shape(black, [[a - 46, 280], [a, y], [a + 130, 280]])
      shape(cream, [[a - 36, y + 47], [a, y], [a + 25, y + 35], [a - 4, y + 19]])
    }
    for (let j = 0; j < 17; j++) {
      const t = j * 14
      shape(black, [[t - 18, 306], [t, 175 + (j * 131) % 70], [t + 18, 306]])
    }
  } else if (art === 'planet') {
    for (let j = 0; j < 97; j++) oval(cream, (j * 71) % 217, 84 + (j * j * 3) % 196, 1.2)
    c.save()
    c.translate(120, 186)
    c.rotate(-0.52)
    oval(accent, 0, 0, 79)
    oval('#0005', 16, 13, 64)
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      c.ellipse(0, 0, 108 + i * 7, 21 + i * 3, 0, -0.6, Math.PI + 0.6)
      c.strokeStyle = i % 2 ? cream : ink
      c.lineWidth = 4
      c.stroke()
    }
    c.restore()
  } else if (art === 'racing') {
    rect(ink, 0, 86, 224, 7)
    rect(ink, 0, 96, 224, 3)
    shape(accent, [[-5, 202], [61, 121], [174, 121], [224, 204], [224, 259], [0, 259]])
    shape(black, [[31, 183], [66, 130], [167, 130], [203, 183]])
    rect(ink, 101, 189, 24, 70)
    rect(black, 0, 243, 224, 22)
    for (const a of [37, 187]) {
      rect(black, a - 21, 260, 42, 19)
      oval(black, a, 215, 22)
      oval(cream, a, 215, 17)
    }
  } else if (art === 'record') {
    oval(black, 137, 196, 112)
    for (let r = 102; r >= 46; r -= 8) {
      oval('#413546', 137, 196, r)
      oval(black, 137, 196, r - 2)
    }
    oval(accent, 137, 196, 43)
    oval(cream, 137, 196, 6)
    shape('#fff3', [[137, 196], [208, 118], [164, 96]])
    rect(ink, 14, 123, 9, 141)
  } else if (art === 'skyline') {
    oval(accent, x, 155, 68)
    for (let i = 0; i < 10; i++) {
      const top = 109 + (i * 53 + index * 13) % 110
      const a = i * 24
      rect(black, a, top, 24, 207)
      rect(black, a + 12, top - 18, 2, 20)
      for (let j = 0; j < 13; j++) {
        rect((j * i) % 3 === 1 ? ink : accent, a + 6, top + j * 11 + 4, 6, 5)
      }
    }
  } else if (art === 'design') {
    c.save()
    c.translate(115, 195)
    c.rotate(index % 2 ? 0.46 : -0.37)
    rect(accent, -57, -94, 115, 185)
    oval(ink, 21, 14, 73)
    for (let i = 0; i < 8; i++) rect(black, -95, i * 9 - 45, 100, 4)
    c.restore()
  } else {
    for (let i = 0; i < 8; i++) {
      oval(ink, 106 + 76 * Math.cos(i), 191 + 67 * Math.sin(i), 60, 22, i + 0.6)
    }
    if (art === 'leaves') {
      for (let i = 0; i < 8; i++) {
        oval(accent, 102 + 40 * Math.cos(i), 185 + 41 * Math.sin(i), 47, 23, i)
      }
      oval(cream, 102, 185, 26)
    } else {
      oval(cream, 124, 190, 76)
      for (let i = 0; i < 9; i++) {
        c.beginPath()
        c.moveTo(124, 190)
        c.arc(124, 190, 70, i * 0.698, i * 0.698 + 0.634)
        c.fillStyle = accent
        c.fill()
      }
    }
  }

  c.textAlign = 'center'
  c.fillStyle = ink
  c.font = 'bold 8px monospace'
  c.fillText('DECEMBER     •     VOL. ' + (index + 3) + '     •     $3.95', 112, 13)
  c.font = ['bold 63px Georgia', 'italic bold 72px Georgia', '900 62px Arial'][index % 3]
  c.fillText(title, 112, 73, 207)
  rect(cream, 15, 247, 55, 32)
  for (let i = 18; i < 65; i += 4) rect(black, i, 250, i % 3 + 1, 21)
  rect('#0003', 0, 0, 6, 304)
  rect('#fff5', 6, 0, 3, 304)
  const shade = c.createLinearGradient(0, 180, 0, 304)
  shade.addColorStop(0, '#0000')
  shade.addColorStop(1, '#2813069e')
  rect(shade, 0, 180, 224, 124)
}

export function newsstand() {
  const stand = new T.Group()
  stand.name = 'Magazine island'
  const print = painted(1568, 912, (c) => {
    editions.forEach((edition, i) => {
      c.save()
      c.translate((i % 7) * 224, Math.floor(i / 7) * 304)
      c.beginPath()
      c.rect(0, 0, 224, 304)
      c.clip()
      cover(c, edition, i)
      c.restore()
    })
  }, 14)
  const oak = new T.MeshLambertMaterial({ map: surface('#99552d') })
  const inset = new T.MeshLambertMaterial({ color: '#46261a' })
  const brass = new T.MeshPhongMaterial({ color: '#e2ae59', shininess: 34 })
  const edge = new T.MeshLambertMaterial({ color: '#d8c9a7' })
  const paper = new T.MeshBasicMaterial({ map: print })
  const sign = new T.MeshBasicMaterial({ map: plaque('Magazines') })
  const batches = new Map()
  let side = 1
  function place(m, g, x, y, z) {
    g.translate(x, y, z)
    if (side < 0) g.rotateY(Math.PI)
    if (!batches.has(m)) batches.set(m, [])
    batches.get(m).push(g.index ? g.toNonIndexed() : g)
  }
  function box(m, x, y, z, w, h, d, angle = 0) {
    place(m, new T.BoxGeometry(w, h, d).rotateX(angle), x, y, z)
  }
  // Plinth and raised-panel cabinet below the stepped display.
  box(inset, 0, 0.061, 0, 1.72, 0.122, 0.73)
  box(oak, 0, 0.102, 0, 1.86, 0.06, 0.86)
  box(oak, 0, 0.186, 0, 1.78, 0.145, 0.778)
  box(oak, 0, 0.263, 0, 1.855, 0.048, 0.87)
  box(inset, 0, 0.742, 0, 1.78, 0.91, 0.047)
  box(oak, 0, 1.205, 0, 1.8, 0.046, 0.117)
  box(oak, 0, 1.38, 0, 0.95, 0.16, 0.055)
  for (const x of [-0.891, 0.891]) {
    const profile = new T.Shape()
    profile.moveTo(-0.421, 0.25)
    profile.lineTo(0.421, 0.25)
    profile.lineTo(0.421, 0.346)
    profile.lineTo(0.094, 1.195)
    profile.quadraticCurveTo(0, 1.285, -0.094, 1.195)
    profile.lineTo(-0.421, 0.346)
    const end = new T.ExtrudeGeometry(profile, {
      depth: 0.044, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1,
    }).translate(0, 0, -0.022).rotateY(Math.PI / 2)
    place(oak, end, x, 0, 0)
  }
  for (side of [1, -1]) {
    for (const x of [-0.44, 0, 0.44]) {
      box(inset, x * 1.32, 0.186, 0.39, 0.526, 0.091, 0.009)
      box(oak, x * 1.32, 0.186, 0.396, 0.502, 0.074, 0.009)
      box(brass, x * 1.32, 0.186, 0.407, 0.093, 0.026, 0.019)
    }
    place(sign, new T.PlaneGeometry(0.932, 0.149), 0, 1.38, 0.028)
    for (const x of [-0.363, 0.363]) {
      box(brass, x, 1.26, 0.014, 0.018, 0.105, 0.018)
    }
    for (let row = 0; row < 3; row++) {
      const y = 0.289 + row * 0.296
      const z = 0.339 - row * 0.118
      box(inset, 0, y + 0.144, z - 0.048, 1.74, 0.33, 0.022, -0.26)
      // Recess the lip behind the mastheads of the row below it.
      box(oak, 0, y, z, 1.758, 0.033, 0.116)
      box(oak, 0, y + 0.024, z + 0.054, 1.776, 0.061, 0.023)
      box(brass, 0, y + 0.047, z + 0.067, 1.757, 0.005, 0.004)
      for (let j = 0; j < 7; j++) {
        const i = (row * 7 + j + (side < 0 ? 10 : 0)) % editions.length
        const x = (j - 3) * 0.245
        const h = 0.312 + 0.004 * ((i * 7) % 6)
        const w = 0.226 + 0.004 * (i % 4)
        const issue = new T.PlaneGeometry(w, h)
        const uv = issue.attributes.uv
        for (let n = 0; n < uv.count; n++) {
          uv.setXY(n, ((i % 7) + 0.008 + uv.getX(n) * 0.984) / 7,
            (2 - Math.floor(i / 7) + 0.008 + uv.getY(n) * 0.984) / 3)
        }
        box(edge, x, y + 0.17, z - 0.018, w, h, 0.029, -0.26)
        place(paper, issue.rotateX(-0.26), x, y + 0.174, z - 0.003)
      }
    }
  }
  for (const [m, parts] of batches) stand.add(new T.Mesh(mergeGeometries(parts), m))
  return stand
}
