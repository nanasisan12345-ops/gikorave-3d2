import { hatted } from './outfit.js'
// Line art for the eight additional monochrome residents. The distinctive
// contours stay readable at street scale. Expressions use paths, not fonts.
const heads = {
  hook: 'M34 79L41 36L61 19L83 40Q97 37 114 39L155 9L159 84Q161 110 130 112L57 112Q26 109 34 79Z',
  doze: 'M35 59L10 77L26 86L14 94L37 99C58 122 138 120 157 99L178 92L164 85L182 73L155 59Q143 37 96 37Q50 36 35 59Z',
  lens: 'M33 73C32 6 160 6 160 74C160 131 30 128 33 73Z',
  rice: 'M24 87Q28 71 74 31Q95 12 117 30Q157 66 167 88Q176 112 144 113L48 113Q15 113 24 87Z',
  sprout: 'M28 80C28 29 165 26 165 80C165 130 28 127 28 80Z',
  stripe: 'M31 71L54 9L85 37H108L131 9L162 72L152 81L162 91L128 112H63L30 91L41 81Z',
  breeze: 'M25 78L34 13L76 42L123 37L152 22L166 87Q165 111 127 113H62Q22 111 25 78Z',
  moon: 'M37 80C36 18 155 18 155 79C155 126 36 126 37 80Z',
}
// The same heads with the ears tucked under a hat.
const tucked = {
  hook: 'M34 79C34 46 62 38 96 38C132 38 160 48 159 84Q161 110 130 112L57 112Q26 109 34 79Z',
  stripe: 'M31 71C36 44 62 37 96 37C130 37 157 44 162 72L152 81L162 91L128 112H63L30 91L41 81Z',
  breeze: 'M25 78C26 46 60 38 96 38C132 38 164 48 166 87Q165 111 127 113H62Q22 111 25 78Z',
  apple: 'M34 81C34 52 62 43 96 43C130 43 155 52 154 84Q152 116 96 114Q35 115 34 81Z',
}
export function aaHead(
  c,
  { key, fur, shadow, ink = '#181921', outfit },
  { pen, fill, oval },
  { side, back, frame, talk, rest, sway },
) {
  const soft = '#ffc2b7'
  const line = (d, w = 3.5) => pen(d, ink, w)
  const shape = (path, color = fur, w = 3.1) => {
    fill(path, color)
    line(path, w)
  }
  const hat = hatted(outfit)
  if (key === 'moon' && !hat)
    for (const x of [44, 148]) {
      oval(x, 42, 26, 27)
      oval(x, 42, 23, 24, fur)
      if (!back) oval(x, 42, 14, 15, soft)
    }
  if (key === 'sprout' && !outfit?.[0]) {
    c.save()
    c.translate(96, 46)
    c.rotate(sway * 0.14)
    line('M0 0Q-5 -15 1 -25', 3)
    shape('M0 -19 Q-22 -16 -29 -37 Q-5 -40 0 -19Z', '#b8e085')
    shape('M0 -19 Q7 -40 31 -34 Q23 -14 0 -19Z', '#81cf95')
    c.restore()
  }
  const design = { noel: 'hook', snow: 'doze', holly: 'lens' }[key] ?? key
  const d = hat && tucked[design] ||
    (key === 'apple'
      ? 'M34 81L30 31L68 47Q97 42 125 47L158 30L154 84Q152 116 96 114Q35 115 34 81Z'
      : heads[design])
  fill(d)
  c.save()
  c.clip(new Path2D(d))
  fill('M12 72Q27 108 92 108Q164 108 178 68V128H13Z', shadow)
  if (key === 'stripe') {
    fill(
      'M34 61L69 66L30 74Z M158 61L123 66L162 74Z M73 29L81 52L89 31L96 56L104 31L111 52L121 29Z',
      '#9baaba',
    )
    if (!back && !hat) fill('M47 49L56 24L70 41Z M145 49L130 24L121 41Z', soft)
  }
  if (key === 'breeze' && !back && !hat) fill('M41 27L61 42L41 50Z M129 42L147 31L151 52Z', shadow)
  if (key === 'hook' && !back && !hat) fill('M148 25L127 40L150 49Z', soft)
  c.restore()
  line(d, 3.15)
  if (key === 'hook' && !hat) shape('M60 19L33 33L33 54L65 36Z', shadow, 2.8)
  if (key === 'apple' && !outfit?.[0]) {
    c.save()
    c.translate(96, 45)
    c.rotate(sway * 0.165)
    shape('M0 -27C-26 -41 -28 -14 -14 -1 Q-8 4 0 0 Q10 5 16 -4 C28 -25 16 -35 0 -27Z', '#f25047', 2.9)
    line('M0 -25 Q3 -35 -2 -41', 3)
    shape('M1 -34Q10 -44 19 -39Q14 -29 1 -34Z', '#90d075', 2)
    pen('M-13 -21L-15 -16', '#fff5df', 4)
    c.restore()
  }
  if (['noel', 'snow', 'holly'].includes(key) && !outfit?.[0]) {
    c.save()
    if (key === 'snow') {
      shape('M39 56Q11 16 28 11Q44 7 65 50Z')
      shape('M113 53Q124 3 141 9Q155 18 139 60Z')
      if (!back) pen('M31 24L45 50 M136 20L127 50', soft, 7)
    }
    if ((key === 'holly') !== back) {
      c.translate(192, 0)
      c.scale(-1, 1)
    }
    const red = key === 'snow' ? '#db3c54' : '#e73e36'
    shape('M47 41Q74 7 110 7Q138 6 165 47L130 32L137 48Z', red)
    line('M118 22L136 39', 2.3)
    shape('M41 40Q89 24 142 40Q154 57 137 57Q92 46 46 56Q29 56 41 40Z', '#fffdf7', 3)
    fill('M42 51 Q92 39 144 52 L140 55 Q91 44 42 54Z', shadow)
    c.translate(148, 35)
    c.rotate(sway * 0.24)
    oval(15, 14, 15, 15)
    oval(15, 14, 12, 12, '#fffefb')
    c.restore()
    if (key === 'holly') {
      fill('M47 37 Q20 23 27 46 Q39 43 47 37 M45 37 Q36 7 57 19 Q54 32 45 37', '#53ae7d')
      oval(47, 38, 6, 6, ink)
      oval(47, 38, 4.3, 4.3, '#ff6153')
    }
  }
  if (design === 'lens' && ![1, 2].includes(outfit?.[1])) {
    line('M44 70L30 62 M148 70L162 62', 3)
    if (back) line('M54 38Q63 32 73 31', 2.5)
  }
  if (back) return
  c.save()
  if (side) {
    c.translate(45, 0)
    c.scale(0.72, 1)
  }
  const smiling = frame === 3 || frame === 11
  for (const sign of [-1, 1]) {
    const x = 96 + (key === 'moon' ? 24 : 29) * sign
    const y = key === 'rice' ? 79 : 71
    c.save()
    c.translate(x, y)
    if (design === 'lens' && ![1, 2].includes(outfit?.[1])) {
      oval(0, 0, 20, 17)
      oval(0, 0, 17, 14, fur)
      line('M' + -sign * 18 + ' 0h' + -sign * 11, 2.8)
    }
    if (rest > 0.45) line('M-8 -2Q0 6 8 -2')
    else if (frame === 5) line('M-7 0H7')
    else if (smiling) line('M-7 2Q0 -9 7 2')
    else if (key === 'noel') line('M-9 3Q0 -12 9 3', 4)
    else if (key === 'snow') line('M-7 1H7', 4.6)
    else if (key === 'sprout') line(sign < 0 ? 'M-7 -8L6 0L-7 6' : 'M7 -8L-6 0L7 6', 4)
    else if (key === 'doze') line('M-9 1L8 1', 4.1)
    else if (key === 'hook' || key === 'stripe') {
      oval(0, 0, 6.5, 7.6)
      oval(0, 0, 3.4, 4.5, fur)
      if (key === 'stripe') line('M0 -11V11', 2.4)
    } else {
      oval(0, 1, key === 'lens' ? 3.5 : 4.4, key === 'lens' ? 4.5 : 5.5)
      if (key === 'breeze') line(sign < 0 ? 'M-11 -13L9 -5' : 'M11 -13L-9 -5')
      if (key === 'rice') line(sign < 0 ? 'M-9 -10L6 -16' : 'M9 -10L-6 -16', 2.6)
    }
    if (!outfit?.[6] && (['doze', 'moon', 'sprout', 'snow', 'apple', 'noel'].includes(key) || rest > 0.5))
      for (let j = 0; j < 3; j++) pen('M' + sign * (8 + j * 5) + ' 10l-3 6', '#f4a299', 2.4)
    c.restore()
  }
  if (talk || frame === 3) shape('M83 81H109Q105 102 96 102Q87 102 83 81Z', '#f9a298')
  else if (rest > 0.5) line('M86 87q10 9 20 0')
  else if (key === 'apple') line('M82 81Q84 94 96 84Q106 94 110 81')
  else if (key === 'noel') shape('M84 79H108Q95 108 84 79Z', '#ffc0ba')
  else if (key === 'snow') line('M89 83L103 93 M89 93L103 83')
  else if (key === 'holly') line('M85 90Q96 79 107 90')
  else if (key === 'breeze') shape('M84 78H108L110 98H82Z')
  else if (key === 'lens') line('M87 85Q94 92 105 83')
  else if (key === 'hook') shape('M79 77Q96 81 113 77Q110 98 96 100Q82 99 79 77Z')
  else if (key === 'doze') line('M80 83Q80 101 96 87Q112 101 112 83')
  else if (key === 'rice') line('M83 96L95 87L108 96')
  else if (key === 'sprout') line('M80 76L96 99L112 76M86 83H106')
  else if (key === 'moon') line('M86 76Q107 70 99 83Q111 97 87 94')
  else line('M80 88H112')
  c.restore()
}
