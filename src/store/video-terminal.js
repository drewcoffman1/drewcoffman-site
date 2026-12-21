// A separate point-of-sale view, backed by the same movies as the directory.
export function checkoutComputer(movies, sound, leave) {
  const $ = (id) => document.getElementById(id)
  const screen = $('terminal')
  const input = $('find')
  const list = $('inventory')
  const filters = Array.from($('categories').children)
  const code = (n) => String(n + 1).padStart(3, '0')
  const normalize = (text) => text.toLowerCase().replace(/[’']/g, '')
  let results,
    pick = '',
    cursor = 0
  const entries = movies.map((movie, i) => {
    const row = document.createElement('button')
    row.id = 'rental-' + i
    const number = code(i)
    const rating = movie.badge === '❤' ? '♥' : movie.badge
    for (const text of [number, movie.title, movie.year, rating]) {
      const field = document.createElement('span')
      field.textContent = text
      row.append(field)
    }
    row.setAttribute(
      'aria-label',
      [number, movie.title, movie.year, movie.a.querySelector('em')?.getAttribute('aria-label')]
        .filter(Boolean)
        .join(', '),
    )
    const text = normalize([movie.title, movie.review.textContent, movie.year].join(' '))
    const entry = { row, movie, text, number }
    row.onclick = () => read(results.indexOf(entry))
    list.append(row)
    return entry
  })

  function select(index, focus = false) {
    cursor = index
    for (const { row } of entries) {
      const active = row === results[cursor]?.row
      row.classList.toggle('current', active)
      row.tabIndex = active ? 0 : -1
    }
    const selected = results[cursor]?.row
    if (focus && selected) {
      selected.focus({ preventScroll: true })
      selected.scrollIntoView({ block: 'nearest' })
    }
  }

  function search() {
    const q = normalize(input.value.trim())
    const id = q.match(/^(?:(?:hv|#)[ -]?)?(\d{1,3})$/)?.[1].padStart(3, '0')
    results = entries.filter(({ row, movie, text, number }) => {
      row.hidden = (pick && movie.badge !== pick) || (id ? number !== id : !text.includes(q))
      return !row.hidden
    })
    for (const button of filters) button.setAttribute('aria-pressed', button.dataset.pick === pick)
    $('matches').textContent = results.length + (results.length === 1 ? ' title' : ' titles')
    $('clear-query').hidden = !!results.length
    list.hidden = !results.length
    list.scrollTop = 0
    select(0)
  }

  function read(index) {
    if (!results.length) return
    select((index + results.length) % results.length)
    const { movie, number } = results[cursor]
    $('catalog').hidden = true
    $('record').hidden = false
    $('record-cover').querySelector('img').src = movie.img.src
    $('record-code').textContent = [
      'HV ' + number,
      movie.year,
      movie.badge === '★' ? '★ All-timer' : movie.badge ? '♥ Liked' : '',
    ]
      .filter(Boolean)
      .join(' / ')
    $('record-title').textContent = movie.title
    $('record-copy').replaceChildren(movie.review.cloneNode(true))
    $('record-body').scrollTop = 0
    $('record-body').focus({ preventScroll: true })
    sound('tick')
  }

  function back() {
    $('record').hidden = true
    $('catalog').hidden = false
    select(cursor, true)
    sound('tick')
  }

  $('older').onclick = () => read(cursor - 1)
  $('newer').onclick = () => read(cursor + 1)
  $('return-list').onclick = back
  $('log-out').onclick = leave
  $('clear-query').onclick = () => {
    input.value = pick = ''
    search()
    input.focus()
  }
  for (const button of filters)
    button.onclick = () => {
      pick = button.dataset.pick
      search()
      sound('tick')
    }
  input.oninput = search
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault()
      read(cursor)
    }
  }
  screen.onkeydown = (e) => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
    const catalog = $('record').hidden
    if (e.key === 'Escape') {
      if (catalog) leave()
      else back()
    } else if (!catalog && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      read(cursor + (e.key === 'ArrowLeft' ? -1 : 1))
    } else if (catalog && results.length && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
      const step = e.key === 'ArrowDown' ? 1 : -1
      const index =
        input === e.target
          ? step > 0
            ? 0
            : results.length - 1
          : (cursor + step + results.length) % results.length
      select(index, true)
    } else if (catalog && e.target !== input && e.key.length === 1 && e.key !== ' ') {
      input.focus()
      return
    } else return
    e.preventDefault()
    e.stopPropagation()
  }

  search()
  return {
    show() {
      screen.hidden = false
      if (matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true })
      else $('log-out').focus({ preventScroll: true })
      sound('login')
    },
    hide() {
      screen.hidden = true
      $('record').hidden = true
      $('catalog').hidden = false
      input.value = pick = ''
      search()
    },
  }
}
