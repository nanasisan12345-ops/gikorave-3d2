// The picture tube of GIKO BEAT. The notes of a song are sent to the graphics card once; after
// that only the time moves, so a slow computer draws them as exactly as a fast one.
import { T, canvas } from './art.js'
import { along } from './beat.js'
import font from '../assets/beat/font.json' with { type: 'json' }

export const size = { w: 1.404, h: 1.156 }
// Height of the line and of the horizon, half the width of the road, and how fast it narrows.
export const road = { line: -.405, top: .395, half: .64, bend: 2.9 }
export const laneX = lane => (lane - 1.5) * road.half / 2
const far = road.line + (road.top - road.line) / (1 - 1 / (1 + road.bend))
export const inks = ['#22d3ff', '#ff45c4', '#ffd92e', '#ffffff', '#8fe9ff', '#ff9be0', '#8d97c4']
const rgb = inks.map(c => new T.Color().setStyle(c, T.LinearSRGBColorSpace))
const project = `
  uniform float uNow,uLead;
  vec3 onRoad(float u,float d){float s=1./(1.+${road.bend.toFixed(2)}*max(d,-.12));return vec3(u*${road.half.toFixed(3)}*s,${road.line.toFixed(3)}+${(far - road.line).toFixed(4)}*(1.-s),s);}`
const inside = `if(abs(vAt.x)>${(size.w / 2).toFixed(3)}||abs(vAt.y)>${(size.h / 2).toFixed(3)})discard;`
const paint = `vec3 ink(float i){return i<.5?vec3(.08,.78,1.):i<1.5?vec3(1.,.20,.74):i<2.5?vec3(1.,.84,.14):vec3(1.);}`

/* ------- letters: the angular capitals of the cabinet in one picture */
const cell = { w: 96, h: 112, u: 12, cols: 10 }, names = Object.keys(font.glyphs)
let sheet
const atlas = () => sheet ??= canvas(cell.w * cell.cols, cell.h * Math.ceil(names.length / cell.cols), c => {
  c.strokeStyle = '#fff'
  c.lineWidth = cell.u * 1.02
  c.lineJoin = 'miter'
  names.forEach((n, i) => {
    const [, ...strokes] = font.glyphs[n], x = i % cell.cols * cell.w + 15, y = Math.floor(i / cell.cols) * cell.h + 92
    for (const s of strokes) {
      const closed = s[0][0] === s.at(-1)[0] && s[0][1] === s.at(-1)[1]
      c.beginPath()
      s.forEach(([a, b], k) => k < s.length - (closed ? 1 : 0) && c.lineTo(x + a * cell.u, y - b * cell.u))
      if (closed) c.closePath()
      c.stroke()
    }
  })
})
export const measure = (text, h) => { const u = h / font.height; return [...text].reduce((n, ch) => n + ((font.glyphs[ch] ?? [2])[0] + font.gap) * u, -font.gap * u) }
// Draws the same capitals on an ordinary canvas.
export function write(c, text, x, y, h, color, align = 0, pen = 1.02) {
  const u = h / font.height
  let at = x - (align === 0 ? measure(text, h) / 2 : align > 0 ? measure(text, h) : 0)
  c.strokeStyle = color
  c.lineWidth = u * pen
  c.lineJoin = 'miter'
  for (const ch of text) {
    const [w, ...strokes] = font.glyphs[ch] ?? [2]
    for (const s of strokes) {
      const closed = s[0][0] === s.at(-1)[0] && s[0][1] === s.at(-1)[1]
      c.beginPath()
      s.forEach(([a, b], k) => k < s.length - (closed ? 1 : 0) && c.lineTo(at + a * u, y - b * u))
      if (closed) c.closePath()
      c.stroke()
    }
    at += (w + font.gap) * u
  }
}
class Lettering {
  constructor(room, order) {
    this.room = room
    this.place = new Float32Array(room * 12)
    this.uv = new Float32Array(room * 8)
    this.color = new Float32Array(room * 16)
    const g = this.geo = new T.BufferGeometry(), index = []
    for (let i = 0; i < room; i++) index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3)
    g.setAttribute('position', new T.BufferAttribute(this.place, 3))
    g.setAttribute('uv', new T.BufferAttribute(this.uv, 2))
    g.setAttribute('ink', new T.BufferAttribute(this.color, 4))
    g.setIndex(index)
    g.setDrawRange(0, 0)
    const map = atlas()
    this.mat = new T.ShaderMaterial({
      uniforms: { map: { value: map }, uFade: { value: 1 } }, transparent: true, depthWrite: false, blending: T.NormalBlending,
      vertexShader: 'attribute vec4 ink;varying vec4 vInk;varying vec2 vUv;void main(){vInk=ink;vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform sampler2D map;uniform float uFade;varying vec4 vInk;varying vec2 vUv;void main(){float a=texture2D(map,vUv).a;if(a<.02)discard;gl_FragColor=vec4(vInk.rgb,a*vInk.a*uFade);}',
    })
    this.mesh = new T.Mesh(g, this.mat)
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = order
    this.last = ''
  }
  // rows: [text, x, foot, height, ink, align]
  set(rows) {
    const key = JSON.stringify(rows)
    if (key === this.last) return
    this.last = key
    let n = 0
    const W = cell.w * cell.cols, H = atlas().image.height
    for (const [text, x, y, h, ink, align = 0] of rows) {
      const u = h / font.height, c = rgb[ink]
      let at = x - (align === 0 ? measure(text, h) / 2 : align > 0 ? measure(text, h) : 0)
      for (const ch of text) {
        const i = names.indexOf(ch), [w] = font.glyphs[ch] ?? [2]
        if (i >= 0 && ch !== ' ' && n < this.room) {
          const l = at - 15 / cell.u * u, b = y - 20 / cell.u * u, cx = i % cell.cols * cell.w, cy = Math.floor(i / cell.cols) * cell.h
          this.place.set([l, b, 0, l + cell.w / cell.u * u, b, 0, l, b + cell.h / cell.u * u, 0, l + cell.w / cell.u * u, b + cell.h / cell.u * u, 0], n * 12)
          this.uv.set([cx / W, 1 - (cy + cell.h) / H, (cx + cell.w) / W, 1 - (cy + cell.h) / H, cx / W, 1 - cy / H, (cx + cell.w) / W, 1 - cy / H], n * 8)
          for (let k = 0; k < 4; k++) this.color.set([c.r, c.g, c.b, 1], n * 16 + k * 4)
          n++
        }
        at += (w + font.gap) * u
      }
    }
    for (const k of ['position', 'uv', 'ink']) this.geo.attributes[k].needsUpdate = true
    this.geo.setDrawRange(0, n * 6)
  }
}

/* ------- the frame of the picture: thin panels as on the cabinet, drawn once */
const panels = () => canvas(1024, 885, (c, w, h) => {
  const X = x => (x / 1.324 + .5) * w, Y = y => (.5 - y / 1.144) * h, line = (pts, s, l = 3) => { c.strokeStyle = s; c.lineWidth = l; c.lineJoin = 'miter'; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(X(x), Y(y))); c.stroke() }
  const fill = (pts, s) => { c.fillStyle = s; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(X(x), Y(y))); c.fill() }
  for (const s of [-1, 1]) {
    const m = p => p.map(([x, y]) => [x * s, y]), a = s < 0 ? '#25c9ff' : '#ff45c4', b = s < 0 ? '#1573c4' : '#a0278e'
    fill(m([[.662, .572], [.21, .572], [.17, .50], [.24, .43], [.60, .43], [.662, .47]]), '#070a1ce8')
    line(m([[.662, .47], [.60, .43], [.24, .43], [.17, .50], [.21, .56]]), a, 4)
    line(m([[.662, .455], [.606, .417], [.236, .417], [.215, .438]]), b, 2)
    line(m([[.30, .417], [.33, .403], [.50, .403], [.53, .417]]), a, 3)
    line(m([[.662, -.50], [.56, -.50], [.53, -.525], [.20, -.525]]), a, 3)
    line(m([[.62, -.572], [.585, -.535], [.44, -.535]]), b, 2)
  }
  fill([[-.19, .572], [.19, .572], [.155, .49], [.20, .425], [.15, .385], [-.15, .385], [-.20, .425], [-.155, .49]], '#0b0c12ee')
  line([[-.19, .445], [-.15, .398], [.15, .398], [.19, .445]], '#25c9ff', 4)
  fill([[-.18, -.475], [.18, -.475], [.21, -.525], [.17, -.572], [-.17, -.572], [-.21, -.525]], '#070a1cee')
  line([[-.17, -.572], [-.21, -.525], [-.18, -.478], [.18, -.478], [.21, -.525], [.17, -.572]], '#25c9ff', 3)
  line([[.24, -.548], [.44, -.548]], '#ffd92e', 4)
  line([[-.24, -.548], [-.44, -.548]], '#ff45c4', 4)
})
// Listeners beside the road: a head with ears, two arms and a light in one hand.
const fans = () => canvas(256, 128, c => {
  for (let k = 0; k < 2; k++) {
    c.save()
    c.translate(k * 128 + 64, 0)
    const g = c.createLinearGradient(0, 30, 0, 128)
    g.addColorStop(0, '#5c6fd0')
    g.addColorStop(.3, '#2b3474')
    g.addColorStop(1, '#0c1030')
    c.fillStyle = c.strokeStyle = g
    c.lineWidth = 11
    c.lineCap = 'round'
    c.beginPath(); c.moveTo(-24, 100); c.lineTo(-42, 78); c.lineTo(k ? -46 : -36, k ? 52 : 60); c.stroke()
    c.beginPath(); c.moveTo(24, 100); c.lineTo(40, 76); c.lineTo(42, 48); c.stroke()
    c.beginPath(); c.moveTo(-28, 74); c.lineTo(-27, 34); c.lineTo(-12, 50); c.lineTo(12, 50); c.lineTo(27, 34); c.lineTo(28, 74); c.quadraticCurveTo(28, 94, 0, 94); c.quadraticCurveTo(-28, 94, -28, 74); c.fill()
    c.beginPath(); c.ellipse(0, 126, 27, 34, 0, 0, 7); c.fill()
    // The light itself is white here and gets its colour when it is drawn.
    c.strokeStyle = '#fff'
    c.lineWidth = 7
    c.beginPath(); c.moveTo(42, 44); c.lineTo(48, 10); c.stroke()
    c.restore()
  }
})

export class BeatScreen {
  constructor() {
    const u = this.u = {
      uNow: { value: 0 }, uLead: { value: 1.6 }, uBeat: { value: 0 }, uLong: { value: .5 }, uPulse: { value: 0 }, uHeat: { value: 0 }, uTime: { value: 0 }, uOn: { value: 1 },
      uPress: { value: new T.Vector4() }, uHit: { value: new T.Vector4() }, uMark: { value: 1 },
    }
    this.group = new T.Group()
    this.own = []
    const add = (geo, props, order, z) => {
      const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true }, ...props }))
      m.renderOrder = order
      m.position.z = z
      m.frustumCulled = false
      this.group.add(m)
      this.own.push(m)
      return m
    }
    this.add = add
    /* the road, its light and what flies past on both sides */
    add(new T.PlaneGeometry(size.w, size.h), {
      vertexShader: 'varying vec2 vAt;void main(){vAt=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 vAt;uniform float uNow,uLead,uBeat,uLong,uPulse,uHeat,uTime,uOn,uMark;uniform vec4 uPress,uHit;
        float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
        float pick(vec4 v,float i){return i<.5?v.x:i<1.5?v.y:i<2.5?v.z:v.w;}
        float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
        void main(){
          vec3 blue=vec3(.08,.70,1.),pink=vec3(1.,.18,.72),c=vec3(.008,.010,.030);
          float s=clamp(1.-(vAt.y+${(-road.line).toFixed(3)})/${(far - road.line).toFixed(4)},.05,2.),d=(1./s-1.)/${road.bend.toFixed(2)},u=vAt.x/(${road.half.toFixed(3)}*s),a=abs(u);
          float shown=step(vAt.y,${road.top.toFixed(3)}+.03)*uOn,px=fwidth(vAt.x)*1.1,near=smoothstep(1.05,.2,d);
          float t=(d*uLead+uBeat)/uLong;
          if(a<1.){
            float lane=clamp(floor((u+1.)*2.),0.,3.),x=(fract((u+1.)*2.)-.5)*${(road.half / 2).toFixed(3)};
            vec3 k=mod(lane,2.)<.5?blue:pink;
            c=mix(vec3(.010,.014,.040),vec3(.030,.036,.085),near);
            // lanes, with a thin line in the middle of each
            float e=abs(abs(x)-${(road.half / 4).toFixed(3)})*s;c+=vec3(.42,.55,.85)*smoothstep(px*1.3,0.,e)*.8*near;
            c+=vec3(.20,.26,.5)*smoothstep(px,0.,abs(x)*s)*.35*near;
            // a line for each beat, a bright one for each bar
            float w=max(fwidth(t),.001),q=abs(fract(t+.5)-.5)/w,bar=step(abs(mod(floor(t+.5)+.5,4.)-.5),.25);
            c+=mix(vec3(.16,.20,.42),vec3(.34,.48,.85),bar)*smoothstep(1.5,.2,q)*near*step(0.,d);
            // light that runs up the lane of a pressed button
            float p=pick(uPress,lane),h=pick(uHit,lane);
            c+=k*(p*.50+h*.55)*pow(1.-clamp(d,0.,1.),3.5)*step(0.,d)*(.45+.55*smoothstep(.155,.0,abs(x)));
            // the four frames on the line
            vec2 at=vec2(x*s,vAt.y-(${road.line.toFixed(3)}));float f=box(at,vec2(.143,.029),.011),g=box(at,vec2(.120,.0155),.007);
            float lit=.55+.45*uPulse*uOn+p*.9+h*1.2;
            c=mix(c,vec3(.02,.03,.07)+k*(.10+.5*p+.6*h),smoothstep(px,-px,f)*.92);
            c+=k*lit*(smoothstep(px*1.6,0.,abs(f))+.55*smoothstep(px*1.2,0.,abs(g)))+k*lit*.30*exp(-abs(f)*55.);
            c+=vec3(1.)*(p*.35+h*.6)*smoothstep(px*1.2,0.,abs(f));
          }else{
            // walls of a tunnel made of light: long dashes that come towards the player
            float v=a-1.,row=floor(v*3.2),z=d*uLead*1.4+uNow*.9,seg=floor(z*1.6+row*.37),r=hash(vec2(row,seg)+step(0.,u)*17.);
            vec3 k=hash(vec2(seg,row+3.))<.5?blue:pink;
            float fv=fract(v*3.2),fz=fract(z*1.6+row*.37),dash=smoothstep(.0,.06,fz)*smoothstep(.95,.75,fz);
            float glow=step(.52-.22*uHeat,r)*dash,core=smoothstep(.10,.0,abs(fv-.5));
            c+=k*glow*(core*1.0+exp(-abs(fv-.5)*9.)*.28)*(.55+.6*uHeat+.45*uPulse)*smoothstep(1.,.45,d)*smoothstep(4.4,1.2,v);
            c+=vec3(.05,.06,.16)*smoothstep(px*1.5/s,0.,abs(fv)*.3)*near;
            c+=vec3(.75,.85,1.)*smoothstep(px*2.6,0.,(a-1.)*${road.half.toFixed(3)}*s)*near;
            c+=mix(blue,pink,step(0.,u))*exp(-v*7.)*(.16+.20*uPulse+.22*uHeat)*near;
          }
          c*=shown;
          // glow where the road disappears
          float hy=vAt.y-${road.top.toFixed(3)};c+=mix(blue,pink,smoothstep(-.3,.3,vAt.x+.12*sin(uTime*.7)))*exp(-hy*hy*260.-vAt.x*vAt.x*14.)*(.24+.30*uPulse*uOn+.22*uHeat);
          // idle: slow sheets of light
          if(uOn<.5){float w=sin(vAt.x*5.+uTime*.8)+sin(vAt.y*6.-uTime*.6+vAt.x*2.);c+=mix(blue,pink,.5+.5*sin(uTime*.4+vAt.x*2.))*smoothstep(1.2,2.,w)*.10;}
          c*=1.-.06*step(.5,fract(vAt.y*150.));
          gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.72)),1.);
        }`,
    }, 12, 0)
    const pic = (map, order, z) => { const m = new T.Mesh(new T.PlaneGeometry(size.w, size.h), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = order; m.position.z = z; this.group.add(m); return m }
    this.crowd(add)
    this.frame = pic(panels(), 17, .003)
    this.letters = new Lettering(72, 18)
    this.word = new Lettering(24, 19)
    this.letters.mesh.position.z = .004
    this.word.mesh.position.z = .005
    this.group.add(this.letters.mesh, this.word.mesh)
    this.sparks(add)
    this.wordAt = -9
    this.notes = null
    this.idle()
  }

  crowd(add) {
    const n = 26, at = [], uv = [], seat = [], index = [], hash = i => Math.abs(Math.sin(i * 127.1) * 43758.5) % 1
    // From the far end to the near one, so that they cover each other as they should.
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, d = .92 - .80 * Math.floor(i / 2) / (n / 2 - 1), u = side * (1.22 + .34 * hash(i) + (i % 4 > 1 ? .26 : 0)), k = i % 3 % 2
      for (const [a, b] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { at.push(a, b, 0); uv.push((k + (a + 1) / 2) / 2, b); seat.push(u, d, hash(i + 40), i) }
      index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setAttribute('seat', new T.Float32BufferAttribute(seat, 4))
    g.setIndex(index)
    this.map = fans()
    this.map.colorSpace = T.NoColorSpace
    this.fans = add(g, {
      uniforms: { ...this.u, map: { value: this.map } },
      vertexShader: `attribute vec4 seat;uniform float uHeat,uBeat,uLong,uOn;varying vec2 vUv,vAt;varying vec4 vSeat;${project}
        void main(){vUv=uv;vSeat=seat;vec3 p=onRoad(seat.x,seat.y);float w=.105*p.z,t=uBeat/uLong+seat.z*.12,hop=abs(sin(3.14159*t))*(.10+.45*uHeat);
          float lean=sin(3.14159*t+seat.z*2.)*(.06+.16*uHeat)*position.y;
          vAt=p.xy+vec2((position.x+lean)*w,(position.y*2.-.25+hop*.5)*w);gl_Position=projectionMatrix*modelViewMatrix*vec4(vAt,0.,1.);}`,
      fragmentShader: `uniform sampler2D map;uniform float uHeat,uPulse,uOn;varying vec2 vUv,vAt;varying vec4 vSeat;${paint}
        void main(){${inside}if(vAt.y>.42)discard;vec4 m=texture2D(map,vUv);if(m.a<.08||uOn<.5)discard;
          float lamp=smoothstep(.93,.99,min(m.r,m.g));vec3 k=ink(floor(vSeat.z*2.99));
          vec3 c=mix(m.rgb*(.55+.55*uHeat+.25*uPulse)+k*.10*uHeat,mix(k,vec3(1.),.35)*(.35+.65*smoothstep(0.,.3,uHeat+.12)),lamp);
          gl_FragColor=vec4(c,m.a*smoothstep(1.,.75,vSeat.y));}`,
    }, 13, .001)
  }

  /* ------- sparks: a ring of little lights that fly by themselves */
  sparks(add) {
    const n = this.pool = 420, at = [], index = []
    for (let i = 0; i < n; i++) { at.push(-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0); index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3) }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
    this.from = new T.BufferAttribute(new Float32Array(n * 16), 4)
    this.fly = new T.BufferAttribute(new Float32Array(n * 16), 4)
    g.setAttribute('from', this.from)
    g.setAttribute('fly', this.fly)
    g.setIndex(index)
    // from: x, y, birth, life. fly: speed x, speed y, size, ink (+10 for a ring that grows)
    this.sparkle = add(g, {
      blending: T.AdditiveBlending,
      vertexShader: `attribute vec4 from,fly;uniform float uTime;varying vec2 vUv,vAt;varying float vAge,vInk;
        void main(){float t=uTime-from.z,k=t/max(from.w,.01);vAge=k;vInk=fly.w;vUv=position.xy;
          if(k<0.||k>=1.||from.w<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
          vec2 p=from.xy;float r=fly.z;vec2 q=position.xy;
          if(fly.w>9.){r*=.35+1.0*sqrt(k);q*=vec2(1.,.42);}
          else{float drag=(1.-exp(-t*3.2))/3.2;p+=fly.xy*drag+vec2(0.,-.42*t*t);r*=1.-k*.6;vec2 v=normalize(fly.xy*exp(-t*3.2)+vec2(0.,-.84*t)+1e-4);q=v*q.x*1.9+vec2(-v.y,v.x)*q.y*.55;}
          vAt=p+q*r;gl_Position=projectionMatrix*modelViewMatrix*vec4(vAt,0.,1.);}`,
      fragmentShader: `varying vec2 vUv,vAt;varying float vAge,vInk;${paint}
        void main(){${inside}float r=length(vUv),a;vec3 k=ink(mod(vInk,10.));
          if(vInk>9.){a=smoothstep(1.,.86,r)*smoothstep(.55,.9,r)*(1.-vAge);a+=.5*exp(-r*r*5.)*(1.-vAge)*(1.-vAge);}
          else a=exp(-r*r*4.)*(1.-vAge*vAge);
          gl_FragColor=vec4(mix(k,vec3(1.),vInk>9.?.25:.45)*a,1.);}`,
    }, 16, .0025)
    this.next = 0
  }
  spark(x, y, vx, vy, life, r, ink) {
    const i = this.next = (this.next + 1) % this.pool, t = this.u.uTime.value
    for (let k = 0; k < 4; k++) { this.from.setXYZW(i * 4 + k, x, y, t, life); this.fly.setXYZW(i * 4 + k, vx, vy, r, ink) }
    this.from.needsUpdate = this.fly.needsUpdate = true
  }
  burst(lane, kind, heat = 0) {
    const x = laneX(lane), y = road.line, ink = Math.round(lane) % 2, n = { perfect: 15, great: 9, good: 5 }[kind] + heat * 3
    this.spark(x, y, 0, 0, .34, kind === 'perfect' ? .19 : .14, 10 + (kind === 'perfect' ? ink : ink))
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (.12 + .76 * Math.random()), v = .55 + Math.random() * (1.1 + heat * .15)
      this.spark(x + (Math.random() - .5) * .16, y + .01, Math.cos(a) * v, Math.sin(a) * v, .35 + Math.random() * .4, .010 + Math.random() * .010, i % 5 === 0 ? 3 : heat > 2 && i % 4 === 0 ? 2 : ink)
    }
  }
  // Little lights where a long note runs into the line.
  trickle(lane, ink) { const a = Math.PI * (.2 + .6 * Math.random()), v = .5 + Math.random() * .9; this.spark(laneX(lane) + (Math.random() - .5) * .13, road.line, Math.cos(a) * v, Math.sin(a) * v, .3 + Math.random() * .3, .008 + Math.random() * .008, Math.random() < .3 ? 3 : ink) }

  /* ------- the notes of a song */
  load(notes) {
    this.unload()
    const bands = { at: [], look: [], id: [], index: [] }, heads = { at: [], look: [], id: [], index: [] }, spots = this.spots = notes.map(() => ({ bands: [0, 0], heads: [], nodes: [] }))
    const U = lane => (lane - 1.5) / 2
    const quad = (o, u, t, shape, ink) => { const i = o.at.length / 4; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { o.at.push(u, t, a, b); o.look.push(shape, ink) } o.index.push(i, i + 1, i + 2, i + 2, i + 1, i + 3); return i }
    // Late notes first: what is nearer covers what is farther away.
    for (const n of [...notes].reverse()) {
      const ink = n.lane % 2, spot = spots[n.id]
      if (n.kind !== 'tap') {
        const steps = Math.max(4, Math.ceil((n.end - n.t) / .045)), first = bands.at.length / 4, wide = n.kind === 'hold' ? .165 : .052
        for (let i = 0; i <= steps; i++) {
          const t = n.t + (n.end - n.t) * i / steps, u = n.kind === 'hold' ? U(n.lane) : U(along(n, t))
          for (const a of [-1, 1]) { bands.at.push(u, t, a, wide); bands.look.push(n.kind === 'hold' ? 0 : 1, ink) }
          if (i) { const k = first + i * 2; bands.index.push(k - 2, k - 1, k, k, k - 1, k + 1) }
        }
        spot.bands = [first, bands.at.length / 4 - first]
        if (n.kind === 'slide') for (const w of [...n.way].reverse()) spot.nodes.unshift(quad(heads, U(w.lane), w.t, 2, ink))
        else spot.nodes.push(quad(heads, U(n.lane), n.end, 3, ink))
      }
      spot.heads = quad(heads, U(n.lane), n.t, n.kind === 'slide' ? 1 : 0, ink)
    }
    const make = o => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(o.at.length / 4 * 3), 3)); g.setAttribute('at', new T.Float32BufferAttribute(o.at, 4)); g.setAttribute('look', new T.Float32BufferAttribute(o.look, 2)); g.setAttribute('state', new T.BufferAttribute(new Float32Array(o.at.length / 4), 1)); g.setIndex(o.at.length / 4 > 65535 ? new T.Uint32BufferAttribute(o.index, 1) : o.index); return g }
    // state: 0 to come, 1 held, 2 lost, 3 gone
    this.bands = this.add(make(bands), {
      vertexShader: `attribute vec4 at;attribute vec2 look;attribute float state;varying vec2 vAt;varying vec3 vBand;varying vec2 vLook;varying float vState;${project}
        void main(){float d=(at.y-uNow)/uLead;vec3 p=onRoad(at.x,min(d,1.15));vBand=vec3(at.z,d,p.z);vLook=look;vState=state;
          vAt=vec2(p.x+at.z*at.w*1.9*${(road.half / 2).toFixed(3)}*1.55*p.z,p.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(vAt,0.,1.);}`,
      fragmentShader: `varying vec2 vAt,vLook;varying vec3 vBand;varying float vState;uniform float uTime;${paint}
        void main(){${inside}float d=vBand.y;if(d>1.||vState>2.5||(d<0.&&vState<1.5))discard;
          vec3 k=ink(vLook.y);float a=abs(vBand.x),on=vState>.5&&vState<1.5?1.:0.,off=vState>1.5?.28:1.,fade=smoothstep(1.,.7,d),run=.75+.25*sin(d*40.+uTime*18.);vec3 c;float v;
          if(vLook.x<.5){float body=smoothstep(.66,.60,a),edge=smoothstep(.10,.0,abs(a-.60)),core=exp(-a*a*22.);
            c=k*(body*(.30+.30*on)+edge*1.1+core*(.55+.6*on*run))+vec3(1.)*(core*(.10+.55*on)+edge*.35);v=body*.62+edge+exp(-max(0.,a-.6)*9.)*.35*(1.-body);c+=k*exp(-max(0.,a-.6)*9.)*.5*(1.-body);}
          else{float core=smoothstep(.34,.18,a),halo=exp(-a*a*5.);c=mix(k,vec3(1.),core*(.62+.35*on))*(halo*(.9+.4*on*run)+core*.6);v=max(core,halo*.8)*smoothstep(1.,.8,a);}
          gl_FragColor=vec4(c*off,clamp(v,0.,1.)*fade*off);}`,
    }, 14, .0015)
    this.heads = this.add(make(heads), {
      vertexShader: `attribute vec4 at;attribute vec2 look;attribute float state;varying vec2 vAt,vUv,vLook;varying float vState,vD;${project}
        void main(){float d=(at.y-uNow)/uLead;vec3 p=onRoad(at.x,min(d,1.2));vLook=look;vState=state;vD=d;
          vec2 r=look.x<.5?vec2(.162,.056):look.x<1.5?vec2(.105,.052):look.x<2.5?vec2(.085,.042):vec2(.150,.030);vUv=at.zw*r;
          vAt=p.xy+vUv*p.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(vAt,0.,1.);}`,
      fragmentShader: `varying vec2 vAt,vUv,vLook;varying float vState,vD;${paint}
        float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
        void main(){${inside}if(vD>1.||vState>2.5)discard;vec3 k=ink(vLook.y),c;float v,f,off=vState>1.5?.3:1.,fade=smoothstep(1.,.82,vD);
          if(vLook.x<.5){f=box(vUv,vec2(.130,.0270),.008);float in1=smoothstep(.0012,-.0012,f),rim=smoothstep(.0052,.0022,abs(f+.004));
            c=mix(k*(.55+.45*smoothstep(-.02,.02,vUv.y)),vec3(1.),rim*.86);c=mix(c,vec3(1.),smoothstep(.0045,.0,abs(vUv.y))*smoothstep(.10,.06,abs(vUv.x))*.75);v=max(in1,exp(-max(f,0.)*85.)*.60*smoothstep(.056,.034,abs(vUv.y))*smoothstep(.162,.146,abs(vUv.x)));if(in1<.5)c=k;}
          else if(vLook.x<2.5){vec2 q=vUv/(vLook.x<1.5?vec2(.082,.034):vec2(.052,.0225));float r=length(q);f=abs(r-.80);float rim=smoothstep(.20,.08,f),dot1=smoothstep(.42,.30,r);
            c=mix(k,vec3(1.),max(rim*.8,dot1));v=max(max(rim,dot1),smoothstep(1.,.75,r)*.55);v=max(v,exp(-max(0.,r-.9)*9.)*.45*smoothstep(1.28,1.05,r));}
          else{f=box(vUv,vec2(.098,.0055),.004);c=mix(k,vec3(1.),.5);v=smoothstep(.0015,-.0015,f);}
          gl_FragColor=vec4(c*off,v*fade*off);}`,
    }, 15, .002)
  }
  unload() {
    for (const m of [this.bands, this.heads]) if (m) { this.group.remove(m); m.geometry.dispose(); m.material.dispose(); this.own.splice(this.own.indexOf(m), 1) }
    this.bands = this.heads = null
  }
  // What has become of a note: its band and head, or one of the points on its way.
  mark(id, state, part = 'head', index = 0) {
    const s = this.spots[id], set = (mesh, first, count) => { const a = mesh.geometry.attributes.state; for (let i = 0; i < count; i++) a.array[first + i] = state; a.needsUpdate = true }
    if (part === 'band') set(this.bands, ...s.bands)
    else set(this.heads, part === 'node' ? s.nodes[index] : s.heads, 4)
  }

  /* ------- what is written */
  hud({ score, combo, level, tempo, accuracy, keys }) {
    const rows = [
      ['SCORE', -.672, .522, .028, 3, -1], [String(score).padStart(6, '0'), -.672, .452, .049, 3, -1],
      ['COMBO', 0, .523, .032, 2], [String(combo), 0, .427, combo > 999 ? .056 : .071, 2],
      ['LEVEL', .672, .522, .028, 5, 1], [level + ' • BPM ' + tempo, .672, .452, .036, 3, 1],
      [accuracy.toFixed(1) + '%', 0, -.541, .034, 3],
    ]
    if (keys) [...'DFJK'].forEach((k, i) => rows.push([k, laneX(i), road.line - .009, .018, 3]))
    this.letters.set(rows)
  }
  say(text, ink, under = '', h = .062) {
    this.word.set([[text, 0, 0, h, ink], ...(under ? [[under, 0, -.052, .025, 3]] : [])])
    this.wordAt = this.u.uTime.value
    this.wordLong = .55
  }
  title(rows, long = 9e9) { this.word.set(rows); this.wordAt = this.u.uTime.value; this.wordLong = long }
  hush() { this.wordAt = -9e9; this.word.mat.uniforms.uFade.value = 0 }

  // Nobody plays: the name, and an invitation that breathes.
  idle() {
    this.unload()
    this.mode = 'idle'
    this.u.uOn.value = 0
    this.frame.visible = false
    this.letters.mesh.visible = true
    this.letters.set([['GIKO BEAT', 0, .10, .135, 0], ['4 LANES • 6 SONGS', 0, -.02, .038, 5]])
    this.title([['PRESS START', 0, -.02, .062, 2]])
  }
  // Behind a menu: the road runs on, empty.
  rest() {
    this.unload()
    this.mode = 'rest'
    this.u.uOn.value = 1
    this.frame.visible = this.letters.mesh.visible = false
    this.hush()
  }
  start(notes) {
    this.load(notes)
    this.mode = 'play'
    this.u.uOn.value = 1
    this.frame.visible = this.letters.mesh.visible = true
    this.hush()
  }
  // now: seconds of the song. time: seconds of the town, for all that does not follow the song.
  tick(time, { now = 0, lead, since = 0, long = .5, pulse = 0, heat = 0, press, hit } = {}) {
    const u = this.u
    u.uTime.value = time
    u.uNow.value = now
    if (lead) u.uLead.value = lead
    u.uBeat.value = since
    u.uLong.value = long
    u.uPulse.value = pulse
    u.uHeat.value = heat
    if (press) u.uPress.value.fromArray(press)
    if (hit) u.uHit.value.fromArray(hit)
    const w = this.word.mesh, k = time - this.wordAt
    if (this.mode === 'idle') { this.word.mat.uniforms.uFade.value = .55 + .45 * Math.sin(time * 3); w.position.y = -.22; w.scale.setScalar(1) } else {
      this.word.mat.uniforms.uFade.value = k < 0 ? 0 : Math.max(0, Math.min(1, (this.wordLong - k) / .2))
      w.position.y = this.wordY ?? -.13
      w.scale.setScalar(1 + .38 * Math.exp(-Math.max(0, k) * 26))
    }
  }
  dispose() {
    this.unload()
    for (const m of [...this.own, this.frame, this.letters.mesh, this.word.mesh]) { m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose() }
    this.map.dispose()
  }
}
