// The purses of the visitors, kept by the town itself. Every change is one numbered action that
// is checked against the rules of ledger.js, so sending it twice, or sending something made up,
// brings nothing. ポイ pass from one visitor to another in a single step, both or neither.
//
// A purse is found by the fingerprint of the key of the device it was made on. A password lets
// further devices in: each has a row of its own that only says which purse it opens.
import { account, bringMedals, dayMost, giftLines, giftMost, handMost, limit, opened, whole } from '../src/account.js'
import { act } from '../src/ledger.js'
import { pay, payMedals, works } from '../src/earnings.js'
import { closeEnough } from '../src/drinks.js'
import { atHearth, forgotten, helpings, outside } from '../src/roast.js'
import { phrase, plain } from './words.js'

// The free plan allows 100,000 written rows a day for everything. The purses stop well before
// that, so the town never does. One purse alone cannot use it up either.
export const rowsADay = 60000, rowsAPurse = 5000, newADay = 400, newFromOne = 20
// Wrong passwords: from one place, and from everywhere. New passwords and devices for one purse.
export const triesFromOne = 12, triesADay = 1000, wordsADay = 6, devices = 10
const patience = 15000, offerFor = 30000, plateFor = 40000
const byTheFire = new Set(['skewer', 'turn', 'unskewer', 'pull'])
const secure = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296
const hex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('')
export const digest = async text => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))).slice(0, 40)
// The fingerprint of the key of the town's keeper. The Worker only knows this, as its secret KEEPER;
// the key itself is with the keeper alone (tools/keeper-key.mjs).
export const sealOf = key => digest('keeper:' + plain(key))
const utcDay = now => Math.floor(now / 86400000)

export function shelf(storage) {
  storage.sql.exec('CREATE TABLE IF NOT EXISTS purse (id TEXT PRIMARY KEY, data TEXT NOT NULL) WITHOUT ROWID')
  return {
    load: id => storage.sql.exec('SELECT data FROM purse WHERE id = ?', id).toArray()[0]?.data,
    save: rows => storage.transactionSync(() => {
      for (const [id, data] of rows) if (data === null) storage.sql.exec('DELETE FROM purse WHERE id = ?', id)
      else storage.sql.exec('INSERT INTO purse (id, data) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data', id, data)
    }),
    note: () => storage.kv.get('bankDay'),
    keepNote: v => storage.kv.put('bankDay', v),
  }
}

export class Bank {
  constructor(town, store, random = secure, seal) {
    Object.assign(this, { town, store, random, seal: /^[0-9a-f]{40}$/.test(seal) ? seal : null, open: new Map() })
    this.today = store.note() ?? {}
  }
  day(now) {
    if (this.today.day !== utcDay(now)) this.today = { day: utcDay(now), used: 0, made: 0, salt: hex(crypto.getRandomValues(new Uint8Array(16))), from: {}, tried: 0, tries: {} }
    return this.today
  }
  send(ws, event) {
    try { ws.send(JSON.stringify({ type: 'bank', ...event })) } catch {}
  }
  purse(id) {
    let p = this.open.get(id)
    if (!p) {
      const data = this.store.load(id)
      if (!data) return null
      if (JSON.parse(data).same) return null
      this.open.set(id, p = { id, money: account(JSON.parse(data)), saved: 0, dirty: false })
      // With a new key the old one is worth nothing, and neither is what it had opened.
      if (p.money.data.keeper !== this.seal) p.money.data.keeper = false
    }
    return p
  }
  // Also those who cannot be seen (keep.js).
  everyone() { return this.town.everyone?.() ?? this.town.members() }
  // Whose purse a key opens, without opening it.
  glance(key) {
    const id = this.whose(key)
    if (!id || id === 'cut') return null
    const p = this.purse(id), keeper = !!p.money.data.keeper
    if (!p.dirty && !this.everyone().some(w => w.deserializeAttachment()?.purse === id)) this.open.delete(id)
    return { id, keeper }
  }
  // The same purse once more, because something about it was changed elsewhere.
  again(ws, state) {
    const p = state.purse && this.purse(state.purse)
    if (p) this.send(ws, { act: 'ok', ...this.state(p, Date.now()) })
  }
  // The keeper of the town is whoever has the keeper's purse open, whatever name they go by.
  isWarden(state) { return !!(state?.purse && this.purse(state.purse)?.money.data.keeper) }
  // And wants to be known as such: only while they wear the suit.
  asWarden(state) { return !!state?.pose?.robe && this.isWarden(state) }
  // Which purse a key opens: its own, that of another device, none yet, or none any more.
  whose(key) {
    const data = this.open.has(key) ? null : this.store.load(key)
    if (data === undefined) return null
    const id = data && JSON.parse(data).same || key, p = this.purse(id)
    return p && this.keys(id, p).includes(key) ? id : 'cut'
  }
  keys(id, p) { return p.money.data.keys.length ? p.money.data.keys : [id] }
  // One or two purses, all of them or none. What could not be written has not happened.
  write(ids, now, more = []) {
    const today = this.day(now)
    try {
      this.store.save([...ids.map(id => [id, JSON.stringify(this.open.get(id).money.data)]), ...more])
    } catch (e) {
      for (const id of ids) this.open.delete(id)
      throw e
    }
    for (const id of ids) Object.assign(this.open.get(id), { saved: now, dirty: false })
    const before = today.used
    today.used += ids.length + more.length
    if (Math.floor(before / 10) !== Math.floor(today.used / 10)) try { this.store.keepNote(today) } catch {}
  }
  flush(now, only) {
    for (const [id, p] of [...this.open]) if (p.dirty && (!only || only === id)) try { this.write([id], now) } catch {}
  }
  shut(p, now) {
    const w = p.money.data.guard.rows
    return this.day(now).used >= rowsADay || w?.day === utcDay(now) && w.n >= rowsAPurse
  }
  count(p, now) {
    const g = p.money.data.guard, day = utcDay(now)
    g.rows = { day, n: g.rows?.day === day ? g.rows.n + 1 : 1 }
  }
  state(p, now, more) {
    const { data } = p.money
    return { n: data.n, now, many: data.keys.length || 1, data: { ...data, guard: undefined, keys: undefined, word: data.word && { at: data.word.at }, keeper: !!data.keeper || undefined, way: !!this.town.keep && (!!data.keeper || this.town.keep.isStaff(p.id)) || undefined, gave: data.keeper ? data.gave : undefined }, ...more }
  }

  handle(ws, state, msg, now, size) {
    if (msg.act === 'open') return size <= 8192 ? this.enter(ws, msg) : undefined
    const p = state.purse && size <= 1024 && this.purse(state.purse)
    if (!p) return
    if (msg.act === 'word') return this.word(ws, state, msg)
    if (msg.act === 'link') return this.link(ws, msg)
    if (msg.act) return this.hand(ws, state, p, msg, now)
    if (!Number.isSafeInteger(msg.n) || !msg.op || typeof msg.op !== 'object') return
    // Seen before: the connection was lost before the answer arrived.
    if (msg.n <= p.money.data.n) return this.send(ws, { act: 'ok', ...this.state(p, now) })
    if (this.shut(p, now)) return this.send(ws, { act: 'shut', ...this.state(p, now) })
    try {
      if (msg.op.k === 'skewer' && this.taken(state, msg.op.s)) msg.op.s = null
      const plate = msg.op.k === 'taste' ? this.plate(state, msg.op.from, now) : null
      const got = act(p.money, msg.op, { now, random: this.random, strict: true, pose: state.pose, treat: plate?.treat })
      p.money.data.n = msg.n
      p.dirty = true
      // What happens in the games is written down every few seconds, everything else at once.
      if (msg.op.k !== 'board' && msg.op.k !== 'play' || msg.op.rest || now - p.saved > patience) {
        this.count(p, now)
        this.write([state.purse], now)
      }
      this.send(ws, { act: 'ok', got, ...this.state(p, now) })
      if (byTheFire.has(msg.op.k)) this.fire(ws, state, got, !!msg.op.share, now)
      if (got && plate) this.served(state, plate)
    } catch {
      this.open.delete(state.purse)
      const kept = this.purse(state.purse)
      if (kept) this.send(ws, { act: 'shut', ...this.state(kept, now) })
    }
  }

  // For something the town has seen for itself, like the end of a game of cards.
  reward(ws, work, result, now) {
    const { purse: id } = ws.deserializeAttachment() ?? {}, p = id && this.purse(id)
    if (!p || this.shut(p, now)) return null
    const got = work in works ? pay(p.money, work, result, now) : payMedals(p.money, work, result, now)
    if (got.poi || got.medals) {
      this.count(p, now)
      try { this.write([id], now) } catch { return null }
      this.send(ws, { act: 'ok', ...this.state(p, now) })
    }
    return got
  }
  // The skewer of this visitor as everybody sees it, while they are in the room with the fire.
  roasting(state, pose, now) {
    if (!state.purse || !atHearth(pose)) return
    const r = this.purse(state.purse)?.money.data.guard.roast
    return r && now - r.since < forgotten ? outside(r) : undefined
  }
  taken(state, s) {
    return this.town.members().some(w => { const m = w.deserializeAttachment(); return m.id !== state.id && m.room === state.room && m.pose?.room === m.room && m.pose.roast?.s === s })
  }
  // Something changed at the fire: the others see it at once, and may be offered a helping.
  fire(ws, state, got, share, now) {
    // Nobody hears of a fire in the room of the keeper: there is none, and nobody is there.
    if (!state.pose || !got || state.veil) return
    delete state.pose.roast
    const roast = this.roasting(state, state.pose, now)
    if (roast) state.pose.roast = roast
    if (got.grade && share) state.plate = { id: got.id, cm: got.cm, grade: got.grade, left: helpings(got), key: Math.floor(this.random() * 1e9), until: now + plateFor, had: [] }
    ws.serializeAttachment(state)
    this.town.broadcast(state.pose, ws)
    if (!got.grade || !share) return
    const { id, cm, grade, left, key } = state.plate
    for (const peer of this.town.members()) if (peer !== ws && atHearth(this.here(peer.deserializeAttachment()))) this.send(peer, { act: 'plate', id: state.id, fish: id, cm, grade, left, key, wait: plateFor })
  }
  here(m) { return m.pose && m.room === m.pose.room ? m.pose : null }
  plate(state, from, now) {
    const peer = from !== state.id && this.town.members().find(w => w.deserializeAttachment().id === from), other = peer && peer.deserializeAttachment(), p = other?.plate
    if (!p || p.until <= now || p.left < 1 || p.had.includes(state.purse) || other.purse === state.purse || !atHearth(this.here(state)) || !atHearth(this.here(other))) return null
    return { peer, other, treat: { id: p.id, cm: p.cm, grade: p.grade } }
  }
  served(state, { peer, other }) {
    other.plate.left--
    other.plate.had.push(state.purse)
    peer.serializeAttachment(other)
    this.send(peer, { act: 'tasted', id: state.id, left: other.plate.left })
  }

  async enter(ws, msg) {
    if (typeof msg.key !== 'string' || !/^[0-9a-f]{64}$/.test(msg.key)) return
    const now = Date.now(), today = this.day(now), place = ws.deserializeAttachment()?.from
    const key = await digest(msg.key), from = place ? await digest(today.salt + place) : ''
    // Somebody may have left while this was worked out.
    if (!ws.deserializeAttachment()?.id) return
    const id = this.whose(key) ?? key
    if (id === 'cut') return this.send(ws, { act: 'cut' })
    let p = this.purse(id), made
    if (!p) {
      const here = today.from[from] ?? 0
      if (today.used >= rowsADay || today.made >= newADay || here >= newFromOne) return this.send(ws, { act: 'full' })
      const start = opened({ fresh: msg.fresh === true, old: msg.old }, hex(crypto.getRandomValues(new Uint8Array(8))), now)
      made = msg.fresh === true ? { gift: start.money.poi } : { moved: start.moved }
      this.open.set(id, p = { id, money: start.money, saved: 0, dirty: true })
      today.made++
      today.from[from] = here + 1
      try {
        this.write([id], now)
        this.store.keepNote(today)
      } catch { return this.send(ws, { act: 'full' }) }
    } else if (bringMedals(p.money, msg.old)) try {
      this.count(p, now)
      this.write([id], now)
    } catch { return this.send(ws, { act: 'full' }) }
    // One purse is open in one window only.
    for (const other of this.everyone()) {
      const s = other.deserializeAttachment()
      if (other === ws || s.purse !== id) continue
      this.dropHand(other, s)
      delete s.purse
      other.serializeAttachment(s)
      this.send(other, { act: 'away' })
    }
    const before = ws.deserializeAttachment()
    if (before.purse && before.purse !== id) this.leave(ws, before, now)
    const mine = ws.deserializeAttachment()
    mine.purse = id
    mine.key = key
    ws.serializeAttachment(mine)
    // Somebody who was banned, with their own purse on a device nobody knew.
    if (this.town.guard?.opened(ws, mine, now)) return
    this.send(ws, { act: 'open', made, ...this.state(p, now) })
  }

  // A new password for this purse; the one before is worth nothing any more. With `alone` every
  // other device is shut out as well. Only its fingerprint is kept, so it is told this once.
  async word(ws, { purse: id, key }, msg) {
    const text = phrase(), hash = 'word:' + await digest(plain(text)), now = Date.now(), day = utcDay(now), p = this.purse(id)
    if (!p || ws.deserializeAttachment()?.purse !== id) return
    const no = text => this.send(ws, { act: 'unlinked', text }), { data } = p.money, made = data.guard.words?.day === day ? data.guard.words.n : 0
    if (this.shut(p, now) || made >= wordsADay) return no('きょうは、これ以上あたらしい合言葉を作れません')
    const old = data.word?.id
    data.guard.words = { day, n: made + 1 }
    data.word = { id: hash, at: now }
    if (msg.alone === true) data.keys = [key]
    this.count(p, now)
    try {
      this.write([id], now, [[hash, JSON.stringify({ same: id })], ...old ? [[old, null]] : []])
    } catch { return no('いまは合言葉を作れません') }
    this.send(ws, { act: 'word', text, ...this.state(p, now) })
  }
  // Another device says the password: from now on its new key opens the same purse.
  async link(ws, msg) {
    if (typeof msg.key !== 'string' || !/^[0-9a-f]{64}$/.test(msg.key) || typeof msg.word !== 'string' || msg.word.length > 120) return
    const now = Date.now(), today = this.day(now), place = ws.deserializeAttachment()?.from
    const key = await digest(msg.key), hash = 'word:' + await digest(plain(msg.word)), from = await digest(today.salt + (place ?? '')), seal = this.seal && await sealOf(msg.word), pass = await digest('staff:' + plain(msg.word))
    const state = ws.deserializeAttachment(), no = text => this.send(ws, { act: 'unlinked', text })
    if (!state?.purse) return
    today.tries ??= {}
    if ((today.tries[from] ?? 0) >= triesFromOne || (today.tried ?? 0) >= triesADay) return no('きょうは、もうためせません。あしたの朝9時すぎに、もう一度どうぞ')
    // Signs alone are no word at all: they would match a key that has none either.
    if (!plain(msg.word)) return no('その合言葉のおさいふは見つかりません')
    if (this.seal && seal === this.seal) return this.appoint(ws, state, now, no)
    // Words the keeper made for somebody: this purse opens the room of the keeper from now on.
    let taken
    try { taken = this.town.keep?.redeem(pass, state.purse, this.isWarden(state)) } catch { return no('いまは確かめられません') }
    if (taken) return taken === true ? this.send(ws, { act: 'staff', ...this.state(this.purse(state.purse), now) }) : no(taken)
    const row = this.store.load(hash), id = row && JSON.parse(row).same, p = id ? this.purse(id) : null
    if (p?.money.data.word?.id !== hash) {
      today.tries[from] = (today.tries[from] ?? 0) + 1
      today.tried = (today.tried ?? 0) + 1
      today.used++
      try { this.store.keepNote(today) } catch {}
      return no('その合言葉のおさいふは見つかりません')
    }
    if (id === state.purse) return no('もう、このおさいふを使っています')
    const keys = this.keys(id, p)
    if (keys.length >= devices) return no('このおさいふにつなげる端末は' + devices + '台までです')
    if (this.shut(p, now) || this.store.load(key)) return no('いまはつなげられません')
    p.money.data.keys = [...keys, key]
    this.count(p, now)
    try {
      this.write([id], now, [[key, JSON.stringify({ same: id })]])
    } catch { return no('いまはつなげられません') }
    this.send(ws, { act: 'linked', at: p.money.data.word.at })
  }

  // It was the key of the keeper: the purse that is open here never empties from now on.
  appoint(ws, state, now, no) {
    const p = this.purse(state.purse)
    if (!p || this.shut(p, now)) return no('いまは確かめられません')
    p.money.data.keeper = this.seal
    this.count(p, now)
    try { this.write([state.purse], now) } catch { return no('いまは確かめられません') }
    this.send(ws, { act: 'keeper', ...this.state(p, now) })
  }

  // From hand to hand: offered by one, looked at and taken by the other. Nothing moves before that,
  // and place, amount and balance are checked again at the moment it does.
  hand(ws, state, p, msg, now) {
    const no = text => this.send(ws, { act: 'no', id: msg.id, text })
    if (msg.act === 'cancel') return this.dropHand(ws, state)
    const peer = msg.id !== state.id && this.town.members().find(w => w.deserializeAttachment().id === msg.id)
    const other = peer ? peer.deserializeAttachment() : null
    if (msg.act === 'offer') {
      if (now < state.nextHand) return no('少し間を空けてください')
      state.nextHand = now + 1000
      ws.serializeAttachment(state)
      const poi = whole(msg.poi)
      if (!other?.purse || other.purse === state.purse) return no('この人には、いま渡せません')
      if (!this.together(state, other)) return no('もう少し近づいてください')
      const wrong = this.wrong(p, this.purse(other.purse), poi, now)
      if (wrong) return no(wrong)
      this.dropHand(ws, state)
      const gift = p.money.endless || undefined
      // Whoever receives it is told that it is from the keeper only if the keeper wears the suit.
    const open = gift && this.asWarden(state) || undefined
    state.hand = { to: other.id, poi, gift, open, key: Math.floor(this.random() * 1e9), until: now + offerFor }
      ws.serializeAttachment(state)
      this.send(peer, { act: 'offer', id: state.id, poi, gift: open, key: state.hand.key, wait: offerFor })
      return this.send(ws, { act: 'asked', id: other.id, poi, wait: offerFor })
    }
    const offer = other?.hand
    if (msg.act === 'decline') {
      if (offer?.to !== state.id || offer.key !== msg.key) return
      delete other.hand
      peer.serializeAttachment(other)
      return this.send(peer, { act: 'declined', id: state.id })
    }
    if (msg.act !== 'take') return
    if (!offer || offer.to !== state.id || offer.key !== msg.key || offer.poi !== msg.poi || offer.until <= now) return no('受け渡しの時間が過ぎました')
    if (!this.together(state, other)) return no('もう少し近づいてください')
    const giver = other.purse && other.purse !== state.purse ? this.purse(other.purse) : null, { poi, gift } = offer
    const wrong = this.wrong(giver, p, poi, now)
    delete other.hand
    peer.serializeAttachment(other)
    const failed = text => {
      this.send(peer, { act: 'no', id: state.id, text })
      no(text)
    }
    if (wrong || !!gift !== giver.money.endless) return failed(wrong || 'いまは受け渡しができません')
    giver.money.give(poi)
    p.money.earn(poi)
    if (gift) {
      const { data } = giver.money
      data.gave = [...data.gave, { at: now, to: state.name ?? '', poi }].slice(-giftLines)
      p.money.data.gifted = Math.min(limit, p.money.data.gifted + poi)
    } else {
      this.passed(giver, now).out += poi
      this.passed(p, now).in += poi
    }
    this.count(giver, now)
    this.count(p, now)
    try {
      this.write([other.purse, state.purse], now)
    } catch { return failed('いまは受け渡しができません') }
    this.send(peer, { act: 'gave', id: state.id, poi, gift, ...this.state(giver, now) })
    this.send(ws, { act: 'got', id: other.id, poi, gift: offer.open, ...this.state(p, now) })
  }
  together(a, b) {
    return !!a.pose && !!b.pose && a.room === a.pose.room && b.room === b.pose.room && closeEnough(a.pose, b.pose)
  }
  passed(p, now) {
    const day = Math.floor((now + 9 * 3600000) / 86400000), d = p.money.data
    if (d.hands.day !== day) d.hands = { day, out: 0, in: 0 }
    return d.hands
  }
  wrong(from, to, poi, now) {
    if (!from || !to) return 'いまは受け渡しができません'
    if (this.shut(from, now) || this.shut(to, now)) return 'きょうの受け渡しは終わりました'
    if (from.money.endless) return !poi || poi > giftMost ? '一度に贈れるのは' + giftMost.toLocaleString('ja-JP') + 'ポイまでです' : to.money.data.poi + poi > limit ? 'この人のおさいふは、もういっぱいです' : ''
    if (!poi || poi > handMost) return '一度に渡せるのは' + handMost + 'ポイまでです'
    if (poi > from.money.free) return '手渡しできるポイが足りません'
    if (this.passed(from, now).out + poi > dayMost || this.passed(to, now).in + poi > dayMost) return '1日に受け渡しできるのは' + dayMost + 'ポイまでです'
    return ''
  }
  dropHand(ws, state) {
    const { hand } = state
    if (!hand) return
    delete state.hand
    if (ws.deserializeAttachment()) ws.serializeAttachment(state)
    const to = this.town.members().find(w => w.deserializeAttachment().id === hand.to)
    if (to) this.send(to, { act: 'gone', id: state.id, key: hand.key })
  }
  leave(ws, state, now) {
    if (!state.purse) return
    this.dropHand(ws, state)
    this.flush(now, state.purse)
    if (!this.everyone().some(w => w !== ws && w.deserializeAttachment()?.purse === state.purse)) this.open.delete(state.purse)
  }
}
