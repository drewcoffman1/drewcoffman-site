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
    const paper = c.createLinearGradient(0, 0, w * 0.12, h)
    paper.addColorStop(0, '#e1d1af')
    paper.addColorStop(0.28, '#f8f2e0')
    paper.addColorStop(0.78, '#f5eedb')
    paper.addColorStop(1, '#eadfc4')
    c.fillStyle = paper
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#324c3c'
    c.lineWidth = 5
    c.strokeRect(15, 15, w - 30, h - 30)
    // A brass keyline, with quarter-circle cut-ins at the corners.
    const inset = 26, radius = 17
    c.strokeStyle = '#ae8951'
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(inset + radius, inset)
    c.arc(w - inset, inset, radius, Math.PI, Math.PI / 2, true)
    c.arc(w - inset, h - inset, radius, -Math.PI / 2, -Math.PI, true)
    c.arc(inset, h - inset, radius, 0, -Math.PI / 2, true)
    c.arc(inset, inset, radius, Math.PI / 2, 0, true)
    c.closePath()
    c.stroke()

    // Set the longest title in proportion. Shorter aisle names leave space for rules.
    const face = 'Georgia, "Times New Roman", serif'
    c.font = '146px ' + face
    const size = 146 * Math.min(1, (w - 182) / c.measureText(title).width)
    c.font = size + 'px ' + face
    const metrics = c.measureText(title)
    const margin = (w - metrics.width) / 2
    for (const side of [-1, 1]) {
      c.save()
      c.translate(side < 0 ? 0 : w, h / 2)
      c.scale(-side, 1)
      c.fillStyle = '#a57a41'
      c.fillRect(61, -2, margin - 84, 4)
      // An almond-shaped printer's ornament at the end of each rule.
      c.beginPath()
      c.moveTo(47, 0)
      c.quadraticCurveTo(60, -13, 73, 0)
      c.quadraticCurveTo(60, 13, 47, 0)
      c.fill()
      c.restore()
    }
    c.fillStyle = '#193a30'
    c.textAlign = 'center'
    c.fillText(title, w / 2, (h + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2)
  }, 12)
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
