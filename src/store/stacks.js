import * as T from 'three'
import { painted, placard } from './textures.js'
import { fanlight } from './fanlight.js'
import { plant } from './greenery.js'
import { floorLamp } from './props.js'
import { bindings } from './bindings.js'

const basic = map => new T.MeshBasicMaterial({ map })

// Each line is a separate case, arranged from the top down. F is face-out,
// S is spine-out, and a digit is a horizontal pile, counted from the bottom.
const arrangements = {
  stacks: [
    ['FFSSSSF', 'SSSSFFSS', 'FSSSSSSSSF', '3FFF'],
    ['FF4F', 'FFSSSSSSF', 'SSSFFF', 'F4SSS', 'FSSSSFF'],
    ['SSFFSSSS', '3FFSS', 'SSSSSFSSSS', 'FF3F', 'FSSSSF'],
    ['FFFFF', 'SSSSFFSSS', 'SSSF3', 'FFSSSSFS'],
  ],
  staff: [
    ['FSSSSSFF', 'FFSSFF', 'SSSSFSSSSF'],
    ['FFSSSSF', 'SSSSSFSSSSS', 'FFF3', 'SSSSSFFF'],
    ['F3SSF', 'SSFFSSSF', 'FFFSSSSS'],
  ],
}

// Preserve the display choices if a rating changes or a title is added.
// Short rows can always take a few more standing books.
function layout(key, count) {
  const cases = arrangements[key].map(rows => rows.slice())
  const rows = cases.flatMap(lines => lines.map((line, index) => ({
    lines, index, slots: [...line].reduce((n, c) => n + (Number(c) || 1), 0),
  })))
  const total = rows.reduce((n, row) => n + row.slots, 0)
  for (let i = total; i < count; i++) {
    const row = rows.reduce((a, b) => a.slots < b.slots ? a : b)
    row.lines[row.index] += 'S'
    row.slots++
  }
  return cases
}

async function jacketSheet(books) {
  try {
    return await new T.TextureLoader().loadAsync('/store/backlist.webp')
  } catch {
    // Rebuild the same sheet from the catalog if its optimized copy failed.
    const canvas = document.createElement('canvas')
    canvas.width = 16 * 176
    canvas.height = Math.ceil(books.length / 16) * 264
    const ctx = canvas.getContext('2d')
    await Promise.allSettled(books.map(async ({ img }, i) => {
      img.loading = 'eager'
      await img.decode()
      ctx.drawImage(img, i % 16 * 176, Math.floor(i / 16) * 264, 176, 264)
    }))
    return new T.CanvasTexture(canvas)
  }
}

// The hinge, cover and paper edges are shared with the front room. Give the
// left side its own jacket panel so the binding rotates with the book.
function bookShapes(books, jacket) {
  const rows = Math.ceil(books.length / 16)
  const shapes = new Map()
  books.forEach((book, i) => {
    const geo = jacket.clone()
    const { uv, normal, color, position } = geo.attributes
    for (let j = 0; j < uv.count; j++) {
      const spine = normal.getX(j) < 0
      if (!spine && normal.getZ(j) === 0) continue
      const u = spine ? position.getZ(j) + .5 : uv.getX(j)
      uv.setXY(j, (i % 16 + .016 + .968 * u) / 16,
        1 - (Math.floor(i / 16) + .012 + .976 * (1 - uv.getY(j))) / rows)
      const value = color.getX(j) * (spine ? 2.14 : .88)
      color.setXYZ(j, value, value * .973, value * .92)
    }
    const [cover, paper] = geo.groups
    const side = geo.parameters.heightSegments * 6
    const front = side * geo.parameters.widthSegments
    // Move the spine indices after both jacket faces to share one draw.
    const indices = geo.index.array
    const spine = indices.slice(front, front + side)
    indices.copyWithin(front, front + side, cover.count)
    indices.set(spine, cover.count - side)
    geo.clearGroups()
    geo.addGroup(0, cover.count - side, 0)
    geo.addGroup(cover.count - side, side, 2)
    geo.addGroup(paper.start, paper.count, 1)
    shapes.set(book, geo)
  })
  return shapes
}

export function backRoom(scene, sections, invalidate, materials) {
  const { jacket, edge, woodwork, boxGeo, wood, dark, post, casewood, stile, gold, glowMap } = materials
  const shapes = bookShapes(sections.stacks, jacket)
  const covers = new T.MeshBasicMaterial({ vertexColors: true })
  const spines = covers.clone()
  const ready = jacketSheet(sections.stacks).then(sheet => {
    covers.map = sheet
    spines.map = bindings(sections.stacks, sheet.image)
    for (const mat of [covers, spines]) {
      mat.map.colorSpace = T.SRGBColorSpace
      mat.map.anisotropy = 4
      mat.needsUpdate = true
    }
    invalidate()
  })
  let seed = 117
  const roll = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const brass = new T.MeshBasicMaterial({ color: '#b4894c' })
  const lining = basic(painted(384, 128, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    for (const [t, col] of [[0, '#120906'], [.54, '#4b2c1c'], [1, '#1c0f09']]) g.addColorStop(t, col)
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    const shadow = c.createLinearGradient(0, 0, w, 0)
    shadow.addColorStop(0, '#100806b8')
    shadow.addColorStop(.13, '#140b0600')
    shadow.addColorStop(.87, '#140b0600')
    shadow.addColorStop(1, '#100806b8')
    c.fillStyle = shadow
    c.fillRect(0, 0, w, h)
  }, 10))
  const contact = new T.MeshBasicMaterial({
    color: '#100702', map: glowMap, transparent: true, opacity: .84, depthWrite: false,
  })
  const face = new T.PlaneGeometry()
  function place(parent, object, x, y, z, yaw = 0) {
    object.position.set(x, y, z)
    object.rotation.y = yaw
    parent.add(object)
    return object
  }
  function panel(parent, x, y, z, w, h, material) {
    const mesh = place(parent, new T.Mesh(face, material), x, y, z)
    mesh.scale.set(w, h, 1)
    return mesh
  }
  function shadow(parent, x, y, z, w, d) {
    panel(parent, x, y, z, w, d, contact).rotation.x = -Math.PI / 2
  }
  function fern(parent, x, y, seed, scale) {
    // The vines trail down the outside of the case.
    const pot = place(parent, plant(seed), x, y, -.045, Math.sign(x) * Math.PI / 2)
    pot.scale.setScalar(scale)
    shadow(parent, x, y + .002, -.045, .6, .42)
  }
  const views = {}
  function department(key, x, z, angle) {
    const group = place(scene, new T.Group(), x, 0, z, angle)
    views[key] = { group, volumes: [], cases: [], books: sections[key] }
    return views[key]
  }
  function size(book) {
    const height = Math.min(.353 + roll() * .076, .316 / book.aspect)
    return { height, width: height * book.aspect, depth: .073 + roll() * .03 }
  }
  function shelve(view, parent, book, dimensions, x, y, z, yaw, pitch, roll) {
    const { width, height, depth } = dimensions
    const volume = place(parent, new T.Mesh(shapes.get(book), [covers, edge, spines]), x, y, z)
    volume.scale.set(width, height, depth)
    volume.rotation.set(pitch, yaw, roll, 'ZXY')
    // The lowest corner touches the wood even on a tilted book.
    const matrix = new T.Matrix4().makeRotationFromQuaternion(volume.quaternion).elements
    volume.position.y += (Math.abs(matrix[1]) * width + Math.abs(matrix[5]) * height +
      Math.abs(matrix[9]) * depth) / 2
    volume.userData.home = volume.position.clone()
    volume.userData.rest = volume.quaternion.clone()
    volume.userData.index = view.volumes.length
    view.volumes.push(volume)
  }

  function row(view, parent, box, pattern, base, width) {
    let next = view.volumes.length
    const items = []
    for (const code of pattern) {
      if (next >= view.books.length) break
      const pile = Number(code) || 0
      const books = view.books.slice(next, next + (pile || 1))
      next += books.length
      const sizes = books.map(size)
      const spine = code === 'S'
      const length = pile ? Math.max(...sizes.map(s => s.height)) + .027 :
        spine ? sizes[0].depth : sizes[0].width + .015
      items.push({ books, sizes, pile, spine, length })
    }
    if (!items.length) return
    // Keep book runs tight. Leave breathing room at the ends and between
    // runs, never behind another set of covers.
    const used = items.reduce((total, item) => total + item.length, 0)
    const seams = items.map((item, i) => i === 0 || (item.spine && items[i-1].spine) ? 0 : 1)
    const gaps = seams.reduce((a,b) => a+b)
    const scale = Math.min(1, (width - .018 * gaps) / used)
    const gap = Math.min(.088, (width - used * scale) / (gaps + .6))
    let x = -width / 2 + (width - used * scale - gaps * gap) * roll()
    items.forEach(({ books, sizes, pile, spine, length }, i) => {
      x += seams[i] * gap
      const u = x + length * scale / 2
      let y = base
      books.forEach((book, k) => {
        const dims = sizes[k]
        if (spine) dims.depth *= scale
        else {
          dims.width *= scale
          dims.height *= scale
        }
        if (pile) {
          dims.depth *= .9
          shelve(view, parent, book, dims, u + (roll() - .5) * .014, y,
            -.04 + roll() * .018, Math.PI / 2, (roll() - .5) * .08, Math.PI / 2)
          view.volumes.at(-1).userData.above = books.length - k - 1
          y += dims.depth
        } else if (spine) {
          // Let the first binding lean against the next one where the gap
          // allows it, keeping the upper corner in contact with its neighbor.
          const lean = seams[i] && items[i + 1]?.spine && (next + i) % 3 ?
            Math.min(gap * .8, .055) : 0
          shelve(view, parent, book, dims, u - lean / 2, y, .117 - dims.width / 2 + .029 * roll(),
            Math.PI / 2, 0, -Math.asin(lean / dims.height))
        } else {
          const z = .046 + roll() * .052
          shelve(view, parent, book, dims, u, y, z, (roll() - .5) * .16, -.1 - .083 * roll(), 0)
          box(u, base + .096, z - .101, .05, .19, .045, dark)
        }
      })
      x += length * scale
    })
  }

  const span = 1.55
  const base = .35
  const interval = .503
  function bookcase(view, pattern, x, z, yaw) {
    const parent = place(view.group, new T.Group(), x, 0, z, yaw)
    const { box, finishBoxes } = woodwork(parent, boxGeo)
    const top = base + pattern.length * interval
    view.cases.push({ parent, top, base })
    box(0, top / 2, -.289, span, top, .055, dark)
    box(0, base / 2, -.046, span, base, .436, casewood)
    box(0, .075, -.04, span, .15, .445, dark)
    box(0, .146, -.024, span, .021, .462, wood)
    for (const sign of [-1, 1]) {
      const u = sign * (span / 2 - .029)
      box(u, top / 2, -.037, .058, top, .458, stile)
      box(u, top / 2, .198, .047, top, .022, casewood)
      box(u, top / 2, .211, .006, top, .006, wood)
      box(sign * .366, .236, .171, .682, .138, .013, stile)
      box(sign * .366, .236, .182, .16, .053, .016, gold)
      box(sign * .366, .245, .194, .13, .012, .022, brass)
    }
    for (let i=0; i<=pattern.length; i++) {
      const y = top - interval * i
      box(0, y - .023, -.033, span, .046, .449, casewood)
      box(0, y - .008, .191, span, .008, .012, wood)
      if (!i) continue
      panel(parent, 0, y + interval / 2, -.256, span - .057, interval, lining)
      row(view, parent, box, pattern[i-1], y, span - .152)
    }
    box(0, top + .028, -.036, span + .012, .056, .515, casewood)
    box(0, top + .064, -.036, span + .022, .016, .527, wood)
    box(0, top - .014, .219, span, .009, .01, brass)
    shadow(parent, 0, .013, -.01, span * 1.98, 1.28)
    finishBoxes()
    return parent
  }

  const stacks = department('stacks', 0, 28.93, Math.PI)
  const staff = department('staff', 6.54, 23.7, -Math.PI / 2)
  const stars = department('stars', -6.42, 23.7, Math.PI / 2)

  // A shallow U around the reader. The outside cases turn in toward the
  // aisle and sit a shelf lower, leaving a ledge for prints and greenery.
  const bend = .49
  const half = (span + .024) / 2
  layout('stacks', stacks.books.length).forEach((pattern, i) => {
    const s = i < 2 ? -1 : 1
    const outer = i === 0 || i === 3
    const x = outer ? half * (2 + Math.cos(bend)) + .23 * Math.sin(bend) : half
    const z = outer ? half * Math.sin(bend) + .23 * (1 - Math.cos(bend)) : 0
    bookcase(stacks, pattern, s * x, z, outer ? -s * bend : 0)
  })
  layout('staff', staff.books.length).forEach((pattern, i) =>
    bookcase(staff, pattern, (i - 1) * (span + .024), i === 1 ? 0 : .055, 0))
  for (const view of [stacks, staff]) {
    view.bays = view.cases.length
    view.width = view.bays * (span + .024)
  }
  const crown = (view, i) => view.cases[i].top + .073
  fern(stacks.cases[0].parent, -.67, crown(stacks, 0), 37, .82)
  fern(stacks.cases[3].parent, .67, crown(stacks, 3), 65, .76)
  fern(staff.cases[2].parent, .67, crown(staff, 2), 27, .78)
  const sign = new T.MeshBasicMaterial({ map: placard('Staff Picks') })
  const sy = crown(staff, 1) + .18
  const rail = woodwork(staff.group, boxGeo)
  rail.box(0, sy, .01, 1.4, .36, .077, casewood)
  panel(staff.group, 0, sy, .05, 1.339, .303, sign)
  rail.finishBoxes()

  // The starred books sit at hand height on a felt-topped reading table.
  const oak = woodwork(stars.group, boxGeo)
  const table = .934, length = Math.max(2.06, stars.books.length * .358 + .27)
  const felt = new T.MeshLambertMaterial({ color: '#254739' })
  const bevel = new T.MeshBasicMaterial({ color: '#ac7d40' })
  const profile = [[0, .08], [.04, .08], [.07, .068], [.12, .081], [.155, .055],
    [.19, .062], [.22, .062], [.235, .049], [.48, .064], [.5, .084],
    [.57, .084], [.595, .062], [.685, .081], [.703, .093], [.754, .093]]
  const leg = new T.LatheGeometry(profile.map(([y, r]) => new T.Vector2(r, y)), 24)
  for (const s of [-1, 1]) {
    for (const z of [.24, .77]) {
      place(stars.group, new T.Mesh(leg, post), .856 * s, 0, z)
      shadow(stars.group, .856 * s, .015, z, .45, .45)
    }
    oak.box(.856 * s, .207, .51, .089, .074, .51, casewood)
  }
  oak.box(0, .21, .51, 1.71, .06, .08, casewood)
  oak.box(0, table - .128, .51, length - .22, .162, .586, stile)
  oak.box(0, table - .047, .51, length, .082, .819, casewood)
  oak.box(0, table - .023, .51, length + .009, .008, .828, bevel)
  oak.box(0, table - .003, .51, length - .118, .006, .696, felt)
  const label = basic(placard('Life-Changing'))
  oak.box(0, table - .168, .868, .95, .24, .091, casewood)
  panel(stars.group, 0, table - .168, .915, .89, .184, label)
  shadow(stars.group, 0, .017, .52, 3.52, 1.94)
  const window = place(stars.group, fanlight(), 0, 1.684, -.534)
  window.scale.setScalar(.81)
  oak.box(0, 1.65, -.43, 2.82, .089, .24, casewood)
  oak.box(0, 1.59, -.475, 2.65, .044, .15, wood)
  for (const s of [-1, 1]) {
    place(stars.group, floorLamp(T), s * 1.425, 0, .34)
    const halo = new T.Sprite(new T.SpriteMaterial({
      map: glowMap, color: '#fdab51', transparent: true, opacity: .3,
      depthWrite: false, blending: T.AdditiveBlending,
    }))
    place(stars.group, halo, s * 1.425, 1.53, .33)
    halo.scale.setScalar(1.33)
  }
  stars.books.forEach((book, i) => {
    const s = i - (stars.books.length - 1) / 2
    const x = s * .358, z = .371 + s*s*.035
    const dims = size(book)
    oak.box(x, table + .016, z, .212, .032, .145, dark)
    oak.box(x, table + .12, z - .083, .056, .23, .057, casewood)
    shadow(stars.group, x, table + .001, z, .454, .329)
    shelve(stars, stars.group, book, dims, x, table + .032, z + .028, -s * .085, -.138, 0)
  })
  oak.finishBoxes()
  stars.bays = 1
  stars.width = 3.62
  scene.updateMatrixWorld(true)
  return { views, ready }
}

// The reader walks along the case fronts. The same positions are used on
// phones and on desktops so books stay put throughout the camera move.
export function stacksView(display, bay, aspect, canvas) {
  const { group, width, cases, bays } = display
  const special = bays === 1
  const close = bay != null
  const narrow = aspect < 1
  const section = cases[bay]
  const frame = close ? section.parent : group
  const top = close ? section.top + .045 : special ? 2.57 : 3.28
  const foot = close ? section.base - .05 : .04
  const above = document.querySelector('.corners').offsetTop + 48
  const below = canvas.clientHeight - document.getElementById('actions').offsetTop + 6
  const spread = close ? 1.52 : special ? (narrow ? 2.31 : 4.33) :
    narrow ? (bays === 3 ? 2.26 : 3.27) : width + (bays === 4 ? 1.44 : 1.16)
  const height = Math.max(spread / aspect,
    (top - foot) / Math.max(.54, 1 - (above + below) / canvas.clientHeight))
  const y = (top + foot) / 2 + height * (above - below) / (2 * canvas.clientHeight)
  const distance = close ? 2.14 : special ? 3.51 : bays === 4 ? 5.86 : 4.86
  const offset = narrow && bays === 4 && !close ? -.83 : 0
  const x = close || special ? 0 : (bays === 4 ? (narrow ? -1.75 : -.43) : .37)
  const point = (x,y,z) => frame.localToWorld(new T.Vector3(x,y,z))
  return {
    pos: point(x, close ? y : y + .12, distance + .16), look: point(offset, y, .16),
    fov: T.MathUtils.radToDeg(2 * Math.atan(height / (2 * distance))),
  }
}
