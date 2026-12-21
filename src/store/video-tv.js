import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { painted } from './textures.js'

// Keep the screen and deck separate for tuning the picture and operating the VCR.
export function television() {
  const group = new T.Group()
  const vcr = new T.Group()
  group.add(vcr)
  const plastic = new T.MeshPhongMaterial({ vertexColors: true, shininess: 23, specular: 0x17151b })
  const parts = []
  const black = 0x101016,
    charcoal = 0x292930,
    silver = 0x96959b
  function add(geo, color, x, y, z) {
    const g = geo.index ? geo.toNonIndexed() : geo
    const c = new T.Color(color)
    const rgb = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < rgb.length; i += 3) c.toArray(rgb, i)
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    parts.push(g.translate(x, y, z))
  }
  function box(color, x, y, z, w, h, d, r) {
    add(r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), color, x, y, z)
  }
  function knob(color, x, y, z, radius, depth) {
    add(new T.CylinderGeometry(radius, radius, depth, 28).rotateX(Math.PI / 2), color, x, y, z)
  }
  function finish(parent) {
    parent.add(new T.Mesh(mergeGeometries(parts), plastic))
    parts.length = 0
  }
  function label(parent, map, x, y, z, w, h) {
    const face = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    face.position.set(x, y, z)
    parent.add(face)
  }

  // A deep tube, stepped vents on the back and a two-piece moulded surround.
  box(charcoal, 0, 0.916, -0.075, 1.72, 1.28, 0.57, 0.07)
  box(black, 0, 0.935, -0.32, 1.31, 1.05, 0.26, 0.075)
  box(black, 0, 0.92, 0.205, 1.78, 1.3, 0.07, 0.03)
  box(0x39383f, 0, 0.92, 0.3, 1.8, 1.32, 0.16, 0.046)
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 10; i++)
      box(black, sign * 0.86, 1.21 + i * 0.025, -0.046, 0.004, 0.012, 0.38)
    box(black, sign * 0.55, 0.244, 0.02, 0.19, 0.032, 0.64, 0.01)
  }
  // The bezel projects beyond the glass at the edges of the screen.
  box(0x19191e, 0, 0.95, 0.387, 1.452, 1.116, 0.062, 0.03)
  box(0x48484e, 0, 0.95, 0.403, 1.421, 1.08, 0.04, 0.019)
  box(black, 0, 0.95, 0.411, 1.415, 1.07, 0.032, 0.016)
  const grille = painted(
    96,
    768,
    (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, w, 0)
      grad.addColorStop(0, '#16161a')
      grad.addColorStop(0.35, '#37353b')
      grad.addColorStop(1, '#24232b')
      c.fillStyle = grad
      c.fillRect(0, 0, w, h)
      for (let y = 5; y < h - 4; y += 6)
        for (let x = 5 + (y % 4); x < w - 3; x += 6) {
          c.fillStyle = '#6d6b71'
          c.fillRect(x, y + 3, 3, 1)
          c.fillStyle = '#09080f'
          c.fillRect(x, y, 3, 3)
        }
    },
    8,
  )
  for (const side of [-1, 1]) {
    box(black, side * 0.798, 0.95, 0.379, 0.13, 1.087, 0.024, 0.012)
    label(group, grille, side * 0.798, 0.95, 0.392, 0.12, 1.06)
  }
  // Button bank, brushed trim and three front composite jacks.
  box(black, 0, 0.338, 0.38, 1.43, 0.069, 0.011, 0.005)
  label(
    group,
    painted(320, 66, (c, w, h) => {
      c.fillStyle = '#161619'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#eeeae5'
      c.font = 'bold 48px Georgia'
      c.textAlign = 'center'
      c.fillText('H I B A R U', 160, 49)
    }),
    0,
    0.338,
    0.388,
    0.257,
    0.053,
  )
  for (let i = 0; i < 6; i++)
    box(0x636369, -0.55 + i * 0.056, 0.338, 0.389, 0.049, 0.023, 0.018, 0.004)
  for (const [i, col] of [0xe9bd41, 0xefe9dc, 0xbe3a36].entries()) {
    knob(col, 0.325 + i * 0.05, 0.338, 0.394, 0.017, 0.016)
    knob(black, 0.325 + i * 0.05, 0.338, 0.403, 0.01, 0.005)
  }
  knob(silver, 0.619, 0.338, 0.39, 0.03, 0.018)
  knob(charcoal, 0.619, 0.338, 0.4, 0.024, 0.01)
  knob(0x70fb75, 0.554, 0.338, 0.389, 0.007, 0.009)
  finish(group)

  // Bow the glass, preserving the entire 4:3 picture and its original UVs.
  const glass = new T.PlaneGeometry(1.36, 1.02, 40, 32)
  const p = glass.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / 0.68,
      v = p.getY(i) / 0.51
    const r2 = u * u + v * v
    p.setXYZ(i, 0.68 * u * (1 - 0.022 * v * v), 0.51 * v * (1 - 0.026 * u * u), 0.022 - 0.01 * r2)
  }
  const screen = new T.Mesh(glass, new T.MeshBasicMaterial({ color: 0xffffff }))
  screen.position.set(0, 0.95, 0.428)
  group.add(screen)
  const reflection = painted(768, 576, (c, w, h) => {
    const falloff = c.createRadialGradient(w * 0.48, h * 0.48, 120, w * 0.48, h * 0.48, 475)
    falloff.addColorStop(0, 'rgba(0,0,12,0)')
    falloff.addColorStop(0.78, 'rgba(0,0,14,.06)')
    falloff.addColorStop(1, 'rgba(0,0,16,.48)')
    c.fillStyle = falloff
    c.fillRect(0, 0, w, h)
    const light = c.createLinearGradient(0, 0, 90, 245)
    light.addColorStop(0, 'rgba(235,241,255,.22)')
    light.addColorStop(1, 'rgba(235,241,255,0)')
    c.fillStyle = light
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(w, 0)
    c.quadraticCurveTo(140, 44, 0, h * 0.87)
    c.fill()
    c.fillStyle = 'rgba(230,240,255,.23)'
    c.beginPath()
    c.ellipse(110, 23, 74, 4, -0.08, 0, 2 * Math.PI)
    c.fill()
  })
  const sheen = new T.Mesh(
    glass,
    new T.MeshBasicMaterial({ map: reflection, transparent: true, depthWrite: false }),
  )
  sheen.raycast = () => {}
  sheen.position.copy(screen.position)
  sheen.position.z += 0.001
  group.add(sheen)

  // Hi-fi VHS deck. The display and legends stay lit in the dark.
  for (const x of [-0.59, 0.59]) box(black, x, 0.017, 0.02, 0.124, 0.034, 0.59, 0.008)
  box(charcoal, 0, 0.127, 0.018, 1.55, 0.202, 0.779, 0.018)
  box(black, 0, 0.129, 0.401, 1.54, 0.179, 0.033, 0.014)
  box(0x676671, 0, 0.21, 0.418, 1.5, 0.006, 0.008)
  box(0x3b3941, -0.365, 0.151, 0.42, 0.632, 0.093, 0.02, 0.008)
  box(black, -0.365, 0.104, 0.425, 0.598, 0.008, 0.009)
  label(
    vcr,
    painted(700, 80, (c, w, h) => {
      c.fillStyle = '#343439'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#dedcdc'
      c.font = 'italic bold 46px Arial'
      c.fillText('VHS', 22, 57)
      c.font = 'bold 28px Arial'
      c.fillText('4 HEAD     •     HI-FI STEREO', 282, 51)
    }),
    -0.365,
    0.151,
    0.431,
    0.6,
    0.07,
  )
  box(0x535259, 0.194, 0.136, 0.42, 0.404, 0.12, 0.018, 0.009)
  label(
    vcr,
    painted(504, 140, (c, w, h) => {
      c.fillStyle = '#091511'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#65ffd3'
      c.shadowColor = '#36ffbc'
      c.shadowBlur = 13
      c.font = '94px monospace'
      c.fillText('11:11', 28, 104)
      c.font = 'bold 26px monospace'
      c.fillText('SP   ▶', 366, 59)
      c.fillText('STEREO', 366, 99)
    }),
    0.194,
    0.136,
    0.431,
    0.387,
    0.104,
  )
  for (let i = 0; i < 5; i++)
    box(i === 4 ? 0xa6242e : 0x68666f, -0.345 + i * 0.065, 0.07, 0.423, 0.057, 0.024, 0.025, 0.005)
  knob(0x6a6971, -0.637, 0.07, 0.424, 0.02, 0.02)
  knob(0x3b3840, 0.588, 0.126, 0.418, 0.079, 0.025)
  knob(silver, 0.588, 0.126, 0.434, 0.064, 0.014)
  knob(charcoal, 0.588, 0.126, 0.443, 0.052, 0.011)
  knob(black, 0.618, 0.126, 0.449, 0.011, 0.002)
  finish(vcr)
  return { group, screen, vcr }
}
