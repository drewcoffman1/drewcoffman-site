import { painted } from './textures.js'

const columns = 16, width = 80, height = 416

// Sample the whole jacket sheet in a single readback. Count similar colours
// together, giving saturated inks a little more weight than paper and shadows.
function palettes(image, rows) {
  const swatch = document.createElement('canvas')
  swatch.width = columns * 16
  swatch.height = rows * 24
  const c = swatch.getContext('2d')
  c.imageSmoothingEnabled = false
  c.drawImage(image, 0, 0, swatch.width, swatch.height)
  const pixels = c.getImageData(0, 0, swatch.width, swatch.height).data
  return (col, row) => {
    const colors = new Map()
    for (let y = row * 24; y < row * 24 + 24; y++) {
      for (let x = col * 16; x < col * 16 + 16; x++) {
        const i = (y * swatch.width + x) * 4
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2]
        const key = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5)
        if (!colors.has(key)) colors.set(key, {
          css: `rgb(${r},${g},${b})`, light: .3 * r + .59 * g + .11 * b,
          chroma: Math.max(r, g, b) - Math.min(r, g, b), count: 0,
        })
        const spot = colors.get(key)
        spot.count += 1 + spot.chroma / 80
      }
    }
    const ranked = [...colors.values()].sort((a, b) => b.count - a.count)
    const base = ranked[0]
    const ink = base.light < 126 ? '#fff8e6' : '#101015'
    const accent = ranked.find(p => p.chroma > 62 && Math.abs(p.light - base.light) > 131)
    return { base: base.css, ink, accent: accent?.css || ink }
  }
}

function lettering(c, title, face, size, length, color) {
  c.fillStyle = color
  c.font = `bold ${size}px ${face}`
  const spaces = [...title.matchAll(/ /g)]
  if (!spaces.length || c.measureText(title).width <= length * 1.75) {
    c.fillText(title, 0, 0, length)
    return
  }
  // Balance the two lines at the word break nearest the middle.
  const distance = m => Math.abs(m.index - title.length / 2)
  const cut = spaces.sort((a, b) => distance(a) - distance(b))[0].index
  c.font = `bold 30px ${face}`
  c.fillText(title.slice(0, cut), 0, -15, length)
  c.fillText(title.slice(cut + 1), 0, 15, length)
}

// Small printer's marks independent of which symbol fonts are installed.
const marks = [
  'M0 -14 Q2 -2 11 0 Q2 2 0 14 Q-2 2 -11 0 Q-2 -2 0 -14Z',
  'M-11 -9 Q-6 -9 -1 -5 V12 Q-6 8 -11 8Z M11 -9 Q6 -9 1 -5 V12 Q6 8 11 8Z',
  'M-9 -10 H-5 V10 H-9Z M-3 -6 H1 V10 H-3Z M3 -10 L7 -11 L12 9 L8 10Z',
  'M0 -13 L10 0 L0 13 L-10 0Z M0 -7 L-4 0 L0 7 L4 0Z',
].map(path => new Path2D(path))

function binding(c, book, palette) {
  let seed = 0
  for (const ch of book.title) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0
  const { base, ink, accent } = palette
  const cloth = seed % 5 === 0
  const serif = cloth || seed % 2
  const band = !cloth && ((seed >> 9) & 3) === 0
  const byline = book.author && book.author.length < 23 && book.title.length < 32 && (seed & 32)
  const first = seed & 64
  const start = cloth ? 41 : 22
  const end = cloth ? 350 : 355 + ((seed >> 12) & 15)
  const space = byline ? 103 : 0
  c.fillStyle = base
  c.fillRect(0, 0, width, height)
  if (cloth) {
    c.fillStyle = '#120a0015'
    for (let i = 0; i < width; i += 3) c.fillRect(i, 0, 1, height)
    c.fillStyle = '#ffffee14'
    for (let i = 0; i < height; i += 3) c.fillRect(0, i, width, 1)
    c.fillStyle = accent
    for (const y of [21, 359]) {
      c.fillRect(0, y, width, 3)
      c.fillRect(0, y + 6, width, 1)
    }
  } else if (band) {
    c.fillStyle = accent
    c.fillRect(0, end + 8, width, height - end - 8)
  }
  c.save()
  c.translate(width / 2, 0)
  c.rotate(Math.PI / 2)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  if (byline) {
    c.fillStyle = accent
    c.font = serif ? 'italic bold 18px Georgia, serif' : 'bold 18px Arial, sans-serif'
    c.fillText(book.author, first ? start + 45 : end - 45, 0, 91)
  }
  c.translate((start + end + (first ? space : -space)) / 2, 0)
  const face = serif ? 'Georgia, serif' : seed & 8 ? '"Arial Narrow", Arial, sans-serif' : 'Arial, sans-serif'
  const title = seed & 128 ? book.title.toUpperCase() : book.title
  lettering(c, title.trim(), face, 42 + (seed % 14), end - start - space, ink)
  c.restore()
  c.fillStyle = band ? base : accent
  c.save()
  c.translate(40, (height + end) / 2)
  c.fill(marks[(seed >> 7) & 3])
  c.restore()
}

// Reuse a patch of paper grain to avoid reading back the full-size atlas.
function grain(c) {
  const patch = document.createElement('canvas')
  patch.width = width
  patch.height = height
  const ctx = patch.getContext('2d')
  const pixels = ctx.createImageData(width, height)
  let seed = 235
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = Math.imul(seed, 1664525) + 1013904223
    pixels.data.fill(seed >>> 24, i, i + 3)
    pixels.data[i + 3] = 14
  }
  ctx.putImageData(pixels, 0, 0)
  return c.createPattern(patch, 'repeat')
}

// Keep the jacket UVs. The left and right folds catch different amounts
// of light, with a narrow contact shadow where the book meets the shelf.
export function bindings(books, image) {
  const rows = Math.ceil(books.length / columns)
  const palette = palettes(image, rows)
  return painted(width * columns, height * rows, c => {
    const paper = grain(c)
    const fold = c.createLinearGradient(0, 0, width, 0)
    fold.addColorStop(0, '#140901b0')
    fold.addColorStop(.07, '#14090127')
    fold.addColorStop(.14, '#fff8e338')
    fold.addColorStop(.34, '#fff8e300')
    fold.addColorStop(.73, '#14090100')
    fold.addColorStop(.92, '#14090138')
    fold.addColorStop(1, '#140901be')
    const shade = c.createLinearGradient(0, 0, 0, height)
    shade.addColorStop(0, '#27180063')
    shade.addColorStop(.08, '#27180000')
    shade.addColorStop(.89, '#27180000')
    shade.addColorStop(1, '#14090180')
    books.forEach((book, i) => {
      const col = i % columns, row = Math.floor(i / columns)
      c.save()
      c.translate(col * width, row * height)
      binding(c, book, palette(col, row))
      for (const layer of [paper, fold, shade]) {
        c.fillStyle = layer
        c.fillRect(0, 0, width, height)
      }
      c.restore()
    })
  })
}
