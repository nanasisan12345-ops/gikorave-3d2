import { createSocial } from './social.js'

const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const nearby = (a, b, range) => !b.hidden && b.room === a.room && apart(a, b) < range
const face = (a, b) => {
  if (a.action !== 'sit' && a.action !== 'dance') a.dir = Math.atan2(b.x - a.x, b.z - a.z)
}

// Only audible encounters use GPU time. The player's thread and overheard dialogue stay separate.
export function createEncounters({ actor, profile, player, peers, ai, say, clock, random = Math.random }) {
  const social = createSocial({ random })
  let scene = null,
    nextAt = 0,
    nextGreeting = 0,
    started = false,
    opening = null,
    previous = ''
  function stop(delay = 0) {
    if (scene && ai.background) ai.cancel()
    scene = null
    social.reset()
    nextAt = clock() + delay
  }
  function reset() {
    stop()
    started = false
    opening = null
    previous = ''
  }
  function details() {
    const extra = { profile, life: actor.life, action: actor.action }
    if (opening && opening.until > clock())
      extra.style = 'あなたがさっき話しかけた言葉は「' + opening.text + '」。'
    opening = null
    return extra
  }
  function hold(partner, t) {
    face(actor, partner)
    actor.wait = Math.max(actor.wait || 0, t + 3)
    if (partner !== player) {
      face(partner, actor)
      partner.wait = Math.max(partner.wait || 0, t + 3)
    }
  }
  function valid(partner) {
    return (
      ai.enabled &&
      !actor.hidden &&
      nearby(player, actor, 11) &&
      nearby(actor, partner, partner === player ? 8 : 6.4)
    )
  }
  function advance(t) {
    const turn = scene
    const { partner, line } = turn
    if (!valid(partner)) return stop(5)
    hold(partner, t)
    if (turn.sent || t < turn.at || ai.busy) return
    turn.sent = true
    const toPlayer = partner === player
    const topic =
      player.action === 'dance'
        ? '相手の踊りを見て、ひと言。'
        : actor.action === 'sit'
          ? 'ベンチの隣に誘ってみる。'
          : actor.life.activity === 'post'
            ? '今から出す絵はがきの話をして。'
            : '手紙を最近書いたか友達に聞いてみる。'
    const request = toPlayer
      ? { profile, life: actor.life, action: actor.action, initiate: 'player', topic }
      : { dialogue: line.messages, render: line.render, profile: { name: line.speaker.name } }
    ai.ask('', player, request).then((result) => {
      if (scene !== turn) return
      if (!result?.text || !valid(partner) || previous === result.text) return stop(7)
      const listener = line.speaker === actor ? partner : actor
      say(line.speaker, result.text, { ...result, to: toPlayer ? '' : listener.name })
      previous = result.text
      const now = clock()
      if (toPlayer) {
        opening = { text: result.text, until: now + 32 }
        nextGreeting = now + 75 + random() * 35
        actor.wait = Math.max(actor.wait, now + 5)
      }
      const next = !toPlayer && social.next(result.text)
      if (!next) return stop(toPlayer ? 7 : 21 + random() * 12)
      scene = { partner, line: next, at: now + next.delay }
    })
  }
  function tick(t, occupied = false) {
    if (!ai.enabled || !actor.life || actor.hidden) {
      if (started) reset()
      return false
    }
    if (occupied) {
      if (scene) stop(7)
      return false
    }
    if (!started) {
      started = true
      nextAt = Math.max(nextAt, t + 3)
      nextGreeting = t + 4 + random() * 2
    }
    if (scene) {
      advance(t)
      return true
    }
    if (t < nextAt || ai.busy || actor.action === 'walk' || actor.until > t || !nearby(player, actor, 11))
      return false
    const { partner: name, withPlayer } = actor.life
    const friend = peers.find(
      (p) =>
        profile.friends.includes(p.name) && nearby(actor, p, name === p.name ? 6.4 : 4.6) && !(p.until > t),
    )
    if (friend && !withPlayer && actor.action !== 'dance') {
      const line = social.start(actor, friend, ai.context())
      if (!line) return false
      scene = { partner: friend, line, at: t + line.delay }
    } else if (t >= nextGreeting && nearby(actor, player, withPlayer ? 8 : 6.8)) {
      scene = { partner: player, line: { speaker: actor }, at: t + 0.55 + random() * 0.7 }
    } else return false
    hold(scene.partner, t)
    return true
  }
  return {
    tick,
    reset,
    stop,
    details,
    get addressed() {
      return opening?.until > clock()
    },
  }
}
