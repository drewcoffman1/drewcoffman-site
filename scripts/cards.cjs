const sharp = require('sharp')
const fs = require('node:fs')
const { escape } = require('./archive.cjs')
const paper = '#f5f5f0',
  ink = '#246d24'
const canvas = (width, height) =>
  sharp({ create: { width, height, channels: 3, background: paper } })
const text = (x, y, size, value, weight = 400) =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" fill="' +
  ink +
  '" font-family="monospace" font-weight="' +
  weight +
  '" font-size="' +
  size +
  '">' +
  escape(value) +
  '</text>'
const overlay = (width, height, body) => ({
  input: Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      width +
      '" height="' +
      height +
      '">' +
      body +
      '</svg>',
  ),
  left: 0,
  top: 0,
})
const thumb = (item, w, h) =>
  sharp('src/' + item.image)
    .resize(w, h)
    .toBuffer()
async function card(item, out) {
  const layers = []
  const x = item.image ? 432 : 70
  if (item.image)
    layers.push({ input: await thumb(item, 330, 495), left: 58, top: 65 })
  let body = text(x, 94, 23, 'DREW COFFMAN   /   ' + item.kind.toUpperCase())
  let y = 190
  for (const [copy, size, max, weight] of [
    [item.title, 43, 3, 700],
    [item.credit, 26, 1, 400],
    [item.excerpt, 26, 5, 400],
  ]) {
    if (!copy) continue
    let line = '',
      lines = []
    for (const word of String(copy).split(/\s+/)) {
      if ((line + ' ' + word).length * size * 0.63 > 1140 - x && line) {
        lines.push(line)
        line = ''
      }
      line = (line + ' ' + word).trim()
    }
    lines.push(line)
    const count = Math.min(max, Math.floor((596 - y) / (size * 1.35)) + 1)
    for (const [index, value] of lines.slice(0, count).entries()) {
      body += text(
        x,
        y,
        size,
        index === count - 1 && lines.length > count ? value + '…' : value,
        weight,
      )
      y += size * 1.35
    }
    y += 28
  }
  layers.push(overlay(1200, 630, body))
  await canvas(1200, 630)
    .composite(layers)
    .jpeg({ quality: 88 })
    .toFile(out + item.path + 'share.jpg')
}
async function collage(group, out, share) {
  const n = group.items.length
  const cols = Math.ceil(Math.sqrt(n * (share ? 4 : 1.15)))
  const rows = Math.ceil(n / cols)
  const width = share ? 1200 : 2000
  const step = share
    ? Math.min(Math.floor(1100 / cols), Math.floor(460 / rows / 1.5))
    : Math.floor(1840 / cols)
  const height = share ? 630 : Math.ceil(260 + rows * step * 1.5)
  const layers = [
    overlay(
      width,
      height,
      text(
        share ? 52 : 80,
        share ? 83 : 134,
        share ? 48 : 80,
        group.year + ' in ' + group.kind,
        700,
      ) +
        text(
          share ? 790 : 1380,
          share ? 80 : 130,
          share ? 25 : 38,
          'drewcoffman.com',
        ),
    ),
  ]
  const w = step - Math.ceil(step * 0.06)
  for (const [index, item] of group.items.entries()) {
    layers.push({
      input: await thumb(item, w, Math.round(w * 1.5)),
      left: Math.round((width - cols * step) / 2 + (index % cols) * step),
      top: Math.round(
        (share ? 128 : 196) + Math.floor(index / cols) * step * 1.5,
      ),
    })
  }
  await canvas(width, height)
    .composite(layers)
    .jpeg({ quality: 91 })
    .toFile(out + group.path + (share ? 'share' : 'collage') + '.jpg')
}
module.exports = async (library, out) => {
  const font = 'node_modules/@fontsource/ibm-plex-mono/'
  for (const [name, weight] of [
    ['regular', 400],
    ['bold', 700],
  ])
    fs.copyFileSync(
      font + 'files/ibm-plex-mono-latin-' + weight + '-normal.woff2',
      out + '/' + name + '.woff2',
    )
  fs.copyFileSync(font + 'LICENSE', out + '/font-license.txt')
  const photo = sharp('src/images/header.jpeg').rotate()
  for (const w of [480, 900, 1800])
    await photo
      .clone()
      .resize(w)
      .webp({ quality: 82 })
      .toFile(out + '/desk-' + w + '.webp')
  await photo
    .resize(1200, 630)
    .jpeg()
    .toFile(out + '/share.jpg')
  const queue = [...library.reviews]
  async function worker() {
    while (queue.length) await card(queue.shift(), out)
  }
  await Promise.all(Array.from({ length: 4 }, worker))
  for (const group of library.years) {
    await collage(group, out, false)
    await collage(group, out, true)
  }
}
