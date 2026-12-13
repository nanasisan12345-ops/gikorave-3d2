import { createMotion, projectPose } from './motion.js'
import { T, TAU, canvas, shadowMat } from './art.js'
import { height, footHeight } from './town.js'
import { pose } from './dance.js'
export const types = ['しろ耳', 'ほほ紅', 'まる', 'たれ耳']
const frames = new Map()
// A small library of keyed ink drawings. Local right is the direction of travel.
// Limbs are drawn twice so the inner stroke flows into the body without a seam.
export function portrait(type, frame = 0, side = false, talk = false, back = false) {
  const id = [type, frame, side, talk, back].join('-')
  if (frames.has(id)) return frames.get(id)
  const tex = canvas(384, 448, (c) => drawFigure(c, type, frame, side, talk, back))
  frames.set(id, tex)
  return tex
}
function drawFigure(c, type, frame, side, talk, back, motion) {
  const scale = c.canvas.width / 192
  c.setTransform(scale, 0, 0, scale, 0, 0)
  c.clearRect(0, 0, 192, 224)
  const ink = '#171820',
    fur = ['#fffefa', '#fffaf6', '#fbfdff', '#fafffe'][type],
    cool = '#dce5ef'
  const sit = frame === 4,
    blink = frame === 5
  c.lineJoin = 'round'
  c.lineCap = 'round'
  function pen(p, color = ink, w = 3.55) {
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke(new Path2D(p))
  }
  function fill(p, color = fur) {
    c.fillStyle = color
    c.fill(new Path2D(p))
  }
  function oval(x, y, w, h, color = ink) {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, TAU)
    c.fillStyle = color
    c.fill()
  }
  // shoulder, elbow, wrist for each arm, then two feet. Frames 9..12 form a bon dance.
  const poses = [
    [66, 126, 58, 143, 54, 157, 121, 126, 128, 144, 131, 155, 71, 199, 121, 199],
    [67, 128, 77, 148, 99, 143, 121, 127, 132, 141, 148, 128, 57, 196, 137, 192],
    [65, 127, 48, 139, 36, 132, 121, 125, 118, 146, 91, 135, 131, 193, 63, 186],
    [66, 128, 44, 119, 31, 92, 123, 128, 148, 118, 157, 91, 74, 198, 121, 198],
    [69, 126, 52, 139, 71, 151, 121, 125, 126, 144, 107, 147, 54, 175, 134, 175],
    null,
    [65, 125, 46, 135, 27, 129, 121, 124, 148, 138, 166, 130, 67, 198, 138, 178],
    [67, 127, 51, 128, 42, 110, 121, 127, 138, 127, 148, 108, 67, 199, 123, 195],
    [65, 126, 47, 148, 41, 162, 123, 125, 139, 143, 150, 157, 74, 183, 118, 183],
    [67, 128, 44, 117, 30, 89, 119, 126, 124, 102, 116, 83, 59, 199, 118, 193],
    [65, 126, 64, 104, 71, 82, 122, 126, 147, 115, 160, 88, 72, 193, 135, 198],
    [65, 125, 71, 142, 96, 127, 124, 124, 122, 144, 99, 127, 78, 199, 114, 199],
    [66, 125, 40, 131, 29, 112, 121, 124, 146, 137, 159, 151, 73, 192, 128, 199],
    [66, 126, 51, 141, 64, 151, 122, 126, 127, 142, 112, 151, 75, 199, 119, 199],
  ]
  const key = poses[frame] || poses[0]
  const projected = motion && projectPose(motion, side, back, poses[0], key)
  const p = projected?.p || key
  const shift = motion ? 17 * motion.sitting : sit ? 22 : 0
  c.translate(0, shift)
  const stroke = (path, width, inside) => pen(path, inside ? fur : ink, width + (inside ? 0 : 7.1))
  const tail =
    frame === 2 || frame === 9
      ? 'M70 165 Q31 172 28 142 Q26 129 16 132'
      : 'M73 166 C46 188 22 175 18 155 Q16 149 11 151'
  if (type !== 2 && !back) {
    stroke(tail, 6, false)
    stroke(tail, 6, true)
  }
  const body = 'M68 103 Q61 119 61 151 Q61 176 81 180 Q97 184 115 179 Q132 175 129 148 Q128 121 120 103 Z'
  const arm = (i) =>
    'M' + p[i] + ' ' + p[i + 1] + ' Q' + p[i + 2] + ' ' + p[i + 3] + ' ' + p[i + 4] + ' ' + p[i + 5]
  const leg = (i) => {
    const joint = projected?.legs[i === 12 ? 0 : 1]
    const hip = joint?.hip ?? (i === 12 ? 78 : 112)
    const knee = joint?.knee ?? (i === 12 ? 77 : 113)
    return 'M' + hip + ' 162 Q' + knee + ' ' + (sit ? 175 : 183) + ' ' + p[i] + ' ' + p[i + 1]
  }
  const profile = motion && side && motion.dancing === 0
  if (profile) {
    stroke(arm(6), 17, false)
    pen(arm(6), cool, 17)
  }
  for (let i of profile ? [0] : [0, 6]) stroke(arm(i), 17, false)
  pen(body)
  for (let i of [12, 14]) stroke(leg(i), 22, false)
  fill(body)
  for (let i of [14, 12]) {
    const far = profile && i === 14
    if (far) pen(leg(i), cool, 22)
    else stroke(leg(i), 22, true)
    oval(p[i], p[i + 1] + 3, 9.6, 6.8, cool)
    oval(p[i] + 1, p[i + 1], 9.9, 7, far ? cool : fur)
  }
  if (profile) {
    // Let the near knee pass in front of the shaded far leg.
    fill('M66 146 H124 Q126 178 100 178 L85 178 Q64 176 66 146')
    stroke(leg(12), 22, true)
  }
  if (motion?.sitting > 0.58 && !back) {
    c.save()
    c.globalAlpha = (motion.sitting - 0.58) / 0.42
    for (const i of profile ? [12] : [12, 14]) {
      const x = p[i],
        y = p[i + 1]
      pen('M' + (x - 11) + ' ' + (y - 10) + ' q1 -11 11 -11 q9 0 11 11', ink, 2.8)
      oval(x, y - 0.5, 8.6, 6.7, cool)
    }
    c.restore()
  }
  fill('M63 123 Q87 135 126 122 L123 108 L67 106Z', cool)
  for (let i of profile ? [0] : [0, 6]) {
    stroke(arm(i), 17, true)
    if (
      profile ||
      (!back &&
        (!motion || motion.dancing > 0 || motion.sitting > 0) &&
        ((i === 0 && p[4] > 58) || (i === 6 && p[10] < 130)))
    ) {
      pen(arm(i))
      stroke(arm(i), 17, false)
      stroke(arm(i), 17, true)
      oval(p[i], p[i + 1] - 2, 11, 8, fur)
    }
  }
  if (motion && !profile && !back && motion.walking > 0.03) {
    const i = motion.stride > 0 ? 0 : 6
    c.save()
    c.globalAlpha = Math.min(1, Math.abs(motion.stride) * 1.5)
    pen('M' + (p[i + 4] + (i === 0 ? 8.5 : -8.5)) + ' ' + (p[i + 5] - 13) + ' v13', ink, 3)
    c.restore()
  }
  if (back) {
    fill('M65 114 Q90 142 126 114 L122 107 L68 107Z', cool)
    if (type === 2) {
      oval(96, 166, 12, 11)
      oval(96, 165, 9, 8, fur)
    } else {
      const path =
        frame === 1
          ? 'M94 165 Q123 177 139 164 Q167 147 174 163'
          : 'M94 165 C125 185 156 182 162 153 Q166 140 176 149'
      stroke(path, 7, false)
      stroke(path, 7, true)
      oval(95, 164, 5, 5, fur)
    }
  }
  // The head is drawn last except when the wrists rise in front of the cheeks.
  c.translate((side ? 4 : 0) + (motion?.stride || 0) * 1.6, frame === 8 ? 7 : frame === 11 ? 3 : 0)
  const head = [
    'M28 80 L47 12 L79 38 Q96 35 116 38 L148 12 L164 80 Q169 105 136 111 Q98 117 54 111 Q23 107 28 80Z',
    'M26 79 L38 18 Q40 10 46 15 L76 37 Q93 33 114 36 L147 14 Q153 10 154 19 L166 80 C172 129 14 128 26 79Z',
    'M26 74 C26 12 164 12 165 74 C166 128 24 128 26 74Z',
    'M32 77 Q31 34 93 34 Q159 31 160 79 C162 127 30 126 32 77Z',
  ][type]
  fill(head)
  c.save()
  c.clip(new Path2D(head))
  fill('M18 63 Q32 109 80 107 Q144 114 174 84 L170 126 H19Z', cool)
  if (type < 2 && !back)
    fill(
      type === 0
        ? 'M42 49 L49 24 L62 38Z M130 39 L146 24 L151 49Z'
        : 'M37 51 L44 25 L60 38Z M131 38 L148 25 L152 51Z',
      type === 1 ? '#ffc6bd' : '#e3e9ef',
    )
  c.restore()
  pen(head)
  if (type === 3) {
    for (const path of [
      'M56 43 Q41 30 25 57 C6 89 30 106 41 81 L52 59',
      'M133 43 Q151 33 165 55 C187 88 163 106 152 80 L141 59',
    ]) {
      fill(path)
      pen(path)
    }
  }
  if (back) {
    if (type < 2) fill('M79 39 L91 38 L86 48 Z M97 38 L106 39 L100 47 Z', '#e4e9ef')
    return
  }
  c.translate(side ? 15 : 3, 0)
  c.scale(side ? 0.88 : 1, 1)
  for (const s of [-1, 1]) {
    const x = 94 + s * 32
    if (blink) pen('M' + (x - 6) + ' 72h12')
    else if (frame === 3 || frame === 11 || (type === 1 && !side))
      pen('M' + (x - 7) + ' 73q7-13 14 0', ink, 4.1)
    else if (type === 0) {
      oval(x, 70, 6, 7.15)
      oval(x + 0.25, 69.6, 2.75, 3.76, fur)
    } else oval(x, 71, 4.4, 5.25)
    if (type === 2) pen('M' + (x - 9 * s) + ' 61l' + 17 * s + ' -6', ink, 4.1)
    if (type === 1 || frame === 3 || type === 3) {
      for (let j = -1; j <= 1; j++) pen('M' + (94 + 39 * s + 5 * j) + ' 82l-2 6', '#f39390', 2.8)
    }
  }
  if (talk || frame === 3) {
    const mouth = 'M80 78 Q94 80 108 78 Q103 100 94 100 Q84 99 80 78Z'
    fill(mouth, '#f89b92')
    pen(mouth)
  } else if (!type) {
    const mouth = 'M78 96 L94 69 L110 96Z'
    fill(mouth, '#fff6f0')
    pen(mouth)
  } else if (type === 1) pen('M78 82 C73 97 93 100 94 84 C96 100 116 96 110 82')
  else if (type === 2) pen('M81 91 L94 79 L107 91')
  else pen('M88 79h12l-6 5Z M94 84q-2 12-14 5 M94 84q2 12 14 5')
  if ((frame === 9 || frame === 10) && !motion) {
    c.setTransform(2, 0, 0, 2, 0, 0)
    const i = frame === 9 ? 6 : 0
    stroke(arm(i), 17, false)
    stroke(arm(i), 17, true)
    oval(p[i], p[i + 1] + 2, 12, 9, fur)
  }
}
// One reusable texture per moving resident. Resting and full dance poses use
// the shared cache. Never cache a texture for every possible step or angle.
function animatedPortrait(person) {
  const size = person.npc ? 1 : 2
  let tex,
    last = -Infinity,
    view
  return (time, frame, side, talk, back, motion) => {
    const id = [person.avatar, frame, side, talk, back].join('-')
    if (!tex) {
      tex = canvas(192 * size, 224 * size, () => {})
      tex.generateMipmaps = false
      tex.minFilter = T.LinearFilter
    }
    if (id !== view || time - last >= 1 / (person.npc ? 24 : 48) || time < last) {
      drawFigure(tex.image.getContext('2d'), person.avatar, frame, side, talk, back, motion)
      tex.needsUpdate = true
      last = time
      view = id
    }
    return tex
  }
}
export function makeVisual(person, scene) {
  const motionAt = createMotion(person),
    animated = animatedPortrait(person)
  let lastDance
  const mat = new T.MeshBasicMaterial({
    map: portrait(person.avatar),
    transparent: true,
    alphaTest: 0.1,
    side: T.DoubleSide,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(1.364, 1.59, 1, 28), mat)
  // Bring the lower legs over the seat edge while keeping the torso upright.
  // Change only the last few rows of the figure, leaving normal poses flat.
  const vertices = mesh.geometry.attributes.position
  let previousDepth = 0
  function bendKnees(depth) {
    if (depth === previousDepth) return
    previousDepth = depth
    for (let i = 42; i < vertices.count; i++) {
      const w = T.MathUtils.smoothstep(Math.floor(i / 2), 21, 25)
      vertices.setZ(i, w * depth)
      vertices.setY(i, 1.59 * (0.5 - Math.floor(i / 2) / 28) + w * depth * 0.33)
    }
    vertices.needsUpdate = true
  }
  const shade = new T.Mesh(new T.PlaneGeometry(1.89, 1.17), shadowMat)
  shade.rotation.x = -Math.PI / 2
  scene.add(shade, mesh)
  const tag = document.createElement('div')
  tag.className = 'tag' + (person.npc ? ' npc' : ' me')
  const nam = document.createElement('span'),
    bubble = document.createElement('p')
  tag.append(bubble, nam)
  document.querySelector('#labels').append(tag)
  const v = new T.Vector3()
  return {
    tag,
    mesh,
    nam,
    update(camera, time, beat, occupied, ground, playing, player) {
      const { action, dir } = person
      const seat = person.seat || person.life?.seat
      const motion = motionAt(time, seat)
      const { x, z } = seat || person
      const y = (seat?.y || 0) + (person.dj ? 0.6 : footHeight(x, z)) + (person.clerk ? 0.49 : 0)
      const distance = Math.hypot(camera.position.x - x, camera.position.z - z, camera.position.y - y)
      const shown = !person.npc || (!person.hidden && distance < 25 && distance > 2.2)
      mesh.visible = shown
      shade.visible = shown && !seat
      tag.hidden = true
      if (!shown) return
      if (person.npc) {
        const near =
          distance <
          Math.hypot(
            player.x - camera.position.x,
            height(player.x, player.z) - camera.position.y,
            player.z - camera.position.z,
          )
        const dx = x - player.x,
          dz = z - player.z
        const across = Math.abs(dx * (camera.position.z - z) - dz * (camera.position.x - x)) / distance
        mat.opacity = near ? T.MathUtils.smoothstep(across, 0.16, 0.98) * 0.88 + 0.12 : 1
        mat.depthWrite = mat.opacity > 0.95
      }
      const dance = action === 'dance'
      if (dance) lastDance = pose(person.move, beat, person.phase * 0.04)
      const move = motion.dancing ? lastDance : null
      const yaw = Math.atan2(camera.position.x - x, camera.position.z - z)
      const frame = move?.frame ?? (motion.sitting > 0.5 ? 4 : (time + person.phase) % 5 < 0.109 ? 5 : 0)
      const talking = person.until > time
      const facing = Math.cos(dir - yaw)
      bendKnees(seat ? seat.weight * 0.32 * Math.max(0, facing) : 0)
      const back = !move && playing && facing < -0.62
      const side = playing && !move && Math.abs(facing) < 0.72 && !back
      const speech = !back && talking && Math.sin(time * 13) > 0.25
      const active =
        motion.walking > 0.012 || motion.sitting > 0 || (motion.dancing > 0 && motion.dancing < 1)
      mat.map = active
        ? animated(time, frame, side, speech, back, motion)
        : portrait(person.avatar, frame, side, speech, back)
      const lean = (move?.lean || 0) * motion.dancing + 0.028 * motion.stride
      const slide = (move?.slide || 0) * motion.dancing
      const breath = 0.007 * (1 + Math.sin(time * 2.6 + person.phase))
      const lift =
        (move?.lift || 0) * motion.dancing +
        motion.lift +
        breath * (1 - motion.walking) * (1 - motion.dancing)
      mesh.position.set(
        x + slide * Math.cos(yaw),
        y + 0.71 + lift + (seat?.weight || 0) * 0.036,
        z - slide * Math.sin(yaw),
      )
      mesh.rotation.set(
        -Math.max(0, Math.asin((camera.position.y - y) / distance) - 0.51) * 0.8,
        yaw,
        lean,
        'YXZ',
      )
      mesh.scale.set(side && Math.sin(dir - yaw) < 0 ? -1 : 1, 1, 1)
      const onSteps = person.room === 'stairs'
      if (onSteps) {
        // Give the paper figure a little depth clearance against the risers.
        // Preserve its projected size and the position of the feet on screen.
        const bias = Math.min(0.18, 0.48 / distance)
        mesh.position.lerp(camera.position, bias)
        mesh.scale.multiplyScalar(1 - bias)
      }
      shade.scale.x = onSteps ? 0.22 : 1
      shade.position.set(onSteps ? 5 + (Math.floor((x - 5) / 0.375) + 0.5) * 0.375 : x, y + 0.038, z)
      if (x > 10 && x < 14 && !onSteps) shade.rotation.set(-Math.PI / 2, 0, -0.149, 'ZXY')
      else shade.rotation.set(-Math.PI / 2, 0, 0)
      if (!playing || (distance > 15 && !talking)) return
      v.set(x, y + 1.6 + lift * 0.68 - (seat?.weight || 0) * 0.065, z)
      if (person.npc && !person.clerk && ground.obstruct(v, camera.position, 0.03) < 0.986) return
      v.project(camera)
      if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 0.99 || Math.abs(v.y) > 0.99) return
      const u = (0.5 + 0.5 * v.x) * innerWidth,
        py = (0.5 - 0.5 * v.y) * innerHeight
      if (
        person.npc &&
        !talking &&
        !seat &&
        (mat.opacity < 0.85 ||
          py < 78 ||
          occupied.some(([px, p]) => Math.abs(px - u) < 115 && Math.abs(p - py) < 35))
      )
        return
      const padding = talking ? 112 : 50
      let left = Math.max(padding, Math.min(innerWidth - padding, u)),
        top = Math.max(talking ? 130 : 55, py)
      // Adjacent seats often project closer than the standard nameplate spacing.
      // Stagger seated names instead of hiding the button used to start a chat.
      if (seat && person.npc && !talking) {
        for (const [px, py, hasMessage] of occupied)
          if (Math.abs(px - left) < (hasMessage ? 150 : 98) && Math.abs(py - top) < (hasMessage ? 95 : 38))
            top = Math.max(92, py - (hasMessage ? 98 : 39))
      }
      if (talking && person.npc && Math.abs(left - innerWidth / 2) < 120 && innerWidth >= 650)
        left += left >= innerWidth / 2 ? 131 : -131
      if (talking && !person.npc && person.room === 'inside' && innerWidth >= 650) left -= 115
      if (talking)
        for (
          let j = 0;
          j < 2 &&
          occupied.some(([x, y, t]) => Math.abs(x - left) < 205 && Math.abs(y - top) < (t ? 100 : 60));
          j++
        )
          top -= 92
      if (top < 105 && talking && person.npc) return
      occupied.push([left, top, talking])
      tag.hidden = false
      if (nam.textContent !== person.name) nam.textContent = person.name
      bubble.hidden = !talking
      if (talking && bubble.textContent !== person.message) bubble.textContent = person.message
      tag.style.transform =
        'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px) translate(-50%,-100%)'
      tag.style.zIndex = talking ? '5' : person.npc ? '1' : '2'
    },
  }
}
