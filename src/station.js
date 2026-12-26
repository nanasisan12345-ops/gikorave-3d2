import { recordFor, records } from './catalog.js'
import { sleeve, shelf, turnShelf } from './sleeves.js'
import { youtubeId, position, live, playable } from './broadcast.js'
import { playbackHint } from './playback-hint.js'
import { alignAudio } from './venue-sync.js'

const endpoint = 'wss://gikorave-multiplayer.dropvault.workers.dev/studio'
const $ = (id) => document.getElementById(id)
let loading

// Only contact YouTube after this visitor chooses to play a video.
export function youtube() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (!loading)
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      const fail = () => {
        clearTimeout(timeout)
        script.remove()
        loading = null
        reject(new Error('YouTubeに接続できませんでした。'))
      }
      const timeout = setTimeout(fail, 15000)
      window.onYouTubeIframeAPIReady = () => {
        clearTimeout(timeout)
        resolve(window.YT)
      }
      script.onerror = fail
      script.src = 'https://www.youtube.com/iframe_api'
      document.head.append(script)
    })
  return loading
}

export function station(music, toast) {
  const panel = $('station'),
    open = $('stationOpen'),
    screen = $('stationVideo'),
    status = $('stationStatus')
  let selection = null,
    visiting = false,
    socket,
    ready = false,
    song = null,
    host = false,
    session = null
  let skew = 0,
    retries = 0,
    retry,
    expiry,
    watchdog,
    settle,
    handshake
  const now = () => Date.now() + skew
  function note(text = '', warn = false) {
    status.textContent = text
    status.classList.toggle('warn', warn)
  }
  function draw() {
    $('tuning').hidden = !visiting
    $('shelfOpen').hidden = !!song
    const record = song ? recordFor(song.id) : selection
    $('recordPanel').hidden = $('recordHeading').hidden = !record
    $('ytHeading').hidden = $('stationLink').hidden = $('ytInvite').hidden = !!record
    $('station').setAttribute('aria-label', record ? 'レコード棚' : 'YouTube 共同視聴')
    if (record) {
      if ($('artwork').dataset.src !== record.src) {
        $('artwork').replaceChildren(sleeve(record, 480))
        $('artwork').dataset.src = record.src
      }
      $('recordTitle').textContent = record.label
      $('recordNumber').textContent = 'FM ' + String(records.indexOf(record) + 1).padStart(2, '0') +
        '　/　' + (record.bpm ? record.bpm + ' BPM' : '高台ラヂヲ')
      $('recordGrid').hidden = $('recordPlay').hidden = $('recordNotice').hidden = !!song || !!session
      $('recordPlay').disabled = !ready
      $('recordVolume').hidden = !session
      for (const button of $('recordGrid').children)
        button.setAttribute('aria-pressed', String(button.value === record.src))
    }
    $('shelfPages').hidden = !visiting || !!song || shelf.pages <= 1
    $('gridPages').hidden = shelf.pages <= 1 || !!song || !!session
    open.hidden = !visiting
    open.classList.toggle('live', !!song)
    open.textContent = song ? (record ? '● レコード放送中　参加する' : '● YouTube 放送中　参加する') : '▶ YouTubeで選曲'
    open.setAttribute('aria-expanded', String(!panel.hidden))
    $('stationMode').textContent = !ready ? '接続待ち' : host ? '放送中' : song ? '共同視聴' : '選曲'
    $('stationClose').textContent = host ? '放送を終了' : session ? '抜ける' : '閉じる'
    $('stationForm').hidden = !!record || !ready || !!song || !!session
    $('stationInvite').hidden = !song || !!session
    $('stationNotice').hidden = !!record || !!session || !ready
    if (song && !record) $('stationLink').href = 'https://www.youtube.com/watch?v=' + song.id
    $('stationSync').hidden = !song || !session?.loaded
    screen.hidden = !session || !!record
  }
  function send(msg) {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(msg))
  }
  function clearPlayer() {
    const last = session
    session = null
    clearInterval(last?.driftTimer)
    clearTimeout(watchdog)
    clearTimeout(settle)
    last?.player?.destroy?.()
    if (last?.audio) {
      last.audio.onended = last.audio.onerror = last.audio.onplaying = null
      last.audio.pause()
      last.audio.removeAttribute('src')
      last.audio.load()
      last.source?.disconnect()
      last.gain?.disconnect()
    }
    screen.replaceChildren()
  }
  function finish(message, warn = false) {
    if (host || session?.submitted) send({ type: 'stop' })
    clearPlayer()
    note(message, warn)
    draw()
  }
  function close() {
    finish()
    selection = null
    panel.hidden = true
    draw()
  }
  function reset() {
    clearTimeout(expiry)
    clearPlayer()
    song = null
    host = false
    ready = false
    draw()
  }
  function receive(e) {
    if (e.target !== socket) return
    const data = JSON.parse(e.data)
    clearTimeout(handshake)
    ready = true
    retries = 0
    skew = data.now - Date.now()
    const previous = song
    song = data.song
    host = !!data.host
    clearTimeout(expiry)
    if (song) {
      // Bound only the browser timer. A sync reschedules it if the song is still playing.
      const remaining = Math.max(0, song.duration - position(song, now())) * 1000 + 350
      expiry = setTimeout(() => send({ type: 'sync' }), Math.min(remaining, 2_147_483_647))
    }
    if (data.error) {
      clearPlayer()
      note(
        {
          busy: '別の人が放送を始めました。',
          invalid: '通常の動画を選んでください。',
          wait: '数秒待ってから選曲してください。',
        }[data.error],
        true,
      )
    } else if (previous && (!song || previous.start !== song.start || previous.id !== song.id)) {
      clearPlayer()
      note(song ? '新しい曲が届きました。' : '放送が終わりました。')
    } else if (song && host) {
      if (!session) send({ type: 'stop' })
      else note(session.audio ? '局内で放送中です。' : '局内に共有中。放送の時計は一時停止中も進みます。')
    } else if (song && !previous) {
      if (session) clearPlayer()
      note('参加すると放送中の位置から再生します。')
      if (panel.hidden) toast('ラヂヲ局で「' + (recordFor(song.id)?.label ?? 'YouTube') + '」を放送中です')
    } else if (!song && !session) note()
    draw()
  }
  function connect() {
    clearTimeout(retry)
    note('ラヂヲ局に接続中…')
    // Some browser policies reject construction before onclose can run.
    // Room entry and the return from a game still need to finish.
    let ws
    try {
      ws = new WebSocket(endpoint)
    } catch {
      note('ラヂヲ局に接続できません。閉じてもう一度お試しください。', true)
      return
    }
    socket = ws
    handshake = setTimeout(() => {
      if (ws === socket && !ready) ws.close()
    }, 12000)
    ws.onmessage = receive
    ws.onclose = (e) => {
      if (socket !== ws) return
      clearTimeout(handshake)
      socket = null
      reset()
      const full = e.code === 4001
      if (!full && visiting && retries < 3) {
        retry = setTimeout(connect, 1500 * 2 ** retries++)
        note('接続が切れました。再接続中…', true)
      } else
        note(
          full
            ? '満員です。時間をおいて開き直してください。'
            : '接続できません。閉じてもう一度お試しください。',
          true,
        )
    }
  }
  function visit(inside) {
    if (visiting === inside) return
    visiting = inside
    if (inside) {
      retries = 0
      if (shelf.pages > 1) list()
      connect()
      draw()
    } else {
      close()
      clearTimeout(retry)
      clearTimeout(handshake)
      const ws = socket
      socket = null
      ws?.close()
      reset()
      $('songURL').value = ''
    }
  }

  function sync() {
    if (!session?.loaded || !song) return
    if (!live(song, now())) return send({ type: 'sync' })
    if (session.audio) {
      const current = session
      current.audio.currentTime = position(song, now())
      current.audio.play().catch((error) => {
        if (session === current) note(playbackHint(current.audio.error || error), true)
      })
    } else {
      session.player.seekTo(position(song, now()), true)
      session.player.playVideo()
    }
    note('放送位置に合わせました。')
  }
  function volume() {
    if (session?.audio) {
      const v = music.volume * 0.72 * Number($('recordVolume').value) / 100
      if (session.gain) session.gain.gain.value = v
      else session.audio.volume = v
    } else if (session?.loaded) session.player.setVolume(Math.round(music.volume * 100))
  }
  $('recordVolume').oninput = volume
  function spin(record, joining) {
    const audio = new Audio()
    const current = (session = { audio, record })
    const fail = (error) => {
      if (session === current) finish(playbackHint(audio.error || error), true)
    }
    note('レコードを読み込んでいます…')
    draw()
    music.unlock()
    const ctx = music.ctx
    if (ctx?.createMediaElementSource && location.protocol !== 'file:') {
      current.source = ctx.createMediaElementSource(audio)
      current.gain = ctx.createGain()
      current.source.connect(current.gain).connect(ctx.destination)
      current.analyser = ctx.createAnalyser()
      current.analyser.fftSize = 512
      current.bins = new Uint8Array(current.analyser.frequencyBinCount)
      current.source.connect(current.analyser)
    }
    volume()
    watchdog = setTimeout(() => fail({ name: 'TimeoutError' }), 20000)
    audio.onerror = fail
    audio.onended = () => {
      if (current === session) finish('再生が終わりました。')
    }
    audio.onplaying = () => {
      if (current !== session || current.loaded) return
      clearTimeout(watchdog)
      current.loaded = true
      if (document.hidden || $('modal').open) return finish('もう一度再生してください。')
      current.driftTimer = setInterval(() => {
        if (session === current && !audio.paused && live(song, now()))
          alignAudio(audio, position(song, now()))
      }, 8000)
      if (joining) {
        if (!live(song, now())) return send({ type: 'sync' })
        audio.currentTime = position(song, now())
        note('同じ曲を聴いています。')
      } else {
        if (!playable(audio.duration, audio.currentTime)) return fail()
        current.submitted = true
        send({ type: 'play', id: record.src, duration: audio.duration, offset: audio.currentTime })
        note('放送を開始しています…')
      }
      draw()
    }
    audio.src = record.src
    if (joining) audio.currentTime = position(song, now())
    audio.play().catch(fail)
  }
  async function start(id, joining) {
    if (!ready || session || document.hidden) return
    const record = recordFor(id)
    if (record) return spin(record, joining)
    if (innerWidth < 244 || innerHeight < 286) return note('画面を広げてから再生してください。', true)
    const current = (session = { loaded: false, submitted: false })
    note('YouTubeを読み込んでいます…')
    draw()
    const fail = (message) => {
      if (current === session) finish(message, true)
    }
    try {
      const api = await youtube()
      if (session !== current) return
      const frame = document.createElement('div')
      screen.replaceChildren(frame)
      watchdog = setTimeout(() => fail('再生画面を開けませんでした。もう一度お試しください。'), 20000)
      current.player = new api.Player(frame, {
        host: 'https://www.youtube-nocookie.com',
        width: '100%',
        height: '100%',
        videoId: id,
        playerVars: {
          playsinline: 1,
          origin: location.origin,
          controls: 1,
          start: joining ? Math.floor(position(song, now())) : 0,
        },
        events: {
          onReady: ({ target }) => {
            if (current !== session) return
            clearTimeout(watchdog)
            current.loaded = true
            target.setVolume(Math.round(music.volume * 100))
            draw()
            note('動画内の▶を押すと再生します。')
            if (!document.hidden && !$('modal').open) target.playVideo()
          },
          onAutoplayBlocked: () => {
            if (session === current) note('動画内の▶を押して再生してください。', true)
          },
          onError: ({ data }) =>
            fail(
              data === 101 || data === 150
                ? '埋め込みが許可されていない動画です。'
                : 'この動画は再生できません。YouTube エラー ' + data,
            ),
          onStateChange: ({ target, data }) => {
            if (current !== session) return
            if (data === 0) return finish('再生が終わりました。')
            if (data === 2 && song) note('一時停止中も放送は進みます。')
            if (data !== 1) return
            if (document.hidden || $('modal').open) {
              target.pauseVideo()
              return
            }
            if (joining) {
              if (!current.synced) {
                current.synced = true
                const expected = position(song, now())
                if (Math.abs(target.getCurrentTime() - expected) > 0.65) target.seekTo(expected, true)
                // Account for the initial buffer and whole-second starts. After joining,
                // local pauses or seeking are left alone until the listener requests sync.
                settle = setTimeout(() => {
                  if (current !== session || !song || document.hidden || target.getPlayerState() !== 1) return
                  const drift = position(song, now()) - target.getCurrentTime()
                  if (drift > 0.65 && drift < 6) target.seekTo(position(song, now()), true)
                }, 1800)
              }
              note('同じ曲を視聴中です。')
            } else if (host) {
              note('局内に共有中です。')
            } else if (!current.submitted) {
              const duration = target.getDuration(),
                offset = target.getCurrentTime()
              if (target.getVideoData?.()?.isLive) return fail('ライブ配信には対応していません。')
              if (!playable(duration, offset)) return fail('再生できる通常動画を選んでください。')
              current.submitted = true
              send({ type: 'play', id, duration, offset })
              note('放送を開始しています…')
            }
          },
        },
      })
    } catch {
      fail('YouTubeに接続できませんでした。')
    }
  }
  function show() {
    panel.hidden = false
    if (!socket) {
      retries = 0
      connect()
    }
    draw()
    if (ready && !song && !selection) $('songURL').focus()
  }
  open.onclick = () => {
    selection = null
    show()
  }
  const grid = $('recordGrid')
  function list() {
    grid.replaceChildren()
    for (const record of shelf.tracks()) {
      const button = document.createElement('button')
      button.value = record.src
      button.title = record.label
      button.setAttribute('aria-label', record.label)
      button.append(sleeve(record))
      button.onclick = () => {
        selection = record
        draw()
      }
      grid.append(button)
    }
    grid.scrollTop = 0
    for (const el of document.querySelectorAll('.pageNumber'))
      el.textContent = '棚 ' + (shelf.page + 1) + ' / ' + shelf.pages
  }
  function browse(record) {
    if (session) return toast('放送が終わると選曲できます。')
    if (!song) {
      selection = record
      list()
    }
    show()
  }
  for (const button of document.querySelectorAll('[data-rack]'))
    button.onclick = () => {
      turnShelf(Number(button.dataset.rack))
      if (selection) selection = shelf.tracks()[0]
      list()
      draw()
    }
  $('shelfOpen').onclick = () => browse(shelf.tracks()[0])
  $('recordPlay').onclick = () => {
    if (selection && !song) start(selection.src, false)
  }
  $('stationClose').onclick = close
  $('stationForm').onsubmit = (e) => {
    e.preventDefault()
    if (song || !ready) return
    const id = youtubeId($('songURL').value)
    if (!id) return note('YouTubeの動画URLを1つ入力してください。', true)
    $('songURL').value = ''
    start(id, false)
  }
  $('stationJoin').onclick = () => {
    if (song) start(song.id, true)
  }
  $('stationSync').onclick = sync
  function pause() {
    if (!session?.loaded) return
    if (session.audio) session.audio.pause()
    else session.player.pauseVideo()
    note('再開するときは「放送に合わせる」を押してください。')
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
    else if (visiting) send({ type: 'sync' })
  })
  new MutationObserver(() => {
    if ($('modal').open) pause()
  }).observe($('modal'), { attributes: true, attributeFilter: ['open'] })
  let resume = false
  window.addEventListener('pagehide', () => {
    resume = visiting
    visit(false)
  })
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && resume) visit(true)
  })
  return {
    visit,
    setVolume: volume,
    browse,
    levels() {
      if (!session?.analyser) return null
      session.analyser.getByteFrequencyData(session.bins)
      return session.bins
    },
    get title() {
      return session ? session.record?.label ?? 'YouTube' : ''
    },
    get active() {
      return !!session
    },
  }
}
