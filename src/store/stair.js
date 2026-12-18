import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// The sawtooth treads are carried on a pair of exposed sloping stringers.
// The last newel lines up with the gallery rail on the right.
export function stair({ add, box, pool, wood, trim, dark, post, gold }) {
  const start = 3.295, end = 6.86, landing = 2.60
  const steps = 14, run = (end - start) / steps, rise = landing / steps
  const slope = rise / run
  const angle = Math.atan(slope)
  const reach = Math.cos(angle)
  const outside = 0.95
  const height = x => (x - start) * slope
  const rail = x => height(x) + 0.92
  const carpet = new T.MeshLambertMaterial({ color: '#1a4335' })
  const brass = new T.MeshPhongMaterial({
    color: '#ac7849', specular: '#ffd69b', shininess: 39,
  })
  const steel = new T.MeshPhongMaterial({
    color: '#4b3930', specular: '#dcc6aa', shininess: 22,
  })
  const maple = new T.MeshPhongMaterial({
    map: trim.map ?? null, color: trim.map ? 0xffffff : 0xbb7948,
    specular: '#d39b63', shininess: 48,
  })
  const parts = new Map()
  function part(mat, geo, x, y, z) {
    if (!parts.has(mat)) parts.set(mat, [])
    parts.get(mat).push(geo.translate(x, y, z))
  }
  function rod(mat, x, y, z, radius, length, tilt = 0, segments = 8) {
    const cylinder = new T.CylinderGeometry(radius, radius, length, segments)
    part(mat, cylinder.rotateZ(tilt), x, y, z)
  }
  function bolt(x, y, z) {
    const head = new T.CylinderGeometry(0.017, 0.017, 0.014, 6)
    part(brass, head.rotateX(Math.PI / 2), x, y, z)
  }
  function beam(x0, x1, offset, z, h, d, material) {
    const x = (x0 + x1) / 2
    box(x, height(x) + offset, z, (x1 - x0) / reach, h, d, material, angle)
  }

  pool(5.45, 0.54, 6, 2.45, 0x170e08, 0.98)
  for (const z of [0.065, outside]) {
    beam(start + 0.06, end, -0.071, z, 0.293, 0.118, dark)
    beam(start + 0.04, end, 0.107, z, 0.029, 0.145, wood)
    beam(start + 0.16, end, -0.253, z, 0.034, 0.13, wood)
  }
  // Through-bolted header and timber support under the upper flight.
  const pier = 6.12
  const clear = height(pier) - 0.22
  box(pier, clear / 2, 0.792, 0.195, clear, 0.216, post)
  box(pier, 0.097, 0.792, 0.232, 0.194, 0.25, steel)
  box(pier, clear - 0.104, 0.792, 0.246, 0.13, 0.25, steel)
  box(pier, clear - 0.637, 0.78, 0.252, 0.074, 0.249, wood)
  box(pier - 0.239, clear - 0.478, 0.78, 0.485, 0.11, 0.156, wood, -0.596)
  box(pier + 0.284, clear - 0.137, 0.78, 1.02, 0.145, 0.15, wood, 1.062)
  for (const x of [pier - 0.067, pier + 0.067]) {
    bolt(x, 0.114, 0.924)
    bolt(x, clear - 0.104, 0.924)
  }

  for (let i = 0; i < steps; i++) {
    const x = start + i * run, y = (i + 1) * rise
    const middle = x + (run - 0.025) / 2
    // Clipped inside corner clears the end of the adjacent bookcase.
    const back = i === 0 ? 0.36 : -0.048
    const depth = 0.91 - back
    const width = i === 0 ? 0.43 : 0.73
    const z = back + depth / 2
    box(x + 0.017, y - rise / 2, z, 0.034, rise, depth, wood)
    box(middle, y - 0.034, z, run + 0.025, 0.054, depth, trim)
    box(middle, y - 0.004, z, run + 0.026, 0.016, width, carpet)
    box(x - 0.004, y - rise / 2, z, 0.011, rise, width, carpet)
    box(x - 0.021, y - 0.022, z, 0.014, 0.046, width, carpet)
    box(x + run - 0.019, y + 0.013, z, 0.013, 0.015, width + 0.045, gold)
    if (i % 2 === 1) bolt(x, height(x) - 0.071, outside + 0.061)
  }

  // Blackened metal spindles sit in tiny burnished sockets. The hand-worn
  // maple grip is rounded above a bevelled apron and a slim brass bead.
  const foot = start + 0.049
  const mid = (foot + end) / 2
  const length = (end - foot) / reach
  beam(foot, end, 0.856, outside, 0.065, 0.091, wood)
  rod(maple, mid, rail(mid), outside, 0.058, length, angle - Math.PI / 2, 16)
  rod(brass, mid, rail(mid) - 0.062, outside + 0.046, 0.006, length, angle - Math.PI / 2)
  for (let i = 1; i < 2 * steps; i++) {
    if (i === steps) continue
    const x = foot + (end - foot) * i / (steps * 2)
    const y = height(x)
    rod(steel, x, y + 0.468, outside, 0.011, 0.718)
    rod(brass, x, y + 0.157, outside, 0.017, 0.062)
  }

  const turning = [
    [0, 0.072], [0.016, 0.072], [0.023, 0.054], [0.041, 0.043],
    [0.055, 0.061], [0.071, 0.064], [0.095, 0.041], [0.114, 0.036],
    [0.132, 0.056], [0.146, 0.056],
  ].map(([y, radius]) => new T.Vector2(radius, y))
  for (const x of [foot, mid, end]) {
    const top = rail(x)
    const base = Math.max(0, height(x) - 0.09)
    const w = x === mid ? 0.079 : 0.124
    box(x, (top + base) / 2, outside, w, top - base, w, post)
    for (const y of [base + 0.17, top - 0.168]) {
      box(x, y, outside, w + 0.02, 0.056, w + 0.02, wood)
      box(x, y + 0.036, outside, w + 0.03, 0.016, w + 0.03, trim)
    }
    if (x === mid) continue
    box(x, top + 0.024, outside, 0.143, 0.089, 0.143, trim)
    part(maple, new T.LatheGeometry(turning, 16), x, top + 0.063, outside)
    part(maple, new T.SphereGeometry(0.083, 16, 12), x, top + 0.264, outside)
  }
  for (const [material, pieces] of parts) {
    add(new T.Mesh(mergeGeometries(pieces), material), 0, 0, 0)
  }
}
