import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { timber, placard, photo } from './textures.js'

// Cover positions in issues.webp, counted from the top left.
const archive = (title, id) => ({
  title,
  url: 'https://archive.org/details/' + id,
  embed: 'https://archive.org/embed/' + id,
})
const issues = {
  1: archive('MacAddict', 'MacAddict-088-200312'),
  2: archive('Electronic Gaming Monthly', 'electronic-gaming-monthly-issue-171-october-2003'),
  4: archive('Linux Journal', 'linux-journal-issue-116-2003-12'),
  5: archive('The Magazine', 'the-magazine-not-for-adults-december-2003_202501'),
  7: archive('GamePro', 'GamePro_Issue_182_November_2003'),
  9: { url: 'https://web.archive.org/web/20050124011449/http://www.time.com:80/time/magazine/0,9263,7601031229,00.html' },
  10: archive('Nintendo Power', 'nintendo-power-issue-173-november-2003'),
  13: archive('Computer Gaming World', 'Computer_Gaming_World_Issue_233'),
  18: archive('Wizard', 'wizard-magazine-146-dec-2003-cover-1-of-3-red-fox-ocd'),
  19: archive('Macworld', 'MacWorld0312December2003'),
  20: { url: 'https://archive.vanityfair.com/issue/20031101' },
}

export function newsstand() {
  const stand = new T.Group()
  stand.name = 'Magazine island'
  // Individually mapped covers on both sides of the magazine island.
  const columns = 7, rows = 3
  const print = photo('issues')
  const oak = timber('#b98f75')
  const inset = new T.MeshLambertMaterial({ color: '#46261a' })
  const brass = new T.MeshPhongMaterial({ color: '#e2ae59', shininess: 34 })
  const edge = new T.MeshLambertMaterial({ color: '#d8c9a7' })
  const paper = new T.MeshBasicMaterial({ map: print })
  const sign = new T.MeshBasicMaterial({ map: placard('Magazines') })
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
    for (let row = 0; row < rows; row++) {
      const y = 0.289 + row * 0.296
      const z = 0.339 - row * 0.118
      box(inset, 0, y + 0.144, z - 0.048, 1.74, 0.33, 0.022, -0.26)
      // Recess the lip behind the mastheads of the row below it.
      box(oak, 0, y, z, 1.758, 0.033, 0.116)
      box(oak, 0, y + 0.024, z + 0.054, 1.776, 0.061, 0.023)
      box(brass, 0, y + 0.047, z + 0.067, 1.757, 0.005, 0.004)
      for (let j = 0; j < columns; j++) {
        const i = ((rows - 1 - row) * columns + j + (side < 0 ? 10 : 0)) % (rows * columns)
        const x = (j - 3) * 0.245
        const h = 0.312 + 0.004 * ((i * 7) % 6)
        const w = 0.226 + 0.004 * (i % 4)
        const issue = new T.PlaneGeometry(w, h)
        const uv = issue.attributes.uv
        for (let n = 0; n < uv.count; n++) {
          // Inset each face by two pixels to keep adjacent jackets out of the edges.
          const u = (2 + 284 * uv.getX(n)) / 288
          const v = (2 + 388 * uv.getY(n)) / 392
          uv.setXY(n, (i % columns + u) / columns, 1 - (Math.floor(i / columns) + 1 - v) / rows)
        }
        box(edge, x, y + 0.17, z - 0.018, w, h, 0.029, -0.26)
        place(paper, issue.rotateX(-0.26), x, y + 0.174, z - 0.003)
      }
    }
  }
  for (const [m, parts] of batches) stand.add(new T.Mesh(mergeGeometries(parts), m))
  // Read the texture coordinates of the visible face, including on the reverse side.
  stand.userData.issueAt = (hit) => {
    if (hit?.object.material !== paper) return
    const column = Math.floor(hit.uv.x * columns)
    const row = Math.floor((1 - hit.uv.y) * rows)
    return issues[row * columns + column]
  }
  return stand
}
