// Use the drawn head, including ears and hats, as the anchor. Read each
// original drawing once. Animated textures never need a per-frame readback.
const tops = new Map()
export function headRow(type, drawing) {
  if (!tops.has(type)) {
    const { width, height } = drawing
    const pixels = drawing.getContext('2d').getImageData(0, 0, width, Math.ceil(height / 3)).data
    let i = 3
    while (i < pixels.length && pixels[i] < 80) i += 4
    tops.set(type, Math.floor(i / (4 * width)) * 224 / height)
  }
  return tops.get(type)
}

// Reserve only visible, front-facing sign faces near a player. A name can
// disappear behind lettering but must never be shifted onto somebody else.
export function signBounds(camera,anchors,width,height) {
  const result=[], eyes=new Map()
  for (const {center,normal,corners,parent} of anchors) {
    if (!eyes.has(parent)) eyes.set(parent,parent.worldToLocal(camera.position.clone()))
    const pos=eyes.get(parent)
    if (center.distanceToSquared(pos)>20**2 || pos.dot(normal)<center.dot(normal)) continue
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
    for(const point of corners) {
      const v=point.clone().applyMatrix4(parent.matrixWorld).project(camera)
      if(Math.abs(v.z)>1) {l=Infinity;break}
      const x=(v.x+1)*width*.5, y=(1-v.y)*height*.5
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
    }
    if(l<width && r>0 && t<height && b>0 && r-l>30 && b-t<height*.7) result.push({l,r,t,b})
  }
  return result
}

// Resolve all labels (including remote players) together, nearest first.
// Only the speech bubble can move aside. Never detach a name to make space.
export function showNames(labels, width, reserved=[]) {
  labels.sort((a, b) => b.me - a.me || b.talking - a.talking || a.distance - b.distance)
  const used = [...reserved]
  const overlaps = (l, r, t, b) => used.some((o) => l < o.r && r > o.l && t < o.b && b > o.t)
  for (const { tag, bubble, nam, x, y, me, talking, distance, head, nameAlpha = 1, bubbleAlpha = 1 } of labels) {
    const fade = me || talking ? 0 : Math.max(0, Math.min(1, (distance - 7) / 8))
    const scale = 1 - fade * 0.29
    const half = Math.min(170, 24 + (tag.classList.contains('npc') ? 27 : 12) +
      Array.from(nam.textContent).length * 12) * scale / 2
    if (!talking && overlaps(x-half,x+half,y-25,y)) continue
    if (!me && nameAlpha && (x < half || x > width - half || y < 32 || overlaps(x - half, x + half, y - 27, y))) continue
    if (head) used.push({l:x-head,r:x+head,t:y+3,b:y+3+head*1.62})
    if (nameAlpha) used.push({ l: x - half, r: x + half, t: y - 27, b: y })
    nam.hidden = !nameAlpha
    nam.style.opacity = String(nameAlpha)
    bubble.style.opacity = String(bubbleAlpha)
    tag.hidden = false
    tag.style.opacity = String(1 - fade * 0.35)
    tag.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%) scale(${scale})`
    tag.style.zIndex = talking ? '5' : me ? '3' : '1'
    bubble.hidden = true
  }
  for (const { tag, bubble, x, y, talking } of labels) {
    if (!talking || tag.hidden) continue
    const half = Math.min(111, width * 0.325)
    const top = y - 33
    for (const offset of [0, half, -half, half + 68, -half - 68]) {
      const mid = Math.max(half + 4, Math.min(width - half - 4, x + offset))
      if (top < 82 || overlaps(mid - half, mid + half, top - 78, top)) continue
      bubble.style.left = `calc(50% + ${mid - x}px)`
      bubble.hidden = false
      used.push({ l: mid - half, r: mid + half, t: top - 78, b: top })
      break
    }
  }
}
