import { painted, rand } from './textures.js'

function gradient(c, h, colors) {
  const fill = c.createLinearGradient(0, 0, 0, h)
  colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color))
  return fill
}
function star(c, x, y, r, angle = 0) {
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = angle + (i * Math.PI) / 5 - Math.PI / 2,
      s = r * (i % 2 ? 0.43 : 1)
    c.lineTo(x + s * Math.cos(a), y + s * Math.sin(a))
  }
  c.closePath()
  c.fill()
}
// Raised, condensed gold department letters on a violet fascia.
function raised(c, title, x, y, width, height) {
  c.save()
  c.translate(x, y)
  c.font = 'bold 100px "Arial Narrow", Arial, sans-serif'
  c.textAlign = 'center'
  c.letterSpacing = '6px'
  c.scale(width / c.measureText(title).width, height / 71)
  c.shadowColor = '#130d28'
  c.shadowOffsetX = 5
  c.shadowOffsetY = 9
  c.shadowBlur = 12
  c.fillStyle = '#2d2040'
  c.fillText(title, 0, 4)
  c.shadowColor = 'transparent'
  for (let i = 5; i > 0; i--) {
    c.fillStyle = i < 3 ? '#98743e' : '#593b2f'
    c.fillText(title, i * 0.6, i)
  }
  const g = c.createLinearGradient(0, -72, 0, 0)
  g.addColorStop(0, '#ffe194')
  g.addColorStop(0.24, '#ffffd4')
  g.addColorStop(0.8, '#f7d26c')
  g.addColorStop(1, '#d89938')
  c.fillStyle = g
  c.fillText(title, 0, 0)
  c.restore()
}
export function fascia(label, brand) {
  return painted(
    2048,
    304,
    (c, w, h) => {
      c.fillStyle = gradient(c, h, ['#574886', '#8972ba', '#7664a4', '#584780'])
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#352958'
      c.fillRect(0, 0, w, 16)
      c.fillRect(0, h - 16, w, 16)
      c.fillStyle = '#ffdf93'
      c.fillRect(0, 9, w, 5)
      c.fillRect(0, h - 14, w, 5)
      c.drawImage(brand, 46, 34, 478, 236)
      raised(c, label, 1280, 213, Math.min(1360, label.length * 115), 133)
    },
    10,
  )
}
export function category(label) {
  return painted(
    768,
    104,
    (c, w, h) => {
      c.fillStyle = gradient(c, h, ['#8670ae', '#715892'])
      c.fillRect(0, 0, w, h)
      raised(c, label, w / 2, 75, Math.min(650, label.length * 48), 55)
    },
    9,
  )
}

// A band of movie dialogue above the perimeter shelving, as in the old stores.
export function quotations() {
  return painted(
    3072,
    448,
    (c, w, h) => {
      c.fillStyle = gradient(c, h, ['#151437', '#282356', '#33265d'])
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 6; i++) {
        c.save()
        c.translate(i * 638, 400)
        c.rotate((i % 2 ? 1 : -1) * 0.56)
        c.fillStyle = '#a1a0e00d'
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(-104, -820)
        c.lineTo(104, -820)
        c.fill()
        c.restore()
      }
      for (const [x, y, size, lines, color] of [
        [308, 119, 54, ['“I see dead people.”'], 0],
        [312, 228, 46, ['“That’ll do, pig.', 'That’ll do.”'], 1],
        [795, 84, 42, ['“It’s alive… IT’S ALIVE!”'], 2],
        [776, 207, 67, ['“You talkin’', 'to me?”'], 0],
        [1374, 131, 73, ['“May the Force', 'be with you.”'], 0],
        [1430, 348, 43, ['“You had me at hello.”'], 1],
        [1952, 110, 48, ['“There’s no place', 'like home.”'], 2],
        [2003, 307, 55, ['“As you wish.”'], 0],
        [2413, 88, 35, ['“Here’s looking at you, kid.”'], 1],
        [2416, 177, 51, ['“To infinity', 'and beyond!”'], 0],
        [2835, 144, 45, ['“I’ll be back.”'], 2],
        [2801, 283, 43, ['“Great Scott!”'], 0],
      ]) {
        c.font = 'bold ' + size + 'px Georgia,serif'
        c.textAlign = 'center'
        c.fillStyle = ['#f6edd8', '#e29768', '#ffdc73'][color]
        lines.forEach((line, i) =>
          c.fillText(line, x, y + size * i * 1.07, Math.min(size * 9, 520)),
        )
      }
    },
    13,
  )
}

export function backdrop(images) {
  return painted(
    2048,
    1024,
    (c, w, h) => {
      c.fillStyle = '#170f24'
      c.fillRect(0, 0, w, h)
      for (let row = 0; row < 5; row++) {
        const y = row * 205
        for (let x = 0; x < w; x += 128) {
          c.fillStyle = '#080817'
          c.fillRect(x, y, 124, 194)
          if (rand() < 0.45) {
            for (let j = 0; j < 6; j++) {
              c.drawImage(
                images[Math.floor(rand() * images.length)],
                x + 20 * j + 2,
                y + 3,
                17,
                181,
              )
              c.fillStyle = '#eee6d5'
              c.fillRect(x + 20 * j + 3, y + 139, 14, 20)
            }
          } else {
            c.drawImage(images[Math.floor(rand() * images.length)], x + 6, y + 6, 114, 176)
          }
          c.fillStyle = '#fff6df'
          c.fillRect(x + 7, y + 188, 49, 10)
          c.fillStyle = '#151226'
          c.fillRect(x + 12, y + 190, 20, 3)
        }
        const shade = gradient(c, 205, ['#11091bad', '#ffffff05', '#fffffc00', '#11091b55'])
        c.save()
        c.translate(0, y)
        c.fillStyle = shade
        c.fillRect(0, 0, w, 205)
        c.restore()
        c.fillStyle = '#100d22'
        c.fillRect(0, y + 171, w, 6)
        c.fillStyle = '#c0aecc'
        c.fillRect(0, y + 171, w, 1)
        c.fillStyle = '#6f6280'
        c.fillRect(0, y + 185, w, 2)
      }
    },
    6,
  )
}

export function sleeve(img) {
  return painted(384, 576, (c, w, h) => {
    c.drawImage(img, 0, 0, w, h)
    const gloss = c.createLinearGradient(0, 0, w, h * 0.6)
    for (const [t, v] of [
      [0, 0.3],
      [0.24, 0.04],
      [0.42, 0.12],
      [0.43, 0.01],
      [0.72, 0],
      [1, 0.1],
    ])
      gloss.addColorStop(t, 'rgba(255,251,253,' + v + ')')
    c.fillStyle = gloss
    c.fillRect(0, 0, w, h)
    for (const [x, fill, width] of [
      [0, '#0008', 6],
      [6, '#fff4', 2],
      [8, '#0003', 3],
      [w - 5, '#fff4', 3],
    ]) {
      c.fillStyle = fill
      c.fillRect(x, 0, width, h)
    }
    c.strokeStyle = '#ffffff5a'
    c.lineWidth = 3
    c.strokeRect(0, 0, w, h)
  })
}
export function ticket(badge, number) {
  return painted(
    320,
    68,
    (c, w, h) => {
      c.fillStyle = badge === '★' ? '#ffcf39' : badge ? '#fff4d8' : '#d7d3d5'
      c.fillRect(0, 0, w, h)
      c.fillStyle = badge === '❤' ? '#b3153b' : '#261740'
      c.font = '900 42px Arial,sans-serif'
      c.textAlign = 'center'
      if (badge) c.fillText(badge === '❤' ? '♥ LIKED' : '★ ALL-TIMER', w / 2, 49, 299)
      else {
        c.font = 'bold 32px monospace'
        c.fillText('HV ' + String(number).padStart(3, '0'), 77, 46)
        for (let i = 156; i < 307; i += 4 + rand() * 4) c.fillRect(i, 12, 2 + rand() * 3, 42)
      }
    },
    8,
  )
}

export function tvProgram(movie) {
  return painted(
    768,
    576,
    (c, w, h) => {
      c.fillStyle = gradient(c, h, ['#240a62', '#5032ac', '#190e4c'])
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 100; i++) {
        c.fillStyle = '#fff5aa66'
        star(c, rand() * w, rand() * h, rand() * 6)
      }
      c.save()
      c.translate(70, 78)
      c.rotate(-0.06)
      c.shadowColor = '#020316'
      c.shadowBlur = 30
      c.shadowOffsetY = 12
      c.drawImage(movie.img, 0, 0, 275, 413)
      c.restore()
      c.fillStyle = '#78ffd9'
      c.font = 'bold 43px monospace'
      c.fillText('▶ TRAILERS', 406, 102, 310)
      c.fillStyle = '#ffdd5d'
      c.font = 'italic 1000 54px Arial'
      c.fillText('STAFF PICK', 403, 181, 308)
      c.font = 'bold 38px Arial'
      c.fillStyle = 'white'
      let lines = ['']
      for (const word of movie.title.split(' ')) {
        const next = (lines.at(-1) + ' ' + word).trim()
        if (c.measureText(next).width > 306 && lines.at(-1)) lines.push(word)
        else lines[lines.length - 1] = next
      }
      const step = Math.min(46, 255 / lines.length)
      lines.forEach((line, i) => c.fillText(line, 405, 245 + i * step, 308))
      c.fillStyle = '#e3ddff'
      c.font = '26px monospace'
      c.fillText('HOLLYWOOD VIDEO', 405, 510)
      for (let y = 0; y < h; y += 4) {
        c.fillStyle = '#09042b40'
        c.fillRect(0, y, w, 2)
      }
      const v = c.createRadialGradient(384, 288, 180, 384, 288, 486)
      v.addColorStop(0, '#00114400')
      v.addColorStop(1, '#000520bd')
      c.fillStyle = v
      c.fillRect(0, 0, w, h)
    },
    18,
  )
}
