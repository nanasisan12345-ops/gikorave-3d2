import { fittings, suitFitting } from './fit.js'
import { wardrobe } from './outfit.js'
import { drawHat, glasses, hats, headphones, wear } from './wear-art.js'

// Draw in the figure's own torso and head spaces, before mirroring the sprite.
export function outfitArt(c, character, { pen, fill, oval }, side, back, sway) {
  const [hat, eyes, neck, shirt, , , blush, accent] = character.outfit
  const [width, brim, span, y, spread, collar, chest] = fittings[character.key] ?? suitFitting
  const suit = character.group === 'keeper'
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
    if (suit) {
      // A short round body: the clothes are wider and end above the legs, and what goes round the
      // neck lies just below the hood.
      c.save()
      c.translate(96, 110)
      c.scale(1.05, .86)
      c.translate(-96, -118)
      garment()
      c.restore()
    } else {
      garment()
      collarPiece()
    }
    c.restore()
  }
  // The keeper wears these over the shoulders, so that the short arm does not break them.
  function scarf() {
    if (!neck) return
    c.save()
    c.translate(side ? 100 : 96, collar + 1)
    c.scale(side ? 1.02 : 1.22, .97)
    c.translate(-96, -118)
    collarPiece()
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
    } else if (shirt === 4) {
      // Only in the bath of the hotel: a wrap of pale cloth up to the chest.
      shape('M64 124Q95 131 127 124L132 170Q96 177 58 170Z', '#f2ead9')
      pen('M64 131Q95 138 128 131', '#3c5f8c', 3.4)
      pen('M101 128Q98 150 104 172', ink, 1.8)
    }
  }
  function collarPiece() {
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
  // Over the hood; from the side there is only the one cup that shows.
  function phones() {
    if (eyes !== 3) return
    if (side && wear.ready) return headphones(c, { side, x: 77, y: 98, ink, color })
    if (side) {
      pen('M84 27Q76 50 77 84', ink, 11)
      pen('M84 27Q76 50 77 84', color, 6)
      oval(77, 98, 17, 21, ink)
      oval(77, 98, 13, 17, color)
      oval(77, 98, 6.4, 9.6, gold)
      return
    }
    c.save()
    c.translate(0, 15)
    crown(true)
    c.restore()
  }
  function crown(only) {
    c.save()
    c.translate(96, 75)
    c.scale(span, 1)
    c.translate(-96,-75)
    if (eyes === 3 && (!suit || only === true) && wear.ready) headphones(c, { x: 95.7, y: 76, ink, color })
    else if (eyes === 3 && (!suit || only === true)) {
      pen('M26 72C28 -2 163 -2 166 72', ink, 11)
      pen('M26 72C28 -2 163 -2 166 72', color, 6)
      for (const x of [28, 163]) {
        oval(x, 76, 15, 22, ink)
        oval(x, 76, 11, 18, color)
        oval(x, 76, 4.2, 11, gold)
      }
    }
    c.restore()
    if (hats[hat] && only !== true && wear.ready)
      return drawHat(c, { kind: hat, sway, view: back ? 'back' : side ? 'side' : 'front', x: side ? suit ? 109 : 101 : 96, brim, width, size: character.size, ink, color })
    if (hat && only !== true) {
      c.save()
      c.translate(side ? suit ? 109 : 101 : 96, brim)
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
    if (!frog && !suit) crown()
    if (back) return
    if (suit) return suitGlasses()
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
    const real = (eyes === 1 || eyes === 2) && wear.ready
    for (const s of [-1, 1]) {
      if (blush > 1) for (let j = -1; j <= 1; j++)
        pen('M' + (96 + s * 41 + j * 5) + ' ' + (frog ? 77 : y + 14) + 'l-2 5', wardrobe[6][2][blush], 3.2)
      if (eyes !== 1 && eyes !== 2 || real) continue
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
    if (real && eyes === 2) glasses(c, {
      kind: 'shades', ink,
      rims: [-1, 1].map(s => ({ x: 96 + s * spread, y, rx: 22, ry: 15, flip: s < 0 })),
      bridge: [96 - Math.max(5, spread - 19), 96 + Math.max(5, spread - 19), y - 6],
      temples: [-1, 1].map(s => [96 + s * (spread + 22), y - 7, 96 + s * (spread + 32), y - 10]),
    })
    else if (real) glasses(c, {
      ink,
      rims: [-1, 1].map(s => ({ x: 96 + s * spread, y, rx: 18, ry: 16, flip: s < 0 })),
      bridge: [113 - spread, 79 + spread, y - 3],
      temples: [-1, 1].map(s => [96 + s * (spread + 18), y - 1, 96 + s * (spread + 30), y - 6]),
    })
    else if (eyes === 1 || eyes === 2)
      pen('M' + (113 - spread) + ' ' + y + 'Q96 ' + (y - 9) + ' ' + (79 + spread) + ' ' + y, ink, 3)
    c.restore()
  }
  // The eyes of the keeper are close together, and from the side there is one.
  function suitGlasses() {
    if (eyes !== 1 && eyes !== 2) return
    const dark = eyes === 2
    if (dark && wear.ready) return glasses(c, side ? { kind: 'shades', ink, rims: [{ x: 142.5, y: 95, rx: 14.5, ry: 13.5, flip: true }], temples: [[129, 89, 104, 88]] } : {
      kind: 'shades', ink,
      rims: [-1, 1].map(s => ({ x: 96 + s * spread, y: y - .5, rx: 18.5, ry: 14, flip: s < 0 })),
      bridge: [96 - (spread - 15.5), 96 + (spread - 15.5), y - 6],
      temples: [-1, 1].map(s => [96 + s * (spread + 18.5), y - 7, 96 + s * (spread + 30), y - 10]),
    })
    if (!dark && wear.ready) return glasses(c, side ? { ink, rims: [{ x: 142, y: 93, rx: 13, ry: 14.5, flip: true }], temples: [[129, 91, 104, 88]] } : {
      ink,
      rims: [-1, 1].map(s => ({ x: 96 + s * spread, y, rx: 16.4, ry: 15.6, flip: s < 0 })),
      bridge: [113 - spread, 79 + spread, y - 4],
      temples: [-1, 1].map(s => [96 + s * (spread + 16.4), y - 2, 96 + s * (spread + 30), y - 6]),
    })
    if (side) {
      pen('M129 91Q116 87 104 88', ink, 3)
      if (dark) shape('M128 86Q142 82 157 87L155 100Q142 111 130 101Z', 'rgba(27,32,61,.62)', 3)
      else pen('M129 93a13 14.5 0 1 0 26 0a13 14.5 0 1 0 -26 0Z', ink, 3.2)
      if (dark) pen('M134 96L138 90', '#92badc', 2.4)
      return
    }
    for (const s of [-1, 1]) {
      const x = 96 + s * spread
      pen('M' + (x + s * 17) + ' ' + (y - 2) + 'l' + s * 13 + ' -4', ink, 3)
      if (dark) {
        c.save()
        c.translate(x, y - .5)
        shape('M-18.5 -10Q0 -14.5 18.5 -10L15.5 8Q0 20 -15.5 8Z', 'rgba(27,32,61,.62)', 3)
        pen('M-12 1L-7.4 -5.6M7 4.4L11.4 -2', '#92badc', 2.4)
        c.restore()
      } else pen('M' + (x - 16.4) + ' ' + y + 'a16.4 15.6 0 1 0 32.8 0a16.4 15.6 0 1 0 -32.8 0Z', ink, 3.2)
    }
    pen('M' + (dark ? 91 : 90) + ' ' + (y - 5) + 'Q96 ' + (y - 9) + ' ' + (dark ? 101 : 102) + ' ' + (y - 5), ink, 3)
  }
  return { torso, head, crown, phones, scarf }
}
