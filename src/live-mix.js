import { acoustics } from './live-rooms.js'
import { height, lighthouseDeck } from './town.js'

export function soundPath(player, person, camera, ground, count) {
  const pos = person.seat || person, ear = player.seat || player
  const point = ({ x, z, y = 0, gallery }) => ({ x, z, y: (gallery ? lighthouseDeck.y : height(x,z)) + y + 1.15 })
  const blocked = ground.obstruct(point(ear), point(pos), 0.04) < 0.99
  const matrix = camera.matrixWorld.elements
  return acoustics(pos.x - ear.x, pos.z - ear.z, { x: matrix[0], z: matrix[2] }, blocked, count)
}

// A muted, playing element keeps Chromium's remote audio track flowing into
// Web Audio. Video stays inline and muted, so the mix is the only audio output.
export function listen(stream, video, context, parent, blocked) {
  const element = document.createElement(video ? 'video' : 'audio')
  element.playsInline = true
  element.srcObject = stream
  element.muted = true
  element.hidden = !video
  if (video) element.setAttribute('aria-label', '近くの配信映像')
  parent.append(element)
  let input, gain, filter, pan, disposed = false
  function play() {
    if (disposed) return
    try {
      if (context && !gain && stream.getAudioTracks().length) {
        input = context.createMediaStreamSource(stream)
        gain = context.createGain()
        gain.gain.value = 0
        filter = context.createBiquadFilter()
        filter.type = 'lowpass'
        pan = context.createStereoPanner()
        input.connect(filter).connect(pan).connect(gain).connect(context.destination)
      }
      if (!gain) {
        element.volume = 0
        element.muted = false
      }
      if (context && context.state !== 'running') context.resume().catch(blocked)
      element.play().catch(() => { if (!disposed) blocked() })
    } catch { blocked() }
  }
  play()
  return {
    stream, play,
    update(params, volume) {
      const level = params.gain * volume
      if (!gain) {
        element.volume = level
        return
      }
      const time = context.currentTime
      gain.gain.setTargetAtTime(level, time, 0.085)
      pan.pan.setTargetAtTime(params.pan, time, 0.06)
      filter.frequency.setTargetAtTime(params.cutoff, time, 0.08)
    },
    dispose() {
      disposed = true
      for (const node of [input, filter, pan, gain]) node?.disconnect()
      element.pause()
      element.srcObject = null
      element.remove()
      for (const track of stream.getTracks()) track.stop()
    },
  }
}
