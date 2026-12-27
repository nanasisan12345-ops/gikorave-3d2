// The settings of the players (UTILITY, SHORTCUT) and the UTILITY menu of the mixer: names and values as
// the real ones have them. What each of them does is in dj-hands.js.
const OFF = ['OFF', 'ON'], dbs = ['0dB', '-3dB', '-6dB', '-9dB', '-12dB']
// key, category, name, values, how it is at first
export const settings = [
  ['lock', 0, 'Eject/Load Lock', ['UNLOCK', 'LOCK'], 1],
  ['qsize', 0, 'Quantize Beat Value', ['1/8', '1/4', '1/2', '1'], 3],
  ['size', 0, 'Beat Jump Beat Value', ['1/2', '1', '2', '4', '8', '16', '32', '64'], 5],
  ['autoload', 0, 'Hot Cue Auto Load', OFF, 1],
  ['hotcolor', 0, 'Hot Cue Color', OFF, 1],
  ['gate', 0, 'Gate Cue', OFF, 0],
  ['smart', 0, 'Smart Cue', OFF, 0],
  ['level', 0, 'Auto Cue Level', ['MEMORY CUE', 'HOT CUE', '-78dB', '-72dB', '-66dB', '-60dB', '-54dB', '-48dB', '-42dB', '-36dB'], 0],
  ['vinylMode', 0, 'Vinyl Speed Adjust', ['TOUCH&RELEASE', 'TOUCH', 'RELEASE'], 1],
  ['playmode', 0, 'Play Mode', ['CONTINUE', 'SINGLE'], 1],
  ['lcd', 1, 'LCD Brightness', ['1', '2', '3', '4', '5'], 2],
  ['joglcd', 1, 'Jog LCD Brightness', ['1', '2', '3', '4', '5'], 2],
  ['saver', 1, 'Screen Saver', OFF, 1],
  ['flash', 2, 'Slip Flashing', OFF, 1],
  ['onair', 2, 'On-Air Display', OFF, 1],
  ['glow', 2, 'Jog Ring Brightness', ['OFF', '1', '2'], 2],
  ['warn', 2, 'Jog Ring Indicator', OFF, 1],
  ['selector', 2, 'Rotary Selector Brightness', ['OFF', '1', '2'], 2],
  ['copy', 3, 'Duplication', ['ALL', 'PLAYER 1', 'PLAYER 2', 'PLAYER 3', 'PLAYER 4']],
  ['att', 4, 'Output Att.', dbs],
  ['name', 4, 'History Name', []],
  ['demo', 4, 'Demo Mode', OFF, 0],
  ['restore', 4, 'Restore Defaults', ['CANCEL', 'OK']],
  ['phase', 9, 'Waveform/Phase Meter', ['WAVEFORM', 'PHASE METER'], 0],
  ['time', 9, 'Time Mode', ['REMAIN', 'TIME'], 0],
  ['autocue', 9, 'Auto Cue', OFF, 1],
  ['wavecolor', 9, 'Waveform Color', ['BLUE', 'RGB', '3 BAND'], 2],
  ['position', 9, 'Current Position', ['CENTER', 'LEFT'], 0],
  ['divisions', 9, 'Waveform Divisions', ['TIME SCALE', 'PHRASE'], 0],
  ['image', 9, 'Image On-Jog', ['ARTWORK', 'CUSTOM'], 0],
].map(([key, cat, name, values, first]) => ({ key, cat, name, values, first }))
export const setting = Object.fromEntries(settings.map(s => [s.key, s]))
export const groups = ['DJ SETTING', 'DISPLAY(LCD)', 'DISPLAY(LED)', 'PLAYER LINK', 'SYSTEM']
export const shortcuts = ['phase', 'time', 'autocue', 'autoload', 'smart', 'gate', 'qsize', 'vinylMode', 'size', 'lcd', 'joglcd', 'wavecolor', 'position', 'divisions', 'image']
// What a player remembers by itself; the others are done at once and forgotten.
export const kept = settings.filter(s => s.first !== undefined).map(s => s.key)
export const factory = () => Object.fromEntries(kept.map(k => [k, setting[k].first]))
// What was kept, as far as it makes sense.
export const sound = had => Object.fromEntries(kept.filter(k => Number.isInteger(had?.[k]) && had[k] >= 0 && had[k] < setting[k].values.length).map(k => [k, had[k]]))

/* ------- the mixer. A line has kids, or values with get and set, or it is done at once (run). */
// h: what the hands offer: get(key), set(key, v), run(what)
export function mixerMenu(h) {
  const pick = (name, key, values) => ({ name, values, get: () => h.get(key), set: v => h.set(key, v) }), run = (name, what) => ({ name, run: () => h.run(what) })
  return { name: 'UTILITY', kids: [
    { name: 'MIXER SETTINGS', kids: [
      { name: 'MASTER OUT', kids: [
        { name: 'BALANCE', get: () => h.get('balance'), set: v => h.set('balance', v), reach: [-128, 127], word: v => v ? (v < 0 ? 'L' : 'R') + Math.abs(v) : '0' },
        pick('PEAK LIMITER', 'limiter', ['OFF', '21dB', '18dB', '15dB', '12dB']), pick('ATT.', 'masteratt', dbs), pick('MONO/STEREO', 'mono', ['STEREO', 'MONO'])] },
      { name: 'BOOTH OUT', kids: [pick('ATT.', 'boothatt', dbs), pick('MONO/STEREO', 'boothmono', ['STEREO', 'MONO'])] },
      pick('LOCK', 'locked', ['UNLOCKED', 'LOCKED']),
      { name: 'OWNER SETTING', kids: [run('SAVE', 'ownersave'), run('LOAD', 'ownerload')] }] },
    { name: 'MY SETTINGS', kids: [
      run('MY SETTINGS LOAD', 'load'), run('MY SETTINGS SAVE', 'save'), run('LOAD STORED BEAT FX', 'fxload'), run('STORE BEAT FX', 'fxstore'),
      pick('HEADPHONES SPLIT', 'split', ['STEREO', 'MONO SPLIT']), pick('BEAT FX QUANTIZE', 'fxq', OFF),
      { name: 'BRIGHTNESS', kids: [pick('DISPLAY', 'display', ['1', '2', '3', '4', '5']), pick('INDICATOR', 'indicator', ['1', '2', '3'])] }] }] }
}
// Where one is in that menu: a way down into it, the line that is chosen, and a value under way.
export class Menu {
  constructor(root) { this.root = root; this.way = [root]; this.at = [0]; this.edit = null }
  get here() { return this.way.at(-1) }
  get line() { return this.here.kids[this.at.at(-1)] }
  turn(by) {
    const { line } = this
    if (this.edit === null) { this.at[this.at.length - 1] = Math.max(0, Math.min(this.here.kids.length - 1, this.at.at(-1) + by)); return }
    const [a, b] = line.reach ?? [0, line.values.length - 1]
    this.edit = Math.max(a, Math.min(b, this.edit + by * (line.reach ? 4 : 1)))
  }
  // X-PAD: straight to a place of the balance.
  go(u) { const { line } = this; if (line.reach && this.edit !== null) this.edit = Math.round(line.reach[0] + (line.reach[1] - line.reach[0]) * u) }
  enter() {
    const { line } = this
    if (line.kids) { this.way.push(line); this.at.push(0); return }
    if (line.run) return line.run()
    if (this.edit === null) { this.edit = line.get(); return }
    line.set(this.edit); this.edit = null
  }
  // false: there is nothing above any more.
  back() { if (this.edit !== null) { this.edit = null; return true } if (this.way.length < 2) return false; this.way.pop(); this.at.pop(); return true }
  // What the small display shows: a title and up to six lines [name, value, chosen, under way].
  lines(seen = 5) {
    const { kids } = this.here, sel = this.at.at(-1), top = Math.max(0, Math.min(kids.length - seen, sel - 2)), word = (l, v) => l.word ? l.word(v) : l.values[v]
    return { title: this.here.name, page: sel + 1 + '/' + kids.length, rows: kids.slice(top, top + seen).map((l, k) => { const on = top + k === sel, live = on && this.edit !== null; return [l.name, l.kids ? '▶' : l.run ? '' : word(l, live ? this.edit : l.get()), on, live] }) }
  }
}
