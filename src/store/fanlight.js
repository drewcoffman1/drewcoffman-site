import * as T from 'three'
import { painted } from './textures.js'

// The Front Range in the last light of the day, cut from opalescent glass.
function glass(c, w, h) {
  c.translate(w / 2, h)
  c.scale(1, -1)
  c.lineJoin = 'round'
  const lead = '#211715'
  function finish(color, width = 4, edge = lead) {
    c.fillStyle = color
    c.fill()
    c.lineWidth = width
    c.strokeStyle = edge
    c.stroke()
  }
  function pane(color, points, width) {
    c.beginPath()
    for (const point of points) c.lineTo(...point)
    c.closePath()
    finish(color, width)
  }
  function arch(width, edge, start = 0, end = Math.PI, sill = false) {
    c.beginPath()
    c.ellipse(0, 0, w / 2, h, 0, start, end)
    if (sill) c.closePath()
    c.lineWidth = width
    c.strokeStyle = edge
    c.stroke()
  }
  // Splay the rays from behind the roundel.
  const ray = i => [512 * Math.sin(i * Math.PI / 16), 256 * Math.cos(i * Math.PI / 16)]
  const sunset = ['#ffd884', '#efaa47', '#ffe59a', '#f5b05b', '#e08a3e', '#ffd47d', '#c36638', '#eeb252']
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < sunset.length; i++)
      pane(sunset[i], [[0, 73], ray(i), ray(i + 1)])
    pane('#47827b', [[0, 0], [0, 102], [136, 129], [240, 71], [342, 118], [490, 0]])
    pane('#286373', [[74, 0], [240, 162], [287, 116], [305, 119], [449, 0]])
    pane('#61967f', [[74, 0], [240, 162], [209, 80], [224, 58], [165, 0]])
    pane('#ffefbe', [[171, 95], [240, 162], [287, 116], [248, 126], [220, 99], [220, 118]])
    pane('#204939', [[0, 0], [0, 55], [142, 80], [316, 0]])
    pane('#347052', [[145, 0], [330, 76], [413, 46], [512, 76], [512, 0]])
    pane('#183f36', [[270, 0], [512, 89], [512, 0]])
    c.restore()
  }
  arch(82, lead)
  const step = Math.PI / 21
  for (let i = 0; i < 21; i++)
    arch(74, i % 2 ? '#1d6956' : '#4d9880', i * step + .005, (i + 1) * step - .005)

  // Frame the five-pointed star with a brass fillet and ten bottle-green panes.
  c.save()
  c.translate(0, 124)
  c.beginPath()
  c.arc(0, 0, 99, 0, Math.PI * 2)
  finish('#e5a247', 6)
  const point = (i, r) => [Math.sin(i * Math.PI / 5) * r, Math.cos(i * Math.PI / 5) * r]
  const star = []
  for (let i = 0; i < 10; i++) {
    c.beginPath()
    c.moveTo(0, 0)
    c.arc(0, 0, 89, Math.PI / 2 - i * Math.PI / 5, Math.PI / 2 - (i + 1) * Math.PI / 5, true)
    c.closePath()
    finish(i % 2 ? '#1d5047' : '#367269', 3)
    star.push(point(i, i % 2 ? 34 : 82))
  }
  pane('#fff5b7', star, 6)
  for (let i = 0; i < 10; i += 2)
    pane('#ffb52c', [[0, 0], star[i], star[i + 1]], 2)
  c.restore()

  // Diffuse warm light and a little irregularity in the rolled glass.
  const light = c.createRadialGradient(0, 124, 0, 0, 124, 510)
  light.addColorStop(0, '#ffef9b44')
  light.addColorStop(.32, '#ffc25a00')
  light.addColorStop(1, '#2f150675')
  c.fillStyle = light
  c.fillRect(-512, 0, w, h)
  const noise = painted(300, 75, ctx => {
    ctx.fillStyle = '#808080'
    ctx.fillRect(0, 0, 300, 75)
  }, 240).image
  c.save()
  c.globalCompositeOperation = 'soft-light'
  for (const [size, alpha] of [[32, .23], [96, .18], [300, .15]]) {
    c.globalAlpha = alpha
    c.drawImage(noise, 0, 0, size, size / 4, -512, 0, w, h)
  }
  c.restore()
  const trim = [[46, lead], [36, '#ac7138'], [31, '#edc073'], [26, '#432116'], [13, '#824925'], [7, '#321913']]
  for (const [width, edge] of trim) arch(width, edge, 0, Math.PI, true)
}

export function fanlight() {
  const group = new T.Group()
  const shape = new T.Shape()
  shape.absellipse(.5, 0, .5, 1, 0, Math.PI)
  const frame = new T.ExtrudeGeometry(shape, { depth: .044, bevelEnabled: false, curveSegments: 36 })
  frame.translate(-.5, 0, -.022).scale(3.32, .83, 1)
  group.add(new T.Mesh(frame, [
    new T.MeshBasicMaterial({ map: painted(1024, 256, glass) }),
    new T.MeshBasicMaterial({ color: '#351d15' }),
  ]))
  return group
}
