import { fittings } from './fit.js'
import { wardrobe } from './outfit.js'

// Draw in the figure's own torso and head spaces, before mirroring the sprite.
export function outfitArt(c, character, { pen, fill, oval }, side, back, sway) {
  const [hat, eyes, neck, shirt, , , blush, accent] = character.outfit
  const [width, brim, span, y, spread, collar, chest] = fittings[character.key]
  const frog = character.key === 'frog'
  const color = wardrobe[7][2][accent], ink = character.ink || '#1c2030'
  const white = '#fff9e8', gold = '#ffd367'
  function shape(path, paint = color, w = 3.2) {
    fill(path, paint)
    pen(path, ink, w)
  }
  function disc(x, y, r, paint) {
    oval(x, y, r, r, ink)
    oval(x, y, r - 2.7, r - 2.7, paint)
  }
  function torso() {
    c.save()
    c.translate(side ? 99 : 96, collar)
    c.scale(chest * (side ? .86 : 1), .97)
    c.translate(-96,-118)
    garment()
    c.restore()
  }
  function garment() {
    if (shirt === 1) {
      if (back) {
        pen('M73 110L123 152 M118 110L68 152 M61 151H130', ink, 9)
        pen('M73 110L123 152 M118 110L68 152 M61 151H130', color, 5)
        disc(94, 150, 7, white)
      } else {
        shape('M72 111H81V128H109V111H119L121 145L131 172Q96 182 59 172L70 145Z')
        shape('M81 148H110V158Q96 170 81 158Z', white, 2.3)
      }
    } else if (shirt === 2) {
      shape(back ? 'M69 110H121Q130 129 130 164Q94 171 59 164Q60 130 69 110Z' :
        'M68 108L82 110L96 139L109 110L122 108L130 164L104 169L95 161L86 169L60 164Z')
      if (!back) {
        pen('M96 139V161 M69 149L83 153 M109 153L122 149', ink, 2.1)
        for (const y of [144, 154]) oval(101, y, 3, 3, gold)
      }
    } else if (shirt === 3) {
      // Festival staff only: a happi coat with white collar bands and a sash.
      shape('M68 109H124L136 124L131 169Q96 176 58 169L54 124Z')
      if (back) {
        disc(95, 134, 13, white)
        disc(95, 134, 6, color)
      } else {
        shape('M71 108L82 108L97 141L110 108L121 108L103 151V170H90V151Z', white, 2.4)
      }
      shape('M57 150Q95 157 133 150L132 159Q95 166 57 159Z', ink, 1)
    }
    if (!neck) return
    const x = side ? 113 : 96
    if (neck === 3 || neck === 2 && !back) {
      c.save()
      c.translate(x - 3, 118)
      c.rotate(0.16 * sway)
      if (neck === 3) {
        shape('M-22 -4L-2 -3L-9 37L-31 33Z')
        pen('M-27 24L-10 27', white, 4)
        pen('M-27 34L-28 39M-20 35L-21 40M-13 36L-14 41', ink, 2.7)
      } else shape('M-29 0H27L1 26Z')
      c.restore()
    }
    shape('M61 107Q95 116 129 107Q136 117 128 124Q95 131 62 124Q55 118 61 107Z')
    if (neck === 1 && !back) {
      c.save()
      c.translate(x, 123)
      shape('M0 0Q-36 -25 -24 13Q-21 19 0 3Q25 19 25 12Q32 -22 0 0Z')
      disc(0, 0, 7.3, gold)
      c.restore()
    }
  }
  function crown() {
    c.save()
    c.translate(96, 75)
    c.scale(span, 1)
    c.translate(-96,-75)
    if (eyes === 3) {
      pen('M26 72C28 -2 163 -2 166 72', ink, 11)
      pen('M26 72C28 -2 163 -2 166 72', color, 6)
      for (const x of [28, 163]) {
        oval(x, 76, 15, 22, ink)
        oval(x, 76, 11, 18, color)
        oval(x, 76, 4.2, 11, gold)
      }
    }
    c.restore()
    if (hat) {
      c.save()
      c.translate(side ? 101 : 96, brim)
      c.scale(width * (hat === 2 ? .89 : 1), Math.min(.93,(brim-2)/49))
      c.translate(-96,-49)
      if (back) { c.translate(192, 0); c.scale(-1, 1) }
      if (hat === 1) {
        shape('M42 48Q44 9 96 10Q145 10 150 47Q95 39 42 48Z')
        pen('M96 11Q74 20 77 43', ink, 2)
        disc(97, 10, 5, gold)
        if (!back) {
          shape(side ? 'M58 45Q158 35 179 51Q183 66 58 49Z' : 'M41 46Q97 37 150 45Q162 59 122 55Q83 51 41 50Z')
          pen('M98 23L103 34L112 23', white, 4)
        } else shape('M79 42Q94 22 111 42Z', character.fur)
      } else if (hat === 2) {
        shape('M44 44L57 15Q96 5 134 15L148 44Z', '#ffcf71')
        shape('M47 34Q96 25 144 34L150 47H42Z')
        shape('M13 51Q21 39 96 40Q170 39 179 51Q181 62 147 56Q96 47 45 56Q12 62 13 51Z', '#ffdb80')
        pen('M31 50Q95 35 161 50', '#da9a43', 2)
      } else if (hat === 3) {
        shape('M41 47Q45 13 96 14Q144 13 151 47Z')
        for (const x of [60, 80, 100, 120, 140]) pen('M' + x + ' 27l-5 14', white, 3)
        shape('M39 42Q94 34 152 42L154 57Q96 50 37 57Z')
        disc(95, 13, 10, white)
      } else if (hat === 5) {
        // Festival staff only: a twisted headband, knotted at one side.
        shape('M146 40Q160 22 168 27Q170 37 154 47Z', white, 2.8)
        shape('M148 46Q168 43 171 52Q164 61 148 53Z', white, 2.8)
        shape('M39 39Q95 29 152 39Q157 47 152 54Q95 44 40 54Q34 47 39 39Z', white)
        for (const x of [50, 67, 84, 101, 118, 135]) {
          const y = 34 + Math.abs(x - 95) * .06
          pen('M' + (x + 7) + ' ' + y + 'l-9 13', color, 4)
        }
        disc(150, 46, 6, white)
      } else {
        shape('M38 46Q64 6 115 9Q143 9 164 49L132 33L141 49Z')
        shape('M40 41Q92 29 141 41Q155 56 137 58Q93 49 43 57Q30 57 40 41Z', white)
        disc(161, 50 + 3 * sway, 14, white)
      }
      c.restore()
    }
  }
  function head() {
    if (!frog) crown()
    if (back) return
    c.save()
    const basic = ['white', 'blush', 'round', 'pup'].includes(character.key)
    const animal = character.group === 'animals'
    if (basic) {
      c.translate(side ? 15 : 3, 0)
      c.scale(side ? .88 : 1, 1)
      c.translate(-2, 0)
    } else if (side) {
      c.translate(animal ? 41 : 45, 0)
      c.scale(animal ? .74 : .72, 1)
    }
    for (const s of [-1, 1]) {
      if (blush > 1) for (let j = -1; j <= 1; j++)
        pen('M' + (96 + s * 41 + j * 5) + ' ' + (frog ? 77 : y + 14) + 'l-2 5', wardrobe[6][2][blush], 3.2)
      if (eyes !== 1 && eyes !== 2) continue
      const x = 96 + s * spread
      pen('M' + (x + s * 18) + ' ' + y + 'l' + s * 12 + ' -6', ink, 3.2)
      if (eyes === 1) {
        pen('M' + (x - 18) + ' ' + y + 'a18 16 0 1 0 36 0a18 16 0 1 0 -36 0Z', ink, 3.4)
      } else {
        c.save()
        c.translate(x, y)
        shape('M-22 -9Q0 -14 22 -9L17 9Q0 22 -17 9Z', 'rgba(27,32,61,.53)')
        pen('M-15 1L-10 -5M8 5L13 -2', '#92badc', 2.8)
        c.restore()
      }
    }
    if (eyes === 1 || eyes === 2)
      pen('M' + (113 - spread) + ' ' + y + 'Q96 ' + (y - 9) + ' ' + (79 + spread) + ' ' + y, ink, 3)
    c.restore()
  }
  return { torso, head, crown }
}
