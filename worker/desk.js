// Reports and wishes for the keeper of the town. Everybody may read them and they stay until the
// writer or the keeper takes them down; nobody else can make one disappear. Kept apart from the
// notices of a day (notices.js), with limits of their own, in one row of the storage.
import { checkNote } from '../src/notices.js'
import { checkReply, checkReport, reportPause, reportsADay, reportsEach, reportsMost, tidyReport } from '../src/keeper-notes.js'

const day = 86400000

export class Desk {
  constructor(town, kv) { Object.assign(this, { town, kv, items: null, last: new Map() }) }
  load() { return this.items ??= this.kv.get('desk') ?? [] }
  // Written down first: what could not be written has not happened.
  keep(items) {
    if (items.length) this.kv.put('desk', items)
    else this.kv.delete('desk')
    this.items = items
  }
  // The device it was written on, this very visit, or the same purse on another device.
  mine(n, m) { return n.writer === m.writer || n.author === m.id || !!n.purse && n.purse === m.purse }
  // Who answers and clears away.
  keeps(m) { return this.town.keep?.mayTidy(m) ?? this.town.bank.isWarden(m) }
  // What one visitor may know: never whose device or purse it was, only what they may do with it.
  view(n, m) {
    const { id, at, edited, kind, name, text, reply } = n, mine = this.mine(n, m), keeper = this.keeps(m)
    return { id, at, edited, kind, name, text, reply, mine: mine || undefined, clear: mine || keeper || undefined, answer: keeper || undefined }
  }
  send(ws, event) {
    try { ws.send(JSON.stringify({ type: 'desk', ...event })) } catch {}
  }
  // Only to those who have opened it.
  tell(make) {
    for (const ws of this.town.everyone?.() ?? this.town.members()) {
      const m = ws.deserializeAttachment()
      if (m.desk) this.send(ws, make(m))
    }
  }
  handle(ws, state, msg, now) {
    if (msg.act === 'list') {
      state.desk = true
      ws.serializeAttachment(state)
      return this.send(ws, { all: this.load().map(n => this.view(n, state)) })
    }
    if (!['post', 'edit', 'remove', 'reply'].includes(msg.act)) return
    let error
    try { error = this.change(state, msg, now) } catch { error = 'いまは保存できません。すこし待ってください' }
    this.send(ws, { act: msg.act, id: msg.id, error })
  }
  change(state, msg, now) {
    const items = this.load(), text = tidyReport(msg.text)
    const stop = ['post', 'edit'].includes(msg.act) && this.town.guard?.stop(state, now)
    if (stop) return stop
    if (msg.act === 'post') {
      const error = checkReport(msg.kind, text)
      if (error) return error
      if (checkNote(state.name)) return '個人情報などを含まない入室名でご利用ください'
      const own = items.filter(n => this.mine(n, state))
      if (now - Math.max(this.last.get(state.writer) ?? -Infinity, ...own.map(n => n.at)) < reportPause) return '次に書けるまで1分空けてください'
      if (own.length >= reportsEach) return '1人が出しておけるのは' + reportsEach + '件までです'
      if (items.length >= reportsMost) return 'この欄はいっぱいです。管理人が片づけるまでお待ちください'
      if (items.filter(n => now - n.at < day).length >= reportsADay) return 'きょうの受付はいっぱいです。あした、もう一度どうぞ'
      const add = { id: crypto.randomUUID(), at: now, kind: msg.kind, name: state.name, text, writer: state.writer, author: state.id, purse: state.purse }
      this.keep([...items, add])
      for (const [who, at] of this.last) if (now - at > reportPause) this.last.delete(who)
      this.last.set(state.writer, now)
      this.tell(m => ({ put: this.view(add, m) }))
      this.town.guard?.alert('desk', add.name)
      return
    }
    const n = items.find(n => n.id === msg.id)
    if (!n) return 'この書きこみは、もう消えています'
    // Below what somebody has written, by the keeper alone. An empty answer takes it back.
    if (msg.act === 'reply') {
      if (!this.keeps(state)) return '返事を書けるのは、管理人だけです'
      const error = checkReply(text)
      if (error) return error
      const { reply, ...rest } = n, next = text ? { ...rest, reply: { text, at: now } } : rest
      if (!text && !reply) return
      this.keep(items.map(o => o === n ? next : o))
      this.town.keep?.note(state, text ? 'reply' : 'unreply', { name: n.name }, now)
      this.tell(m => ({ put: this.view(next, m) }))
      return
    }
    if (msg.act === 'edit') {
      if (!this.mine(n, state)) return '書き直せるのは、書いた本人だけです'
      const error = checkReport(msg.kind, text)
      if (error) return error
      const next = { ...n, kind: msg.kind, text, edited: now }
      this.keep(items.map(o => o === n ? next : o))
      this.tell(m => ({ put: this.view(next, m) }))
      return
    }
    if (!this.mine(n, state) && !this.keeps(state)) return '消せるのは、書いた本人と管理人だけです'
    this.keep(items.filter(o => o !== n))
    if (!this.mine(n, state)) this.town.keep?.note(state, 'remove', { name: n.name }, now)
    this.tell(() => ({ gone: n.id }))
  }
}
