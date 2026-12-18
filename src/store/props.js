// Furniture is assembled in local metres, then baked into a handful of static
// meshes per prop. All four pieces face the aisle (+Z).
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const PI = Math.PI
const brass = '#d8a055'
const rim = '#ffda80'
const bronze = '#865126'
const walnut = '#8e4929'
const carved = '#b56832'
const dark = '#47211b'
const cache = new WeakMap()

function materials(T) {
  if (cache.has(T)) return cache.get(T)
  // Small, deliberately grainy textures keep the furniture legible at a distance.
  function texture(size, paint, tile = true) {
    const pixels = new Uint8Array(size * size * 4)
    let seed = 1996
    for (let i = 0; i < size * size; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      pixels.set(
        paint(
          (i % size) / size,
          Math.floor(i / size) / size,
          seed / 4294967296,
        ),
        i * 4,
      )
    }
    const map = new T.DataTexture(pixels, size, size)
    if (tile) {
      map.wrapS = map.wrapT = T.RepeatWrapping
      map.generateMipmaps = true
      map.minFilter = T.LinearMipmapLinearFilter
    } else map.minFilter = T.LinearFilter
    map.magFilter = T.LinearFilter
    map.needsUpdate = true
    return map
  }
  const wood = texture(128, (x, y, noise) => {
    const warp =
      Math.sin(2 * PI * x + Math.sin(y * 4 * PI)) + Math.sin(6 * PI * x) * 0.35
    const v =
      193 +
      21 * Math.sin(y * 30 * PI + warp) +
      14 * Math.cos(y * 84 * PI + warp * 2) +
      25 * noise
    return [v, v, v, 255]
  })
  const leather = texture(128, (x, y, noise) => {
    const v =
      177 +
      65 * noise +
      11 * Math.cos((x + y) * 18 * PI) * Math.sin(22 * PI * y)
    return [v, v, v, 255]
  })
  const shade = texture(
    64,
    (x, y) => [
      0,
      0,
      0,
      158 * Math.max(0, 1 - 4 * ((x - 0.5) ** 2 + (y - 0.5) ** 2)) ** 2,
    ],
    false,
  )
  const phong = (specular, shininess, map = null) =>
    new T.MeshPhongMaterial({ vertexColors: true, specular, shininess, map })
  const result = {
    matte: phong(0x14100c, 14),
    wood: phong(0x352214, 27, wood),
    hide: phong(0x311a11, 11, leather),
    metal: phong(0xffdfa0, 32),
    glass: phong(0x70b487, 38),
    lit: new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
    contact: new T.MeshBasicMaterial({
      vertexColors: true,
      map: shade,
      transparent: true,
      depthWrite: false,
    }),
  }
  cache.set(T, result)
  return result
}

function workshop(T, name) {
  const batches = new Map()
  const palette = materials(T)
  function add(material, tint, geometry, at, rotation = [0, 0, 0], shape) {
    const p = geometry.attributes.position
    const color = new T.Color(tint)
    const colors = new Float32Array(p.count * 3)
    const point = new T.Vector3()
    for (let i = 0; i < p.count; i++) {
      point.fromBufferAttribute(p, i)
      const gain = shape ? (shape(point) ?? 1) : 1
      p.setXYZ(i, point.x, point.y, point.z)
      colors[i * 3] = color.r * gain
      colors[i * 3 + 1] = color.g * gain
      colors[i * 3 + 2] = color.b * gain
    }
    if (shape) geometry.computeVertexNormals()
    geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
    geometry.applyMatrix4(
      new T.Matrix4()
        .makeRotationFromEuler(new T.Euler(...rotation))
        .setPosition(...at),
    )
    if (!batches.has(material)) batches.set(material, [])
    batches
      .get(material)
      .push(geometry.index ? geometry.toNonIndexed() : geometry)
  }
  function box(m, c, at, dims, radius = 0, rot, shape) {
    const geometry = radius
      ? new RoundedBoxGeometry(...dims, 1, radius)
      : new T.BoxGeometry(...dims)
    add(m, c, geometry, at, rot, shape)
  }
  function turn(m, c, at, profile, segments = 16, rot) {
    const points = profile.map(([y, r]) => new T.Vector2(r, y))
    add(m, c, new T.LatheGeometry(points, segments), at, rot)
  }
  function disc(m, c, x, y, z, r, h, segments = 16) {
    add(m, c, new T.CylinderGeometry(r, r, h, segments), [x, y, z])
  }
  function bead(m, c, x, y, z, r, scale = [1, 1, 1]) {
    add(m, c, new T.SphereGeometry(r, 8, 5).scale(...scale), [x, y, z])
  }
  function cord(m, c, points, radius, loop = false) {
    const path = new T.CatmullRomCurve3(
      points.map((pt) => new T.Vector3(...pt)),
      loop,
    )
    add(
      m,
      c,
      new T.TubeGeometry(path, points.length * 3, radius, 5, loop),
      [0, 0, 0],
    )
  }
  function shadow(x, z, w, d, y = 0.003) {
    add(
      'contact',
      '#ffffff',
      new T.PlaneGeometry(w, d),
      [x, y, z],
      [-PI / 2, 0, 0],
    )
  }
  // A small leather binding with a gilt spine and linen endpapers.
  function book(x, y, z, color, angle, width = 0.226, depth = 0.155) {
    const part = (c, dx, dy, dz, w, h, d) => {
      box(
        'matte',
        c,
        [
          x + dx * Math.cos(angle) + dz * Math.sin(angle),
          y + dy,
          z - dx * Math.sin(angle) + dz * Math.cos(angle),
        ],
        [w, h, d],
        0,
        [0, angle, 0],
      )
    }
    part('#e4c391', 0, 0.023, 0, width - 0.01, 0.034, depth - 0.01)
    for (const dy of [0.003, 0.043]) part(color, 0, dy, 0, width, 0.006, depth)
    part(color, 0, 0.023, depth / 2 - 0.003, width, 0.042, 0.012)
    for (const dx of [-0.42, -0.38, 0.38, 0.42])
      part(brass, width * dx, 0.023, depth / 2 + 0.004, 0.003, 0.041, 0.002)
    part(brass, 0, 0.023, depth / 2 + 0.004, 0.088, 0.005, 0.002)
  }
  function finish(part = name) {
    const prop = new T.Group()
    prop.name = part
    for (const [key, parts] of batches) {
      const mesh = new T.Mesh(mergeGeometries(parts), palette[key])
      mesh.name = name + ' / ' + key
      prop.add(mesh)
    }
    batches.clear()
    return prop
  }
  return { add, box, turn, disc, bead, cord, shadow, book, finish }
}

export function armchair(T) {
  const { add, box, turn, bead, cord, shadow, finish } = workshop(
    T,
    'Oxblood reading chair',
  )
  const red = '#9e352b',
    welt = '#ba5038'
  shadow(0, 0, 1.84, 1.68)
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      turn(
        'wood',
        walnut,
        [side * 0.39, 0, end * 0.33],
        [
          [0, 0.044],
          [0.018, 0.049],
          [0.036, 0.037],
          [0.06, 0.031],
          [0.1, 0.06],
          [0.137, 0.057],
          [0.15, 0.035],
          [0.17, 0.065],
          [0.24, 0.064],
        ],
        10,
      )
      shadow(side * 0.39, end * 0.33, 0.29, 0.29)
    }
  }
  box('wood', dark, [0, 0.196, 0], [0.955, 0.082, 0.84], 0.026)
  box('hide', '#81261e', [0, 0.312, 0.018], [1, 0.207, 0.895], 0.065)
  for (let i = -8; i <= 8; i++)
    bead('metal', brass, i * 0.05, 0.29, 0.467, 0.009)
  // The shell leans back, with curved wings at the ears.
  box(
    'hide',
    red,
    [0, 0.767, -0.38],
    [0.978, 1.002, 0.23],
    0.102,
    undefined,
    (p) => {
      p.z += 0.42 * p.x * p.x - 0.145 * p.y
      p.y -= 0.31 * p.x * p.x
    },
  )
  for (const s of [-1, 1]) {
    box(
      'hide',
      red,
      [s * 0.409, 0.895, -0.187],
      [0.172, 0.63, 0.405],
      0.08,
      undefined,
      (p) => {
        p.z += 0.078 * Math.sin(8 * p.y) - 0.16 * p.y
        p.x += s * 0.084 * p.y
      },
    )
    cord(
      'hide',
      welt,
      [
        [s * 0.39, 0.62, -0.015],
        [s * 0.418, 0.855, 0.002],
        [s * 0.43, 1.07, 0.067],
        [s * 0.441, 1.165, 0.019],
        [s * 0.44, 1.201, -0.095],
        [s * 0.43, 1.17, -0.24],
      ],
      0.012,
    )
    box(
      'hide',
      '#8e2921',
      [s * 0.423, 0.487, 0.05],
      [0.184, 0.435, 0.856],
      0.063,
    )
    box('hide', red, [s * 0.425, 0.687, 0.05], [0.242, 0.226, 0.921], 0.104)
    bead('hide', '#8b241e', s * 0.425, 0.68, 0.5, 0.101, [1, 1, 0.193])
    for (let i = 0; i < 13; i++) {
      const a = (2 * PI * i) / 13
      bead(
        'metal',
        brass,
        s * 0.425 + 0.085 * Math.cos(a),
        0.68 + 0.085 * Math.sin(a),
        0.513,
        0.007,
      )
    }
    for (let i = 0; i < 5; i++)
      bead('metal', brass, s * 0.425, 0.354 + 0.049 * i, 0.479, 0.008)
    cord(
      'hide',
      welt,
      [
        [s * 0.42, 0.57, 0.468],
        [s * 0.42, 0.57, 0.28],
        [s * 0.42, 0.57, -0.12],
      ],
      0.008,
    )
  }
  // One gridded panel gives continuous diamond-shaped deep-button tufting.
  const backZ = (x, y) => -0.176 + 0.319 * x * x - 0.148 * (y - 0.75)
  add(
    'hide',
    '#ab392d',
    new T.PlaneGeometry(0.754, 0.698, 40, 36),
    [0, 0, 0],
    undefined,
    (p) => {
      p.y += 0.856 - 0.27 * p.x * p.x
      const fold =
        Math.cos((PI * p.x) / 0.093) * Math.cos((PI * (p.y - 0.61)) / 0.128)
      const dip = ((1 + fold) * 0.5) ** 3
      p.z = backZ(p.x, p.y) - 0.062 * dip
      return 1 - 0.68 * dip
    },
  )
  for (let row = 0; row < 5; row++) {
    for (let col = -3 + (row % 2); col <= 3; col += 2) {
      const x = col * 0.093,
        y = 0.61 + row * 0.128
      bead('hide', '#6d211a', x, y, backZ(x, y) - 0.054, 0.015, [1, 1, 0.7])
    }
  }
  cord(
    'hide',
    welt,
    [
      [-0.37, 1.165, -0.188],
      [-0.205, 1.197, -0.235],
      [0, 1.211, -0.252],
      [0.205, 1.197, -0.235],
      [0.37, 1.165, -0.188],
    ],
    0.012,
  )
  box('hide', red, [0, 0.46, 0.09], [0.718, 0.175, 0.768], 0.078)
  for (const y of [0.409, 0.511]) {
    cord(
      'hide',
      welt,
      [
        [-0.348, y, 0.323],
        [-0.317, y, 0.437],
        [-0.245, y, 0.463],
        [0, y, 0.465],
        [0.245, y, 0.463],
        [0.317, y, 0.437],
        [0.348, y, 0.323],
      ],
      0.007,
    )
  }
  // Mustard velvet cushion tucked into one arm.
  const tilt = [-0.33, 0.23, 0.19]
  box(
    'matte',
    '#d09040',
    [-0.109, 0.704, 0.028],
    [0.386, 0.375, 0.184],
    0.086,
    tilt,
  )
  bead('matte', '#8a4c21', -0.088, 0.733, 0.115, 0.017)
  return finish()
}

export function floorLamp(T) {
  const { turn, disc, bead, cord, shadow, finish } = workshop(
    T,
    'Pleated reading light',
  )
  shadow(0, 0, 0.9, 0.9)
  turn(
    'metal',
    bronze,
    [0, 0, 0],
    [
      [0, 0.205],
      [0.024, 0.205],
      [0.031, 0.195],
      [0.044, 0.192],
      [0.06, 0.133],
      [0.086, 0.082],
      [0.11, 0.061],
      [0.125, 0.061],
      [0.134, 0.035],
      [0.163, 0.03],
      [0.22, 0.022],
      [1.25, 0.018],
      [1.31, 0.048],
      [1.334, 0.044],
      [1.351, 0.025],
      [1.404, 0.019],
      [1.42, 0.043],
      [1.46, 0.032],
    ],
    24,
  )
  for (const [y, r] of [
    [0.026, 0.207],
    [0.066, 0.12],
    [0.115, 0.065],
    [0.184, 0.029],
    [1.246, 0.029],
    [1.315, 0.049],
    [1.42, 0.046],
  ])
    disc('metal', brass, 0, y, 0, r, 0.009)
  disc('metal', brass, 0, 0.738, 0, 0.0225, 1.021)
  bead('metal', brass, 0, 1.36, 0, 0.038, [1, 1.39, 1])
  // A self-lit linen shade and dark binding. Facets alternate like accordion folds.
  turn(
    'lit',
    '#ffdf97',
    [0, 0, 0],
    [
      [1.446, 0.0],
      [1.446, 0.33],
      [1.76, 0.189],
      [1.76, 0],
    ],
    64,
    undefined,
  )
  for (let j = 0; j < 24; j++) {
    const a = (PI * j) / 12
    cord(
      'lit',
      '#f7c176',
      [
        [0.333 * Math.sin(a), 1.45, 0.333 * Math.cos(a)],
        [0.19 * Math.sin(a), 1.76, 0.19 * Math.cos(a)],
      ],
      0.005,
    )
  }
  for (const [y, r] of [
    [1.447, 0.336],
    [1.471, 0.324],
    [1.74, 0.202],
    [1.759, 0.194],
  ])
    disc('metal', brass, 0, y, 0, r, 0.01, 32)
  disc('lit', '#fff1bd', 0, 1.438, 0, 0.312, 0.009, 32)
  disc('metal', bronze, 0, 1.779, 0, 0.018, 0.05)
  bead('metal', brass, 0, 1.812, 0, 0.026, [1, 1.37, 1])
  disc('metal', brass, 0.104, 1.322, 0.058, 0.003, 0.25, 6)
  bead('metal', rim, 0.104, 1.192, 0.058, 0.014, [1, 1.44, 1])
  return finish()
}

export function table(T) {
  const { turn, disc, book, cord, shadow, finish } = workshop(
    T,
    'Reading table',
  )
  shadow(0, 0, 0.824, 0.824)
  turn(
    'wood',
    walnut,
    [0, 0, 0],
    [
      [0, 0.213],
      [0.022, 0.218],
      [0.04, 0.213],
      [0.059, 0.176],
      [0.066, 0.142],
      [0.083, 0.139],
      [0.097, 0.081],
      [0.118, 0.064],
      [0.143, 0.073],
      [0.188, 0.087],
      [0.217, 0.084],
      [0.25, 0.061],
      [0.266, 0.064],
      [0.28, 0.053],
      [0.37, 0.031],
      [0.412, 0.044],
      [0.426, 0.063],
      [0.447, 0.061],
      [0.456, 0.049],
      [0.5, 0.078],
      [0.525, 0.158],
      [0.546, 0.284],
      [0.575, 0.284],
      [0.583, 0.31],
      [0.604, 0.31],
    ],
    16,
  )
  disc('wood', carved, 0, 0.604, 0, 0.31, 0.024, 16)
  disc('metal', brass, 0, 0.615, 0, 0.273, 0.004, 16)
  disc('wood', walnut, 0, 0.617, 0, 0.269, 0.004, 16)
  for (const [y, r] of [
    [0.065, 0.146],
    [0.266, 0.066],
    [0.42, 0.064],
    [0.544, 0.284],
  ])
    disc('wood', carved, 0, y, 0, r, 0.01)
  shadow(-0.09, -0.015, 0.431, 0.327, 0.621)
  book(-0.091, 0.62, -0.036, '#21473a', 0.16)
  book(-0.086, 0.666, -0.026, '#973e28', -0.046, 0.21, 0.15)
  book(-0.092, 0.712, -0.033, '#3a5266', 0.058, 0.196, 0.128)
  // Thick diner china, with a line of glaze around the rim.
  shadow(0.115, 0.091, 0.294, 0.294, 0.62)
  disc('matte', '#e6c495', 0.115, 0.629, 0.091, 0.096, 0.015, 24)
  turn(
    'matte',
    '#f4dbac',
    [0.115, 0.636, 0.091],
    [
      [0, 0.045],
      [0.008, 0.048],
      [0.098, 0.058],
      [0.105, 0.055],
      [0.105, 0.05],
      [0.079, 0.047],
    ],
    24,
  )
  disc('matte', '#40201b', 0.115, 0.73, 0.091, 0.052, 0.002, 24)
  disc('matte', '#28544b', 0.115, 0.723, 0.091, 0.0575, 0.005, 24)
  cord(
    'matte',
    '#f4dbac',
    [
      [0.166, 0.72, 0.091],
      [0.195, 0.721, 0.091],
      [0.209, 0.701, 0.091],
      [0.198, 0.679, 0.091],
      [0.163, 0.661, 0.091],
    ],
    0.009,
  )
  return finish()
}

export function desk(T) {
  const { box, turn, disc, bead, cord, book, shadow, finish } = workshop(
    T,
    'Reference desk',
  )
  shadow(0, 0, 3.3, 1.64)
  shadow(0, 0, 2.8, 1.35, 0.004)
  box('wood', walnut, [0, 0.474, 0], [1.92, 0.858, 0.78])
  for (const [y, w, h, d, color] of [
    [0.06, 1.987, 0.12, 0.844, dark],
    [0.126, 2, 0.036, 0.867, carved],
    [0.164, 1.96, 0.04, 0.823, walnut],
    [0.771, 1.953, 0.036, 0.814, carved],
    [0.852, 1.97, 0.084, 0.838, dark],
    [0.898, 2.016, 0.028, 0.879, carved],
    [0.938, 2.087, 0.056, 0.97, walnut],
    [0.972, 2.075, 0.016, 0.964, carved],
  ])
    box('wood', color, [0, y, 0], [w, h, d], 0.012)
  for (const side of [-1, 1]) {
    // Matching raised-panel millwork on both sides of the counter.
    for (const x of [-0.9, -0.3, 0.3, 0.9]) {
      box('wood', carved, [x, 0.481, side * 0.411], [0.083, 0.61, 0.068], 0.009)
      for (const dx of [-0.02, 0, 0.02])
        box('wood', walnut, [x + dx, 0.481, side * 0.445], [0.009, 0.51, 0.005])
    }
    for (const x of [-0.6, 0, 0.6]) {
      box('wood', dark, [x, 0.466, side * 0.393], [0.493, 0.528, 0.013])
      box('wood', carved, [x, 0.466, side * 0.401], [0.459, 0.495, 0.03], 0.012)
      box('wood', walnut, [x, 0.466, side * 0.412], [0.429, 0.46, 0.04], 0.016)
    }
    box('wood', dark, [side * 0.965, 0.481, 0], [0.025, 0.515, 0.66])
    box('wood', carved, [side * 0.975, 0.481, 0], [0.023, 0.485, 0.63])
    box('wood', walnut, [side * 0.986, 0.481, 0], [0.025, 0.438, 0.584])
  }

  const desk = finish()
  // Beige all-in-one CRT, nested bezels, front air vents and a floppy drive.
  const shell = '#d3c39d',
    trim = '#9d8d72',
    rubber = '#302b22'
  shadow(0.455, -0.06, 0.788, 0.793, 0.981)
  box('matte', trim, [0.455, 1.019, -0.067], [0.383, 0.074, 0.352], 0.022)
  box('matte', shell, [0.455, 1.249, -0.086], [0.426, 0.424, 0.383], 0.033)
  box('matte', shell, [0.455, 1.248, 0.118], [0.45, 0.431, 0.103], 0.02)
  box('matte', trim, [0.455, 1.291, 0.169], [0.379, 0.279, 0.012], 0.006)
  box('matte', rubber, [0.455, 1.291, 0.174], [0.35, 0.256, 0.012], 0.006)
  box('lit', '#214342', [0.455, 1.291, 0.18], [0.329, 0.237, 0.009], 0.004)
  for (let i = 0; i < 25; i++)
    box(
      'lit',
      '#244f49',
      [0.455, 1.401 - i * 0.009, 0.185],
      [0.323, 0.003, 0.001],
    )
  for (let i = 0; i < 8; i++) {
    const length = [0.182, 0.144, 0.243, 0.092, 0.178, 0.202, 0.142, 0.018][i]
    box(
      'lit',
      '#acd795',
      [0.318 + length * 0.5, 1.375 - i * 0.023, 0.186],
      [length, 0.005, 0.001],
    )
  }
  box('matte', rubber, [0.554, 1.112, 0.17], [0.196, 0.011, 0.007])
  box('lit', '#caff75', [0.64, 1.095, 0.171], [0.013, 0.006, 0.004])
  for (let i = 0; i < 10; i++)
    box('matte', trim, [0.271 + i * 0.01, 1.1, 0.17], [0.006, 0.047, 0.006])
  for (const s of [-1, 1]) {
    for (let i = 0; i < 11; i++)
      box(
        'matte',
        trim,
        [0.455 + s * 0.214, 1.364, -0.21 + i * 0.018],
        [0.002, 0.083, 0.008],
      )
  }
  box(
    'matte',
    shell,
    [0.417, 1.004, 0.319],
    [0.491, 0.041, 0.163],
    0.014,
    [-0.084, 0, 0],
  )
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 16; j++) {
      if (i === 4 && j > 2 && j < 10) continue
      box(
        'matte',
        j > 12 ? trim : '#eadabd',
        [0.197 + j * 0.029, 1.037 - i * 0.002, 0.268 + i * 0.027],
        [0.025, 0.014, 0.022],
      )
    }
  }
  box('matte', '#eadabd', [0.371, 1.029, 0.376], [0.226, 0.014, 0.022])
  box('matte', shell, [0.774, 1.004, 0.268], [0.087, 0.045, 0.128], 0.021)
  cord(
    'matte',
    rubber,
    [
      [0.774, 0.987, 0.234],
      [0.824, 0.985, 0.045],
      [0.765, 0.985, -0.134],
      [0.597, 0.985, -0.2],
    ],
    0.004,
  )

  const computer = finish('Computer')
  // Green-glass banker's lamp in a brass yoke.
  const base = [-0.695, 0.98, -0.155]
  shadow(-0.695, -0.155, 0.56, 0.478, 0.982)
  turn('metal', brass, base, [
    [0, 0.139],
    [0.019, 0.139],
    [0.026, 0.117],
    [0.038, 0.115],
    [0.061, 0.056],
    [0.076, 0.041],
    [0.108, 0.018],
    [0.31, 0.015],
    [0.323, 0.035],
    [0.35, 0.031],
    [0.357, 0.014],
  ])
  for (const s of [-1, 1]) {
    cord(
      'metal',
      brass,
      [
        [-0.695, 1.261, -0.155],
        [-0.695 + s * 0.157, 1.298, -0.155],
        [-0.695 + s * 0.194, 1.416, -0.136],
        [-0.695 + s * 0.183, 1.448, -0.083],
      ],
      0.011,
    )
    bead('metal', brass, -0.695 + s * 0.18, 1.443, -0.083, 0.023)
  }
  box(
    'glass',
    '#16825e',
    [-0.695, 1.443, -0.083],
    [0.348, 0.153, 0.219],
    0.072,
    [0.19, 0, 0],
  )
  box(
    'lit',
    '#ffea9f',
    [-0.695, 1.372, -0.085],
    [0.317, 0.02, 0.181],
    0.009,
    [0.19, 0, 0],
  )
  disc('metal', brass, -0.596, 1.276, -0.068, 0.003, 0.187, 6)
  bead('metal', rim, -0.596, 1.185, -0.068, 0.01)

  const lamp = finish('Desk lamp')
  const bulb = lamp.children.find((mesh) => mesh.material === materials(T).lit)
  // Service bell
  shadow(-0.098, 0.289, 0.324, 0.299, 0.982)
  disc('wood', dark, -0.098, 0.997, 0.289, 0.098, 0.027)
  turn(
    'metal',
    brass,
    [-0.098, 1.01, 0.289],
    [
      [0, 0.083],
      [0.011, 0.086],
      [0.029, 0.077],
      [0.048, 0.069],
      [0.066, 0.045],
      [0.071, 0.014],
      [0.091, 0.009],
    ],
  )
  disc('metal', rim, -0.098, 1.105, 0.289, 0.021, 0.012)
  const bell = finish('Bell')
  // Pile of returns and a stray receipt.
  book(-0.694, 0.98, 0.209, '#79281d', -0.169, 0.294, 0.184)
  book(-0.67, 1.026, 0.207, '#364a5a', 0.115, 0.265, 0.178)
  book(-0.693, 1.072, 0.214, '#426543', 0.029, 0.251, 0.155)
  box(
    'matte',
    '#f2d9a7',
    [-0.363, 0.983, 0.221],
    [0.11, 0.004, 0.266],
    0,
    [0, 0.12, 0],
  )
  for (let i = 0; i < 10; i++)
    box(
      'matte',
      trim,
      [-0.375 + i * 0.002, 0.986, 0.122 + i * 0.016],
      [0.074, 0.001, 0.004],
      0,
      [0, 0.12, 0],
    )
  const returns = finish('Returns')
  desk.add(computer, lamp, bell, returns)
  return { desk, computer, lamp, bulb, bell, returns }
}
