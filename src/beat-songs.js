// The songs of GIKO BEAT: music the town already has, about a minute and a half of each.
// from / to are seconds in the whole song; the build cuts these files (tools/beat/cut.mjs) and
// tools/beat/chart.mjs writes the charts.
import list from '../assets/beat/songs.json' with { type: 'json' }

export const songs = list
export const levels = [{ id: 'easy', name: 'EASY', jp: 'かんたん' }, { id: 'normal', name: 'NORMAL', jp: 'ふつう' }, { id: 'hard', name: 'HARD', jp: 'むずかしい' }]
