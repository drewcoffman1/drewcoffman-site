// The store stays local until a visitor switches on the television.
let api
function loadAPI() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (!api) {
    api = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      window.onYouTubeIframeAPIReady = () => resolve(window.YT)
      script.src = 'https://www.youtube.com/iframe_api'
      script.onerror = () => {
        api = null
        reject(new Error('Player unavailable'))
      }
      document.head.append(script)
    })
  }
  return api
}

export function trailerPlayer(advance) {
  const tube = document.getElementById('tube')
  const signal = document.getElementById('signal')
  const tuning = document.getElementById('tuning')
  const fallback = document.getElementById('no-signal')
  const link = document.getElementById('youtube')
  const retry = document.getElementById('retry')
  let player,
    current,
    timeout,
    started = false,
    ready = false

  function disconnect() {
    clearTimeout(timeout)
    current = null
    ready = false
    player?.destroy()
    player = null
    signal.replaceChildren()
  }

  function unavailable(code) {
    const movie = current
    const seconds = started ? Math.floor(player?.getCurrentTime?.() || 0) : 0
    disconnect()
    document.getElementById('signal-status').textContent = seconds
      ? 'Playback interrupted'
      : 'Trailer unavailable here'
    retry.hidden = code != null && code !== 5
    retry.onclick = () => play(movie, seconds)
    if (seconds) link.href += '&t=' + seconds + 's'
    link.textContent = seconds ? 'Continue on YouTube ↗' : 'Watch on YouTube ↗'
    tuning.hidden = true
    fallback.hidden = false
  }

  async function play(movie, start = 0) {
    if (movie === current) return
    current = movie
    started = false
    tube.hidden = false
    fallback.hidden = true
    tuning.hidden = false
    link.href = 'https://www.youtube.com/watch?v=' + movie.trailer
    const title = movie.title + ' trailer'
    if (ready) {
      player.getIframe().title = title
      player.loadVideoById(movie.trailer)
      tuning.hidden = true
      return
    }
    // A channel change while the iframe is connecting is applied in onReady.
    if (player) return
    clearTimeout(timeout)
    timeout = setTimeout(unavailable, 15000)
    try {
      const YT = await loadAPI()
      if (current !== movie || player) return
      const mount = document.createElement('div')
      signal.replaceChildren(mount)
      player = new YT.Player(mount, {
        host: 'https://www.youtube-nocookie.com',
        width: '100%',
        height: '100%',
        videoId: movie.trailer,
        playerVars: { origin: location.origin, autoplay: 1, playsinline: 1, rel: 0, start },
        events: {
          onReady({ target }) {
            if (target !== player) return
            ready = true
            clearTimeout(timeout)
            tuning.hidden = true
            target.getIframe().title = current.title + ' trailer'
            if (current !== movie) target.loadVideoById(current.trailer)
          },
          onStateChange({ target, data }) {
            if (target !== player) return
            // A single clip can report ENDED more than once while the next loads.
            if (data === YT.PlayerState.PLAYING) started = true
            if (started && data === YT.PlayerState.ENDED) advance()
          },
          onError({ target, data }) {
            if (target === player) unavailable(data)
          },
        },
      })
      player.getIframe().title = title
    } catch {
      if (current === movie) unavailable()
    }
  }

  function stop() {
    tube.hidden = true
    disconnect()
  }

  return { play, stop }
}
