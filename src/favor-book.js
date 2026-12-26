// What the residents ask for today, as sheets on the page: what somebody who stands here wants, the
// list of the day with where to go next, and the short line for the tag at the top.
import { craftOf } from './crafts.js'
import { atSpot, favors, has, open, titles } from './favors.js'
import { fishOf } from './fish.js'
import { cash } from './money.js'
import { driftOf } from './shells.js'

const faces = new Map()
// The face of a resident, for a list.
export const facesBy = drawFigure => person => {
  if (!person) return ''
  const key = person.avatar + '|' + person.outfit
  if (!faces.has(key)) {
    const all = Object.assign(document.createElement('canvas'), { width: 192, height: 224 }), cut = Object.assign(document.createElement('canvas'), { width: 132, height: 132 })
    drawFigure(all.getContext('2d'), person.avatar, 0, false, false, false, null, person.outfit)
    cut.getContext('2d').drawImage(all, 26, 2, 140, 140, 0, 0, 132, 132)
    faces.set(key, cut.toDataURL())
  }
  return faces.get(key)
}
const goods = f => f.any ? '手づくりの小物' : ({ fish: fishOf, drift: driftOf, craft: craftOf })[f.what](f.id).name + (f.n > 1 ? f.n + 'つ' : '')

export function favorBook({ player, residents, wallet, panel, modal, toast, locate, thank, clock, faceOf }) {
  let read, second, kept
  // Looked at in every frame, worked out when something has changed or a second has passed.
  const state = () => {
    const w = wallet(), now = w.now()
    if (w.favors !== read || Math.floor(now / 1000) !== second) {
      read = w.favors
      second = Math.floor(now / 1000)
      kept = open(read, now)
    }
    return kept
  }
  const step = i => state().on[i] ?? 0
  const pose = () => ({ room: player.place ?? player.room, x: player.x, z: player.z, swim: player.swim })
  const ready = i => { const f = favors[i], s = step(i); return s === 2 || s === 1 && f.kind === 'bring' && has(f, wallet()) }
  const run = op => wallet().run({ k: 'favor', ...op })
  // What there is to talk about with somebody.
  const between = name => wallet()?.online ? state().list.find(i => favors[i].who === name && step(i) < 3 && (!step(i) || ready(i))) : undefined
  function next(i) {
    const f = favors[i], s = step(i)
    if (s === 3) return 'ありがとう！'
    if (!s) return f.who + 'に話しかける'
    if (ready(i)) return f.kind === 'look' ? f.who + 'に話す' : f.who + 'に渡す'
    return f.kind === 'fetch' ? f.shop + 'で受け取る' : f.kind === 'look' ? f.spot + 'を見に行く' : goods(f) + 'を手に入れる'
  }
  function bubble(parent, person, text) {
    const row = document.createElement('div')
    row.className = 'favorSay'
    row.innerHTML = `<img src="${faceOf(person)}" alt=""><p></p>`
    row.querySelector('p').textContent = person.name + '「' + text + '」'
    parent.append(row)
  }
  function key(parent, label, run, main) {
    const b = document.createElement('button')
    b.className = 'streetChoice' + (main ? ' main' : '')
    b.textContent = label
    b.onclick = run
    parent.append(b)
    return b
  }
  function give(i, person, a) {
    const f = favors[i], got = run({ act: 'give', i, a })
    if (!got) return toast('いまは渡せませんでした')
    modal.close()
    person.message = 'ありがとう！'
    person.until = clock() + 3
    if (got.poi) thank?.(person, got.poi)
    toast((got.right ? person.name + '「' + f.thanks + '」' : person.name + '「あれ、そうだっけ？ でも、見てきてくれてありがとう」') + '　お礼に ' + got.poi + 'ポイもらった', true)
  }
  // The part of the sheet that belongs to whoever stands here.
  function talk(parent, person) {
    const i = between(person.name)
    if (i === undefined) return false
    const f = favors[i], box = document.createElement('div')
    box.className = 'favorTalk'
    parent.append(box)
    if (!step(i)) {
      bubble(box, person, f.ask)
      box.insertAdjacentHTML('beforeend', `<p class="favorPay">お礼　<b>${f.poi}ポイ</b>${cash(f.poi, { still: true })}</p>`)
      key(box, '引き受ける', () => {
        if (!run({ act: 'take', i })) return toast('いまは引き受けられませんでした')
        person.message = 'よろしくね！'
        person.until = clock() + 3
        modal.close()
        toast('引き受けた！　' + next(i) + '（左上の札から、いつでも見られます）')
      }, true).id = 'favorAction'
    } else if (f.kind === 'look') {
      bubble(box, person, f.quiz)
      const keys = document.createElement('div')
      keys.className = 'favorKeys'
      box.append(keys)
      f.says.map((text, a) => ({ text, a, at: (a * 7 + i * 5 + state().day) % 3 })).sort((p, q) => p.at - q.at).forEach(({ text, a }) => { key(keys, text, () => give(i, person, a)).dataset.answer = a })
    } else {
      bubble(box, person, f.kind === 'fetch' ? 'あっ、受け取ってきてくれたの？' : 'それ、' + goods(f) + '？')
      key(box, (f.kind === 'fetch' ? f.item : goods(f)) + 'を渡す', () => give(i, person), true).id = 'favorAction'
    }
    return true
  }
  function list(parent, again) {
    const { list } = state(), done = list.filter(i => step(i) === 3).length
    parent.insertAdjacentHTML('beforeend', `<h3>きょうの頼みごと　${done} / ${list.length}</h3>`)
    for (const i of list) {
      const f = favors[i], s = step(i), person = residents.find(p => p.name === f.who), row = document.createElement('div')
      row.className = 'seaRow favorRow' + (s === 3 ? ' done' : '')
      row.innerHTML = `<img src="${faceOf(person)}" alt=""><span><b>${f.who}<i class="k${f.kind}">${titles[f.kind]}</i></b><small class="now"></small><small class="at"></small></span><em>${s === 3 ? 'すんだ' : f.poi + 'ポイ'}</em>`
      row.querySelector('.now').textContent = !s ? f.kind === 'fetch' ? f.shop + 'で、' + f.item + 'を受け取ってきて' : f.kind === 'look' ? f.spot + 'の様子を見てきて' : goods(f) + 'をゆずって' : '→ ' + next(i)
      if (s !== 3) row.querySelector('.at').textContent = !s || ready(i) ? locate(f.who) : ''
      if (s && s < 3) {
        const box = document.createElement('div')
        key(box, 'やめる', () => { if (run({ act: 'drop', i })) again() }).className = 'plain'
        row.append(box)
      }
      parent.append(row)
    }
  }
  return {
    between, talk, list,
    // The first thing to do now, for the tag.
    get line() {
      if (!wallet()) return ''
      const on = state().list.filter(i => step(i) === 1 || step(i) === 2)
      return on.length ? '✉ ' + next(on.find(ready) ?? on[0]) + (on.length > 1 ? '　ほか' + (on.length - 1) + '件' : '') : ''
    },
    get ready() { return wallet() ? state().list.filter(ready).length : 0 },
    label: i => !step(i) ? 'お願いを聞く' : favors[i].kind === 'look' ? '見てきたことを話す' : '頼まれものを渡す',
    // Where one stands is where something was to be fetched or seen.
    here() {
      if (!wallet()?.online) return undefined
      const at = pose()
      return state().list.find(i => step(i) === 1 && atSpot(favors[i], at))
    },
    stop(i) {
      const f = favors[i]
      if (!run({ act: 'stop', i })) return toast('いまは受け取れませんでした')
      toast(f.kind === 'fetch' ? f.item + 'を受け取った！　' + f.who + 'に届けよう' : 'よく見た！　おぼえて、' + f.who + 'に話しに行こう', true)
    },
    stopLabel: i => favors[i].kind === 'fetch' ? '頼まれものを受け取る' : 'よく見る',
  }
}
