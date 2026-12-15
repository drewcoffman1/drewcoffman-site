const panel = document.querySelector('.exports')
const field = panel.querySelector('textarea')
const amount = panel.querySelector('select')
const output = panel.querySelector('output')
const previews = panel.querySelector('.previews')
const photo = document.querySelector('.detail .cover img')
const heading = document.querySelector('h1').textContent
const canvas = document.createElement('canvas')
canvas.width = 1200
canvas.height = 1500
const ctx = canvas.getContext('2d')
const green = '#246d24'
const mono = '"IBM Plex Mono",monospace'
const serif = 'Georgia,serif'
const links = []

function lines(text, width) {
  const rows = []
  for (const paragraph of text.split(/\n+/)) {
    if (rows.length) rows.push('')
    let line = ''
    for (const word of paragraph.trim().split(/\s+/)) {
      const next = line ? line + ' ' + word : word
      if (line && ctx.measureText(next).width > width) {
        rows.push(line)
        line = word
      } else line = next
    }
    rows.push(line)
  }
  return rows
}

function layout(text) {
  if (text.length > 3200) return
  const paragraphs = text.split(/\n+/)
  const parts = paragraphs.flatMap((p, i) =>
    Array.from(
      new Intl.Segmenter('en', { granularity: 'sentence' }).segment(p),
      ({ segment }, j) => (i && !j ? '\n\n' : ' ') + segment.trim(),
    ),
  )
  // Prefer full sentences, then paragraph boundaries, balancing the page lengths.
  function split(units, count, start = 0, cache = new Map()) {
    if (count === 1) return [units.join('').trim()]
    const key = [start, count].join()
    if (cache.has(key)) return cache.get(key)
    const target = units.join('').length / count
    const options = []
    let prefix = ''
    for (let i = 0; i < units.length - count + 1; i++) {
      prefix += units[i]
      options.push({
        i: i + 1,
        d:
          Math.abs(prefix.length - target) +
          (units[i + 1].startsWith('\n') ? 0 : 60),
      })
    }
    options.sort((a, b) => a.d - b.d)
    for (const { i } of options) {
      const first = units.slice(0, i).join('').trim()
      if (lines(first, 1040).length > capacity) continue
      const rest = split(units.slice(i), count - 1, start + i, cache)
      if (rest && rest.every((p) => lines(p, 1040).length <= capacity))
        return [first, ...rest]
    }
    cache.set(key, null)
    return null
  }
  let capacity
  for (const units of [parts, text.match(/\s*\S+/g)]) {
    for (let count = 1; count <= 3; count++) {
      if (amount.value && Number(amount.value) !== count) continue
      for (let size = 64; size >= 46; size -= 2) {
        ctx.font = size + 'px ' + serif
        capacity = Math.floor(945 / (size * 1.28))
        if (lines(text, 1040).length > capacity * count + count - 1) continue
        const pages = split(units, count)
        if (pages && pages.every((p) => lines(p, 1040).length <= capacity))
          return { size, pages }
      }
    }
  }
}

function draw(text, size, index, total) {
  ctx.fillStyle = '#f5f5f0'
  ctx.fillRect(0, 0, 1200, 1500)
  ctx.fillStyle = green
  const width = photo ? 846 : 1040
  if (photo) ctx.drawImage(photo, 958, 64, 162, 243)
  ctx.font = '700 30px ' + mono
  ctx.fillText(
    '// ' +
      { books: 'BOOKSHELF', movies: 'MOVIE SHELF', essays: 'ESSAYS' }[
        panel.dataset.kind
      ] +
      ' //',
    80,
    103,
  )
  let titleSize = 76
  let title
  do {
    ctx.font = '700 ' + titleSize + 'px ' + mono
    title = lines(heading, width)
    if (title.length * titleSize <= 132) break
    titleSize -= 2
  } while (titleSize > 16)
  title.forEach((row, i) =>
    ctx.fillText(
      row,
      78,
      201 + (i - (title.length - 1) / 2) * titleSize,
      width,
    ),
  )
  ctx.font = '38px ' + mono
  ctx.fillText(panel.dataset.credit, 80, 296, width)
  ctx.fillRect(80, 351, 1040, 3)
  ctx.fillRect(80, 1360, 1040, 3)
  ctx.font = '700 32px ' + mono
  ctx.fillText('drewcoffman.com', 80, 1435)
  const badge = document.querySelector('.cover span')?.textContent
  ctx.textAlign = 'right'
  ctx.fillText(
    total > 1 ? '0' + index + ' / 0' + total : 'DREW COFFMAN',
    1120,
    1435,
  )
  if (badge) ctx.fillText(badge, 590, 1435)
  ctx.textAlign = 'left'
  ctx.fillStyle = '#203423'
  ctx.font = size + 'px ' + serif
  const rows = lines(text, 1040)
  const step = Math.min(size * 1.39, 903 / rows.length)
  let y = 403 + size * 0.76
  for (const row of rows) {
    if (row) ctx.fillText(row, 80, y, 1040)
    y += row ? step : step * 0.57
  }
}

let generation = 0
async function render() {
  const current = ++generation
  previews.replaceChildren()
  links.splice(0).forEach((url) => URL.revokeObjectURL(url))
  const value = field.value.trim().replace(/\*([^*]+)\*/g, '$1')
  const result = value && layout(value)
  if (!result) {
    output.value = value ? 'Adjust the text or card count.' : 'Enter text.'
    return
  }
  const { size, pages } = result
  output.value = pages.length === 1 ? '1 card' : pages.length + ' cards'
  for (const [i, text] of pages.entries()) {
    draw(text, size, i + 1, pages.length)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve))
    if (current !== generation) return
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    links.push(link.href)
    link.download = panel.dataset.slug + '-' + (i + 1) + '.png'
    const img = new Image()
    img.src = link.href
    img.alt = text
    link.append(img, 'Download ' + (i + 1) + ' ↓')
    previews.append(link)
  }
}

panel.hidden = false
panel.ontoggle = async () => {
  if (!panel.open) return
  await Promise.all([
    document.fonts.load('700 32px ' + mono),
    document.fonts.load('38px ' + mono),
    photo?.decode(),
  ])
  render()
}
let timer
amount.onchange = render
field.oninput = () => {
  clearTimeout(timer)
  timer = setTimeout(render, 180)
}
panel.querySelector('button').onclick = () => {
  amount.value = ''
  field.value = field.defaultValue
  render()
}
