import { visitors } from './visitors.js'
import { roomBroadcast } from './room-broadcast.js'
const $ = (id) => document.getElementById(id)
const endpoint = 'wss://gikorave-multiplayer.dropvault.workers.dev/town'

export function townChat(player, scene, onExit, options) {
  const panel = $('townPanel'),
    count = $('townCount'),
    join = $('townJoin'),
    info = $('townInfo')
  const list = $('townList'),
    log = $('townLog'),
    form = $('townForm'),
    input = $('townText')
  const peers = new Map(),
    muted = new Set()
  let socket,
    self,
    timer,
    pulse,
    retries = 0,
    active = false
  const guests = visitors(scene, player, peers, muted, send, options.view, options.cruise, options.seaside)
  const live = roomBroadcast(send, peers, { player, find: guests.find, ...options })
  function select(town) {
    if ($('log').hidden) $('fold').click()
    panel.hidden = !town
    $('townTab').setAttribute('aria-pressed', town)
    $('localTab').setAttribute('aria-pressed', !town)
    if (town) {
      $('townTab').classList.remove('unread')
      log.scrollTop = log.scrollHeight
    }
  }
  function invitation(error = '') {
    info.textContent = error || '接続を再開できます。'
  }
  $('townTab').onclick = () => select(true)
  $('localTab').onclick = () => select(false)
  function button(label, action) {
    const el = document.createElement('button')
    el.textContent = label
    el.onclick = action
    return el
  }
  function roster(open = !list.hidden) {
    count.textContent = self
      ? '参加者 ' + peers.size + '人 ' + (open ? '▴' : '▾')
      : active
        ? '接続中…'
        : '未参加'
    count.disabled = !self
    count.setAttribute('aria-expanded', open)
    list.hidden = !open
    log.hidden = !self || open
    form.hidden = !self
    join.textContent = active ? '街を出る' : '再接続'
    $('townTab').textContent = '街チャット' + (self ? ' ' + peers.size : '')
    list.replaceChildren()
    if (!open) return
    for (const [id, name] of peers) {
      const row = document.createElement('div')
      row.className = 'townRow'
      row.textContent = name
      if (id === self.id) row.append(button('ニックネーム変更', () => requestExit(true)))
      else
        row.append(
          button(muted.has(id) ? '表示する' : '非表示', () => {
            if (muted.has(id)) muted.delete(id)
            else muted.add(id)
            for (const item of log.children) if (item.dataset.id === id) item.hidden = muted.has(id)
            roster()
          }),
        )
      list.append(row)
    }
  }
  count.onclick = () => roster(list.hidden)
  function line(text, post) {
    if (post && (!peers.has(post.id) || muted.has(post.id))) return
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
          if (confirm('この発言と送信者名を管理者に通報しますか？（最大24時間保存）'))
            send({ type: 'report', id: post.id, key: post.key })
        })
        author.title = 'この発言を通報'
        row.append(author)
        if (panel.hidden || $('log').hidden) $('townTab').classList.add('unread')
      }
    }
    row.append(text)
    log.append(row)
    if (log.childElementCount > 80) log.firstChild.remove()
    log.scrollTop = log.scrollHeight
  }
  function send(data) {
    if (socket?.readyState === 1) socket.send(JSON.stringify(data))
  }
  function reset() {
    clearTimeout(timer)
    clearInterval(pulse)
    guests.disconnect()
    options.notices?.receive(null,null)
    options.match?.(null,null)
    options.shogi?.(null,null)
    live.disconnect()
    if (options.music) options.music.shared = false
    const old = socket
    const wasOnline = !!self
    socket = self = null
    if (wasOnline) { options.cruise?.disconnect(); options.seaside?.reset() }
    old?.close()
    peers.clear()
    muted.clear()
    roster(false)
  }
  function leave(error = '') {
    active = false
    send({ type: 'leave' })
    reset()
    log.replaceChildren()
    input.value = ''
    $('townTab').classList.remove('unread')
    invitation(error)
  }
  function requestExit(rename = false) {
    const prompt = rename ? 'いったん退室して、入室画面でニックネームを変更しますか？' : '街を出て入室画面に戻りますか？'
    if (!confirm(prompt + '\n配信・受信とチャット接続は終了します。')) return
    leave()
    onExit(rename)
  }
  function lost(code) {
    reset()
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
      if (socket === ws) send({ type: 'join', name: player.name, sent: Date.now(), writer:options.notices?.writer })
    }
    ws.onclose = (e) => {
      if (socket === ws) lost(e.code)
    }
    ws.onmessage = (e) => {
      if (socket !== ws) return
      const m = JSON.parse(e.data)
      if (m.type === 'welcome') {
        self = m.self
        for (const p of [self, ...m.peers]) peers.set(p.id, p.name)
        options.seaside?.reset()
        options.seaside?.reserveUntil(m.pianoUntil)
        guests.connect(self.id)
        options.notices?.receive(m.notes,self.id)
        options.match?.(m.match,self.id)
        options.shogi?.(m.shogi ?? null,self.id)
        live.connect(self.id)
        options.music?.receive(m)
        options.cruise?.connect(m.departure)
        info.textContent = self.name + ' で参加中'
        log.replaceChildren()
        roster(false)
        line('街全体に届きます。発言者名から通報できます。')
        pulse = setInterval(() => send({ type: 'ping', sent: Date.now() }), 25000)
        timeout(65000)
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
      } else if (m.type === 'gesture') {
        guests.gesture(m.id, m.kind)
      } else if (m.type === 'pose' || m.type === 'gone') {
        guests.receive(m)
      } else if (m.type === 'live') {
        live.receive(m)
      } else if (m.type === 'music') {
        options.music?.receive(m)
      } else if (m.type === 'pong') {
        options.music?.receive(m)
        options.cruise?.schedule(m.departure)
        retries = 0
        timeout(65000)
      } else if (m.type === 'joined') {
        peers.set(m.peer.id, m.peer.name)
        options.peersChanged?.()
        line(m.peer.name + ' が参加しました')
        roster()
      } else if (m.type === 'left') {
        if (peers.has(m.id)) line(peers.get(m.id) + ' が退出しました')
        guests.receive(m)
        peers.delete(m.id)
        muted.delete(m.id)
        options.peersChanged?.()
        roster()
      } else if (m.type === 'post') {
        guests.say(m.id, m.text)
        line(m.text, m)
      } else if (m.type === 'notice') {
        line(m.text)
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
    send({ type: 'say', text: input.value.trim() })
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
    note(payload) {
      if (!self || socket?.readyState!==1) return false
      send({type:'notes',...payload})
      return true
    },
    gesture(kind) { if (self) send({ type: 'gesture', kind }) },
    drink(act,id) { if (self) send({ type: 'drink', act, id }) },
    requestMusic(command) {
      if (!self || socket?.readyState !== 1) return false
      send(command)
      return true
    },
    directory: live.directory,
    position: guests.position,
    bindLive: live.bind,
    enter() {
      join.click()
      select(true)
    },
    local: () => select(false),
    move(id) {
      guests.move(id)
      live.move(id)
    },
    frame(now, dt, camera, time, beat, labels, ground) {
      guests.frame(now, dt, camera, time, beat, labels, ground)
      live.frame(now, camera, ground)
    },
    nearby: guests.nearby,
  }
}
