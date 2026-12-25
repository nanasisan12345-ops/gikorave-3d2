// The banking hall. Fittings are Blender models (tools/blender/bank.py); the walls, signs,
// collisions, seats and the call board are here. Laid out like a small branch of a regional
// bank: cash machines beside the entrance, benches before the counters, timber behind them.
import { T, half, flat, canvas, label } from './art.js'
import { enclosure } from './furnish.js'
import { place, paint, wallRun, runOn, glassFront, ceiling, solid, panels, skirting, sheet, framed, beyond } from './origin-parts.js'
import { bankName, teal } from './bank-front.js'

const height = 4.1
export const machines = [2.35, 3.55, 4.75].map(z => ({ x: -5.98, z }))
export const ticketStand = { x: .42, z: 2.9 }
export const counters = { high: { x: -2.6, z: -2.5 }, low: { x: 3, z: -2.4 } }
const box = (x, y, z, w, h, d) => new T.Box3(new T.Vector3(x - w / 2, y - h / 2, z - 90 - d / 2), new T.Vector3(x + w / 2, y + h / 2, z - 90 + d / 2))

// The next number is called a few seconds after a ticket is taken.
export function queue() {
  let last = 24, called = 24, due = Infinity, now = 0
  return {
    take() {
      if (last === called) last++
      due = now + 4.5
      return last
    },
    tick(time) {
      now = time
      if (time >= due) {
        due = Infinity
        called = last
      }
      return { called, flash: time - now < 1 && called === last && called > 24 }
    },
  }
}
const line = queue()

function hall(p, updates) {
  const { k, g, X, Z } = p, { high, low } = counters
  enclosure(k, X, Z)
  runOn(p, 2 * X, '#8f9a9b', '#869192', 1.2)
  const cream = paint('#f3ead9')
  wallRun(k, cream, -X, X, -Z)
  for (const s of [-1, 1]) k.group(0, 0, 0, s * half, () => wallRun(k, cream, -Z - beyond, Z + beyond, -X))
  ceiling(p, height, paint('#f7f2e8'))
  skirting(p, '#94643b')
  // A pale stone path from the doors to the counters over the carpet.
  k.ground(1.1, .012, 2.1, 1.9, 7.8, flat('#d9d2c4'))
  k.ground(-.2, .014, -1.5, 12, 1.3, flat('#d9d2c4'))
  for (const s of [-1, 1]) k.box(1.1 + s * .95, .012, 2.45, .05, .02, 7.1, '#b98554')
  // Behind the counters: slats, cabinets, desks.
  for (const x of [-3.02, 3.02]) place(k, 'bank-slats', x, 0, -Z + .16)
  for (const x of [-6.2, 0, 6.2]) k.box(x, 1.68, -Z + .16, .22, 3.36, .26, '#94643b')
  place(k, 'bank-files', 5.45, 0, -5.45); place(k, 'bank-files', -5.45, 0, -5.45)
  place(k, 'bank-desk', 1.7, 0, -4.98, 0); place(k, 'bank-desk', -1.2, 0, -5.0, 0)
  // The deep oak ceiling over the staff, with a row of lights along its edge.
  k.box(0, 3.5, -4.35, 2 * X, .12, 3.3, '#b98554'); k.box(0, 3.62, -2.74, 2 * X, .5, .1, '#94643b')
  for (let i = 0; i < 26; i++) k.box(-6.25 + i * .5, 3.42, -4.35, .07, .06, 3.3, '#94643b')
  for (let i = 0; i < 6; i++) { const x = -5.4 + i * 2.16; k.cyl(x, 3.4, -3.6, .15, .05, '!#fff2cf', 14); k.light(x, 0, -3.4, 2.6, 2.6, 0xffe0b0, .14) }
  k.plane(0, 3.62, -2.68, 3.6, .42, label(bankName, '#fffaf0', 'transparent', 91))
  place(k, 'bank-counter', high.x, 0, high.z); solid(p, high.x, high.z - .32, 4.7, 1.12, 1.06)
  place(k, 'bank-lowcounter', low.x, 0, low.z); solid(p, low.x, low.z - .24, 4.3, 1.26, 1.3)
  // Gates and plants close the ends of the counters.
  for (const [x, w] of [[-5.75, 1.5], [.3, 1.1], [5.85, 1.3]]) {
    k.box(x, .5, -2.62, w, 1, .08, '#b98554'); k.box(x, 1.02, -2.62, w + .06, .05, .16, '#f3efe6'); solid(p, x, -2.62, w, .4, 1)
  }
  place(k, 'bank-plant', -5.95, 0, -1.95); solid(p, -5.95, -1.95, .6, .6, 1.3)
  place(k, 'bank-plant', 5.95, 0, -1.75); solid(p, 5.95, -1.75, .6, .6, 1.3)
  // Window numbers with what each is for.
  const guide = (x, z, n, text) => {
    k.group(x, 0, z, 0, () => {
      for (const s of [-1, 1]) k.box(s * .72, 2.98, 0, .02, .9, .02, '#54463b')
      k.box(0, 2.36, 0, 1.92, .48, .07, '#fbf7ee'); k.box(-.74, 2.36, .01, .42, .46, .08, teal)
      k.plane(-.74, 2.36, .055, .4, .42, label(n, '#fffaf0', teal, 91)); k.plane(.21, 2.36, .04, 1.42, .3, label(text, '#2b3238', '#fbf7ee', 60))
    })
  }
  guide(high.x - 1.15, -2.4, '1', '預け入れ'); guide(high.x + 1.15, -2.4, '2', '引き出し'); guide(low.x - 1.05, -2.2, '3', '通帳・合言葉'); guide(low.x + 1.05, -2.2, '4', 'ご相談')
  // Seats: four benches for two, two chairs at the low counter, two at the round table.
  for (const z of [.35, 2.2]) for (const x of [-3.45, -1.45]) {
    place(k, 'bank-bench', x, 0, z, Math.PI); k.shade(x, .02, z, 2.5, 1.3)
    g.block(x, z - 90, 1.86, .56, .5); g.seat({ x, z: z - 90, dir: Math.PI, kind: '待合の長椅子', height: .47, capacity: 2, spacing: .92 })
  }
  const chair = (x, z, dir) => { place(k, 'bank-chair', x, 0, z, dir); k.shade(x, .02, z, .9, .9); g.block(x, z - 90, .44, .44, .5); g.seat({ x, z: z - 90, dir, kind: '椅子', height: .53 }) }
  chair(low.x - 1.05, -1.42, Math.PI); chair(low.x + 1.05, -1.42, Math.PI)
  place(k, 'bank-table', 4.85, 0, 3.75); g.round(4.85, 3.75 - 90, .6, .74); k.shade(4.85, .02, 3.75, 2, 2)
  chair(4.85, 2.72, 0); chair(4.85, 4.78, Math.PI)
  k.box(4.85, 3.35, 3.75, .03, 1.5, .03, '#54463b'); k.cyl(4.85, 2.55, 3.75, .36, .26, teal, 18, .16); k.cyl(4.85, 2.41, 3.75, .3, .03, '!#fff0c8', 18); k.glow(4.85, 2.35, 3.75, 1.7, 0xffdf9c, .32); k.light(4.85, 0, 3.75, 3.2, 3.2, 0xffdf9c, .22)
  place(k, 'bank-writer', 2.95, 0, .85); solid(p, 2.95, .85, 1.95, .62, 1.05); k.shade(2.95, .02, .85, 2.6, 1.2)
  place(k, 'bank-rack', X - .2, 0, .3, -half); solid(p, X - .2, .3, .4, 1.1, 1.3)
  place(k, 'bank-plant', 5.95, 0, 5.45); solid(p, 5.95, 5.45, .5, .5, 1.3)
  place(k, 'bank-ticket', ticketStand.x, 0, ticketStand.z); solid(p, ticketStand.x, ticketStand.z, .42, .4, 1.3); k.shade(ticketStand.x, .02, ticketStand.z, .9, .9)
  // Cash corner.
  k.ground(-5.7, .013, 3.55, 1.6, 4.1, flat('#c9dcd8'))
  for (const m of machines) {
    place(k, 'bank-atm', m.x, 0, m.z, half); solid(p, m.x, m.z, .86, .9, 1.3)
    k.plane(m.x - .138, 1.81, m.z, .7, .25, label('ATM', teal, '#fdf6da', 91), half)
    k.glow(m.x + .4, 1.4, m.z, 1.3, 0xbff0ea, .2)
  }
  for (const z of [1.75, 2.95, 4.15, 5.35]) { place(k, 'bank-partition', -5.95, 0, z, half); solid(p, -5.95, z, .9, .1, 1.3) }
  k.box(-X + .12, 2.72, 3.55, .16, .5, 4.1, teal); k.plane(-X + .21, 2.72, 3.55, 3.2, .4, label('お引き出し・お預け入れ', '#fffaf0', 'transparent', 72), half)
  // Notices on the wall.
  k.group(X, 0, 0, -half, () => {
    framed(k, 0, 2.35, 0, 2.6, 1.05, '#b98554', (r, t) => {
      r(0, 0, 2.6, 1.05, '#8fd0dc'); r(0, .62, 2.6, .43, '#2f7f8a'); r(0, .6, 2.6, .03, '#d6f2f0')
      for (let i = 0; i < 9; i++) r(.1 + i * .29, .72 + .1 * (i % 3), .2, .015, '#8fd0dc')
      r(2.05, .24, .09, .4, '#fffaf0'); r(2.05, .34, .09, .08, '#d5533e'); r(2.02, .2, .15, .05, '#2b3238')
      t('海のまちと、いっしょに。', 1.02, .3, .16, '#124c55')
    })
    k.group(-3.6, 0, 0, 0, () => framed(k, 0, 1.95, 0, .74, 1.02, '#94643b', (r, t) => { r(0, 0, .74, 1.02, '#fff4dc'); r(0, .74, .74, .28, '#e79a55'); t('こつこつ', .37, .24, .13, '#1b6a72'); t('貯金', .37, .46, .19, '#1b6a72'); t('一枚から', .37, .88, .1, '#fffaf0') }))
  })
  // Clock and call board over the benches, seen from every seat.
  const board = canvas(384, 160, () => {}), paper = board.image.getContext('2d')
  const face = new T.MeshBasicMaterial({ map: board, fog: false })
  let shown = null
  const draw = n => {
    paper.fillStyle = '#13262b'; paper.fillRect(0, 0, 384, 160)
    paper.textBaseline = 'middle'; paper.textAlign = 'center'
    paper.fillStyle = '#cfe6e6'; paper.font = '700 30px "Yu Gothic",Meiryo,sans-serif'; paper.fillText('お呼び出し', 100, 52); paper.fillText('番の方', 318, 108)
    paper.fillStyle = '#ffcf5a'; paper.font = '800 96px "Yu Gothic",Meiryo,sans-serif'; paper.fillText(String(n), 212, 88)
    board.needsUpdate = true
  }
  k.box(.3, 2.98, -2.6, 1.44, .66, .1, '#20343a'); k.box(.3, 3.38, -2.6, .04, .2, .04, '#54463b')
  k.plane(.3, 2.98, -2.54, 1.32, .55, face)
  updates.push(time => {
    const { called } = line.tick(time)
    if (called !== shown) draw(shown = called)
  })
  panels(p, height, [-3.6, 0, 3.6], [-.6, 2.6], 0xfff2dc)
  glassFront(p, { frame: '#54463b', wall: '#f3ead9', band: teal, trim: teal, updates, text: '出 口' })
  g.overhead(0, -92.62, 13, .3, 1.5, 3.36)
}

export const bankHall = {
  shell: hall, floor: ['#8f9a9b', '#869192', 1.2], start: { x: 1.1, z: 4.7 }, zoom: [6.4, 6.6],
  links: [
    { x: ticketStand.x + .85, z: ticketStand.z, dir: -half, label: '番号札をとる', box: box(ticketStand.x, .7, ticketStand.z, .6, 1.4, .6),
      act: ({ toast }) => { const n = line.take(); toast('番号札は ' + n + '番です。椅子にかけてお待ちください', true) } },
    ...machines.map(m => ({ x: m.x + 1.05, z: m.z, dir: -half, label: 'ATMを使う', box: box(m.x, 1, m.z, .9, 2, .95), act: ({ bank }) => bank.machine() })),
    // The four windows, each before its number.
    ...[[1, counters.high.x - 1.15, -1.62, '預け入れの窓口'], [2, counters.high.x + 1.15, -1.62, '引き出しの窓口'], [3, counters.low.x - 1.05, -.78, '通帳・合言葉の窓口'], [4, counters.low.x + 1.05, -.78, 'ご相談の窓口']].map(([n, x, z, label]) => (
      { x, z, dir: Math.PI, label, box: box(x, 1.3, n < 3 ? counters.high.z : counters.low.z, 1.9, 2.6, .9), act: ({ bank }) => bank.window(n) })),
  ],
}
