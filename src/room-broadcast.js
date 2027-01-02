import { captureHint } from './capture-hint.js'
import { venue, venues, viewerLimit, hears, edge, streamAreaName, videoAllowed } from './live-rooms.js'
import { livePeer } from './live-peer.js'
import { listen } from './live-mix.js'
import { voiceGauge } from './voice-gauge.js'

const $ = (id) => document.getElementById(id)
const reasons = {
  busy: 'そのチャンネルは使用中です', room: 'ここでは配信できません',
  full: '視聴人数が上限に達しました', position: '位置を同期中です。少し待ってお試しください',
  rate: '接続が集中しています。しばらく待ってください', gone: '配信が終了しました',
  network: '直接接続と中継接続に失敗しました', distance: '聞こえる範囲の外です',
  unconfigured: '直接接続できず、無料中継は未設定です', provider: '無料中継の利用状況を確認できません',
  auth: '無料中継の認証に失敗しました', credential: '無料中継の一時認証を取得できません',
  invalid: '無料中継の有効期限を確認できません',
  unsafe: '無料中継の上限を確認できません', quota: '無料枠の保護のため中継を停止しました',
  relayFull: '中継が満員です', expired: '中継の有効期限が切れました。再受信できます',
  format: '通信形式が一致しません。ページを更新してください', unsupported: 'WebRTCに対応していません',
  timeout: '接続時間切れ', disconnect: '通信が途切れました', ice: '経路を確立できません',
  negotiation: '接続の準備に失敗しました',
}
function button(text, handler) {
  const b = document.createElement('button')
  b.textContent = text
  b.onclick = handler
  return b
}
const preference = 'gikorave.live.auto'
const stop = (stream) => stream?.getTracks().forEach((t) => t.stop())

export function roomBroadcast(send, peers, { player, find, go, context, distanceTo }) {
  const body = $('liveBody'), toggle = $('liveToggle'), gain = $('liveGain'), selector = $('liveChannel')
  const gauge = voiceGauge($('voice'), $('voiceMeter'), $('voiceWord'))
  const links = new Map(), subscriptions = new Map(), diagnostics = new Map()
  let self, room = 'street', area = '', channels = [], cast, note = '', muted = false, auto = true, nextFrame = 0
  try { auto = localStorage.getItem(preference) !== 'off' } catch {}
  const signal = (op, data) => send({ type: 'live', op, ...data })
  function setAuto(value) {
    auto = value
    try { localStorage.setItem(preference, auto ? 'on' : 'off') } catch {}
    for (const id of ['entryAuto', 'autoWatch', 'settingAuto']) if ($(id)) $(id).checked = auto
    for (const sub of subscriptions.values()) if (!auto && !sub.manual) unsubscribe(sub)
    render()
  }
  function bind(input) {
    input.checked = auto
    input.onchange = () => setAuto(input.checked)
  }
  bind($('entryAuto'))
  bind($('autoWatch'))
  function resume() {
    $('resumeLive').hidden = true
    context()?.resume().catch(() => { $('resumeLive').hidden = false })
    for (const s of subscriptions.values()) s.audio?.play()
  }
  $('resumeLive').onclick = resume
  function drop(token) {
    const connection = links.get(token)
    links.delete(token)
    connection?.peer?.close()
    if (connection?.sending) diagnostics.delete(token)
  }
  function unsubscribe(sub, notify = true) {
    if (!sub.active) return
    sub.active = false
    clearTimeout(sub.timer)
    if (notify) signal('unwatch', { host: sub.host })
    if (sub.token) drop(sub.token)
    diagnostics.delete(sub.host)
    sub.token = null
    sub.audio?.dispose()
    sub.audio = null
    sub.status = ''
    if (![...subscriptions.values()].some((s) => s.active)) $('resumeLive').hidden = true
  }
  function failed(sub, reason) {
    const old = diagnostics.get(sub.host)
    unsubscribe(sub, false)
    sub.error = reasons[reason] || reasons.network
    sub.manual = false
    diagnostics.set(sub.host, { ...old, status: '失敗', reason })
    render()
  }
  function subscribe(sub) {
    if (sub.active || !sub.here || sub.muted || muted || !self) return
    sub.active = true
    sub.status = '接続中'
    sub.error = ''
    diagnostics.delete(sub.host)
    signal('watch', { host: sub.host, video: sub.video })
    sub.timer = setTimeout(() => {
      signal('unwatch', { host: sub.host })
      failed(sub, 'timeout')
    }, 10000)
  }
  function add(token, sub) {
    const sending = !sub
    const entry = { sending }
    links.set(token, entry)
    entry.peer = livePeer({
      token, signal, stream: sending ? cast.stream : null,
      onState(info) {
        diagnostics.set(sending ? token : sub.host, info)
        if (sub) sub.status = info.status
        render()
      },
      onStream(stream) {
        if (sub.audio?.stream === stream) return
        sub.audio?.dispose()
        sub.audio = stream && listen(stream, sub.video, context(), sub.media, () => { $('resumeLive').hidden = false }, venue(sub.room)?.speakers)
      },
      onClose() {
        if (sub) {
          sub.audio?.dispose()
          sub.audio = null
        }
      },
    })
  }
  function end(message = '', notify = true) {
    const old = cast
    cast = null
    if (old) {
      clearTimeout(old.timer)
      if (old.stream && notify) signal('stop')
      for (const [token, link] of links) if (link.sending) drop(token)
      stop(old.stream)
      if (old.preview) {
        old.preview.pause()
        old.preview.srcObject = null
        old.preview.remove()
      }
    }
    note = message
    render()
  }
  function reset() {
    const busy = cast || [...subscriptions.values()].some((s) => s.active)
    for (const s of subscriptions.values()) unsubscribe(s, false)
    subscriptions.clear()
    diagnostics.clear()
    channels = []
    $('liveRows').replaceChildren()
    $('resumeLive').hidden = true
    end(busy ? '移動または切断のため配信・受信を終了しました' : '', false)
  }
  // `song`: a voice over music. The usual clean-up for talking would swallow long notes; the echo is
  // only taken out for somebody without headphones, or the others would hear the music twice.
  async function start(camera, song) {
    const channel = +selector.value
    if (cast || !self || !venue(room) || !channel || $('cast').disabled) return
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection)
      return end('配信には HTTPS とカメラ・マイクに対応したブラウザが必要です')
    const attempt = cast = { camera, channel, song }
    note = camera ? 'カメラとマイクの許可を確認中…' : 'マイクの許可を確認中…'
    render()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: song ? { echoCancellation: !song.headphones, noiseSuppression: false, autoGainControl: false, channelCount: 1 } : { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
        video: camera && { width: { ideal: 854, max: 854 }, height: { ideal: 480, max: 480 }, frameRate: { ideal: 15 } },
      })
      if (cast !== attempt) return stop(stream)
      attempt.stream = stream
      for (const track of stream.getTracks()) track.onended = () => {
        if (cast === attempt) end('入力が停止したため配信を終了しました')
      }
      if (camera) {
        const preview = attempt.preview = document.createElement('video')
        preview.playsInline = preview.muted = true
        preview.srcObject = stream
        $('liveMedia').append(preview)
        preview.play().catch(() => {})
      }
      note = '配信準備中…'
      signal('start', { video: camera, channel })
      attempt.timer = setTimeout(() => end('配信サーバーから応答がありません'), 10000)
      render()
    } catch (error) {
      const hint = await captureHint(error, camera)
      if (attempt === cast) end(hint)
    }
  }
  function row(channel) {
    const { host } = channel
    const sub = { ...channel, here: false, box: document.createElement('div'),
      media: document.createElement('div'), heading: document.createElement('strong'),
      description: document.createElement('small') }
    sub.box.className = 'liveChannel'
    sub.watch = button('受信', () => {
      resume()
      if (sub.active) {
        unsubscribe(sub)
        sub.manual = false
        sub.paused = true
      } else {
        sub.manual = true
        sub.paused = sub.muted = muted = false
        subscribe(sub)
      }
      render()
    })
    sub.quiet = button('ミュート', () => {
      sub.muted = !sub.muted
      if (sub.muted) unsubscribe(sub)
      else { sub.error = ''; resume() }
      render()
    })
    sub.jump = button('移動', () => go(sub.room, host))
    sub.box.append(sub.heading, sub.description, sub.media, sub.watch, sub.quiet, sub.jump)
    $('liveRows').append(sub.box)
    subscriptions.set(host, sub)
    return sub
  }
  function status(list) {
    channels = list.filter((c) => venue(c.room))
    for (const [host, sub] of subscriptions) {
      if (!channels.some((c) => c.host === host && c.room === sub.room && c.channel === sub.channel && c.video === sub.video)) {
        unsubscribe(sub, false)
        sub.box.remove()
        subscriptions.delete(host)
        diagnostics.delete(host)
      }
    }
    for (const c of channels) {
      if (c.host === self) {
        if (cast?.stream && !cast.ready) {
          clearTimeout(cast.timer)
          cast.ready = true
          note = ''
        }
      } else Object.assign(subscriptions.get(c.host) || row(c), c)
    }
    // Ended by the town, not by oneself.
    if (cast?.ready && !channels.some((c) => c.host === self)) end('配信が止まりました', false)
    directory()
    render()
  }
  const title = (c) => venue(c.room).name + '　' + c.channel + 'ch　' + (peers.get(c.host) || 'ゲスト')
  const caption = (c) => (c.video ? 'カメラ＋音声' : '音声のみ') + '　' + c.viewers + '/' + viewerLimit(c.video) + '人視聴'
  function directory() {
    const root = $('liveDirectory')
    if (!root) return
    root.replaceChildren()
    if (channels.length) {
      const heading = document.createElement('h3')
      heading.textContent = 'ライブ配信'
      root.append(heading)
    }
    for (const c of channels) {
      const b = button('', () => go(c.room, c.host))
      const label = document.createElement('strong'), info = document.createElement('small')
      label.textContent = title(c)
      info.textContent = caption(c) + (c.host === self ? '　配信中' :
        c.room === 'island' && room !== 'island' ? '　ギコシーサイドから船で →' : '　移動 →')
      b.append(label, info)
      b.disabled = c.host === self
      root.append(b)
    }
  }
  function render() {
    $('livePanel').hidden = !self
    if (!self) return
    const place = venue(room)
    const local = channels.filter((c) => c.room === room)
    const free = Array.from({ length: place?.channels || 0 }, (_, i) => i + 1)
      .filter((n) => !local.some((c) => c.channel === n))
    const active = [...subscriptions.values()].filter((s) => s.active)
    const count = active.length
    const pending = active.find((s) => s.status?.startsWith('中継準備中'))
    const mine = local.find((c) => c.host === self)
    const label = cast ? cast.channel + 'ch ' + (cast.ready ? '配信中' : '準備中') :
      pending ? '中継準備中' : count ? count + '件受信中' :
        [...subscriptions.values()].some((s) => s.error) ? '配信の受信に失敗' :
          channels.length ? 'ライブ配信 ' + channels.length : 'ライブ配信'
    toggle.textContent = label + (body.hidden ? ' ▾' : ' ▴')
    toggle.classList.toggle('on', !!cast || !!count)
    toggle.setAttribute('aria-expanded', !body.hidden)
    const availability = !place ? 'ここでは配信できません。近くの配信場所' :
      mine ? mine.channel + 'ch　' + caption(mine) + '　聞こえる範囲：' + streamAreaName(room, player) : place.name + '　' +
        (free.length ? '空き ' + free.length + '/' + place.channels + '枠' : '空きがありません')
    $('liveStatus').textContent = [note, availability].filter(Boolean).join('　')
    const targets = $('liveVenues')
    if (targets.dataset.room !== room) {
      targets.dataset.room = room
      targets.replaceChildren()
      if (!place) for (const v of [...venues].sort((a,b) => distanceTo(a) - distanceTo(b)).slice(0,2))
        targets.append(button(v.id === 'island' ? '灯台（港から船で）→' : v.name + ' →', () => go(v.id)))
    }
    if (selector.dataset.key !== free.join()) {
      const previous = +selector.value
      selector.dataset.key = free.join()
      selector.replaceChildren(...free.map((n) => new Option(n + 'ch', n, false, n === previous)))
    }
    selector.hidden = !free.length || !!cast
    for (const b of [$('cast'), $('cameraCast')]) {
      b.hidden = !!cast || b === $('cameraCast') && !videoAllowed
      b.disabled = !free.length
    }
    $('mic').hidden = !cast?.stream
    $('mic').textContent = cast?.stream?.getAudioTracks()[0]?.enabled === false ? 'マイクを戻す' : 'マイクをミュート'
    $('endCast').hidden = !cast
    $('muteLive').textContent = muted ? '全体ミュート解除' : '全体ミュート'
    for (const s of subscriptions.values()) {
      const remote = s.room !== room
      const full = !s.active && s.viewers >= viewerLimit(s.video)
      const text = remote ? '別の場所' : muted || s.muted ? 'ミュート中' :
        full ? reasons.full : s.error || (s.active ? (s.manual ? '' : '自動受信中・') + (s.status || '接続中') :
          !s.here ? '聞こえる範囲の外です' : '受信停止中')
      s.heading.textContent = title(s)
      s.description.textContent = caption(s) + '　' + text
      s.watch.hidden = remote
      s.watch.disabled = full || (!s.active && !s.here)
      s.watch.textContent = s.active ? '受信停止' : s.error ? '再受信' : '受信'
      s.quiet.textContent = s.muted ? 'ミュート解除' : 'ミュート'
      s.jump.hidden = !remote && s.here
    }
    $('liveDiagnostics').textContent = [...diagnostics.values()].map((d) =>
      [d.status, 'ICE ' + (d.ice || '—'), d.connection, (d.local || '—') + ' / ' + (d.remote || '—'),
        reasons[d.reason] || d.reason].filter(Boolean).join(' ・ ')).join('\n') || '接続情報はありません'
  }
  function frame(now) {
    gauge.frame(now, self && cast?.stream, context())
    if (!self || now < nextFrame) return
    nextFrame = now + 65
    const at = cast ? streamAreaName(room, player) : ''
    let dirty = at !== area
    area = at
    for (const s of subscriptions.values()) {
      const p = s.room === room && find(s.host)
      const here = !!p && !p.hidden && hears(room, p, player)
      if (s.here !== here) dirty = true
      s.here = here
      if (!here && !(p && !p.hidden && hears(room, p, player, edge))) {
        // Whoever comes back later gets another try.
        if (!s.active) s.error = ''
        if (s.active) {
          unsubscribe(s)
          s.manual = false
          dirty = true
        }
      } else if (here && s.error === reasons.distance) {
        // The server had not yet heard where the two are, as after a jump by the map.
        s.again ??= now + 6000
        if (now > s.again) { s.error = ''; s.again = undefined }
      } else if (here && !s.active && !s.error && !s.paused && !s.muted && !muted &&
                 (auto || s.manual) && s.viewers < viewerLimit(s.video)) {
        subscribe(s)
        dirty = true
      }
    }
    // Several talking at once are turned down a little together, so that the sum does not crackle.
    const heard = [...subscriptions.values()].filter(s => s.audio && s.here).length
    const level = +gain.value / 100 / (venue(room)?.speakers ? 1 : Math.sqrt(Math.max(1, heard)))
    for (const s of subscriptions.values()) s.audio?.update(s.here ? level : 0)
    if (dirty) render()
  }
  function receive(m) {
    if (m.op === 'status' && Array.isArray(m.channels)) return status(m.channels)
    if (m.op === 'add' && cast?.stream) return add(m.token)
    if (m.op === 'drop') {
      drop(m.token)
      if (m.reason && m.reason !== 'gone') note = reasons[m.reason] || reasons.network
      return render()
    }
    const sub = subscriptions.get(m.host)
    if (m.op === 'watching') {
      if (!sub?.active) return signal('unwatch', { host: m.host })
      clearTimeout(sub.timer)
      sub.token = m.token
      return add(m.token, sub)
    }
    if (m.op === 'error' || m.op === 'ended') {
      if (sub && (!m.token || m.token === sub.token)) failed(sub, m.reason)
      else if (!m.host && cast && !cast.ready) end(reasons[m.reason] || reasons.network, false)
      return
    }
    links.get(m.token)?.peer.receive(m)
  }
  toggle.onclick = () => {
    body.hidden = !body.hidden
    if (!body.hidden) $('toast').hidden = true
    render()
  }
  $('cast').onclick = () => start(false)
  $('cameraCast').onclick = () => videoAllowed && start(true)
  $('endCast').onclick = () => end('配信を終了しました')
  $('mic').onclick = () => {
    const track = cast?.stream?.getAudioTracks()[0]
    if (track) track.enabled = !track.enabled
    render()
  }
  $('muteLive').onclick = () => {
    muted = !muted
    if (muted) for (const sub of subscriptions.values()) unsubscribe(sub)
    else resume()
    render()
  }
  return {
    frame, receive, directory, bind,
    hosts: () => channels.map(c => c.host),
    channels: () => channels.map(c => ({ ...c, name: peers.get(c.host) || 'ゲスト' })),
    // For the karaoke box: one button there instead of the panel.
    sing: headphones => start(false, { headphones }),
    hush: () => cast && end('マイクを切りました'),
    singing: () => ({
      on: !!cast?.ready, asking: !!cast && !cast.ready, note: cast?.ready ? '' : note, free: !!selector.value,
      voices: channels.filter(c => c.room === room).map(c => c.host === self ? 'あなた' : peers.get(c.host) || 'ゲスト'),
      heard: channels.filter(c => c.room === room && c.host !== self).every(c => subscriptions.get(c.host)?.audio),
    }),
    connect(id) {
      self = id
      signal('room', { room })
      render()
    },
    move(id) {
      if (id === room) return
      room = id
      reset()
      if (self) signal('room', { room })
    },
    disconnect() {
      self = null
      body.hidden = true
      reset()
    },
  }
}
