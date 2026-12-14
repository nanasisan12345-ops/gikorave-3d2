import { recordFor } from './catalog.js'

export const videoId = (value) => typeof value === 'string' && /^[a-zA-Z0-9_-]{11}$/.test(value)

// Do not send an arbitrary URL, list, tracking parameters or text to other guests.
export function youtubeId(input) {
  if (typeof input !== 'string' || input.length > 2048) return null
  try {
    const url = new URL(input.trim())
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port) return null
    const host = url.hostname
    let id
    if (host === 'youtu.be') id = url.pathname.match(/^\/([^/]+)\/?$/)?.[1]
    else if (['youtube.com', 'www.youtube.com', 'music.youtube.com', 'm.youtube.com'].includes(host)) {
      id =
        url.pathname === '/watch'
          ? url.searchParams.get('v')
          : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)\/?$/)?.[1]
    } else if (host === 'www.youtube-nocookie.com') id = url.pathname.match(/^\/embed\/([^/]+)\/?$/)?.[1]
    return videoId(id) ? id : null
  } catch {
    return null
  }
}

export function playable(duration, offset) {
  return (
    Number.isFinite(duration) &&
    Number.isFinite(offset) &&
    offset >= 0 &&
    Number.isSafeInteger(Math.round(offset * 1000)) &&
    duration - offset >= 1
  )
}

export function program({ id, offset, duration }, now) {
  if ((!videoId(id) && !recordFor(id)) || !playable(duration, offset)) return null
  return { id, start: now - Math.round(offset * 1000), duration }
}

export function position(song, now) {
  return Math.max(0, (now - song.start) / 1000)
}
export function live(song, now) {
  return !!song && position(song, now) < song.duration
}
