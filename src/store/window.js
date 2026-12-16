// A tiny, painted winter diorama. Only the snow moves, so the storefronts,
// garland, glass reflections and distant city never need to be repainted.
const W = 384,
  H = 544
const width = 2.34,
  height = 3.29

function painting(w, h, seed) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')
  const random = (n = 1) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return (seed * n) / 4294967296
  }
  const rect = (x, y, w, h, fill) => {
    c.fillStyle = fill
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  const poly = (fill, ...coords) => {
    c.fillStyle = fill
    c.beginPath()
    for (let i = 0; i < coords.length; i += 2)
      c.lineTo(coords[i], coords[i + 1])
    c.closePath()
    c.fill()
  }
  const dot = (x, y, r, fill) => {
    c.fillStyle = fill
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  const glow = (x, y, r, light, edge) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, light)
    g.addColorStop(1, edge)
    dot(x, y, r, g)
  }
  const gradient = (a, b, ...colors) => {
    const g = c.createLinearGradient(0, a, 0, b)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  return { canvas, c, random, rect, poly, dot, glow, gradient }
}

function city() {
  const { canvas, c, random, rect, poly, dot, glow, gradient } = painting(
    W,
    H,
    1994,
  )
  rect(
    0,
    0,
    W,
    300,
    gradient(0, 255, '#111836', '#203773', '#5967ab', '#a58bc1', '#ffbd97'),
  )
  for (let i = 0; i < 150; i++) {
    const x = random(W),
      y = random(186)
    rect(x, y, 1, 1, '#fff9ebbd')
    if (i % 13 === 0) {
      rect(x - 2, y, 5, 1, '#fff9eb94')
      rect(x, y - 2, 1, 5, '#fff9eb94')
    }
  }
  glow(306, 143, 63, '#ffeccb87', '#fee7dc00')
  dot(306, 143, 19, '#fff3d7')
  for (let i = 0; i < 36; i++) {
    const y = 151 + random(77),
      x = random(W)
    poly(
      '#fcd1de38',
      x - 65,
      y + 3,
      x,
      y - 2,
      x + random(125),
      y,
      x + 18,
      y + 2,
    )
  }

  // Two ridgelines with facets of snow catching the last light.
  rect(0, 267, W, H, '#454378')
  const peaks = [
    [-3, 202],
    [30, 220],
    [64, 193],
    [94, 209],
    [158, 162],
    [176, 177],
    [194, 168],
    [244, 210],
    [287, 193],
    [318, 214],
    [377, 172],
    [395, 204],
  ]
  poly('#66629b', ...peaks.flat(), W + 20, 285, -4, 285)
  for (let i = 2; i < peaks.length; i += 2) {
    const [x, y] = peaks[i],
      [u, v] = peaks[i - 1],
      [s, t] = peaks[i + 1]
    poly(
      '#494b87',
      x,
      y,
      x - 9,
      y + 24,
      x + 2,
      y + 20,
      u,
      v + 27,
      s + 15,
      t + 27,
      s,
      t,
    )
    poly(
      '#f5ddec',
      u,
      v,
      x,
      y,
      x + 6,
      y + 12,
      x,
      y + 8,
      x - 11,
      y + 24,
      x - 7,
      y + 13,
      x - 19,
      y + 23,
      x - 13,
      y + 13,
    )
    poly('#a3aee3', x, y, x + 14, y + 14, x + 5, y + 9, x + 8, y + 17)
  }
  poly(
    '#393d74',
    0,
    242,
    36,
    216,
    78,
    235,
    115,
    227,
    141,
    237,
    193,
    202,
    227,
    220,
    241,
    215,
    271,
    239,
    318,
    212,
    337,
    226,
    384,
    203,
    W,
    299,
    0,
    299,
  )
  for (let x = 0; x < W; x += 5) {
    const y = 253 + random(24)
    rect(x, y, 6, 70, '#5b588c')
    if (random() > 0.7) rect(x, y, 2, 2, '#ffd695')
  }

  // Downtown skyline and the characteristic curved roof on 17th Street.
  function tower(x, y, w, tint, curved = false) {
    if (curved) {
      dot(x + w / 2, y, w / 2, tint)
      rect(x + 6, y - w / 2 - 4, 2, 12, tint)
      rect(x + w - 9, y - w / 2 - 4, 2, 12, tint)
    } else {
      rect(x + 3, y - 5, w / 2, 6, tint)
    }
    rect(x, y, w, 334 - y, tint)
    rect(x, y, 4, 334 - y, '#90719e6b')
    for (let a = x + 5; a < x + w - 2; a += 5) {
      rect(a, y - 1, 1, 334 - y, '#d4beff1c')
      for (let b = y + 3; b < 305; b += 6) {
        if (random() > 0.58)
          rect(a, b, 3, 2, random() > 0.5 ? '#ffcd8c' : '#bbc2ee')
      }
    }
  }
  tower(21, 225, 28, '#272c55')
  tower(54, 248, 27, '#3e4576')
  tower(81, 224, 19, '#433661')
  tower(94, 207, 21, '#292e58')
  tower(138, 241, 29, '#242b55')
  tower(172, 221, 38, '#373257', true)
  tower(205, 248, 22, '#272c55')
  tower(234, 232, 14, '#414477')
  tower(264, 239, 33, '#232d57')
  tower(311, 209, 38, '#293366')
  tower(345, 245, 45, '#464672')

  const glass = gradient(404, 453, '#df7841', '#ffce73', '#fff2b0')
  function shop(x, y, w, tint, awning) {
    rect(x, y, w, 458 - y, tint)
    rect(x + w - 6, y, 6, 460 - y, '#26224380')
    rect(x + 13, y - 23, 11, 23, tint)
    rect(x + 11, y - 25, 15, 3, '#cad6fa')
    for (let i = 0; i < 160; i++)
      rect(
        x + random(w - 5),
        y + random(404 - y),
        5,
        2,
        i % 2 ? '#16163631' : '#edb98d1e',
      )
    for (const [d, color] of [
      [0, '#252442'],
      [6, '#965852'],
      [9, '#392b4b'],
      [16, '#492e43'],
    ])
      rect(x - 2, y + d, w + 4, 4, color)
    rect(x - 3, y - 5, w + 5, 6, '#aebde8')
    rect(x - 4, y - 6, w + 5, 3, '#e0ecff')
    for (let i = x + 5; i < x + w - 5; i += 8) rect(i, y + 12, 5, 4, '#32263e')
    const n = Math.floor(w / 24)
    for (let j = 0; j < n; j++) {
      const X = Math.round(x + ((j + 0.5) * w) / n)
      for (let Y = 363; Y >= y + 20; Y -= 37) {
        rect(X - 8, Y, 16, 25, '#191a39')
        rect(
          X - 6,
          Y + 2,
          12,
          21,
          random() < 0.55
            ? '#304169'
            : gradient(Y, Y + 24, '#e7843e', '#ffd376'),
        )
        rect(X - 1, Y, 2, 25, '#33223c')
        rect(X - 6, Y + 9, 13, 2, '#33223c')
        rect(X - 9, Y + 24, 18, 3, '#8698c3')
        rect(X - 9, Y - 2, 18, 3, '#d5dffc')
      }
    }
    rect(x + 3, 391, w - 6, 67, '#21203b')
    for (let i = x + 7; i < x + w - 12; i += 19) {
      rect(i, 410, 16, 37, glass)
      rect(i, 421, 16, 2, '#753330')
      for (let j = i; j < i + 14; j += 3) {
        const size = 2 + random(11)
        rect(j, 447 - size, 3, size, '#6a3533')
      }
      glow(i + 6, 433, 27, '#ff9d403f', '#ff973400')
    }
    poly(awning, x + 1, 395, x + w - 3, 395, x + w, 412, x - 2, 412)
    rect(x, 396, w - 2, 6, '#b5c7e8')
    rect(x, 396, w - 2, 3, '#f7f1f4')
    for (let i = x + 3; i < x + w; i += 6) dot(i, 413, 1.2, '#ffeaa3')
  }
  shop(-10, 289, 112, '#854148', '#aa4131')
  shop(102, 310, 55, '#61405a', '#1b594d')
  shop(157, 275, 84, '#863f40', '#b1262e')
  shop(241, 303, 68, '#663942', '#284752')
  shop(309, 278, 97, '#6a353f', '#a53639')

  rect(0, 455, W, 90, gradient(455, 544, '#b8caef', '#8196c5', '#e3ecff'))
  rect(0, 470, W, 4, '#5c648e')
  for (let i = 0; i < 120; i++) {
    const y = 455 + random(62)
    rect(
      random(W),
      y,
      random(45),
      random(3),
      y < 470 ? '#ffdc963d' : '#4e589635',
    )
  }
  poly(
    '#dce7fc',
    0,
    499,
    56,
    505,
    152,
    496,
    223,
    488,
    312,
    494,
    384,
    488,
    W,
    H,
    0,
    H,
  )

  // A snow-covered evergreen at the curb.
  function pine(x, y, h) {
    rect(x - 4, y, 8, h, '#171f34')
    for (let k = 18; k >= 1; k--) {
      const Y = y + (h * k) / 21,
        r = k * 4.3
      for (const side of [-1, 1]) {
        const end = x + side * (r + random(9))
        poly(
          '#10273b',
          x,
          y + (Y - y) * 0.65,
          end,
          Y,
          end - side * 13,
          Y + 3,
          end - side * 20,
          Y + 8,
          x,
          Y + 10,
        )
        poly(
          '#244252',
          x,
          Y - 19,
          end,
          Y,
          x + side * r * 0.55,
          Y - 2,
          x + side * r * 0.69,
          Y + 3,
          x,
          Y,
        )
        poly(
          '#7999bd',
          x + side * 3,
          Y - 15,
          end,
          Y,
          end - side * 15,
          Y - 2,
          x + side * 16,
          Y - 6,
        )
        if (k % 3 !== 1)
          poly(
            '#e1e8fb',
            end,
            Y - 2,
            end - side * 25,
            Y - 9,
            end - side * 13,
            Y - 3,
            end - side * 21,
            Y - 4,
            end,
            Y + 1,
          )
        if (random() > 0.4) {
          const a = x + side * r * random()
          glow(a, Y, 9, '#ffc45ea0', '#ff922200')
          dot(a, Y, 1.5, '#ffe494')
        }
      }
    }
  }
  pine(349, 228, 300)
  pine(-13, 319, 207)
  const post = '#111a2f'
  rect(69, 337, 6, 163, post)
  rect(72, 346, 1, 132, '#815757')
  rect(66, 467, 12, 43, post)
  rect(61, 501, 22, 10, post)
  rect(59, 507, 26, 6, post)
  glow(72, 321, 78, '#ff9b357d', '#ffb44400')
  glow(72, 321, 39, '#ffce67b9', '#ff882600')
  poly(post, 52, 303, 92, 303, 83, 343, 61, 343)
  poly('#fff7c8', 56, 307, 88, 307, 81, 337, 63, 337)
  rect(70, 306, 3, 33, post)
  poly(post, 48, 305, 72, 283, 96, 305)
  poly('#d7e6ff', 50, 302, 72, 281, 94, 302, 72, 288)
  dot(72, 282, 4, post)
  glow(72, 320, 30, '#fff3a887', '#ffd27300')
  glow(72, 510, 44, '#ffda9966', '#ffda9900')
  poly('#bdd3ea', 24, 524, 61, 509, 83, 511, 142, 532, 24, 538)
  poly('#ecf3ff', 24, 524, 61, 507, 83, 511, 67, 511, 57, 515)
  poly('#bdd3ea', 292, 537, 340, 515, 360, 516, 384, 513, 384, 541)

  // Cold glass and uneven snow bank along the outside ledge.
  poly('#dfedff0c', 40, 0, 130, 0, 0, 360, 0, 279)
  poly('#dfedff0c', 260, 0, 287, 0, 76, H, 45, H)
  for (let x = 0; x < W; x += 4) {
    const y = 526 + 6 * Math.sin(x / 24) - random(3)
    rect(x, y, 4, 35, '#bdd3ea')
    rect(x, y, 4, 4, '#ecf3ff')
  }
  const image = c.getImageData(0, 0, W, H)
  for (let i = 0; i < image.data.length; i += 4) {
    const grain = random(12) - 6
    for (let j = 0; j < 3; j++) image.data[i + j] += grain
  }
  c.putImageData(image, 0, 0)
  return canvas
}

// Scalloped cord and tiny warm-white bulbs on the inside of the glass.
function stringLights() {
  const { canvas, c, dot, glow, rect } = painting(W, 108, 1224)
  const drop = (x) => 8 + Math.abs(Math.sin((x * Math.PI) / 192)) * 54
  c.lineWidth = 3
  c.strokeStyle = '#202017'
  c.beginPath()
  for (let x = 0; x <= W; x++) c.lineTo(x, drop(x))
  c.stroke()
  for (let x = 8; x < W; x += 16) {
    const y = drop(x) + 6
    rect(x - 2, y - 8, 4, 7, '#25251f')
    glow(x, y, 18, '#ff9d369d', '#ffb12600')
    glow(x, y, 9, '#ffbb48df', '#ff840000')
    dot(x, y, 3, '#ffd476')
    dot(x, y, 2, '#ffffe9')
  }
  return canvas
}

// Bevels and mouldings share one draw call.
function frame(THREE, group) {
  const parts = []
  const add = (x, y, z, w, h, d, color) =>
    parts.push({ x, y, z, w, h, d, color })
  const dark = '#391b16',
    brown = '#6e3720',
    oak = '#93512b',
    trim = '#bc7a42'
  for (const s of [-1, 1]) {
    add(s * 1.225, 0, 0.037, 0.15, 3.48, 0.114, dark)
    add(s * 1.224, 0, 0.082, 0.127, 3.415, 0.076, brown)
    add(s * 1.253, 0, 0.122, 0.01, 3.415, 0.011, oak)
    add(s * 1.171, 0, 0.122, 0.031, 3.41, 0.036, oak)
    add(s * 1.155, 0, 0.114, 0.01, 3.42, 0.017, trim)
    add(0, s * 1.69, 0.054, 2.58, 0.141, 0.145, brown)
    add(0, s * 1.644, 0.124, 2.6, 0.039, 0.038, oak)
    add(0, s * 1.621, 0.124, 2.6, 0.011, 0.035, trim)
    add(s * 0.39, 0, 0.016, 0.055, 3.265, 0.07, dark)
    add(s * 0.39, 0, 0.049, 0.037, 3.265, 0.013, brown)
    add(s * 0.405, 0, 0.058, 0.006, 3.265, 0.005, oak)
  }
  for (const y of [1.023, -0.72]) {
    add(0, y, 0.019, 2.33, 0.065, 0.073, dark)
    add(0, y, 0.056, 2.33, 0.04, 0.009, brown)
    add(0, y + 0.022, 0.061, 2.33, 0.009, 0.008, oak)
  }
  add(0, 1.74, 0.095, 2.6, 0.07, 0.21, oak)
  add(0, -1.7, 0.111, 2.6, 0.118, 0.26, dark)
  add(0, -1.67, 0.13, 2.6, 0.093, 0.278, brown)
  add(0, -1.631, 0.139, 2.6, 0.017, 0.292, trim)
  const box = new THREE.BoxGeometry()
  const colors = []
  for (const shade of [0.55, 0.55, 1.45, 0.28, 1, 0.75]) {
    for (let i = 0; i < 4; i++) colors.push(shade, shade, shade)
  }
  box.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  const mesh = new THREE.InstancedMesh(
    box,
    new THREE.MeshBasicMaterial({ vertexColors: true }),
    parts.length,
  )
  parts.forEach(({ x, y, z, w, h, d, color }, i) => {
    mesh.setMatrixAt(
      i,
      new THREE.Matrix4().makeScale(w, h, d).setPosition(x, y, z),
    )
    mesh.setColorAt(i, new THREE.Color(color))
  })
  group.add(mesh)
}

export function winterWindow(THREE) {
  const group = new THREE.Group()
  function pane(canvas, z, transparent) {
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.magFilter = THREE.NearestFilter
    const h = (height * canvas.height) / H
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(width, h),
      new THREE.MeshBasicMaterial({
        map,
        transparent,
        depthWrite: !transparent,
        toneMapped: false,
      }),
    )
    plane.position.set(0, (height - h) / 2, z)
    group.add(plane)
  }
  pane(city(), -0.02, false)
  pane(stringLights(), 0.072, true)
  frame(THREE, group)

  const flakes = Array.from({ length: 185 }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: 0.005 + Math.random() ** 2 * 0.017,
  }))
  const snow = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(),
    new THREE.MeshBasicMaterial({
      color: 0xf7faff,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
    flakes.length,
  )
  snow.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  snow.frustumCulled = false
  group.add(snow)
  const matrix = new THREE.Matrix4()
  const update = (t) => {
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i]
      const x =
        (width - 0.04) *
        (((f.x + 0.009 * t + 0.026 * Math.sin(t * 0.7 + i)) % 1) - 0.5)
      const y =
        (height - 0.05) * (0.5 - ((f.y + t * (0.032 + f.size * 3.1)) % 1))
      snow.setMatrixAt(
        i,
        matrix.makeScale(f.size, f.size * 1.06, 1).setPosition(x, y, -0.014),
      )
    }
    snow.instanceMatrix.needsUpdate = true
  }
  update(0)
  return { group, update }
}
