import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { painted, rand } from './textures.js'
import { games } from './video-games.js'
import { kiosk } from './video-kiosk.js'

function panel(parent, map, x, y, z, w, h, cutout = false) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, alphaTest: cutout ? 0.4 : 0 }),
  )
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}
function column() {
  return painted(
    256,
    1280,
    (c, w, h) => {
      c.fillStyle = '#19181b'
      c.fillRect(0, 0, w, h)
      c.save()
      c.translate(w / 2, h / 2)
      c.rotate(-Math.PI / 2)
      c.font = 'bold 113px monospace'
      c.textAlign = 'center'
      c.fillStyle = '#fffdf4'
      c.fillText('BUY. SELL. TRADE.', 0, 38, 1120)
      c.restore()
      c.fillStyle = '#19181b'
      for (let i = 0; i < 5500; i++) c.fillRect(rand() * w, rand() * h, rand() ** 4 * 6, rand() * 5)
    },
    18,
  )
}
function fencing() {
  return painted(512, 512, (c, w, h) => {
    for (const [offset, color] of [
      [3, '#222326'],
      [0, '#96928d'],
      [-1, '#e9e9df'],
    ]) {
      c.lineWidth = offset === -1 ? 1.5 : 4
      c.strokeStyle = color
      for (let x = -512; x <= 1024; x += 64) {
        c.beginPath()
        c.moveTo(x + offset, 0)
        c.lineTo(x + offset + w, h)
        c.moveTo(x + offset, 0)
        c.lineTo(x + offset - w, h)
        c.stroke()
      }
    }
  })
}

export function gameInterior(invalidate) {
  const group = games(invalidate)
  const demo = kiosk()
  demo.group.position.set(0, 0, -1.65)
  group.add(demo.group)
  return { group, demo }
}

export function kioskView(aspect, point) {
  const height = Math.max(2.44, 2.32 / aspect)
  return {
    eye: point(0, 1.52, 1.03),
    look: point(0, 1.17, -1.65),
    fov: (Math.atan(height / 4.47) * 360) / Math.PI,
  }
}

export function gameStore(logo, invalidate) {
  const { group, demo } = gameInterior(invalidate)
  const steel = [],
    trim = []
  const mesh = fencing()
  mesh.wrapS = mesh.wrapT = T.RepeatWrapping
  mesh.repeat.set(2.8, 2.2)
  const banners = column()
  const corrugated = painted(
    1536,
    224,
    (c, w, h) => {
      for (let i = 0; i < w; i += 25) {
        const g = c.createLinearGradient(i, 0, i + 25, 0)
        for (const [t, col] of [
          [0, '#494446'],
          [0.18, '#86837c'],
          [0.36, '#f1f0e5'],
          [0.85, '#bcb7aa'],
          [1, '#535153'],
        ])
          g.addColorStop(t, col)
        c.fillStyle = g
        c.fillRect(i, 0, 25, h)
      }
      c.fillStyle = '#17141c33'
      c.fillRect(0, 0, w, 12)
    },
    9,
  )
  function tube(x, y, length, up = true) {
    const g = new T.CylinderGeometry(0.047, 0.047, length, 10)
    if (!up) g.rotateZ(Math.PI / 2)
    steel.push(g.translate(x, y, 0.05))
  }
  for (const side of [-1, 1]) {
    const x = side * 1.67
    trim.push(new T.BoxGeometry(0.73, 3.24, 0.54).translate(x, 1.62, -0.06))
    const ad = panel(group, banners, x, 1.62, 0.218, 0.724, 3.225)
    if (side === 1) ad.rotation.z = Math.PI
    for (const post of [2.12, 4.04, 5.72, 7.39]) tube(side * post, 1.98, 3.96)
    tube(4.755 * side, 3.74, 5.27, false)
    tube(4.755 * side, 0.18, 5.27, false)
    panel(group, mesh, 4.755 * side, 1.96, 0, 5.27, 3.56, true)
  }
  trim.push(new T.BoxGeometry(4.16, 0.64, 0.5).translate(0, 3.48, -0.05))
  panel(group, corrugated, 0, 3.48, 0.208, 4.16, 0.62)
  tube(0, 3.83, 4.32, false)
  tube(0, 3.15, 4.32, false)
  group.add(new T.Mesh(mergeGeometries(trim), new T.MeshLambertMaterial({ color: 0x181719 })))
  group.add(
    new T.Mesh(
      mergeGeometries(steel),
      new T.MeshPhongMaterial({ color: 0xbdbab3, shininess: 33, specular: 0xd0d3d7 }),
    ),
  )
  const sign = panel(group, logo, 0, 3.53, 0.269, 2.49, 1.6, true)
  sign.rotation.z = -0.065
  return { group, sign, demo }
}
