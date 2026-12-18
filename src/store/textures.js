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
export function surface(color, vertical = false) {
  return painted(
    512,
    512,
    (c, w, h) => {
      c.fillStyle = color
      c.fillRect(0, 0, w, h)
      if (vertical) {
        c.translate(512, 0)
        c.rotate(Math.PI / 2)
      }
      for (let i = 0; i < 1100; i++) {
        let y = rand() * h
        c.strokeStyle = rand() > 0.5 ? '#ffd18d14' : '#1606051b'
        c.lineWidth = rand() * 3
        c.beginPath()
        for (let x = 0; x <= w; x += 8)
          c.lineTo(
            x,
            y +
              4 * Math.sin(x * 0.012 + y * 0.12) +
              1.2 * Math.sin(y * 0.03 + x * 0.06),
          )
        c.stroke()
      }
      const tint = c.createLinearGradient(0, 0, 0, h)
      tint.addColorStop(0, '#ffce8750')
      tint.addColorStop(0.15, '#c2662420')
      tint.addColorStop(0.8, '#280e0812')
      tint.addColorStop(1, '#17060378')
      c.fillStyle = tint
      c.fillRect(0, 0, w, h)
    },
    18,
  )
}
export function plaque(title) {
  return painted(
    1536,
    288,
    (c, w, h) => {
      let bg = c.createLinearGradient(0, 0, 0, h)
      bg.addColorStop(0, '#15302a')
      bg.addColorStop(0.46, '#284c38')
      bg.addColorStop(1, '#10251c')
      c.fillStyle = bg
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#e2ae5a'
      for (let inset of [9, 22]) {
        c.lineWidth = inset === 9 ? 5 : 2
        c.strokeRect(inset, inset, w - 2 * inset, h - 2 * inset)
      }
      c.textAlign = 'center'
      c.shadowColor = '#130d08'
      c.shadowOffsetY = 5
      c.shadowBlur = 3
      c.fillStyle = '#ffe3a2'
      c.font = 'bold 142px Georgia,serif'
      c.fillText(title, w / 2, 190, 1160)
      for (let x of [114, w - 114]) {
        c.font = '82px Georgia'
        c.fillText('✦', x, 160)
        c.lineWidth = 3
        c.beginPath()
        c.moveTo(x, 42)
        c.lineTo(x + 54, 133)
        c.lineTo(x, 224)
        c.lineTo(x - 54, 133)
        c.closePath()
        c.stroke()
      }
    },
    16,
  )
}
export function spines() {
  return painted(
    1024,
    384,
    (c, w, h) => {
      c.fillStyle = '#190e0b'
      c.fillRect(0, 0, w, h)
      const colors = [
        '#84382c',
        '#49614a',
        '#ad793d',
        '#87442d',
        '#434963',
        '#522d2a',
        '#90724b',
        '#1c413c',
        '#b19362',
        '#293549',
      ]
      for (let x = 4; x < w;) {
        const a = 28 + rand() * 52,
          y = 14 + rand() * 116
        c.fillStyle = colors[Math.floor(rand() * colors.length)]
        c.fillRect(x, y, a, h - y)
        c.fillStyle = '#f5ce88a1'
        for (const j of [y + 12, y + 20, h - 21, h - 28])
          c.fillRect(x + 3, j, a - 6, 3)
        if (rand() > 0.5) {
          c.fillStyle = '#271218aa'
          c.fillRect(x, y + 42, a, 64)
        }
        c.fillStyle = '#f5ce88ba'
        for (let i = 0; i < 5; i++)
          c.fillRect(
            x + a * 0.21,
            y + 52 + i * 7,
            a * (0.37 + rand() * 0.28),
            3,
          )
        c.font = '22px serif'
        c.fillText('✧', x + a / 2 - 10, h - 54)
        const g = c.createLinearGradient(x, 0, x + a, 0)
        for (let [s, v] of [
          [0, '#190400d0'],
          [0.15, '#fff2ae38'],
          [0.4, '#fff2ae06'],
          [0.83, '#22090155'],
          [1, '#140508ef'],
        ])
          g.addColorStop(s, v)
        c.fillStyle = g
        c.fillRect(x, y, a, h - y)
        x += a + 2
      }
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#120400c9')
      g.addColorStop(0.6, '#ff980900')
      g.addColorStop(1, '#16040099')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    },
    19,
  )
}
export function rug() {
  return painted(
    1024,
    640,
    (c, w, h) => {
      c.fillStyle = '#872f21'
      c.fillRect(0, 0, w, h)
      function diamond(x, y, r, color) {
        c.fillStyle = color
        c.beginPath()
        c.moveTo(x - r, y)
        c.lineTo(x, y - r)
        c.lineTo(x + r, y)
        c.lineTo(x, y + r)
        c.fill()
      }
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 5; j++) {
          let x = 128 + i * 96,
            y = 128 + j * 96
          diamond(x, y, 40, '#b86a38')
          diamond(x, y, 35, '#233f34')
          diamond(x, y, 20, '#bf8849')
          diamond(x, y, 13, '#87342b')
        }
      for (let d of [10, 20, 53, 65, 76]) {
        c.strokeStyle = d === 20 ? '#1d3934' : '#cc9d57'
        c.lineWidth = d === 20 ? 14 : 5
        c.strokeRect(d, d, w - 2 * d, h - 2 * d)
      }
      for (let x = 32; x < w; x += 32)
        for (let y of [38, h - 38]) diamond(x, y, 9, '#edc484')
      for (let y = 64; y < h - 42; y += 32)
        for (let x of [38, w - 38]) diamond(x, y, 9, '#edc484')
      for (let i = 0; i < 7; i++)
        diamond(
          w / 2,
          h / 2,
          184 - i * 27,
          ['#bd8448', '#22362d', '#e1ac64', '#752e23'][i % 4],
        )
    },
    55,
  )
}
export function wallpaper() {
  const map = painted(
    128,
    128,
    (c, w, h) => {
      c.fillStyle = '#84472e'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#b7855159'
      c.lineWidth = 2
      for (let x of [0, 64, 128])
        for (let y of [0, 64, 128]) {
          c.beginPath()
          c.moveTo(x - 32, y)
          c.lineTo(x, y - 32)
          c.lineTo(x + 32, y)
          c.lineTo(x, y + 32)
          c.closePath()
          c.stroke()
          c.fillStyle = '#c797583d'
          c.font = '32px serif'
          c.fillText('⚜', x - 13, y + 11)
        }
    },
    22,
  )
  map.wrapS = map.wrapT = T.Repeat
  map.repeat.set(24, 10)
  return map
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
