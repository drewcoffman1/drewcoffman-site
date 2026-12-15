const theme = document.querySelector('.theme-toggle')
function updateTheme() {
  const dark = document.documentElement.classList.contains('dark-mode')
  theme.textContent = dark ? '☽' : '☀'
  theme.setAttribute('aria-pressed', dark)
}
theme.hidden = false
theme.onclick = () => {
  document.documentElement.classList.toggle('dark-mode')
  updateTheme()
  try {
    localStorage.setItem(
      'theme',
      document.documentElement.classList.contains('dark-mode')
        ? 'dark'
        : 'light',
    )
  } catch {}
}
updateTheme()

document.querySelectorAll('.share').forEach((link) => {
  if (!navigator.clipboard) return
  link.textContent = 'Copy link'
  link.onclick = async (event) => {
    event.preventDefault()
    try {
      await navigator.clipboard.writeText(link.href)
      link.textContent = 'Copied!'
      setTimeout(() => (link.textContent = 'Copy link'), 1800)
    } catch {
      location.href = link.href
    }
  }
})

const shelves = [...document.querySelectorAll('.collection')]
function switchShelf() {
  const active = shelves.find((s) => '#' + s.id === location.hash) || shelves[0]
  shelves.forEach((s) => {
    s.hidden = active !== s
    document
      .querySelector('.tabs a[href="#' + s.id + '"]')
      .setAttribute('aria-current', String(active === s))
  })
  if (active && location.hash === '#' + active.id)
    document.querySelector('#shelf').scrollIntoView()
}
switchShelf()
window.addEventListener('hashchange', switchShelf)

for (const shelf of shelves) {
  const search = shelf.querySelector('input')
  const year = shelf.querySelector('select')
  const view = shelf.querySelector('[data-view]')
  const filters = shelf.querySelectorAll('[data-filter]')
  const empty = shelf.querySelector('.empty')
  const entries = [...shelf.querySelectorAll('.entry')].map((el) => ({
    el,
    text: el.querySelector('.copy').textContent.toLowerCase(),
    year: el.closest('[data-year]').dataset.year,
  }))
  let badge = ''
  const reader = shelf.querySelector('.reader')
  const wide = matchMedia(
    '(min-width: 820px) and (max-width: 1100px) and (orientation: landscape), (horizontal-viewport-segments: 2)',
  )
  let selected
  function preview(entry) {
    if (!reader) return
    reader.hidden = !entry || !wide.matches || shelf.classList.contains('list')
    selected?.querySelector('.cover').removeAttribute('aria-current')
    selected = entry
    if (reader.hidden) return
    entry.querySelector('.cover').setAttribute('aria-current', 'true')
    const copy = entry.querySelector('.copy').cloneNode(true)
    copy.querySelector('.share').textContent = 'Open full review →'
    reader.replaceChildren(copy)
    reader.scrollTop = 0
  }
  if (reader) {
    const syncReader = () => {
      if (
        reader.hidden ===
        (wide.matches && !!selected && !shelf.classList.contains('list'))
      )
        preview(selected)
    }
    window.addEventListener('resize', syncReader)
    wide.addEventListener('change', syncReader)
    shelf.addEventListener('click', (event) => {
      const link = event.target.closest('.gallery .cover')
      if (
        !link ||
        reader.hidden ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      )
        return
      event.preventDefault()
      preview(link.closest('.entry'))
      rememberPosition()
      if (reader.getBoundingClientRect().top > innerHeight / 3)
        reader.scrollIntoView({ block: 'start' })
    })
  }
  function apply() {
    const query = search.value.trim().toLowerCase()
    let count = 0
    for (const item of entries) {
      const mark = item.el.dataset.badge
      item.el.hidden =
        (year?.value && item.year !== year.value) ||
        (badge === '★' && mark !== badge) ||
        (badge === '❤' && !mark) ||
        !item.text.includes(query)
      if (!item.el.hidden) count++
    }
    for (const group of shelf.querySelectorAll('[data-year]'))
      group.hidden = !group.querySelector('.entry:not([hidden])')
    for (const button of filters)
      button.setAttribute('aria-pressed', button.dataset.filter === badge)
    shelf.querySelector('output').textContent =
      count + ' ' + (count === 1 ? shelf.id.slice(0, -1) : shelf.id)
    empty.hidden = count !== 0
    if (reader)
      preview(
        selected && !selected.hidden
          ? selected
          : entries.find((i) => !i.el.hidden)?.el,
      )
  }
  search.oninput = apply
  if (year) year.onchange = apply
  for (const button of filters)
    button.onclick = () => {
      badge = button.dataset.filter
      apply()
    }
  empty.querySelector('button').onclick = () => {
    badge = search.value = ''
    if (year) year.value = ''
    apply()
    search.focus()
  }
  if (view)
    view.onclick = () => {
      const list = shelf.classList.toggle('list')
      view.setAttribute('aria-pressed', list)
      view.textContent = list ? 'Grid view' : 'List view'
      preview(selected)
    }
  shelf.querySelector('.controls').hidden = false
  apply()
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) apply()
  })
}

// Track an element in the reading area across folding and rotation.
let anchor
let viewportWidth = innerWidth
function rememberPosition() {
  if (innerWidth !== viewportWidth) return
  anchor = null
  if (scrollY < 40) return
  const current = document.querySelector(
    '.collection:not([hidden]) .cover[aria-current]',
  )
  if (current) {
    const rect = current.getBoundingClientRect()
    if (rect.top >= 0 && rect.bottom <= innerHeight) {
      anchor = { node: current, fraction: 0.5 }
      return
    }
  }
  for (const x of [0.23, 0.72, 0.5, 0.1, 0.4]) {
    const node = document
      .elementFromPoint(innerWidth * x, innerHeight * 0.5)
      ?.closest(
        '.gallery .entry, .tiles a, .mosaic a, .entry p, li, .controls, .year, .detail .entry',
      )
    if (!node) continue
    const box = node.getBoundingClientRect()
    anchor = { node, fraction: (innerHeight * 0.5 - box.top) / box.height }
    break
  }
}
window.addEventListener('scroll', rememberPosition, { passive: true })
window.addEventListener('pageshow', rememberPosition)
window.addEventListener('resize', () => {
  if (innerWidth === viewportWidth) return
  viewportWidth = innerWidth
  if (!anchor) return
  const { node, fraction } = anchor
  const rect = node.getBoundingClientRect()
  if (rect.height)
    window.scrollBy(0, rect.top + fraction * rect.height - innerHeight * 0.5)
})
