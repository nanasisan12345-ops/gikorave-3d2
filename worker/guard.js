// Peace in the town: reports, and those whom the keeper has silenced, sent out or banned.
//
// Somebody is known again by the mark of their device (the page keeps it, and can lose it), by their purse,
// and by the fingerprint of their line to the internet. The first two are as good as the person: with one of
// them a ban holds, whatever the name. A line is shared by a family, or by half a city on their phones, so it
// alone never shuts anybody out: what they say waits until the keeper has looked at it.
// The address itself is never written down, only its fingerprint, and that only while a ban or a report needs it.
import { day, devicesMost, kickFor, leftFor, leftMost, lineFor, linesMost, marksMost, banSpans, memoMost, muteSpans, reportFor, reportsKept, restText } from '../src/guard.js'
import { digest } from './bank.js'

const waiting = '発言は、管理人の確認待ちです。確認がすむと話せるようになります'
const running = (m, now) => m.until === null || m.until > now
const without = (list, old) => list.filter(v => v !== old)
const add = (list, v, most) => v && !list.includes(v) ? [...list, v].slice(-most) : list

export class Guard {
  // `left` and `held` are only in memory: who went a moment ago, and what somebody wanted to say while they wait.
  constructor(town, kv) { Object.assign(this, { town, kv, left: [], held: new Map() }) }
  get keep() { return this.town.keep }
  get marks() { return this.keep.list('guardMarks') }
  // Reports from before this was written have no number of their own.
  get reports() { return this.keep.list('reports').map(r => r.id ? r : { ...r, id: r.at + '-' + r.author.id }) }

  // ---- Who somebody is.
  async line(from) {
    if (!from) return
    let salt = this.kv.get('guardSalt')
    if (!salt) this.kv.put('guardSalt', salt = crypto.randomUUID() + crypto.randomUUID())
    return (await digest(salt + from)).slice(0, 24)
  }
  // For a new connection: nothing is worked out as long as nobody is banned.
  arriving(from, now) { return this.marks.some(m => m.kind === 'ban' && running(m, now)) ? this.line(from) : undefined }
  same(m, { writer, purse }) { return !!writer && m.devices.includes(writer) || !!purse && m.purses.includes(purse) }
  barred(who, now) { return this.marks.find(m => m.kind !== 'mute' && running(m, now) && this.same(m, who)) }
  muted(who, now) { return this.marks.find(m => m.kind === 'mute' && running(m, now) && this.same(m, who)) }
  // Only the same line as somebody who was banned.
  doubtful(who, now) {
    if (!who.line || this.trusted(who)) return
    return this.marks.find(m => m.kind === 'ban' && running(m, now) && m.lines.some(l => l.h === who.line && l.until > now) && !m.passed.includes(who.writer) && !(who.purse && m.passed.includes(who.purse)))
  }
  trusted(who) { return this.town.bank.isWarden(who) || this.keep.isStaff(who.purse) }

  // ---- At the gate.
  // True when somebody was turned away. What is new about them is remembered, so that the ban goes with them.
  turn(ws, state, now) {
    const mark = this.barred(state, now)
    if (!mark || state.purse && this.trusted(state)) return false
    this.learn(mark, state, now)
    this.out(ws, mark, now)
    return true
  }
  out(ws, mark, now) {
    try { ws.send(JSON.stringify({ type: 'guard', act: mark.kind, rest: mark.until === null ? undefined : mark.until - now })) } catch {}
    this.town.remove(ws, 4008)
  }
  learn(mark, { writer, purse, line, from }, now) {
    const devices = add(mark.devices, writer, devicesMost), purses = add(mark.purses, purse, devicesMost)
    let { lines } = mark
    if (mark.kind === 'ban' && line && !(lines.find(l => l.h === line)?.until > now + lineFor - day)) lines = [...lines.filter(l => l.h !== line), { h: line, until: now + lineFor }].slice(-linesMost)
    if (devices === mark.devices && purses === mark.purses && lines === mark.lines) return
    try { this.keep.save({ guardMarks: this.marks.map(m => m === mark ? { ...m, devices, purses, lines } : m) }) } catch {}
    if (lines !== mark.lines) this.spread(from, line)
  }
  // Those who are here already over the same line.
  spread(from, line) {
    if (!from || !line) return
    for (const ws of this.town.members()) {
      const m = ws.deserializeAttachment()
      if (m.from === from && m.line !== line) ws.serializeAttachment({ ...m, line })
    }
  }
  // Somebody has opened a purse, and is better known from now on.
  opened(ws, state, now) {
    if (state.veil || this.turn(ws, state, now)) return !state.veil
    const mute = this.muted(state, now)
    if (mute) this.learn(mute, state, now)
    return false
  }

  // ---- What may be said. An answer means: not now.
  stop(state, now, text) {
    const mute = this.muted(state, now)
    if (mute) return 'いま、管理人が発言を止めています。' + (mute.until === null ? '' : 'あと' + restText(mute.until - now) + 'で話せるようになります')
    if (!this.doubtful(state, now)) return ''
    const before = this.held.get(state.id)
    if (text) this.held.set(state.id, [...before ?? [], text].slice(-3))
    if (text) this.keep.tell()
    if (!before) { this.held.set(state.id, this.held.get(state.id) ?? []); this.alert('held', state.name) }
    return waiting
  }
  alert(what, name) { this.keep.whisper({ type: 'keep', act: 'alert', what, name }, undefined, m => m.veil.role !== 'guest') }
  // A line from the chat, a note on a board, or a picture.
  async report(state, author, text, now, kind) {
    const line = await this.line(author.from)
    this.keep.save({ reports: [...this.reports, { id: crypto.randomUUID(), at: now, author: { id: author.id, name: author.name }, text, reporter: state.id, by: state.name, kind, writer: author.writer, purse: author.purse, line }].slice(-reportsKept) })
    this.alert('report', author.name)
    this.tell()
  }
  gone({ id, name, writer, purse, from, line }, now) {
    this.held.delete(id)
    this.left = [...this.recent(now), { id, name, writer, purse, from, line, at: now }].slice(-leftMost)
  }
  recent(now) { return this.left.filter(p => p.at > now - leftFor) }

  // ---- Once in a while.
  tidy(now) {
    const { marks, reports } = this, kept = marks.filter(m => running(m, now)), fresh = reports.filter(r => r.at + reportFor > now)
    this.left = this.recent(now)
    if (kept.length === marks.length && fresh.length === reports.length) return
    this.keep.save({ guardMarks: kept, reports: fresh })
    this.tell()
  }
  next() { return Math.min(Infinity, ...this.marks.map(m => m.until ?? Infinity), ...this.reports.slice(0, 1).map(r => r.at + reportFor)) }

  // ---- On the computer in the keeper's room.
  // One of those who are in the town, and who only just were.
  people(role, now) {
    const here = this.town.everyone().map(ws => ws.deserializeAttachment()), known = new Set(here.map(m => m.writer))
    return {
      people: here.filter(m => !m.veil).map(m => {
        const mute = this.muted(m, now), doubt = !mute && this.doubtful(m, now)
        return { id: m.id, since: m.since, cast: m.casting ? true : undefined, mute: mute ? mute.until ?? 0 : undefined, like: doubt ? doubt.name : undefined, said: doubt ? this.held.get(m.id) : undefined, staff: role === 'keeper' && this.keep.isStaff(m.purse) || undefined }
      }),
      left: this.recent(now).filter(p => !known.has(p.writer) && !this.barred(p, now) && !this.trusted(p)).map(({ id, name, at }) => ({ id, name, at })).reverse(),
    }
  }
  view(now) {
    const here = new Set(this.town.members().map(ws => ws.deserializeAttachment().id))
    return {
      act: 'guard', now,
      reports: this.reports.map(r => ({ id: r.id, at: r.at, who: r.author.id, name: r.author.name, text: r.text, by: r.by, kind: r.kind, here: here.has(r.author.id) || undefined })).reverse(),
      marks: this.marks.filter(m => m.kind !== 'kick' && running(m, now)).map(({ id, kind, at, until, name, by, why }) => ({ id, kind, at, until, name, by, why })).reverse(),
    }
  }
  tell() {
    const view = this.view(Date.now())
    for (const ws of this.keep.insiders()) if (ws.deserializeAttachment().veil.role !== 'guest') this.keep.send(ws, view)
    this.keep.tell()
  }
  // Somebody in the town, somebody who has just left, or whoever wrote what was reported.
  find(id, now) {
    const ws = this.town.members().find(w => w.deserializeAttachment().id === id)
    if (ws) return ws.deserializeAttachment()
    const r = this.reports.find(r => r.id === id)
    return r ? { ...r, ...r.author } : this.recent(now).find(p => p.id === id)
  }
  handles = new Set(['watch', 'log', 'mute', 'kick', 'ban', 'free', 'pass', 'clear'])
  act(ws, state, msg, now, no) {
    switch (msg.act) {
      case 'watch': return this.keep.send(ws, this.view(now))
      case 'log': return this.keep.send(ws, { act: 'log', log: this.keep.list('keepLog').toReversed() })
      case 'mute': case 'kick': case 'ban': return this.put(ws, state, msg, now, no).catch(() => no('いまは保存できません。すこし待ってください'))
      case 'free': return this.free(state, msg.id, now)
      case 'pass': return this.pass(state, msg.id, now)
      case 'clear': {
        const r = this.reports.find(r => r.id === msg.id)
        if (!r) return
        this.keep.save({ reports: this.reports.filter(o => o.id !== r.id), keepLog: this.keep.logged(state, 'clear', { name: r.author.name }, now) })
        return this.tell()
      }
    }
  }
  async put(ws, state, { act: kind, id, span, why }, now, no) {
    if (kind !== 'kick' && !(kind === 'ban' ? banSpans : muteSpans).includes(span)) return
    const found = this.find(id, now), line = kind === 'ban' ? found?.line ?? await this.line(found?.from) : undefined
    // They may have left while this was worked out, and whoever asked may have been sent away.
    const who = found && (this.find(id, now) ?? found)
    if (!ws.deserializeAttachment()?.veil) return
    if (!who?.writer) return no('その人は、もう見つかりません')
    if (this.town.bank.isWarden(who)) return no('管理人には使えません')
    if (this.keep.isStaff(who.purse)) return no('任命した人には使えません。先に任命を取り消してください')
    if (this.keep.insiders().some(w => { const m = w.deserializeAttachment(); return m.veil.role !== 'guest' && m.writer === who.writer })) return no('この部屋にいる人と同じ端末です')
    const before = this.marks.filter(m => m.kind === kind && this.same(m, who)), rest = this.marks.filter(m => !before.includes(m))
    if (rest.length >= marksMost) return no('止めておけるのは' + marksMost + '人までです。使わないものを解除してください')
    const memo = typeof why === 'string' ? [...why.replace(/[\p{Cc}\p{Cf}]/gu, '').trim()].slice(0, memoMost).join('') : ''
    const mark = {
      id: crypto.randomUUID(), kind, name: who.name, at: now, until: kind === 'kick' ? now + kickFor : span ? now + span * 60000 : null, by: this.keep.nameOf(state), why: memo || undefined,
      devices: before.reduce((l, m) => m.devices.reduce((l, v) => add(l, v, devicesMost), l), [who.writer]), purses: before.reduce((l, m) => m.purses.reduce((l, v) => add(l, v, devicesMost), l), who.purse ? [who.purse] : []),
      lines: line ? [{ h: line, until: now + lineFor }] : [], passed: [],
    }
    this.keep.save({ guardMarks: [...rest, mark], keepLog: this.keep.logged(state, kind, { name: who.name, span: kind === 'kick' ? undefined : span, why: memo || undefined }, now) })
    let { from } = who
    for (const peer of this.town.everyone()) {
      const m = peer.deserializeAttachment()
      if (m && this.same(mark, m)) from ??= m.from
      if (!m || !this.same(mark, m) || m.veil && m.veil.role !== 'guest') continue
      if (kind === 'mute') this.hush(peer, m, now)
      else if (m.veil) this.keep.end(m.veil.guest)
      else this.out(peer, mark, now)
    }
    this.spread(from, line)
    this.tell()
  }
  // Silence also ends what somebody is broadcasting.
  hush(ws, m, now) {
    if (m.casting) { this.town.live.endCast(ws, m); this.town.live.status() }
    this.note(ws, this.stop(m, now))
  }
  note(ws, text) { try { ws.send(JSON.stringify({ type: 'notice', text })) } catch {} }
  free(state, id, now) {
    const mark = this.marks.find(m => m.id === id)
    if (!mark) return
    this.keep.save({ guardMarks: without(this.marks, mark), keepLog: this.keep.logged(state, mark.kind === 'mute' ? 'unmute' : 'unban', { name: mark.name }, now) })
    if (mark.kind === 'mute') for (const ws of this.town.members()) if (this.same(mark, ws.deserializeAttachment())) this.note(ws, 'また話せるようになりました')
    this.tell()
  }
  // Not the one who was banned, only the same line: from now on they speak like everybody.
  pass(state, id, now) {
    const ws = this.town.members().find(w => w.deserializeAttachment().id === id), who = ws?.deserializeAttachment()
    if (!who || !this.doubtful(who, now)) return
    const guardMarks = this.marks.map(m => m.kind === 'ban' && m.lines.some(l => l.h === who.line) ? { ...m, passed: add(add(m.passed, who.writer, 40), who.purse, 40) } : m)
    this.keep.save({ guardMarks, keepLog: this.keep.logged(state, 'pass', { name: who.name }, now) })
    this.held.delete(id)
    this.note(ws, '確認がすみました。話せるようになりました')
    this.tell()
  }
}
