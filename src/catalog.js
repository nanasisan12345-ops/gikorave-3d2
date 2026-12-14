import { bpm } from './steps.js'
import playlist from '../assets/radio/playlist.json' with { type: 'json' }

// Estimated from the kick / onset intervals of the supplied masters.
const sets = [
  ['dub', 'DUBSTEP', 144, 150, 140],
  ['classic', 'TECHNO', 130, 140, 123],
  ['neon', 'EUROBEAT', 163, 151, 175],
  ['forest', 'TRANCE', 138, 138, 133],
  ['laser', 'DISCO HOUSE', 123, 121, 126, 126, 126],
  ['future', 'FUTURE BASS', 147, 140, 180, 160],
  ['bass', 'DRUM & BASS', 173, 177, 173],
  ['chill', 'LOFI', 105, 116, 100],
]
export const tracks = [
  { label: 'TIDAL BREAK', bpm },
  ...sets.flatMap(([id, label, ...tempos]) =>
    tempos.map((bpm, i) => ({
      label: label + ' 0' + (i + 1),
      bpm,
      src: 'music/' + id + '-' + (i + 1) + '.mp3',
    })),
  ),
]

// Use the same allowlist on the Worker and in the studio. Broadcast IDs
// identify a shipped track, never a URL provided by another listener.
const singles = playlist.map(({ label, file }) => ({ label, src: 'radio/' + file }))
// Leave the three original singles and the club collection in place
// when a new radio single is added.
export const records = [
  ...singles.slice(0, 3),
  ...tracks.filter((track) => track.src),
  ...singles.slice(3),
]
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
