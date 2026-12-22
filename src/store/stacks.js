import * as T from 'three'
import { painted, placard } from './textures.js'
import { shelfArt } from './shelfart.js'
import { fanlight } from './fanlight.js'
import { floorLamp } from './props.js'

const basic = map => new T.MeshBasicMaterial({ map })

function inscription(text, ink) {
  return basic(painted(1280, 224, (ctx, w, h) => {
    ctx.fillStyle = ink
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#d4a957'
    ctx.lineWidth = 4
    ctx.strokeRect(10, 10, w - 20, h - 20)
    ctx.lineWidth = 1.5
    ctx.strokeRect(18, 18, w - 36, h - 36)
    ctx.textAlign = 'center'
    ctx.font = '138px Georgia, serif'
    ctx.fillStyle = '#ffebbb'
    ctx.fillText(text, 640, 155, 966)
    for (const x of [85, 1195]) {
      ctx.save()
      ctx.translate(x, h / 2)
      ctx.rotate(Math.PI / 4)
      ctx.fillRect(-13, -13, 26, 26)
      ctx.restore()
    }
  }, 10))
}

// The two featured cases reuse the same tile and geometry as
// the copy on the long wall. Only their physical positions are independent.
export function backRoom(scene, sections, invalidate, materials) {
  const { jacket, edge, woodwork, boxGeo, wood, trim, dark, post, casewood, stile, gold, glowMap } = materials
  const loader = new T.TextureLoader()
  const atlas = new T.Texture()
  const ready = loader.loadAsync('/store/backlist.webp').then(sheet => {
    atlas.image = sheet.image
    atlas.needsUpdate = true
    invalidate()
  }).catch(() => {
    // Even if the sheet is unavailable, the individual jackets still work.
    for (const book of sections.stacks) {
      const mesh = copies.get(book)
      const img = book.img
      img.loading = 'eager'
      img.decode().then(() => {
        const cover = new T.Texture(img)
        cover.colorSpace = T.SRGBColorSpace
        cover.needsUpdate = true
        mesh.geometry.copy(jacket)
        mesh.material[0].map = cover
        invalidate()
      }).catch(() => {})
    }
  })
  atlas.colorSpace = T.SRGBColorSpace
  atlas.anisotropy = 4
  const jacketArt = new T.MeshBasicMaterial({ map: atlas, vertexColors: true })
  const copies = new Map()
  const rows = Math.ceil(sections.stacks.length / 16)
  sections.stacks.forEach((book, i) => {
    const shape = jacket.clone()
    const uv = shape.attributes.uv
    const normal = shape.attributes.normal
    // The page edges use a separate paper texture. Inset the art a few
    // pixels so the neighbouring tiles don't bleed into the covers.
    for (let j = 0; j < uv.count; j++) {
      if (normal.getZ(j) === 0 && normal.getX(j) >= 0) continue
      uv.setXY(j, (i % 16 + .02 + .96 * uv.getX(j)) / 16,
        1 - (Math.floor(i / 16) + .015 + .97 * (1 - uv.getY(j))) / rows)
    }
    copies.set(book, new T.Mesh(shape, [jacketArt.clone(), edge]))
  })

  const backing = basic(painted(256, 256, (c, w, h) => {
    const light = c.createLinearGradient(0, 0, 0, h)
    light.addColorStop(0, '#100906')
    light.addColorStop(.58, '#472a1a')
    light.addColorStop(1, '#22130e')
    c.fillStyle = light
    c.fillRect(0, 0, w, h)
  }, 8))
  const felt = new T.MeshBasicMaterial({ color: '#14352d' })
  const brass = new T.MeshBasicMaterial({ color: '#bd9057' })
  const badges = ['❤', '★'].map((mark, i) => basic(painted(128, 128, (c, w, h) => {
    c.fillStyle = i ? '#183a30' : '#8f3032'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#dcaf58'
    c.lineWidth = 6
    c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = i ? '#ffdc7c' : '#fff1ca'
    c.textAlign = 'center'
    c.font = '86px Georgia, serif'
    c.fillText(mark, w / 2, 93)
  })))
  const views = {}
  function build(key, bays, n, base, pitch, interval, x, z, angle, title) {
    const books = sections[key]
    const special = key === 'stars'
    const rows = Math.ceil(books.length / (bays * n))
    const span = pitch * n + .054
    const width = span * bays
    const top = base + rows * interval
    const group = new T.Group()
    group.position.set(x, 0, z)
    group.rotation.y = angle
    const { box, finishBoxes } = woodwork(group, boxGeo)
    const filler = shelfArt(group)
    const volumes = []
    const face = (x, y, z, w, h, mat) => {
      const mesh = new T.Mesh(new T.PlaneGeometry(w, h), mat)
      mesh.position.set(x, y, z)
      group.add(mesh)
      return mesh
    }
    // Recessed cupboards, turned brass pulls and stepped crown moulding.
    box(0, top / 2, -.17, width, top, .14, dark)
    box(0, base / 2, -.06, width, base, .43, casewood)
    box(0, .086, -.04, width + .08, .17, .51, dark)
    box(0, .17, -.04, width + .1, .035, .54, wood)
    box(0, top + .078, -.026, width + .14, .095, .56, casewood)
    box(0, top + .134, -.026, width + .18, .031, .59, wood)
    box(0, top + .048, .253, width + .13, .01, .008, brass)
    box(0, top + .01, -.02, width + .082, .045, .5, dark)
    const panels = special ? n : bays
    for (let i = 0; i < panels; i++) {
      const dx = width / panels
      const u = (i - (panels - 1) / 2) * dx
      const y = (base + .125) / 2
      box(u, y, .166, dx - .052, base - .266, .038, stile)
      box(u, y, .187, dx - .123, base - .327, .012, dark)
      box(u, y, .202, .199, .054, .021, gold)
      box(u, y + .006, .219, .153, .018, .032, brass)
    }
    for (let i = 0; i <= bays; i++) {
      const u = (i - bays / 2) * span
      box(u, top / 2, -.018, .075, top, .435, stile)
      box(u, top / 2, .202, .087, top, .022, casewood)
      for (const sign of [-1, 1])
        box(u + sign * .03, top / 2, .215, .005, top, .005, wood)
      box(u, top - .075, .2, .132, .126, .08, post)
      box(u, base - .066, .2, .13, .13, .08, stile)
    }
    for (let r = 0; r <= rows; r++) {
      const y = base + r * interval
      box(0, y - .026, -.02, width, .052, .417, casewood)
      box(0, y - .009, .191, width, .012, .011, wood)
      if (r < rows) face(0, y + interval / 2, -.093, width, interval, special ? felt : backing)
    }
    for (let bay = 0; bay < bays; bay++) {
      const first = Math.round(books.length * bay / bays)
      const end = Math.round(books.length * (bay + 1) / bays)
      const mid = (bay - (bays - 1) / 2) * span
      for (let j = 0; j < n * rows; j++) {
        const u = mid + (j % n - (n - 1) / 2) * pitch
        const y = top - (Math.floor(j / n) + 1) * interval
        if (first + j >= end) {
          filler.shelf(u, y + .197, -.01, pitch, .392, 0, true)
          continue
        }
        const book = books[first + j]
        const cover = copies.get(book).clone()
        const h = Math.min(interval - .078, (pitch - .05) / book.aspect) *
          (.95 + .046 * (j * 11 % 13) / 12)
        const w = h * book.aspect
        cover.scale.set(w, h, special ? .093 : .056)
        cover.position.set(u, y + h / 2 + .005, .054)
        cover.rotation.x = -.08
        cover.userData.home = cover.position.clone()
        cover.userData.index = first + j
        volumes.push(cover)
        group.add(cover)
        if (special) {
          box(u, y - .093, .201, .176, .174, .034, casewood)
          face(u, y - .093, .22, .141, .141, badges[1])
        } else if (book.badge && key === 'stacks') {
          const badge = book.badge === '★' ? badges[1] : badges[0]
          box(u, y - .031, .201, .078, .078, .014, badge)
        }
      }
    }
    // Wide department signs, secured to the oak above each case.
    const signW = special ? 2.59 : key === 'stacks' ? 3.26 : 2.76
    const sy = top + .436
    box(0, sy, -.068, signW + .114, .585, .144, dark)
    box(0, sy, .011, signW + .055, .535, .017, wood)
    face(0, sy, .024, signW, .5, title)
    if (special) {
      const glass = fanlight()
      glass.position.set(0, top + .742, -.066)
      group.add(glass)
      box(0, top + .736, -.068, 3.46, .036, .22, casewood)
      for (const s of [-1, 1]) {
        const lamp = floorLamp(T)
        lamp.position.set(s * (width / 2 + .43), 0, .46)
        lamp.scale.setScalar(1.34)
        group.add(lamp)
        const glow = new T.Sprite(new T.SpriteMaterial({
          map: glowMap, color: '#ffbe5d', opacity: .34, depthWrite: false,
          blending: T.AdditiveBlending,
        }))
        glow.position.copy(lamp.position).y = 1.98
        glow.scale.setScalar(1.4)
        group.add(glow)
      }
    }
    finishBoxes()
    filler.finish()
    scene.add(group)
    group.updateMatrixWorld(true)
    views[key] = { group, volumes, width, span, top, base, bays, pitch, interval, n, rows }
  }
  build('stacks', 6, 4, .38, .42, .538, 0, 29, Math.PI, basic(placard('Books of Years Past')))
  build('staff', 4, 4, .47, .42, .55, 6.58, 23.7, -Math.PI / 2, inscription('Staff Picks', '#632127'))
  build('stars', 1, 5, 1, .695, .995, -6.38, 23.7, Math.PI / 2, inscription('Life-Changing', '#164032'))
  return { views, ready }
}

// Zoom by moving the eye, never by rearranging the books. A narrow screen
// sees the middle pair first, with a single bay per stop up close.
export function stacksView(display, bay, aspect, canvas) {
  const { group, bays, base, top, span } = display
  const special = bays === 1
  const close = bay != null
  const narrow = aspect < 1
  const count = close ? (narrow ? 1 : 2) : narrow && !special ? 2 : bays
  const x = close ? (Math.floor(bay / count) * count + (count - bays) / 2) * span : 0
  const overhead = close ? .095 : special ? 1.66 : .82
  const foot = close ? base - .09 : special ? .08 : .05
  const above = document.querySelector('.corners').offsetTop + 48
  const below = canvas.clientHeight - document.getElementById('actions').offsetTop + 6
  const height = Math.max((count * span + (close ? .12 : special ? .48 : .69)) / aspect,
    (top + overhead - foot) / Math.max(.54, 1 - (above + below) / canvas.clientHeight))
  const y = (top + overhead + foot) / 2 + height * (above - below) / (2 * canvas.clientHeight)
  const distance = close ? 3.28 : special ? 3.9 : bays === 6 ? 7.9 : 6.1
  const point = z => group.localToWorld(new T.Vector3(x, y, z))
  return {
    pos: point(distance + .1), look: point(.1),
    fov: T.MathUtils.radToDeg(2 * Math.atan(height / (2 * distance))),
  }
}
