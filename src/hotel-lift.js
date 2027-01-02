// The key from the desk and the lift to the rooms. Every room is open to everybody: a key only remembers which
// one somebody has chosen, and puts it first in the lift.
import { stays } from './hotel-stay-plan.js'

const key = 'gikorave-3d2.hotel.key.v1'
export function keyOf() {
  try { return stays.find(s => s.id === localStorage.getItem(key)) } catch {}
}
const keep = id => { try { id ? localStorage.setItem(key, id) : localStorage.removeItem(key) } catch {} }

const row = (s, mark) => `<button data-stay="${s.id}"><b><i>${s.floor}階</i><span>${s.name}</span>${mark ? '<em>🔑</em>' : ''}</b><small>${s.about}</small></button>`
const choose = done => {
  const box = document.getElementById('stayList')
  box.onclick = e => { const b = e.target.closest('button'); if (b) done(b.dataset.stay, b.dataset.act) }
}

// At the desk: which room would one like?
export function desk({ panel, toast, modal }) {
  const mine = keyOf()
  panel('部屋の鍵', `<p>どのお部屋も無料です。鍵を受け取ると、エレベーターで先頭に出ます。</p><div id="stayList">${stays.map(s => row(s, s === mine)).join('')}${mine ? '<button data-act="back"><b>鍵を返す</b></button>' : ''}</div>`)
  choose((id, act) => {
    keep(act ? null : id)
    modal.close()
    toast(act ? '鍵を返しました' : stays.find(s => s.id === id).name + 'の鍵を受け取りました', true)
  })
}
// In the lift: where to? `from`: the room one comes from, nothing on the ground floor.
export function lift({ panel, modal, visit, lobby }, from) {
  const mine = keyOf(), list = stays.filter(s => s !== from).sort((a, b) => (b === mine) - (a === mine) || b.floor - a.floor || a.id - b.id)
  const ground = from ? '<button data-act="ground"><b><i>1階</i><span>ロビー</span></b><small>受付・レストラン・バー・庭</small></button>' : ''
  panel('エレベーター', `<div id="stayList">${mine && mine !== from ? row(mine, true) : ''}${ground}${list.filter(s => s !== mine).map(s => row(s)).join('')}</div><p><small>ほかのお部屋は、いま準備中です</small></p>`)
  choose((id, act) => { modal.close(); act ? lobby() : visit(stays.find(s => s.id === id).room) })
}
