// A muted, playing element keeps Chromium's remote audio track flowing into
// Web Audio. Video stays inline and muted, so the mix is the only audio output.
// `song`: singing over music stays as it is. From a talking voice the boom and the breath of a microphone held
// close are taken out. It comes from the middle, the same in both ears.
export function listen(stream, video, context, parent, blocked, song) {
  const element = document.createElement(video ? 'video' : 'audio')
  element.playsInline = true
  element.srcObject = stream
  element.muted = true
  element.hidden = !video
  if (video) element.setAttribute('aria-label', '近くの配信映像')
  parent.append(element)
  let gain, nodes = [], disposed = false
  function play() {
    if (disposed) return
    try {
      if (context && !gain && stream.getAudioTracks().length) {
        gain = context.createGain()
        gain.gain.value = 0
        gain.channelCount = 1
        gain.channelCountMode = 'explicit'
        nodes = [context.createMediaStreamSource(stream), ...song ? [] : [['highpass', 110, 0], ['highshelf', 5500, -4]].map(([type, frequency, db]) => {
          const filter = context.createBiquadFilter()
          filter.type = type
          filter.frequency.value = frequency
          filter.gain.value = db
          return filter
        }), gain, context.destination]
        nodes.reduce((a, b) => a.connect(b))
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
    update(level) {
      if (!gain) element.volume = level
      else gain.gain.setTargetAtTime(level, context.currentTime, 0.2)
    },
    dispose() {
      disposed = true
      for (const node of nodes.slice(0, -1)) node.disconnect()
      element.pause()
      element.srcObject = null
      element.remove()
      for (const track of stream.getTracks()) track.stop()
    },
  }
}
