import { reply, smallTalk, introduction } from './dialogue.js'
export function localChat(player, npcs, clock) {
  const log = document.querySelector('#log'),
    input = document.querySelector('#msg')
  let last = -10,
    replyAt = 0,
    ambience = 7,
    idx = 0,
    target = null,
    pending = null
  const nearby = () =>
    npcs
      .filter((p) => !p.hidden && p.room === player.room && Math.hypot(p.x - player.x, p.z - player.z) < 12)
      .sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z))
  const address = document.querySelector('#address')
  function select(p) {
    target = p
    address.hidden = !p
    if (!p) {
      input.blur()
      return
    }
    address.textContent = 'NPC・' + p.name + ' と会話中　×'
    if (!p.met) {
      speak(p, introduction(p))
      p.met = true
    }
    ambience = clock() + 32
    input.focus()
  }
  address.onclick = () => select(null)
  function speak(who, line) {
    const row = document.createElement('div'),
      name = document.createElement('b')
    name.textContent = (who.npc ? 'NPC・' : '') + who.name
    if (!who.npc) name.className = 'mine'
    row.dataset.name = who.npc ? who.name : ''
    row.append(name, document.createTextNode(line))
    log.append(row)
    while (log.children.length > 60) log.firstChild.remove()
    log.scrollTop = log.scrollHeight
    who.message = line
    who.until = clock() + Math.min(7, 3.6 + line.length * 0.067)
  }
  document.querySelector('#say').onsubmit = (e) => {
    e.preventDefault()
    const line = input.value.trim().slice(0, 80)
    if (line && clock() - last < 1.8) {
      input.setCustomValidity('少し待ってから送信してください')
      input.reportValidity()
      setTimeout(() => input.setCustomValidity(''), 1800)
      return
    }
    input.value = ''
    input.blur()
    if (!line) return
    pending = nearby().find((p) => line.includes(p.name)) || target || nearby()[0]
    last = clock()
    speak(player, line)
    replyAt = last + 1.25
    ambience = last + 13
  }
  return {
    select,
    clear() {
      select(null)
      pending = null
      replyAt = 0
      ambience = clock() + 5
      for (const p of [player, ...npcs]) p.until = 0
    },
    hide(p) {
      if (target === p) select(null)
      p.hidden = !p.hidden
      for (const row of log.children) if (row.dataset.name === p.name) row.hidden = p.hidden
    },
    tick(t) {
      if (replyAt && t >= replyAt) {
        const p = pending
        replyAt = 0
        if (p && !p.hidden && p.room === player.room) speak(p, reply(p, player.message, player, t))
      }
      if (target && Math.hypot(target.x - player.x, target.z - player.z) > 13) select(null)
      if (t > ambience) {
        const a = nearby()
        if (a.length && !target) {
          const p = a[idx++ % a.length]
          speak(p, smallTalk(p))
        }
        ambience = t + 16
      }
    },
  }
}
