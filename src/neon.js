import { plaque } from './shop-signs.js'
import { T, canvas, flat, TAU, half, label } from './art.js'

// Static LED artwork. Generate once, with a separate seed from the town.
function backdrop() {
  const map = canvas(1536, 720, (c, w, h) => {
    const gradient = c.createLinearGradient(0, 0, 0, h)
    ;['#090b26', '#301654', '#992974', '#271145', '#070e26'].forEach((color, i) =>
      gradient.addColorStop(i / 4, color),
    )
    c.fillStyle = gradient
    c.fillRect(0, 0, w, h)
    let seed = 52
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    for (let i = 0; i < 191; i++) {
      const x = random() * w,
        y = random() * 369,
        r = random() * 2
      c.fillStyle = '#ffd8fa'
      c.fillRect(x, y, r, r)
      if (r > 1.86) {
        c.fillRect(x - 5, y, 12, 1)
        c.fillRect(x, y - 6, 1, 14)
      }
    }
    c.save()
    c.beginPath()
    c.arc(w / 2, 298, 259, 0, TAU)
    c.clip()
    const sunset = c.createLinearGradient(0, 36, 0, 520)
    sunset.addColorStop(0, '#ffe8a2')
    sunset.addColorStop(0.29, '#ff8358')
    sunset.addColorStop(1, '#fb229b')
    c.fillStyle = sunset
    for (let j = 0; j < 16; j++) c.fillRect(490, j * 34, 550, Math.min(35, 42 - 2.25 * j))
    c.restore()
    for (let layer = 0; layer < 2; layer++) {
      let x = 0
      while (x < w) {
        const dx = 24 + random() * 68
        const y = 365 + layer * 57 + random() * 131 - Math.pow(Math.abs(x - w / 2) / (w / 2), 2) * 326
        c.fillStyle = layer ? '#12142e' : '#41205e'
        c.fillRect(x, y, dx + 1, h - y)
        if (random() < 0.28) c.fillRect(x + dx * 0.52, y - 54, 4, 55)
        c.fillStyle = ['#fd85e2', '#87baff', '#b58aff'][Math.floor(random() * 3)]
        for (let i = x + 6; i < x + dx - 8; i += 13)
          for (let j = y + 9; j < 526; j += 15) if (random() > 0.72) c.fillRect(i, j, 6, 5)
        x += dx
      }
    }
    c.fillStyle = '#101029'
    c.fillRect(0, 526, w, 194)
    c.save()
    c.translate(w / 2, 312)
    c.transform(1, -0.025, -0.17, 1, 0, 0)
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.font = '1000 146px "Arial Black",Arial,sans-serif'
    c.lineJoin = 'round'
    for (const side of [-1, 1]) {
      const text = side < 0 ? 'NEON' : 'CLUB',
        x = side * 228
      c.shadowBlur = 18
      c.shadowColor = '#100c2d'
      c.lineWidth = 37
      c.strokeStyle = '#130e32'
      c.strokeText(text, x, 0, 412)
      c.shadowColor = c.strokeStyle = side < 0 ? '#0feaff' : '#ff39b7'
      c.shadowBlur = 26
      c.lineWidth = 11
      c.strokeText(text, x, 0, 412)
      c.shadowBlur = 0
      c.fillStyle = side < 0 ? '#cbffff' : '#fff0fc'
      c.fillText(text, x, 0, 412)
      for (let i = 0; i < 3; i++) {
        c.fillStyle = c.strokeStyle
        c.fillRect(side * 465, -26 + i * 21, side * (135 - i * 26), 8)
      }
    }
    c.restore()
    c.fillStyle = '#04071922'
    for (let y = 0; y < h; y += 5) c.fillRect(0, y, w, 1)
  }, true)
  return flat('#ffffff', { map })
}

function poster(color, word) {
  return flat('#ffffff', {
    map: canvas(256, 512, (c, w, h) => {
      c.fillStyle = '#14132f'
      c.fillRect(0, 0, w, h)
      c.fillStyle = color
      c.fillRect(14, 14, w - 28, h - 28)
      c.fillStyle = '#12122c'
      c.fillRect(20, 20, w - 40, h - 40)
      c.fillStyle = color
      c.textAlign = 'center'
      c.font = '900 38px Arial'
      c.fillText(word, 128, 79, 196)
      for (let j = 0; j < 8; j++) {
        c.beginPath()
        c.arc(128, 230, 29 + j * 11, 0, TAU)
        c.lineWidth = 5
        c.strokeStyle = color
        c.stroke()
      }
      c.fillStyle = '#131028'
      c.fillRect(71, 157, 114, 144)
      c.fillStyle = '#ffedf6'
      c.font = '900 92px Arial'
      c.fillText('♫', 128, 259)
      c.fillStyle = color
      c.font = 'bold 32px Arial'
      c.fillText('DJ MOCO', 128, 401, 183)
      for (let i = 0; i < 26; i++) c.fillRect(40 + i * 7, 437, 2 + (i % 3), 23)
    }),
  })
}

// Specular facets are quantized in UV space, so both globes can share one shader.
function mirrorMaterial(uniforms) {
  return new T.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 coord; void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
 varying vec2 coord;
 uniform float beat;
 uniform vec3 leftColor,rightColor;
 void main(){
   vec2 grid=coord*vec2(30.,16.);
   vec2 tile=floor(grid);
   float phi=(tile.x+.5)*.20944 + beat*.31;
   float theta=(tile.y+.5)*.19635;
   vec3 n=vec3(sin(theta)*sin(phi),cos(theta),sin(theta)*cos(phi));
   float spark=fract(sin(dot(tile,vec2(18.12,47.9)))*3875.);
   float light=pow(abs(dot(n,normalize(vec3(.45,-.32,.79)))),8.);
   vec3 color=mix(leftColor,rightColor,.5+.5*sin(phi*2.+theta*3.));
   color*=.28+.66*spark;
   color+=vec3(.88,.92,1.)*(light+.66*pow(spark,6.));
   vec2 seam=abs(fract(grid)-.5);
   gl_FragColor=vec4(color*(1.-.72*smoothstep(.39,.49,max(seam.x,seam.y))),1.);
 }`,
  })
}

function floorMaterial(uniforms) {
  return new T.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 coord; void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
 varying vec2 coord;
 uniform float beat,energy;
 uniform vec3 leftColor,rightColor;
 uniform vec2 pools[6];
 void main(){
   vec2 grid=vec2(coord.x,1.-coord.y)*vec2(12.,6.);
   vec2 id=floor(grid), edge=abs(fract(grid)-.5);
   float d=max(edge.x,edge.y);
   float angle=dot(id,vec2(.8,1.33));
   float wave=sin(angle-beat*.84);
   vec3 c=mix(leftColor,rightColor,.5+.5*cos(id.x*.56-id.y*.81+beat*.44));
   vec3 col=vec3(.045,.035,.115)+c*(.105+.085*wave+energy*.088);
   vec2 p=vec2((coord.x-.5)*10.38,4.22-coord.y*4.60);
   for(int i=0;i<6;i++){
     vec2 delta=p-pools[i];
     col+=(i<3?leftColor:rightColor)*(.14+energy*.18)*exp(-dot(delta,delta)*1.48);
   }
   float strip=.5+.5*cos(p.x*4.+.22*sin(beat));
   col+=mix(leftColor,rightColor,coord.x)*(.10+.18*energy)*strip*pow(coord.y,1.8);
   col+=c*(.19+.22*energy)*smoothstep(.423,.478,d);
   col*=1.-.87*smoothstep(.474,.499,d);
   gl_FragColor=vec4(col,1.);
 }`,
  })
}

export function neonStage(k, root) {
  const uniforms = {
    beat: { value: 0 },
    energy: { value: 0 },
    leftColor: { value: new T.Vector3() },
    rightColor: { value: new T.Vector3() },
    pools: { value: Array.from({ length: 6 }, () => new T.Vector2()) },
  }
  const material = mirrorMaterial(uniforms)
  const floor = new T.Mesh(new T.PlaneGeometry(10.38, 4.6), floorMaterial(uniforms))
  floor.rotation.x = -half
  floor.position.set(0, 0.106, 1.92)
  root.add(floor)
  k.plane(0, 3.09, -2.79, 10.83, 5.02, backdrop())
  const frame = '#292747',
    steel = '#535375'
  const trim = ['!#4efbff', '!#ff54bf']
  // Front truss and ribbed ceiling.
  for (let x = -5.7; x < 5.8; x += 0.57) {
    k.beam([x, 5.43, 1.81], [x + 0.285, 5.76, 1.81], 0.042, steel)
    k.beam([x + 0.285, 5.76, 1.81], [x + 0.57, 5.43, 1.81], 0.042, steel)
  }
  for (const y of [5.43, 5.76]) k.box(0, y, 1.83, 11.88, 0.062, 0.075, frame)
  for (let i = 0; i < 6; i++) {
    k.box(0, 5.377, 1.21 - i * 0.69, 10.8, 0.065, 0.086, frame)
    k.box(0, 5.333, 1.21 - i * 0.69, 7.8, 0.023, 0.04, i % 2 ? '!#754399' : '!#314f85')
  }
  for (const s of [-1, 1]) {
    const accent = trim[s < 0 ? 0 : 1]
    k.box(2.953 * s, 5.82, 1.85, 5.906, 0.047, 0.08, accent)
    k.box(5.58 * s, 2.71, 1.77, 0.368, 5.41, 0.26, frame)
    for (const dx of [-0.134, 0.134]) k.box(5.58 * s + dx, 2.72, 1.914, 0.036, 5.35, 0.036, accent)
    for (const y of [1.62, 2.56, 3.5]) k.box(5.58 * s, y, 1.938, 0.15, 0.68, 0.032, accent, 0, 0, -0.16 * s)
    k.plane(
      5.424 * s,
      2.65,
      0.11,
      1.51,
      2.92,
      poster(accent.slice(1), s < 0 ? 'DISCO HOUSE' : 'TRANCE'),
      -s * half,
    )
    k.box(5.39 * s, 2.9, 1.01, 0.059, 4.93, 0.09, accent)
    for (let i = 0; i < 3; i++) {
      const x = s * (4.96 - 0.445 * i)
      k.beam([x, 3.99, -0.875], [x - s * 0.33, 4.35, -0.875], 0.073, accent)
      k.beam([x - s * 0.33, 4.35, -0.875], [x, 4.71, -0.875], 0.073, accent)
    }
    k.box(s * 5.25, 0.106, 1.93, 0.054, 0.034, 4.72, accent)
    k.box(s * 2.65, 0.084, 4.306, 5.26, 0.045, 0.039, accent)
    k.light(s * 3, 0, 4.61, 6, 3.55, s < 0 ? 0x238cff : 0xfc379b, 0.56)
  }
  // A roof beacon visible from the fountain square.
  k.cyl(0, 5.85, -0.45, 1.29, 0.52, frame, 16, 1.06)
  for (let i = 0; i < 10; i++) {
    const a = (TAU * i) / 10
    k.cyl(
      0.72 * Math.sin(a),
      6.48,
      -0.45 + 0.72 * Math.cos(a),
      0.064,
      1.15,
      i % 2 ? steel : trim[i % 4 === 0 ? 0 : 1],
      6,
    )
  }
  k.cyl(0, 7, -0.45, 0.99, 0.22, frame, 20, 0.8)
  const halo = flat('#62fcff')
  for (const y of [6.06, 6.86, 7.1]) {
    const ring = new T.Mesh(new T.TorusGeometry(y < 6.1 ? 1.15 : 0.93, 0.054, 6, 40), halo)
    ring.rotation.x = half
    ring.position.set(0, y, -0.45)
    root.add(ring)
  }
  const star = new T.Mesh(new T.TorusGeometry(1.46, 0.036, 6, 56), halo)
  star.rotation.set(1.2, 0.12, -0.38)
  star.position.set(0, 8.08, -0.45)
  root.add(star)
  for (const [y, z, r] of [
    [8.08, -0.45, 1.04],
    [4.72, 0.38, 0.49],
  ]) {
    const ball = new T.Mesh(new T.SphereGeometry(r, 40, 24), material)
    ball.position.set(0, y, z)
    root.add(ball)
    k.glow(0, y, z, r * 6.7, 0xac73ff, 0.52)
  }
  k.cyl(0, 5.24, 0.38, 0.022, 0.36, frame)
  return { uniforms, halo, star }
}

// A handcart beside the north wall, with a clear approach from the plaza.
export function sodaCart(k, g) {
  const x = -16.68,
    z = -21.38
  const yellow = '#ffbb3b',
    teal = '#1d9d9e',
    cream = '#fff2c8',
    dark = '#222140',
    brass = '#e5a34f'
  g.block(x, z, 1.38, 2.84, 2.95)
  // Whoever serves stands behind the cart on a step, not inside it.
  g.block(x - 1.1, z, .84, 1.3, 1.6)
  k.group(x, 0, z, half, () => {
    k.shade(0, 0, 0, 4.4, 3)
    k.box(0, 0.68, 0, 2.65, 0.88, 1.13, teal)
    k.box(0, 1.16, 0, 2.84, 0.14, 1.26, cream)
    k.box(0, 1.056, 0.58, 2.7, 0.044, 0.042, '!#ffe47b')
    k.box(0, 0.66, 0.58, 1.66, 0.66, 0.04, brass)
    k.plane(0, 0.66, 0.605, 1.56, 0.58, label('LEMON SODA', '#fff4b0', '#16414f'))
    for (const s of [-1, 1]) {
      k.cyl(s * 1.12, 0.335, 0.56, 0.312, 0.156, dark, 16, 0.312, half)
      k.cyl(s * 1.12, 0.335, 0.651, 0.217, 0.028, brass, 16, 0.217, half)
      k.cyl(s * 1.12, 0.335, 0.68, 0.082, 0.04, dark, 12, 0.082, half)
      for (const a of [-0.42, 0.42]) k.cyl(s * 1.225, 1.94, a, 0.043, 1.61, brass, 8)
      // The lanterns hang outside the posts, clear of the face behind the counter.
      k.cyl(s * 1.42, 2.17, -.1, 0.141, 0.31, '!#ffda81', 10)
      for (const h of [2.01, 2.33]) k.cyl(s * 1.42, h, -.1, 0.12, 0.064, dark)
      k.cyl(s * 1.42, 2.49, -.1, .012, .28, dark, 6)
      k.glow(s * 1.42, 2.17, -.1, 2.05, 0xffb257, 0.59)
    }
    // Open at the back: a rail for the cloths, and the step.
    k.box(0, 2.56, -.42, 2.5, .07, .06, brass)
    k.box(0, .23, -1.12, 1.16, .46, .74, '#a9743f')
    k.box(0, .475, -1.12, 1.22, .05, .8, '#c98f52')
    for (const s of [-.36, 0, .36]) k.box(s, .23, -1.497, .025, .4, .012, '#7d5229')
    k.plane(0, 2.58, .925, 1.85, 0.39, plaque('レモンソーダ'))
    for (let i = -4; i <= 4; i++) {
      const tint = i % 2 ? cream : teal
      k.box(i * 0.34, 2.69, 0, 0.34, 0.15, 1.69, tint, 0, 0.11)
      k.box(i * 0.34, 2.49, 0.82, 0.34, 0.24, 0.06, tint)
      k.cyl(i * 0.34, 2.37, 0.82, 0.167, 0.06, tint, 12, 0.167, half)
      k.ball(i * 0.34, 2.56, 0.87, 0.044, 0.044, 0.044, '!#fff0b5')
      if(Math.abs(i)<3)continue
      const glass = i % 3 === 0 ? '#67b6ce' : i % 2 ? '#fa8361' : '#a5d45a'
      k.cyl(i * 0.245, 1.412, .04, 0.073, 0.34, glass, 10)
      k.cyl(i * 0.245, 1.63, .04, 0.04, 0.134, glass, 8)
      k.cyl(i * 0.245, 1.7, .04, 0.043, 0.037, cream, 8)
      k.cyl(i * 0.245, 1.394, .04, 0.076, 0.113, cream, 10)
    }
    k.box(0, 1.295, 0.322, 0.903, 0.15, 0.378, '#bc6739')
    for (let i = 0; i < 8; i++)
      k.ball(((i % 4) - 1.5) * 0.192, 1.412, 0.226 + Math.floor(i / 4) * 0.156, 0.105, 0.101, 0.09, yellow)
    for (let i = 0; i < 2; i++) {
      k.cyl(-0.76 + i * 0.213, 1.37, 0.35, 0.067, 0.237, '!#ffcc5a', 10, 0.093)
      k.cyl(-0.76 + i * 0.213, 1.5, 0.35, 0.11, 0.028, cream)
      k.cyl(-0.76 + i * 0.213, 1.57, 0.35, 0.013, 0.174, '#fa6373', 6, 0.013, 0, 0.19)
    }
    k.cyl(0, 3.075, 0.02, 0.522, 0.162, teal, 24, 0.522, half)
    k.cyl(0, 3.075, 0.115, 0.465, 0.046, '!#fff1ae', 24, 0.465, half)
    k.cyl(0, 3.075, 0.15, 0.394, 0.046, '!#ffb537', 24, 0.394, half)
    for (let i = 0; i < 4; i++) k.box(0, 3.075, 0.18, 0.035, 0.828, 0.025, '!#fff3bb', 0, 0, (i * TAU) / 8)
    k.ball(0.366, 3.435, 0.14, 0.245, 0.124, 0.078, '#7ece72')
    k.light(0, 0, 0.7, 4.8, 3.9, 0xffb951, 0.49)
  })
}
