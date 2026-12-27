// The terminal of the hackers' den: three locks against a trace that comes closer. Everything it
// breaks into is made up. Who gets through brings home poi and a file with a secret of the town;
// who is found sets off the alarm of the room.
import { T, half } from './art.js'
import { files, targets } from './den-plan.js'
import { left } from './earnings.js'
import { beam, cables, cipher, E, flow, gapFor, N, S, turn, W } from './hack-plan.js'

const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';')
const names = ['暗号をそろえる', '配線をつなぐ', '見張りの目をぬける']

export function hackGame({ wallet, sound: audio, volume, toast, leave, alarm, react, busy }) {
  const root = document.createElement('section'), camera = new T.PerspectiveCamera(44, 1, .05, 60)
  root.id = 'hack'
  root.hidden = true
  root.innerHTML = '<div class="hkBox"><header><b></b><i class="hkTrace"><u></u></i><button data-exit aria-label="おわる">×</button></header><div class="hkBody"></div><pre class="hkLog" aria-hidden="true"></pre></div>'
  document.body.append(root)
  const $ = q => root.querySelector(q), body = $('.hkBody'), log = $('.hkLog'), title = $('header b'), trace = $('.hkTrace')
  let unit = null, run = null, lock = null, time = 0, lines = [], view = 'menu', beeped = 0
  $('[data-exit]').onclick = () => run ? fail('自分で回線を切った', true) : leave()

  function blip(hz, long = .06, type = 'square', level = .05, slide = 0) {
    const c = audio(), v = volume()
    if (!c || c.state !== 'running' || !v) return
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime
    o.type = type
    o.frequency.setValueAtTime(hz, t)
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + long)
    g.gain.setValueAtTime(level * v, t)
    g.gain.exponentialRampToValueAtTime(.0001, t + long)
    o.connect(g).connect(c.destination)
    o.start(t)
    o.stop(t + long + .02)
  }
  const good = () => { blip(880); setTimeout(() => blip(1320, .1), 70) }, bad = () => blip(150, .22, 'sawtooth', .06)
  function say(s) { lines = [...lines, '> ' + s].slice(-3); log.textContent = lines.join('\n') }
  const button = (text, use, name = '') => { const b = document.createElement('button'); b.innerHTML = text; b.className = name; b.onclick = use; return b }

  function menu() {
    run = lock = null
    view = 'menu'
    title.textContent = 'NEKO-OS　接続先をえらぶ'
    trace.hidden = true
    const w = wallet(), rest = left(w, 'crack', w.now()), den = w.den
    body.innerHTML = '<p class="hkNote">3つの守りを、逆探知される前にぬけよう。つながるのは、だれも住んでいない作り物のサーバーだけ。</p><div class="hkList"></div><p class="hkNote small"></p>'
    targets.forEach((t, i) => $('.hkList').append(button(`<b>${t.name}</b><small>${t.note}</small><em>${rest ? t.pay + 'ポイ' : '練習'}</em>`, () => begin(i))))
    const n = files.filter((f, i) => den.files >> i & 1).length
    $('.hkList').append(button(`<b>手に入れたファイル</b><small>街の秘密　${n} / ${files.length}</small>`, shelf, 'quiet'))
    body.lastChild.textContent = rest ? 'ポイがもらえるのは、きょうはあと' + rest + '回。ファイルは何度でも見つかります。' : 'きょうの分のポイは、もうもらいました。ファイルは何度でも見つかります。'
  }
  function shelf() {
    view = 'files'
    title.textContent = '手に入れたファイル'
    const own = wallet().den.files
    body.innerHTML = '<div class="hkFiles">' + files.map(([a, b], i) => own >> i & 1 ? `<details><summary>${esc(a)}</summary><p>${esc(b)}</p></details>` : `<div class="none">■■■■■　まだ見つけていない</div>`).join('') + '</div>'
    body.append(button('もどる', menu, 'wide'))
  }
  function begin(level) {
    blip(440, .12, 'square', .05, 990)
    run = { level, at: 0, end: time + targets[level].time, whole: targets[level].time, from: Date.now() }
    lines = []
    say(targets[level].name + ' に接続……')
    trace.hidden = false
    view = 'play'
    next()
  }
  function next() {
    const t = targets[run.level]
    title.textContent = `守り ${run.at + 1}／3　${names[run.at]}`
    body.innerHTML = ''
    ;[code, wire, gaze][run.at](t)
  }
  function passed() {
    good()
    say('守り' + (run.at + 1) + 'を突破')
    if (++run.at < 3) return next()
    done()
  }
  const slip = n => { run.end -= n; bad(); root.classList.remove('hit'); void root.offsetWidth; root.classList.add('hit') }

  function code({ grid, code: length }) {
    const c = cipher(grid, length, Math.random)
    let n = 0
    body.innerHTML = '<p class="hkNote">上の順番どおりに、下の升目から同じことばをおす。</p><div class="hkWant"></div><div class="hkGrid"></div>'
    const want = $('.hkWant'), box = $('.hkGrid')
    box.style.setProperty('--n', grid)
    c.want.forEach(i => { const b = document.createElement('b'); b.textContent = c.grid[i]; want.append(b) })
    const mark = () => [...want.children].forEach((b, i) => b.className = i < n ? 'ok' : i === n ? 'now' : '')
    c.grid.forEach((s, i) => box.append(button(s, e => {
      if (i !== c.want[n]) return slip(4)
      blip(660 + n * 90)
      e.currentTarget.className = 'ok'
      e.currentTarget.disabled = true
      n++
      mark()
      if (n === c.want.length) passed()
    })))
    mark()
    lock = { solve: () => c.want.slice(n).forEach(i => box.children[i].click()) }
  }
  function wire({ grid }) {
    const p = cables(grid, Math.random)
    body.innerHTML = '<p class="hkNote">タイルをおすと回る。左の<b>入口</b>から、右の<b>出口</b>まで光をつなぐ。</p><div class="hkWires"></div>'
    const box = $('.hkWires')
    box.style.setProperty('--n', grid)
    const arms = [[N, '50,50 50,0'], [E, '50,50 100,50'], [S, '50,50 50,100'], [W, '50,50 0,50']]
    let over = false
    const draw = () => {
      const { live, done } = flow(p)
      ;[...box.children].forEach((b, i) => b.classList.toggle('on', live.has(i)))
      if (done && !over) { over = true; const mine = run; setTimeout(() => run && run === mine && passed(), 380) }
    }
    p.tiles.forEach((m, i) => {
      const b = button(`<svg viewBox="0 0 100 100"><g>${arms.filter(([bit]) => m & bit).map(([, d]) => `<polyline points="${d}"/>`).join('')}<circle cx="50" cy="50" r="13"/></g></svg>`, () => {
        if (over) return
        p.tiles[i] = turn(p.tiles[i])
        b.turns = (b.turns ?? 0) + 1
        b.querySelector('g').style.transform = `rotate(${b.turns * 90}deg)`
        blip(330 + i * 9, .04)
        draw()
      })
      b.setAttribute('aria-label', 'タイル' + (i + 1))
      if (i === p.from * grid) b.classList.add('from')
      if (i === p.to * grid + grid - 1) b.classList.add('to')
      box.append(b)
    })
    draw()
    lock = { solve: passed }
  }
  function gaze({ hits }) {
    let n = 0, gap, start = time, rest = 0
    body.innerHTML = '<p class="hkNote">光が<b>緑のすき間</b>に入ったときに、止める。</p><div class="hkBeam"><s></s><u></u></div><div class="hkDots"></div>'
    const lane = $('.hkBeam'), hole = lane.children[0], light = lane.children[1], dots = $('.hkDots')
    const speed = () => .62 + run.level * .16 + n * .07
    const fresh = () => {
      gap = gapFor(n, run.level, Math.random)
      Object.assign(hole.style, { left: gap.at * 100 + '%', width: gap.w * 100 + '%' })
      dots.textContent = '●'.repeat(n) + '○'.repeat(hits - n)
      start = time
    }
    const stop = () => {
      if (time < rest) return
      rest = time + .22
      const x = beam(time - start, speed())
      if (x < gap.at - .012 || x > gap.at + gap.w + .012) return slip(5)
      blip(700 + n * 120, .09)
      if (++n === hits) return passed()
      fresh()
    }
    body.append(button('止める', stop, 'wide big'))
    fresh()
    lock = { stop, tick() { light.style.left = beam(time - start, speed()) * 100 + '%' }, inside: () => { const x = beam(time - start, speed()); return x > gap.at + .02 && x < gap.at + gap.w - .02 } }
  }
  async function done() {
    const level = run.level, seconds = Math.max(1, Math.round((Date.now() - run.from) / 1000))
    run = lock = null
    view = 'wait'
    trace.hidden = true
    title.textContent = '侵入成功'
    body.innerHTML = '<p class="hkBig">データを転送中……</p>'
    const got = await wallet().ask({ k: 'crack', level })
    if (root.hidden || view !== 'wait') return
    view = 'end'
    blip(523, .1); setTimeout(() => blip(659, .1), 110); setTimeout(() => blip(784, .1), 220); setTimeout(() => blip(1047, .3), 330)
    react(true)
    const f = got && got.file !== null && files[got.file], poi = got?.poi
    body.innerHTML = `<p class="hkBig">ACCESS GRANTED</p><p class="hkNote">${seconds}秒で突破した。${poi ? `<b class="pay">${poi}ポイ</b>を手に入れた${got.left ? '（きょうはあと' + got.left + '回）' : '（きょうの分はここまで）'}` : got ? 'きょうの分のポイは、もうもらっている。' : '街とつながっていないので、何も持ち帰れなかった。'}</p>${f ? `<div class="hkFile"><b>${esc(f[0])}</b><p>${esc(f[1])}</p></div>` : got ? '<p class="hkNote">ファイルは、もう全部手に入れている。</p>' : ''}`
    const row = document.createElement('div')
    row.className = 'hkRow'
    row.append(button('もう一度', () => begin(level)), button('接続先をえらぶ', menu), button('おわる', leave))
    body.append(row)
  }
  function fail(why, own) {
    const level = run.level
    run = lock = null
    view = 'end'
    trace.hidden = true
    title.textContent = own ? '切断' : '逆探知された'
    body.innerHTML = `<p class="hkBig ${own ? '' : 'red'}">${own ? 'DISCONNECTED' : 'ACCESS DENIED'}</p><p class="hkNote">${why}。${own ? '' : 'アジトの警報が鳴っている！'}</p>`
    const row = document.createElement('div')
    row.className = 'hkRow'
    row.append(button('もう一度', () => begin(level)), button('接続先をえらぶ', menu), button('おわる', leave))
    body.append(row)
    if (own) return
    alarm()
    react(false)
    for (let i = 0; i < 5; i++) setTimeout(() => blip(i % 2 ? 620 : 830, .3, 'square', .045), i * 320)
  }
  return {
    camera, click() {},
    open(machine) {
      unit = machine.unit
      root.hidden = false
      lines = []
      log.textContent = ''
      menu()
    },
    close() { root.hidden = true; run = lock = null; root.classList.remove('hit') },
    frame(now, dt) {
      time = now
      const wide = innerWidth / innerHeight
      camera.aspect = wide
      camera.position.set(2.62, 1.5, -92.62)
      camera.rotation.set(-.12, -half, 0, 'YXZ')
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      if (!run) return
      const k = Math.max(0, run.end - time) / run.whole
      trace.firstChild.style.width = (1 - k) * 100 + '%'
      trace.classList.toggle('near', k < .3)
      if (k < .3 && time - beeped > .35 + k * 1.6) { beeped = time; blip(1180, .04, 'square', .025) }
      lock?.tick?.()
      if (!k) fail('時間切れで、居場所を知られた')
    },
    key(e) {
      if (e.code === 'Escape') { e.preventDefault(); return $('[data-exit]').click() }
      if (lock?.stop && (e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); lock.stop() }
    },
    look: () => ({ view, lock: run?.at, left: run && run.end - time }),
    // For the checks: solves the lock that is on the screen.
    set(v) {
      if (v === 'fail') return run && fail('時間切れで、居場所を知られた')
      if (typeof v === 'number') return begin(v)
      if (lock?.solve) return lock.solve()
      if (lock?.inside?.()) lock.stop()
    },
  }
}
