// The night sky as it stands over the harbour, for the dome of 天文堂 and for its telescope. The stars
// of the constellations, the planets and the Moon are where src/ephemeris.js puts them; the faint
// stars between them, the clouds of the Milky Way and the painted nebulae are drawn by hand.
import { T, canvas } from './art.js'
import { constellations, famous, tints } from './star-atlas.js'
import { moon, planet, planets, sun, turnTo, vector } from './ephemeris.js'
import { moonFace } from './moon-face.js'

const { sin, cos, PI, exp, max, min, hypot } = Math, rad = PI / 180
export const galilean = ['イオ', 'エウロパ', 'ガニメデ', 'カリスト']
// Where the four large moons of Jupiter are, in radii of the planet: west, and north. After the
// simple method of Meeus, good to a tenth of a radius or so.
export function jupiterMoons(ms) {
  const d = ms / 86400000 - 10957.5, s = a => sin(a * rad), V = 172.74 + .00111588 * d, M = 357.529 + .9856003 * d, N = 20.02 + .0830853 * d + .329 * s(V), J = 66.115 + .9025179 * d - .329 * s(V)
  const A = 1.915 * s(M) + .02 * s(2 * M), B = 5.555 * s(N) + .168 * s(2 * N), K = J + A - B, R = 1.00014 - .01671 * cos(M * rad) - .00014 * cos(2 * M * rad), r = 5.20872 - .25208 * cos(N * rad) - .00611 * cos(2 * N * rad)
  const far = Math.sqrt(r * r + R * R - 2 * r * R * cos(K * rad)), psi = Math.asin(R / far * s(K)) / rad, lam = 34.35 + .083091 * d + .329 * s(V) + B, De = 3.12 * s(lam + 42.8) - 2.22 * s(psi) * cos((lam + 22) * rad) - 1.3 * (r - far) / far * s(lam - 100.5), t = d - far / 173
  return [[163.8069, 203.4058646, 5.9057], [358.414, 101.2916335, 9.3966], [5.7176, 50.234518, 14.9883], [224.8092, 21.48798, 26.3627]].map(([a, b, far]) => { const u = a + b * t + psi - B; return { x: far * s(u), y: -far * cos(u * rad) * s(De), behind: cos(u * rad) < 0 } })
}

/* ------- what is painted once */
let milky, moonMap, brush = null
const lots = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647
const pole = vector(192.86, 27.13), heart = vector(266.4, -28.94)
const side = [pole[1] * heart[2] - pole[2] * heart[1], pole[2] * heart[0] - pole[0] * heart[2], pole[0] * heart[1] - pole[1] * heart[0]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
function milkyWay() {
  if (milky) return milky
  const w = 1024, h = 512, luck = lots(91), grid = new Float32Array(64 * 64).map(luck)
  const wave = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = (x - i) ** 2 * (3 - 2 * (x - i)), b = (y - j) ** 2 * (3 - 2 * (y - j)), g = (u, v) => grid[(v & 63) * 64 + (u & 63)]; return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b }
  const cloud = (x, y) => wave(x, y) * .52 + wave(x * 2 + 7, y * 2) * .28 + wave(x * 4, y * 4 + 3) * .14 + wave(x * 8, y * 8) * .06
  milky = canvas(w, h, c => {
    const data = c.createImageData(w, h), p = data.data
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = vector((i + .5) / w * 360, 90 - (j + .5) / h * 180), b = Math.asin(dot(v, pole)) / rad, l = Math.atan2(dot(v, side), dot(v, heart)) / rad, k = (j * w + i) * 4
      // Round the circle without a seam: the pattern is taken from two turns laid over each other.
      const t = Math.abs(l) / 180, u = l / 9 + 40, n = cloud(u, b / 6 + 20) * (1 - t) + cloud((l > 0 ? l - 360 : l) / 9 + 80, b / 6 + 20) * t
      const wide = 7 + 6 * exp(-((l / 38) ** 2)), warm = exp(-((l / 48) ** 2)), band = exp(-((b / wide) ** 2)) * (.42 + .75 * warm + .16 * exp(-(((l - 80) / 25) ** 2)))
      // The dark lanes along the middle.
      const lane = exp(-(((b + 1 - 3.4 * sin(l * .06)) / (2.1 + 2.4 * n)) ** 2)) * (l > -40 && l < 95 ? min(1, (l + 40) / 20, (95 - l) / 20) : 0) * .72
      const a = max(0, band * (.35 + 1.25 * (n - .18)) * (1 - lane)) + .035 * n
      p[k] = 255 * min(1, a * (.66 + .34 * warm)); p[k + 1] = 255 * min(1, a * (.67 + .10 * warm)); p[k + 2] = 255 * min(1, a * (.86 - .10 * warm)); p[k + 3] = 255
    }
    c.putImageData(data, 0, 0)
  })
  milky.colorSpace = T.NoColorSpace
  milky.generateMipmaps = false
  milky.minFilter = T.LinearFilter
  milky.wrapS = T.RepeatWrapping
  milky.needsUpdate = true
  return milky
}
export function moonTexture() {
  if (moonMap) return moonMap
  // Plain grey until the painting is done.
  const n = 640, blank = new Uint8ClampedArray(n * n * 4)
  for (let i = 0; i < blank.length; i += 4) blank.set([178, 127.5, 127.5, 255], i)
  brush = moonFace(n)
  moonMap = new T.DataTexture(blank, n, n, T.RGBAFormat)
  moonMap.flipY = true
  moonMap.magFilter = T.LinearFilter
  moonMap.minFilter = T.LinearMipmapLinearFilter
  moonMap.generateMipmaps = true
  moonMap.anisotropy = 4
  moonMap.needsUpdate = true
  return moonMap
}

// A few thousandths of a second of the painting in every picture. True when it is dry.
export function paintMoon(slice = 4) {
  if (!brush) return !!moonMap
  for (const end = performance.now() + slice; performance.now() < end;) {
    const { done, value } = brush.next()
    if (!done) continue
    moonMap.image.data = value
    moonMap.needsUpdate = true
    brush = null
    return true
  }
  return false
}

/* ------- the shaders */
// Seen from inside a ball: the night with its clouds of stars, hills and roofs at the rim; or, lit,
// the panels of the dome.
const heaven = (dome, back) => new T.ShaderMaterial({
  side: T.BackSide, transparent: dome, depthWrite: !dome,
  uniforms: { milky: { value: milkyWay() }, back, lit: { value: dome ? 1 : 0 }, strength: { value: 1 }, moonlight: { value: 0 } },
  vertexShader: 'varying vec3 at;void main(){at=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 at;uniform sampler2D milky;uniform mat3 back;uniform float lit,strength,moonlight;
    float lot(float a){return fract(sin(a*78.233)*43758.5);}
    void main(){
      vec3 d=normalize(at);float h=max(0.,d.y),turn=atan(d.x,-d.z)/6.2831853+.5;
      vec3 night=mix(vec3(.115,.150,.290),vec3(.022,.032,.095),pow(h,.42))+vec3(.05,.07,.12)*moonlight;
      vec3 e=back*d;
      night+=texture2D(milky,vec2(atan(e.y,e.x)/6.2831853,asin(clamp(e.z,-1.,1.))/3.14159265+.5)).rgb*.62*strength*(1.-.55*moonlight)*smoothstep(.0,.35,h);
      // Hills, the roofs of a small town and the light over it.
      float hill=.022+.016*sin(turn*31.)+.012*sin(turn*73.+1.)+.004*sin(turn*211.);
      float house=floor(turn*230.),inHouse=fract(turn*230.),tall=lot(house);
      float roof=step(.42,lot(floor(turn*17.)+3.))*(.012+.034*tall*tall)*step(.08,inHouse)*step(inHouse,.92);
      float rim=max(hill,roof+.012);
      night+=vec3(.20,.13,.07)*exp(-h*13.)*(.45+.55*lot(floor(turn*17.)+3.));
      vec3 land=vec3(.010,.013,.030);
      vec2 pane=vec2(fract(turn*230.*3.),fract(h*150.));
      float window=step(.0,roof-.016)*step(h,roof+.004)*step(.35,pane.x)*step(pane.x,.72)*step(.3,pane.y)*step(pane.y,.78)*step(.62,lot(house*3.+floor(inHouse*3.)+floor(h*150.)*7.));
      land+=vec3(1.,.72,.34)*window*.75;
      night=mix(land,night,smoothstep(rim-.0015,rim+.0015,h));
      ${dome ? `
      // Painted plaster over panels; the warm light comes up from the ring.
      vec2 seam=vec2(turn*20.,asin(h)/1.5707963*6.),near=abs(fract(seam)-.5),thin=fwidth(seam)*.9+.006;
      float line=max(smoothstep(.5-thin.x*1.4,.5-thin.x*.4,near.x)*step(h,.97),smoothstep(.5-thin.y*1.4,.5-thin.y*.4,near.y));
      vec3 wall=mix(vec3(.90,.70,.47),vec3(.235,.285,.50),smoothstep(-.05,.62,h));
      wall=mix(wall,wall*1.18+.02,.5+.5*sin(floor(seam.x)*2.4+floor(seam.y)*1.7)*.35)-line*.075;
      vec3 dusk=mix(vec3(.98,.46,.24),vec3(.20,.20,.46),smoothstep(0.,.55,h));
      float half_=lit*(1.-lit)*4.;
      vec3 c=mix(night,wall,smoothstep(.25,1.,lit));
      c=mix(c,dusk,half_*.62*(1.-smoothstep(.25,1.,lit)*.5));` : 'vec3 c=night;'}
      gl_FragColor=vec4(c,1.);
    }`,
})
const common = { transparent: true, depthWrite: false, blending: T.AdditiveBlending }
const seen = 'uniform vec3 up;uniform float show;float above(vec3 p){return smoothstep(.012,.075,dot(up,p))*show;}\n'
const points = shared => new T.ShaderMaterial({
  ...common, uniforms: shared,
  vertexShader: seen + `attribute float mag,home,luck;attribute vec3 tint;uniform float px,focus,time,near,calm;varying vec3 c;varying float a;
    void main(){
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      float b=6.2-mag,me=focus<0.?1.:abs(home-focus)<.5?1.35:.72;
      float size=(2.5+max(0.,b)*1.15+pow(max(0.,3.2-mag),1.4)*2.1)*near*(me>1.?1.15:1.);
      float low=1.-smoothstep(.0,.55,dot(up,position)),shake=1.-calm*(.10+.32*low)*(.5+.5*sin(time*(5.+luck*7.)+luck*60.));
      a=above(position)*clamp(.24+b*.17,.0,1.)*shake*me;c=tint;
      gl_PointSize=max(1.6,size*px);a*=min(1.,size*px/1.6);
      if(a<.004||mag>20.)gl_Position=vec4(2.,2.,2.,1.);
    }`,
  fragmentShader: `varying vec3 c;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
    float core=1.-smoothstep(.12,.42,r),mist=pow(1.-r,2.8)*.62;gl_FragColor=vec4((mix(c*c*1.12,vec3(1.),core*core*.62)*core+c*mist)*a,1.);}`,
})
const ribbon = 'uniform vec2 res;vec4 wide(vec3 p,vec3 q,float w){vec4 a=projectionMatrix*modelViewMatrix*vec4(p,1.),b=projectionMatrix*modelViewMatrix*vec4(q,1.);if(a.w<.001||b.w<.001)return vec4(2.,2.,2.,1.);vec2 d=(b.xy/b.w-a.xy/a.w)*res;d/=max(length(d),1e-5);a.xy+=vec2(-d.y,d.x)*w*2./res*a.w;return a;}\n'
const strings = shared => new T.ShaderMaterial({
  ...common, side: T.DoubleSide, uniforms: shared,
  vertexShader: seen + ribbon + `attribute vec3 other;attribute float edge,hem,home;uniform float px,focus,lines;varying float a,v;
    void main(){float me=focus<0.?.0:abs(home-focus)<.5?1.:-1.;gl_Position=wide(position,other,edge*(me>0.?1.7:1.25)*px);v=hem;
      a=above(position)*(me>0.?max(lines,.9):lines*(me<0.?.20:.46));if(a<.004)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader: 'varying float a,v;void main(){float s=1.-abs(v);gl_FragColor=vec4(vec3(.42,.62,.98)*a*smoothstep(0.,.8,s),1.);}',
})
const signs = (shared, map) => new T.ShaderMaterial({
  ...common, blending: T.NormalBlending, uniforms: { ...shared, map: { value: map } },
  vertexShader: seen + `attribute vec2 corner,cell;attribute float home,kind;uniform vec2 res;uniform float px,focus,names,near;varying vec2 at;varying float a;
    void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);float mine=focus>=0.&&abs(home-focus)<.5?1.:0.;
      // Names of constellations; of single stars only in the one that is looked at; of planets always.
      a=above(position)*(kind<.5?(mine>0.?0.:names*(focus>=0.?.34:.80)*smoothstep(.10,.24,dot(up,position))):kind<1.5?mine:kind<2.5?names:0.);
      if(p.w<.001||a<.01){gl_Position=vec4(2.,2.,2.,1.);return;}
      float s=(kind<.5?(mine>0.?1.2:1.):.82)*px;
      p.xy+=(vec2(corner.x*(kind<.5?84.:84.),corner.y*15.75)+(kind<.5?vec2(0.,-16.):vec2(91.,0.)))*s*2./res*p.w;gl_Position=p;at=cell;}`,
  fragmentShader: 'uniform sampler2D map;varying vec2 at;varying float a;void main(){vec4 c=texture2D(map,at);gl_FragColor=vec4(c.rgb,c.a*a);}',
})
// A ball in the light of the Sun: the Moon and every planet, one after another by `kind`.
const ball = map => new T.ShaderMaterial({
  ...common, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { map: { value: map }, kind: { value: 0 }, light: { value: new T.Vector3(0, 0, 1) }, open: { value: 0 }, spin: { value: 0 }, pad: { value: 1.06 }, show: { value: 1 } },
  vertexShader: 'varying vec2 at;uniform float pad;void main(){at=position.xy*pad;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 at;uniform sampler2D map;uniform float open,spin,show;uniform int kind;uniform vec3 light;
    float lot(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
    float wave(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(lot(i),lot(i+vec2(1,0)),f.x),mix(lot(i+vec2(0,1)),lot(i+1.),f.x),f.y);}
    float cloud(vec2 p){return wave(p)*.55+wave(p*2.1+3.)*.28+wave(p*4.3)*.17;}
    void main(){
      vec2 p=at;float squash=kind==5?.902:kind==4?.935:1.;p.y/=squash;
      float r=length(p),edge=fwidth(r)*1.2,z=sqrt(max(0.,1.-r*r));vec3 n=vec3(p,z),c=vec3(0.);float a=1.-smoothstep(1.-edge,1.,r);
      float sunny=dot(n,light);
      if(kind==0){
        vec4 m=texture2D(map,at*.5+.5);vec2 slope=(m.gb-.4980)*2.;vec3 b=normalize(n+vec3(-slope*1.05,0.));
        float s=max(0.,dot(b,light)),day=smoothstep(-.02,.10,sunny);
        // The Moon is dust: as bright at its rim as in its middle.
        c=vec3(1.,.975,.925)*m.r*(1.82*s/(s+z*.85+.14))*day+vec3(.030,.038,.060)*m.r;
      }else{
        float s=pow(max(0.,sunny),kind==2?.55:.72);
        // Tilt towards us, then along the parallels and the meridians.
        float ct=cos(open),st=sin(open),lat=asin(clamp(p.y*ct+z*st,-1.,1.)),lon=atan(p.x,z*ct-p.y*st)+spin;vec2 q=vec2(lon*2.4,lat*9.);
        if(kind==1)c=mix(vec3(.46,.42,.39),vec3(.76,.71,.65),cloud(vec2(lon,lat)*7.));
        else if(kind==2)c=vec3(1.,.95,.80)*(.93+.07*cloud(vec2(lon*1.2+lat*2.,lat*4.)));
        else if(kind==3){
          float sea=smoothstep(.46,.66,cloud(vec2(lon*1.9+4.,lat*2.6))+.10*sin(lat*3.-.6));
          c=mix(vec3(.93,.52,.28),vec3(.47,.27,.21),sea*.85);c=mix(c,vec3(.98,.70,.45),smoothstep(.62,.8,cloud(vec2(lon*2.,lat*3.+9.)))*.5);
          c=mix(c,vec3(.96,.96,.98),smoothstep(1.22,1.29,lat+.05*wave(vec2(lon*4.,1.)))+smoothstep(1.30,1.35,-lat));
        }else if(kind==4){
          float stir=(cloud(q*vec2(1.6,.8))-.5),y=lat+stir*.055,b=sin(y*13.+.6)*.5+.5;
          c=mix(vec3(.95,.90,.79),vec3(.80,.66,.50),smoothstep(.35,.85,b)*.55);
          c=mix(c,vec3(.62,.36,.22),(smoothstep(.085,.13,y)-smoothstep(.27,.33,y))*(.72+.5*stir));
          c=mix(c,vec3(.68,.43,.29),(smoothstep(-.36,-.30,y)-smoothstep(-.17,-.12,y))*(.74+.6*stir));
          c=mix(c,vec3(.58,.55,.56),smoothstep(.72,1.2,abs(lat))*.65);
          vec2 g=vec2(mod(lon-1.1+3.14159,6.28318)-3.14159,lat+.385)/vec2(.21,.105);float spot=length(g);
          c=mix(c,vec3(.96,.92,.84),(1.-smoothstep(1.,1.5,spot))*.6);c=mix(c,vec3(.83,.38,.22),1.-smoothstep(.72,1.,spot));
        }else if(kind==5){float b=sin(lat*15.)*.5+.5;c=mix(vec3(.93,.84,.63),vec3(.80,.68,.46),b*.42+.18*cloud(q));c=mix(c,vec3(.62,.60,.50),smoothstep(1.,1.5,abs(lat))*.6);}
        else if(kind==6)c=mix(vec3(.60,.86,.89),vec3(.80,.95,.95),smoothstep(-.4,1.2,lat));
        else c=mix(vec3(.22,.40,.88),vec3(.42,.62,.98),cloud(q*.6));
        c*=s*1.06;
        if(kind==5){
          // The rings lie in the plane of the equator.
          float so=sin(open),co=cos(open);so=abs(so)<.012?(so<0.?-.012:.012):so;
          float deep=-at.y*co/so,far=length(vec2(length(vec2(at.y,deep)),at.x));vec3 w=vec3(at,deep);
          float w1=fwidth(far),ringed=smoothstep(1.235-w1,1.235+w1,far)*(1.-smoothstep(2.27-w1,2.27+w1,far));
          float fine=.90+.12*(wave(vec2(far*30.,1.))-.5)*(1.-smoothstep(.006,.02,w1));
          float thick=far<1.525?.24:far<1.95?.95*fine:far<2.03?.05:.70*fine;thick*=1.-.8*(1.-smoothstep(.0,.012,abs(far-2.214)));
          vec3 ice=mix(vec3(.80,.70,.53),vec3(.96,.89,.74),smoothstep(1.5,1.8,far))*(far>2.02?.84:1.);
          // The shadow of the ball falls on them.
          float along=dot(w,light),miss=length(w-light*along);if(along<0.)ice*=.10+.90*smoothstep(.93,1.,miss);
          float k=ringed*thick,front=step(z,deep);
          if(front>.5||r>1.){c=mix(c*a,ice,k);a=max(a,k);if(r>1.){c=ice;a=max(1.-smoothstep(1.-edge,1.,r),k);}}
        }
      }
      gl_FragColor=vec4(c*a*show,min(1.,max(c.r,max(c.g,c.b))*1.6)*a*show);
    }`,
})

/* ------- soft pictures of what has no edges */
const gas = (c, s, seed, f) => {
  const luck = lots(seed), grid = new Float32Array(4096).map(luck), wave = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = (x - i) ** 2 * (3 - 2 * (x - i)), b = (y - j) ** 2 * (3 - 2 * (y - j)), g = (u, v) => grid[(v & 63) * 64 + (u & 63)]; return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b }
  const cloud = (x, y) => wave(x, y) * .5 + wave(x * 2.1 + 5, y * 2.1) * .26 + wave(x * 4.3, y * 4.3 + 9) * .15 + wave(x * 9, y * 9) * .09, data = c.createImageData(s, s)
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const x = (i + .5) / s * 2 - 1, y = (j + .5) / s * 2 - 1, u = cloud(x * 2.2 + 20, y * 2.2 + 20), v = cloud(x * 3.1 + 40, y * 3.1 + 10), [r, g, b] = f(x + (u - .5) * .55, y + (v - .5) * .55, cloud(x * 4 + 9 + u * 3, y * 4 + 30 + v * 3), max(0, 1 - hypot(x, y) ** 4)); data.data.set([r * 255, g * 255, b * 255, 255], (j * s + i) * 4) }
  c.putImageData(data, 0, 0)
}
export const clouds = {
  すばる: { ra: 56.75, dec: 24.12, wide: 2.1, paint: (c, s) => gas(c, s, 13, (x, y, n, rim) => {
    // Wisps round the brightest of them, most of all round Merope to the south.
    let k = 0
    for (const [u, v, r, much] of [[-.10, .01, .26, .55], [-.46, .06, .20, .40], [.45, .01, .22, .45], [.25, -.24, .22, .48], [.16, .20, .34, .80], [.39, -.33, .14, .28]]) k += much * exp(-(((x - u) ** 2 + (y - v) ** 2) / r / r))
    k *= (.10 + 1.15 * n) * rim * .80
    return [k * .34, k * .52, k * 1.0]
  }) },
  オリオン大星雲: { ra: 83.82, dec: -5.39, wide: 1.5, paint: (c, s) => {
    gas(c, s, 5, (x, y, n, rim) => {
      // A fan that opens to the south, brightest at the four young stars; a dark bay beside them.
      const r = hypot(x, y - .02), a = Math.atan2(y, x), fan = .5 + .5 * sin(a - .25), wing = exp(-((r / (.30 + .34 * fan)) ** 2)), heart_ = exp(-((r / .17) ** 2)), bay = 1 - .82 * exp(-(((x - .13) / .13) ** 2) - (((y + .17) / .10) ** 2)), small = exp(-((hypot(x - .03, y + .43) / .10) ** 2))
      const k = wing * (.30 + 1.15 * n) * bay * rim, f = small * (.4 + .8 * n)
      return [min(1, k * .86 + heart_ * .62 * bay + f * .50), min(1, k * .34 + heart_ * .78 * bay + f * .30), min(1, k * .56 + heart_ * .70 * bay + f * .52)]
    })
  } },
  アンドロメダ銀河: { ra: 10.68, dec: 41.27, wide: 3.2, paint: (c, s) => {
    c.translate(s / 2, s / 2); c.rotate(35 * rad); c.scale(.30, 1)
    for (const [r, col] of [[.47, 'rgba(120,135,190,.38)'], [.34, 'rgba(165,165,200,.40)'], [.20, 'rgba(230,205,170,.46)'], [.09, 'rgba(255,236,200,.9)']]) glow(c, 0, 0, r * s, col)
    c.globalCompositeOperation = 'destination-out'; c.lineWidth = .028 * s
    for (const [r, a] of [[.21, .34], [.30, .26], [.38, .2]]) { c.strokeStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.ellipse(.05 * s, 0, r * s * .94, r * s, 0, 1.7, 4.6); c.stroke() }
    c.globalCompositeOperation = 'source-over'; c.setTransform(1, 0, 0, 1, 0, 0); glow(c, .50 * s, .63 * s, .035 * s, 'rgba(240,225,200,.7)'); glow(c, .415 * s, .39 * s, .05 * s, 'rgba(210,205,205,.42)')
  } },
  '球状星団 M13': { ra: 250.42, dec: 36.46, wide: .42, paint: (c, s) => { glow(c, s / 2, s / 2, .40 * s, 'rgba(210,205,190,.36)'); glow(c, s / 2, s / 2, .17 * s, 'rgba(255,240,205,.72)'); const luck = lots(31); for (let i = 0; i < 620; i++) { const a = luck() * 7, r = .46 * s * luck() ** 2.1; c.fillStyle = `rgba(255,${225 + luck() * 30 | 0},${180 + luck() * 75 | 0},${.35 + .6 * luck()})`; const q = .5 + luck() * 1.2; c.beginPath(); c.arc(s / 2 + cos(a) * r, s / 2 + sin(a) * r, q, 0, 7); c.fill() } } },
  プレセペ星団: { ra: 130.1, dec: 19.67, wide: 1.9, paint: (c, s) => { glow(c, s / 2, s / 2, .4 * s, 'rgba(130,145,190,.20)'); const luck = lots(77); for (let i = 0; i < 58; i++) { const a = luck() * 7, r = .44 * s * luck() ** .8, q = .8 + 2 * luck() ** 2; glow(c, s / 2 + cos(a) * r, s / 2 + sin(a) * r, q * 2.3, `rgba(${215 + luck() * 40 | 0},225,255,.95)`) } } },
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r), [, body, a] = color.match(/^rgba\((.*),([\d.]+)\)$/)
  for (const [t, k] of [[0, 1], [.35, .55], [.7, .14], [1, 0]]) g.addColorStop(t, `rgba(${body},${a * k})`)
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}
// Stars too faint for the figures, but there: right ascension, declination, brightness, colour.
const extras = [
  [56.87, 24.11, 2.9], [57.29, 24.05, 3.6], [56.22, 24.11, 3.7], [56.46, 24.37, 3.9], [56.58, 23.95, 4.1], [56.30, 24.47, 4.3], [57.30, 24.14, 5.0], [56.20, 24.29, 5.4], [56.48, 24.55, 5.7],
  [83.816, -5.387, 6.3], [83.8186, -5.3897, 5.1], [83.821, -5.3877, 6.4], [83.8173, -5.3853, 6.9], [83.845, -5.416, 5], [83.858, -5.91, 2.8],
  [292.689, 27.965, 5.1, '#8fb8ff'],
]
const wanderer = { 水星: '#e8ddd0', 金星: '#fff8e2', 火星: '#ff9a66', 木星: '#fff0d2', 土星: '#f8e2ac', 天王星: '#a8e8ee', 海王星: '#7ba6ff' }

// `dome`: half width and height of the shell it is thrown on. Without it the sky is as far as it is.
export function starSky({ dome = null, faint = 2400, moonWide = 0 } = {}) {
  const group = new T.Group(), shell = new T.Group(), turning = new T.Group(), back = { value: new T.Matrix3() }, flat = new T.Matrix4()
  const shared = { up: { value: new T.Vector3(0, 1, 0) }, show: { value: 1 }, px: { value: 1 }, focus: { value: -1 }, time: { value: 0 }, near: { value: 1 }, calm: { value: dome ? .35 : 1 }, lines: { value: 1 }, names: { value: 1 }, res: { value: new T.Vector2(1, 1) } }
  if (dome) shell.scale.set(dome.r, dome.h, dome.r)
  const ceiling = heaven(!!dome, back), cover = new T.Mesh(new T.SphereGeometry(dome ? 1.004 : 5, 48, dome ? 14 : 24, 0, 2 * PI, 0, dome ? PI / 2 : PI), ceiling)
  shell.add(cover, turning)
  group.add(shell)

  // Every star in one draw.
  const list = [], luck = lots(4)
  constellations.forEach((c, i) => Object.entries(c.stars).forEach(([k, [ra, dec, mag]]) => list.push([vector(ra, dec), mag, tints[c.name + k] ?? ['#e6eeff', '#cfdfff', '#fff6e4', '#dbe7ff'][(i * 7 + k.charCodeAt(0)) % 4], i])))
  for (const [ra, dec, mag, tint] of extras) list.push([vector(ra, dec), mag, tint ?? '#cfe0ff', -9])
  for (let i = 0; i < faint; i++) {
    let v
    if (luck() < .5) {
      const l = luck() * 2 * PI, b = (luck() + luck() + luck() - 1.5) * .26
      v = [0, 1, 2].map(k => (heart[k] * cos(l) + side[k] * sin(l)) * cos(b) + pole[k] * sin(b))
    } else { const z = luck() * 2 - 1, a = luck() * 2 * PI, r = Math.sqrt(1 - z * z); v = [r * cos(a), r * sin(a), z] }
    list.push([v, 4.5 + 1.75 * Math.sqrt(luck()), ['#dfe8ff', '#cddcff', '#fff1dd', '#ffe0c0'][Math.floor(luck() ** 2 * 4)], -9])
  }
  const cloudOf = rows => {
    const geo = new T.BufferGeometry(), n = rows.length, set = (name, k, f) => geo.setAttribute(name, new T.BufferAttribute(Float32Array.from({ length: n * k }, (_, i) => f(rows[Math.floor(i / k)], i % k, Math.floor(i / k))), k)), c = new T.Color()
    set('position', 3, (r, k) => r[0][k]); set('mag', 1, r => r[1]); set('tint', 3, (r, k) => c.set(r[2]).getRGB({}, T.SRGBColorSpace)['rgb'[k]]); set('home', 1, r => r[3]); set('luck', 1, (r, k, i) => i * .618 % 1)
    const mesh = new T.Points(geo, points(shared))
    mesh.frustumCulled = false
    return mesh
  }
  const field = cloudOf(list), roam = cloudOf([...planets.map(n => [[1, 0, 0], 2, wanderer[n], -9]), ...galilean.map((_, i) => [[1, 0, 0], 99, ['#ffe9a8', '#f3ecdd', '#e5dcd0', '#cfc8c0'][i], -9])])
  // The figures: ribbons that stop a little before each star.
  const at = [], other = [], edge = [], hem = [], home = [], index = [], mix = (a, b, t) => { const v = a.map((x, i) => x + (b[i] - x) * t), n = hypot(...v); return v.map(x => x / n) }
  constellations.forEach((c, i) => { for (const [p, q] of c.lines) {
    const a = vector(...c.stars[p]), b = vector(...c.stars[q]), long = Math.acos(min(1, dot(a, b))) / rad, gap = min(.2, 1.1 / long), steps = max(1, Math.round(long / 4))
    for (let s = 0; s < steps; s++) {
      const u = mix(a, b, gap + (1 - 2 * gap) * s / steps), v = mix(a, b, gap + (1 - 2 * gap) * (s + 1) / steps), n = at.length / 3
      at.push(...u, ...u, ...v, ...v); other.push(...v, ...v, ...u, ...u); edge.push(1, -1, -1, 1); hem.push(1, -1, 1, -1); home.push(i, i, i, i); index.push(n, n + 1, n + 2, n + 1, n + 3, n + 2)
    }
  } })
  const web = new T.BufferGeometry()
  for (const [n, a, k] of [['position', at, 3], ['other', other, 3], ['edge', edge, 1], ['hem', hem, 1], ['home', home, 1]]) web.setAttribute(n, new T.BufferAttribute(new Float32Array(a), k))
  web.setIndex(index)
  const net = new T.Mesh(web, strings(shared))
  net.frustumCulled = false
  // Names, all on one sheet.
  const tags = [...constellations.map((c, i) => { const v = Object.values(c.stars).map(s => vector(s[0], s[1])).reduce((a, b) => a.map((x, k) => x + b[k]), [0, 0, 0]), n = hypot(...v); return [c.name, v.map(x => x / n), i, 0] }),
    ...Object.entries(famous).map(([k, name]) => { const i = constellations.findIndex(c => c.name === k.slice(0, -1)); return [name, vector(...constellations[i].stars[k.at(-1)]), i, 1] }), ...[...planets, '月'].map(n => [n, [1, 0, 0], -9, 2])]
  const cols = 6, rows = Math.ceil(tags.length / cols), sheet = canvas(cols * 256, rows * 48, c => {
    c.textBaseline = 'middle'
    c.lineJoin = 'round'
    tags.forEach(([text, , , kind], i) => {
      const x = i % cols * 256, y = Math.floor(i / cols) * 48 + 24
      c.font = (kind ? 'bold 27px ' : 'bold 30px ') + '"Yu Gothic",Meiryo,sans-serif'
      c.textAlign = kind ? 'left' : 'center'
      const u = kind ? x + 6 : x + 128
      c.strokeStyle = 'rgba(6,10,30,.72)'
      c.lineWidth = 7
      c.strokeText(text, u, y, 244)
      c.fillStyle = ['#bcd8ff', '#ffe7b8', '#ffd27a'][kind]
      c.fillText(text, u, y, 244)
    })
  }), names = new T.BufferGeometry()
  sheet.colorSpace = T.NoColorSpace
  const put = { position: [], corner: [], cell: [], home: [], kind: [] }, faces = []
  tags.forEach(([, v, i, kind], n) => { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { put.position.push(...v); put.corner.push(x, y); put.cell.push((n % cols + (x + 1) / 2) / cols, 1 - (Math.floor(n / cols) + (1 - y) / 2) / rows); put.home.push(i); put.kind.push(kind) } faces.push(n * 4, n * 4 + 1, n * 4 + 2, n * 4, n * 4 + 2, n * 4 + 3) })
  for (const [n, k] of [['position', 3], ['corner', 2], ['cell', 2], ['home', 1], ['kind', 1]]) names.setAttribute(n, new T.BufferAttribute(new Float32Array(put[n]), k))
  names.setIndex(faces)
  const words = new T.Mesh(names, signs(shared, sheet))
  words.frustumCulled = false
  // The Moon and, in the telescope, the planet that is looked at.
  const quad = new T.PlaneGeometry(2, 2), disc = new T.Mesh(quad, ball(moonTexture())), globe = dome ? null : new T.Mesh(quad, ball(moonTexture()))
  disc.frustumCulled = false
  turning.add(field, net, roam, disc, words)
  if (globe) { globe.frustumCulled = false; globe.visible = false; turning.add(globe) }
  const soft = {}
  if (!dome) for (const [name, { ra, dec, wide, paint }] of Object.entries(clouds)) {
    const map = canvas(384, 384, c => paint(c, 384)), m = new T.Mesh(quad, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }))
    place(m, vector(ra, dec), [0, 0, 1], wide / 2 * rad)
    soft[name] = m
    turning.add(m)
  }
  // Shooting stars: one ribbon, thrown again and again.
  const trail = new T.BufferGeometry(), long = 14, dash = { ...shared, from: { value: new T.Vector3(1, 0, 0) }, to: { value: new T.Vector3(0, 1, 0) }, gone: { value: 2 } }
  { const t = [], e = [], f = []; for (let i = 0; i <= long; i++) { t.push(i / long, i / long); e.push(1, -1); if (i < long) f.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) } trail.setAttribute('position', new T.BufferAttribute(new Float32Array(t.length * 3), 3)); trail.setAttribute('s', new T.BufferAttribute(new Float32Array(t), 1)); trail.setAttribute('edge', new T.BufferAttribute(new Float32Array(e), 1)); trail.setIndex(f) }
  const streak = new T.Mesh(trail, new T.ShaderMaterial({ ...common, side: T.DoubleSide, uniforms: dash,
    vertexShader: seen + ribbon + 'attribute float s,edge;uniform vec3 from,to;uniform float gone,px;varying float a,v;void main(){vec3 p=normalize(mix(from,to,s)),q=normalize(mix(from,to,s+.03));float head=gone*1.25,tail=clamp(1.-(head-s)/.5,0.,1.)*step(s,head);v=edge;gl_Position=wide(p,q,edge*(1.+3.6*tail)*px);a=above(p)*tail*tail*(1.-smoothstep(.75,1.15,gone));}',
    fragmentShader: 'varying float a,v;void main(){float s=1.-abs(v);gl_FragColor=vec4(mix(vec3(.6,.8,1.),vec3(1.,.98,.9),s)*a*s*1.5,1.);}' }))
  streak.frustumCulled = false
  streak.visible = false
  turning.add(streak)
  const order = dome ? 60 : 1
  ;[cover, ...Object.values(soft), field, net, roam, disc, ...(globe ? [globe] : []), streak, words].forEach((m, i) => { m.renderOrder = order + i })

  // A sheet at right angles to the line of sight, `north` upwards on it.
  function place(m, v, north, r) {
    const z = new T.Vector3(...v).negate(), y = new T.Vector3(...north).addScaledVector(z, -dot(north, z.toArray())).normalize(), x = new T.Vector3().crossVectors(y, z)
    m.matrixAutoUpdate = false
    m.matrix.makeBasis(x, y, z).scale(new T.Vector3(r, r, r)).setPosition(...v)
    m.matrixWorldNeedsUpdate = true
    return { x, y, z }
  }
  const poles = { 水星: [281, 61.4], 金星: [272.8, 67.2], 火星: [317.7, 52.9], 木星: [268.06, 64.5], 土星: [40.59, 83.54], 天王星: [257.3, -15.2], 海王星: [299.4, 43] }
  let when = 0, bodies = {}, chosen = null
  const local = (v, f) => new T.Vector3(dot(v, f.x.toArray()), dot(v, f.y.toArray()), dot(v, f.z.toArray()))
  function lay(name) {
    const b = bodies[name], v = vector(b.ra, b.dec)
    if (name === '月') {
      const s = sun(when), r = max(b.size, moonWide) / 2 * rad, f = place(disc, v, vector(270, 66.56), r * 1.06)
      disc.material.uniforms.light.value.copy(local(vector(s.ra, s.dec), f)).normalize()
      return f
    }
    const north = vector(...poles[name]), pad = name === '土星' ? 2.4 : 1.06, u = globe.material.uniforms, f = place(globe, v, north, b.size / 2 * rad * pad), s = sun(when), e = vector(s.ra, s.dec)
    u.kind.value = planets.indexOf(name) + 1
    u.pad.value = pad
    // From the planet to the Sun: to us, and on from us.
    u.light.value.copy(local(e.map((x, i) => x * s.far - v[i] * b.far), f)).normalize()
    u.open.value = Math.asin(-dot(north, v))
    u.spin.value = (when / 3600e3 / { 水星: 1407, 金星: 5832, 火星: 24.6229, 木星: 9.9259, 土星: 10.66, 天王星: 17.24, 海王星: 16.11 }[name] % 1) * 2 * PI
    return f
  }
  const api = {
    group, cover: ceiling, shared, streak, disc, globe, soft, get bodies() { return bodies }, get when() { return when },
    // Turns the sky to a moment; the planets move on only when it is another one.
    set(ms) {
      const t = turnTo(ms)
      flat.set(t[0], t[1], t[2], 0, t[3], t[4], t[5], 0, t[6], t[7], t[8], 0, 0, 0, 0, 1)
      turning.quaternion.setFromRotationMatrix(flat)
      shared.up.value.set(t[3], t[4], t[5])
      back.value.set(t[0], t[3], t[6], t[1], t[4], t[7], t[2], t[5], t[8])
      if (Math.abs(ms - when) < 60e3) return
      when = ms
      bodies = Object.fromEntries([...planets.map(n => [n, planet(n, ms)]), ['月', moon(ms)]])
      const { position, mag } = roam.geometry.attributes, tag = names.attributes.position, first = tags.length - 8
      ;[...planets, '月'].forEach((n, i) => {
        const v = vector(bodies[n].ra, bodies[n].dec)
        if (i < 7) { position.setXYZ(i, ...v); mag.setX(i, n === chosen ? 99 : bodies[n].mag) }
        for (let k = 0; k < 4; k++) tag.setXYZ((first + i) * 4 + k, ...v)
      })
      const j = bodies.木星, f = chosen === '木星' ? lay('木星') : null, v = vector(j.ra, j.dec)
      jupiterMoons(ms).forEach((m, i) => {
        const r = j.size / 2 * rad, hidden = m.behind && hypot(m.x, m.y) < 1
        // West is to the right of north here.
        if (f) position.setXYZ(7 + i, ...v.map((c, k) => c + (f.x.getComponent(k) * m.x + f.y.getComponent(k) * m.y) * r))
        mag.setX(7 + i, f && !hidden ? [3.4, 3.7, 3, 4][i] : 99)
      })
      position.needsUpdate = mag.needsUpdate = tag.needsUpdate = true
      lay('月')
      if (chosen && chosen !== '木星') lay(chosen)
      cover.material.uniforms.moonlight.value = bodies.月.lit * Math.max(0, Math.min(1, dot(vector(bodies.月.ra, bodies.月.dec), [t[3], t[4], t[5]]) * 2.5)) * (dome ? .45 : .7)
    },
    // The planet whose disc is wanted.
    choose(name) {
      const next = planets.includes(name) ? name : null
      if (next === chosen) return
      chosen = next
      if (globe) globe.visible = !!next
      const at = when
      when = 0
      if (at) api.set(at)
    },
    // How far over the ground a planet or the Moon stands: nought at the rim, one overhead.
    high(name) { const b = bodies[name]; return b ? dot(vector(b.ra, b.dec), shared.up.value.toArray()) : -1 },
    // Where something stands over the ground: east, up, south.
    aim(ra, dec, out = new T.Vector3()) { return out.set(...vector(ra, dec)).applyQuaternion(turning.quaternion) },
    // The same shooting star for everybody at the same second.
    meteor(seconds, radiant, every = 6) {
      const slot = Math.floor(seconds / every), r = lots(slot % 99991 * 37 + 11)
      for (let i = 0; i < 4; i++) r()
      const wait = r() * (every - 1.4), fast = .55 + .5 * r(), k = (seconds - slot * every - wait) / fast
      streak.visible = k > 0 && k < 1.2 && r() < .8
      dash.gone.value = k
      if (!streak.visible || streak.slot === slot) return
      streak.slot = slot
      const z = .25 + .7 * r(), a = r() * 2 * PI, h = Math.sqrt(1 - z * z), start = new T.Vector3(h * cos(a), z, h * sin(a)).applyQuaternion(turning.quaternion.clone().invert())
      const origin = radiant ? new T.Vector3(...vector(radiant.ra, radiant.dec)) : new T.Vector3(r() - .5, r() - .5, r() - .5).normalize(), way = start.clone().sub(origin.multiplyScalar(start.dot(origin))).normalize()
      dash.from.value.copy(start)
      dash.to.value.copy(start).addScaledVector(way, .14 + .24 * r())
    },
    tick(time, width, height, ratio = 1) {
      shared.time.value = time
      shared.res.value.set(width, height)
      shared.px.value = ratio
    },
    dispose() {
      group.removeFromParent()
      group.traverse(o => { if (!o.material) return; o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose() })
      sheet.dispose()
    },
  }
  return api
}
