// Links stay useful as full-size stills if scripting is unavailable.
const select = selector => document.querySelector(selector)
const views = [...document.querySelectorAll('nav a')]
const slider = select('input')
const film = select('dialog')
const video = select('video')
let current = 0

function split() {
  select('figure').style.setProperty('--split', slider.value + '%')
  select('.badge').hidden = slider.value < 18
  select('.right').hidden = slider.value > 80
}

function show(index) {
  current = (index + views.length) % views.length
  const link = views[current]
  const before = link.dataset.before
  select('[role=alert]').hidden = true
  select('#after').src = select('#full').href = link.href
  select('#after').alt = link.textContent
  select('#compare').hidden = !before
  if (before) {
    select('#before').src = before
    select('#before').alt = 'Original ' + link.textContent
    slider.value = 32
    split()
  }
  select('h3').textContent = link.textContent
  select('#caption').textContent = link.dataset.caption
  select('#hint').textContent = (current + 1) + ' / ' + views.length + (before ? ' · Drag to compare' : '')
  views.forEach(item => item.setAttribute('aria-current', String(item === link)))
}

for (const img of document.images) {
  img.onerror = () => { select('[role=alert]').hidden = false }
  if (img.complete && !img.naturalWidth) img.onerror()
}

views.forEach((link, index) => {
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    show(index)
    if (window.innerWidth <= 950) select('figure').scrollIntoView()
  }
})
slider.oninput = split
select('#prev').onclick = () => show(current - 1)
select('#next').onclick = () => show(current + 1)
document.addEventListener('keydown', event => {
  if (film.open || event.target === slider || event.metaKey || event.altKey || event.ctrlKey) return
  if (event.key === 'ArrowRight') show(current + 1)
  if (event.key === 'ArrowLeft') show(current - 1)
})
select('.film').onclick = event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return
  event.preventDefault()
  film.showModal()
  video.play().catch(() => {
    if (video.error) {
      film.close()
      select('[role=alert]').hidden = false
    }
  })
}
film.onclose = () => video.pause()
show(0)
