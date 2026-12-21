import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { painted } from './textures.js'

const tau = Math.PI * 2

function exterior(c, w, h) {
  let seed = 2003
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function rect(x, y, width, height, color) {
    c.fillStyle = color
    c.fillRect(x, y, width, height)
  }
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color + 'bb')
    g.addColorStop(0.14, color + '55')
    g.addColorStop(1, color + '00')
    rect(x - r, y - r, r * 2, r * 2, g)
  }
  function dot(x, y, r, color) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.fill()
  }
  const sky = c.createLinearGradient(0, 0, 0, 650)
  for (const [v, color] of [
    [0, '#101638'],
    [0.42, '#273576'],
    [0.7, '#594d96'],
    [0.85, '#d07795'],
    [1, '#ffb26d'],
  ])
    sky.addColorStop(v, color)
  rect(0, 0, w, h, sky)
  for (let i = 0; i < 220; i++) dot(rand() * w, rand() * 420, rand() * 1.25, '#d6e0fc88')
  for (let layer = 0; layer < 2; layer++) {
    for (let x = 0; x < w; ) {
      const width = 12 + rand() * 50
      const top = 580 + layer * 32 - rand() ** 3 * 108
      rect(x, top, width, 660 - top, layer ? '#282647' : '#483768')
      for (let p = x + 5; p < x + width - 4; p += 7)
        for (let y = top + 7; y < 635; y += 9) {
          if (rand() < 0.47) rect(p, y, 3, 4, rand() > 0.7 ? '#f4b687ad' : '#ac92c279')
        }
      x += width
    }
  }
  // A strip mall at the far side of the lot.
  rect(0, 590, w, 120, '#201b34')
  for (let x = 0; x < w; x += 168) {
    const color = ['#e49a68', '#ab73ac', '#a9bda9', '#fadb9b'][Math.floor(rand() * 4)]
    rect(x, 576, 165, 24, '#131a2d')
    rect(x, 583, 163, 4, color)
    for (let j = 0; j < 7; j++) rect(x + j * 23, 610, 20, 52, color + '89')
    glow(x + 62, 618, 86, color)
  }
  const ground = c.createLinearGradient(0, 654, 0, h)
  ground.addColorStop(0, '#4d4266')
  ground.addColorStop(1, '#14112d')
  rect(0, 655, w, h, ground)
  for (let n = 0; n < 200; n++) {
    const x = rand() * w,
      y = 599 + rand() * 67
    const color = rand() > 0.35 ? '#ffcb86' : '#ff5160'
    glow(x, y, 20, color)
    dot(x, y, rand() * 4, color + 'cb')
  }
  for (const [x, y, k] of [
    [80, 196, 1.1],
    [238, 313, 0.7],
    [640, 380, 0.6],
    [995, 322, 0.68],
    [1283, 197, 1.13],
    [1388, 296, 0.73],
    [1714, 327, 0.82],
    [1832, 217, 1.04],
  ]) {
    c.save()
    c.translate(x, y)
    c.fillStyle = '#12132b'
    const tilt = rand() * 95 - 47
    c.beginPath()
    c.moveTo(-4, 0)
    c.quadraticCurveTo(tilt, 180, tilt - 11, 665 - y)
    c.lineTo(tilt + 12, 665 - y)
    c.quadraticCurveTo(tilt + 15, 180, 5, 0)
    c.fill()
    c.scale(k, k)
    for (let i = 0; i < 20; i++) {
      const reach = (i % 2 ? 1 : -1) * (48 + rand() * 115),
        rise = rand() * 238 - 126
      c.beginPath()
      c.moveTo(0, 0)
      c.quadraticCurveTo(reach * 0.55, rise - 120, reach, rise)
      for (let j = 22; j >= 0; j--) {
        const p = j / 22
        const a = p * reach,
          b = 2 * (1 - p) * p * (rise - 120) + p * p * rise
        c.lineTo(a, b + Math.sin(p * Math.PI) * 31 + rand() * 14)
        c.lineTo(a - 2, b + 4)
      }
      c.fill()
    }
    c.restore()
  }
  for (const [x, y] of [
    [312, 354],
    [905, 417],
    [1594, 325],
    [1950, 468],
  ]) {
    rect(x - 4, y, 8, 687 - y, '#14152a')
    rect(x - 32, y, 64, 9, '#10142d')
    for (const side of [-1, 1]) {
      const light = x + side * 32
      rect(light - 19, y - 4, 38, 15, '#111325')
      glow(light, y + 10, 120, '#ffba66')
      rect(light - 14, y + 8, 28, 5, '#fffbe4')
      glow(light, y + 12, 25, '#ffde9c')
      c.save()
      c.translate(light, 690)
      c.scale(1, 0.3)
      glow(0, 0, 215, '#d89a76')
      c.restore()
    }
  }
  for (const [x, y, k] of [
    [-80, 662, 1.15],
    [208, 660, 0.91],
    [744, 644, 0.82],
    [1214, 651, 1.07],
    [1623, 655, 1.2],
    [1920, 664, 0.9],
  ]) {
    c.save()
    c.translate(x, y)
    c.scale(k, k)
    c.fillStyle = '#151529'
    c.beginPath()
    c.moveTo(0, 42)
    c.lineTo(5, 10)
    c.lineTo(46, 0)
    c.lineTo(73, -29)
    c.lineTo(162, -33)
    c.lineTo(212, 0)
    c.lineTo(260, 8)
    c.lineTo(263, 41)
    c.fill()
    rect(79, -24, 77, 22, '#403653')
    rect(116, -24, 5, 24, '#13172e')
    for (const j of [48, 211]) dot(j, 40, 19, '#101021')
    rect(4, 14, 18, 8, '#d53440')
    rect(236, 12, 22, 7, '#f5d79f')
    glow(10, 16, 30, '#fe3545')
    glow(251, 16, 48, '#ffd17e')
    c.restore()
  }
  // Reflected fluorescent tubes and the two vinyl stripes across the glass.
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++) {
      c.save()
      c.translate(i * 475 + 36, 65 + j * 126)
      c.transform(1, -0.02, i * 0.13 - 0.27, 1, 0, 0)
      c.globalAlpha = 0.105 - j * 0.018
      rect(0, 0, 205 - j * 30, 20, '#f0eeff')
      rect(0, 24, 205 - j * 30, 20, '#d5dbff')
      c.restore()
    }
  rect(0, 0, w, h, '#36247228')
  rect(0, 708, w, 14, '#bc234bdb')
  rect(0, 727, w, 5, '#f3b249dd')
  for (let x = 0; x < w; x += 333) {
    const sheen = c.createLinearGradient(x, 0, x + 333, 0)
    sheen.addColorStop(0, '#0808197d')
    sheen.addColorStop(0.2, '#aebaff0b')
    sheen.addColorStop(0.8, '#e6f5ff19')
    sheen.addColorStop(1, '#0b06192d')
    rect(x, 0, 333, h, sheen)
  }
  glow(510, 602, 196, '#fa2873')
}

function openSign(c, w, h) {
  c.translate(w / 2, h / 2)
  c.lineJoin = 'round'
  c.beginPath()
  c.ellipse(0, 0, 207, 91, 0, 0, tau)
  c.fillStyle = '#100e28f0'
  c.fill()
  c.shadowColor = '#1545ff'
  for (const [color, width, blur] of [
    ['#142cca', 16, 26],
    ['#2789ff', 8, 12],
    ['#baf6ff', 3, 3],
  ]) {
    c.strokeStyle = color
    c.lineWidth = width
    c.shadowBlur = blur
    c.stroke()
  }
  c.scale(0.92, 1.12)
  c.font = 'bold 120px Arial'
  c.textAlign = 'center'
  c.shadowColor = '#fc1439'
  for (const [color, width, blur] of [
    ['#ed003b', 13, 25],
    ['#ff446e', 7, 12],
    ['#ffd4bc', 3, 4],
  ]) {
    c.strokeStyle = color
    c.lineWidth = width
    c.shadowBlur = blur
    c.strokeText('OPEN', 0, 38)
  }
}

export function storefront() {
  const group = new T.Group()
  function pane(map, w, h, x, y, z, transparent) {
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent }),
    )
    mesh.position.set(x, y, z)
    group.add(mesh)
    return mesh
  }
  pane(painted(2000, 960, exterior, 11), 10, 4.8, 0, 2.4, -0.068, false)
  // The neon faces the parking lot. From checkout we see the back of the tubes.
  const sign = pane(painted(512, 260, openSign), 1.3, 0.66, -2.45, 1.79, 0.108, true)
  sign.rotation.y = Math.PI
  sign.material.side = T.DoubleSide
  sign.material.forceSinglePass = true
  const seams = [],
    glints = []
  // Suspend the oval from the upper window rail, just inside the glass.
  const rail = 3.92
  const rim = sign.position.y + 0.18
  for (const offset of [-0.33, 0.33]) {
    const x = sign.position.x + offset
    seams.push(new T.BoxGeometry(0.012, rail - rim, 0.012).translate(x, (rail + rim) / 2, 0.097))
    seams.push(new T.BoxGeometry(0.036, 0.052, 0.018).translate(x, rim + 0.02, 0.097))
  }
  for (let i = 0; i <= 6; i++) {
    const x = ((i - 3) * 10) / 6
    seams.push(new T.BoxGeometry(0.082, 4.8, 0.15).translate(x, 2.4, 0.009))
    glints.push(new T.BoxGeometry(0.01, 4.8, 0.01).translate(x - 0.03, 2.4, 0.086))
  }
  for (const y of [0.11, rail, 4.72]) {
    seams.push(new T.BoxGeometry(10, 0.15, 0.17).translate(0, y, 0.017))
    glints.push(new T.BoxGeometry(10, 0.009, 0.005).translate(0, y + 0.063, 0.104))
  }
  for (const [parts, color] of [
    [seams, 0x1c182e],
    [glints, 0x81749e],
  ]) {
    group.add(new T.Mesh(mergeGeometries(parts), new T.MeshLambertMaterial({ color })))
  }
  return group
}
