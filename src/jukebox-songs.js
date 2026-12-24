// The records of the small bar's jukebox. Read by the page and by the Worker, which keeps
// one programme for everybody in the bar.
import list from '../assets/jukebox/playlist.json' with { type: 'json' }

export const songs = list.map(({ label, file, cover, durationMs }) => ({ label, durationMs, src: 'jukebox/' + file, cover: 'jukebox/' + cover }))
// The mechanism fetches a record before the needle comes down.
export const fetching = 1700
