import { reply, smallTalk, introduction } from './dialogue.js'
import { akari } from './ai/profile.js'
import { createEncounters } from './ai/encounters.js'
export function localChat(player, npcs, clock, ai, now = () => performance.now()) {
  let turn = 0
  const log = document.querySelector('#log'),
    input = document.querySelector('#msg')
  let last = -10,
    nextSend = 0,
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
  const actor = npcs.find((n) => n.name === akari.name)
  const encounters = createEncounters({ actor, profile: akari, player, peers: npcs, ai, clock, say: speak })
  function select(p) {
    if (p !== target) {
      turn++
      if (target === actor && ai.enabled) actor.wait = clock() + 1
      encounters.stop(5)
      ai.cancel()
      replyAt = 0
    }
    target = p
    address.hidden = !p
    if (!p) {
      input.blur()
      return
    }
    address.textContent = 'NPC・' + p.name + ' と会話中　×'
    if (!p.met && !(ai.enabled && p === actor)) {
      speak(p, introduction(p))
      p.met = true
    }
    ambience = clock() + 32
    input.focus()
  }
  address.onclick = () => select(null)
  function speak(who, line, info) {
    const row = document.createElement('div'),
      name = document.createElement('b')
    name.textContent = (who.npc ? 'NPC・' : '') + who.name
    if (info?.to) {
      name.textContent += ' → ' + info.to
      row.className = 'overheard'
    }
    if (!who.npc) name.className = 'mine'
    else who.met = true
    row.dataset.name = who.npc ? who.name : ''
    row.append(name, document.createTextNode(line))
    if (info?.url || (info?.ai && !info.to)) {
      const cite = document.createElement('span')
      cite.className = 'answerSource'
      const link = (text, url) => {
        const a = document.createElement('a')
        a.href = url
        a.textContent = text
        a.target = '_blank'
        a.rel = 'noopener noreferrer'
        cite.append(a)
      }
      if (info.ai)
        cite.textContent =
          (info.planned ? '端末内AI・会話　' : '端末内AI・生成　') + (info.elapsed / 1000).toFixed(2) + ' 秒'
      else {
        link(info.source, info.url)
        cite.append('　')
        const cc = info.license === 'by-sa' ? 'by-sa' : 'by'
        link(
          cc === 'by' ? 'CC BY 4.0' : 'CC BY-SA 4.0',
          'https://creativecommons.org/licenses/' + cc + '/4.0/',
        )
      }
      row.append(cite)
    }
    log.append(row)
    while (log.children.length > 60) log.firstChild.remove()
    log.scrollTop = log.scrollHeight
    who.message = line
    who.until = clock() + Math.min(7, 3.6 + line.length * 0.067)
  }
  document.querySelector('#say').onsubmit = (e) => {
    e.preventDefault()
    const line = input.value.trim().slice(0, 80)
    if (line && ai.busy && !ai.background) {
      input.setCustomValidity('あかりが考え中です。待つかキャンセルしてください。')
      input.reportValidity()
      input.setCustomValidity('')
      return
    }
    // The simulation slows on low FPS or a background tab. The chat cooldown must not.
    const sentAt = now()
    if (line && sentAt < nextSend) {
      input.setCustomValidity('少し待ってから送信してください')
      input.reportValidity()
      input.setCustomValidity('')
      return
    }
    input.value = ''
    input.blur()
    if (!line) return
    nextSend = sentAt + 1800
    const near = nearby()
    pending =
      target ||
      near.find((p) => line.startsWith(p.name)) ||
      (ai.enabled && encounters.addressed && near.includes(actor) ? actor : near[0])
    encounters.stop(12)
    last = clock()
    speak(player, line)
    if (pending === actor && ai.enabled) {
      const npc = pending,
        stamp = ++turn
      replyAt = 0
      npc.wait = last + 36
      ai.ask(line, player, encounters.details()).then((result) => {
        if (turn === stamp) npc.wait = clock() + (result?.cancelled ? 1 : 10)
        if (turn !== stamp || result?.cancelled || npc.hidden || npc.room !== player.room) return
        speak(npc, result?.text || reply(npc, line, player, clock()), result)
        ambience = clock() + 15
      })
    } else replyAt = last + 1.25
    ambience = last + 13
  }
  return {
    select,
    clear() {
      turn++
      ai.clear()
      encounters.reset()
      select(null)
      pending = null
      replyAt = 0
      ambience = clock() + 5
      for (const p of [player, ...npcs]) p.until = 0
    },
    hide(p) {
      if (target === p) select(null)
      encounters.stop(4)
      if (p === actor) ai.clear()
      p.hidden = !p.hidden
      for (const row of log.children) if (row.dataset.name === p.name) row.hidden = p.hidden
    },
    tick(t) {
      if (replyAt && t >= replyAt) {
        const p = pending
        replyAt = 0
        if (p && !p.hidden && p.room === player.room) speak(p, reply(p, player.message, player, t))
      }
      if (
        target &&
        (target.room !== player.room || Math.hypot(target.x - player.x, target.z - player.z) > 13)
      )
        select(null)
      const typing = !!input.value.trim()
      if (target === actor && ai.enabled && typing) actor.wait = Math.max(actor.wait, t + 3)
      const speaking = encounters.tick(
        t,
        typing || (target && target !== actor) || !!replyAt || t - last < 11 || document.hidden,
      )
      if (actor.life) actor.life.inConversation = speaking
      if (speaking) ambience = t + 11
      if (t > ambience) {
        const a = nearby().filter(
          (p) =>
            !(
              ai.enabled &&
              (p === actor || (akari.friends.includes(p.name) && p.room === actor.room && !actor.hidden))
            ),
        )
        if (a.length && !target && !ai.busy) {
          const p = a[idx++ % a.length]
          speak(p, smallTalk(p))
        }
        ambience = t + 16
      }
    },
  }
}
