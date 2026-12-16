import { walls, categories, lifetime, capacity, perWriter, cooldownMs, checkNote } from '../src/notices.js'

const unavailable = '伝言板の保存上限または一時的な障害のため、投稿を休止しています'
const alive = (note,now) => now < note.at + lifetime
const visible = note => !note.removed && note.flags.length < 3
const owner = (entry,member) => entry.writer === member.writer || entry.author === member.id
const normalize = name => name.normalize('NFKC').toLowerCase().trim()

export class NoticeWall {
  entries = []
  ready = false
  tail = Promise.resolve()
  constructor(storage) { this.storage = storage }
  async load() {
    try {
      this.entries = await this.storage.get('notices') ?? []
      this.ready = true
    } catch { this.ready = false }
  }
  snapshot(now) {
    const items = this.entries.filter(n => alive(n,now) && visible(n))
      .map(({id, at, place, kind, name, text, author}) => ({ id, at, place, kind, name, text, author }))
    return { items, now, error:this.ready ? '' : unavailable }
  }
  // Storage operations are serialized separately from music and chat.
  queue(fn) {
    const job = this.tail.then(fn)
    this.tail = job.catch(()=>{})
    return job
  }
  expire(now) {
    return this.queue(async () => {
      if (!this.ready) return
      const kept = this.entries.filter(n=>alive(n,now))
      if (kept.length !== this.entries.length) {
        try {
          if (kept.length) await this.storage.put('notices',kept)
          else await this.storage.delete('notices')
          this.entries = kept
        } catch { return now+60000 }
      }
      return kept.length ? kept[0].at+lifetime : undefined
    })
  }
  change(member, msg, now) {
    return this.queue(async () => {
      if (!this.ready) await this.load()
      if (!this.ready) return unavailable
      const entries = this.entries.filter(n=>alive(n,now))
      if (msg.act === 'post') {
        if (!walls.some(w=>w.id===msg.place) || !categories.includes(msg.kind)) return '場所と種類を選んでください'
        const error = checkNote(msg.text)
        if (error) return error
        if (checkNote(member.name)) return '個人情報などを含まない入室名でご利用ください'
        const mine = entries.filter(n=>owner(n,member) || normalize(n.name) === normalize(member.name))
        if (mine.some(n=>now-n.at < cooldownMs)) return '次の投稿まで1分空けてください'
        if (mine.length >= perWriter) return '投稿は24時間に1人3枚までです'
        if (entries.filter(n=>n.place === msg.place && visible(n)).length >= capacity) return 'この場所の伝言板はいっぱいです'
        if (entries.length >= 60) return '本日の投稿上限に達しました'
        entries.push({ id:crypto.randomUUID(), name:member.name, writer:member.writer, author:member.id,
          kind:msg.kind, place:msg.place, at:now, text:msg.text.trim(), flags:[] })
      } else {
        const i = entries.findIndex(n=>n.id===msg.id && visible(n))
        if (i < 0) return 'この伝言は掲載を終了しました'
        const n = entries[i]
        if (msg.act==='remove' && owner(n,member)) entries[i] = { ...n, text:'', removed:true }
        else if (msg.act==='report' && !owner(n,member) && !n.flags.includes(member.writer))
          entries[i] = { ...n, flags:[...n.flags,member.writer] }
        else return 'この操作はできません'
      }
      try { await this.storage.put('notices',entries) }
      catch { return unavailable }
      this.entries = entries
      return ''
    })
  }
}
