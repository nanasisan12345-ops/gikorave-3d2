import { profiles } from './neighbors.js'
import { createSocial } from './social.js'

const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const nearby = (a, b, range) => !b.hidden && b.room === a.room && apart(a, b) < range
const face = (a, b) => {
  if (a.action !== 'sit' && a.action !== 'dance') a.dir = Math.atan2(b.x - a.x, b.z - a.z)
}

// Only audible encounters use GPU time. The player's thread and overheard dialogue stay separate.
export function createEncounters({ player, peers, ai, say, clock, random = Math.random }) {
  const social = createSocial({ random })
  const cooldown = new Map()
  let scene = null,
    nextAt = 0,
    nextGreeting = 0,
    started = false,
    opening = null,
    previous = ''
  function stop(delay = 0) {
    if (scene) {
      if (ai.background) ai.cancel()
      for (const who of [scene.actor, scene.partner]) {
        if (who.life) who.life.inConversation = false
      }
    }
    scene = null
    social.reset()
    nextAt = clock() + delay
  }
  function reset() {
    stop()
    started = false
    opening = null
    previous = ''
    cooldown.clear()
  }
  function details(actor) {
    const extra = {
      profile: profiles.get(actor.name),
      life: actor.life,
      action: actor.action,
      avatar: actor.avatar,
      move: actor.move,
      seat: actor.life?.seat,
    }
    if (opening?.actor === actor && opening.until > clock())
      extra.style = 'あなたがさっき話しかけた言葉は「' + opening.text + '」。'
    opening = null
    return extra
  }
  function hold(a, b, t) {
    for (const [who, other] of [
      [a, b],
      [b, a],
    ]) {
      if (who === player) continue
      face(who, other)
      if (who.life) who.life.inConversation = true
      who.wait = Math.max(who.wait || 0, t + 1.3)
    }
  }
  function valid(a, b) {
    return (
      ai.enabled &&
      nearby(player, a, 11) &&
      nearby(a, b, b === player ? 8 : 6.4) &&
      (b === player || nearby(player, b, 11))
    )
  }
  function advance(t) {
    const turn = scene
    const { actor, partner, line } = turn
    if (!valid(actor, partner)) return stop(4)
    hold(actor, partner, t)
    if (turn.sent || t < turn.at || ai.busy) return
    turn.sent = true
    const direct = partner === player
    const request = direct
      ? { ...details(actor), initiate: 'player', topic: 'ゲームで見える相手の動きから気軽にひと言。' }
      : {
          dialogue: line.messages,
          social: line.social,
          profile: profiles.get(line.speaker.name),
          action: line.speaker.action,
        }
    ai.ask('', player, request).then((result) => {
      if (scene !== turn) return
      if (!result?.text || !valid(actor, partner) || previous === result.text) return stop(5)
      const listener = line.speaker === actor ? partner : actor
      say(line.speaker, result.text, { ...result, to: direct ? '' : listener.name })
      previous = result.text
      const now = clock()
      if (direct) {
        opening = { actor, text: result.text, until: now + 30 }
        nextGreeting = now + 70 + random() * 35
        actor.wait = Math.max(actor.wait, now + 5)
      }
      const next = !direct && social.next(result.text)
      if (!next) {
        for (const who of [actor, partner])
          if (who !== player) cooldown.set(who.name, now + 22 + random() * 10)
        return stop(direct ? 7 : 9 + random() * 6)
      }
      scene = { actor, partner, line: next, at: now + next.delay }
    })
  }
  function tick(t, occupied = false) {
    if (!ai.enabled) {
      if (started) reset()
      return false
    }
    if (occupied) {
      if (scene) stop(6)
      return false
    }
    if (!started) {
      started = true
      nextAt = Math.max(nextAt, t + 3)
      nextGreeting = t + 5 + random() * 3
    }
    if (scene) {
      advance(t)
      return !!scene
    }
    if (t < nextAt || ai.busy) return false
    nextAt = t + 0.45
    const local = peers.filter((p) => nearby(player, p, 11) && !(p.until > t) && !(cooldown.get(p.name) > t))
    const available = local
      .filter((p) => p.life && profiles.has(p.name))
      .sort((a, b) => apart(a, player) - apart(b, player))
    // Prioritise a deliberate visit, then friends within earshot. The nearest
    // pair can also strike up a conversation while crossing paths.
    let best = Infinity
    for (const actor of available) {
      const { partner: name, withPlayer } = actor.life
      if (withPlayer) continue
      for (const partner of local) {
        if (actor === partner || !profiles.get(actor.name).friends.includes(partner.name)) continue
        const intentional = name === partner.name
        if (!nearby(actor, partner, intentional ? 6.4 : 5.3)) continue
        if (actor.action === 'walk' && partner.action === 'walk' && !intentional) continue
        const score =
          apart(player, actor) + apart(player, partner) + apart(actor, partner) - (intentional ? 15 : 0)
        if (score < best) {
          best = score
          scene = { actor, partner }
        }
      }
    }
    if (scene) {
      const line = social.start(scene.actor, scene.partner, ai.context())
      if (!line) {
        scene = null
        return false
      }
      Object.assign(scene, { line, at: t + line.delay })
    } else if (t >= nextGreeting) {
      const actor = available.find(
        (p) => p.action !== 'walk' && nearby(p, player, p.life.withPlayer ? 8 : 6.8),
      )
      if (actor) scene = { actor, partner: player, line: { speaker: actor }, at: t + 0.55 + random() * 0.7 }
    }
    if (!scene) return false
    hold(scene.actor, scene.partner, t)
    return true
  }
  return {
    tick,
    reset,
    stop,
    details,
    get addressed() {
      return opening?.until > clock() ? opening.actor : null
    },
  }
}
