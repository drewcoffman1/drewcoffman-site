const links = require('./archive.cjs').archive().external
async function check() {
  while (links.length) {
    const url = links.shift()
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(12000) })
      await response.body?.cancel()
      if (!response.ok) {
        console.warn(response.status, url)
        if ([404, 410].includes(response.status)) process.exitCode = 1
      }
    } catch (error) {
      console.warn('Could not verify', url, error.message)
    }
  }
}
console.log('Checking ' + links.length + ' external links')
Promise.all(Array.from({ length: 4 }, check))
