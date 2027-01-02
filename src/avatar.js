import {floatModel} from './beach.js'
import { swimY } from './swimming.js'
import { hopHeight } from './stadium-plan.js'
import { hiccup } from './tipsy.js'
import { headRow } from './nameplates.js'
import { reaction, gestureArms } from './gestures.js'
import {drawServing} from './serving.js'
import { drawCan, isDrink } from './drinks.js'
import { rainGrip, holdUmbrella, rainModel, attachUmbrella } from './umbrella.js'
import { fadeRange, nameDistance, viewDistance } from './visibility.js'
import { createMotion, projectPose } from './motion.js'
import { T, TAU, canvas, shadowMat } from './art.js'
import {indoorLevel} from './station-steps.js'
import {stepY} from './metro.js'
import { clubStage, floorOf, footHeight, isUnder, lighthouseDeck, tunnel } from './town.js'
import { pose } from './dance.js'
import { characters } from './characters.js'
import { aaHead } from './aa.js'
import { details } from './details.js'
import { loungeSurface } from './recline.js'
import { bathing, dress, hatted } from './outfit.js'
import { outfitArt } from './outfit-art.js'
import { wear } from './wear-art.js'
import { regularLook } from './regular-look.js'
import { bowlingOf, swingArms } from './bowling-swing.js'
import { drawKeeper, keeperLook, lookOf, suitPose, wornAt } from './keeper-look.js'
import { gap, isLong, parts, second } from './bicycle-plan.js'
import { nod, onPaper, paper, pedalAt, ridePose, rows, sitAt } from './bicycle-rider.js'
import { dusk } from './bicycle-model.js'
import { hideRig, parkRig, rigOf } from './bicycle-rig.js'
const frames = new Map(), figure = type => type === 'keeper' ? keeperLook : type === 'regular' ? regularLook : characters[type]
// A small library of keyed ink drawings. Local right is the direction of travel.
// Limbs are drawn twice so the inner stroke flows into the body without a seam.
function portrait(type, side = false, back = false, size = 1) {
  const frame = 0,
    talk = false
  const id = [type, side, back, size].join('-')
  if (frames.has(id)) return frames.get(id)
  const tex = canvas(192 * size, 224 * size, (c) => drawFigure(c, type, frame, side, talk, back))
  frames.set(id, tex)
  return tex
}
export function drawFigure(c, type, frame = 0, side = false, talk = false, back = false, motion, outfit, expression) {
  const scale = c.canvas.width / 192
  c.setTransform(scale, 0, 0, scale, 0, 0)
  c.clearRect(0, 0, 192, c.canvas.height / scale)
  const robe = type === 'keeper'
  if (robe) outfit = wornAt(outfit, motion?.swim)
  const character = dress(figure(type), outfit),
    ink = character.ink || '#171820',
    { fur, shadow: cool, cloth = fur, clothShade = cool } = character
  const rest = motion?.recline || 0
  const sway = (motion?.stride || 0) + (motion?.groove || 0)
  const layers = !robe && details(c, character, { pen, fill, oval }, { back, side, frame, talk, sway, rest })
  const clothes = outfit && outfitArt(c, character, { pen, fill, oval }, side, back, sway)
  const sit = frame === 4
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
    // Para Para: sweep across, hands above the head, reverse.
    [66, 126, 42, 124, 20, 123, 122, 126, 101, 135, 78, 119, 64, 199, 120, 197],
    [66, 126, 41, 112, 26, 83, 122, 126, 105, 110, 98, 85, 69, 199, 123, 196],
    [66, 126, 82, 110, 92, 85, 122, 126, 148, 112, 164, 83, 69, 196, 123, 199],
    [66, 126, 89, 135, 111, 119, 122, 126, 150, 124, 172, 123, 70, 197, 126, 199],
    // Running man, locked elbows and an inverted split.
    [66, 126, 42, 150, 29, 142, 122, 126, 135, 147, 105, 132, 50, 199, 106, 163],
    [66, 126, 55, 147, 85, 132, 122, 126, 148, 150, 161, 142, 84, 163, 140, 199],
    [66, 126, 36, 126, 36, 91, 122, 126, 155, 126, 155, 160, 58, 199, 126, 199],
    [66, 126, 36, 126, 36, 160, 122, 126, 155, 126, 155, 160, 58, 199, 143, 179],
    [66, 126, 36, 126, 36, 160, 122, 126, 155, 126, 155, 91, 64, 199, 132, 199],
    [66, 126, 36, 126, 36, 91, 122, 126, 155, 126, 155, 91, 47, 179, 132, 199],
    [66, 126, 36, 113, 17, 80, 122, 126, 155, 114, 170, 80, 38, 185, 149, 188],
    [66, 126, 41, 149, 35, 120, 122, 126, 151, 149, 155, 120, 27, 153, 158, 176],
    [66, 126, 37, 132, 24, 104, 122, 126, 154, 130, 172, 100, 56, 195, 163, 151],
  ]
  const key = poses[frame] || poses[0]
  const next = poses[motion?.move?.next]
  if (next) for (let i = 0; i < key.length; i++) key[i] += (next[i] - key[i]) * motion.move.blend
  const projected = motion && projectPose(motion, side, back, poses[0], key)
  const p = projected?.p || key
  if(motion?.swim || motion?.balance){
    for(let j=0;j<2;j++){
      const s=j?1:-1,i=j*6,f=12+j*2
      const t=motion.paddle+j*Math.PI
      const reach=Math.cos(t),kick=Math.sin(motion.paddle*1.63+j*Math.PI)
      const shoulder=side?91:95+s*28
      const dx=side?32*reach:s*(24+13*Math.sin(t))
      const dy=motion.balance?2:20*reach+9
      p.splice(i,6,shoulder,126,shoulder+dx*.58,128+dy*.42,shoulder+dx,126+dy)
      p[f]=95+s*(motion.balance?32:side?5:15)+kick*(motion.balance?0:14)
      p[f+1]=motion.balance?194:194+kick*7
      if(projected)projected.legs[j].knee=95+s*16+kick*6
    }
  }
  if(motion?.keys){
    for(const i of [0,6]){
      const s=i===0?-1:1
      const y=134+3*Math.sin(motion.paddle*3+s)
      p.splice(i,6,side?91:95+s*28,125,side?108:95+s*34,143,side?138:95+s*22,y)
    }
  }
  if (motion?.rod) {
    // Both hands on the grip, one before the other; a little life while something pulls.
    const pull = motion.rod > 1 ? 3 * Math.sin(motion.tug * 13) : 0
    if (side) p.splice(0, 12, 88, 126, 104, 146, 134, 139 + pull, 92, 126, 112, 142, 140, 134 + pull)
    else p.splice(0, 12, 66, 126, 62, 147, 88, 143 + pull, 122, 126, 127, 146, 102, 137 + pull)
  }
  if (motion?.bowl) swingArms(p, motion.bowl, side, back)
  const gesture = motion?.gesture
  gestureArms(p, gesture, side, back)
  if (motion?.drink) {
    const lift = motion.sip
    p[2] = side ? 108 : 36
    p[3] = 157 - lift * 14
    p[4] = side ? 141 : 44 + lift * (back ? -8 : 43)
    p[5] = 153 - lift * (back ? 34 : 44)
  }
  if (motion?.grip) holdUmbrella(p, motion.grip, side)
  if (gesture?.face) expression = gesture.face
  if (rest) {
    // Elbows out, hands tucked behind the head, ankles crossed.
    const loose = [69, 123, 6, 119, 48, 80, 121, 123, 185, 119, 144, 80, 107, 203, 84, 192]
    for (let i = 0; i < p.length; i++) p[i] += (loose[i] - p[i]) * rest
  }
  // On a bicycle the hands hold the grips and the feet stand on the pedals. From the side the far arm
  // and leg are a drawing of their own, behind the frame.
  const ride = motion?.ride, limbs = ride?.part === 'far'
  if (ride) ridePose(p, projected?.legs, ride, side, back)
  if (robe) suitPose(p, motion, gesture, side, back, rest)
  const shift = motion ? 17 * motion.sitting : sit ? 22 : 0
  c.translate(96, 211)
  c.scale(character.size, character.size)
  c.translate(-96, -211 + shift)
  if (robe) {
    drawKeeper(c, { pen, fill, oval }, { p, character, clothes, side, back, talk: talk && !expression, sway, rest, tilt: tiltHead,
      frame: expression === 'smile' ? 3 : expression === 'eyes' ? 5 : frame, sit: sit || motion?.sitting > .5, part: ride?.part, ride: !!ride })
    if (limbs) return
    if (motion?.flush && !back) {
      c.save()
      tiltHead()
      flush(side ? [[127, 109]] : [[56, 108], [136, 108]])
      c.restore()
    }
    return props()
  }
  const stroke = (path, width, inside) => pen(path, inside ? cloth : ink, width + (inside ? 0 : 7.1))
  if (!back && !limbs) layers.tail()
  const body = 'M68 103 Q61 119 61 151 Q61 176 81 180 Q97 184 115 179 Q132 175 129 148 Q128 121 120 103 Z'
  const arm = (i) =>
    'M' + p[i] + ' ' + p[i + 1] + ' Q' + p[i + 2] + ' ' + p[i + 3] + ' ' + p[i + 4] + ' ' + p[i + 5]
  const leg = (i) => {
    const joint = projected?.legs[i === 12 ? 0 : 1]
    const hip = joint?.hip ?? (i === 12 ? 78 : 112)
    const knee = joint?.knee ?? (i === 12 ? 77 : 113)
    return 'M' + hip + ' 162 Q' + knee + ' ' + (joint?.low ?? (sit ? 175 : 183)) + ' ' + p[i] + ' ' + p[i + 1]
  }
  const profile = side && !motion?.dancing
  if (profile && ride?.part !== 'near') {
    stroke(arm(6), 17, false)
    pen(arm(6), clothShade, 17)
  }
  if (limbs) {
    oval(p[10], p[11], 10.6, 10.2)
    oval(p[10], p[11], 7.2, 6.8, cool)
  }
  if (!limbs) {
    for (let i of profile ? [0] : [0, 6]) stroke(arm(i), 17, false)
    pen(body)
  }
  const shown = !ride?.part ? [14, 12] : limbs ? [14] : [12]
  for (let i of [...shown].reverse()) stroke(leg(i), 22, false)
  if (!limbs) fill(body, cloth)
  for (let i of shown) {
    const far = profile && i === 14
    if (far) pen(leg(i), clothShade, 22)
    else stroke(leg(i), 22, true)
    oval(p[i], p[i + 1] + 3, 9.6, 6.8, cool)
    oval(p[i] + 1, p[i + 1], 9.9, 7, far ? cool : fur)
  }
  if (limbs) return
  if (rest > 0.48 && !back) {
    // The near ankle crosses in front of the far one.
    const path = 'M75 174Q82 190 ' + p[12] + ' ' + p[13]
    pen(path, ink, 27)
    pen(path, fur, 21)
    oval(75, 174, 13, 13, fur)
    oval(p[12] - 3, p[13] - 1, 6, 5, cool)
  }
  if (profile) {
    // Let the near knee pass in front of the shaded far leg.
    fill('M66 146 H124 Q126 178 100 178 L85 178 Q64 176 66 146', cloth)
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
  fill('M63 123 Q87 135 126 122 L123 108 L67 106Z', clothShade)
  if (!outfit?.[2] && !outfit?.[3]) layers.torso()
  clothes?.torso()
  character.suit?.(c, { pen, fill, oval }, side, back)
  if (character.key === 'fox' && outfit?.[3] && !outfit[2]) layers.torso()
  for (let i of profile ? [0] : [0, 6]) {
    stroke(arm(i), 17, true)
    if (
      profile ||
      (!back &&
        (!motion || gesture || ride || motion.rod || motion.bowl || motion.dancing > 0 || motion.sitting > 0) &&
        ((i === 0 && p[4] > 58) || (i === 6 && p[10] < 130)))
    ) {
      pen(arm(i))
      stroke(arm(i), 17, false)
      stroke(arm(i), 17, true)
      oval(p[i], p[i + 1] - 2, 11, 8, cloth)
    }
    if (character.cloth) {
      // The hand comes out of the sleeve.
      oval(p[i + 4], p[i + 5], 11, 10.6)
      oval(p[i + 4], p[i + 5], 7.6, 7.2, fur)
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
    fill('M65 114 Q90 142 126 114 L122 107 L68 107Z', clothShade)
    layers.tail()
  }
  // The head is drawn last except when the wrists rise in front of the cheeks.
  c.save()
  tiltHead()
  c.save()
  drawHead()
  c.restore()
  if (motion?.flush && !back) {
    flush(side ? [[128, 86]] : [[57, 86], [137, 86]])
  }
  clothes?.head()
  c.restore()
  props()
  function tiltHead() {
    if (gesture) {
      c.translate(96 + gesture.dx, 111 + gesture.dy)
      c.rotate(gesture.tilt)
      if (gesture.id === 'bow') c.scale(1, 1 - gesture.dy * .009)
      c.translate(-96, -111)
    }
    c.translate((side && !robe ? 4 : 0) + (motion?.stride || 0) * 1.6, frame === 8 ? 7 : frame === 11 ? 3 : 0)
    c.translate(96, 111)
    c.rotate(sway * 0.056 - rest * 0.06 - (motion?.watching && side ? .2 : 0))
    c.translate(-96, -111)
  }
  // Drink shows in the cheeks.
  function flush(cheeks) {
    c.save()
    c.globalAlpha = .26 + .15 * motion.flush
    for (const [x, y] of cheeks) {
      const g = c.createRadialGradient(x, y, 0, x, y, 17)
      g.addColorStop(0, '#ff4a4a')
      g.addColorStop(.45, '#ff5c5cb0')
      g.addColorStop(1, '#ff6a6a00')
      c.fillStyle = g
      c.fillRect(x - 17, y - 13, 34, 26)
    }
    c.restore()
  }
  // What is held or worn over everything else.
  function props() {
    if (motion?.grip) {
      const { x, y, sign } = motion.grip
      oval(x, y, 13, 12, ink)
      oval(x, y, 9.6, 8.6, fur)
      oval(x + 3 * sign, y + 4, 4.5, 2.5, cool)
    }
    if (motion?.swim===2){
      if(!back){
        c.save()
        if(robe&&side){c.translate(78,20);c.scale(.57,1)}
        else if(robe)c.translate(-4,21)
        const mask=character.key==='frog'?'M28 41Q35 22 61 28H135Q165 22 166 45L155 65H37Z':
          'M42 61Q49 54 148 57Q162 59 155 82Q153 95 115 86L98 80L82 87Q39 94 42 61Z'
        fill(mask,'#78f4ff44');pen(mask,'#1c384e',4)
        pen('M99 94Q130 128 149 96L159 48','#26485f',6)
        oval(99,94,9,8,'#3d5261')
        c.restore()
      }
      for(let i of [12,14]){
        const x=p[i],y=Math.min(196,p[i+1])
        const fin='M'+(x-9)+' '+y+'h18l8 22h-33Z'
        fill(fin,'#4ac1d2');pen(fin,'#16374a',3)
      }
    }
    if (motion?.bag) {
      c.save()
      c.translate(p[4],p[5])
      c.rotate(-.1*motion.stride)
      pen('M-8 10Q0 -10 8 10',ink,2.6)
      const tote='M-13 9H13L16 32H-16Z'
      fill(tote,'#ffd999')
      pen(tote,ink,2.7)
      fill('M-6 19Q0 12 6 19L0 26Z','#cb5550')
      c.restore()
    }
    if(motion?.drink && motion.meal)drawServing(c,motion.meal,p[4],p[5],motion.sip)
    else if (motion?.drink) drawCan(c,motion.drink,p[4],p[5],motion.sip * (side ? -.6 : .6))
    if (motion?.hic) {
      c.save()
      c.globalAlpha = Math.min(1, motion.hic * 2)
      c.font = '900 25px sans-serif'
      c.fillStyle = '#ffd16c'
      c.strokeStyle = '#552749'
      c.lineWidth = 5
      // Written backwards for a figure that is shown mirrored.
      if (motion.turned) { c.translate(76, 0); c.scale(-1, 1) }
      c.strokeText('ヒック', 2, 30)
      c.fillText('ヒック', 2, 30)
      c.restore()
    }
    if (gesture?.mark) {
      c.save()
      c.globalAlpha = gesture.weight
      c.font = '900 34px "Segoe UI Emoji",sans-serif'
      c.fillStyle = gesture.id === 'heart' ? '#ff527a' : '#ffd16c'
      c.strokeStyle = '#552749'
      c.lineWidth = 4
      if (gesture.id !== 'good') c.strokeText(gesture.mark, 4, 52)
      c.fillText(gesture.mark, 4, 52)
      c.restore()
    }
  }
  function drawHead() {
    const face = expression === 'smile' ? 3 : expression === 'eyes' ? 5 : frame
    if (expression) talk = false
    if (character.head) return character.head(c, { pen, fill, oval }, { side, back, face, talk, rest, ink })
    if (type >= 4) {
      if (character.group !== 'animals')
        aaHead(c, character, { pen, fill, oval }, { side, back, frame: face, talk, rest, sway })
      else layers.head(face, talk, clothes?.crown)
      return
    }
    const hat = hatted(outfit)
    const head = hat && [
      'M28 80C30 45 62 36 96 36C130 36 162 45 164 80 Q169 105 136 111 Q98 117 54 111 Q23 107 28 80Z',
      'M26 79C28 44 60 35 96 35C132 35 164 44 166 80 C172 129 14 128 26 79Z',
    ][type] || [
      'M28 80 L47 12 L79 38 Q96 35 116 38 L148 12 L164 80 Q169 105 136 111 Q98 117 54 111 Q23 107 28 80Z',
      'M26 79 L38 18 Q40 10 46 15 L76 37 Q93 33 114 36 L147 14 Q153 10 154 19 L166 80 C172 129 14 128 26 79Z',
      'M26 74 C26 12 164 12 165 74 C166 128 24 128 26 74Z',
      'M32 77 Q31 34 93 34 Q159 31 160 79 C162 127 30 126 32 77Z',
    ][type]
    fill(head)
    c.save()
    c.clip(new Path2D(head))
    fill('M18 63 Q32 109 80 107 Q144 114 174 84 L170 126 H19Z', cool)
    if (type < 2 && !back && !hat)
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
        c.save()
        c.translate(94, 44)
        c.rotate(0.09 * sway)
        c.translate(-94, -44)
        fill(path)
        pen(path)
        c.restore()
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
      if (rest > 0.5) pen('M' + (x - 9) + ' 69q9 9 18 0', ink, 3.9)
      else if (face === 5) pen('M' + (x - 6) + ' 72h12')
      else if (face === 3 || face === 11 || (type === 1 && !side))
        pen('M' + (x - 7) + ' 73q7-13 14 0', ink, 4.1)
      else if (type === 0) {
        oval(x, 70, 6, 7.15)
        oval(x + 0.25, 69.6, 2.75, 3.76, fur)
      } else oval(x, 71, 4.4, 5.25)
      if (type === 2) pen('M' + (x - 9 * s) + ' 61l' + 17 * s + ' -6', ink, 4.1)
      if (!outfit?.[6] && (type === 1 || face === 3 || type === 3 || rest > 0.5)) {
        for (let j = -1; j <= 1; j++) pen('M' + (94 + 39 * s + 5 * j) + ' 82l-2 6', '#f39390', 2.8)
      }
    }
    if (talk || face === 3) {
      const mouth = 'M80 78 Q94 80 108 78 Q103 100 94 100 Q84 99 80 78Z'
      fill(mouth, '#f89b92')
      pen(mouth)
    } else if (rest > 0.5) pen('M83 86q11 10 22 0')
    else if (!type) {
      const mouth = 'M78 96 L94 69 L110 96Z'
      fill(mouth, '#fff6f0')
      pen(mouth)
    } else if (type === 1) pen('M78 82 C73 97 93 100 94 84 C96 100 116 96 110 82')
    else if (type === 2) pen('M81 91 L94 79 L107 91')
    else pen('M88 79h12l-6 5Z M94 84q-2 12-14 5 M94 84q2 12 14 5')
  }
}
// One reusable texture per moving resident. Only static standing poses use
// the shared cache. Never cache a texture for every possible step or angle.
function animatedPortrait(person, distant = false, high = 224) {
  const size = distant ? 0.5 : person.npc ? 1 : 2
  let tex,
    last = -Infinity,
    view
  const draw = (time, frame, side, talk, back, motion) => {
    // The keeper keeps the suit on, whatever the water is like.
    const outfit = person.seat?.slot.kind === '専用の湯' && !person.robe ? bathing(person.outfit) : person.outfit
    const resting = motion.dancing || motion.gesture || motion.drink || motion.rod
      ? null
      : motion.recline === 1
        ? 'lounge'
        : motion.sitting === 1
          ? 'sit'
          : null
    const id = [lookOf(person), frame, side, talk, back, resting, motion.still, motion.watching, motion.bag, motion.swim, motion.rod, motion.grip?.arm, motion.flush, Math.round((motion.hic || 0) * 6), motion.hic && motion.turned, outfit, outfit && wear.ready, person.photo?.face, motion.ride && motion.still && motion.ride.key].join('-')
    // Breathing is handled by the mesh. Reuse the still pose between expressions.
    if (!motion.keys && !motion.balance && motion.rod !== 2 && (resting || motion.still) && view === id) return tex
    if (!tex) {
      tex = canvas(192 * size, high * size, () => {})
      tex.generateMipmaps = false
      tex.minFilter = T.LinearFilter
    }
    if ((!distant && id !== view) || time - last >= 1 / (distant ? 9 : person.npc ? 24 : 48) || time < last) {
      drawFigure(tex.image.getContext('2d'), lookOf(person), frame, side, talk, back, motion, outfit, person.photo?.face)
      tex.needsUpdate = true
      last = time
      view = id
    }
    return tex
  }
  draw.dispose = () => tex?.dispose()
  return draw
}
export function makeVisual(person, scene, visibility) {
  const motionAt = createMotion(person),
    animated = animatedPortrait(person), farPortrait = animatedPortrait(person, true)
  const bodyRange = { alpha: 0 }, nameRange = { alpha: 0 }, bubbleRange = { alpha: 0 }
  let occlusion=1
  let previous, farMesh, umbrella, distant = false
  let lastDance
  const mat = new T.MeshBasicMaterial({
    map: portrait(lookOf(person), false, false, person.npc ? 1 : 2),
    transparent: true,
    alphaTest: 0.1,
    side: T.DoubleSide,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(1.364, 1.59, 1, 28), mat)
  // Bring the lower legs over the seat edge while keeping the torso upright.
  // Change only the last few rows of the figure, leaving normal poses flat.
  const upright = mesh.geometry
  let reclined,board,tube,submerged=0
  // On a bicycle: the far arm and leg beside it, and the taller drawings of somebody who rides.
  let limbs, sheet, wheels, rolling, drawings, rough
  const hold = new T.Vector3()
  function ride(camera, { time, x, z, facing, side, back, frame, speech, motion, distance }) {
    const type = lookOf(person), { size } = figure(type), simple = rough = distance > (rough ? 10.5 : 11.5)
    // The second rider of a tandem sits on the machine of the one in front.
    const front = person.front ?? person, place = person.front ? second : parts, { machine, turn, ...rig } = rigOf(front, scene, time), pushing = front.pedals
    wheels = rig.wheels
    const effort = Math.min(1, wheels.speed / 6)
    if (front === person) {
      machine.root.visible = mat.opacity > .4
      machine.show(wheels, simple, dusk.night)
    } else if (mat.opacity > .4) machine.root.visible = true
    machine.root.localToWorld(hold.set(...place.saddle))
    mesh.position.set(hold.x, hold.y - parts.saddle[1] + .71 + sitAt(size, type === 'keeper') + nod(turn, pushing ? effort : 0), hold.z)
    mesh.rotation.z = -wheels.lean * facing + (pushing ? .012 * effort * Math.sin(turn) : 0)
    mesh.updateMatrixWorld(true)
    const at = (o, s, a) => onPaper(o.localToWorld(hold.set(s * a[0], a[1], a[2])), mesh, camera, size)
    const [gx, gy, gz] = place.grip, [, hy, hz] = front === person ? parts.head : [0, 0, 0], bar = front === person ? machine.steer : machine.root
    const near = (camera.position.x - x) * Math.cos(person.dir) - (camera.position.z - z) * Math.sin(person.dir) > 0 ? 1 : -1
    let sides = [1, -1].map(s => { const [px, py, pz] = pedalAt(turn, s, place.crank); return { s, hand: at(bar, s, [gx, gy - hy, gz - hz]), foot: at(machine.root, 1, [px, py + .058, pz]) } })
    sides.sort(side ? (a, b) => (b.s - a.s) * near : (a, b) => a.hand[0] - b.hand[0])
    const hands = sides.map(a => a.hand), feet = sides.map(a => a.foot), key = [...hands, ...feet].flat().map(Math.round).join()
    motion.stride = pushing ? .22 * effort * Math.sin(turn) : 0
    motion.still = wheels.speed < .02 && !speech && !person.tipsy
    drawings ??= {}
    const draw = (name, part) => {
      motion.ride = { hands, feet, part, key: key + part }
      return (drawings[name] ??= animatedPortrait(person, name === 'small', rows))(time, frame, side, speech, back, motion)
    }
    const split = side && !simple
    mat.map = simple ? draw('small') : draw('near', split ? 'near' : undefined)
    if (split) {
      if (!limbs) scene.add(limbs = new T.Mesh(sheet, new T.MeshBasicMaterial({ transparent: true, alphaTest: .1, side: T.DoubleSide })))
      const map = draw('far', 'far')
      if (!limbs.material.map) limbs.material.needsUpdate = true
      Object.assign(limbs.material, { map, opacity: mat.opacity, depthWrite: mat.depthWrite })
      limbs.visible = true
      limbs.position.copy(mesh.position)
      limbs.quaternion.copy(mesh.quaternion)
      limbs.scale.copy(mesh.scale)
      set(limbs, -.13)
    }
    // The paper stands before the frame, or behind the basket, without changing its place on the screen.
    set(mesh, side ? front === person ? .27 : .24 : back ? .07 : .37)
    function set(o, by) {
      const bias = Math.min(.3, by / distance)
      o.position.lerp(camera.position, bias)
      o.scale.multiplyScalar(1 - bias)
    }
  }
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
  tag.className = 'tag' + (person.npc ? ' npc' : person.remote ? ' remote' : ' me')
  const nam = document.createElement('span'),
    bubble = document.createElement('p')
  tag.append(bubble, nam)
  document.querySelector('#labels').append(tag)
  const v = new T.Vector3()
  let gold = false
  return {
    tag,
    mesh,
    nam,
    dispose() {
      tag.remove()
      scene.remove(mesh, shade)
      for(const o of [board,tube])if(o){o.removeFromParent();o.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})}
      upright.dispose()
      umbrella?.material.dispose()
      parkRig(person, true)
      sheet?.dispose()
      limbs?.removeFromParent()
      limbs?.material.dispose()
      for (const d of Object.values(drawings ?? {})) d.dispose()
      farMesh?.dispose()
      reclined?.(0, 0, 0, false).dispose()
      shade.geometry.dispose()
      mat.dispose()
      animated.dispose()
      farPortrait.dispose()
    },
    update(camera, time, beat, occupied, ground, playing, player) {
      const shot = person.photo
      const action = shot?.pose || person.action
      const seat = person.seat || person.life?.seat
      const { x, z } = shot?.visitor || seat || person
      const gear=person.room==='sea' && !seat && person.gear
      const afloat=gear===2,stroke=time*(action==='walk'?5.4:2.8)+person.phase
      const bob=.076*Math.sin(time*2+person.phase)
      submerged+=((person.swim===2?1:0)-submerged)*(1-Math.exp(-4.6*Math.min(.15,time-(previous??time))))
      const aquatic=afloat?-.395:gear===3?swimY(1,x,z)+.388:gear===1?-.647:T.MathUtils.lerp(swimY(1,x,z)+.17,swimY(2,x,z),submerged)
      const metroY=person.level ?? indoorLevel(ground,x,z) ?? (ground.stair && stepY(ground.stair,x,z))
      const y =
        (seat?.y || 0) + (person.stand || 0) +
        (person.swim ? aquatic+bob : person.gallery ? lighthouseDeck.y : person.dj ? clubStage.djHeight : metroY ?? (!seat && !shot?.visitor && isUnder(person) ? tunnel.level : footHeight(x, z))) +
        (person.clerk && !seat && ground.platformHeight ? ground.platformHeight + 0.02 : 0)
      const distance = Math.hypot(camera.position.x - x, camera.position.z - z, camera.position.y - y)
      const me = person === player, seen = distance - (camera.away ?? 0)
      const dt = previous === undefined ? 1 : Math.min(0.1, time - previous)
      previous = time
      const separate = (person.room === 'inside') !== (player.room === 'inside')
      const excluded = person.hidden || separate
      const range = visibility.settings
      const alpha = me ? 1 : excluded ? 0 :
        fadeRange(bodyRange, seen, viewDistance(range, person, player, visibility.scale), dt)
      if (excluded) bodyRange.alpha = 0
      mesh.visible = camera.table ? !!person.tablePiece && !camera.compact :
        alpha > 0 && !person.unseen && (me ? !person.gallery && !camera.scope : distance > (camera.close ?? (shot ? 0.9 : 2.2)))
      distant = !me && distance > (distant ? 19 : 21) && !seat?.slot.recline
      shade.visible = mesh.visible && alpha > 0.6 && !distant && !seat && !person.swim
      tag.hidden = true
      if(board)board.visible=false
      if(tube)tube.visible=false
      hideRig(person)
      if (limbs) limbs.visible = false
      if (!mesh.visible) return
      rolling = !!(person.bike || person.front && isLong(person.front.bike)) && !seat && !person.swim && !shot?.visitor && !camera.table && person.room !== 'inside'
      if (!rolling && wheels) {
        parkRig(person)
        wheels = null
      }
      if(gear){
        if(gear===3&&!tube)scene.add(tube=floatModel(true))
        if(gear!==3&&!board)scene.add(board=floatModel(false))
        const prop=gear===3?tube:board
        prop.visible=true
        prop.position.set(x,person.swim?swimY(1,x,z)+.86+bob:y+.58,z)
        prop.rotation.set(0,person.dir,person.swim?.045*Math.sin(stroke):gear===3?0:1.28,'YXZ')
        if(!person.swim){prop.position.x+=.42*Math.cos(person.dir);prop.position.z-=.42*Math.sin(person.dir)}
      }
      const motion = motionAt(time, seat)
      motion.gesture = !shot?.pose && reaction(person, time, beat)
      // A drink that stands on the counter is in the hand only while it is at the mouth.
      const eating=person.meal && !(person.meal.table && time-person.biteAt>=1) && !person.swim && !person.activity && !person.ticket
      const biteTime=time-person.biteAt
      motion.meal=eating?person.meal:null
      if(eating&&biteTime<.48)motion.meal={...person.meal,left:person.meal.left+1}
      motion.drink = !motion.gesture && !motion.dancing && !seat?.slot.recline &&
        !shot?.pose && (eating || (isDrink(person.drink) && person.drink))
      motion.sip = eating ? (biteTime<1?Math.sin(Math.PI*biteTime):0) : motion.drink && person.sips ? Math.sin(Math.PI * Math.min(1, Math.max(0,time-person.sipStart)/1.55)) : 0
      if (shot?.pose) {
        motion.walking = motion.amplitude = motion.stride = motion.lift = 0
        motion.dancing = action === 'dance' ? 1 : 0
        motion.sitting = action === 'sit' ? 1 : 0
        motion.wave = 0
        if (action === 'wave' || action === 'peace')
          motion.gesture = reaction({ applause:action },time,time*1.32)
        if (shot.visitor?.path.length) {
          motion.walking = 1
          motion.stride = Math.sin(time*11)
          motion.lift = Math.abs(motion.stride)*.055
        }
      }
      // Whoever shares the tandem with the visitor is never faded out before the camera.
      const pair = person.front === player || player.front === person
      if (!me) {
        const near =
          !pair &&
          distance <
          Math.hypot(
            player.x - camera.position.x,
            floorOf(player) - camera.position.y,
            player.z - camera.position.z,
          )
        const dx = x - player.x,
          dz = z - player.z
        const across = Math.abs(dx * (camera.position.z - z) - dz * (camera.position.x - x)) / distance
        mat.opacity = camera.table ? 1 : alpha * (near && !shot ? T.MathUtils.smoothstep(across, 0.16, 0.98) * 0.88 + 0.12 : 1)
        if (camera.close) mat.opacity = alpha * (camera.scope ? T.MathUtils.smoothstep(distance, 1.42, 1.95) : 1)
        else if (!shot && !camera.table) mat.opacity *= T.MathUtils.smoothstep(distance,2.2,3.9)
        mat.depthWrite = mat.opacity > 0.95
      }
      if (rolling) Object.assign(motion, { gesture: false, drink: null, meal: null, walking: 0, amplitude: 0, sitting: 0, dancing: 0, lift: 0, wave: 0 })
      const dance = action === 'dance'
      if (dance) lastDance = pose(person.move, beat, person.phase * 0.04)
      const move = motion.dancing ? lastDance : null
      const yaw = camera.table ? (camera.wide ? Math.PI/2 : 0) : Math.atan2(camera.position.x - x, camera.position.z - z)
      motion.move = move
      const turn = Math.cos(move?.spin || 0)
      const frame = move?.frame ?? (motion.sitting > 0.5 ? 4 : (time + person.phase) % 5 < 0.109 ? 5 : 0)
      const message = shot ? shot.speech : person.message
      const talking = shot ? !!message : person.until > time
      const dir = shot?.front ? yaw : person.dir
      const facing = Math.cos(dir - yaw)
      const rest = !shot?.pose && seat?.slot.recline ? seat.weight : 0
      bendKnees(seat && !rest ? seat.weight * 0.32 * Math.max(0, facing) : 0)
      const view = rest ? yaw - seat.slot.dir : 0
      const behind = rest && Math.cos(view) < -0.55 && camera.position.y - y < distance * 0.79
      if (rest) {
        reclined ??= loungeSurface()
        mesh.geometry = reclined(rest, time, view, behind)
        motion.sitting = 0
        motion.recline = rest
      } else if (rolling) mesh.geometry = sheet ??= paper()
      else if (distant) mesh.geometry = farMesh ??= new T.PlaneGeometry(1.364, 1.59)
      else mesh.geometry = upright
      motion.groove = motion.dancing * Math.sin(beat * 2 * Math.PI + person.phase) * 0.88
      const back = rest ? behind : move ? turn < 0 : playing && facing < -0.62
      const side = !rest && playing && !move && Math.abs(facing) < 0.72 && !back
      if (motion.gesture?.id === 'pet') {
        const pet = motion.gesture
        pet.direction = !side && Math.sin(dir - yaw) < 0 ? -1 : 1
        pet.dx = pet.direction * pet.dy * .82
        pet.tilt *= pet.direction
      }
      const carrying = person.umbrella && !isUnder(person) && !person.applause && !rest && !dance && !distant && !camera.table && !rolling
      if (umbrella) umbrella.visible = !!carrying
      if (carrying) {
        if (!umbrella) mesh.add(umbrella = rainModel())
        motion.grip = rainGrip(side, back)
        if (!motion.grip.arm) motion.drink = null
        attachUmbrella(umbrella, motion.grip, person.robe ? keeperLook.size : characters[person.avatar].size, motion.sitting, mat.opacity)
      }
      const speech = !back && talking && !shot && Math.sin(time * 13) > 0.25
      motion.bowl = bowlingOf(person, time)
      const active =
        rest ||
        motion.bowl ||
        motion.gesture ||
        person.tipsy ||
        motion.drink ||
        motion.wave ||
        motion.walking > 0.012 ||
        motion.sitting > 0 ||
        motion.dancing > 0 ||
        speech ||
        frame !== 0
      motion.still = !active
      motion.flush = person.tipsy
      motion.hic = hiccup(time, person.phase, person.tipsy)
      motion.turned = side && Math.sin(dir - yaw) < 0
      motion.watching = person.watching
      motion.bag = person.npc && action==='walk' && !motion.grip && !motion.drink &&
        !motion.gesture && (person.name==='こなつ'||person.name==='まめ')
      motion.swim=gear===3 || afloat ? undefined : person.swim
      motion.keys=seat?.slot.keys
      motion.rod=person.rod && !seat && !person.swim ? person.rod>3&&person.rod<7 ? 2 : 1 : 0
      motion.tug=time
      motion.balance=afloat;motion.paddle=stroke
      if(person.swim){motion.still=false;motion.walking=motion.lift=motion.stride=0}
      if (!rolling) mat.map = motion.watching || motion.bag || motion.rod || person.swim || active || motion.grip || person.outfit || shot?.face
        || person.tipsy ? (distant ? farPortrait : animated)(time, frame, side, speech, back, motion)
        : portrait(lookOf(person), side, back, person.npc || distant ? 1 : 2)
      const lean = (move?.lean || 0) * motion.dancing + 0.028 * motion.stride + (motion.gesture?.lean || 0) +
        (person.tipsy > 1 && !person.swim ? (person.tipsy - 1) * .038 * Math.sin(time * 1.45 + person.phase) : 0)
      const slide = person.dj ? 0 : (move?.slide || 0) * motion.dancing
      const breath = 0.007 * (1 + Math.sin(time * 2.6 + person.phase))
      const lift =
        (motion.gesture?.lift || 0) + (motion.bowl?.low || 0) +
        (move?.lift || 0) * motion.dancing +
        motion.lift + hopHeight(person.hop, time) + motion.hic * .075 +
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
      if (rest)
        mesh.rotation.set(
          0,
          yaw + rest * Math.atan2(Math.sin(seat.slot.dir - yaw), Math.cos(seat.slot.dir - yaw)),
          0,
        )
      mesh.scale.set(side && Math.sin(dir - yaw) < 0 ? -1 : 1, 1, 1)
      if (rolling) ride(camera, { time, x, z, facing, side, back, frame, speech, motion, distance })
      if (person.swim) {
        const roll=Math.sin(dir-yaw)
        if(!afloat&&gear!==3){
          const plunge=(person.swim===2?1:0)-submerged
          const tilt=gear===1?1.22+.026*Math.sin(stroke):1.08+.19*submerged+.41*plunge+.077*Math.sin(stroke)
          mesh.rotation.z-=tilt*roll
          mesh.rotation.x=tilt*facing*(gear===1?.7:.56)
          mesh.rotation.z+=(gear===1?.028:.11)*Math.sin(stroke*.5)
        }else mesh.rotation.z+=.08*Math.sin(stroke)
      }
      if (camera.table) {
        mesh.scale.multiplyScalar(.39)
        mesh.rotation.x = -1.25
        mesh.position.z += .21 * Math.cos(dir)
        return
      }
      if (move?.spin) mesh.scale.x *= 0.35 + 0.65 * Math.abs(turn)
      const onSteps = person.room === 'stairs'
      if (onSteps || metroY!=null) {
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
      shade.scale.y = 1
      if (rolling) {
        // A long narrow shadow below the wheels.
        const { dir: a, climb } = wheels, on = person.front ? 0 : .235, back = person.front ? gap : 0
        shade.scale.set(.36, 1.55, 1)
        shade.position.set(x + on * Math.sin(a), wheels.y + .03 + (on - back) * Math.tan(climb), z + on * Math.cos(a))
        shade.rotation.set(-Math.PI / 2 - climb, a, 0, 'YXZ')
      } else shade.rotation.order = shade.rotation.order === 'YXZ' ? 'XYZ' : shade.rotation.order
      const labelDistance = nameDistance(camera.position, person, player, distance) - (camera.away ?? 0)
      const nameAlpha = me ? 1 : fadeRange(nameRange, labelDistance, range.name * visibility.scale, dt) * alpha
      const bubbleAlpha = me ? 1 : fadeRange(bubbleRange, seen, range.bubble * visibility.scale, dt) * alpha
      if (person.stand || (camera.scope && me) || !playing || (!nameAlpha && !(talking && bubbleAlpha)) || mat.opacity < 0.34 || (!me && alpha<.22)) return
      const type = lookOf(person)
      const row = Math.min(person.outfit?.[0] ? 3 : 224, headRow(type, portrait(type, false, false).image)) +
        figure(type).size * (17 * motion.sitting + (frame === 8 ? 7 : frame === 11 ? 3 : 0))
      if (rest) {
        // The reclined drawing follows a curved, rotated surface.
        const { widthSegments, heightSegments } = mesh.geometry.parameters
        const index = Math.round(row / 224 * heightSegments) * (widthSegments + 1) + widthSegments / 2
        v.fromBufferAttribute(mesh.geometry.attributes.position, index)
      } else {
        const offset = side ? 4 / 192 * 1.364 : 0
        v.set(offset, 1.59 * (0.5 - row / 224) + Math.abs(Math.sin(lean)) * 0.31, 0)
      }
      if (carrying) {
        // Put the name and speech above the canopy, still centred on the avatar.
        v.set(0, umbrella.position.y + 1.45 * umbrella.scale.y, 0)
      }
      mesh.updateWorldMatrix(true,false)
      v.applyMatrix4(mesh.matrixWorld)
      if(person.swim)v.set(mesh.position.x,mesh.position.y+.65,mesh.position.z)
      if (person.dj) v.set(x, v.y, z)
      if (!me) {
        const blocked=ground.obstruct(camera.position,v,.045)<.984 ||
          ground.obstruct(camera.position,{x,y:y+1.02,z},.04)<.984
        occlusion=T.MathUtils.lerp(occlusion,blocked?0:1,1-Math.exp(-dt*24))
        if(occlusion<.12 || (blocked && distance>10)) return
      }
      v.applyMatrix4(camera.matrixWorldInverse)
      if(v.z>=-camera.near)return
      v.applyMatrix4(camera.projectionMatrix)
      if (Math.abs(v.z) > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) return
      if (nam.textContent !== person.name) nam.textContent = person.name
      if (gold !== !!person.warden) tag.classList.toggle('warden', gold = !!person.warden)
      if (talking && bubble.textContent !== message) bubble.textContent = message
      if (shot?.speech) tag.setAttribute('data-speech', '')
      else if (tag.hasAttribute('data-speech')) tag.removeAttribute('data-speech')
      const px = Math.round((0.5 + 0.5 * v.x) * innerWidth)
      const py = Math.round((0.5 - 0.5 * v.y) * innerHeight) - 6
      occupied.push({ tag, bubble, nam, x: px, y: py, me, talking: talking && bubbleAlpha > 0, distance,
        head:Math.min(110,innerHeight*.31/Math.max(1,distance)),
        nameAlpha:nameAlpha*occlusion, bubbleAlpha:bubbleAlpha*occlusion })
    },
  }
}
