import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Joists and cast-iron connections, laid out in metres. All straight sections
// share the room's instanced batches. Turned pieces share a mesh per finish.
export function loft({ add, box, halo, wood, trim, post, dark, gold, light }) {
  const iron = new T.MeshPhongMaterial({ color: 0x322a24, specular: 0x796758, shininess: 20 })
  // Open louvers must show their inner faces when viewed straight from below.
  const enamel = new T.MeshPhongMaterial({ color: 0xf3e8d6, specular: 0x887868, side: T.DoubleSide })
  const zinc = new T.MeshPhongMaterial({
    color: 0xbdbcb4, specular: 0xe4d9bf, shininess: 23, vertexColors: true,
  })
  const milk = new T.MeshBasicMaterial({ vertexColors: true })
  const batches = new Map()
  const quarter = Math.PI / 2
  function append(material, geometry, x, y, z) {
    if (!batches.has(material)) batches.set(material, [])
    batches.get(material).push(geometry.translate(x, y, z))
  }
  function tint(geometry, colorAt) {
    const points = geometry.attributes.position
    const colors = new Float32Array(points.count * 3)
    for (let i = 0; i < points.count; i++) {
      colorAt(points.getX(i), points.getY(i), points.getZ(i)).toArray(colors, 3 * i)
    }
    geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
    return geometry
  }
  function turned(mat, x, y, z, r, h, sides = 12, tilt = 0) {
    const g = new T.CylinderGeometry(r, r, h, sides).rotateX(tilt)
    append(mat, g, x, y, z)
  }
  function bright(g) {
    return tint(g, () => new T.Color(0xfffcea))
  }

  // Decking, visible end grain, and iron splice plates on the main timber bents.
  box(0, 5.4, 3.64, 14.6, 0.2, 7.76, dark)
  for (let i = 0; i < 60; i++) {
    box((i - 29.5) * 0.24, 5.278, 3.64, 0.235, 0.046, 7.68, i % 7 < 2 ? post : wood)
  }
  const beams = [-6.87, -3.42, 0, 3.42, 6.87]
  for (let n = 0; n <= 10; n++) {
    const z = 0.045 + n * 0.724
    box(0, 5.098, z, 14.46, 0.315, 0.136, wood)
    box(0, 4.94, z, 14.46, 0.018, 0.119, trim)
  }
  for (const x of beams) {
    box(x, 4.775, 3.64, 0.32, 0.338, 7.65, post)
    for (const s of [-1, 1]) {
      box(x + s * 0.147, 4.611, 3.64, 0.026, 0.02, 7.65, trim)
    }
    for (const z of [0.59, 3.66, 6.98]) {
      box(x, 4.741, z, 0.343, 0.3, 0.224, iron)
      for (const t of [-1, 1]) {
        const dz = z + t * 0.067
        turned(iron, x, 4.577, dz, 0.029, 0.036, 6)
        for (const s of [-1, 1]) {
          box(x + s * 0.179, 4.736, dz, 0.022, 0.04, 0.04, dark)
        }
      }
    }
  }

  // Galvanized trunk. Narrow fluctuations around the pipe imitate the long
  // strip reflections of the ceiling lamps, including where light is indirect.
  const ductY = 4.355, ductZ = 2.74
  function pipe(x, length, r, gain) {
    const g = new T.CylinderGeometry(r, r, length, 48).rotateZ(quarter)
    tint(g, (_, y, z) => {
      const a = Math.atan2(y, z)
      const v = 0.65 + 0.29 * Math.cos(4 * a + 0.91) + 0.1 * Math.sin(9 * a)
      return new T.Color(v * gain, (v + 0.04) * gain, (v + 0.09) * gain)
    })
    append(zinc, g, x, ductY, ductZ)
  }
  pipe(0.1, 14.54, 0.21, 1)
  for (let n = -5; n <= 5; n++) {
    const x = 1.32 * n
    pipe(x, 0.042, 0.219, 0.62)
    pipe(x + 0.019, 0.011, 0.221, 1.27)
    if (n % 2) continue
    for (const s of [-1, 1]) {
      box(x, 4.698, ductZ + s * 0.23, 0.011, 1.102, 0.011, iron)
    }
    box(x, 4.13, ductZ, 0.048, 0.03, 0.535, iron)
  }
  for (const x of [-4.68, -1.86, 1.86, 4.68]) {
    turned(enamel, x, 4.14, ductZ, 0.148, 0.174, 24)
    turned(iron, x, 4.06, ductZ, 0.265, 0.05, 24)
    for (let n = 0; n < 4; n++) {
      const r = 0.277 - 0.052 * n
      const flare = new T.CylinderGeometry(r - 0.038, r, 0.039, 24, 1, true)
      append(enamel, flare, x, 4.048 - n * 0.014, ductZ)
    }
    turned(enamel, x, 3.99, ductZ, 0.088, 0.025, 24)
  }

  // Two suspended tracks. The white cans pivot independently on their yokes.
  for (const z of [1.12, 5.92]) {
    const toward = z < 3 ? -1 : 1
    for (const x of beams) {
      turned(iron, x, 4.476, z, 0.009, 0.272, 6)
    }
    box(0, 4.327, z, 13.86, 0.043, 0.044, iron)
    for (const x of [-5.37, -3.74, -1.21, 1.21, 3.74, 5.37]) {
      const pitch = -toward * (Math.abs(x) < 2 ? 0.52 : 0.35)
      box(x, 4.299, z, 0.093, 0.06, 0.058, iron)
      for (const s of [-1, 1]) {
        box(x + s * 0.073, 4.219, z, 0.014, 0.165, 0.027, iron)
      }
      turned(enamel, x, 4.145, z, 0.064, 0.164, 12, pitch)
      const y = 4.145 - 0.086 * Math.cos(pitch)
      const front = z - 0.086 * Math.sin(pitch)
      turned(iron, x, y, front, 0.066, 0.016, 12, pitch)
      const bulb = new T.CylinderGeometry(0.052, 0.052, 0.012, 12).rotateX(pitch)
      append(milk, bright(bulb), x, y - 0.012, front)
    }
  }

  // Bell-shaped pressed opal glass with a rolled rim and a brass gallery.
  const profile = [
    [0, -0.15], [0.086, -0.148], [0.166, -0.121], [0.203, -0.077],
    [0.213, -0.04], [0.214, -0.013], [0.219, -0.005], [0.217, 0.01],
    [0.202, 0.03], [0.16, 0.061], [0.093, 0.11], [0.079, 0.153],
    [0.076, 0.17], [0, 0.17],
  ].map(([r, y]) => new T.Vector2(r, y))
  for (const s of [-1, 1]) {
    for (const [offset, z, y] of [[2.54, 1.53, 3.876], [1.58, 4.39, 3.73]]) {
      const x = s * offset
      turned(iron, x, 4.93, z, 0.072, 0.082, 16)
      const drop = 4.91 - y - 0.24
      turned(iron, x, 4.91 - drop / 2, z, 0.012, drop, 8)
      turned(gold, x, y + 0.226, z, 0.031, 0.089)
      turned(iron, x, y + 0.186, z, 0.082, 0.059, 20)
      turned(gold, x, y + 0.157, z, 0.088, 0.013, 20)
      const shade = new T.LatheGeometry(profile, 24)
      tint(shade, (_, v) => {
        const power = Math.min(1, 0.36 + 0.77 * Math.cos((v + 0.04) * 7.4))
        return new T.Color(1, 0.56 + 0.42 * power, 0.27 + 0.61 * power)
      })
      append(milk, shade, x, y, z)
      halo(x, y - 0.058, z, 1.67, 0.43, '#ffdf96')
      if (z > 3) light(x, y - 0.21, z, 2.14, 4.45, '#ffd395')
    }
  }
  for (const [finish, parts] of batches) {
    const g = mergeGeometries(parts)
    add(new T.Mesh(g, finish), 0, 0, 0)
  }
}
