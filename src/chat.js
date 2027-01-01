import { reunion, returningGreeting, aboutVisit } from './ai/memory.js'
import { moves } from './steps.js'
import { sayLimit } from './chat-area.js'
import { reply, smallTalk, introduction, recentLines } from './dialogue.js'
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
  const encounters = createEncounters({ player, peers: npcs, ai, clock, say: speak })
  const welcomed = new Set()
  const recent = recentLines(clock)
  const heard = (who) => (line) => recent.has(who.name, line)
  const comment = (who) => smallTalk(who, ai.context?.(), heard(who))
  function offline(p, line) {
    const memory = ai.interests
    const { place, track, timeOfDay } = ai.context?.() ?? {}
    const last =
      memory &&
      reunion(aboutVisit(line) ? memory.read(p.name) : !welcomed.has(p.name) ? memory.returning(p.name) : {})
    const text =
      last && (returningGreeting(line) || aboutVisit(line))
        ? 'おかえり、' + last.phrase
        : reply(p, line, player, clock(), track, heard(p), timeOfDay)
    if (memory) {
      memory.save(p.name, line, {
        place: player.room === 'inside' ? 'お店の中' : place,
        track,
        dance: player.action === 'dance' ? moves[player.move] : null,
      })
    }
    return text
  }
  function select(p) {
    if (p !== target) {
      turn++
      if (target && ai.enabled) target.wait = clock() + 1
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
    address.textContent = p.name + ' と会話中　×'
    if (!p.met && !ai.enabled) {
      const past = ai.interests && reunion(ai.interests.returning(p.name))
      if (past) welcomed.add(p.name)
      speak(p, past ? 'おかえり、' + past.phrase : introduction(p, ai.context?.().timeOfDay))
      p.met = true
    }
    ambience = clock() + 32
    input.focus()
  }
  address.onclick = () => select(null)
  function speak(who, line, info) {
    if (!line) return
    if (who.npc) {
      // Preserve factual search results and their attribution. A repeated
      // overheard line can be skipped, but a direct question deserves a reply.
      if ((!info || info.ai || info.to) && recent.has(who.name, line)) {
        if (info?.to) return
        const other = comment(who)
        if (other) {
          line = other
          info = undefined
        }
      }
      recent.add(who.name, line)
    }
    const row = document.createElement('div'),
      name = document.createElement('b')
    name.textContent = who.name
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
    const line = input.value.trim().slice(0, sayLimit)
    if (line && ai.busy && !ai.background) {
      input.setCustomValidity(ai.snapshot().speaker + 'が考え中です。待つかキャンセルしてください。')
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
      (ai.enabled && near.includes(encounters.addressed) ? encounters.addressed : near[0])
    encounters.stop(12)
    last = clock()
    speak(player, line)
    if (pending && ai.enabled) {
      const npc = pending,
        stamp = ++turn
      replyAt = 0
      npc.wait = last + 36
      ai.ask(line, player, encounters.details(npc)).then((result) => {
        if (turn === stamp) npc.wait = clock() + (result?.cancelled ? 1 : 10)
        if (turn !== stamp || result?.cancelled || npc.hidden || npc.room !== player.room) return
        speak(npc, result?.text || offline(npc, line), result)
        ambience = clock() + 15
      })
    } else replyAt = last + 1.25
    ambience = last + 13
  }
  return {
    select,
    endSession() {
      this.clear()
      ai.interests.release()
      welcomed.clear()
      recent.clear()
      log.replaceChildren()
      input.value = ''
      nextSend = 0
      last = -10
      for (const p of [player, ...npcs]) Object.assign(p, { message: '', memory: null, met: false })
    },
    clear() {
      turn++
      if (ai.leave) ai.leave()
      else ai.clear()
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
      ai.clear(p.name)
      p.hidden = !p.hidden
      for (const row of log.children) if (row.dataset.name === p.name) row.hidden = p.hidden
    },
    tick(t) {
      if (replyAt && t >= replyAt) {
        const p = pending
        replyAt = 0
        if (p && !p.hidden && p.room === player.room) speak(p, offline(p, player.message))
      }
      if (
        target &&
        (target.hidden ||
          target.room !== player.room ||
          Math.hypot(target.x - player.x, target.z - player.z) > 13)
      )
        select(null)
      const typing = !!input.value.trim()
      if (target && ai.enabled && typing) target.wait = Math.max(target.wait, t + 3)
      const speaking = encounters.tick(t, typing || target || !!replyAt || t - last < 11 || document.hidden)
      if (speaking) ambience = t + 11
      if (!ai.enabled && t > ambience) {
        const a = nearby()
        if (a.length && !target && !ai.busy) {
          const p = a[idx++ % a.length]
          speak(p, comment(p))
        }
        ambience = t + 16
      }
    },
  }
}
