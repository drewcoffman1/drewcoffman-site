const panel = document.querySelector('.exports')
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

function draw(text) {
  ctx.fillStyle = '#f5f5f0'
  ctx.fillRect(0, 0, 1200, 1500)
  ctx.fillStyle = green
  const left = photo ? 254 : 70
  const width = 1130 - left
  if (photo) {
    ctx.save()
    ctx.shadowColor = 'rgba(30,42,25,0.24)'
    ctx.shadowBlur = 14
    ctx.shadowOffsetY = 6
    ctx.drawImage(photo, 70, 56, 146, 219)
    ctx.restore()
  }

  const label = { books: 'BOOKSHELF', movies: 'MOVIE SHELF', essays: 'ESSAYS' }[
    panel.dataset.kind
  ]
  const badge = document.querySelector('.cover span')?.textContent
  ctx.font = '700 27px ' + mono
  ctx.letterSpacing = '2px'
  ctx.fillText('// ' + label + ' //', left, 88)
  if (badge) {
    ctx.textAlign = 'right'
    ctx.font = '38px ' + serif
    ctx.fillText(badge, 1130, 91)
    ctx.textAlign = 'left'
  }

  ctx.letterSpacing = '-2px'
  for (let size = 88; size >= 10; size -= 2) {
    ctx.font = 'bold ' + size + 'px ' + serif
    const title = lines(heading, width)
    if (title.length * size > 122) continue
    title.forEach((row, i) =>
      ctx.fillText(
        row,
        left - 3,
        164 + size * 0.28 + (i - (title.length - 1) / 2) * size,
        width,
      ),
    )
    break
  }
  ctx.letterSpacing = '0px'
  ctx.font = '36px ' + mono
  ctx.fillText(panel.dataset.credit, left, 265, width)
  ctx.fillRect(70, 315, 1060, 2)
  ctx.fillStyle = '#203423'
  // Fit the whole review, allowing a half-line between paragraphs.
  for (let size = 60; size >= 1; size -= 0.5) {
    ctx.font = size + 'px ' + serif
    const rows = lines(text, 1060)
    const height = rows.reduce((n, row) => n + (row ? 1 : 0.55), 0)
    const step = Math.min(size * 1.39, 1094 / height)
    if (step < size * 1.23) continue
    let y = 356 + size * 0.76
    for (const row of rows) {
      if (row) ctx.fillText(row, 70, y, 1060)
      y += row ? step : step * 0.55
    }
    return
  }
}

panel.hidden = false
panel.ontoggle = async () => {
  if (!panel.open || previews.children.length) return
  await Promise.all([
    document.fonts.load('700 32px ' + mono),
    document.fonts.load('38px ' + mono),
    photo?.decode(),
  ])
  const text = Array.from(
    document.querySelectorAll('.detail .copy p'),
    (p) => p.textContent,
  ).join('\n\n')
  draw(text)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve))
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = panel.dataset.slug + '.png'
  const img = new Image()
  img.src = link.href
  img.alt = heading + ' review card'
  link.append(img, 'Download PNG ↓')
  previews.replaceChildren(link)
}
