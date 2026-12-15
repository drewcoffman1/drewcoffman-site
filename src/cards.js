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
  const width = photo ? 900 : 1080
  if (photo) ctx.drawImage(photo, 1012, 40, 128, 192)
  ctx.font = '700 30px ' + mono
  ctx.fillText(
    '// ' +
      { books: 'BOOKSHELF', movies: 'MOVIE SHELF', essays: 'ESSAYS' }[
        panel.dataset.kind
      ] +
      ' //',
    60,
    69,
  )
  let titleSize = 76
  let title
  do {
    ctx.font = '700 ' + titleSize + 'px ' + mono
    title = lines(heading, width)
    if (title.length * titleSize <= 108) break
    titleSize -= 2
  } while (titleSize > 16)
  title.forEach((row, i) =>
    ctx.fillText(
      row,
      58,
      148 + (i - (title.length - 1) / 2) * titleSize,
      width,
    ),
  )
  ctx.font = '38px ' + mono
  ctx.fillText(panel.dataset.credit, 60, 226, width)
  ctx.fillRect(60, 266, 1080, 3)
  ctx.fillRect(60, 1395, 1080, 3)
  ctx.font = '700 32px ' + mono
  ctx.fillText('drewcoffman.com', 60, 1460)
  const badge = document.querySelector('.cover span')?.textContent
  ctx.textAlign = 'right'
  ctx.fillText('DREW COFFMAN', 1140, 1460)
  if (badge) ctx.fillText(badge, 610, 1460)
  ctx.textAlign = 'left'
  ctx.fillStyle = '#203423'
  // Fit the whole review, allowing a half-line between paragraphs.
  for (let size = 60; size >= 1; size -= 0.5) {
    ctx.font = size + 'px ' + serif
    const rows = lines(text, 1080)
    const height = rows.reduce((n, row) => n + (row ? 1 : 0.55), 0)
    const step = Math.min(size * 1.39, 1070 / height)
    if (step < size * 1.23) continue
    let y = 308 + size * 0.76
    for (const row of rows) {
      if (row) ctx.fillText(row, 60, y, 1080)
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
