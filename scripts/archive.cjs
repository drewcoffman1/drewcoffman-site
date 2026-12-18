const fs = require('node:fs')
const posterPath = require('./posters.cjs')
const read = (name) =>
  JSON.parse(fs.readFileSync('src/data/' + name + '.json', 'utf8'))
const slug = (title) =>
  title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const site = 'https://drewcoffman.com'
const escape = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const prose = (text) =>
  escape(text)
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .split(/\n\n/)
    .map((p) => '<p>' + p + '</p>')
    .join('')
const url = (value) => {
  if (!['https:', 'http:'].includes(new URL(value).protocol)) throw Error(value)
  return value
}
function archive() {
  const paths = new Set()
  const reviews = [],
    years = [],
    shelves = []
  const intros = read('introductions')
  for (const [kind, label, top] of [
    ['books', 'Bookshelf', 'Life-Changing'],
    ['movies', 'Movie Shelf', 'All-Timers'],
    ['essays', 'Essays', 'Core Texts'],
  ]) {
    const data = read(kind)
    const groups = []
    const shelf = { kind, label, top, groups, count: 0 }
    shelves.push(shelf)
    const byYear = kind === 'essays' ? { all: data } : data
    for (const year of Object.keys(byYear).sort().reverse()) {
      if (year !== 'all' && !/^\d{4}$/.test(year)) throw Error(year)
      const items = byYear[year].map((entry) => {
        const { title, badge, review, completed } = entry
        if (
          !title?.trim() ||
          !review?.trim() ||
          ![null, undefined, '', '★', '❤'].includes(badge) ||
          (kind !== 'movies' && !entry.author?.trim())
        )
          throw Error('Invalid review ' + title)
        if (
          completed &&
          (!/^\d{4}-\d{2}-\d{2}$/.test(completed) ||
            !completed.startsWith(year + '-') ||
            new Date(completed).toISOString().slice(0, 10) !== completed)
        )
          throw Error('Invalid completion date ' + title)
        const id = entry.slug || slug(title)
        const path = '/' + kind + '/' + id + '/'
        if (!/^[a-z0-9-]+$/.test(id) || paths.has(path) || /^\d{4}$/.test(id))
          throw Error('Duplicate or reserved URL ' + path)
        paths.add(path)
        const image =
          kind === 'movies' ? posterPath(url(entry.poster)) : entry.cover
        if (
          kind !== 'essays' &&
          (!image?.startsWith('images/') || !fs.statSync('src/' + image).size)
        )
          throw Error('Missing image ' + title)
        if (kind === 'essays') url(entry.url)
        const item = {
          ...entry,
          id,
          kind,
          path,
          image,
          season: year,
          narration: kind === 'books' && year === '2026' &&
            fs.existsSync('src/store/audio/' + id + '.mp3')
            ? '/store/audio/' + id + '.mp3'
            : null,
          credit: entry.author || entry.year || '',
          distinction: badge === '★' ? top : badge ? 'Liked' : '',
          excerpt:
            review
              .replace(/\*/g, '')
              .slice(0, 155)
              .replace(/\s+\S*$/, '') + '…',
        }
        reviews.push(item)
        return item
      })
      if (!items.length) continue
      const group = {
        kind,
        year,
        items,
        top,
        label,
        path: '/' + kind + '/' + year + '/',
        intro: intros[kind]?.[year],
        stars: items.filter((i) => i.badge === '★'),
        hearts: items.filter((i) => i.badge === '❤'),
      }
      groups.push(group)
      shelf.count += items.length
      if (year !== 'all') years.push(group)
    }
  }
  const external = new Set([
    ...read('writing').map((i) => i.url),
    ...read('essays').map((i) => i.url),
  ])
  for (const i of Object.values(read('about')).flat()) {
    for (const link of [i.link, i.link2]) if (link) external.add(link)
    for (const m of (i.html || '').matchAll(/href="([^"]+)"/g))
      external.add(m[1])
  }
  for (const shelf of shelves) {
    const entries = shelf.groups.flatMap((g) => g.items)
    entries.forEach((item, index) => {
      item.previous = entries[index - 1]?.path
      item.next = entries[index + 1]?.path
    })
  }
  const spreads = [...new Set(years.map((g) => g.year))]
    .sort()
    .reverse()
    .map((year) => ({
      year,
      groups: years.filter((g) => g.year === year),
    }))
  return {
    reviews,
    years,
    spreads,
    shelves,
    external: [...external].map(url),
    site,
  }
}
module.exports = { archive, escape, prose, site }
