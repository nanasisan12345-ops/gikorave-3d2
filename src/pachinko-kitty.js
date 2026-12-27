// A cat to dress up, for the screens of the pachinko machines. look: colours, and what it wears
// (`hat` and `front` draw over it). mood: 0 calm, 1 joy, 2 sad.
export function kitty(c, x, y, s, { mood = 0, wave = 0, turn = 0 } = {}, look) {
  const { fur, patch, ink, coat, coat2, paw = fur, eye, muzzle } = look, line = (w = 3.4) => { c.strokeStyle = ink; c.lineWidth = w; c.stroke() }
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s)
  c.lineJoin = c.lineCap = 'round'
  c.strokeStyle = ink; c.lineWidth = 17; c.beginPath(); c.moveTo(32, 78); c.quadraticCurveTo(74, 74, 66, 32 + wave * 8); c.stroke()
  c.strokeStyle = patch; c.lineWidth = 10.5; c.stroke()
  c.fillStyle = coat; c.beginPath(); c.moveTo(-32, 26); c.quadraticCurveTo(-47, 72, -39, 92); c.lineTo(39, 92); c.quadraticCurveTo(47, 72, 32, 26); c.closePath(); c.fill(); line()
  look.front?.(c)
  for (const k of [-1, 1]) {
    c.fillStyle = paw; c.beginPath(); c.ellipse(k * 21, 93, 15, 9, 0, 0, 7); c.fill(); line()
    const up = mood === 1 ? -34 - wave * 6 : 48, out = mood === 1 ? 50 : 47
    c.strokeStyle = ink; c.lineWidth = 19; c.beginPath(); c.moveTo(k * 32, 38); c.lineTo(k * out, up); c.stroke()
    c.strokeStyle = coat2; c.lineWidth = 12.5; c.stroke()
    c.fillStyle = paw; c.beginPath(); c.arc(k * (out + 1), up - 3, 9.5, 0, 7); c.fill(); line(3)
  }
  const head = () => { c.beginPath(); c.moveTo(-56, -58); c.quadraticCurveTo(-40, -56, -24, -42); c.quadraticCurveTo(0, -48, 24, -42); c.quadraticCurveTo(40, -56, 56, -58); c.quadraticCurveTo(64, -20, 54, 2); c.quadraticCurveTo(34, 30, 0, 30); c.quadraticCurveTo(-34, 30, -54, 2); c.quadraticCurveTo(-64, -20, -56, -58); c.closePath() }
  head(); c.fillStyle = fur; c.fill(); c.save(); c.clip()
  c.fillStyle = patch; c.beginPath(); c.ellipse(46, -46, 32, 32, .4, 0, 7); c.fill(); c.beginPath(); c.ellipse(-52, -50, 22, 24, -.4, 0, 7); c.fill()
  if (muzzle) { c.fillStyle = muzzle; c.beginPath(); c.ellipse(0, 12, 27, 18, 0, 0, 7); c.fill() }
  look.mask?.(c)
  c.restore(); head(); line(4)
  for (const k of [-1, 1]) {
    c.fillStyle = 'rgba(255,120,130,.5)'; c.beginPath(); c.ellipse(k * 37, 7, 9, 5.5, 0, 0, 7); c.fill()
    c.strokeStyle = eye.line ?? ink; c.lineWidth = 4
    if (mood === 1) { c.beginPath(); c.arc(k * 22, -5, 8, 3.4, 6.1); c.stroke() }
    else if (mood === 2) { c.beginPath(); c.arc(k * 22, -10, 8, .3, 2.8); c.stroke() }
    else { c.fillStyle = eye.white; c.beginPath(); c.ellipse(k * 21, -7, eye.wide, 9, 0, 0, 7); c.fill(); c.fillStyle = eye.pupil; c.beginPath(); c.ellipse(k * 21, -7, eye.slit, 7.6, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(k * 21 + 2.4, -10.5, 2.4, 0, 7); c.fill() }
    if (look.whisker) { c.strokeStyle = look.whisker; c.lineWidth = 1.8; for (const j of [-1, 1]) { c.beginPath(); c.moveTo(k * 42, -1 + j * 4); c.lineTo(k * 68, -3 + j * 8); c.stroke() } }
  }
  if (!look.veiled) {
    c.fillStyle = '#e8738a'; c.beginPath(); c.ellipse(0, 2, 4, 2.8, 0, 0, 7); c.fill()
    c.strokeStyle = eye.line ?? ink
    if (mood === 1) { c.fillStyle = '#a8232f'; c.beginPath(); c.moveTo(-12, 8); c.quadraticCurveTo(0, 28, 12, 8); c.closePath(); c.fill(); c.lineWidth = 3; c.stroke() }
    else { const d = mood === 2; c.lineWidth = 3; c.beginPath(); c.moveTo(-10, d ? 14 : 8); c.quadraticCurveTo(-5, d ? 6 : 15, 0, 8); c.quadraticCurveTo(5, d ? 6 : 15, 10, d ? 14 : 8); c.stroke() }
  }
  look.hat?.(c, wave)
  c.restore()
}
