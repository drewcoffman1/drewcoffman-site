const { createHash } = require('node:crypto')
const { mkdir } = require('node:fs/promises')
const sharp = require('sharp')

// Tile i is library.backlist[i], left to right from the top, with no gutters.
const columns = 16
const width = 176
const height = 264

async function prepareBacklist(years) {
  const books = years
    .filter((g) => g.kind === 'books' && ['2023', '2024', '2025'].includes(g.year))
    .flatMap((g) => g.items)
    .map((book) => ({ book, key: createHash('sha256').update(book.id).digest() }))
    .sort((a, b) => a.key.compare(b.key))
  return Promise.all(
    books.map(async ({ book }) => {
      const { width, height } = await sharp('src/' + book.image).metadata()
      if (!width || !height) throw Error('Invalid cover dimensions for ' + book.title)
      return { ...book, coverAspect: width / height }
    }),
  )
}

async function writeBacklist(books, out) {
  const raw = {
    width: columns * width,
    height: Math.ceil(books.length / columns) * height,
    channels: 3,
  }
  // Copy one cover at a time to bound memory during repeated preview builds.
  const pixels = Buffer.alloc(raw.width * raw.height * raw.channels)
  const stride = width * raw.channels
  for (const [i, book] of books.entries()) {
    const tile = await sharp('src/' + book.image)
      .resize(width, height, { fit: 'fill' })
      .removeAlpha()
      .raw()
      .toBuffer()
    if (tile.length !== stride * height) throw Error('Invalid cover for ' + book.title)
    const left = (i % columns) * width
    const top = Math.floor(i / columns) * height
    for (let y = 0; y < height; y++) {
      const offset = ((top + y) * raw.width + left) * raw.channels
      tile.copy(pixels, offset, y * stride, (y + 1) * stride)
    }
  }
  await mkdir(out + '/store', { recursive: true })
  await sharp(pixels, { raw })
    .webp({ quality: 75, effort: 5, smartSubsample: true })
    .toFile(out + '/store/backlist.webp')
}

module.exports = { prepareBacklist, writeBacklist }
