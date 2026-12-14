const fs = require('node:fs')
const path = require('node:path')
module.exports = (out) => {
  const pages = new Map()
  for (const file of fs.readdirSync(out, { recursive: true })) {
    if (!file.endsWith('.html')) continue
    const html = fs.readFileSync(path.join(out, file), 'utf8')
    pages.set('/' + file.slice(0, -10), html)
  }
  for (const [page, html] of pages) {
    for (const [, raw] of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
      const url = new URL(raw, 'https://drewcoffman.com' + page)
      if (url.origin !== 'https://drewcoffman.com') continue
      const target = decodeURIComponent(url.pathname)
      if (!pages.has(target) && !fs.existsSync(path.join(out, target)))
        throw Error(page + ' → ' + target)
      if (
        url.hash &&
        !pages.get(target)?.includes('id="' + url.hash.slice(1) + '"')
      )
        throw Error(page + ' → ' + raw)
    }
  }
  console.log('Checked local links on ' + pages.size + ' pages')
}
