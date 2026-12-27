import { moves } from './steps.js'
import { avatarIndex } from './characters.js'
import { clubStage, roomAt, roomOf } from './town.js'
export function actor(name, avatar, x, z, extra = {}) {
  return { name, avatar, x, z, room: roomAt(x, z), dir: 0, action: 'idle', move: 0, phase: 0, ...extra }
}
const residents = [
  ['あかり', 'blush', -2.42, 7.2, -1.65, 10.5, '局の横に赤いポスト、見つけた？'],
  ['むぎ', 'pup', 1.23, 3.85, 3.79, 4.51, '石段を登ると、海が見えるよ。'],
  ['しずく', 'doze', -3.96, -11.5, 1.63, -9.53, '噴水の近く、涼しいね。'],
  ['こはく', 'tanuki', 2.86, -16.6, 4.49, -13.65, '西の商店街まで歩いてみようかな。'],
  ['すず', 'sprout', -0.2, -18.4, -3.1, -18, 'この角度、時計も入るかな。'],
  ['つき', 'snow', 18.81, 5.74, 17.43, 4.97, 'あの灯台まで、光が届くかな。'],
  ['なぎ', 'breeze', 20.76, -17.2, 23.1, -15.14, '砂浜に貝が落ちてるよ。'],
  ['ハル', 'stripe', -17.89, -16.72],
  ['ユズ', 'fox', -16.56, -15.49],
  ['リズ', 'hook', -17.4, -12.36],
  ['ミント', 'frog', -15.88, -10.79],
  ['DJ モコ', 'dj', clubStage.x - 1.71, clubStage.z],
  ['紺', 'lens', -29, -16, -29, 5, 'この道はぐるっと一周できるよ。'],
  ['いと', 'moon', -8, 23.7, -23, 22.7, '桟橋で海を眺めるのが好き。'],
  ['ちどり', 'sparrow', -16, -25, 2, -26, 'クラブの音楽、聞いていく？'],
  ['ラムネ', 'penguin', 38.18, 15.5, 38.95, 26.33, '灯台行きの船なら、錨の印の先だよ！'],
  ['まめ', 'apple', 1, 28, -1, 36, '噴水までまっすぐだよ。'],
  ['こなつ', 'noel', -30, 23, -28, 37, 'この辺はお店がいっぱいだよ。'],
  ['ミオ', 'white', 23, 30, 24, 37, '今日は波が穏やかだね。'],
  ['灯台守', 'bear', 52.35, -22.7, 52.48, -24, '汐風丸の船着き場はこっちだよ。'],
]
export const npcs = residents.map(([name, type, x, z, tx, tz, line], i) =>
  actor(name, avatarIndex(type), x, z, {
    npc: true,
    outfit: name === 'ラムネ' ? [1,0,2,2,0,3,2,1] : undefined,
    tx,
    tz,
    homeX: x,
    homeZ: z,
    phase: i * 1.38,
    wait: i * 1.44,
    move: i % moves.length,
    action: line ? 'idle' : 'dance',
    line: line || '一緒に踊ろう！　Space でスタート。',
    dj: type === 'dj',
    dir: type === 'dj' ? clubStage.dir : 0,
  }),
)
// A familiar face follows the resident when they visit a different shop.
export const indoorAvatar = (name) =>
  avatarIndex({ ひびき: 'rice', ほたる: 'bunny', 文: 'holly', 巡: 'round', マスター: 'bear' }[name])
export const clerk = actor('ほたる', indoorAvatar('ほたる'), 0.69, -93.29, {
  npc: true,
  clerk: true,
  hidden: true,
})
export const visitor = actor('文', indoorAvatar('文'), -1, -87.2, { npc: true, visitor: true, hidden: true })
npcs.push(clerk, visitor)

// Keep short collision steps without losing conversation time at low frame rates.
// After suspension, advance at most one second instead of replaying the whole absence.
export function advanceResidents(seconds, step) {
  const elapsed = Math.min(1, Math.max(0, seconds))
  const count = Math.ceil(elapsed / 0.04)
  for (let i = 0; i < count; i++) step(elapsed / count)
}

export function tickNPC(p, dt, t, ground, player) {
  if (p.hidden || p.clerk || p.visitor || p.action === 'dance') return
  if (t < p.wait || Math.hypot(p.x - player.x, p.z - player.z) < 1.31) {
    p.action = 'idle'
    return
  }
  const dx = p.tx - p.x,
    dz = p.tz - p.z,
    d = Math.hypot(dx, dz)
  const arrived = d < 0.06
  const blocked = !arrived && (!ground.can(p.tx, p.tz) ||
    ground.advance(p, (dx / d) * dt * 0.68, (dz / d) * dt * 0.68) < dt * 0.3)
  if (arrived || blocked) {
    ;[p.tx, p.homeX] = [p.homeX, p.tx]
    ;[p.tz, p.homeZ] = [p.homeZ, p.tz]
    // Pause to enjoy the view only at a real stop. Turn back promptly at obstacles.
    p.wait = t + (blocked ? 0.65 : 2.3 + Math.random() * 6)
    p.action = 'idle'
  } else {
    p.dir = Math.atan2(dx, dz)
    p.action = 'walk'
  }
  p.room = ground.bounds ? 'inside' : roomOf(p)
}
export function stride(p, dt, ground, x, z, fast) {
  if (!x && !z) {
    if (p.action === 'walk') p.action = 'idle'
    return
  }
  const dist = Math.hypot(x, z),
    step = dt * (fast ? 6.4 : 3.68)
  p.action = ground.advance(p, (x / dist) * step, (z / dist) * step) > 0 ? 'walk' : 'idle'
  p.dir = Math.atan2(x, z)
  p.room = ground.bounds ? 'inside' : roomOf(p)
}
