// Sheets about going somewhere: the keeper flies to a place or to somebody, asks somebody to come, keeps a place
// worth looking at again, and what the one who is asked gets to see. Names are text, never markup.
import { areaOf } from './chat-area.js'
import { viewName } from './keep.js'
import { destinations } from './town.js'

// What a place is called: by a name on the map when it is close to it, else by its part of the town.
export const spotName = (to, where) => (to.room.startsWith('door') ? null : destinations.find(d => Math.hypot(d.x - to.x, d.z - to.z) < 7)?.name) ?? where(areaOf(to.room, to.x, to.z))

export function keepGo({ el, button, own, sheet, showing, ask, where, online, modal, toast, travel, eye, changed, now }) {
  let called = null, views = []
  const note = text => el('p', text, 'handNote')
  const keys = (...all) => { const k = el('div', undefined, 'keepKeys'); k.append(...all); return k }
  const off = () => button('もどる', () => modal.close(), 'quiet')

  // ---- The keeper goes there. `id`: to somebody, wherever they are by then.
  function fly({ id, name, to, label }) {
    const box = sheet('fly', 'ここへ飛びますか？'), who = el('p', undefined, 'handWho')
    if (id) who.append(own(name), el('span', ' のそばへ飛びます'))
    else who.append(el('b', label))
    box.append(who, note('部屋を出ます。街のみんなに、あなたの姿が見えるようになります。'), keys(off(), button('飛ぶ', () => {
      const p = id && online.people().find(p => p.id === id), spot = id ? p?.at && { ...p.at } : to
      if (id && !p) return toast('その人は、いま街にいません')
      if (!spot) return toast('場所を確認しています。すこし待ってください')
      if (online.people().length >= 32) return toast('いま街がいっぱいなので、出られません')
      travel(spot)
    }, 'main')))
  }

  // ---- Somebody is asked to come.
  function call(p) {
    const box = sheet('call', '呼び寄せ'), who = el('p', undefined, 'handWho'), list = el('div', undefined, 'keepPlaces'), here = eye.spot?.()
    who.append(own(p.name), el('span', ' を、どこへ呼びますか？'))
    const send = to => () => { ask({ act: 'call', id: p.id, to: { room: to.room, x: to.x, z: to.z } }); modal.close() }
    if (here && spotName(here, where)) { const b = button('いま見ている場所', send(here), 'main'); b.append(el('small', spotName(here, where))); list.append(b) }
    for (const d of destinations) list.append(button(d.name, send({ room: d.id, x: d.x, z: d.z })))
    box.append(who, note('相手の画面に「来てほしい」と出ます。行くかどうかは、本人が選びます。'), list, off())
  }
  function shown() {
    if (!called) return
    const box = sheet('called', '管理人が呼んでいます')
    box.append(note('ここに来てほしいそうです'), el('p', spotName(called.to, where) || '管理人のいる所', 'keepAsk'), keys(button('いまは行けない', () => answer('busy'), 'quiet'), button('行く', () => {
      // First there, then the answer: whoever cannot leave what they are doing may press again.
      if (travel(called.to) !== false) answer('come')
    }, 'main')))
  }
  function answer(act) {
    online.keep({ act, id: called.id })
    drop()
  }
  function drop() {
    called = null
    if (showing('called')) modal.close()
    changed()
  }

  // ---- A place worth looking at again.
  function save(view, name) {
    const box = sheet('view', 'この位置を保存'), label = el('label', '名前', 'wordField'), input = el('input'), done = button('保存する', () => {
      if (!input.value.trim()) return input.focus()
      const { room, x, y, z, yaw, pitch, far } = view
      ask({ act: 'view', name: input.value, view: Object.fromEntries(Object.entries({ room, x, y, z, yaw, pitch, far }).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 100) / 100 : v])) })
      modal.close()
    }, 'main')
    Object.assign(input, { id: 'keepView', maxLength: viewName, autocomplete: 'off', placeholder: viewName + '文字まで', value: Array.from(name).slice(0, viewName).join('') })
    input.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) done.click() }
    label.append(input)
    box.append(label, done, off())
    input.select()
  }
  function unsave(v) {
    const box = sheet('unview', 'この位置を消しますか？'), who = el('p', undefined, 'handWho')
    who.append(own(v.name))
    box.append(who, keys(off(), button('消す', () => { ask({ act: 'unview', id: v.id }); modal.close() }, 'main')))
  }

  return {
    fly, call, save, unsave, shown,
    sheets: ['fly', 'call', 'view', 'unview'],
    get views() { return views },
    get called() { return !!called },
    clear() { views = [] },
    receive(m) {
      if (m.act === 'views') { views = m.views; changed() }
      else if (m.act === 'calling') toast(m.name + ' を呼びました。返事を待っています', true)
      else if (m.act === 'answered') toast(m.name + (m.late ? ' から、返事がありませんでした' : m.came ? ' が来てくれます' : ' は、いまは行けないそうです'), true)
      else if (m.act === 'called') {
        called = { id: m.id, to: m.to, until: now() + m.wait }
        changed()
        toast('管理人が呼んでいます', true)
        if (!modal.open) shown()
      } else return false
      return true
    },
    tick() { if (called && now() > called.until) drop() },
  }
}
