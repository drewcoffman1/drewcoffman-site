import * as T from 'three'

let seed = 1994
export const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
export function painted(w, h, draw, grain = 0) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')
  draw(c, w, h)
  if (grain) {
    const pixels = c.getImageData(0, 0, w, h)
    for (let n = 0; n < pixels.data.length; n += 4) {
      const v = grain * (rand() - 0.5)
      for (let k = 0; k < 3; k++) pixels.data[n + k] += v
    }
    c.putImageData(pixels, 0, 0)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

const maps = new Map()
export async function loadMaterials() {
  const loader = new T.TextureLoader()
  const names = ['shelves', 'spines', 'fir', 'denver', 'issues', 'brick', 'prints', 'arrivals']
  await Promise.all(names.map(async name => {
    const map = await loader.loadAsync('/store/' + name + '.webp')
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    maps.set(name, map)
  }))
}
export const photo = name => maps.get(name)

export function timber(color, vertical = false) {
  const map = photo('fir').clone()
  map.wrapS = map.wrapT = T.MirroredRepeatWrapping
  map.center.set(0.5, 0.5)
  map.rotation = vertical ? Math.PI / 2 : 0
  map.repeat.set(1, 0.45)
  return new T.MeshPhongMaterial({
    color, map, bumpMap: map, bumpScale: 0.007,
    specular: 0x30251c, shininess: 17,
  })
}

// The store's hand-set directory cards in simple stained-oak frames.
export function placard(title) {
  return painted(1280, 256, (c, w, h) => {
    const shade = c.createLinearGradient(0, 0, 0, h)
    shade.addColorStop(0, '#ad8c6e')
    shade.addColorStop(0.13, '#f1e5d0')
    shade.addColorStop(0.93, '#f5ebd8')
    shade.addColorStop(1, '#dfcba9')
    c.fillStyle = shade
    c.fillRect(0, 0, w, h)
    // A fine double rule with clipped corners, like an old gilt shop sign.
    for (const inset of [15, 23]) {
      c.strokeStyle = inset === 15 ? '#916633' : '#c79d60'
      c.lineWidth = inset === 15 ? 4 : 2
      const r = 37 - inset
      c.beginPath()
      c.moveTo(37, inset)
      c.arc(w - inset, inset, r, Math.PI, Math.PI / 2, true)
      c.arc(w - inset, h - inset, r, -Math.PI / 2, -Math.PI, true)
      c.arc(inset, h - inset, r, 0, -Math.PI / 2, true)
      c.arc(inset, inset, r, Math.PI / 2, 0, true)
      c.closePath()
      c.stroke()
    }
    for (const x of [61, w - 61]) {
      c.fillStyle = '#976530'
      c.beginPath()
      c.moveTo(x, 100)
      c.lineTo(x + 12, 128)
      c.lineTo(x, 156)
      c.lineTo(x - 12, 128)
      c.fill()
    }
    c.fillStyle = '#18372c'
    c.textAlign = 'center'
    c.font = '143px "Times New Roman", serif'
    c.shadowColor = '#fff9dc'
    c.shadowOffsetY = 3
    c.fillText(title, w / 2, 174, w - 212)
  }, 17)
}

// A painted railway clock above the stairs.
export function clockFace() {
  return painted(
    512,
    512,
    (c) => {
      c.translate(256, 256)
      for (const [radius, color] of [
        [255, '#28160e'],
        [245, '#99502b'],
        [227, '#422114'],
        [220, '#ebb455'],
        [211, '#694120'],
        [204, '#ffe0a2'],
      ]) {
        c.fillStyle = color
        c.beginPath()
        c.arc(0, 0, radius, 0, Math.PI * 2)
        c.fill()
      }
      c.fillStyle = '#372016'
      for (let n = 0; n < 60; n++) {
        c.fillRect(-2, -198, 4, n % 5 ? 8 : 18)
        c.rotate(Math.PI / 30)
      }
      c.textBaseline = 'middle'
      c.textAlign = 'center'
      c.font = 'bold 46px Georgia'
      for (let n = 1; n <= 12; n++)
        c.fillText(
          n,
          147 * Math.sin((n * Math.PI) / 6),
          -147 * Math.cos((n * Math.PI) / 6),
        )
      c.font = '20px Georgia'
      c.fillText('DENVER', 0, 74)
      // 11:11, including the hour hand's eleven minutes of travel.
      const hour = ((11 + 11 / 60) * Math.PI) / 6
      c.rotate(hour)
      c.fillRect(-10, -108, 20, 127)
      c.rotate((11 * Math.PI) / 30 - hour)
      c.fillRect(-6, -167, 12, 187)
      c.fillStyle = '#992717'
      c.beginPath()
      c.arc(0, 0, 17, 0, Math.PI * 2)
      c.fill()
    },
    15,
  )
}
