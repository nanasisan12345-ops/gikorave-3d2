import { turnedAway } from './guard.js'
import { visitors } from './visitors.js'
import { roomBroadcast } from './room-broadcast.js'
import { areaOf, areaName } from './chat-area.js'
import { language, t } from './language.js'
import { setWantsWords, wantsWords } from './tongues.js'
import { isKeep } from './keep.js'
import { chatNotes } from './chat-notes.js'
const $ = (id) => document.getElementById(id)
const endpoint = 'wss://gikorave-multiplayer.dropvault.workers.dev/town'

export function townChat(player, scene, onExit, options) {
  const panel = $('townPanel'),
    count = $('townCount'),
    join = $('townJoin'),
    info = $('townInfo')
  const list = $('townList'),
    // Two separate conversations: the whole town, and the place where one stands.
    tabs = { all: $('townTab'), here: $('hereTab') },
    logs = { all: $('townLog'), here: $('hereLog') },
    form = $('townForm'),
    input = $('townText')
  const peers = new Map(),
    muted = new Set()
  let socket,
    self,
    timer,
    pulse,
    retries = 0,
    active = false,
    scope = 'all',
    room = 'street',
    door,
    here = [],
    seen = '',
    marked,
    nextLook = 0
  // Who the server says is the keeper of the town: a name in gold.
  const wardens = new Set()
  // What was said lately, to put its translation below it.
  const spoken = new Map()
  let canTranslate = false, asked, askLater
  // The room of everybody, as the server knows it. An older one does not tell.
  const rooms = new Map()
  // The room of the keeper (worker/keep.js). With a key one comes in there and nowhere else, also when the
  // line breaks and is joined again: nobody appears in the streets without having chosen to.
  let veil = null, keepLog = false, reach = [], turned = ''
  // While the town is closed: for how long still, and the key of somebody who may come in all the same.
  let closedFor = 0, pass
  const insiders = new Map()
  // What the keeper had to say to everybody, in the chat of the town and above whatever is open instead.
  const keeperNotes = chatNotes({ log: logs.all, fold: $('fold'), folded: () => $('log').hidden, put: pin => { const at = panel.hidden ? $('log') : list; if (pin.nextElementSibling !== at) at.before(pin) } })
  const crowd = () => veil ? [...peers.keys()].filter(id => id !== self?.id && !insiders.has(id)) : [...peers.keys()]
  // Leaves like anybody who leaves, and comes in again the other way.
  function change(next) {
    options.bank?.flush(true)
    send({ type: 'leave' })
    reset()
    veil = next
    if (!active) return
    keepLog = true
    retries = 0
    info.textContent = ''
    roster(false)
    connect()
  }
  function crown(id, on) {
    if (!id || wardens.has(id) === !!on) return
    on ? wardens.add(id) : wardens.delete(id)
    roster()
  }
  const guests = visitors(scene, player, peers, muted, send, options.view, options.cruise, options.seaside)
  const live = roomBroadcast(send, peers, { player, find: guests.find, ...options })
  // Tells the server in which language one reads, once the choice has settled.
  function askWords() {
    panel.classList.toggle('noWords', !wantsWords())
    clearTimeout(askLater)
    askLater = setTimeout(() => {
      const to = wantsWords() ? language() : ''
      if (!self || !canTranslate || to === asked) return
      asked = to
      send({ type: 'tongue', to })
    }, 400)
  }
  function translated(m) {
    const said = spoken.get(m.key)
    if (!wantsWords() || m.to !== language() || !said?.row.isConnected || muted.has(m.id)) return
    const log = said.row.parentElement, low = log.scrollHeight - log.scrollTop - log.clientHeight < 24
    const words = document.createElement('small')
    words.className = 'inWords'
    words.lang = m.to
    words.textContent = m.text
    said.row.append(words)
    if (low) log.scrollTop = log.scrollHeight
    guests.sayAgain(m.id, said.text, '🌐 ' + m.text)
  }
  const area = () => areaOf(room, player.x, player.z)
  const place = () => door || areaName(area()) || 'この場所'
  function select(next) {
    if ($('log').hidden) $('fold').click()
    panel.hidden = !next
    if (next) scope = next
    keeperNotes.close()
    for (const key in tabs) tabs[key].setAttribute('aria-pressed', next === key)
    $('localTab').setAttribute('aria-pressed', !next)
    if (next) roster(false)
    opened()
    keeperNotes.look()
  }
  function opened() {
    if (panel.hidden || $('log').hidden) return
    tabs[scope].classList.remove('unread')
    down(logs[scope])
  }
  const down = log => log === logs.all ? keeperNotes.down() : log.scrollTop = log.scrollHeight
  // People come and go without a word, so look again a few times a second.
  function look(now) {
    if (!self || now < nextLook) return
    nextLook = now + 400
    here = guests.at(area())
    const key = place() + here.join()
    if (key === seen) return
    seen = key
    roster()
  }
  function invitation(error = '') {
    info.textContent = error || '接続を再開できます。'
  }
  for (const key in tabs) tabs[key].onclick = () => select(key)
  $('localTab').onclick = () => select(false)
  function button(label, action) {
    const el = document.createElement('button')
    el.textContent = label
    el.onclick = action
    return el
  }
  function roster(open = !list.hidden) {
    const local = scope === 'here', people = local ? [self?.id, ...here] : crowd(), mute = !!veil && !local
    count.textContent = self
      ? (local ? 'ここにいる人 ' : '参加者 ') + people.length + '人 ' + (open ? '▴' : '▾')
      : active
        ? '接続中…'
        : '未参加'
    count.disabled = !self
    count.setAttribute('aria-expanded', open)
    list.hidden = !open
    for (const key in logs) logs[key].hidden = !self || open || key !== scope
    form.hidden = !self || mute
    join.textContent = active ? '街を出る' : '再接続'
    tabs.all.textContent = '街全体' + (self ? ' ' + crowd().length : '')
    tabs.here.textContent = 'この場所' + (self ? ' ' + (here.length + 1) : '')
    if (self) info.textContent = mute ? '姿を隠しています。街の会話は読むだけです' : local ? place() + 'にいる人だけに届きます' : self.name + ' で参加中'
    // With a notice above the lines this one gives way to it, unless it says more than one's own name.
    info.classList.toggle('plain', !!self && !mute && !local)
    input.placeholder = local ? 'ここにいる人に話す' : '街のみんなに話す'
    input.ariaLabel = local ? 'この場所の人への発言' : '街全体への発言'
    list.replaceChildren()
    keeperNotes.look()
    if (!open) return
    for (const id of people) {
      const name = peers.get(id)
      if (!name) continue
      const row = document.createElement('div')
      row.className = 'townRow'
      const label = document.createElement('span')
      label.textContent = name
      label.classList.toggle('wardenName', wardens.has(id))
      row.append(label)
      if (id === self.id) row.append(button('ニックネーム変更', () => requestExit(true)))
      else
        row.append(
          button(muted.has(id) ? '表示する' : '非表示', () => {
            if (muted.has(id)) muted.delete(id)
            else muted.add(id)
            for (const log of Object.values(logs))
              for (const item of log.children) if (item.dataset.id === id) item.hidden = muted.has(id)
            roster()
          }),
        )
      list.append(row)
    }
  }
  count.onclick = () => roster(list.hidden)
  function line(text, post, to = 'all') {
    if (post && (!peers.has(post.id) || muted.has(post.id))) return
    const log = logs[to]
    // Lines from an earlier place stay readable, so say where the next ones are from.
    if (post && to === 'here' && marked !== place()) {
      const mark = document.createElement('div')
      mark.className = 'areaMark'
      mark.append((marked = place()))
      log.append(mark)
    }
    const row = document.createElement(post ? 'p' : 'div')
    if (post) {
      row.dataset.id = post.id
      const name = peers.get(post.id)
      if (post.id === self.id) {
        const me = document.createElement('b')
        me.textContent = name
        row.append(me)
      } else {
        const author = button(name, () => {
          if (confirm(t('この発言と送信者名を管理者に通報しますか？（最大24時間保存）')))
            send({ type: 'report', id: post.id, key: post.key })
        })
        author.title = 'この発言を通報'
        row.append(author)
        if (panel.hidden || $('log').hidden || scope !== to) tabs[to].classList.add('unread')
      }
    }
    if (post?.warden) row.firstChild.classList.add('wardenName')
    row.append(text)
    log.append(row)
    if (post?.key) {
      spoken.set(post.key, { row, text })
      if (spoken.size > 60) spoken.delete(spoken.keys().next().value)
    }
    while (log.childElementCount > 80) log.firstChild.remove()
    down(log)
    if (log === logs.all) keeperNotes.look()
    return row
  }
  function send(data) {
    // In the own list too, the name is gold only in the suit.
    if (data.type === 'pose') crown(self?.id, data.robe)
    if (socket?.readyState === 1) socket.send(JSON.stringify(data))
  }
  function reset() {
    clearTimeout(timer)
    clearInterval(pulse)
    clearTimeout(askLater)
    spoken.clear()
    guests.disconnect()
    options.notices?.receive(null,null)
    options.bank?.disconnect()
    options.match?.(null,null)
    options.shogi?.(null,null)
    options.cards?.disconnect()
    options.bowling?.disconnect()
    options.easel?.disconnect()
    options.desk?.disconnect()
    options.dome?.disconnect()
    options.hideout?.disconnect()
    options.karaoke?.disconnect()
    options.booth?.disconnect()
    options.bikes?.disconnect()
    live.disconnect()
    if (options.music) options.music.shared = false
    const old = socket
    const wasOnline = !!self
    socket = self = null
    if (wasOnline) { options.cruise?.disconnect(); options.seaside?.reset() }
    old?.close()
    peers.clear()
    rooms.clear()
    wardens.clear()
    insiders.clear()
    muted.clear()
    here = []
    seen = ''
    roster(false)
  }
  function wipe() {
    for (const key in logs) logs[key].replaceChildren()
    marked = null
    keeperNotes.forget()
  }
  function leave(error = '') {
    active = keepLog = false
    pass = undefined
    options.bulletin?.clear()
    options.bank?.flush(true)
    send({ type: 'leave' })
    reset()
    wipe()
    input.value = ''
    for (const key in tabs) tabs[key].classList.remove('unread')
    invitation(error)
  }
  function requestExit(rename = false) {
    const prompt = rename ? 'いったん退室して、入室画面でニックネームを変更しますか？' : '街を出て入室画面に戻りますか？'
    if (!confirm(t(prompt + '\n配信・受信とチャット接続は終了します。'))) return
    leave()
    veil = null
    onExit(rename)
  }
  function lost(code) {
    const was = veil
    reset()
    // Not let in, or no longer: back to the town, like everybody.
    if (was && [4001, 4005, 4006].includes(code)) {
      veil = null
      keepLog = true
      retries = 0
      options.keep?.barred(code)
      return connect()
    }
    // The same key was used somewhere else; here it stays quiet until one asks again.
    if (code === 4007) return leave('別の画面で同じ部屋を開いたので、ここの接続を切りました。')
    // Sent out by the keeper, or not let in. It does not try again by itself.
    if (code === 4008) {
      const text = turned || '管理人が、あなたの入室を止めています。'
      turned = ''
      options.toast?.(text)
      return leave(text)
    }
    // Closed for a while. Whoever may come in anyway shows the key, once.
    if (code === 4009) {
      const key = !pass && options.keep?.key?.(), rest = closedFor, text = turned || '街はメンテナンス中です。'
      turned = ''
      if (key) { pass = key; retries = 0; return connect() }
      leave(text)
      return options.bulletin?.shutOut(rest)
    }
    if (code === 4001) return leave('満員です。')
    if (code === 4003) return leave('名前を変更してください。')
    if (code === 1008) return leave('送信制限のため退出しました。')
    if (retries++ >= 2 || !navigator.onLine) return leave('接続できないため一人用に戻りました。')
    info.textContent = '再接続しています（' + retries + '/2）'
    timer = setTimeout(connect, retries * 1800)
  }
  function connect() {
    let ws
    try {
      ws = socket = new WebSocket(endpoint)
    } catch {
      return lost()
    }
    const timeout = (ms) => {
      clearTimeout(timer)
      timer = setTimeout(() => lost(), ms)
    }
    timeout(10000)
    ws.onopen = () => {
      if (socket === ws) send({ type: 'join', name: player.name, sent: Date.now(), writer:options.notices?.writer, keep: veil?.key, pass })
    }
    ws.onclose = (e) => {
      if (socket === ws) lost(e.code)
    }
    ws.onmessage = (e) => {
      if (socket !== ws) return
      const m = JSON.parse(e.data)
      if (m.type === 'welcome') {
        // A town server that knows nothing of the room would have let everybody see who comes.
        if (veil && !m.keep) return lost(4005)
        self = m.self
        pass = undefined
        for (const p of [self, ...m.peers]) {
          peers.set(p.id, p.name)
          if (p.in) insiders.set(p.id, p.in)
        }
        options.seaside?.reset()
        options.seaside?.reserveUntil(m.pianoUntil)
        guests.connect(self.id)
        if (veil) options.keep?.welcome(m.keep)
        options.notices?.receive(m.notes,self.id)
        options.match?.(m.match,self.id)
        options.shogi?.(m.shogi ?? null,self.id)
        options.cards?.connect(self.id, !!m.cards)
        options.bowling?.connect(self.id, !!m.bowling)
        options.easel?.connect(self.id, !!m.easel)
        options.desk?.connect(!!m.desk, !!m.reply)
        options.dome?.connect(!!m.dome)
        options.hideout?.connect(!!m.hideout)
        options.karaoke?.connect(self.id, !!m.karaoke)
        options.booth?.connect(self.id, !!m.booth)
        options.bikes?.connect(m.bikes, m.now)
        for (const id in m.places) rooms.set(id, m.places[id])
        // A server from before the longer lines would turn them away.
        input.maxLength = m.say ?? 80
        canTranslate = !!m.tongue
        asked = undefined
        askWords()
        live.connect(self.id)
        // A town server from before the purses would not understand.
        if (m.bank) options.bank?.connect(send)
        options.music?.receive(m)
        options.cruise?.connect(m.departure)
        if (!keepLog) wipe()
        keepLog = false
        // How the lines reach others is said anew; above the list it says so for the room of the keeper.
        for (const row of reach) row.remove()
        // A town server from before the split would send these lines to everybody.
        tabs.here.hidden = !m.areas
        if (!m.areas && scope === 'here') select('all')
        roster(false)
        if (veil) {
          reach = [line('ここから先は、街の会話を読むだけです。')]
        } else {
          reach = [line('街全体に届きます。発言者名から通報できます。'), line('場所を移ると、移った先の人に届きます。', null, 'here')]
        }
        options.bulletin?.receive(m.town)
        pulse = setInterval(() => send({ type: 'ping', sent: Date.now() }), 25000)
        timeout(65000)
      } else if (m.type === 'keep') {
        options.keep?.receive(m)
      } else if (m.type === 'guard') {
        turned = turnedAway(m)
        closedFor = m.rest ?? 0
      } else if (m.type === 'town') {
        options.bulletin?.receive(m)
      } else if (m.type === 'attraction') {
        options.seaside?.receive(m,self.id)
        if (m.pose && m.pose.id !== self.id) guests.receive(m.pose)
      } else if (m.type === 'cruise') {
        options.cruise?.receive(m, self.id)
        if (m.pose && m.pose.id !== self.id) guests.receive(m.pose)
      } else if (m.type === 'match') {
        options.match?.(m.match, self?.id, m.reason)
      } else if (m.type === 'shogi') {
        options.shogi?.(m.match, self?.id, m.reason)
      } else if (m.type === 'cards') {
        options.cards?.receive(m)
      } else if (m.type === 'bowling') {
        options.bowling?.receive(m)
      } else if (m.type === 'easel') {
        options.easel?.receive(m)
      } else if (m.type === 'desk') {
        options.desk?.receive(m)
      } else if (m.type === 'dome') {
        options.dome?.receive(m)
      } else if (m.type === 'hideout') {
        options.hideout?.receive(m)
      } else if (m.type === 'karaoke') {
        options.karaoke?.receive(m)
      } else if (m.type === 'booth') {
        options.booth?.receive(m)
      } else if (m.type === 'bikes') {
        options.bikes?.receive(m)
      } else if (m.type === 'shogiError') {
        options.toast(m.text)
        options.shogiError?.(m.text)
      } else if (m.type === 'matchError') {
        options.toast(m.text)
        options.matchError?.(m.text)
      } else if (m.type === 'notes') {
        options.notices?.receive(m)
      } else if (m.type === 'drink') {
        if (m.act !== 'offer' || !muted.has(m.id)) options.drink(m, peers.get(m.id) || 'ゲスト')
      } else if (m.type === 'tandem') {
        if (m.act !== 'ask' || !muted.has(m.id)) options.tandem?.({ ...m, name: peers.get(m.id) || 'ゲスト' })
      } else if (m.type === 'bank') {
        if (m.act !== 'offer' || !muted.has(m.id)) options.bank?.receive({ ...m, name: peers.get(m.id) })
        // From now on the server knows whose purse is open.
        if (m.act === 'open' || m.act === 'keeper') { guests.again(); options.desk?.again() }
      } else if (m.type === 'gesture') {
        guests.gesture(m.id, m.kind)
      } else if (m.type === 'pose' || m.type === 'gone') {
        guests.receive(m)
        if (m.type === 'pose') crown(m.id, m.warden)
      } else if (m.type === 'live') {
        if (m.op === 'at') rooms.set(m.id, m.room)
        else live.receive(m)
        if (m.op === 'status') options.keep?.aired?.()
      } else if (m.type === 'music') {
        options.music?.receive(m)
      } else if (m.type === 'pong') {
        options.music?.receive(m)
        options.cruise?.schedule(m.departure)
        retries = 0
        timeout(65000)
      } else if (m.type === 'joined') {
        peers.set(m.peer.id, m.peer.name)
        if (m.peer.in) insiders.set(m.peer.id, m.peer.in)
        options.peersChanged?.()
        line(m.peer.name + (m.peer.in ? ' が部屋に入りました' : ' が参加しました'), null, m.peer.in ? 'here' : 'all')
        roster()
      } else if (m.type === 'left') {
        const inner = insiders.delete(m.id)
        if (peers.has(m.id)) line(peers.get(m.id) + (inner ? ' が部屋を出ました' : ' が退出しました'), null, inner ? 'here' : 'all')
        guests.receive(m)
        peers.delete(m.id)
        rooms.delete(m.id)
        wardens.delete(m.id)
        muted.delete(m.id)
        options.peersChanged?.()
        roster()
      } else if (m.type === 'post') {
        guests.say(m.id, m.text)
        if (peers.has(m.id) && !muted.has(m.id)) options.easel?.posted({ id: m.id, name: peers.get(m.id), text: m.text, scope: m.scope })
        line(m.text, m, m.scope === 'here' ? 'here' : 'all')
      } else if (m.type === 'words') {
        if (!m.rest) translated(m)
        else if (wantsWords()) line('今日の自動翻訳はここまでです。日本時間の朝9時にまた使えます。', null, scope)
      } else if (m.type === 'notice') {
        line(m.text, null, scope)
        if (m.music || m.drink) options.toast?.(m.text)
      }
    }
  }
  join.onclick = () => {
    if (active) return requestExit()
    active = true
    retries = 0
    info.textContent = ''
    roster(false)
    connect()
  }
  form.onsubmit = (e) => {
    e.preventDefault()
    if (!self || panel.hidden || !input.value.trim()) return
    send({ type: 'say', text: input.value.trim(), scope: scope === 'here' ? 'here' : undefined })
    input.value = ''
    roster(false)
  }
  window.addEventListener('pagehide', () => leave())
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && !active && !$('game').hidden) join.click()
  })
  window.addEventListener('offline', () => {
    if (active) leave('オフラインのため一人用に戻りました。')
  })
  return {
    requestExit,
    get online() { return !!self },
    rejoin() { if (!active) join.click() },
    // What the keeper has to say to everybody (bulletin.js), the most important first.
    notes(all) {
      if (!keeperNotes.show(all)) return
      if (panel.hidden || $('log').hidden || scope !== 'all') tabs.all.classList.add('unread')
    },
    look: keeperNotes.look,
    channels: live.channels,
    // Into the room of the keeper and out of it again. `unveil` does nothing for whoever is in the town.
    veil(key) {
      if (!self || veil) return false
      change({ key })
      select('here')
      return true
    },
    unveil() {
      if (!veil) return
      change(null)
      if (scope === 'here') select('all')
    },
    get veiled() { return !!veil },
    keep(payload) {
      if (!self || socket?.readyState !== 1) return false
      send({ type: 'keep', ...payload })
      return true
    },
    // Everybody who can be seen in the town, by name.
    townsfolk: () => crowd().filter(id => id !== self?.id).map(id => ({ id, name: peers.get(id), room: rooms.get(id) })),
    // The switch in the settings, and the language when it changes.
    words: { get on() { return wantsWords() }, set on(v) { setWantsWords(v); askWords() }, ask: askWords },
    // Everybody but oneself: in which room, and where there.
    people: () => crowd().filter(id => id !== self?.id).map(id => {
      const at = guests.target(id), room = rooms.get(id) ?? at?.room
      return { id, room, at: at?.room === room ? at : null }
    }),
    hosts: () => live.hosts().map(id => id === self?.id ? 'me' : id),
    attraction(op, ground, track) {
      if (!self || socket?.readyState !== 1) return false
      guests.sync(performance.now(),ground,true)
      send({type:'attraction',op,track})
      return true
    },
    cruise(op, ground) {
      if (!self || socket?.readyState !== 1) return false
      guests.sync(performance.now(), ground, true)
      send({ type: 'cruise', op })
      return true
    },
    opponents: () => [...peers].filter(([id])=>id!==self?.id && !muted.has(id)),
    match(payload) {
      if (!self || socket?.readyState!==1) return false
      send({type:'match',...payload})
      return true
    },
    shogi(payload) {
      if (!self || socket?.readyState!==1) return false
      send({type:'shogi',...payload})
      return true
    },
    cards(payload) {
      if (!self || socket?.readyState!==1) return false
      send({type:'cards',...payload})
      return true
    },
    bowling(payload) {
      if (!self || socket?.readyState!==1) return false
      send({type:'bowling',...payload})
      return true
    },
    easel(payload) {
      if (!self || socket?.readyState!==1) return false
      send({type:'easel',...payload})
      return true
    },
    dome(payload) {
      if (!self || socket?.readyState!==1) return false
      send({type:'dome',...payload})
      return true
    },
    hideout(payload) {
      if (!self || socket?.readyState!==1) return false
      send({type:'hideout',...payload})
      return true
    },
    karaoke(payload) {
      if (!self || socket?.readyState!==1) return false
      send({type:'karaoke',...payload})
      return true
    },
    bikes(payload) {
      if (!self || socket?.readyState!==1) return false
      send({type:'bikes',...payload})
      return true
    },
    booth(payload) {
      if (!self || socket?.readyState!==1) return false
      send({type:'booth',...payload})
      return true
    },
    // The microphone of the karaoke box uses the town's own voice line.
    voice: { sing: live.sing, hush: live.hush, get state() { return live.singing() } },
    // Behind the monitors: people of the streets are shown although one sits in a room.
    watch: guests.watch,
    muted: (id) => muted.has(id),
    desk(payload) {
      if (!self || socket?.readyState!==1) return false
      send({type:'desk',...payload})
      return true
    },
    note(payload) {
      if (!self || socket?.readyState!==1) return false
      send({type:'notes',...payload})
      return true
    },
    gesture(kind) { if (self) send({ type: 'gesture', kind }) },
    tandem(act, id) {
      if (!self || socket?.readyState !== 1) return false
      send({ type: 'tandem', act, id })
      return true
    },
    glide: guests.glide,
    riders: guests.outdoors,
    drink(act,id) { if (self) send({ type: 'drink', act, id }) },
    requestMusic(command) {
      if (!self || socket?.readyState !== 1) return false
      send(command)
      return true
    },
    directory: live.directory,
    position: guests.position,
    figure: guests.figure,
    bindLive: live.bind,
    enter() {
      join.click()
      select('all')
    },
    local: () => select(null),
    opened,
    move(id, name) {
      room = id
      door = name
      nextLook = 0
      guests.move(id)
      live.move(id)
    },
    frame(now, dt, camera, time, beat, labels, ground, eyes) {
      guests.frame(now, dt, camera, time, beat, labels, ground, eyes)
      look(now)
      live.frame(now)
    },
    nearby: guests.nearby,
    outdoors: guests.outdoors,
    person: guests.find,
  }
}
