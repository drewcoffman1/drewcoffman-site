import * as T from 'three'
import { painted, rand } from './textures.js'

// A single floor lightmap for the static fixtures and shelving. The ceiling
// light pools and the carpet pile share the same coordinates across both rooms.
export function carpet(scene, fixtures) {
  const map = painted(1728, 2916, (c, w, h) => {
    c.fillStyle = '#1a2a20'
    c.fillRect(0, 0, w, h)
    c.scale(72, 72)
    c.translate(8.5, 10.5)
    function glow(x, z, r, color) {
      const light = c.createRadialGradient(x, z, 0, x, z, r)
      light.addColorStop(0, color)
      light.addColorStop(1, '#00000000')
      c.fillStyle = light
      c.fillRect(x - r, z - r, 2 * r, 2 * r)
    }
    c.globalCompositeOperation = 'screen'
    for (const [x, z] of [
      [-1.8,2.6],[2.5,3.6],[-2.2,5.4],[-4.6,3.3],[5.9,5.2],
      [8.9,3.7],[0.3,8.4],[-1.1,10.6],[1.8,12.7],[0,15.5],
      [0,-1.5],[-1.6,-4.2],[1.5,-6],[0,-8.2],
      [0,18.1],[-3.26,19.2],[3.26,19.2],[-3.26,24.8],[3.26,24.8],
      [-3.26,27.7],[3.26,27.7],[0,27.1],
    ]) glow(x, z, 3.5, '#566341a6')
    glow(-5.6, 1.06, 2.25, '#d6a85f70')
    glow(-4, 0.36, 2.85, '#78a3bc56')
    glow(1, 10.7, 2.15, '#f2c87553')
    glow(1.45, -3.5, 2.84, '#efb46a72')
    glow(-5.86, 23.7, 3.4, '#f9bb5677')
    glow(5.86, 23.7, 3.4, '#f9bb5655')
    c.globalCompositeOperation = 'source-over'
    function shadow(x, z, a, b, angle = 0) {
      c.save()
      c.translate(x, z)
      c.rotate(-angle)
      c.fillStyle = '#100a06'
      for (const [blur, opacity, extend] of [[43,0.58,0.14],[12,0.67,0.018],[3,0.8,0]]) {
        c.shadowColor = '#030503'
        c.shadowBlur = blur
        c.globalAlpha = opacity
        // Offset only the shadow onto the texture, not the source rectangle.
        c.shadowOffsetY = 3000
        c.save()
        c.rotate(angle)
        c.translate(0, -3000 / 72)
        c.rotate(-angle)
        c.fillRect(-a / 2 - extend, -b / 2 - extend, a + extend * 2, b + extend * 2)
        c.restore()
      }
      c.restore()
    }
    for (const args of fixtures) shadow(...args)
    shadow(0, 1.24, 1.69, 0.44)
    shadow(4.04, 1.87, 2.25, 0.98, -0.24)
    shadow(1.61, 4.59, 1.8, 0.8, -2.41)
    shadow(-4.22, 3.58, 1.17, 1.11, 2.12)
    shadow(5.19, 0.49, 3.53, 1.01)
    shadow(0, 28.96, 3.24, .57)
    for (const s of [-1, 1]) shadow(s * 2.36, 28.56, 1.63, .59, s * .49)
    shadow(6.59, 23.7, .58, 4.76)
    shadow(-5.91, 23.7, .86, 2.08)
    for (const [x, z, r] of [[0.96,10.7,1.12],[-3.94,2.31,0.66],[-5.62,0.85,0.7]]) {
      glow(x, z, r, '#050504ed')
      glow(x, z, r * 0.75, '#050504f2')
    }
    for (let i = 0; i < 140300; i++) {
      c.fillStyle = i % 2 ? '#09100632' : '#f6e89618'
      c.fillRect(rand() * 24 - 8.5, rand() * 40.5 - 10.5, 0.015, 0.018)
    }
  }, 26)
  const floor = new T.Mesh(new T.PlaneGeometry(24, 40.5), new T.MeshBasicMaterial({map}))
  floor.rotation.x = -Math.PI / 2
  floor.position.set(3.5, 0, 9.75)
  scene.add(floor)
}
