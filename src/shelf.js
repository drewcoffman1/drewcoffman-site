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
    }
  shelf.querySelector('.controls').hidden = false
  window.addEventListener('pageshow', apply)
}
