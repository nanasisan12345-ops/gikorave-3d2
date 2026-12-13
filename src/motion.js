const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v))
const mix = (a, b, t) => a + (b - a) * t

// Movement drives the clock. Measure travelled distance, including collision
// slides, instead of making stationary feet keep pace with a wall clock.
export function createMotion(actor, onFootfall) {
  let x = actor.x,
    z = actor.z,
    t,
    phase = actor.phase || 0,
    speed = 0,
    walking = 0,
    sitting = 0,
    dancing = 0
  return (time, seat) => {
    const dt = t == null ? 1 / 60 : clamp(time - t, 0.0001, 0.12)
    const distance = Math.hypot(actor.x - x, actor.z - z)
    t = time
    x = actor.x
    z = actor.z
    if (distance > 2.25) {
      speed = walking = sitting = dancing = 0
    }
    const step = actor.action === 'walk' && distance < dt * 8
    const velocity = step ? distance / dt : 0
    const rate = 1 - Math.exp(-dt * 15)
    speed = mix(speed, velocity, rate)
    walking = mix(walking, velocity > 0.05 ? 1 : 0, rate)
    if (step && distance > 0) {
      const before = phase
      phase = (phase + (Math.PI * 2 * distance) / (0.92 + 0.29 * Math.max(0.6, velocity))) % (2 * Math.PI)
      // Feet touch down at the extremes of the stride, twice per cycle.
      if (onFootfall && !seat && Math.cos(before) < 0 !== Math.cos(phase) < 0)
        onFootfall(Math.sin(phase) > 0 ? 1 : -1, velocity)
    }
    const dance = actor.action === 'dance'
    dancing = clamp(dancing + (dance ? 1 : -1) * dt * 5.6)
    sitting = seat ? seat.weight : clamp(sitting + (actor.action === 'sit' ? 1 : -1) * dt * 5.2)
    const swing = walking * (1 - sitting) * (1 - dancing)
    const amplitude = swing * clamp(0.28 + 0.145 * speed)
    const stride = Math.sin(phase) * amplitude
    const lift = 0.036 * Math.cos(phase) ** 2 * amplitude
    const age = time - actor.waveStart
    const wave = actor.action === 'idle' && actor.waveStart != null && age > 0 && age < 1.22 ? age : 0
    return { phase, walking: swing, sitting, dancing, amplitude, stride, lift, wave }
  }
}

// Project a fore/aft swing onto the paper figure. Same-side hands and feet
// travel in opposite directions. In profile the far limbs tuck behind the body.
export function projectPose(motion, side, back, neutral, dance) {
  const { phase, walking, sitting, dancing, amplitude, stride } = motion
  const p = neutral.slice()
  const profile = side ? 1 : 0
  const depth = back ? -1 : 1
  const legs = []
  for (const sign of [-1, 1]) {
    const i = sign < 0 ? 0 : 6,
      j = sign < 0 ? 12 : 14
    const reach = sign * stride
    const recovery = Math.max(0, sign * Math.cos(phase)) * amplitude
    const sx = 95 + sign * (30 - 13 * profile) - reach * 3.2 * profile
    const sy = 126 + sign * 1.9 * stride
    // Elbow stays softly bent even on the backswing. Wrist follows it.
    const arm = -reach
    const dx = arm * 25 * profile
    const handX = side ? sx + dx + 5 : neutral[i + 4] - sign * 5 * arm * depth
    const handY = 158 - 9 * arm * arm - 4 * arm * depth
    const armPoints = [
      sx,
      sy,
      side ? sx + dx * 0.4 - 4 : sx + sign * 7,
      sy + 18 - 4 * arm * arm,
      handX,
      handY,
    ]
    const resting = side
      ? [76, 127, 78, 149, 106, 154]
      : [95 + sign * 29, 127, 95 + sign * 40, 146, 95 + sign * 25, 156]
    for (let k = 0; k < 6; k++)
      p[i + k] = mix(mix(neutral[i + k], armPoints[k], walking), resting[k], sitting)
    const spread = side ? 7 : 21
    const fx = 95 + sign * spread + profile * (reach * 39 + 2)
    const fy = 199 - 15 * recovery + depth * reach * (side ? 1 : 4)
    p[j] = mix(mix(neutral[j], fx, walking), side ? 131 + sign * 8 : 95 + sign * 22, sitting)
    p[j + 1] = mix(mix(neutral[j + 1], fy, walking), back ? 180 : side ? 189 - sign * 2 : 191, sitting)
    const flex = profile * (1 - dancing)
    legs.push({
      hip: 95 + sign * (17 - 10 * flex),
      knee: 95 + sign * (18 - 10 * flex) + flex * (reach * 17 + recovery * 15 + 27 * sitting),
    })
  }
  if (motion.wave) {
    const t = motion.wave
    const raised = Math.sin(Math.PI * 0.5 * clamp(Math.min(t, 1.22 - t) / 0.24)) ** 2
    const swing = Math.sin((t - 0.24) * Math.PI * 5.2)
    const arm = [66, 126, 31, 136, 20 + 7 * swing, 93 + 5 * swing * swing]
    for (let i = 0; i < 6; i++) p[i] = mix(p[i], arm[i], raised)
  }
  if (dancing > 0) for (let i = 0; i < p.length; i++) p[i] = mix(p[i], dance[i], dancing)
  return { p, legs }
}
