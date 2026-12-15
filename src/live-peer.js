import { audioRate, videoRate } from './live-rooms.js'

const type = (value) => ['host', 'srflx', 'prflx', 'relay'].includes(value) ? value : '不明'
export async function selectedPair(pc) {
  const report = await pc.getStats()
  const rows = [...report.values()]
  const selected = rows.find((s) => s.type === 'transport' && s.selectedCandidatePairId)
  const pair = report.get(selected?.selectedCandidatePairId) ||
    rows.find((s) => s.type === 'candidate-pair' && s.nominated && s.state === 'succeeded')
  const local = report.get(pair?.localCandidateId)
  const remote = report.get(pair?.remoteCandidateId)
  return {
    local: type(local?.candidateType), remote: type(remote?.candidateType),
    bandwidth: pair?.availableOutgoingBitrate,
    rtt: pair?.currentRoundTripTime,
  }
}

export function quality(bandwidth, rtt) {
  if (bandwidth < 420000 || rtt > 0.65) return [210000, 2, 10]
  if (bandwidth < 790000 || rtt > 0.32) return [360000, 1.5, 12]
  return [videoRate, 1, 15]
}
async function limit(sender, params) {
  const p = sender.getParameters()
  const [rate, scale, fps] = params
  if (!p.encodings?.length) p.encodings = [{}]
  for (const e of p.encodings) {
    e.maxBitrate = rate
    if (fps) Object.assign(e, { maxFramerate: fps, scaleResolutionDownBy: scale })
  }
  await sender.setParameters(p)
}

// The sender always makes the offer. The Worker coordinates one ICE restart
// and then one relay-only attempt, keeping stale messages out of later rounds.
export function livePeer({ token, stream, signal, onState, onStream, onClose }) {
  let pc, video, timer, monitor, expiry, batch, round = 0, generation = 0,
    closed = false, waiting = false, connected = false, remoteReady = false,
    localReady = false, incoming = [], outgoing = [], lastQuality, lastState
  const send = (op, data = {}) => signal(op, { token, round, ...data })
  function show(status, reason = '', pair = {}) {
    lastState = {
      status, reason, round, ice: pc?.iceConnectionState || 'new', connection: pc?.connectionState || 'new',
      local: pair.local || lastState?.local || '不明', remote: pair.remote || lastState?.remote || '不明',
    }
    onState(lastState)
  }
  function clearTimers() {
    clearTimeout(timer)
    clearTimeout(batch)
    clearTimeout(expiry)
    clearInterval(monitor)
  }
  function close() {
    if (closed) return
    closed = true
    generation++
    clearTimers()
    pc?.close()
    onClose()
  }
  function fail(reason) {
    if (closed || waiting) return
    waiting = true
    clearTimers()
    if (round >= 2 || reason === 'unsupported') {
      show('失敗', reason)
      send('reject')
      close()
      return
    }
    show('再接続中', reason)
    send('retry')
    timer = setTimeout(() => {
      show('失敗', 'timeout')
      send('reject')
      close()
    }, 16000)
  }
  function flush() {
    if (!localReady || closed || waiting) return
    while (outgoing.length) send('ice', { candidates: outgoing.splice(0, 12) })
  }
  async function measure(id, adapt = false) {
    try {
      const pair = await selectedPair(pc)
      if (closed || generation !== id || waiting || !connected) return
      show(pair.local === 'relay' || pair.remote === 'relay' || round === 2 ? '中継接続' : '直接接続', '', pair)
      const q = quality(pair.bandwidth, pair.rtt)
      if (adapt && video && lastQuality !== q[0]) {
        await limit(video, q)
        lastQuality = q[0]
      }
    } catch {
      // Some WebViews expose only a subset of getStats. The initial caps remain.
    }
  }
  function changed(id) {
    if (closed || waiting || id !== generation) return
    if (['closed', 'failed'].includes(pc.connectionState) || pc.iceConnectionState === 'failed') return fail('ice')
    if (pc.connectionState === 'disconnected' || pc.iceConnectionState === 'disconnected') {
      if (!connected) return
      connected = false
      clearInterval(monitor)
      clearTimeout(timer)
      timer = setTimeout(() => fail('disconnect'), 3500)
      return show('再接続中', 'disconnect')
    }
    if (!remoteReady || !localReady || pc.connectionState !== 'connected' || connected) return
    connected = true
    clearTimeout(timer)
    show(round === 2 ? '中継接続' : '直接接続')
    if (!stream) send('ready')
    measure(id)
    monitor = setInterval(() => measure(id, true), 5000)
  }
  async function local(id) {
    await pc.setLocalDescription()
    if (closed || waiting || generation !== id) return
    send(stream ? 'offer' : 'answer', { sdp: pc.localDescription.sdp })
    localReady = true
    flush()
    changed(id)
  }
  async function negotiate(id, servers) {
    if (closed || generation !== id) return
    if (!window.RTCPeerConnection) return fail('unsupported')
    show(round ? '再接続中' : '接続中')
    timer = setTimeout(() => fail('timeout'), round === 2 ? 18000 : 8500)
    try {
      if (!pc || round === 2 || pc.signalingState !== 'stable') {
        pc?.close()
        pc = new RTCPeerConnection({
          iceServers: servers || [{ urls: 'stun:stun.l.google.com:19302' }],
          iceTransportPolicy: servers ? 'relay' : 'all',
          bundlePolicy: 'max-bundle',
        })
        video = null
        lastQuality = null
        if (stream) {
          for (const track of [...stream.getAudioTracks(), ...stream.getVideoTracks()]) {
            const { sender } = pc.addTransceiver(track, { direction: 'sendonly', streams: [stream] })
            const camera = track.kind === 'video'
            if (camera) video = sender
            await limit(sender, camera ? quality() : [audioRate])
            if (closed || generation !== id) return
          }
        }
      } else if (stream) pc.restartIce()
      pc.ontrack = ({ streams }) => {
        if (!stream && !closed && id === generation && streams[0]) onStream(streams[0])
      }
      pc.onicecandidate = ({ candidate }) => {
        if (closed || id !== generation || waiting) return
        if (!candidate) return flush()
        if (candidate.usernameFragment && !pc.localDescription?.sdp.includes('a=ice-ufrag:' + candidate.usernameFragment)) return
        outgoing.push({ candidate: candidate.candidate, sdpMLineIndex: candidate.sdpMLineIndex })
        clearTimeout(batch)
        batch = setTimeout(flush, 100)
      }
      pc.oniceconnectionstatechange = pc.onconnectionstatechange = () => changed(id)
      if (stream) await local(id)
    } catch { if (generation === id) fail('negotiation') }
  }
  function start(message = {}) {
    if (closed) return
    round = message.round || 0
    const id = ++generation
    clearTimers()
    incoming = []
    outgoing = []
    lastState = null
    waiting = connected = localReady = remoteReady = false
    if (round === 2) {
      if (!message.iceServers?.length) return fail('unconfigured')
      pc?.close()
      pc = null
      if (!stream) onStream(null)
      expiry = setTimeout(() => fail('expired'), Math.max(1, message.lifetime))
    }
    if (message.delay > 0) {
      show('中継準備中（最長約2分）')
      // Prepare the receiver immediately so a cross-region offer can never be lost.
      if (stream) {
        timer = setTimeout(() => negotiate(id, message.iceServers), message.delay)
        return
      }
    }
    negotiate(id, message.iceServers)
    if (!stream && message.delay > 0) {
      clearTimeout(timer)
      show('中継準備中（最長約2分）')
      timer = setTimeout(() => fail('timeout'), message.delay + 21000)
    }
  }
  async function receive(m) {
    if (closed) return
    if (m.op === 'retry' && m.round === round + 1) return start(m)
    if (waiting || round !== m.round) return
    const id = generation
    try {
      if (m.op === 'ice') {
        for (const c of m.candidates) {
          if (!remoteReady) incoming.push(c)
          else await pc.addIceCandidate(c)
          if (closed || generation !== id) return
        }
      } else if (m.op === (stream ? 'answer' : 'offer')) {
        await pc.setRemoteDescription({ type: m.op, sdp: m.sdp })
        if (closed || generation !== id) return
        remoteReady = true
        for (const c of incoming.splice(0)) {
          await pc.addIceCandidate(c)
          if (closed || generation !== id) return
        }
        if (!stream) await local(id)
        else changed(id)
      }
    } catch { if (generation === id) fail('negotiation') }
  }
  start()
  return { receive, close }
}
