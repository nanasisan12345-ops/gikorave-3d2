// The purses of the visitors, kept by the town itself. Every change is one numbered action that
// is checked against the rules of ledger.js, so sending it twice, or sending something made up,
// brings nothing. ポイ pass from one visitor to another in a single step, both or neither.
import { account, dayMost, handMost, opened, whole } from '../src/account.js'
import { act } from '../src/ledger.js'
import { closeEnough } from '../src/drinks.js'

// The free plan allows 100,000 written rows a day for everything. The purses stop well before
// that, so the town never does. One purse alone cannot use it up either.
export const rowsADay = 60000, rowsAPurse = 5000, newADay = 400, newFromOne = 20
const patience = 15000, offerFor = 30000
const secure = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296
const hex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('')
const digest = async text => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))).slice(0, 40)
const utcDay = now => Math.floor(now / 86400000)

export function shelf(storage) {
  storage.sql.exec('CREATE TABLE IF NOT EXISTS purse (id TEXT PRIMARY KEY, data TEXT NOT NULL) WITHOUT ROWID')
  return {
    load: id => storage.sql.exec('SELECT data FROM purse WHERE id = ?', id).toArray()[0]?.data,
    save: rows => storage.transactionSync(() => {
      for (const [id, data] of rows) storage.sql.exec('INSERT INTO purse (id, data) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data', id, data)
    }),
    note: () => storage.kv.get('bankDay'),
    keepNote: v => storage.kv.put('bankDay', v),
  }
}

export class Bank {
  constructor(town, store, random = secure) {
    Object.assign(this, { town, store, random, open: new Map() })
    this.today = store.note() ?? {}
  }
  day(now) {
    if (this.today.day !== utcDay(now)) this.today = { day: utcDay(now), used: 0, made: 0, salt: hex(crypto.getRandomValues(new Uint8Array(16))), from: {} }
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
      this.open.set(id, p = { money: account(JSON.parse(data)), saved: 0, dirty: false })
    }
    return p
  }
  // One or two purses, all of them or none. What could not be written has not happened.
  write(ids, now) {
    const today = this.day(now)
    try {
      this.store.save(ids.map(id => [id, JSON.stringify(this.open.get(id).money.data)]))
    } catch (e) {
      for (const id of ids) this.open.delete(id)
      throw e
    }
    for (const id of ids) Object.assign(this.open.get(id), { saved: now, dirty: false })
    const before = today.used
    today.used += ids.length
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
  state(p, now, more) { return { n: p.money.data.n, now, data: { ...p.money.data, guard: undefined }, ...more } }

  handle(ws, state, msg, now, size) {
    if (msg.act === 'open') return size <= 8192 ? this.enter(ws, msg) : undefined
    const p = state.purse && size <= 1024 && this.purse(state.purse)
    if (!p) return
    if (msg.act) return this.hand(ws, state, p, msg, now)
    if (!Number.isSafeInteger(msg.n) || !msg.op || typeof msg.op !== 'object') return
    // Seen before: the connection was lost before the answer arrived.
    if (msg.n <= p.money.data.n) return this.send(ws, { act: 'ok', ...this.state(p, now) })
    if (this.shut(p, now)) return this.send(ws, { act: 'shut', ...this.state(p, now) })
    try {
      const got = act(p.money, msg.op, { now, random: this.random, strict: true, pose: state.pose })
      p.money.data.n = msg.n
      p.dirty = true
      // The balls of a pachinko machine are written down every few seconds, everything else at once.
      if (msg.op.k !== 'board' || msg.op.rest || now - p.saved > patience) {
        this.count(p, now)
        this.write([state.purse], now)
      }
      this.send(ws, { act: 'ok', got, ...this.state(p, now) })
    } catch {
      this.open.delete(state.purse)
      const kept = this.purse(state.purse)
      if (kept) this.send(ws, { act: 'shut', ...this.state(kept, now) })
    }
  }

  async enter(ws, msg) {
    if (typeof msg.key !== 'string' || !/^[0-9a-f]{64}$/.test(msg.key)) return
    const now = Date.now(), today = this.day(now), place = ws.deserializeAttachment()?.from
    const id = await digest(msg.key), from = place ? await digest(today.salt + place) : ''
    // Somebody may have left while this was worked out.
    if (!ws.deserializeAttachment()?.id) return
    let p = this.purse(id), made
    if (!p) {
      const here = today.from[from] ?? 0
      if (today.used >= rowsADay || today.made >= newADay || here >= newFromOne) return this.send(ws, { act: 'full' })
      const start = opened({ fresh: msg.fresh === true, old: msg.old }, hex(crypto.getRandomValues(new Uint8Array(8))), now)
      made = msg.fresh === true ? { gift: start.money.poi } : { moved: start.moved }
      this.open.set(id, p = { money: start.money, saved: 0, dirty: true })
      today.made++
      today.from[from] = here + 1
      try {
        this.write([id], now)
        this.store.keepNote(today)
      } catch { return this.send(ws, { act: 'full' }) }
    }
    // One purse is open in one window only.
    for (const other of this.town.members()) {
      const s = other.deserializeAttachment()
      if (other === ws || s.purse !== id) continue
      this.dropHand(other, s)
      delete s.purse
      other.serializeAttachment(s)
      this.send(other, { act: 'away' })
    }
    const mine = ws.deserializeAttachment()
    mine.purse = id
    ws.serializeAttachment(mine)
    this.send(ws, { act: 'open', made, ...this.state(p, now) })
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
      state.hand = { to: other.id, poi, key: Math.floor(this.random() * 1e9), until: now + offerFor }
      ws.serializeAttachment(state)
      this.send(peer, { act: 'offer', id: state.id, poi, key: state.hand.key, wait: offerFor })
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
    const giver = other.purse && other.purse !== state.purse ? this.purse(other.purse) : null, poi = offer.poi
    const wrong = this.wrong(giver, p, poi, now)
    delete other.hand
    peer.serializeAttachment(other)
    const failed = text => {
      this.send(peer, { act: 'no', id: state.id, text })
      no(text)
    }
    if (wrong) return failed(wrong)
    giver.money.give(poi)
    p.money.earn(poi)
    this.passed(giver, now).out += poi
    this.passed(p, now).in += poi
    this.count(giver, now)
    this.count(p, now)
    try {
      this.write([other.purse, state.purse], now)
    } catch { return failed('いまは受け渡しができません') }
    this.send(peer, { act: 'gave', id: state.id, poi, ...this.state(giver, now) })
    this.send(ws, { act: 'got', id: other.id, poi, ...this.state(p, now) })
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
    if (!this.town.members().some(w => w !== ws && w.deserializeAttachment()?.purse === state.purse)) this.open.delete(state.purse)
  }
}
