import * as T from 'three'

const V = (x, y, z) => new T.Vector3(x, y, z)
const { sin, cos, PI } = Math
let foliage, stems, clay

// One shared, mipmapped vein pattern for all leaves. The broad pale rib
// tapers towards the point, with fine veins branching towards the margins.
function materials() {
  if (foliage) return
  const size = 128
  const pixels = new Uint8Array(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    const u = Math.abs(((i % size) + 0.5) / size * 2 - 1)
    const t = Math.floor(i / size) / size
    const branch = Math.sin(PI * (t * 7 - u * (1.5 - t) - 0.6 * u * u))
    const rib = Math.max(0, 1 - u * (20 + 35 * t))
    const grain = sin(i * 13.9) * sin(i * 9.03)
    const light = 156 + 19 * u + 68 * rib + 25 * branch ** 28 + 11 * grain
    pixels.set([light, light, light * 0.9, 255], i * 4)
  }
  const map = new T.DataTexture(pixels, size, size)
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  foliage = new T.MeshPhongMaterial({
    map, vertexColors: true, side: T.DoubleSide,
    specular: 0x374635, shininess: 27,
  })
  stems = new T.MeshLambertMaterial({ color: 0x4c662d, side: T.DoubleSide })
  clay = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x190e07 })
}

export function plant(seed = 17) {
  materials()
  const group = new T.Group()
  group.name = 'Trailing philodendron'
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const vary = (n) => (random() - 0.5) * n
  const pot = new T.LatheGeometry([
    [0.092, 0], [0.098, 0.012], [0.1, 0.033], [0.13, 0.171],
    [0.145, 0.173], [0.145, 0.215], [0.14, 0.219], [0.127, 0.219],
    [0.123, 0.194], [0.0001, 0.194],
  ].map(([x, y]) => new T.Vector2(x, y)), 24)
  const patina = []
  for (let i = 0; i < pot.attributes.position.count; i++) {
    const row = i % 10
    const color = new T.Color(row >= 8 ? '#2e190e' : '#93472b')
    color.multiplyScalar([0.35, 0.57, 0.95, 0.58, 0.97, 1.1, 1.31, 1.1, 1, 1][row] + vary(0.1))
    patina.push(color.r, color.g, color.b)
  }
  pot.setAttribute('color', new T.Float32BufferAttribute(patina, 3))
  group.add(new T.Mesh(pot, clay))

  const vines = [], links = []
  function branch(points, radius) {
    // Thin tapering shoots with a shared ring at each bend.
    const axis = V(0, 0, 1)
    for (let i = 0; i < points.length; i++) {
      const start = vines.length / 3
      const dir = points[Math.min(points.length - 1, i + 1)].clone()
        .sub(points[Math.max(0, i - 1)]).normalize()
      const cross = V(0, 0, 0).crossVectors(axis, dir).normalize()
      axis.crossVectors(dir, cross)
      const r = radius * (1 - 0.54 * i / (points.length - 1))
      for (let j = 0; j < 3; j++) {
        const a = j * PI * 2 / 3
        const p = points[i].clone().addScaledVector(axis, cos(a) * r)
          .addScaledVector(cross, sin(a) * r)
        vines.push(p.x, p.y, p.z)
        const m = start + j, n = start + (j + 1) % 3
        if (i) links.push(m - 3, n - 3, m, m, n - 3, n)
      }
    }
  }

  const positions = [], indices = [], colors = [], uvs = []
  const greens = [0x3f763d, 0x4e863e, 0x305932, 0x2f6339, 0x558745, 0x759744]
  function leaf(base, angle, pitch, length, youth) {
    const right = V(cos(angle), 0, -sin(angle))
    const out = V(sin(angle), 0, cos(angle))
    const down = out.clone().multiplyScalar(cos(pitch)).addScaledVector(V(0, 1, 0), -sin(pitch))
    const normal = V(0, 0, 0).crossVectors(down, right)
    const width = length * (0.355 + vary(0.09))
    const curl = 0.13 + random() * 0.15
    const roll = vary(0.85), bend = vary(0.22)
    const green = new T.Color(greens[Math.floor(random() * (youth ? 6 : 5))])
    green.multiplyScalar(youth ? 1.3 : 0.9 + vary(0.27))
    function vertex(u, t, row) {
      const lift = 0.23 * sin(PI * t) - curl * t ** 3
      const fold = (0.26 * Math.abs(u) - 0.37 * u * u + roll * u) * width
      const p = base.clone().addScaledVector(down, length * t)
        .addScaledVector(right, width * u + length * bend * t * t)
        .addScaledVector(normal, length * lift + fold)
      positions.push(p.x, p.y, p.z)
      uvs.push(0.5 + u * 0.5, (t + 0.17) / 1.17)
      const value = (row ? 1 : 0.82) * (u === 0 ? 1.04 : 0.96 + vary(0.12))
      colors.push(green.r * value, green.g * value, green.b * value)
    }
    // Paired lobes rise behind the petiole. Each subsequent row narrows
    // towards a single gently downturned tip.
    const first = positions.length / 3
    for (const u of [-0.85, -0.42, 0, 0.42, 0.85])
      vertex(u, !u ? 0 : Math.abs(u) < 0.5 ? -0.145 : -0.075, 0)
    for (const [row, w] of [[0.13, 1], [0.34, 0.93], [0.55, 0.63], [0.78, 0.3]])
      for (const u of [-1, -0.46, 0, 0.46, 1]) vertex(w * u, row, row)
    vertex(0, 1, 1)
    for (let j = 0; j < 4; j++) {
      for (let k = first + j; k < first + 20; k += 5)
        indices.push(k, k + 5, k + 1, k + 1, k + 5, k + 6)
      indices.push(first + j + 20, first + 25, first + j + 21)
    }
  }

  for (let i = 0; i < 24; i++) {
    const a = i * 2.4 + vary(0.35)
    const radius = 0.215 - 0.16 * i / 24 + vary(0.05)
    const h = 0.32 + 0.21 * i / 24 + vary(0.06)
    const p = V(radius * sin(a), h, radius * cos(a))
    branch([V(0, 0.19, 0), V(p.x * 0.38, h - 0.05, p.z * 0.38), p], 0.005)
    leaf(p, a + vary(0.53), 1.04 - i * 0.067 + vary(0.59), 0.195 + vary(0.06), i > 17)
  }

  for (const [side, length, count] of [[-1, 0.72, 10], [1, 0.61, 9], [0, 0.49, 7]]) {
    const phase = random() * PI
    const path = [V(0, 0.19, 0), V(0.12 * side, 0.32, 0.11)]
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1)
      const p = V(side * (0.22 + 0.068 * sin(t * PI)) + 0.031 * sin(phase + 8 * t),
        0.316 - length * t, 0.32 + 0.039 * cos(t * 9 + phase) + (side ? 0 : 0.06))
      path.push(p)
      const sign = i % 2 ? -1 : 1
      const base = p.clone().add(V(0.052 * sign, 0.018, 0.031))
      branch([p, base], 0.0038)
      leaf(base, sign * (0.72 + vary(0.7)), 1.22 + vary(0.65), 0.167 - t * 0.044 + vary(0.038), i === count - 1)
    }
    branch(path, 0.006)
  }

  for (const [data, index, material] of [[positions, indices, foliage], [vines, links, stems]]) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(data, 3))
    geo.setIndex(index)
    if (material === foliage) {
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
    }
    geo.computeVertexNormals()
    group.add(new T.Mesh(geo, material))
  }
  return group
}
