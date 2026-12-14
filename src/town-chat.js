const $ = id => document.getElementById(id)
const endpoint = 'wss://gikorave-multiplayer.dropvault.workers.dev/town'

export function townChat(player) {
  const panel = $('townPanel'), count = $('townCount'), join = $('townJoin'), info = $('townInfo')
  const list = $('townList'), log = $('townLog'), form = $('townForm'), input = $('townText')
  const peers = new Map(), muted = new Set()
  let socket, self, timer, pulse, retries = 0, active = false
  function select(town) {
    if (town && $('log').hidden) $('fold').click()
    panel.hidden = !town
    $('townTab').setAttribute('aria-pressed', town)
    $('localTab').setAttribute('aria-pressed', !town)
    if (town) {
      $('townTab').classList.remove('unread')
      log.scrollTop = log.scrollHeight
      if (!active) invitation()
    }
  }
  function invitation(error = '') {
    info.textContent = error + '「' + player.name + '」で参加すると、名前と街での発言が参加者全員に見えます。NPCとの会話は自分だけに表示されます。'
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
    count.textContent = self ? '参加者 ' + peers.size + '人 ' + (open ? '▴' : '▾') : active ? '接続中…' : '未参加'
    count.disabled = !self
    count.setAttribute('aria-expanded', open)
    list.hidden = !open
    log.hidden = !self || open
    form.hidden = !self
    join.textContent = self ? '退出' : active ? '中止' : '参加する'
    $('townTab').textContent = '街チャット' + (self ? ' ' + peers.size : '')
    list.replaceChildren()
    if (!open) return
    for (const [id, name] of peers) {
      const row = document.createElement('div')
      row.className = 'townRow'
      row.textContent = name
      if (id !== self.id) row.append(button(muted.has(id) ? '表示する' : '非表示', () => {
        if (muted.has(id)) muted.delete(id)
        else muted.add(id)
        for (const item of log.children) if (item.dataset.id === id) item.hidden = muted.has(id)
        roster()
      }))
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
        if (panel.hidden) $('townTab').classList.add('unread')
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
    const old = socket
    socket = self = null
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
    } catch { return lost() }
    const timeout = ms => {
      clearTimeout(timer)
      timer = setTimeout(() => lost(), ms)
    }
    timeout(10000)
    ws.onopen = () => {
      if (socket === ws) send({ type: 'join', name: player.name })
    }
    ws.onclose = e => {
      if (socket === ws) lost(e.code)
    }
    ws.onmessage = e => {
      if (socket !== ws) return
      const m = JSON.parse(e.data)
      if (m.type === 'welcome') {
        self = m.self
        for (const p of [self, ...m.peers]) peers.set(p.id, p.name)
        info.textContent = self.name + ' で参加中'
        log.replaceChildren()
        roster(false)
        line('街全体に届きます。発言者名から通報できます。')
        pulse = setInterval(() => send({ type: 'ping' }), 25000)
        timeout(65000)
      } else if (m.type === 'pong') {
        retries = 0
        timeout(65000)
      } else if (m.type === 'joined') {
        peers.set(m.peer.id, m.peer.name)
        line(m.peer.name + ' が参加しました')
        roster()
      } else if (m.type === 'left') {
        if (peers.has(m.id)) line(peers.get(m.id) + ' が退出しました')
        peers.delete(m.id)
        muted.delete(m.id)
        roster()
      } else if (m.type === 'post') line(m.text, m)
      else if (m.type === 'notice') line(m.text)
    }
  }
  join.onclick = () => {
    if (active) return leave()
    active = true
    retries = 0
    info.textContent = ''
    roster(false)
    connect()
  }
  form.onsubmit = e => {
    e.preventDefault()
    if (!self || panel.hidden || !input.value.trim()) return
    send({ type: 'say', text: input.value.trim() })
    input.value = ''
    roster(false)
  }
  window.addEventListener('pagehide', () => leave())
  window.addEventListener('offline', () => {
    if (active) leave('オフラインのため一人用に戻りました。')
  })
  return { local: () => select(false) }
}
