import * as T from 'three'
import { photo, rand } from './textures.js'

// Keep a strip's baseline on its shelf. Coordinates are measured on a
// 650-unit contact sheet, before the image is normalized to texture UVs.
const boards = [ [0, 109], [118, 225], [234, 337], [345, 442], [450, 542], [551, 646] ]

export function shelfArt(scene) {
  const strips = ['shelves', 'spines'].map(name => ({ name, vertices: [], uv: [], indices: [], colors: [] }))
  const paperbacks = [[0,105],[115,214],[227,322],[335,429],[441,534],[544,645]]
  const recent = []
  function shelf(x, y, z, w, h, angle = 0, narrow = false) {
    const dx = Math.cos(angle), dz = -Math.sin(angle)
    let row = Math.floor(rand() * boards.length)
    let first = Math.floor(rand() * 2)
    while (recent.includes(row + 6 * first)) {
      row = (row + 1) % 6
      if (!row) first = 1 - first
    }
    recent.push(row + 6 * first)
    if (recent.length > 8) recent.shift()
    const spines = narrow || rand() < 0.61
    const strip = strips[spines ? 1 : 0]
    const [top, bottom] = (spines ? paperbacks : boards)[row]
    const length = Math.min(560, (bottom - top) * w / h * (spines ? 1.39 : 1.14))
    const left = (650 - length) * (first + rand()) / 2
    const n = strip.vertices.length / 3
    for (const [v, shade] of [[0, 0.58], [0.08, 1], [0.65, 0.97], [1, 0.32]]) {
      for (const u of [0, 1]) {
        const offset = w * (u - 0.5)
        strip.vertices.push(x + dx * offset, y + (v - 0.5) * h, z + dz * offset)
        strip.uv.push((left + length * u) / 650, 1 - (bottom - v * (bottom - top)) / 650)
        strip.colors.push(shade, shade, shade)
      }
    }
    for (let i = n; i < n + 6; i += 2)
      strip.indices.push(i, i + 1, i + 3, i, i + 3, i + 2)
  }
  function batch(strip) {
    if (!strip.vertices.length) return
    const bays = new T.BufferGeometry()
    bays.setAttribute('position', new T.Float32BufferAttribute(strip.vertices, 3))
    bays.setAttribute('uv', new T.Float32BufferAttribute(strip.uv, 2))
    bays.setAttribute('color', new T.Float32BufferAttribute(strip.colors, 3))
    bays.setIndex(strip.indices)
    bays.computeVertexNormals()
    scene.add(new T.Mesh(bays, new T.MeshLambertMaterial({ map: photo(strip.name), vertexColors: true, color: strip.name === 'shelves' ? 0xffffff : 0xded5bb })))
  }
  return { shelf, finish: () => strips.forEach(batch) }
}
