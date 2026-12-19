import { photo } from './textures.js'

const width = 2.34, height = 3.29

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
  const pane = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: photo('denver'), color: 0xe2eeff }),
  )
  pane.position.z = -0.02
  group.add(pane)
  frame(THREE, group)

  const flakes = Array.from({ length: 185 }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: 0.003 + Math.random() ** 2 * 0.009,
  }))
  const snow = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(),
    new THREE.MeshBasicMaterial({
      color: 0xf7faff,
      transparent: true,
      opacity: 0.65,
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
  return { group, pane, update }
}
