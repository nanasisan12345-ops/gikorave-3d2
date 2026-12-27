// node tools/dj/table.mjs
// Gathers from assets/dj/*.json what the town server and the list of records need of every song.
// Its place in this list is the number of the song in all messages: new songs go to the end.
import { readFile, writeFile } from 'node:fs/promises'
const sets = JSON.parse(await readFile('assets/music/playlist.json', 'utf8')), out = []
for (const [genre, list] of Object.entries(sets)) for (const { file, label, cover } of list) {
  const id = file.replace('.mp3', ''), c = JSON.parse(await readFile('assets/dj/' + id + '.json', 'utf8'))
  out.push({ id, label, genre, src: 'music/' + genre + '/' + file, ...(cover ? { cover: 'music/' + genre + '/' + cover } : {}), tempo: c.tempo, bar: c.bar, key: c.key, cue: c.cue, out: c.out, n: c.b.length, long: c.long })
}
await writeFile('assets/dj/songs.json', '[\n' + out.map(s => '  ' + JSON.stringify(s)).join(',\n') + '\n]\n')
console.log(out.length, 'songs')
