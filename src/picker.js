import { characters, restoreAvatar, rememberAvatar } from './characters.js'
import { drawFigure } from './avatar.js'
import { keeperLook, lookOf } from './keeper-look.js'
import { whenWorn } from './wear-art.js'

export function avatarPicker(player, robe, worn) {
  const $ = (id) => document.getElementById(id)
  const grid = $('avatars'),
    preview = $('preview')
  let turn = 0,
    drag = null
  const directions = ['正面', '右向き', '後ろ', '左向き']
  function rotate(step) {
    turn = (turn + step + 4) % 4
    drawFigure(preview.getContext('2d'), lookOf(player), 0, turn % 2 === 1, false, turn === 2, null, player.outfit)
    preview.style.transform = turn === 3 ? 'scaleX(-1)' : ''
    $('direction').textContent = directions[turn]
  }
  // The suit comes after the characters, and only where the keeper has been before.
  const suit = characters.length, chosen = () => robe.known && robe.on ? suit : player.avatar
  function select(i) {
    player.robe = i === suit
    if (i < suit) player.avatar = i
    worn.put(player)
    $('avatarName').textContent = (player.robe ? keeperLook : characters[i]).name
    Array.from(grid.children).forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)))
    turn = 0
    rotate(0)
  }
  ;[...characters, keeperLook].forEach(({ name }, i) => {
    const b = document.createElement('button')
    const drawing = document.createElement('canvas')
    drawing.width = 192
    drawing.height = 224
    drawing.setAttribute('aria-hidden', 'true')
    drawFigure(drawing.getContext('2d'), i === suit ? 'keeper' : i)
    b.append(drawing, document.createTextNode(name))
    b.onclick = () => {
      select(i)
      if (robe.known) robe.wear(i === suit)
      if (i < suit) rememberAvatar(i)
    }
    grid.append(b)
  })
  $('turnRight').onclick = () => rotate(1)
  $('turnLeft').onclick = () => rotate(-1)
  preview.onpointerdown = (e) => {
    preview.setPointerCapture(e.pointerId)
    drag = e.clientX
  }
  preview.onpointermove = (e) => {
    if (drag == null || Math.abs(e.clientX - drag) < 30) return
    rotate(Math.sign(e.clientX - drag))
    drag = e.clientX
  }
  preview.onlostpointercapture = () => {
    drag = null
  }
  $('stage').onkeydown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      rotate(e.key === 'ArrowLeft' ? -1 : 1)
    }
  }
  const filters = document.querySelectorAll('[data-group]')
  function show(group) {
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.group === group))
    Array.from(grid.children).forEach((button, i) => (button.hidden = (characters[i] ?? keeperLook).group !== group))
  }
  for (const button of filters) {
    const group = button.dataset.group
    const count = button.querySelector('span')
    if (count) count.textContent = characters.filter((ch) => ch.group === group).length
    button.onclick = () => show(group)
  }
  player.avatar = restoreAvatar()
  // Also when somebody comes back to the entrance: by then the town may have said who they are.
  function arrive() {
    document.querySelector('[data-group="keeper"]').hidden = !robe.known
    select(chosen())
    show((characters[chosen()] ?? keeperLook).group)
  }
  arrive()
  // The pictures of the hat and the glasses are unpacked a moment after the page has opened.
  whenWorn(() => rotate(0))
  return { redraw: () => rotate(0), arrive }
}
