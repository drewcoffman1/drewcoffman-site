import { painted } from './textures.js'

// 32 bays of 512 x 256 px, including 12 with face-out displays.
export function shelfArt() {
  let seed = 1955
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const pick = (items) => items[Math.floor(random() * items.length)]
  const titles = [
    'Windfall Meridian Evergreen Frostline Allegro Nightfall Drift Glass',
    'Lighthouse Hearth Crossing Harvest Sundown Breakwater Passage',
    'Midwinter Range Northbound Colorado Architecture Raven Plateau',
    'Tracks Dunegrass Prospect Cartography Horizon Tideline Garden',
    'Paperlight Wildwood Tomorrows Century Sculpture Elegy Stargazers',
    'Valley Wavelength Westward Vintage Autumn Kestrel Conservatory',
  ].join(' ').split(' ')
  const names = [
    'Carver Ellis Lane Quinn Bell Sawyer Green Finch Fields Hardy',
    'Powers Gray Stone Winter Moore Hart Martin Huang Davis Ruiz',
    'Carter Ito Vargas Asher Cole Burke Doyle Wells Alder Griffith',
  ].join(' ').split(' ')
  const cloth = [
    '#8e3126', '#a4492d', '#314537', '#50726c', '#a77336', '#77272a',
    '#532c26', '#734235', '#233647', '#5b3243', '#443226', '#76613a',
  ]
  const jackets = [...cloth, '#db5729', '#41729a', '#2e3758', '#193b3f']
  const pale = ['#eed7b8', '#eeeecc', '#d59f3e', '#afc2af', '#f2e6cd']
  return painted(2048, 2048, (c) => {
    const rect = (color, x = 0, y = 0, w = 512, h = 256) => {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    const grad = (x, y, stops) => {
      const g = c.createLinearGradient(0, 0, x, y)
      for (const [t, color] of stops) g.addColorStop(t, color)
      return g
    }
    const print = (text, x, y, size, ink, width, font = 'Georgia') => {
      c.fillStyle = ink
      c.textAlign = 'center'
      c.font = 'bold ' + size + 'px ' + font
      c.fillText(text, x, y, width)
    }
    const curve = grad(1, 0, [
      [0, '#140705bb'], [0.11, '#ffe0aa55'], [0.31, '#ffe9b81a'],
      [0.73, '#1e050515'], [0.93, '#1c080865'], [1, '#140504f0'],
    ])
    function spine(w, h, leather, color) {
      const ink = pale.includes(color) ? '#28231d' : leather ? '#ebbd69' : '#f7e7c8'
      rect(color, 0, 0, w, h)
      rect('#fff6ce77', 1, 1, w - 2, 1.5)
      const title = pick(titles)
      const author = pick(names)
      if (leather) {
        for (const y of [0.04, 0.08, 0.4, 0.75, 0.91, 0.94]) {
          rect('#19090172', 1, y * h + 2, w - 2, 2)
          rect(ink, 1, y * h, w - 2, 1.6)
        }
        rect(pick(['#2b1a18', '#401a16', '#18302a']), 1, h * 0.12, w - 2, h * 0.24)
        for (const y of [0.14, 0.34]) rect(ink, 2, h * y, w - 4, 1)
        print(title.toUpperCase(), w / 2, h * 0.23, 11, ink, w - 5)
        print(author, w / 2, h * 0.31, 8, ink, w - 7)
        print(pick(['◆', '✻', '✦', '❦']), w / 2, h * 0.61, 15, ink, w - 5)
      } else {
        if (random() < 0.5) {
          rect(pick(cloth), 0, h * 0.04, w, h * 0.14)
          print(author.toUpperCase(), w / 2, h * 0.135, 10, '#fff9e2', w - 3)
        }
        c.save()
        c.translate(w / 2, h * 0.515)
        c.rotate(Math.PI / 2)
        const size = Math.min(w * 0.69, 23)
        print(random() < 0.5 ? title.toUpperCase() : title, 0, size * 0.33,
          size, ink, h * 0.61, pick(['Georgia', 'Arial', 'Times']))
        c.restore()
        rect(ink, 3, h * 0.86, w - 6, 1)
        print(pick(['M', '◈', '●', 'W', '✦']), w / 2, h * 0.95, 11, ink, w - 6)
      }
      c.save()
      c.scale(w, 1)
      rect(curve, 0, 0, 1, h)
      c.restore()
    }

    // Matched editions sit together, with occasional uneven gaps.
    function row(left, right, height, old) {
      let series = 0, color, h, w, leather
      for (let x = left; x + 10 < right;) {
        if (series <= 0) {
          h = Math.min(240, Math.round(height + random() * 52 - 26))
          w = Math.round(11 + random() * 25)
          leather = random() < old && w > 19
          if (leather) w += 5
          color = pick(leather ? cloth : random() < 0.25 ? pale : jackets)
          series = random() < 0.2 ? pick([2, 3, 4]) : 1
        }
        w = Math.min(right - x, w)
        c.save()
        c.translate(x, 256 - h)
        spine(w, h, leather, color)
        c.restore()
        x += w + pick([0, 0, 1, 1, 2, 5])
        series--
      }
    }
    function stack(x) {
      let y = 256
      const count = pick([3, 4, 5, 6])
      for (let i = 0; i < count; i++) {
        const w = 22 + random() * 14
        const h = 155 + random() * 30 - i * 6
        c.save()
        c.translate(x + 18 * random(), y)
        c.rotate(-Math.PI / 2)
        spine(w, h, false, pick(random() < 0.3 ? pale : jackets))
        c.restore()
        y -= w
      }
    }
    function cover(x, y, index) {
      c.save()
      c.translate(x, y)
      const bg = pick(pale)
      const fg = pick(cloth)
      rect('#180906aa', -6, 0, 148, 220)
      rect(bg, 0, 0, 136, 220)
      c.save()
      c.beginPath()
      c.rect(6, 6, 124, 206)
      c.clip()
      if (index % 3 !== 1) {
        const sky = pick(['#598daa', '#20495e', '#852819', '#cab46e', '#513449'])
        rect(grad(0, 160, [[0, sky], [0.9, '#e2ad70']]), 0, 0, 136, 220)
        c.fillStyle = '#ffebbf'
        c.beginPath()
        c.arc(32 + random() * 72, 84, 12 + random() * 17, 0, Math.PI * 2)
        c.fill()
        for (let i = 0; i < 3; i++) {
          c.fillStyle = [fg, '#263740', '#151f24'][i]
          c.beginPath()
          c.moveTo(0, 220)
          for (let j = 0; j <= 140; j += 20) {
            const level = 112 + i * 25 - random() * 38
            c.lineTo(j, level)
            if (index % 3) c.lineTo(j + 20, level)
          }
          c.lineTo(140, 220)
          c.fill()
        }
        print(pick(titles), 68, 42, 28, '#ffefcd', 115)
        print(pick(names).toUpperCase(), 68, 196, 16, '#ffefcd', 94)
      } else {
        rect(fg, 0, 10, 136, 46)
        print(pick(names).toUpperCase(), 68, 41, 21, '#ffefcd', 104)
        print(pick(['✦', '❦', '✺', '✤']), 68, 141, 89, fg, 104)
        rect(fg, 13, 158, 110, 2)
        print(pick(titles), 68, 187, 26, fg, 114, 'Times')
      }
      c.restore()
      rect('#17060044', 4, 0, 2, 220)
      c.restore()
    }

    const shade = grad(0, 256, [
      [0, '#120607ee'], [0.16, '#19050276'], [0.5, '#fa944605'],
      [0.86, '#24080417'], [1, '#160403a6'],
    ])
    const corners = grad(512, 0, [
      [0, '#160805a6'], [0.11, '#2208050d'], [0.82, '#1a090200'], [1, '#17090591'],
    ])
    for (let tile = 0; tile < 32; tile++) {
      c.save()
      c.translate((tile % 4) * 512, Math.floor(tile / 4) * 256)
      c.beginPath()
      c.rect(0, 0, 512, 256)
      c.clip()
      rect('#2d1913')
      const height = 163 + random() * 53
      const old = pick([0.08, 0.16, 0.25, 0.8])
      if (tile >= 20) {
        const count = tile % 3 ? 1 : 2
        const x = 36 + Math.floor(random() * (425 - 142 * count))
        row(2, x - 3, height, old)
        row(x + 142 * count, 511, height, old)
        for (let i = 0; i < count; i++) cover(x + i * 142, 36 + random() * 19, tile + i)
      } else if (tile % 5 === 3) {
        const x = Math.round(random() * 297)
        row(2, x - 2, height, old)
        row(x + 207, 511, height, old)
        stack(x)
      } else if (tile % 4 === 2) {
        const x = 30 + Math.floor(random() * 312)
        row(2, x - 1, height, old)
        row(x + 131, 511, height, old)
        c.save()
        c.translate(x, 0)
        c.transform(1, 0, 0.28, 1, -8, 0)
        row(0, 65, height, old)
        c.restore()
      } else {
        row(2, 511, height, old)
      }
      rect(shade)
      rect(corners)
      c.restore()
    }
  })
}
