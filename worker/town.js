import { wetPose } from '../src/swimming.js'
import { canFish, readRod } from '../src/fish.js'
import { isLong, readBike } from '../src/bicycle-plan.js'
import { release, seatBehind, tandem } from './tandem.js'
import { inPassage,stationGate } from '../src/station-steps.js'
import { boundsFor } from '../src/room-list.js'
import { balcony, onBalcony } from '../src/balcony.js'
import { attraction } from './attractions.js'
import { active } from '../src/attractions.js'
import { characters } from '../src/characters.js'
import { validGesture, cooldown } from '../src/gestures.js'
import { validOutfit } from '../src/outfit.js'
import { share } from './share.js'
import { say } from './say.js'
import { visibleOrder } from '../src/orders.js'
import { isDrink } from '../src/drinks.js'
import { moves } from '../src/steps.js'
import { DurableObject } from 'cloudflare:workers'

import { RoomLive } from './live.js'
import { ferry } from './ferry.js'
import { aboard } from '../src/cruise.js'
import { TokyoCache } from './weather.js'
import { NoticeWall } from './notices.js'
import { Bank, shelf } from './bank.js'
import { Keep } from './keep.js'
import { Guard } from './guard.js'
import { Herald } from './herald.js'
import { keepRoom } from '../src/keep.js'
import { Matches, shogiRules } from './matches.js'
import { Cards } from './cards.js'
import { Bowling } from './bowling.js'
import { Easel } from './easel.js'
import { Desk } from './desk.js'
import { Dome } from './dome.js'
import { Hideout } from './hideout.js'
import { Karaoke } from './karaoke.js'
import { DjBooth } from './booth.js'
import { Bikes } from './bikes.js'
import { Interpreter } from './interpret.js'
import { sayLimit } from '../src/chat-area.js'
import { roomAt, galleryPoint } from '../src/town.js'
import { canChoose, programAt, snapshot, venues } from '../src/venue-program.js'

function clean(value, limit) {
  if (typeof value !== 'string') return ''
  const text = value
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Cf}]/gu, '')
    .trim()
  if (
    Array.from(text).length > limit ||
    /死ね|殺す|しねよ|ころすぞ/.test(text.normalize('NFKC').replace(/\s/g, ''))
  )
    return ''
  return text
}
const person = ({ id, name }) => ({ id, name })

export class Town extends DurableObject {
  live = new RoomLive(this)
  matches = new Matches(this)
  shogi = new Matches(this, shogiRules)
  cards = new Cards(this)
  bowling = new Bowling(this, this.ctx.storage.kv)
  easel = new Easel(this, this.ctx.storage.kv)
  desk = new Desk(this, this.ctx.storage.kv)
  dome = new Dome(this, this.ctx.storage.kv)
  hideout = new Hideout(this)
  karaoke = new Karaoke(this, this.ctx.storage.kv)
  booth = new DjBooth(this, this.ctx.storage.kv)
  // The last lines in full, for a report (say.js).
  lines = new Map()
  bikes = new Bikes(this, this.ctx.storage.kv)
  // The room nobody hears of (keep.js). Whoever is in there is none of members().
  keep = new Keep(this, this.ctx.storage.kv)
  guard = new Guard(this, this.ctx.storage.kv)
  herald = new Herald(this)
  programs = {}

  constructor(ctx, env) {
    super(ctx, env)
    this.words = new Interpreter(this, ctx.storage.kv, env?.AI)
    this.departure = ctx.storage.kv.get('departure') ?? 0
    this.wall = new NoticeWall(ctx.storage)
    ctx.blockConcurrencyWhile(async () => {
      await this.wall.load()
      try {
        this.programs = (await ctx.storage.get('music')) ?? {}
      } catch {
        // The default UTC programmes still work if storage is unavailable.
      }
    })
  }
  get bank() { return this.purses ??= new Bank(this, shelf(this.ctx.storage), undefined, this.env.KEEPER) }
  startVoyage(departure) {
    this.ctx.storage.kv.put('departure', departure)
    this.departure = departure
  }
  musicState(sent) {
    const now = Date.now()
    return {
      now, departure: this.departure, sent: Number.isSafeInteger(sent) ? sent : undefined,
      programs: Object.fromEntries(Object.keys(venues).map(v => [v, snapshot(v, now, this.programs[v])])),
    }
  }

  async fetch(request) {
    if (new URL(request.url).pathname === '/weather') {
      this.weather ??= new TokyoCache(this.ctx.storage)
      return this.weather.response()
    }
    // What was added to the list of what is new, also for whoever has not come in yet.
    if (new URL(request.url).pathname === '/news') return new Response(JSON.stringify({ news: this.herald.news }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' } })
    const [client, ws] = Object.values(new WebSocketPair())
    const full = this.clients().filter((w) => !w.deserializeAttachment().veil).length >= 32
    // The keeper comes in also when the town is full. Whoever else gets one of these few is told so as soon
    // as they give their name.
    if (full && this.clients().filter((w) => w.deserializeAttachment().spare).length >= 8) {
      ws.accept()
      ws.close(4001, 'full')
    } else {
      // Only to notice many new purses from one place, and the line of somebody who was banned; it is
      // never written down as it is.
      const from = (request.headers.get('CF-Connecting-IP') ?? '').split(':').slice(0, 4).join(':')
      const line = await this.guard.arriving(from, Date.now())
      this.ctx.acceptWebSocket(ws)
      ws.serializeAttachment({ expires: Date.now() + 12000, from, line, spare: full || undefined })
      const alarm = await this.ctx.storage.getAlarm()
      if (!alarm || alarm > Date.now() + 15000) await this.ctx.storage.setAlarm(Date.now() + 15000)
    }
    return new Response(null, { status: 101, webSocket: client })
  }
  clients() {
    return this.ctx.getWebSockets().filter((ws) => ws.readyState === 1 && ws.deserializeAttachment()?.expires)
  }
  // Everybody who can be seen. Whatever is told about the visitors is told about these.
  members() {
    return this.clients().filter((ws) => { const m = ws.deserializeAttachment(); return m.id && !m.veil })
  }
  // And those who cannot: they hear the town, the town does not hear of them.
  everyone() {
    return this.clients().filter((ws) => ws.deserializeAttachment().id)
  }
  clean(text, limit = sayLimit) { return clean(text, limit) }
  broadcast(event, except, only) {
    const data = JSON.stringify(event)
    for (const peer of this.everyone()) {
      if (peer === except || only && !only(peer.deserializeAttachment())) continue
      try {
        peer.send(data)
      } catch {
        this.remove(peer, 1011)
      }
    }
  }
  remove(ws, code) {
    const member = ws.deserializeAttachment()
    if (!member?.expires) return
    if (member.veil) {
      if (member.purse) this.bank.leave(ws, member, Date.now())
      ws.serializeAttachment(null)
      if (code) ws.close(code, 'ended')
      return this.keep.left(member)
    }
    if (member.id) {
      this.matches.leave(ws,member)
      this.shogi.leave(ws,member)
      this.cards.leave(member)
      this.bowling.leave(member)
      if (member.purse) this.bank.leave(ws,member,Date.now())
    }
    this.live.close(ws, member, true)
    ws.serializeAttachment(null)
    if (member.id) {
      release(member.id, this.members())
      this.lines.delete(member.id)
      this.broadcast({ type: 'left', id: member.id })
      this.guard.gone(member, Date.now())
      this.keep.tell()
    }
    if (member.id && member.box) this.karaoke.left(Date.now())
    if (member.id && member.atBooth) this.booth.left(member, Date.now())
    if (code) ws.close(code, 'ended')
  }
  webSocketClose(ws) {
    this.remove(ws)
  }
  webSocketError(ws) {
    this.remove(ws, 1011)
  }

  // What somebody who has just come in has to know. `keep` only for whoever comes into that room.
  welcome(ws, state, msg, now, keep) {
    const veiled = !!state.veil, self = person(state)
    const peers = (veiled ? this.everyone() : this.members()).filter((w) => w !== ws).map((w) => w.deserializeAttachment())
      .map((m) => m.veil ? { ...person(m), in: m.veil.role } : person(m))
    const places = veiled ? { ...this.live.places(), ...Object.fromEntries(this.keep.insiders().map((w) => [w.deserializeAttachment().id, keepRoom])) } : this.live.places()
    ws.send(JSON.stringify({ type: 'welcome', self, peers, keep, areas: true, bank: true, cards: true, bowling: true, easel: true, desk: true, dome: true, hideout: true, karaoke: true, booth: true, say: sayLimit, reply: true, tongue: this.words.ready || undefined, bikes: this.bikes.all(state, now), places, pianoUntil:this.pianoUntil, notes:this.wall.snapshot(now), town: this.herald.state(now),
      match:this.matches.find()?.match ?? null, shogi:this.shogi.find()?.match ?? null, ...this.musicState(msg.sent) }))
    for (const peer of veiled ? this.everyone() : this.members()) {
      const pose = peer.deserializeAttachment().pose
      if (pose) ws.send(JSON.stringify(pose))
    }
  }
  async alarm() {
    const now = Date.now()
    for (const ws of this.ctx.getWebSockets()) {
      const member = ws.deserializeAttachment()
      if (member?.expires <= now) this.remove(ws, 4002)
    }
    this.keep.tidy(now)
    await this.live.alarm(now)
    this.matches.expire(now)
    this.shogi.expire(now)
    this.cards.wake()
    this.bowling.wake()
    this.purses?.flush(now)
    this.bikes.flush(now)
    this.guard.tidy(now)
    this.herald.tidy(now)
    const expiry = Math.min(await this.wall.expire(now) ?? Infinity, this.easel.expire(now) ?? Infinity)
    const next = Math.min(this.clients().length ? now + 30000 : Infinity,
      expiry, Math.max(now + 1000, Math.min(this.keep.next(), this.guard.next(), this.herald.next(now))))
    if (Number.isFinite(next)) await this.ctx.storage.setAlarm(next)
  }
  async webSocketMessage(ws, raw) {
    const state = ws.deserializeAttachment()
    if (!state?.expires) return
    const now = Date.now()
    if (typeof raw !== 'string' || raw.length > 16384 || new TextEncoder().encode(raw).length > 16384)
      return this.remove(ws, 1008)
    if (!state.window || now - state.window >= 10000) {
      Object.assign(state, { window: now, packets: 0, posts: 0, signals: 0, poses: 0, music: 0, tableActions: 0, bank: 0, mixes: 0 })
    }
    // A host can negotiate with twenty peers at once. Limit trickle batches
    // independently of chat so a failed media connection cannot evict a user.
    if (++state.packets > 480) return this.remove(ws, 1008)
    ws.serializeAttachment(state)
    let msg
    try {
      msg = JSON.parse(raw)
    } catch {
      return this.remove(ws, 1008)
    }
    const notice = (text) => ws.send(JSON.stringify({ type: 'notice', text,
      music: msg?.type === 'music' || undefined, drink: msg?.type === 'drink' || undefined }))
    // A report goes the usual way, because it is about somebody in the town.
    if (state.veil && msg?.type !== 'report') return this.keep.hear(ws, state, msg, now, raw, notice)
    if (state.id && msg?.type === 'keep') return raw.length > 128 ? undefined : this.keep.decline(state, msg)
    if (state.id && (msg?.type === 'match' || msg?.type === 'shogi')) {
      const table = msg.type === 'shogi' ? this.shogi : this.matches
      state.tableActions = (state.tableActions || 0)+1
      ws.serializeAttachment(state)
      if (raw.length > 256 || state.tableActions>24)
        return ws.send(JSON.stringify({type:msg.type+'Error',text:'少し間を空けてください'}))
      return table.handle(ws,state,msg,now)
    }
    if (state.id && msg?.type === 'cards') {
      state.tableActions = (state.tableActions || 0) + 1
      ws.serializeAttachment(state)
      if (raw.length > 384 || state.tableActions > 40) return
      return this.cards.handle(ws, state, msg)
    }
    if (state.id && msg?.type === 'bowling') {
      state.tableActions = (state.tableActions || 0) + 1
      ws.serializeAttachment(state)
      if (raw.length > 192 || state.tableActions > 40) return
      return this.bowling.handle(ws, state, msg)
    }
    if (state.id && msg?.type === 'easel') {
      state.tableActions = (state.tableActions || 0) + 1
      ws.serializeAttachment(state)
      if (state.tableActions > 40) return
      return this.easel.handle(ws, state, msg, now)
    }
    if (state.id && msg?.type === 'desk') {
      state.tableActions = (state.tableActions || 0) + 1
      ws.serializeAttachment(state)
      if (raw.length > 1024 || state.tableActions > 24) return
      return this.desk.handle(ws, state, msg, now)
    }
    if (state.id && msg?.type === 'dome') {
      state.tableActions = (state.tableActions || 0) + 1
      ws.serializeAttachment(state)
      if (raw.length > 64 || state.tableActions > 24) return
      return this.dome.handle(ws, state, msg, now)
    }
    if (state.id && msg?.type === 'hideout') {
      state.tableActions = (state.tableActions || 0) + 1
      ws.serializeAttachment(state)
      if (raw.length > 64 || state.tableActions > 24) return
      return this.hideout.handle(ws, state, msg, now)
    }
    if (state.id && msg?.type === 'karaoke') {
      state.tableActions = (state.tableActions || 0) + 1
      ws.serializeAttachment(state)
      if (raw.length > 160 || state.tableActions > 40) return
      return this.karaoke.handle(ws, state, msg, now)
    }
    if (state.id && msg?.type === 'bikes') {
      state.tableActions = (state.tableActions || 0) + 1
      ws.serializeAttachment(state)
      if (raw.length > 160 || state.tableActions > 40) return
      return this.bikes.handle(ws, state, msg, now)
    }
    if (state.id && msg?.type === 'tongue') {
      state.tableActions = (state.tableActions || 0) + 1
      ws.serializeAttachment(state)
      if (raw.length > 64 || state.tableActions > 24) return
      return this.words.listen(ws, state, msg.to)
    }
    // Turning records means many small packets: five a second, each with a few moves in it.
    if (state.id && msg?.type === 'booth') {
      state.mixes = (state.mixes || 0) + 1
      ws.serializeAttachment(state)
      if (raw.length > 8192 || state.mixes > 110) return
      return this.booth.handle(ws, state, msg, now)
    }
    if (state.id && msg?.type === 'notes') {
      if (raw.length > 512) return
      if (now < state.nextNote) return ws.send(JSON.stringify({type:'notes',
        ...this.wall.snapshot(now),error:'少し間を空けてください'}))
      state.nextNote = now + 500
      state.writer ??= state.id
      ws.serializeAttachment(state)
      const about = msg.act === 'report' && this.wall.entries.find(n => n.id === msg.id)
      const error = msg.act === 'post' && this.guard.stop(state, now) || await this.wall.change(state,msg,now)
      if (!error) this.broadcast({type:'notes', ...this.wall.snapshot(now)},ws)
      if (!error && about) await this.guard.report(state, { id: about.author, name: about.name, writer: about.writer }, about.text, now, 'note').catch(() => {})
      if (ws.readyState === 1) ws.send(JSON.stringify({type:'notes', ...this.wall.snapshot(now),
        reply:msg.act, id:msg.id, error}))
      return
    }
    if (state.id && msg?.type === 'bank') {
      state.bank = (state.bank || 0) + 1
      ws.serializeAttachment(state)
      if (state.bank > 90) return this.remove(ws, 1008)
      return this.bank.handle(ws, state, msg, now, raw.length)
    }
    if (state.id && msg?.type === 'gesture') {
      if (!state.pose || !validGesture(msg.kind) || now < state.nextGesture || raw.length > 96) return
      state.nextGesture = now + cooldown * 1000
      ws.serializeAttachment(state)
      this.broadcast({ type: 'gesture', id: state.id, kind: msg.kind }, ws)
      return
    }
    if (state.id && msg?.type === 'drink' && raw.length < 128) {
      if (now < state.shareCheck) return
      state.shareCheck = now + 500
      ws.serializeAttachment(state)
      return share(ws, state, msg, now, this.members(), notice)
    }
    if (state.id && msg?.type === 'tandem' && raw.length < 128) {
      state.tableActions = (state.tableActions || 0) + 1
      ws.serializeAttachment(state)
      if (state.tableActions > 40) return
      return tandem(ws, state, msg, now, this.members(), (pose, except) => this.broadcast(pose, except))
    }
    if (state.id && msg?.type === 'attraction' && raw.length <= 96)
      return attraction(this, ws, state, msg.op, now, msg.track)
    if (state.id && msg?.type === 'cruise' && raw.length <= 96)
      return ferry(this, ws, state, msg.op, now)
    if (state.id && msg?.type === 'pose') {
      if (++state.poses > 46) return this.remove(ws, 1008)
      ws.serializeAttachment(state)
      const { x, z, dir, action, avatar, move, seat, outfit } = msg
      const plan=boundsFor(state.room)
      if (aboard(state.pose?.ticket, this.departure, now) || active(state.pose?.activity, now)) return
      if (raw.length > 256 || (outfit !== undefined && !validOutfit(outfit))) return
      if (
        !state.room ||
        ![x, z, dir].every(Number.isFinite) ||
        Math.abs(x) > 80 ||
        z < -110 ||
        z > 120 || // the point of the hotel
        Math.abs(dir) > 100 ||
        (state.room.startsWith('door')
          ? !(plan?.i === balcony.room && onBalcony(balcony,x,z)) &&
            (Math.abs(x) > (plan?.w ?? 13)/2 || (Math.abs(z + 90) > (plan?.d ?? 12)/2 && !inPassage(stationGate[plan?.i],x,z)))
          : roomAt(x, z) !== state.room) ||
        !Number.isInteger(avatar) ||
        !characters[avatar] ||
        !Number.isInteger(move) ||
        !moves[move] ||
        !Number.isInteger(seat) ||
        seat < -1 ||
        seat > 1000 ||
        !['idle', 'walk', 'dance', 'sit'].includes(action)
      )
        return
      const pose = { type: 'pose', id: state.id, room: state.room, x, z, dir, action, avatar, move, seat, outfit }
      if (msg.swim !== undefined) {
        pose.swim=msg.swim
        if (!wetPose(pose))return
      }
      if (state.room==='sea' && seat===-1 && [1,2,3].includes(msg.gear) &&
          (!pose.swim || pose.swim===1) && (msg.gear!==2 || pose.swim===1)) pose.gear=msg.gear
      if (msg.gallery === true) {
        const point = galleryPoint(dir)
        if (state.room !== 'island' || action !== 'idle' || seat !== -1 ||
          Math.hypot(point.x-x, point.z-z) > .03) return
        pose.gallery = true
      }
      if (visibleOrder(state.room,pose.swim,msg.dish,msg.left)) {
        pose.dish=msg.dish
        pose.left=msg.left
      }
      if ([1,2,3].includes(msg.tipsy)) pose.tipsy=msg.tipsy
      if (readRod(msg.rod) && !pose.swim && !pose.gallery && canFish(pose)) pose.rod = msg.rod
      if (msg.bike !== undefined) Object.assign(pose, readBike(msg, pose))
      const front = seatBehind(state, msg, this.members(), now)
      if (front) pose.behind = front
      if (isLong(state.pose?.bike) && !isLong(pose.bike)) release(state.id, this.members())
      if (state.pose?.bike && !pose.bike) this.bikes.ended(state, state.pose, now)
      // Only the town says who its keeper is. The suit is an extra word, never the number of a
      // character: a page that was opened before there was one goes on showing the usual figure.
      // Without the suit the keeper goes about like everybody, and nothing here tells the others.
      if (msg.robe === true && this.bank.isWarden(state)) pose.warden = pose.robe = true
      const roast = this.bank.roasting(state, pose, now)
      if (roast) pose.roast = roast
      if (isDrink(msg.drink)) {
        pose.drink = msg.drink
        pose.sips = [1,2,3].includes(msg.sips) ? msg.sips : 0
      }
      if (state.offer && (state.offer.kind !== pose.drink || state.pose?.room !== state.room)) delete state.offer
      state.pose = pose
      ws.serializeAttachment(state)
      this.broadcast(pose, ws)
      return
    }
    if (state.id && msg?.type === 'live') {
      if (msg.op === 'room' && msg.room !== state.room && (aboard(state.pose?.ticket, this.departure, now) || active(state.pose?.activity, now))) return
      if (++state.signals > (state.casting ? 360 : 64)) {
        ws.serializeAttachment(state)
        return
      }
      ws.serializeAttachment(state)
      const stop = msg.op === 'start' && this.guard.stop(state, now)
      if (stop) {
        notice(stop)
        return ws.send(JSON.stringify({ type: 'live', op: 'error', reason: 'rate' }))
      }
      this.live.handle(ws, state, msg, now)
      if (msg.op === 'room') {
        this.cards.moved(ws)
        this.bowling.moved(ws)
        this.easel.moved(ws, now)
        this.dome.moved(ws, now)
        this.hideout.moved(ws, now)
        this.karaoke.moved(ws, now)
        this.booth.moved(ws, now)
      }
      return
    }
    if (state.id && msg?.type === 'music') {
      state.music = (state.music || 0) + 1
      ws.serializeAttachment(state)
      if (raw.length > 256 || state.music > 12) return
      const { venue } = msg
      if (!canChoose(state.room, venue)) return notice('会場に移動してから選曲してください')
      if (now - (state.chosenAt ?? 0) < 750) return notice('少し間を空けて選曲してください')
      const program = programAt(venue, now, this.programs[venue], msg)
      if (!program) return notice('この曲は選べません')
      state.chosenAt = now
      ws.serializeAttachment(state)
      const updated = { ...this.programs, [venue]: program }
      try {
        await this.ctx.storage.put('music', updated)
      } catch {
        return notice('選曲を保存できないため、現在の曲を続けます')
      }
      this.programs = updated
      // Both venues fade into adjacent streets. Include listeners outside
      // the room, but never send local preferences or player identifiers.
      this.broadcast({ type: 'music', programs: { [venue]: snapshot(venue, now, program) } })
      return
    }
    if (raw.length > 512 || state.packets - state.signals - state.poses - (state.music || 0) - (state.tableActions || 0) - (state.bank || 0) - (state.mixes || 0) > 12)
      return this.remove(ws, 1008)
    if (!state.id) {
      const name = clean(msg?.name, 12)
      if (msg?.type !== 'join' || !name) return this.remove(ws, 4003)
      if (msg.keep !== undefined) return this.keep.join(ws, msg, name)
      if (state.spare) return this.remove(ws, 4001)
      const writer = typeof msg.writer === 'string' && /^[0-9a-f-]{36}$/.test(msg.writer) ? msg.writer : undefined
      if (this.guard.turn(ws, { writer, line: state.line, from: state.from }, now)) return
      if (this.herald.closed(now)) {
        if (await this.herald.refuse(ws, msg, now)) return
        // They may have gone, or asked twice, while the key was looked at.
        const still = ws.deserializeAttachment()
        if (!still?.expires || still.id) return
      }
      const peers = this.members().map((peer) => person(peer.deserializeAttachment()))
      const taken = new Set(peers.map((p) => p.name.normalize('NFKC').toLowerCase()))
      let unique = name
      for (let i = 2; taken.has(unique.normalize('NFKC').toLowerCase()); i++) unique = name + '・' + i
      Object.assign(state, { id: crypto.randomUUID(), name: unique, expires: now + 90000, since: now })
      state.writer = writer ?? state.id
      ws.serializeAttachment(state)
      this.welcome(ws, state, msg, now)
      this.broadcast({ type: 'joined', peer: person(state) }, ws)
      this.keep.tell()
      return
    }
    if (msg?.type === 'ping') {
      state.expires = now + 90000
      ws.serializeAttachment(state)
      return ws.send(JSON.stringify({ type: 'pong', ...this.musicState(msg.sent) }))
    }
    if (msg?.type === 'leave') return this.remove(ws, 1000)
    if (msg?.type === 'report') {
      if (state.reportAt && now - state.reportAt < 30000) return notice('通報は30秒空けてください')
      const author = this.members()
        .map((w) => w.deserializeAttachment())
        .find((m) => m.id === msg.id)
      const post = author?.recent?.find((p) => p.key === msg.key)
      if (!post || author.id === state.id) return notice('この発言の通報期限が過ぎました')
      state.reportAt = now
      ws.serializeAttachment(state)
      await this.guard.report(state, author, this.lines.get(author.id)?.get(post.key) ?? post.text, now)
      return notice('発言を通報しました')
    }
    if (msg?.type !== 'say') return this.remove(ws, 1008)
    const text = clean(msg.text, sayLimit)
    if (!text) return notice('内容を確認して' + sayLimit + '文字以内で送ってください')
    const stop = this.guard.stop(state, now, text)
    return stop ? notice(stop) : say(this, ws, state, msg, text, notice)
  }
}
