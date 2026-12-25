// What a shell throws into the sky. Everything here is a function of the number of the show, so
// every visitor sees the same sparks; the motion itself is worked out on the graphics card.
import { T, TAU } from './art.js'

export const RISE = 1.77, LAST = 7.5
const HOT = '#fff0c4', EMBER = '#ff7a2a'
// Colours at the opening and before the end. Round shells come in three kinds, taken in turns.
export const rounds = [
  { name: '菊', shell: ['#ffb23e', '#ff4f32'], heart: ['#ff5a48', '#ffc45c'], tail: .8, sag: .5, life: 3.9 },
  { name: '錦冠', shell: ['#ffa632', '#ff8a24'], heart: ['#ffd27a', '#ff9a3a'], tail: 1.7, sag: 1.05, life: 5.1 },
  { name: '芯入り牡丹', shell: ['#ff7038', '#ffc04a'], heart: ['#ffd060', '#ff5a3c'], tail: .34, sag: .42, life: 3.6 },
]
export const outlines = {
  1: ['#ff5c8a', '#ffab52'], 2: ['#ffc83e', '#ff7f2c'], 3: ['#ffdc94', '#ff9a42'], 4: ['#ff9c3a', '#ff5638'],
  5: ['#46c4ff', '#ffc65c'], 6: ['#d47cff', '#ff7ca4'], 7: ['#ffbc42', '#ff6234'],
}
export const chance = (i, n = 0) => { const v = Math.sin(i * 12.9898 + n * 4.137 + 1.7) * 43758.5453; return v - Math.floor(v) }
export const kindOf = (shape, n) => shape ? null : rounds[Math.floor(n / 8) % rounds.length]
export const colorOf = (shape, n) => (kindOf(shape, n)?.shell ?? outlines[shape])[0]
// Two small companions open lower down, after the big one has been seen.
export const companions = n => [[-4.4, -5.6, 1.55], [8, -4.4, 2.15]].map(([x, y, birth], i) => ({
  x: x + chance(i, n) - .5, y, birth, colors: i ? ['#ff8c46', '#ffd06a'] : ['#ffc552', '#ff5a4a'] }))

// One row per spark: where it flies, how, from which shell, and its two colours.
export function sparks(shape, n, outline, small = false) {
  const aim = [], how = [], shell = [], fate = [], first = [], last = []
  const c = new T.Color(), rgb = hex => c.set(hex).convertLinearToSRGB().toArray()
  const put = (to, lag, seed, size, kind, from, sag, life, a, b) => {
    aim.push(...to); how.push(lag, seed, size, kind); shell.push(from.x, from.y, from.birth); fate.push(sag, life)
    first.push(...a); last.push(...b)
  }
  const ball = (count, reach, tail, steps, size, from, sag, life, colors, salt) => {
    const [a, b] = colors.map(rgb)
    for (let i = 0; i < count; i++) {
      const y = 1 - 2 * (i + .5) / count, r = Math.sqrt(1 - y * y), at = TAU * i * .618034 + salt
      const seed = chance(i + salt * 97, n), d = reach * (.94 + .1 * seed)
      const to = [r * Math.cos(at) * d, y * d, r * Math.sin(at) * d]
      // Drawn from the end of the tail to the star, so that the star lies on top.
      for (let j = steps - 1; j >= 0; j--) put(to, tail * (j / steps) ** 1.25, seed, size * (j ? .62 - .34 * j / steps : 1), 0, from, sag, life * (.9 + .16 * seed), a, b)
    }
  }
  const lift = (from, color, size) => {
    const a = rgb(color), gold = rgb('#ffb04a')
    put([0, 0, 0], 0, 0, size, 2, from, 0, 1, a, a)
    for (let i = 27; i >= 0; i--) put([0, 0, 0], i * .021, chance(i, n), .62 - i * .014, 1, from, 0, 1, gold, gold)
  }
  const main = { x: 0, y: 0, birth: 0 }, kind = kindOf(shape, n)
  lift(main, colorOf(shape, n), 21)
  if (kind) {
    ball(small ? 120 : 190, 7.6, kind.tail, small ? 11 : 17, .74, main, kind.sag, kind.life, kind.shell, 0)
    ball(small ? 34 : 54, 3.5, kind.tail * .4, 6, .66, main, kind.sag * .8, kind.life * .82, kind.heart, 2)
  } else {
    const [a, b] = outlines[shape].map(rgb), steps = small ? 4 : 6, reach = shape === 7 ? 7.4 : 6.6, fine = shape === 7 ? .8 : 1
    outline.forEach(([x, y], i) => {
      const seed = chance(i, n)
      for (let j = steps - 1; j >= 0; j--) put([x * reach, y * reach, (seed - .5) * .4], j * .045, seed, (j ? .42 - .05 * j : .64) * fine, 0, main, .3, 3.5 + .9 * seed, a, b)
    })
  }
  for (const [i, s] of companions(n).entries()) {
    lift(s, s.colors[0], 10)
    ball(small ? 44 : 70, 3.3, .42, small ? 6 : 9, .5, s, .5, 2.7, s.colors, 5 + i)
  }
  const g = new T.BufferGeometry(), set = (name, list, size) => g.setAttribute(name, new T.Float32BufferAttribute(list, size))
  set('position', aim, 3); set('how', how, 4); set('shell', shell, 3); set('fate', fate, 2); set('first', first, 3); set('last', last, 3)
  return g
}

const vec = hex => { const c = new T.Color(hex).convertLinearToSRGB(); return `vec3(${[c.r, c.g, c.b].map(v => v.toFixed(3))})` }
export function sparkMaterial() {
  return new T.ShaderMaterial({
    uniforms: { age: { value: -9 }, px: { value: 300 } },
    // Laid over each other instead of added up: crowded sparks keep their colour and never burn out to white.
    transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `
attribute vec4 how;attribute vec3 shell,first,last;attribute vec2 fate;uniform float age,px;varying vec4 tone;varying float heat;
void main(){
  float lag=how.x,seed=how.y,size=how.z,h=age-shell.z,a=h-lag,sag=fate.x,life=fate.y,light=0.;
  vec3 at=vec3(shell.xy,0.),color=first;heat=0.;
  if(how.w>1.5){
    light=h<0.?0.:.5*exp(-h*6.5)+.13*exp(-h*1.1);
  }else if(how.w>.5){
    float u=(a+${RISE.toFixed(2)})/${RISE.toFixed(2)};
    at.y-=(13.+shell.y)*(1.-u)*(1.-u)+lag*lag*1.3;
    at.x+=.13*sin(u*21.+shell.z)*(1.-u)+(seed-.5)*lag*.9;
    light=u<0.||h>.02?0.:(1.-lag/.6)*(.45+.55*fract(seed*7.+age*13.));heat=1.-lag*2.;
  }else if(a>0.&&h<life){
    float part=h/life,fly=1.-exp(-2.05*a);
    at+=position*fly;
    at.y-=sag*(a*a/(1.+.32*a))*(1.+(seed-.4)*.9*smoothstep(1.2,3.,h));
    at.x+=.12*a*a*(seed-.5)*.6;
    color=mix(first,last,smoothstep(.2,.52,part));
    color=mix(color,${vec(EMBER)},min(.75,lag*.85));
    heat=(1.-smoothstep(.04,.3,part))*(1.-min(1.,lag*3.));
    light=(1.-smoothstep(.62,1.,part))*(lag>0.?.8*exp(-lag*1.5):1.);
    // Before they go out the stars crackle.
    float blink=pow(.5+.5*sin(age*(27.+13.*seed)+seed*71.),3.);
    light*=mix(1.,.12+1.35*blink,smoothstep(.5,.72,part));
    size*=1.-.35*part;
  }
  tone=vec4(color,min(1.,light));
  vec4 view=modelViewMatrix*vec4(at,1.);
  gl_Position=projectionMatrix*view;
  gl_PointSize=light>.004?max(1.7,size*px*projectionMatrix[1][1]/max(1.,-view.z)):0.;
  if(light<=.004)gl_Position=vec4(2.,2.,2.,1.);
}`,
    fragmentShader: `
varying vec4 tone;varying float heat;
void main(){
  float d=2.*length(gl_PointCoord-.5);if(d>1.)discard;
  float star=exp(-d*d*8.),glow=(1.-d)*(1.-d)*.42,a=tone.a*min(1.,star+glow);
  vec3 color=mix(tone.rgb,${vec(HOT)},star*heat*.6);
  gl_FragColor=vec4(color*a,a*.72);
}`,
  })
}
