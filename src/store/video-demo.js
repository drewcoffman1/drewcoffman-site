import * as T from 'three'
import { gameInterior, kioskView } from './video-gate.js'

const floor = document.getElementById('floor')
const tube = document.getElementById('tube')
const game = document.getElementById('game-screen')
const message = document.getElementById('game-message')
const expand = document.getElementById('expand-game')
const leave = document.getElementById('leave-game')
const store = new URL('../', location.href)

leave.onclick = () => {
  if (document.referrer === store.href && history.length > 1) history.back()
  else location.replace(store.href + '#kiosk')
}
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !document.fullscreenElement) leave.click()
})
expand.onclick = async () => {
  try {
    await game.requestFullscreen()
    game.focus()
  } catch {
    expand.hidden = true
  }
}

// The remote audio engine needs shared memory. A credentialless frame keeps
// the game separate from the visitor's cookies and the store's trailer player.
if (crossOriginIsolated && 'credentialless' in game) {
  const timeout = setTimeout(() => {
    message.textContent = 'No signal. Reload to try again.'
  }, 15000)
  game.onload = () => {
    clearTimeout(timeout)
    message.hidden = true
    game.hidden = false
    expand.hidden = !document.fullscreenEnabled
  }
  game.src = 'https://shar-wasm.cjoseph.workers.dev/'
} else {
  message.textContent = 'This browser can’t run the game here.'
}

// Reuse just the Game Crazy fixtures. The rest of Hollywood Video can stay
// unloaded while the player is using the GPU.
const canvas = document.getElementById('store')
const renderer = new T.WebGLRenderer({ canvas, antialias: true })
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(42, 1, 0.05, 38)
scene.background = new T.Color(0x241635)
scene.fog = new T.FogExp2(0x2b1350, 0.039)
const light = new T.DirectionalLight(0xfff3dc, 1.4)
light.position.set(-1, 6, -5)
scene.add(light, new T.HemisphereLight(0xfffaff, 0xaba0d9, 1.85))
const { group, demo } = gameInterior(() => renderer.render(scene, camera))
scene.add(group)

const center = demo.screen.getWorldPosition(new T.Vector3())
const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 510
let start
function draw(now) {
  start ??= now
  const progress = duration ? T.MathUtils.smoothstep(now - start, 0, duration) : 1
  const w = floor.clientWidth,
    h = floor.clientHeight
  if (!w || !h) return
  camera.aspect = w / h
  const from = kioskView(camera.aspect, (x, y, z) => new T.Vector3(x, y, z))
  // Fit the largest 4:3 rectangle just inside the curved glass.
  const height = 3 * Math.max(1, Math.floor(Math.min(w * 0.7, h * 0.76) / 3))
  const top = Math.round((h - height) / 2 - height * 0.045)
  const glass = 0.612
  const y = ((top + height / 2 - h / 2) * glass) / height
  const target = center.clone().add(new T.Vector3(0, y, 0.019))
  const eye = target.clone().add(new T.Vector3(0, 0, 1.1))
  const fov = T.MathUtils.radToDeg(2 * Math.atan((glass * h) / (2.2 * height)))
  camera.position.lerpVectors(from.eye, eye, progress)
  camera.lookAt(from.look.lerp(target, progress))
  camera.fov = T.MathUtils.lerp(from.fov, fov, progress)
  camera.updateProjectionMatrix()
  if (progress === 1) {
    demo.screen.material.color.setHex(0)
    tube.style.width = (height * 4) / 3 + 'px'
    tube.style.height = height + 'px'
    tube.style.top = top + 'px'
    tube.hidden = false
  } else requestAnimationFrame(draw)
  renderer.render(scene, camera)
}

canvas.addEventListener('webglcontextrestored', () => requestAnimationFrame(draw))
new ResizeObserver(() => {
  const w = floor.clientWidth,
    h = floor.clientHeight
  if (!w || !h) return
  renderer.setPixelRatio(Math.min(2, devicePixelRatio, Math.sqrt(4200000 / (w * h))))
  renderer.setSize(w, h, false)
  if (start == null || !tube.hidden) requestAnimationFrame(draw)
}).observe(floor)
