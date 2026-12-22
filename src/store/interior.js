import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { photo, placard, rand } from './textures.js'
import { plant } from './greenery.js'
import { newsstand } from './newsstand.js'
import { floorLamp, table as teaTable } from './props.js'
import { displayTable } from './display.js'

// Mortar and slightly irregular fired clay. Coordinates are in metres so courses
// line up where the arch meets the piers.
export function brickwork() {
  const map = photo('brick')
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(1 / 1.76, 1 / 1.76)
  return new T.MeshLambertMaterial({ map, bumpMap: map, bumpScale: 0.014 })
}

function archway(add, brick, box, trim, dark) {
  // Shallow segmental arch with a contrasting course of radial bricks.
  const rise = (x) => 3.92 - 0.67 * (x / 2.64) ** 2
  const wall = new T.Shape()
  wall.moveTo(-7.4, 0)
  wall.lineTo(-2.64, 0)
  for (let i = 0; i <= 40; i++) {
    const x = 2.64 * (i / 20 - 1)
    wall.lineTo(x, rise(x))
  }
  wall.lineTo(2.64, 0)
  wall.lineTo(6.88, 0)
  wall.lineTo(6.88, 5.32)
  wall.lineTo(-7.4, 5.32)
  wall.closePath()
  const shape = new T.ExtrudeGeometry(wall, { depth: 0.42, bevelEnabled: false })
  add(new T.Mesh(shape, brick), 0.36, 0, 7.25)
  const clay = [0x9f4d32, 0xbc7148, 0xb56341, 0x984732, 0xbc694b, 0xce935e]
    .map((color) => new T.MeshLambertMaterial({ color }))
  for (const end of [-1, 1]) {
    const x = 0.36 + end * 2.825
    for (let i = 0; i < 22; i++)
      box(x, (i + 0.5) * 0.15, 7.46, 0.385, 0.144, 0.51, clay[Math.floor(rand() * 5)])
    box(x, 0.22, 7.46, 0.46, 0.44, 0.59, dark)
    box(x, 0.47, 7.46, 0.49, 0.07, 0.62, trim)
    box(x, 3.22, 7.46, 0.48, 0.12, 0.6, clay[5])
  }
  for (let i = -16; i <= 16; i++) {
    const x = i * 0.16
    const angle = Math.atan(-1.34 * x / 2.64 ** 2)
    box(0.36 + x - Math.sin(angle) * 0.16, rise(x) + 0.15, 7.46,
      0.157 / Math.cos(angle), i ? 0.33 : 0.45, 0.52,
      i ? clay[Math.floor(rand() * 5)] : clay[5], angle)
  }
}

export function interior({ add, box, plane, pool, halo, light, stacks, wood, trim, dark, post, gold, brick }) {
  function print(x, y, z, angle, index, size) {
    const art = photo('prints').clone()
    art.repeat.set(0.247, 0.494)
    art.offset.set(0.0015 + (index % 4) / 4, 0.003 + (index < 4 ? 0.5 : 0))
    const vertical = Math.abs(Math.sin(angle)) > 0.5
    box(x, y, z, vertical ? 0.056 : size + 0.062, size + 0.062, vertical ? size + 0.062 : 0.056, dark)
    const image = plane(x + Math.sin(angle) * 0.03, y, z + Math.cos(angle) * 0.03,
      size, size, new T.MeshBasicMaterial({ map: art, color: '#edd8ba' }))
    image.rotation.y = angle
  }
  const iron = new T.MeshLambertMaterial({ color: 0x382219 })
  const ivory = new T.MeshBasicMaterial({ color: 0xffeac1 })
  const side = Math.PI / 2
  const back = Math.PI
  function shingle(x, y, z, facing, text, width = 1.55, top = 4.91) {
    const vertical = Math.abs(Math.sin(facing)) > 0.5
    const h = width * 0.234
    for (let sign of [-1, 1]) {
      const d = sign * width * 0.38
      box(x + (vertical ? 0 : d), (top + y) / 2, z + (vertical ? d : 0),
        0.013, top - y, 0.013, iron)
    }
    box(x, y, z, vertical ? 0.075 : width + 0.08, h + 0.08, vertical ? width + 0.08 : 0.075, wood)
    const material = new T.MeshBasicMaterial({ map: placard(text) })
    for (let angle of [facing, facing + back]) {
      const panel = plane(x + Math.sin(angle) * 0.039, y, z + Math.cos(angle) * 0.039,
        width, h, material)
      panel.rotation.y = angle
    }
  }

  function pendant(x, z, y, ceiling = 4.94) {
    box(x, (ceiling + y) / 2, z, 0.018, ceiling - y, 0.018, iron)
    box(x, y + 0.16, z, 0.12, 0.14, 0.12, gold)
    const opal = add(new T.Mesh(globe, glass), x, y, z)
    halo(x, y, z, 1.63, 0.39)
    opal.scale.set(0.205, 0.15, 0.205)
    box(x, y - 0.15, z, 0.048, 0.025, 0.048, gold)
  }
  // Warm opal glass falls into shadow near its brass fitting.
  const glass = new T.MeshBasicMaterial({ vertexColors: true })
  const globe = new T.SphereGeometry(1, 28, 18)
  const colors = []
  for (let i = 0; i < globe.attributes.position.count; i++) {
    const y = globe.attributes.position.getY(i)
    const warmth = Math.max(0, 1 - (y + .21) ** 2)
    colors.push(.88 + .12 * warmth, .49 + .46 * warmth, .22 + .54 * warmth)
  }
  globe.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  function column(x, z) {
    box(x, 2.57, z, 0.33, 5.16, 0.33, post)
    for (const [y, w, h, m] of [
      [0.23, 0.41, 0.46, dark], [0.49, 0.44, 0.065, wood],
      [0.56, 0.38, 0.04, trim], [2.72, 0.37, 0.08, dark],
      [4.67, 0.44, 0.11, trim], [4.83, 0.55, 0.23, wood],
    ]) box(x, y, z, w, h, w, m)
    pool(x, z, 1.84, 1.84)
  }

  archway(add, brick, box, trim, dark)
  for (const x of [-2.455, 3.175]) {
    box(x, 2.49, 7.128, 0.16, 0.55, 0.11, iron)
    box(x, 2.54, 7.043, 0.18, 0.335, 0.156, ivory)
    for (const y of [2.35, 2.73]) box(x, y, 7.032, 0.234, 0.05, 0.21, gold)
    for (const s of [-1, 1]) box(x + 0.09 * s, 2.54, 6.964, 0.018, 0.34, 0.018, iron)
    halo(x, 2.54, 6.9, 1.6, 0.5)
    pool(x, 7.2, 2.7, 2.5)
  }
  // Staggered bays: taller perimeter stacks, low islands and an open central aisle.
  stacks(-6.64, 4.04, side, 5, 6.12, 7)
  stacks(-4.84, 6.89, back, 3, 3.58, 6)
  stacks(5.22, 6.89, back, 2, 2.8, 7)
  // Rest shelf art on shallow wooden ledges, measured from the shelf crown.
  function shelfPrint(x, z, angle, rows, index, size) {
    const top = 0.261 + rows * 0.414
    const width = size + 0.092
    box(x, top + 0.014, z, angle === side ? 0.18 : width, 0.028,
      angle === side ? width : 0.18, dark)
    print(x, top + 0.028 + (size + 0.062) / 2, z, angle, index, size)
  }
  shelfPrint(-6.55, 1.93, side, 7, 4, 0.93)
  shelfPrint(-6.55, 4.81, side, 7, 1, 0.85)
  shelfPrint(-6.55, 5.86, side, 7, 5, 0.93)
  shelfPrint(5.81, 6.8, back, 7, 3, 0.98)
  shelfPrint(4.69, 6.8, back, 7, 7, 0.92)
  shelfPrint(-2.99, 0.79, 0, 6, 6, 0.826)
  shelfPrint(2.84, 0.6, 0, 5, 2, 0.72)
  add(plant(24), -6.65, 3.16, 2.83).rotation.y = side
  add(plant(45), 4.14, 3.16, 6.89).rotation.y = back
  add(plant(59), -4.05, 2.745, 6.89).rotation.y = back
  add(plant(42), 6.43, 3.57, 0.14)
  shingle(-6.13, 3.53, 3.46, side, 'Poetry', 1.35)
  shingle(-4.78, 3.7, 6.51, back, 'History')
  shingle(5.18, 4.42, 6.51, back, 'Travel', 1.35)

  box(0, 5.4, 12.6, 14.4, 0.21, 10.2, dark)
  // Repeat the brick arch at the far end of New Arrivals. Leave a clear
  // walk between the bentwood chairs and on through to the older books.
  archway(
    (mesh, x, y, z) => add(mesh, x - .36, y, z + 9.8), brick,
    (x, y, z, ...rest) => box(x - .36, y, z + 9.8, ...rest), trim, dark,
  )
  for (let sign of [-1, 1]) {
    box(sign * 7.1, 2.65, 12.5, 0.2, 5.3, 10, wood)
    stacks(sign * 6.68, 12.33, -sign * side, 8, 9.23, 7)
    stacks(sign * 4.36, 8.07, 0, 4, 4.5, 6)
    for (let z of [9, 13.6]) {
      column(sign * 3.08, z)
      stacks(sign * 2.82, z + 1.63, -sign * side, 2, 2.54, 5)
      stacks(sign * 3.37, z + 1.63, sign * side, 2, 2.54, 5)
      stacks(sign * 4.28, z + 0.1, back, 2, 2.02, 6)
      pool(sign * 3.1, z + 1.6, 2.25, 4.5)
    }
  }
  for (let z = 9; z <= 17; z += 1.5) box(0, 5.15, z, 14.2, 0.28, 0.22, wood)
  for (let x of [-6.9, -3.08, 0, 3.08, 6.9]) box(x, 5, 12.22, 0.22, 0.29, 9.56, wood)
  for (let z of [8.74, 11.98, 15.17]) {
    for (let x of [-1.65, 1.65]) pendant(x, z, 3.84)
  }
  for (const sign of [-1, 1]) stacks(sign * 4.83, 16.74, back, 3, 3.48, 8)
  add(plant(5), -3.64, 3.57, 16.74).rotation.y = back
  add(plant(15), 2.91, 2.33, 10.52).rotation.y = -side
  add(plant(22), -2.91, 2.33, 11.21).rotation.y = side
  const seat = readingChair()
  for (const sign of [-1, 1]) {
    const chair = add(seat.clone(), sign * 2.12, 0, 15.6)
    chair.rotation.y = back + sign * 0.5
    chair.scale.setScalar(1.35)
    pool(chair.position.x, chair.position.z, 2.32, 2.2)
  }
  add(teaTable(T), 2.53, 0, 14.62).scale.setScalar(1.15)
  pool(2.53, 14.62, 1.8, 1.78)
  shingle(0, 3.36, 15.5, back, 'The Stacks', 2.14)
  shingle(-4.83, 3.92, 8.83, back, 'Essays', 1.45)
  shingle(4.53, 3.92, 8.83, back, 'Biography', 1.8)
  const table = add(displayTable(), 0.96, 0, 10.7)
  table.rotation.y = back + 0.23
  table.scale.setScalar(1.19)
  pool(0.96, 10.7, 4.8, 4.7)
  pool(0.96, 10.7, 1.97, 1.96)
  light(0.97, 1.49, 10.9, 1.39, 4.2, '#ffbd6f', 1.45)
  light(-0.4, 3.18, 14.82, 7.5, 5.8, '#ffcd8d')
  light(0, 3.6, 5.69, 3.9, 4.8, '#ffcf89')
  light(-2.02, 3.18, 9.53, 4.8, 4.9, '#ffd394')
  pool(0, 16.36, 14, 2.33)

  // The cases stand clear of the brickwork. Keep the recesses behind the
  // books empty, including at the corners where the walls meet.
  box(0, 5.4, 23.5, 14.4, 0.21, 12.6, dark)
  box(0, 2.65, 29.54, 14.4, 5.3, 0.25, post)
  function brickWall(x, z, width, yaw) {
    const wall = new T.PlaneGeometry(width, 5.3)
    const uv = wall.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * width, uv.getY(i) * 5.3)
    add(new T.Mesh(wall, brick), x, 2.65, z).rotation.y = yaw
  }
  brickWall(0, 29.38, 14.1, back)
  for (let z = 17.95; z < 29.6; z += 1.42) box(0, 5.15, z, 14.2, 0.28, 0.22, wood)
  for (const x of [-6.9, -3.25, 0, 3.25, 6.9]) box(x, 5, 23.55, 0.22, 0.29, 12.5, wood)
  for (const s of [-1, 1]) {
    box(s * 7.1, 2.65, 23.5, 0.2, 5.3, 12.6, wood)
    brickWall(s * 6.972, 23.5, 12.3, -s * side)
    box(s * 6.91, .518, 23.5, .088, 1.036, 12.17, dark)
    box(s * 6.89, 1.05, 23.5, .148, .066, 12.17, wood)
    for (const z of [18.36, 28.89]) column(s * 6.8, z)
    for (const z of [19.2, 24.8, 27.7]) pendant(s * 3.26, z, 4.39)
    stacks(s * 5.73, 29.05, back, 1, 1.5, 8)
    stacks(6.72, 23.7 + s * 4.55, -side, 1, 1.45, 7)
    print(-6.94, 2.06, 23.7 + s * 2.49, side, s < 0 ? 0 : 6, .84)
    print(6.94, 2.57, 23.7 + s * 1.7, -side, s < 0 ? 2 : 4, .86)
    add(plant(s < 0 ? 8 : 32), s * 6.01, 3.57, 29.04).rotation.y = back
    add(plant(s < 0 ? 23 : 31), 6.69, 3.16, 23.7 + s * 4.59).rotation.y = -side
  }
  for (const s of [-1, 1]) {
    column(s * 4.37, 29.13)
    print(s * 2.36, 3.28, 29.35, back, s === 1 ? 1 : 4, .99)
    const chair = add(seat.clone(), -6.02, 0, 23.7 + 2.26 * s)
    chair.rotation.y = side + .4 * s
    chair.scale.setScalar(1.35)
    pool(chair.position.x, chair.position.z, 1.97, 1.97)
  }
  add(floorLamp(T), 3.56, 0, 27.58).scale.setScalar(1.21)
  light(3.52, 1.93, 27.54, 2.9, 3.8, '#ffbc63', 1.34)
  light(-5.34, 2, 23.75, 3.2, 4.3, '#ffd398')

  // A mezzanine connects the stairs to a timber-framed wing on the right.
  box(10.8, 5.4, 3.6, 7.2, 0.22, 7.8, dark)
  box(10.86, 2.65, 0, 7.1, 5.3, 0.28, wood)
  box(14.28, 2.65, 3.68, 0.24, 5.3, 7.52, wood)
  box(10.8, 2.65, 7.37, 7.2, 5.3, 0.22, post)
  stacks(13.95, 3.68, -side, 6, 6.84, 7)
  stacks(10.65, 6.95, back, 5, 6, 6)
  stacks(10.65, 0.44, 0, 5, 6, 7)
  stacks(11.22, 4.85, -side, 2, 2.51, 4)
  stacks(11.74, 4.85, side, 2, 2.51, 4)
  for (let z of [0.16, 3.54, 7]) box(10.6, 5.06, z, 7.8, 0.3, 0.24, wood)
  for (let x of [7.2, 8.8, 10.4, 12, 13.6]) box(x, 5.2, 3.7, 0.2, 0.2, 7.4, wood)
  for (let z of [1.18, 6.63]) column(6.95, z)
  box(8.08, 2.54, 3.62, 2.5, 0.15, 7.26, dark)
  box(6.86, 2.5, 3.62, 0.23, 0.26, 7.22, wood)
  box(6.73, 2.61, 3.62, 0.04, 0.06, 7.22, trim)
  box(6.86, 3.52, 3.9, 0.15, 0.094, 5.56, wood)
  for (let i = 0; i <= 32; i++) {
    const thick = i % 8 === 0
    const w = thick ? 0.089 : 0.024
    box(6.86, 3.04, 1.18 + i * 0.17, w, 0.9, w, thick ? wood : iron)
  }
  for (let z of [2.26, 4.99]) pendant(7.94, z, 2.14, 2.49)
  shingle(8.1, 2.04, 3.54, -side, 'Art & Design', 1.56, 2.52)
  shingle(5.68, 3.32, 1.49, 0, 'Second Floor', 1.46)
  light(10.31, 2.34, 3.06, 5.8, 5.2, '#ffcf86')
  pool(9.6, 4.04, 6.5, 6, 0x361207, 0.51)
  const rack = add(newsstand(), 1.61, 0, 4.59)
  rack.rotation.y = -2.41
  pool(rack.position.x, rack.position.z, 5, 3.4).rotation.z = rack.rotation.y
  pool(rack.position.x, rack.position.z, 3.6, 2.1).rotation.z = rack.rotation.y

  // Continue through the opening behind the year display. From the armchair
  // the sightline crosses this room diagonally, past the near end of the stacks.
  box(0, 5.4, -5, 10.4, 0.2, 10.2, dark)
  box(0, 2.65, -10, 10.4, 5.3, 0.2, post)
  for (let i = 1; i <= 13; i++)
    box(0, 5.1, -0.74 * i, 10.2, 0.4, 0.14, wood)
  for (const x of [-2.82, 0, 2.82])
    box(x, 4.73, -5, 0.32, 0.34, 10, post)
  for (const sign of [-1, 1]) {
    box(sign * 5.09, 2.65, -5, 0.2, 5.3, 10, wood)
    box(sign * 3.85, 2.65, -0.25, 2.42, 5.3, 0.2, dark)
    stacks(sign * 4.73, -5, -sign * side, 7, 9.1, 8)
    for (const z of [-3.02, -7.4]) column(sign * 2.82, z)
    stacks(sign * 3.84, -3.05, 0, 1, 1.6, 6)
    stacks(sign * 3.84, -7.4, 0, 1, 1.6, 5)
    stacks(sign * 3.16, -9.62, 0, 2, 2.85, 8)
    for (const z of [-1.4, -4.9, -8.35])
      pendant(sign * 1.27, z, 4.06, 5.3)
  }
  stacks(0, -9.62, 0, 3, 3.43, 6)
  // Frames sit flush against the panelled end wall, clear of the columns.
  print(-0.67, 3.46, -9.872, 0, 4, 1.1)
  print(0.67, 3.46, -9.872, 0, 1, 1.1)
  stacks(-1.89, -5.42, 0, 2, 2.32, 4)
  add(plant(33), -1.32, 1.917, -5.42)
  const readingSpot = add(seat.clone(), 1.94, 0, -4.42)
  readingSpot.rotation.y = -0.61
  readingSpot.scale.setScalar(1.2)
  pool(1.94, -4.42, 2.08, 2.05)
  add(floorLamp(T), 1.16, 0, -4.6).scale.setScalar(1.24)
  add(teaTable(T), 1.02, 0, -3.75)
  pool(1.02, -3.75, 1.4, 1.3)
  light(1.16, 1.85, -4.3, 4.8, 4.2, '#ffca79', 1.4)
  light(0, 3.38, -7.86, 7, 5.6, '#ffdfad')
  return rack
}

// Simple bentwood reading chairs tucked into the far bay.
function readingChair() {
  const pieces = [], seat = [], rods = 12
  const line = (a, b, r, parts = pieces) => {
    const from = new T.Vector3(...a), to = new T.Vector3(...b)
    const g = new T.CylinderGeometry(r, r, from.distanceTo(to), rods)
    const q = new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0, 1, 0), to.clone().sub(from).normalize())
    parts.push(g.applyQuaternion(q).translate(...from.lerp(to, 0.5).toArray()))
  }
  for (let s of [-1, 1]) {
    for (let t of [-1, 1])
      line([s * 0.31, 0, t * 0.28], [s * 0.26, 0.43, t * 0.23], 0.036)
    line([s * 0.29, 0.21, -0.25], [s * 0.29, 0.21, 0.25], 0.023)
    line([s * 0.28, 0.41, -0.23], [s * 0.28, 1.03, -0.36], 0.033)
    line([s * 0.29, 0.45, 0.19], [s * 0.31, 0.69, 0.16], 0.035)
    line([s * 0.31, 0.69, 0.26], [s * 0.28, 0.69, -0.28], 0.041)
  }
  line([-0.29, 0.21, 0], [0.29, 0.21, 0], 0.021)
  line([-0.28, 1, -0.36], [0.28, 1, -0.36], 0.04)
  pieces.push(new T.BoxGeometry(0.62, 0.075, 0.53).translate(0, 0.424, 0))
  seat.push(new RoundedBoxGeometry(0.56, 0.113, 0.55, 2, 0.046).translate(0, 0.495, 0.018))
  seat.push(new RoundedBoxGeometry(0.54, 0.36, 0.12, 2, 0.046).rotateX(-0.21).translate(0, 0.865, -0.29))
  const group = new T.Group()
  group.add(new T.Mesh(mergeGeometries(pieces), new T.MeshPhongMaterial({ color: '#92542f' })))
  group.add(new T.Mesh(mergeGeometries(seat), new T.MeshPhongMaterial({ color: '#a44028' })))
  return group
}
