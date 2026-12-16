import { tracks } from './music.js'
import playlist from '../assets/radio/playlist.json' with { type: 'json' }

export const radioTracks = playlist.map(({ label, file, cover, durationMs }) => ({
  label, durationMs, src: 'radio/' + file, cover: cover && 'radio/' + cover,
}))
// One shared allowlist for the studio and its Worker.
export const records = [...radioTracks.slice(0, 3), ...tracks, ...radioTracks.slice(3)]
export const recordFor = (id) => records.find((track) => track.src === id)

export const columns = 5, rows = 3
const capacity = 2 * columns * rows
export function recordShelf(catalog) {
  const pages = Math.max(1, Math.ceil(catalog.length / capacity))
  return {
    page: 0,
    pages,
    tracks() {
      return catalog.slice(this.page * capacity, (this.page + 1) * capacity)
    },
    turn(delta) {
      this.page = (this.page + delta + pages) % pages
    },
  }
}
