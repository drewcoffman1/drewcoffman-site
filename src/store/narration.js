// One active recording across the shelf, the split-screen reader and the shop.
let current
const clock = seconds =>
  Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')

const template = document.createElement('template')
template.innerHTML = `
  <style>
    :host {
      display: block;
      clear: both;
      padding: 14px 0 4px;
      color: var(--ink, #183e2e);
      font: 16px Georgia, serif;
    }
    .player { display: flex; gap: 10px; align-items: center; }
    button {
      display: flex; align-items: center; gap: 8px; justify-content: center;
      font: inherit; color: inherit; border: 1px solid; border-radius: 3px;
      background: transparent; height: 44px; min-width: 94px; cursor: pointer;
    }
    button:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
    button::before {
      content: ''; border: 6px solid transparent; border-left: 10px solid;
      border-right: 0;
    }
    button.playing::before {
      border: solid; border-width: 0 3px; width: 4px; height: 12px;
    }
    input { flex: 1; width: 0; min-width: 32px; height: 40px; margin: 0; accent-color: currentColor; cursor: pointer; }
    time { font: 12px ui-monospace, monospace; }
    small { display: block; margin-top: 5px; font: italic 14px Georgia, serif; }
    a { color: inherit; }
    [hidden] { display: none; }

    /* The bookstore player shares the ink and brass of the printed spread. */
    :host(.bookstore) {
      padding: 10px 0 0;
    }
    :host(.bookstore) button {
      position: relative;
      justify-content: start;
      padding: 0;
      border: none;
      min-width: 0;
      gap: 9px;
      font: italic 17px var(--display);
    }
    :host(.bookstore) button::before {
      border: none;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: currentColor;
      box-shadow: inset 0 0 0 1px currentColor, inset 0 0 0 2px #f5ead651;
    }
    :host(.bookstore) button::after {
      content: '';
      position: absolute;
      left: 13px;
      color: var(--paper);
      border: 5px solid transparent;
      border-left: 8px solid;
      border-right: none;
    }
    :host(.bookstore) button.playing::after {
      left: 11px;
      border-width: 0 3px;
      border-style: solid;
      border-color: currentColor;
      width: 4px;
      height: 11px;
    }
    :host(.bookstore) button:hover { background: none; color: var(--wine); }
    :host(.bookstore) time { font: 11px Plex, monospace; font-variant-numeric: tabular-nums; white-space: nowrap; }
    :host(.bookstore) time:empty { display: none; }
    :host(.bookstore) input {
      appearance: none;
      color: inherit;
      background: linear-gradient(90deg, currentColor var(--played, 0%), var(--rule) 0) center / 100% 2px no-repeat;
    }
    :host(.bookstore) input:disabled {
      background-size: 100% 1px;
      cursor: default;
      opacity: 1;
    }
    :host(.bookstore) input::-webkit-slider-thumb {
      appearance: none;
      background: currentColor;
      width: 12px;
      height: 12px;
      border-radius: 50%;
    }
    :host(.bookstore) input::-moz-range-thumb { background: currentColor; border: none; }
    :host(.bookstore) input:disabled::-webkit-slider-thumb { visibility: hidden; }
    :host(.bookstore) input:disabled::-moz-range-thumb { visibility: hidden; }
  </style>
  <div class="player">
    <button type="button">Listen</button>
    <input type="range" min="0" max="1" step="0.1" value="0" disabled aria-label="Recording position">
    <time></time>
  </div>
  <small role="status" hidden>Playback failed. <a>Open the MP3</a></small>
`

class ReviewAudio extends HTMLElement {
  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open' })
    root.append(template.content.cloneNode(true))
    const button = root.querySelector('button')
    const position = root.querySelector('input')
    const time = root.querySelector('time')
    const error = root.querySelector('[role=status]')
    const audio = this.audio = new Audio()
    audio.preload = 'none'
    const update = () => {
      const playing = !audio.paused && !audio.ended
      const label = playing ? 'Pause' : audio.ended ? 'Replay' : audio.currentTime ? 'Resume' : 'Listen'
      button.textContent = label
      button.classList.toggle('playing', playing)
      button.setAttribute('aria-label', label + ' · ' + this.title)
      if (!Number.isFinite(audio.duration)) return
      position.disabled = false
      position.max = audio.duration
      position.value = audio.currentTime
      position.style.setProperty('--played', (position.value / position.max) * 100 + '%')
      const elapsed = clock(audio.currentTime)
      const duration = clock(audio.duration)
      position.setAttribute('aria-valuetext', elapsed + ' of ' + duration)
      time.textContent = elapsed + ' / ' + duration
    }
    const failed = () => {
      error.hidden = false
      update()
    }
    position.oninput = () => { audio.currentTime = Number(position.value) }
    button.onclick = async () => {
      if (!audio.paused) return audio.pause()
      current?.pause()
      current = audio
      error.hidden = true
      if (!audio.src || audio.error) audio.src = this.getAttribute('src')
      try {
        await audio.play()
      } catch (e) {
        if (e.name !== 'AbortError') failed()
      }
    }
    audio.onplay = audio.onpause = audio.onended = audio.ontimeupdate = audio.ondurationchange = update
    audio.onerror = failed
    this.update = update
    this.visibility = new ResizeObserver(() => {
      if (!this.getClientRects().length) audio.pause()
    })
  }
  connectedCallback() {
    this.shadowRoot.querySelector('a').href = this.getAttribute('src')
    this.update()
    this.visibility.observe(this)
  }
  disconnectedCallback() {
    this.visibility.disconnect()
    this.audio.pause()
    if (current === this.audio) current = null
  }
}
customElements.define('review-audio', ReviewAudio)
