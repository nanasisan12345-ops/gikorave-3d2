import { boxRoom, cheers, Stage, songOf } from '../src/karaoke-stage.js'
import { filmId } from '../src/karaoke-list.js'

// The list of songs in the karaoke box and the song that is on, the same for everybody there.
// One small row, so that a sleeping server finds it again. Of a pasted film only its name is asked
// for, from the open address YouTube has for that (no key, no charge).
export class Karaoke {
  constructor(town, kv, ask = (...a) => fetch(...a)) { Object.assign(this, { town, kv, ask, names: new Map() }) }
  get stage() { return this.kept ??= new Stage(this.kv.get('karaoke')) }
  people(except) {
    return this.town.members().filter(ws => ws !== except).map(ws => ws.deserializeAttachment()).filter(m => m?.id && m.room === boxRoom)
      .map(m => ({ id: m.id, w: m.writer ?? m.id, name: m.name }))
  }
  save() {
    const { s } = this.stage
    if (s.now || s.queue.length) this.kv.put('karaoke', s)
    else this.kv.delete('karaoke')
  }
  state(now, people) { return { type: 'karaoke', time: now, ...this.stage.view(people) } }
  tell(now, more) {
    const people = this.people()
    this.town.broadcast({ ...this.state(now, people), ...more }, undefined, m => m.room === boxRoom)
  }
  moved(ws, now) {
    const m = ws.deserializeAttachment()
    if (!m?.id) return
    if (m.room !== boxRoom) {
      if (!m.box) return
      delete m.box
      ws.serializeAttachment(m)
      return this.left(now)
    }
    m.box = true
    ws.serializeAttachment(m)
    const people = this.people()
    // The first one in finds an empty list, unless it is their own from a moment ago.
    if (people.length === 1) {
      const { stage } = this, { now: song, queue } = stage.s, w = people[0].w
      if ((song || queue.length) && (![song, ...queue].some(q => q?.w === w) || stage.spent(now)) && stage.clear()) this.save()
    }
    ws.send(JSON.stringify(this.state(now, people)))
  }
  // Those who stay learn that the singer has gone: from then on anybody may go to the next song.
  left(now) {
    const { s } = this.stage
    if ((s.now || s.queue.length) && this.people().length) this.tell(now)
  }
  async name(id) {
    if (this.names.has(id)) return this.names.get(id)
    let found = null
    try {
      const r = await this.ask('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id))
      if (r.ok) {
        const j = await r.json(), tidy = (s, n) => Array.from(String(s ?? '').normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu, '').trim()).slice(0, n).join('')
        found = { film: id, title: tidy(j.title, 90) || 'YouTubeの曲', singer: tidy(j.author_name, 50), by: tidy(j.author_name, 50), long: 0 }
      } else if (r.status >= 500) return null
    } catch { return null }
    if (this.names.size > 200) this.names.clear()
    this.names.set(id, found)
    return found
  }
  async handle(ws, state, msg, now) {
    const say = no => ws.readyState === 1 && ws.send(JSON.stringify({ type: 'karaoke', no }))
    if (state.room !== boxRoom) return say('here')
    const { stage } = this, p = { id: state.id, w: state.writer ?? state.id, name: state.name }, key = msg.key
    if (msg.op === 'add' || msg.op === 'look') {
      let song = songOf({ film: msg.film, own: msg.own })
      if (!song) {
        const id = typeof msg.film === 'string' && msg.film.length === 11 ? filmId(msg.film) : null
        if (!id) return say('film')
        // A few names of unknown films in ten seconds are enough for anybody.
        state.looks = (state.looksIn === state.window ? state.looks || 0 : 0) + 1
        state.looksIn = state.window
        ws.serializeAttachment(state)
        if (state.looks > 5) return say('busy')
        song = await this.name(id)
        if (!song) return say('film')
        // Meanwhile somebody may have left.
        if (ws.deserializeAttachment()?.room !== boxRoom) return
      }
      if (msg.op === 'look') return ws.send(JSON.stringify({ type: 'karaoke', look: song }))
      now = Date.now()
      const no = stage.add(p, song, now, this.people())
      if (no) return say(no)
      this.save()
      return this.tell(now, { by: state.id, added: song.title })
    }
    if (msg.op === 'cheer') {
      if (!Number.isInteger(msg.kind) || !cheers[msg.kind] || now < state.nextCheer) return
      state.nextCheer = now + 350
      ws.serializeAttachment(state)
      return this.town.broadcast({ type: 'karaoke', cheer: msg.kind, id: state.id }, undefined, m => m.room === boxRoom)
    }
    const people = this.people(), last = stage.s.now
    if (msg.op === 'bad') {
      // Only the singer's own player decides that a film cannot be shown.
      if (!last || last.key !== key || !stage.mine(p, last, people)) return
      stage.next(now, people, 4000)
      this.save()
      return this.tell(now, { no: 'bad' })
    }
    const done = msg.op === 'at' ? stage.report(p, msg, now, people) : msg.op === 'tune' ? stage.tune(p, msg, now, people)
      : msg.op === 'skip' ? stage.skip(p, key, now, people) : msg.op === 'drop' ? stage.drop(p, key, people) : false
    if (!done) return
    this.save()
    this.tell(now, last && stage.s.now !== last && last.t ? { sung: { title: last.title, name: last.name } } : undefined)
  }
}
