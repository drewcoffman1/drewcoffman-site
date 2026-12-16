const { archive, prose, site } = require('./scripts/archive.cjs')
module.exports = function (config) {
  let library
  config.on('eleventy.before', () => {
    library = archive()
  })
  config.addGlobalData('library', () => library)
  config.addGlobalData('site', site)
  config.addFilter('prose', prose)
  config.addFilter('asset', (value) =>
    encodeURI('/' + value).replaceAll('#', '%23'),
  )
  config.addPassthroughCopy('src/images/book-covers')
  config.addPassthroughCopy('src/images/posters')
  config.addPassthroughCopy('src/images/favicon.ico')
  config.addPassthroughCopy('src/styles.css')
  config.addPassthroughCopy('src/shelf.js')
  config.addPassthroughCopy('src/cards.js')
  config.addPassthroughCopy('src/store')
  const three = 'node_modules/three/'
  for (const file of [
    'build/three.core.min.js',
    'build/three.module.min.js',
    'examples/jsm/utils/BufferGeometryUtils.js',
    'examples/jsm/geometries/RoundedBoxGeometry.js',
    'LICENSE',
  ])
    config.addPassthroughCopy({ [three + file]: 'store/vendor/' + file })
  config.addWatchTarget('src/data/')
  config.on('eleventy.after', async ({ dir, results }) => {
    const home = results.find((page) => page.url === '/')
    const out = home
      ? require('node:path').dirname(home.outputPath)
      : dir.output
    await require('./scripts/cards.cjs')(library, out)
    require('./scripts/check.cjs')(out)
  })
  return {
    dir: { input: 'src', output: '_site', includes: '_includes', data: 'data' },
  }
}
