const fs = require('node:fs')
const crypto = require('node:crypto')
const sharp = require('sharp')
const movies = Object.values(require('../src/data/movies.json')).flat()
const posterPath = (url) =>
  'images/posters/' +
  crypto.createHash('sha256').update(url).digest('hex').slice(0, 16) +
  '.webp'
module.exports = posterPath

async function download() {
  while (movies.length) {
    const movie = movies.shift()
    const path = 'src/' + posterPath(movie.poster)
    if (fs.existsSync(path)) continue
    const response = await fetch(movie.poster, {
      signal: AbortSignal.timeout(20000),
    })
    if (!response.ok) throw Error(movie.title)
    await sharp(Buffer.from(await response.arrayBuffer()))
      .resize({ width: 320, withoutEnlargement: true })
      .webp({ quality: 84 })
      .toFile(path)
  }
}
if (require.main === module) {
  fs.mkdirSync('src/images/posters', { recursive: true })
  Promise.all(Array.from({ length: 6 }, download)).catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
}
