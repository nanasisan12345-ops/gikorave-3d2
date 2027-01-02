// What the keeper, and whoever was appointed, says to the whole town and does with it: notices, the list of
// what is new, the weather and the hour, fireworks, and closing the town for a while. Nothing that is sent
// from here says who did it, or from where; that stands in the record of the room (keep.js) only.
//
// Everything has an end that is written down with it and is looked at by the clock, so that a sleep of the
// server, or nobody being there, changes nothing. The town can not be closed without an end.
import { patterns } from '../src/almanac.js'
import { weatherTypes } from '../src/climate.js'
import { fireCounts, fireEnd, fireGap, fireWaits, lineLimit, lineLimitEn, linesInNews, mixed, newsMost, noteKinds, noteLimit, noteLimitEn, noteMost, noteSpans, shutSpans, shutWaits, skySpans, titleLimit, titleLimitEn } from '../src/herald.js'
import { tongueOf } from '../src/tongues.js'
import { digest } from './bank.js'
import { allowance } from './interpret.js'

const minute = 60000
const runs = (v, now) => !!v && (v.until === null || v.until > now)
const short = text => [...text].slice(0, 60).join('')
const day = now => new Date(now + 9 * 3600000).toISOString().slice(0, 10)
const isDay = v => typeof v === 'string' && /^20\d\d-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v)
const isBuilt = id => /^b\d{1,3}$/.test(id)

export class Herald {
  constructor(town) { this.town = town }
  get keep() { return this.town.keep }
  one(name) { return this.keep.list(name)[0] }
  get notes() { return this.keep.list('townNotes') }
  get news() { return this.keep.list('townNews') }
  closed(now) { const shut = this.one('townShut'); return !!shut && shut.at <= now && shut.until > now }

  // What everybody may know, and has to, to see the same town.
  state(now) {
    const sky = this.one('townSky'), fire = this.one('townFire'), shut = this.one('townShut')
    return {
      now, notes: this.notes.filter(n => runs(n, now)).map(({ id, kind, ja, en, until }) => ({ id, kind, ja, en, until })),
      sky: runs(sky, now) ? { weather: sky.weather, period: sky.period, until: sky.until } : undefined,
      fire: fire && fireEnd(fire) > now ? { at: fire.at, shapes: fire.shapes } : undefined,
      shut: shut?.until > now ? { at: shut.at, until: shut.until } : undefined,
    }
  }
  tell(now = Date.now()) { this.town.broadcast({ type: 'town', ...this.state(now) }) }
  // The clock of the server looks in every half minute; some things want it on the minute.
  async soon(at) {
    const { storage } = this.town.ctx, next = await storage.getAlarm()
    if (!next || next > at) await storage.setAlarm(at)
  }
  put(lists, state, act, more, now) { this.keep.save({ ...lists, keepLog: this.keep.logged(state, act, more, now) }) }

  // ---- By the clock.
  tidy(now) {
    if (this.closed(now)) this.clear(now)
    const over = {}, fire = this.one('townFire'), notes = this.notes.filter(n => runs(n, now))
    if (notes.length < this.notes.length) over.townNotes = notes
    if (this.one('townSky') && !runs(this.one('townSky'), now)) over.townSky = []
    if (fire && fireEnd(fire) <= now) over.townFire = []
    if (this.one('townShut')?.until <= now) over.townShut = []
    if (!Object.keys(over).length) return
    try { this.keep.save(over) } catch { return }
    this.tell(now)
  }
  next(now) {
    const sky = this.one('townSky'), fire = this.one('townFire'), shut = this.one('townShut')
    return Math.min(...[...this.notes.map(n => n.until), sky?.until, fire && fireEnd(fire), shut?.at, shut?.until].filter(at => at > now), Infinity)
  }

  // ---- Closed for a while.
  // Out go all but those who may come into the room; whoever sits in there stays.
  clear(now) { for (const ws of this.town.members()) if (!this.town.guard.trusted(ws.deserializeAttachment())) this.out(ws, now) }
  out(ws, now) {
    try { ws.send(JSON.stringify({ type: 'guard', act: 'shut', rest: this.one('townShut').until - now })) } catch {}
    this.town.remove(ws, 4009)
  }
  // At the gate. The keeper and those appointed show their key, once they are asked; nobody else gets in.
  async refuse(ws, msg, now) {
    if (typeof msg.pass === 'string' && /^[0-9a-f]{64}$/.test(msg.pass)) {
      const purse = this.town.bank.glance(await digest(msg.pass))
      if (purse && (purse.keeper || this.keep.isStaff(purse.id))) return false
    }
    if (!this.closed(now)) return false
    this.out(ws, now)
    return true
  }

  // ---- On the computer in the keeper's room.
  handles = new Set(['note', 'unnote', 'news', 'newsput', 'newsdrop', 'newsback', 'draft', 'sky', 'unsky', 'fire', 'unfire', 'shut', 'open', 'uncast'])
  // These carry more than a few words.
  long = new Set(['note', 'newsput', 'newsdrop', 'draft'])
  act(ws, state, msg, now, no) {
    const done = () => { this.keep.send(ws, { act: 'done', what: msg.act }); this.tell(now) }
    switch (msg.act) {
      case 'note': return this.note(state, msg, now, no) && done()
      case 'unnote': {
        const one = this.notes.find(n => n.id === msg.id)
        if (!one) return
        this.put({ townNotes: this.notes.filter(n => n !== one) }, state, 'unnote', { text: short(one.ja) }, now)
        return done()
      }
      case 'news': return this.keep.send(ws, this.list())
      case 'newsput': return this.write(state, msg, now, no) && this.listed(ws, msg.act)
      case 'newsdrop': case 'newsback': return this.drop(state, msg, now) && this.listed(ws, msg.act)
      case 'draft': return this.draft(ws, state, msg, now, no).catch(() => no('英語の下書きを作れませんでした。英語は自分でも書けます'))
      case 'sky': return this.sky(state, msg, now, no) && done()
      case 'unsky':
        if (!this.one('townSky')) return
        this.put({ townSky: [] }, state, 'unsky', {}, now)
        return done()
      case 'fire': return this.fire(state, msg, now, no) && done()
      case 'unfire': {
        const fire = this.one('townFire')
        if (!fire) return
        this.put({ townFire: [], townNotes: this.notes.filter(n => n.id !== fire.note) }, state, 'unfire', {}, now)
        return done()
      }
      case 'shut': return this.shut(state, msg, now, no) && done()
      case 'open':
        if (!this.one('townShut')) return
        this.put({ townShut: [] }, state, 'open', {}, now)
        return done()
      case 'uncast': return this.uncast(state, msg, now, no)
    }
  }
  note(state, { kind, ja, en, span }, now, no) {
    if (!noteKinds.includes(kind) || !noteSpans.includes(span)) return
    const text = this.town.clean(ja, noteLimit), abroad = this.town.clean(en ?? '', noteLimitEn)
    if (!text) return no('内容を確認して' + noteLimit + '文字以内で書いてください')
    if (en && !abroad) return no('英語の文を確認してください')
    if (this.notes.length >= noteMost) return no('一度に出せるお知らせは' + noteMost + '件までです。前のものを消してください')
    const one = { id: crypto.randomUUID(), kind, ja: text, en: abroad || undefined, until: now + span * minute }
    this.put({ townNotes: [...this.notes, one] }, state, 'note', { text: short(text), kind, span }, now)
    return true
  }
  sky(state, { weather, period, span }, now, no) {
    if (!skySpans.includes(span) || weather !== undefined && !(typeof weather === 'string' && Object.hasOwn(weatherTypes, weather)) || period !== undefined && ![0, 1, 2, 3].includes(period)) return
    if (weather === undefined && period === undefined) return no('天気か時間を選んでください')
    this.put({ townSky: [{ weather, period, until: span ? now + span * minute : null }] }, state, 'sky', { weather, period, span }, now)
    return true
  }
  fire(state, { shape, count, wait, tell }, now, no) {
    if (!(shape === mixed || Number.isInteger(shape) && patterns[shape]) || !fireCounts.includes(count) || !fireWaits.includes(wait)) return
    if (this.one('townFire')) return no('もう花火の予定があります。取りやめてから選び直してください')
    const first = Math.floor(now / 1000) % patterns.length
    const fire = { at: now + wait * 1000, shapes: Array.from({ length: count }, (_, i) => shape === mixed ? (first + i) % patterns.length : shape) }
    let notes = this.notes
    if (tell === true) {
      fire.note = crypto.randomUUID()
      notes = [...notes, { id: fire.note, kind: 'plain', ja: 'もうすぐ海で花火が上がります。浜や高台からどうぞ', en: 'Fireworks over the sea are about to start. Watch from the beach or the hill', until: fire.at + count * fireGap }]
    }
    this.put({ townFire: [fire], townNotes: notes }, state, 'fire', { shape, count }, now)
    return true
  }
  shut(state, { wait, span }, now, no) {
    if (!shutWaits.includes(wait) || !shutSpans.includes(span)) return
    if (this.one('townShut')) return no('もうメンテナンスの予定があります。取りやめてから選び直してください')
    const at = now + wait * minute
    this.put({ townShut: [{ at, until: at + span * minute }] }, state, 'shut', { span }, now)
    this.soon(at).catch(() => {})
    return true
  }
  uncast(state, { id }, now, no) {
    const ws = this.town.members().find(w => w.deserializeAttachment().id === id), m = ws?.deserializeAttachment()
    if (!m?.casting) return no('その人は、いま配信していません')
    this.keep.note(state, 'uncast', { name: m.name }, now)
    this.town.live.endCast(ws, m)
    this.town.live.status()
    this.town.guard.note(ws, '管理人が、あなたの配信を終わらせました')
    this.keep.tell()
  }

  // ---- What is new. The list that comes with the page (updates.js) stays as it is; here is what was added
  // to it and what was written anew. `b7`: the seventh of those that came with the page.
  list() { return { act: 'news', news: this.news } }
  listed(ws, what) {
    this.keep.send(ws, { act: 'done', what })
    this.keep.whisper({ type: 'keep', ...this.list() }, undefined, m => m.veil.role !== 'guest')
  }
  text(v, title, line) {
    if (!Array.isArray(v) || !Array.isArray(v[1]) || v[1].length > linesInNews) return
    const head = this.town.clean(v[0], title), lines = v[1].map(l => this.town.clean(l, line))
    return head && lines.every(Boolean) ? [head, lines] : undefined
  }
  write(state, { id, date, ja, en }, now, no) {
    const own = typeof id === 'string' && id.length < 40 ? id : undefined, before = this.news.find(n => n.id === own)
    if (own && !before && !isBuilt(own)) return no('この更新情報は、もうありません')
    if (!isDay(date) || date > day(now + 86400000)) return no('日付を確認してください')
    const text = this.text(ja, titleLimit, lineLimit), abroad = en === undefined ? undefined : this.text(en, titleLimitEn, lineLimitEn)
    if (!text) return no('題は' + titleLimit + '文字、1行は' + lineLimit + '文字、行は' + linesInNews + '行までで書いてください')
    if (en !== undefined && !abroad) return no('英語の文を確認してください')
    if (!before && this.news.length >= newsMost) return no('足したり直したりできるのは' + newsMost + '件までです')
    const one = { id: own ?? crypto.randomUUID(), date, ja: text, en: abroad }
    this.put({ townNews: before ? this.news.map(n => n === before ? one : n) : [...this.news, one] }, state, own ? 'renews' : 'news', { text: short(text[0]) }, now)
    return true
  }
  // One that came with the page can only be hidden, and shown again as it was.
  drop(state, { act, id, title }, now) {
    if (typeof id !== 'string') return
    const built = isBuilt(id), before = this.news.find(n => n.id === id), text = short(before?.ja?.[0] ?? this.town.clean(title, titleLimitEn))
    if (act === 'newsback' ? !built || !before : !built && !before || !before && this.news.length >= newsMost) return
    const rest = this.news.filter(n => n !== before)
    this.put({ townNews: act === 'newsdrop' && built ? [...rest, { id, gone: true }] : rest }, state, act === 'newsback' ? 'backnews' : 'unnews', { text }, now)
    return true
  }
  // A first English for what was written, to be looked over before it goes out.
  async draft(ws, state, { lines, what }, now, no) {
    const { words } = this.town
    if (!Array.isArray(lines) || !lines.length || lines.length > linesInNews + 1 || !['note', 'news'].includes(what)) return
    const said = lines.map(l => this.town.clean(l, noteLimit))
    if (!said.every(Boolean)) return no('先に日本語を書いてください')
    if (!words.ready) return no('いまは自動翻訳を使えません。英語は自分でも書けます')
    const full = () => words.used(now) >= allowance
    const made = full() ? [] : await Promise.all(said.map(t => tongueOf(t) === 'ja' ? words.translate('desk' + state.id, t, 'en', now, true) : t))
    if (!ws.deserializeAttachment()?.veil) return
    if (!made.length || !made.every(Boolean)) return no(full() ? '今日の自動翻訳はここまでです。英語は自分でも書けます' : '英語の下書きを作れませんでした。英語は自分でも書けます')
    this.keep.send(ws, { act: 'drafted', what, lines: made })
  }
}
