import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { painted, surface } from './textures.js'

const editions = [
  ['Night Train', '#1c3642', '#ffe2a3', '#d14d34'],
  ['ALPINE', '#f3c677', '#252e38', '#225044'],
  ['Orchard', '#81251c', '#ffdb94', '#e79a31'],
  ['THE SEA', '#d8ddc4', '#15384a', '#477989'],
  ['In the Pines', '#314d31', '#f8dd90', '#c85e36'],
  ['MESA', '#c35831', '#fff2cf', '#672422'],
]

// Tiny two-ink landscapes share one texture with the table's tent card.
function coverSheet() {
  return painted(1024, 768, (ctx) => {
    editions.forEach(([title, paper, ink, accent], i) => {
      ctx.save()
      ctx.translate((i % 4) * 256, Math.floor(i / 4) * 384)
      ctx.beginPath()
      ctx.rect(0, 0, 256, 384)
      ctx.clip()
      ctx.fillStyle = paper
      ctx.fillRect(0, 0, 256, 384)
      ctx.fillStyle = ink
      ctx.textAlign = 'center'
      ctx.font = i % 2 ? 'bold 55px Georgia' : 'italic bold 52px Georgia'
      ctx.fillText(title, 129, 75, 217)
      ctx.font = 'bold 11px Georgia'
      ctx.fillText('F I R S T    E D I T I O N', 128, 103)
      ctx.fillStyle = accent
      ctx.beginPath()
      ctx.arc(75 + i * 18, 204, 66, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = ink
      for (let x = -24; x < 300; x += 64) {
        const tip = 220 + 31 * Math.sin(i + x)
        ctx.beginPath()
        ctx.moveTo(x - 98, 350)
        ctx.lineTo(x, tip)
        ctx.lineTo(x + 98, 350)
        ctx.fill()
      }
      ctx.fillRect(0, 328, 256, 56)
      ctx.fillStyle = paper
      for (let x = 0; x < 280; x += 7) {
        const y = 259 + Math.cos(x / 45 + i) * 22
        for (let n = 0; n < 5; n++) ctx.fillRect(x, y + n * 6, 8, 1.5)
      }
      ctx.fillText('B I R C H    P R E S S', 128, 355)
      ctx.strokeStyle = ink
      ctx.lineWidth = 3
      ctx.strokeRect(11, 11, 234, 362)
      ctx.fillStyle = '#15080440'
      ctx.fillRect(0, 0, 10, 384)
      ctx.restore()
    })
    ctx.fillStyle = '#f1dbac'
    ctx.fillRect(512, 384, 512, 180)
    ctx.strokeStyle = '#84492c'
    ctx.lineWidth = 4
    ctx.strokeRect(525, 397, 486, 154)
    ctx.fillStyle = '#42251b'
    ctx.textAlign = 'center'
    ctx.font = 'italic bold 70px Georgia'
    ctx.fillText('New Arrivals', 768, 496, 436)
  }, 12)
}

export function displayTable() {
  const group = new T.Group()
  group.name = 'New arrivals'
  const batches = new Map()
  const wood = new T.MeshPhongMaterial({
    map: surface('#99522c'), specular: 0x502714, shininess: 22,
  })
  const metal = new T.MeshPhongMaterial({
    color: 0xc58d46, specular: 0xffda88, shininess: 42,
  })
  const cloth = new T.MeshLambertMaterial({ vertexColors: true })
  const paper = new T.MeshLambertMaterial({ map: coverSheet() })
  function add(material, geo, tint) {
    if (tint) {
      const color = new T.Color(tint)
      const data = new Float32Array(geo.attributes.position.count * 3)
      for (let i = 0; i < data.length; i += 3) color.toArray(data, i)
      geo.setAttribute('color', new T.BufferAttribute(data, 3))
    }
    if (!batches.has(material)) batches.set(material, [])
    batches.get(material).push(geo)
  }
  function lathe(mat, points, segments, z = 0) {
    const profile = points.map(([y, radius]) => new T.Vector2(radius, y))
    add(mat, new T.LatheGeometry(profile, segments).translate(0, 0, z))
  }
  function disc(mat, y, r, height, z = 0) {
    add(mat, new T.CylinderGeometry(r, r, height, 40).translate(0, y, z))
  }
  // Turned centre post, stepped foot and double brass bead around the skirt.
  lathe(wood, [
    [0, .38], [.022, .38], [.04, .369], [.049, .372], [.064, .348],
    [.08, .244], [.117, .172], [.125, .178], [.14, .178], [.17, .121],
    [.213, .112], [.265, .137], [.307, .141], [.372, .108], [.4, .086],
    [.421, .103], [.441, .103], [.45, .085], [.55, .066], [.594, .085],
    [.601, .116], [.618, .116], [.642, .094], [.672, .153], [.684, .265],
    [.719, .265],
  ], 28)
  disc(metal, .05, .373, .006)
  disc(metal, .428, .105, .008)
  disc(wood, .713, .667, .084)
  disc(wood, .771, .728, .058)
  disc(metal, .746, .729, .005)
  disc(metal, .783, .729, .003)
  // Brass lamp with a narrow pull chain and gathered silk.
  lathe(metal, [
    [.8, .137], [.82, .137], [.824, .12], [.84, .12], [.852, .087],
    [.866, .082], [.9, .043], [.916, .055], [.932, .055], [.945, .034],
    [.973, .052], [1, .061], [1.035, .06], [1.09, .023], [1.105, .04],
    [1.116, .04], [1.128, .018], [1.251, .018], [1.26, .04], [1.34, .04],
  ], 24, -.15)
  const silk = painted(512, 128, (c, w, h) => {
    const light = c.createLinearGradient(0, 0, 0, h)
    light.addColorStop(0, '#cf955c')
    light.addColorStop(.48, '#ffffdb')
    light.addColorStop(.91, '#ffe6a2')
    light.addColorStop(1, '#d59858')
    c.fillStyle = light
    c.fillRect(0, 0, w, h)
    for (let x = 0; x < w; x += 8) {
      c.fillStyle = '#89432142'
      c.fillRect(x, 0, 2, h)
      c.fillStyle = '#ffffff5e'
      c.fillRect(x + 2, 0, 2, h)
    }
  }, 8)
  const glow = new T.MeshBasicMaterial({map: silk})
  add(glow, new T.CylinderGeometry(.137, .261, .26, 40).translate(0, 1.41, -.15))
  disc(metal, 1.28, .263, .01, -.15)
  disc(metal, 1.54, .14, .009, -.15)
  disc(metal, 1.56, .009, .044, -.15)
  add(metal, new T.SphereGeometry(.022, 12, 8).translate(0, 1.589, -.15))
  add(metal, new T.CylinderGeometry(.002, .002, .21, 6).translate(.111, 1.204, -.11))
  add(metal, new T.SphereGeometry(.011, 8, 6).translate(.111, 1.097, -.11))
  // Bound books use real page blocks and boards. The same models can lie flat.
  function label(w, h, x, y, dw, dh) {
    const geo = new T.PlaneGeometry(w, h)
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (x + 3 + uv.getX(i) * (dw - 6)) / 1024,
        1 - (y + 3 + (1 - uv.getY(i)) * (dh - 6)) / 768)
    }
    return geo
  }
  function book(id, x, y, z, yaw, w, upright = false) {
    const h = w * 1.46, d = .042
    const pitch = upright ? -.22 : -Math.PI / 2
    const transform = new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(pitch, yaw, 0, 'YXZ'))
      .setPosition(x, y + (Math.cos(pitch) * h - Math.sin(pitch) * d) / 2, z)
    const binding = editions[id][1]
    function block(a, b, c, u, v, color) {
      add(cloth, new T.BoxGeometry(a, b, c).translate(u, 0, v).applyMatrix4(transform), color)
    }
    block(w - .008, h - .009, d - .006, 0, 0, '#e8cda5')
    for (const sign of [-1, 1]) block(w, h, .003, 0, sign * .0195, binding)
    block(.008, h, d, -w / 2 + .004, 0, binding)
    add(paper, label(w, h, (id % 4) * 256, Math.floor(id / 4) * 384, 256, 384)
      .translate(0, 0, d / 2 + .0005).applyMatrix4(transform))
    if (upright) {
      const brace = new T.BoxGeometry(.085, .161, .018)
      add(wood, brace.translate(0, .08, -.045).rotateY(yaw).translate(x, y, z))
    }
  }
  book(0, -.386, .8, .05, -.47, .237, true)
  book(1, .012, .8, .262, .048, .251, true)
  book(2, .401, .8, .049, .41, .211, true)
  book(4, -.228, .8, -.433, -2.69, .191, true)
  book(3, .214, .8, -.439, 2.88, .22, true)
  for (let n = 0; n < 4; n++) {
    book(3, -.347, .8 + n * .042, .37, 2.02 + .073 * (n % 3), .159)
    if (n < 3) book(5, .337, .8 + n * .042, .373, .93 + .061 * n, .179)
  }
  add(wood, new T.BoxGeometry(.375, .019, .094).translate(0, .8095, .581))
  add(paper, label(.35, .118, 512, 384, 512, 180).rotateX(-.4).translate(0, .873, .585))
  for (const [material, parts] of batches)
    group.add(new T.Mesh(mergeGeometries(parts), material))
  return group
}
