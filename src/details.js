import { hatted } from './outfit.js'
// Additional layers for the AA figures. All coordinates use the same 192 × 224
// drawing space as the arm and leg joints, including in the entry preview.
const paper = '#fff9ed',
  coral = '#f67278',
  gold = '#ffd062'
const both = [-1, 1]

export function details(c, character, { pen, fill, oval }, { back, side, frame, talk, sway, rest }) {
  const { key, fur, shadow, ink: black = '#191927', outfit } = character
  function shape(d, color = fur, w = 3.5) {
    fill(d, color)
    pen(d, black, w)
  }
  function spot(x, y, w, h, color, border = 3.4) {
    oval(x, y, w, h, black)
    oval(x, y, w - border, h - border, color)
  }
  function pivot(x, y, angle, draw) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.translate(-x, -y)
    draw()
    c.restore()
  }
  function mask(path, draw) {
    c.save()
    c.clip(new Path2D(path))
    draw()
    c.restore()
  }
  function tail() {
    if (['frog', 'rice', 'lens', 'sprout', 'holly'].includes(key)) return
    c.save()
    if (back) {
      c.translate(192, 0)
      c.scale(-1, 1)
    }
    const root = back ? 96 : 69
    c.translate(root - 69, 0)
    pivot(69, 161, sway * 0.14, () => {
      if (key === 'hook' || key === 'stripe' || key === 'doze') {
        const d =
          key === 'hook'
            ? 'M69 164Q39 179 31 163L25 150L11 154'
            : key === 'stripe'
              ? 'M69 164 Q14 193 18 137'
              : 'M69 164Q33 154 18 176'
        const w = key === 'hook' ? 6 : 13
        pen(d, black, w + 6)
        pen(d, fur, w)
        if (key === 'stripe') pen('M18 139L19 146 M24 161L29 166', '#9baaba', 12)
      } else if (['bear', 'bunny', 'round', 'snow'].includes(key)) {
        spot(back ? 69 : 58, 166, key === 'bunny' ? 16 : 13, 13, key === 'bear' ? '#ffd99b' : fur)
      } else if (key === 'penguin' || key === 'sparrow') {
        const path =
          key === 'penguin'
            ? 'M73 157 Q60 173 40 165 Q48 183 76 177Z'
            : 'M75 154 Q43 158 23 139 L24 157 L14 158 Q40 184 75 173Z'
        shape(path, shadow)
        if (key === 'sparrow') pen('M27 159L45 167', '#f5d298', 4)
      } else if (key === 'tanuki' || key === 'fox') {
        const fox = key === 'fox'
        const path = fox
          ? 'M73 170 C27 197 7 157 15 111 Q25 134 44 133 Q67 132 73 170Z'
          : 'M72 174 Q29 187 12 145 C3 117 40 109 48 135 Q55 150 72 147Z'
        fill(path, fox ? '#f58a40' : '#eac493')
        mask(path, () =>
          fill(
            fox
              ? 'M6 99H56L53 123L39 148L35 139L21 157L3 163Z'
              : 'M5 127Q38 105 49 129Q24 126 7 152Z M18 165Q39 148 57 145L74 153Q52 155 42 184Z',
            fox ? paper : '#66433e',
          ),
        )
        pen(path)
      } else if (key === 'pup') {
        shape('M72 163 C45 190 15 157 36 140 C55 124 66 150 52 153 Q42 148 44 157 Q47 165 64 153Z')
      } else {
        const d = 'M69 164 C43 183 23 174 20 153 Q19 141 11 146'
        const w = key === 'dj' ? 11 : 6
        pen(d, black, w + 7)
        pen(d, fur, w)
        if (key === 'dj') pen('M20 153Q19 141 11 146', '#78efda', w)
        if (back) oval(69, 164, w * 0.65, w * 0.65, fur)
      }
    })
    c.restore()
  }
  function torso() {
    if (key === 'breeze' || key === 'snow') {
      pivot(68, 119, -sway * 0.16, () =>
        shape(
          'M72 114Q52 138 26 127L38 139L29 145Q53 151 80 122Z',
          key === 'snow' ? '#e84960' : '#8ad7de',
          2.7,
        ),
      )
      shape('M61 109 Q98 115 130 109 L127 121 Q99 130 62 120Z', key === 'snow' ? '#e84960' : '#8ad7de', 2.8)
    }
    if (key === 'rice') fill('M82 111L108 111L107 126L84 126Z', '#32414c')
    if (!back && ['bear', 'penguin', 'sparrow', 'tanuki', 'frog'].includes(key))
      oval(side ? 103 : 95, 147, side ? 21 : 26, 32, key === 'frog' ? '#f7ffd9' : paper)
    if (key === 'sparrow') {
      pen('M72 116L120 160', black, 10)
      pen('M72 116L120 160', '#e45045', 5)
      shape('M101 147L126 144L129 167Q117 172 104 170Z', '#f96655', 2.5)
      pen('M102 151Q116 160 127 149', black, 2.3)
      oval(116, 155, 3, 3, gold)
    }
    if (key === 'frog') {
      if (back) {
        shape('M72 156V135Q72 124 96 124Q120 124 120 135V156Q120 166 96 166Q72 166 72 156Z', '#ffb739')
        shape('M77 144H115V157H77Z', gold, 2.3)
        oval(96, 147, 3, 3, black)
      } else {
        for (const x of [73, 117]) pen('M' + x + ' 119v23', '#f39e2f', 7)
        shape('M61 109Q97 115 130 109L124 130L101 126L95 137L88 126L67 130Z', gold, 2.8)
      }
    }
    if (key === 'fox' || key === 'bear') {
      const col = key === 'fox' ? '#ef4c49' : '#318c88'
      if (!back)
        pivot(111, 123, 0.14 * sway, () => shape('M101 120L114 116L125 144L115 141L110 150Z', col, 2.9))
      shape('M64 109 Q95 116 126 109 L127 122 Q101 135 63 124Z', col, 3)
      if (!back) oval(103, 124, 4.8, 4.8, gold)
    }
    if (key === 'dj' && !back) {
      pen('M71 116Q93 144 120 116', '#82f9e1', 3.5)
      fill('M88 128V145L104 136Z', gold)
    }
  }
  function head(frame, talk, crown) {
    const rabbit = key === 'bunny',
      bear = key === 'bear',
      bird = key === 'sparrow',
      tanuki = key === 'tanuki'
    const fox = key === 'fox',
      frog = key === 'frog',
      penguin = key === 'penguin',
      dj = key === 'dj'
    // Under a hat no ears stand up.
    const hat = hatted(outfit)
    if ((bear || tanuki) && !hat) {
      for (const s of both) {
        const x = 96 + s * 47
        spot(x, bear ? 41 : 45, bear ? 24 : 21, bear ? 24 : 22, fur)
        if (!back) oval(x, 43, 13, 13, bear ? '#a56443' : '#53383a')
      }
    }
    if (rabbit && !hat) {
      for (const s of both)
        pivot(96 + s * 24, 61, sway * 0.07, () => {
          const d =
            s < 0
              ? 'M58 65 C42 50 32 5 51 5 C69 4 79 38 81 62Z'
              : 'M110 59 C117 16 135 0 146 8 C159 17 146 46 132 65Z'
          shape(d)
          if (!back) pen(s < 0 ? 'M53 19Q56 34 68 52' : 'M139 21L123 52', '#ffb5ba', 10)
        })
    }
    const outline = rabbit
      ? 'M34 82 C35 39 74 43 96 43 C126 42 159 51 158 84 C157 128 32 127 34 82Z'
      : fox
        ? hat ? 'M42 70C46 44 70 37 96 37C122 37 146 44 151 67L174 85 L149 88 L156 96 L114 112 Q96 118 76 112 L34 96 L44 89 L17 86Z' : 'M42 70 L35 10 Q61 17 79 39 Q96 36 114 39 Q138 14 157 10 L151 67 L174 85 L149 88 L156 96 L114 112 Q96 118 76 112 L34 96 L44 89 L17 86Z'
        : dj
          ? hat ? 'M28 78C30 46 62 36 96 36C130 36 162 46 164 78 C174 128 16 128 28 78Z' : 'M28 78L40 14L78 38Q95 35 115 38L152 14L164 78 C174 128 16 128 28 78Z'
          : frog
            ? 'M24 79 Q27 58 47 52 Q95 29 149 52 Q169 65 168 84 C168 126 20 127 24 79Z'
            : penguin
              ? 'M36 73 C36 3 155 3 156 73 Q162 116 96 116 Q30 116 36 73Z'
              : bird
                ? 'M26 76 Q27 41 79 29 L72 15 Q89 14 97 25 L104 12 L111 28 Q162 33 166 75 C171 128 18 128 26 76Z'
                : 'M26 78 C25 15 167 15 166 78 C165 128 27 128 26 78Z'
    fill(outline)
    mask(outline, () => {
      if ((bird || penguin) && !back) {
        fill(
          bird
            ? 'M21 74Q54 43 96 67Q139 43 171 74V120H21Z'
            : 'M44 121V79C44 36 84 40 96 66C108 40 148 36 148 79V121Z',
          paper,
        )
      }
      if (fox) {
        fill('M26 5H171V67L141 53L113 39Q96 49 81 40L44 59L37 72Z', '#ffa349')
        if (!back && !hat) fill('M44 22L67 42L47 53Z M148 22L125 42L145 53Z', '#b5443e')
      }
      if (tanuki && !back)
        fill('M22 67Q54 34 96 63Q140 34 170 68L175 91Q124 106 96 80Q70 107 17 90Z', '#55383b')
      if (dj && !back && !hat) fill('M46 28L65 43L45 55Z M146 28L127 43L147 55Z', '#ed93ba')
      if (bear || rabbit) fill('M21 81 Q72 129 169 86 L157 130H24Z', shadow)
      else {
        c.save()
        c.globalAlpha = 0.12
        fill('M14 70Q48 135 179 78V130H14Z', black)
        c.restore()
      }
    })
    pen(outline)
    if (frog) crown?.()
    if (frog)
      for (const s of both) {
        c.save()
        if (side) { c.translate(41,0); c.scale(.74,1) }
        spot(96 + s * 40, 47, 26, 27, fur)
        oval(96 + s * 40, 60, 22, 19, fur)
        if (!back) spot(96 + s * 40, 47, 18, 19, paper, 2.8)
        c.restore()
      }
    if (tanuki && !outfit?.[0])
      pivot(97, 34, sway * 0.19, () => {
        shape('M92 35 Q97 5 144 12 Q132 44 92 35Z', '#69c879', 3)
        pen('M81 39L123 21', black, 2.8)
      })
    if (penguin && !outfit?.[0])
      pivot(92, 37, -0.13 + sway * 0.07, () => {
        shape('M52 36L44 13Q85 0 126 13L119 36Z', paper)
        shape('M51 30Q90 21 121 30L120 40Q86 33 52 40Z', '#439ce4', 3)
        if (!back) {
          oval(86, 19, 7, 7, black)
          oval(86, 19, 4.4, 4.4, gold)
        }
      })
    if (rabbit && !outfit?.[0])
      pivot(back ? 51 : 141, 53, sway * 0.18, () => {
        if (back) {
          c.translate(192, 0)
          c.scale(-1, 1)
        }
        shape('M141 51 Q110 23 116 57 Q119 69 141 56 Q162 79 166 57 Q168 35 141 51Z', coral, 2.8)
        spot(141, 54, 7, 7, '#ffcf83', 2.5)
      })
    if (dj && outfit?.[1] !== 3) {
      const band = 'M24 73 C15 -12 176 -12 168 73'
      pen(band, black, 14)
      pen(band, '#9b92ff', 7)
      for (const s of both) {
        spot(96 + s * 69, 74, 17, 25, '#786bea')
        spot(96 + s * 71, 74, 10, 17, '#81fce3', 3)
      }
    }
    if (back) return
    c.save()
    if (side) {
      c.translate(41, 0)
      c.scale(0.74, 1)
    }
    const smile = frame === 3 || frame === 11
    const open = talk || frame === 3
    for (const s of both) {
      const x = 96 + (frog ? 40 : 30) * s,
        y = frog ? 47 : rabbit ? 75 : 70
      const color = dj ? gold : tanuki ? paper : black
      if (rest > 0.5) pen('M' + (x - 8) + ' ' + (y - 2) + 'q8 9 16 0', dj ? gold : frog ? black : color, 3.6)
      else if (frame === 5 || (dj && !smile)) pen('M' + (x - 7) + ' ' + y + 'h14', color, 4)
      else if (smile || fox) pen('M' + (x - 8) + ' ' + (y + 3) + 'q8 -12 16 0', color, 4)
      else {
        oval(x, y, frog ? 7 : 5.1, frog ? 9 : 6.3, color)
        if (!tanuki) oval(x + 1.4, y - 2, 1.6, 1.7, paper)
      }
      if (!outfit?.[6] && (rabbit || bear || frog || penguin)) oval(96 + s * (frog ? 51 : 39), frog ? 78 : 86, 7, 3.4, coral)
      if (bird) oval(96 + s * 48, 85, 7, 7, '#593839')
      if (fox)
        pen('M' + (96 + s * 47) + ' 76l' + -10 * s + ' 5m' + 9 * s + ' 2l' + -7 * s + ' 4', '#e34a34', 3.4)
    }
    if (bird || penguin) {
      shape(open ? 'M77 79L96 69L115 79L96 101Z' : 'M77 79L96 69L115 79L96 90Z', gold, 3)
      pen('M79 79H113', black, 2.4)
    } else if (frog) {
      if (open) shape('M67 79 Q97 87 125 79 Q96 122 67 79Z', coral)
      else pen('M64 78Q96 97 128 78')
      oval(91, 70, 1.9, 2)
      oval(101, 70, 1.9, 2)
    } else {
      if (bear || tanuki) oval(96, 87, 23, 17, paper)
      if (open) shape('M83 82Q95 85 109 82Q106 102 96 102Q86 102 83 82Z', coral, 3)
      else if (rabbit) pen('M90 84L102 94 M90 94L102 84')
      else if (dj) pen('M81 88L95 82L110 88', '#fff4d5')
      else {
        oval(96, 79, 7, 4.8, black)
        pen('M96 81Q95 96 82 90 M96 81Q97 96 110 90')
      }
    }
    c.restore()
  }
  return { head, tail, torso }
}
