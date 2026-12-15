import { captureHint } from './capture-hint.js'

const $ = (id) => document.getElementById(id)
const failure = 'この回線では受信できませんでした'
const stopTracks = (stream) => stream?.getTracks().forEach((t) => t.stop())

// Wait briefly for server-reflexive candidates, but allow LAN-only connections
// when STUN is unreachable. One offer and answer per pair, no retry loop.
async function description(pc) {
  await pc.setLocalDescription()
  if (pc.iceGatheringState !== 'complete')
    await new Promise((resolve) => {
      const done = () => {
        clearTimeout(timer)
        pc.onicegatheringstatechange = null
        resolve()
      }
      const timer = setTimeout(done, 2800)
      pc.onicegatheringstatechange = () => {
        if (pc.iceGatheringState === 'complete') done()
      }
    })
  return pc.localDescription.sdp
}

export function roomBroadcast(send, peers) {
  const panel = $('livePanel'),
    toggle = $('liveToggle'),
    body = $('liveBody')
  const media = $('liveMedia'),
    gain = $('liveGain')
  const links = new Map()
  let video = false,
    room = 'street',
    self,
    host,
    viewers = 0,
    source,
    role,
    message = '',
    generation = 0,
    timeout
  const signal = (op, data) => send({ type: 'live', op, ...data })
  function render() {
    panel.hidden = !self
    const mine = role === 'cast',
      watching = role === 'watch'
    const title = host
      ? (peers.get(host) || 'ゲスト') + (video ? ' 動画' : ' 音声') + '配信中 · ' + viewers + '人視聴'
      : 'ライブ配信'
    toggle.textContent = title + (body.hidden ? ' ▾' : ' ▴')
    toggle.classList.toggle('on', !!role)
    toggle.setAttribute('aria-expanded', !body.hidden)
    $('liveStatus').textContent =
      message || (mine ? '配信中' : host ? 'このエリアで受信できます' : 'このエリアにいる人に配信')
    $('cast').hidden = !!role || !!host
    $('cameraCast').hidden = $('cast').hidden
    $('mic').hidden = !mine || !source
    $('mic').textContent = source?.getAudioTracks()[0]?.enabled === false ? 'ミュート解除' : 'ミュート'
    $('endCast').hidden = !mine
    $('watch').hidden = !!role || !host || host === self
    $('unwatch').hidden = gain.hidden = !watching
    $('livePrivacy').hidden = !!role
  }
  function drop(token) {
    const link = links.get(token)
    if (!link) return
    links.delete(token)
    clearTimeout(link.timer)
    link.pc.close()
  }
  function reset(note = '', notify = false) {
    if (notify && role) signal('stop')
    generation++
    clearTimeout(timeout)
    for (const token of links.keys()) drop(token)
    if (role === 'watch') stopTracks(media.firstChild?.srcObject)
    stopTracks(source)
    source = role = null
    if (host === self) host = null
    if (media.firstChild) {
      media.firstChild.pause()
      media.firstChild.srcObject = null
      media.replaceChildren()
    }
    $('resumeLive').hidden = true
    $('resumeLive').onclick = null
    expected = null
    message = note
    render()
  }
  function fail(token) {
    if (!links.has(token)) return
    if (role === 'watch') return reset(failure, true)
    drop(token)
    signal('reject', { token })
    message = '視聴者との接続が1件終了しました'
    render()
  }
  function play(stream, preview = false) {
    if (media.firstChild?.srcObject === stream) return
    const player = document.createElement(video ? 'video' : 'audio')
    player.playsInline = true
    player.muted = preview
    player.srcObject = stream
    player.volume = gain.value / 100
    media.replaceChildren(player)
    const start = () =>
      player
        .play()
        .then(() => {
          if (media.firstChild === player) $('resumeLive').hidden = true
        })
        .catch(() => {
          if (media.firstChild === player) $('resumeLive').hidden = false
        })
    $('resumeLive').onclick = start
    start()
  }
  gain.oninput = () => {
    if (media.firstChild) media.firstChild.volume = gain.value / 100
  }
  async function negotiate(token, offer) {
    const casting = role === 'cast'
    let pc
    try {
      pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] })
    } catch {
      if (casting) return signal('reject', { token })
      return reset(failure, true)
    }
    const link = { pc, timer: setTimeout(() => fail(token), 20000) }
    links.set(token, link)
    if (casting) {
      message = '視聴者と接続中…'
      render()
    }
    const current = () => links.get(token) === link
    pc.onconnectionstatechange = () => {
      if (!current()) return
      if (['closed', 'failed'].includes(pc.connectionState)) return fail(token)
      if (pc.connectionState === 'disconnected') {
        clearTimeout(link.timer)
        link.timer = setTimeout(() => fail(token), 5000)
        message = '接続が不安定です'
      }
      if (pc.connectionState === 'connected') {
        clearTimeout(link.timer)
        clearTimeout(timeout)
        if (!casting) signal('ready', { token })
        message = casting ? '配信中' : '受信中'
      }
      render()
    }
    try {
      if (casting) {
        for (const track of source.getTracks()) {
          const { sender } = pc.addTransceiver(track, { direction: 'sendonly', streams: [source] })
          const parameters = sender.getParameters()
          parameters.encodings[0].maxBitrate = track.kind === 'audio' ? 64000 : 450000
          if (track.kind === 'video') parameters.encodings[0].maxFramerate = 15
          await sender.setParameters(parameters)
        }
      } else {
        pc.ontrack = (e) => {
          if (current() && e.streams[0]) play(e.streams[0])
        }
        await pc.setRemoteDescription({ type: 'offer', sdp: offer })
      }
      const sdp = await description(pc)
      if (current()) signal(casting ? 'offer' : 'answer', { token, sdp })
    } catch {
      fail(token)
    }
  }
  toggle.onclick = () => {
    body.hidden = !body.hidden
    render()
  }
  $('cast').onclick = () => start(false)
  $('cameraCast').onclick = () => start(true)
  async function start(camera) {
    if (role || host || !self) return
    if (!window.isSecureContext) return reset('配信には HTTPS が必要です。公開版をブラウザで開いてください。')
    if (!navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection)
      return reset('このブラウザでは配信できません。Chrome や Edge で公開版を直接開いてください。')
    const attempt = ++generation
    role = 'cast'
    video = camera
    message = camera ? 'カメラとマイクの許可を確認中…' : 'マイクの許可を確認中…'
    render()
    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: camera && { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 15 } },
      })
    } catch (error) {
      const hint = await captureHint(error, camera)
      if (attempt === generation) reset(hint)
      return
    }
    try {
      if (attempt !== generation || host) {
        stopTracks(stream)
        if (attempt === generation) reset('ほかの人が配信を始めました')
        return
      }
      source = stream
      for (const t of stream.getTracks())
        t.onended = () => {
          if (source === stream) reset('配信を終了しました', true)
        }
      message = '配信準備中…'
      if (camera) play(stream, true)
      signal('start', { video: camera })
      timeout = setTimeout(() => reset('配信サーバーから応答がありません。街の接続を確認してください。', true), 10000)
      render()
    } catch {
      if (attempt === generation) reset('配信の準備中にエラーが発生しました。もう一度お試しください。', true)
    }
  }
  $('mic').onclick = () => {
    const track = source?.getAudioTracks()[0]
    if (track) track.enabled = !track.enabled
    render()
  }
  $('watch').onclick = () => {
    if (!host || role || !self || host === self) return
    role = 'watch'
    message = '接続中…'
    signal('watch', { host, video })
    timeout = setTimeout(() => reset(failure, true), 22000)
    render()
  }
  $('endCast').onclick = $('unwatch').onclick = () => reset('', true)
  function receive(m) {
    if (m.op === 'status' && m.room === room) {
      host = m.host
      viewers = m.viewers
      if (host) video = m.video
      if (host && host !== self && role === 'cast') return reset('ほかの人が配信を始めました')
      if (host === self && role === 'cast') {
        clearTimeout(timeout)
        message = '配信中'
      }
      render()
    } else if (m.op === 'ended') reset('配信が終了しました')
    else if (m.op === 'error') {
      const labels = {
        busy: '配信中の人がいます',
        full: '視聴者が20人に達しました',
        rate: 'しばらく待ってからお試しください',
        gone: '配信が終了しました',
      }
      reset(labels[m.reason] || failure)
    } else if (m.op === 'drop') drop(m.token)
    else if (m.op === 'watching' && role === 'watch') {
      // Wait for the host's offer. Only the server can pair these sockets.
      expected = m.token
    } else if (m.op === 'add' && role === 'cast' && source) negotiate(m.token)
    else if (m.op === 'offer' && role === 'watch' && m.token === expected) negotiate(m.token, m.sdp)
    else if (m.op === 'answer' && role === 'cast') {
      links
        .get(m.token)
        ?.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp })
        .catch(() => fail(m.token))
    }
  }
  let expected
  return {
    receive,
    connect(id) {
      self = id
      signal('room', { room })
      render()
    },
    move(id) {
      if (id === room) return
      room = id
      host = null
      reset(role ? 'エリア移動のため終了しました' : '')
      if (self) signal('room', { room })
    },
    disconnect() {
      self = host = null
      body.hidden = true
      reset()
    },
  }
}
