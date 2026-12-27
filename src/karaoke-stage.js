// Whose turn it is in the karaoke box, and where the song is. The town server keeps one of these
// for everybody in the room (worker/karaoke.js); without a server the page keeps its own.
import { library } from './karaoke-list.js'
import { songs, score } from './karaoke-songs.js'

export const boxRoom = 'door90'
export const most = { queue: 20, each: 4, long: 900 }
export const rates = [.75, 1, 1.25]
export const highest = 6
export const cheers = ['拍手', 'タンバリン', 'ペンライト', 'アンコール']
// The pause between two songs; how long a singer may take to begin (advertisements!), and after
// what time somebody else may begin for them.
export const breath = 7000, patience = 180000, standIn = 60000
export const refusals = {
  full: '予約がいっぱいです（20曲まで）', many: 'ひとり4曲まで予約できます', twice: 'その曲は、もう予約しています',
  film: 'その動画は見つからないか、ほかのページでは流せない設定です', bad: 'この動画は、YouTubeの外では流せない設定でした。つぎへ進みます',
  busy: '少し間を空けてください', here: 'カラオケボックスの中で予約できます',
}
export const ownLong = songs.map(s => { const r = score(s); return r.total * r.beat })
const known = new Map(library.map(s => [s.film, s]))
// What the book says of a song: by its number on YouTube, or one of the town's own.
export function songOf({ film, own }) {
  if (Number.isInteger(own) && songs[own]) return { own, title: songs[own].title, singer: '街の歌', long: ownLong[own] }
  const s = known.get(film)
  return s ? { film, title: s.title, singer: s.singer, long: s.long, by: s.by } : null
}
export const position = (song, now) => !song?.t ? 0 : song.hold ? song.at : Math.max(0, song.at + (now - song.t) / 1000 * song.rate)

export class Stage {
  constructor(saved) {
    this.s = saved?.queue ? saved : { n: 0, now: null, queue: [] }
    this.votes = new Set()
  }
  // `people`: who is in the room, each with `w` (whose the reservation is), `id` and `name`.
  static find(people, w) { return people.find(p => p.w === w) }
  mine(p, song, people) { return song.w === p.w || !Stage.find(people, song.w) }
  add(p, song, now, people) {
    const { s } = this, same = q => q.w === p.w && (song.film ? q.film === song.film : q.own === song.own)
    if (s.queue.length >= most.queue) return 'full'
    if (s.queue.filter(q => q.w === p.w).length >= most.each) return 'many'
    if (s.queue.some(same)) return 'twice'
    s.queue.push({ ...song, key: ++s.n, w: p.w, name: p.name })
    if (!s.now) this.next(now, people, 2500)
  }
  next(now, people, wait = breath) {
    const { s } = this
    this.votes.clear()
    let song
    do song = s.queue.shift()
    while (song && !Stage.find(people, song.w))
    s.now = song ? { ...song, open: now + wait, t: song.own != null ? now + wait : 0, at: 0, rate: 1, hold: false, shift: 0 } : null
  }
  // The page of the singer says where the player is. Nobody else is asked unless the singer is gone.
  report(p, m, now, people) {
    const song = this.s.now
    if (!song || song.key !== m.key || song.own != null) return
    if (!this.mine(p, song, people) && (song.t || now - song.open < standIn)) return
    if (!Number.isFinite(m.at) || m.at < 0 || m.at > most.long + 60 || now < song.open - 1000) return
    song.at = Math.round(m.at * 1000) / 1000
    // The page reckons with the clock of the server; a wrong one is not believed.
    song.t = Number.isFinite(m.t) && Math.abs(now - m.t) < 3000 ? m.t : now
    song.hold = m.hold === true
    if (!song.long && Number.isFinite(m.long) && m.long > 0) song.long = Math.min(most.long, m.long)
    return true
  }
  tune(p, m, now, people) {
    const song = this.s.now
    if (!song || song.key !== m.key || !this.mine(p, song, people)) return
    if (rates.includes(m.rate) && m.rate !== song.rate) {
      const at = position(song, now)
      Object.assign(song, { rate: m.rate }, song.t && now > song.t ? { at, t: now } : {})
    } else if (song.own != null && Number.isInteger(m.shift) && Math.abs(m.shift) <= highest && m.shift !== song.shift) song.shift = m.shift
    else return
    return true
  }
  spent(now) {
    const song = this.s.now
    if (!song) return false
    if (!song.t) return now - song.open > patience
    return now > song.t && position(song, now) >= (song.long || most.long) - 4
  }
  // On to the next song: the singer may at any time, the others when it is over or most of them ask.
  skip(p, key, now, people) {
    const song = this.s.now
    if (!song || song.key !== key) return
    if (!this.spent(now) && !this.mine(p, song, people)) {
      this.votes.add(p.w)
      if (this.asking(people) < this.need(people)) return true
    }
    const heard = song.t && position(song, now) > 20
    this.next(now, people, heard ? breath : 3000)
    return true
  }
  asking(people) { return people.filter(p => this.votes.has(p.w)).length }
  // More than half of those who listen, and never one alone.
  need(people) { return Math.max(2, Math.floor((people.length - 1) / 2) + 1) }
  drop(p, key, people) {
    const { queue } = this.s, i = queue.findIndex(q => q.key === key)
    if (i < 0 || !this.mine(p, queue[i], people)) return
    queue.splice(i, 1)
    return true
  }
  // Everybody has gone: what was left belongs to nobody.
  clear() {
    const had = this.s.now || this.s.queue.length
    this.s.now = null
    this.s.queue = []
    return !!had
  }
  view(people) {
    const show = ({ w, ...song }) => ({ ...song, host: Stage.find(people, w)?.id ?? null })
    return { now: this.s.now && { ...show(this.s.now), votes: this.asking(people), need: this.need(people) }, queue: this.s.queue.map(show) }
  }
}
