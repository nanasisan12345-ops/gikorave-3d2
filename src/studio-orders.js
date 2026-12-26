// The orders of the photo studio on the page: the frame in the finder that shows how good a picture
// would be, the counter where the pictures are handed in, and the album. What a picture is worth is
// decided by studio-jobs.js, here and on the town server. The pictures themselves stay on this device.
import { T } from './art.js'
import { tray } from './money.js'
import { floorOf } from './town.js'
import { dayOf, judge, pays, viewOf, views, wishes } from './studio-jobs.js'

const $ = id => document.getElementById(id)
const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n)
// A few lines of each view, as the customer drew it.
const lines = {
  lighthouse: 'M26 58 30 22h12l4 36ZM29 22h14M31 22v-8h10v8M30 14l6-7 6 7M28 40h16M8 60q8-5 16 0t16 0 16 0M50 17l12-4M50 20l12 3',
  wheel: 'M36 31m-22 0a22 22 0 1 0 44 0a22 22 0 1 0-44 0M36 9v44M14 31h44M20 15l32 32M52 15 20 47M36 31 25 61M36 31l11 30M20 61h32',
  clock: 'M24 61V26h24v35M21 26h30L36 10ZM36 10V4M36 38m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0M36 33v5l4 2M32 61V51h8v10',
  fountain: 'M12 52h48l-4 9H16ZM36 52V28M24 38h24l-4 5H28ZM36 27q-12-14-16 6M36 27q12-14 16 6M36 27V14',
  tower: 'M22 61 34 14h4l12 47M36 14V4M27 42h18M24 53h24M30 30h12M27 42l21 11M45 42 24 53M30 30l15 12M42 30 27 42',
  mirror: 'M36 4v10M36 34m-20 0a20 20 0 1 0 40 0a20 20 0 1 0-40 0M16 34h40M19 24h34M19 44h34M36 14q-13 20 0 40M36 14q13 20 0 40M62 12l4-4M6 12l4 4',
  torii: 'M10 14q26 6 52 0M14 23h44M20 17l-2 44M52 17l2 44M36 17v6',
  silo: 'M12 61V28q10-12 20 0v33ZM40 61l4-30h8l4 30ZM48 28 34 14M48 28l16-10M48 28v-20M48 28l-2 0M6 61h60',
  school: 'M6 61V34h60v27ZM28 34V22h16v12M28 22l8-9 8 9M36 26m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M13 41h8v7h-8ZM51 41h8v7h-8ZM32 61V47h8v14',
  bridge: 'M4 50h64M4 57h64M18 50V22M54 50V22M18 22 4 44M18 22l18 24M54 22 36 46M54 22l14 22M26 50V35M46 50V35',
  mosaic: 'M8 61V26h56v35M8 26l10-10h36l10 10M14 34h10v9H14ZM31 34h10v9H31ZM48 34h10v9H48ZM30 61V50h12v11M8 47h56',
  arch: 'M12 61V34q24-30 48 0v27M20 61V38q16-20 32 0v23M36 19l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4ZM6 61h60',
}
export const sketch = id => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 68"><path fill="#f3ead4" d="M0 0h90v68H0Z"/><path transform="translate(9 1)" d="${lines[id]}" fill="none" stroke="#4d5f7c" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`)}`

// The pictures, kept small: one for every order still open, the best of every view for the album.
const store = 'gikorave.prints'
function prints(name) {
  let all
  try { all = JSON.parse(localStorage.getItem(store)) } catch {}
  if (!all || typeof all !== 'object') all = {}
  const key = id => name() + '|' + id
  return {
    get: id => typeof all[key(id)] === 'string' && all[key(id)].startsWith('data:image/jpeg') ? all[key(id)] : null,
    set(id, url) {
      if (url) all[key(id)] = url
      else delete all[key(id)]
      try { localStorage.setItem(store, JSON.stringify(all)) } catch {}
    },
  }
}

export function studioOrders({ wallet, player, panel, toast, ground, period, keeper }) {
  const kept = prints(() => player.name), today = () => dayOf(wallet().now())
  // Whatever is still to be photographed or handed in, with its number in the purse.
  const open = () => (wallet()?.film.jobs ?? []).map((j, i) => ({ ...j, i })).filter(j => !j.sold)
  const name = j => viewOf(j.v).name + (j.w ? `<i>${wishes[j.w].text}</i>` : '')

  /* ------- in the finder */
  const strip = document.createElement('div'), finder = document.createElement('div'), shot = document.createElement('button'), flash = document.createElement('div')
  strip.id = 'orderStrip'
  finder.id = 'finder'
  finder.innerHTML = '<b></b><span></span>'
  const keys = document.createElement('div'), self = document.createElement('button')
  keys.id = 'orderKeys'
  self.id = 'orderSelf'
  keys.append(self, shot)
  shot.id = 'orderShot'
  shot.textContent = '依頼の写真を撮る'
  flash.id = 'flash'
  let enter = () => {}
  const alone = on => { self.textContent = on ? '自分も入る' : '自分は出る'; self.setAttribute('aria-pressed', String(!on)) }
  self.onclick = () => { const on = !player.photo?.away; enter(on); alone(on); clear.clear() }
  let jobs = [], best = null, checked = -1, clear = new Map(), wait = 0
  const eye = new T.Vector3(), end = new T.Vector3(), look = new T.Vector3()
  // How much of the view is free: its middle, its top and both sides.
  function seen(v, c, people) {
    const [x, y, z] = v.at, far = Math.hypot(x - c.x, y - c.y, z - c.z), side = v.w * .28, sx = (z - c.z) / far * side, sz = -(x - c.x) / far * side
    let free = 0
    for (const [dx, dy, dz] of [[0, 0, 0], [0, v.h * .32, 0], [sx, 0, sz], [-sx, 0, -sz]]) {
      const k = Math.max(0, 1 - v.r / far)
      end.set(c.x + (x + dx - c.x) * k, c.y + (y + dy - c.y) * k, c.z + (z + dz - c.z) * k)
      const gx = end.x - c.x, gy = end.y - c.y, gz = end.z - c.z, flat = Math.hypot(gx, gz)
      // Somebody who stands in the way hides it as well.
      const behind = people.some(p => {
        if (p.hidden || p.photo?.away) return false
        const at = ((p.x - c.x) * gx + (p.z - c.z) * gz) / flat
        if (at < .1 || at > flat || Math.abs((p.x - c.x) * gz - (p.z - c.z) * gx) / flat > .62) return false
        const y = c.y + gy * at / flat, foot = c.y - eyeLevel(c, p)
        return y > foot && y < foot + 1.95
      })
      if (!behind && ground().obstruct(eye, end, .02, true) > .985) free++
    }
    return free
  }
  // Feet of a person below the camera, near enough for who is in the way.
  const eyeLevel = (c, p) => c.y - floorOf(p)
  const inPicture = (people, camera) => people.some(p => {
    if (p === player || p.hidden) return false
    look.set(p.x, floorOf(p) + (p.dj ? 1.3 : 0) + 1, p.z)
    const d = look.distanceTo(eye)
    look.project(camera)
    return d < 16 && look.z < 1 && Math.abs(look.x) < .86 && Math.abs(look.y) < 1.1
  })
  function draw() {
    strip.replaceChildren()
    for (const j of jobs) {
      const chip = document.createElement('div')
      chip.innerHTML = `<img src="${kept.get('job-' + j.v) ?? sketch(j.v)}" alt=""><span><b>${viewOf(j.v).name}</b>${j.w ? `<i>${wishes[j.w].text}</i>` : ''}<em>${j.stars ? stars(j.stars) : viewOf(j.v).hint}</em></span>`
      strip.append(chip)
    }
  }
  const finding = {
    // `tools` is the layer of the photo mode.
    open(tools, way) {
      enter = way
      alone(true)
      jobs = player.room === 'inside' ? [] : open()
      strip.hidden = keys.hidden = !jobs.length
      finder.hidden = shot.hidden = true
      best = null
      checked = -1
      clear.clear()
      if (jobs.length) draw()
      tools.append(finder, strip, keys, flash)
      return jobs.length > 0
    },
    close() { jobs = []; best = null },
    // The camera as it stands in this frame.
    update(camera, people, dt) {
      if (!jobs.length) return
      eye.copy(camera.position)
      camera.getWorldDirection(look)
      const c = { x: eye.x, y: eye.y, z: eye.z, yaw: Math.atan2(-look.x, -look.z), pitch: Math.asin(-look.y), fov: camera.fov, aspect: camera.aspect }
      wait -= dt
      const again = wait <= 0
      if (again) wait = .18
      const who = jobs.some(j => wishes[j.w].id === 'who') && inPicture(people, camera)
      best = null
      for (const j of jobs) {
        const v = viewOf(j.v), wish = !j.w || (wishes[j.w].id === 'who' ? who : period() === wishes[j.w].id), r = judge(v, c, wish)
        if (!r.f) continue
        if (r.stars && (again || !clear.has(j.v))) clear.set(j.v, seen(v, c, people))
        const hidden = r.stars && clear.get(j.v) < 2
        const got = { ...r, j, c, wish, stars: hidden ? 0 : r.stars, tip: hidden ? '手前のものにかくれています' : !wish && r.stars && r.tip === '' ? wishes[j.w].id === 'who' ? '町のだれかも入れよう' : '時刻を「' + wishes[j.w].id + '」にして撮ろう' : r.tip }
        // One that would be better than what there is comes first.
        got.rank = got.stars * 2 + (got.stars > j.stars ? 5 : 0)
        if (!best || got.rank > best.rank || got.rank === best.rank && Math.hypot(got.f.x, got.f.y) < Math.hypot(best.f.x, best.f.y)) best = got
      }
      finder.hidden = !best
      shot.hidden = !best?.stars
      if (!best) return
      const { f } = best, cut = (at, half, all) => [Math.max(6, (at - half + 1) / 2 * all), Math.min(all - 6, (at + half + 1) / 2 * all)]
      const [l, r] = cut(f.x, f.wide, innerWidth), [t, b] = cut(-f.y, f.high, innerHeight)
      Object.assign(finder.style, { transform: `translate(${l}px,${t}px)`, width: Math.max(24, r - l) + 'px', height: Math.max(24, b - t) + 'px' })
      const now = best.j.v + best.stars + best.tip
      if (now === checked) return
      checked = now
      finder.className = 's' + best.stars
      finder.firstChild.textContent = viewOf(best.j.v).name + '　' + stars(best.stars)
      finder.lastChild.textContent = best.tip
    },
    get aim() { return best?.stars ? best : null },
  }
  function take(print) {
    const a = finding.aim
    if (!a) return
    const url = print(), got = wallet().run({ k: 'photo', act: 'snap', i: a.j.i, c: a.c, wish: a.wish })
    flash.classList.remove('go')
    void flash.offsetWidth
    flash.classList.add('go')
    if (!got) return toast('うまく写りませんでした。もう一度撮ってみよう')
    if (got.better || !kept.get('job-' + a.j.v)) kept.set('job-' + a.j.v, url)
    jobs = open()
    draw()
    toast(stars(got.stars) + '　' + (got.better ? got.stars === 3 ? 'すばらしい写真！　写真館へ持っていこう' : '撮れた！　写真館へ持っていくか、撮りなおそう' : '前に撮った写真のほうが、よく撮れています'), true)
  }

  /* ------- at the counter */
  const says = ['', 'うん、写ってますね。お客さんに渡しておきます。', 'いい写真ですね！ お客さんもよろこびます。', 'これはすばらしい！ 飾っておきたいくらいです。']
  function counter(told = '', line) {
    const w = wallet(), day = today(), jobs = open(), fresh = w.film.day === day, off = !w.online
    panel('写真館の依頼', `${off ? '<p class="handNote">いま街とつながっていないので、受けたり渡したりできません。</p>' : ''}<p>${keeper()}「${line ?? (fresh ? jobs.length ? '撮れたら、ここへ持ってきてくださいね。' : 'きょうの注文は、これでぜんぶです。また明日どうぞ。' : '街の写真がほしいというお客さんがいるんです。撮ってきてもらえませんか？')}」</p>${told}<div id="orderList"></div>`)
    const list = $('orderList')
    if (!fresh) {
      const b = document.createElement('button')
      b.id = 'takeOrders'
      b.className = 'streetChoice main'
      b.textContent = 'きょうの注文を引き受ける（3件）'
      b.disabled = off
      b.onclick = () => { if (w.run({ k: 'photo', act: 'orders' })) counter('', '助かります！ 撮影は、画面の下のカメラからどうぞ。') ; else toast('いまは引き受けられませんでした') }
      list.append(b)
    }
    for (const j of jobs) {
      const v = viewOf(j.v), row = document.createElement('div')
      row.className = 'seaRow orderRow'
      row.innerHTML = `<img src="${(j.stars && kept.get('job-' + j.v)) || sketch(j.v)}" alt=""><span><b>${name(j)}</b><small>${j.stars ? stars(j.stars) + (j.stars < 3 ? '　撮りなおすと、もっと高くなります' : '　最高の1枚！') : v.hint}</small></span><em>${j.stars ? pays(j, j.stars) + 'ポイ' : '〜' + pays(j, 3) + 'ポイ'}</em>`
      if (j.stars) {
        const box = document.createElement('div'), b = document.createElement('button')
        b.textContent = '渡す'
        b.disabled = off
        b.onclick = () => {
          const url = kept.get('job-' + j.v), had = w.album[j.v] ?? 0, got = w.run({ k: 'photo', act: 'sell', i: j.i })
          if (!got) return toast('いまは渡せませんでした')
          if (url && got.stars >= had) kept.set(j.v, url)
          kept.set('job-' + j.v)
          hang()
          counter(tray(got.poi, '＋' + got.poi + 'ポイ') + (got.first ? '<p class="soldLine">「街のアルバム」に、' + v.name + 'が入りました。</p>' : ''), says[got.stars])
        }
        box.append(b)
        row.append(box)
      }
      list.append(row)
    }
    const own = w.album, n = Object.keys(own).length
    list.insertAdjacentHTML('beforeend', `<h3>街のアルバム　${n} / ${views.length}</h3><p><small>${n === views.length ? '街の景色が、ぜんぶそろいました！' : '写真館に渡した写真の、いちばんいい1枚が残ります。'}　写真は、この端末にだけ保存されます。</small></p>
      <div class="prizeShelf printShelf">${views.map(v => own[v.id] ? `<figure><img src="${kept.get(v.id) ?? sketch(v.id)}" alt=""><figcaption>${v.name}<b>${stars(own[v.id])}</b></figcaption></figure>` : `<figure class="lack"><img src="${sketch(v.id)}" alt=""><figcaption>${v.name}</figcaption></figure>`).join('')}</div>`)
  }

  /* ------- the frames on the table of the studio */
  let frames = []
  function hang(own) {
    if (own) frames = own
    const best = views.filter(v => wallet()?.album[v.id] && kept.get(v.id)).sort((a, b) => wallet().album[b.id] - wallet().album[a.id])
    frames.forEach((frame, i) => {
      const url = best[i] && kept.get(best[i].id)
      if (!url) return
      const image = new Image()
      image.onload = () => {
        const c = Object.assign(document.createElement('canvas'), { width: 290, height: 230 }), k = Math.max(290 / image.width, 230 / image.height)
        c.getContext('2d').drawImage(image, (290 - image.width * k) / 2, (230 - image.height * k) / 2, image.width * k, image.height * k)
        frame.material.map?.dispose()
        const map = new T.CanvasTexture(c)
        map.colorSpace = T.SRGBColorSpace
        frame.material.map = map
        frame.material.color.set('#fff')
        frame.material.needsUpdate = true
      }
      image.src = url
    })
  }
  return {
    finding, take, counter, hang, shot,
    // For the tag at the top.
    get line() {
      const on = open()
      if (!on.length) return ''
      const left = on.filter(j => !j.stars)
      return left.length ? '📷 ' + viewOf(left[0].v).name + 'を撮る' + (left.length > 1 ? '　ほか' + (left.length - 1) + '枚' : '') : '📷 写真館へ持っていく'
    },
    get ready() { return open().some(j => j.stars) },
    list(parent) {
      const on = open()
      if (!on.length) return
      parent.insertAdjacentHTML('beforeend', '<h3>写真館の依頼</h3>' + on.map(j => `<div class="seaRow orderRow"><img src="${(j.stars && kept.get('job-' + j.v)) || sketch(j.v)}" alt=""><span><b>${name(j)}</b><small>${j.stars ? '→ 写真館へ持っていく　' + stars(j.stars) : '→ カメラで撮る　' + viewOf(j.v).hint}</small></span><em>〜${pays(j, 3)}ポイ</em></div>`).join(''))
    },
  }
}
