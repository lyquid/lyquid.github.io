// The landing page requests one full-size still at a time. Only a play action requests a movie.
const one = selector => document.querySelector(selector)
const chapters = Array.from(document.querySelectorAll('.card'))
const dialog = one('dialog')
const video = one('video')
const choice = one('select')
const warning = one('[role=alert]')
let index = chapters.length - 1

function feature(next) {
  index = (next + chapters.length) % chapters.length
  const link = chapters[index]
  const picture = one('.vista')
  picture.alt = link.querySelector('h3').firstChild.textContent
  picture.src = link.dataset.picture
  one('.pager a').textContent = link.dataset.name
  one('.pager a').href = link.href
  one('.watch').href = one('.films').href = choice.options[index].value
}

one('.pager button:first-of-type').onclick = () => feature(index - 1)
one('.pager button:last-of-type').onclick = () => feature(index + 1)

function play() {
  const film = choice.value
  warning.hidden = true
  warning.querySelector('a').href = film
  video.src = film
  video.play().catch(error => {
    if (error.name !== 'AbortError' && dialog.open) warning.hidden = false
  })
}

for (const link of document.querySelectorAll('.watch, .films')) {
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    choice.selectedIndex = index
    dialog.showModal()
    play()
  }
}
choice.onchange = play
dialog.onclose = () => {
  video.pause()
  video.removeAttribute('src')
  video.load()
}
feature(index)
