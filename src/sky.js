import { lighthouse } from './landmarks.js'
import { lighthouseDeck } from './town.js'
import { windowLights } from './houses.js'
import { T, rand, half, TAU, flat, worldPlane } from './art.js'
const noise = `
 float hash(vec2 p){return fract(sin(dot(p,vec2(51.23,64.29)))*4392.113);}
 float noise(vec2 p){
  vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
  return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1,1)),b.x),b.y);
 }`
const vertexShader = `varying vec3 v;void main(){vec4 w=modelMatrix*vec4(position,1.);v=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`
export function atmosphere(scene, k) {
  const uniforms = {
    time: { value: 0 },
    cloudiness: { value: 0 },
    wind: { value: 0.12 },
    travel: { value: 0 },
    haze: { value: 0 },
    hazeTint: { value: new T.Color() },
    top: { value: null },
    low: { value: null },
    mid: { value: null },
    water: { value: null },
    night: { value: 1 },
    dusk: { value: 0 },
    rainbow: { value: 0 },
    summer: { value: 0 },
    meteor: { value: -1 },
    disc: { value: new T.Vector3() },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(225, 48, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader,
      fragmentShader: `
 uniform float cloudiness,wind,haze,travel;uniform vec3 hazeTint;varying vec3 v;uniform vec3 top,low,mid,disc;uniform float night,time,dusk;
 uniform float rainbow,summer,meteor;
 ${noise}
 void main(){
  vec3 dir=normalize(v-cameraPosition);float h=max(dir.y,0.);
  vec3 col=mix(low,mid,smoothstep(-.02,.25,h));
  col=mix(col,top,smoothstep(.10,.65,h));
  float r=distance(dir,disc);
  float radius=.032+.024*dusk;
  vec3 light=mix(vec3(1.,.55,.2),vec3(.45,.67,1.),night);
  col+=light*(.16*exp(-r*5.)+.37*exp(-r*17.));
  vec2 q=dir.xz/(h+.045);
  float cloud=noise(q*vec2(.49,1.84)+time*.0022+travel*.04)*.71+noise(q*vec2(.97,3.68))*.29;
  float streak=smoothstep(.53,.73,cloud)*smoothstep(.02,.08,h)*(1.-smoothstep(.22,.55,h));
  col=mix(col,mix(low,vec3(1.,.84,.79),.24),streak*(.38-.26*night));
  // Sunlit anvil above the sea, reusing the existing cloud noise.
  if(summer>0. && dir.x>.5 && h>.04) {
    vec2 uv=vec2(dir.z+.18+.045*sin(travel*.1),h-.115);
    float edge=min(length(uv*vec2(.45,1.))-.082,length(uv-vec2(.03,.083))-.108);
    edge=min(edge,length(uv-vec2(.13,.045))-.088);
    float cloudEdge=1.-smoothstep(-.014,.006,edge+.047*(cloud-.5));
    col=mix(col,mix(vec3(.77,.82,.94),vec3(1.),smoothstep(.02,.16,uv.y+cloud*.055)),cloudEdge*summer);
  }
  col=mix(col,vec3(1.,.968,.79),1.-smoothstep(radius-.0015,radius,r));
  // A broken, misty headland below the sun. Keep an opening towards the east.
  if(dir.x>0. && dir.y<.12) {
    float u=dir.z;
    float ridge=.054*noise(vec2(u*9.,3.))+.017*noise(vec2(u*36.,0.))-.037+.04*smoothstep(.12,.5,abs(u+.1));
    vec3 mist=mix(low,mid,.53);
    col=mix(col,mist,(1.-smoothstep(ridge,ridge+.002,dir.y))*.64*smoothstep(0.,.36,dir.x));
    float cape=ridge*.55-.026+.027*sin(u*13.);
    col=mix(col,mix(mid,top,.41),(1.-smoothstep(cape,cape+.002,dir.y))*.53*smoothstep(.14,.46,abs(u+.1))*smoothstep(0.,.36,dir.x));
  }
  vec2 p=dir.xz/(h+.36)*99.;
  float star=hash(floor(p));
  col+=smoothstep(.977,1.,star)*(1.-smoothstep(0.,.17,length(fract(p)-.5)))*smoothstep(.04,.23,h)*night;
  col=mix(col,hazeTint*(.74+.47*cloud),cloudiness*.92);
 col=mix(col,hazeTint,haze*(1.-smoothstep(.0,.29,h)));
  if(rainbow>0. && dir.z<0. && h>0.) {
    float band=(length(vec2(dir.x,dir.y+.12))-.34)*21.;
    vec3 arc=.65+.35*cos(6.283*(vec3(.0,.33,.66)+band*.76+.27));
    float fade=smoothstep(0.,.19,band)*(1.-smoothstep(.8,1.,band));
    col=mix(col,arc,.57*rainbow*fade*smoothstep(.0,.1,h));
  }
  if(meteor>=0. && meteor<1. && dir.z<0. && night>.2) {
    vec2 delta=dir.xy-vec2(-.34+.76*meteor,.308-.185*meteor);
    float tail=1.-smoothstep(.0002,.0029,abs(delta.y+.2434*delta.x));
    tail*=smoothstep(-.15,0.,delta.x)*(1.-smoothstep(.0,.004,delta.x));
    float head=1.-smoothstep(.001,.009,length(delta));
    col+=vec3(1.,.93,.71)*(head+.9*tail)*night*sin(3.14159*meteor);
  }
  gl_FragColor=vec4(col,1.);
 }`,
    }),
  )
  sky.renderOrder = -100
  scene.add(sky)
  const sea = worldPlane(
    scene,
    165,
    240,
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader: `
  uniform float cloudiness,wind,haze,travel;uniform vec3 hazeTint;varying vec3 v;uniform vec3 water,low,disc;uniform float time,night,dusk;
  ${noise}
  void main(){
   vec2 p=v.xz; float t=time*.88+travel;
   float edge=p.x-26.52+.23*sin(p.y*.84+t*.6)+.26*sin(p.y*1.42+t*.44)+.33*sin(t*1.27);
   float n=noise(p*vec2(3.1,.48)+vec2(t*.81,t*.1));
   float swell=sin(edge*5.+n*3.+t*1.7);
   float d=distance(cameraPosition,v);vec3 dir=normalize(v-cameraPosition);
   vec3 col=mix(water,mix(water,low,.54),smoothstep(14.,95.,d));
   col+=vec3(.05,.11,.14)*(n+(.2+.58*wind)*swell);
   col+=vec3(.02,.22,.19)*(1.-smoothstep(-1.,5.,edge));
   float ref=abs(dir.z-disc.z+(n-.5)*.14);
   float path=exp(-16.*ref)*smoothstep(.3,.95,dir.x);
   vec3 glint=mix(vec3(1.,.66,.27),vec3(.57,.8,1.),night);
   col+=glint*path*(.23+.29*dusk+smoothstep(.46,.88,n)*1.33);
   // Ripple the reflections under the shopfronts, ferry landing and wheel.
   if(p.x<53. && abs(p.y-8.)<26.){
     vec2 q=p+vec2((n-.5)*1.12,.16*swell);
     vec2 quay=(q-vec2(42.,11.))*vec2(.28,.21);
     vec2 shops=(q-vec2(41.8,-10.7))*vec2(.28,.29);
     vec2 wheel=(q-vec2(37.73,-1.))*vec2(.21,.28);
     float shimmer=(.23+smoothstep(.48,.88,n)*.8)*max(dusk,night);
     col+=shimmer*(vec3(1.,.61,.24)*(exp(-dot(quay,quay))+exp(-dot(shops,shops)))
       +mix(vec3(.95,.35,.43),vec3(.18,.81,1.),.5+.5*sin(q.y*2.))*exp(-dot(wheel,wheel)));
   }
   vec2 offset=p-vec2(55.,-26.4);
   float dist=length(offset);
   float ray=max(0.,dot(offset/max(.1,dist),vec2(cos(time*.5712),-sin(time*.5712))));
   col+=vec3(1.,.84,.48)*pow(ray,128.)*(1.-smoothstep(8.,34.,dist))*(.14+n*.45)*max(night,dusk);
   col+=vec3(.39,.61,.65)*smoothstep(.93,1.,swell)*smoothstep(.56,.83,n)*(.76-.52*night);
   // Keep surf seaward of the visible beach. Suppress it under the north
   // quay, the entrance and the L pier even at grazing camera angles.
   if (p.x<26.07+.19*sin(p.y*.94+t*.3)+.08*sin(p.y*2.33) || (p.x<=42. && ((p.y>=-25.9 && p.y<=13.2) ||
       (p.x>=30. && p.y>=13.2 && p.y<=16.) || (p.x>=36. && p.y>=16. && p.y<=28.)))) discard;
   if(edge<-.65)discard;
   col=mix(col,vec3(.81,.96,1.),.79*(1.-smoothstep(-.50,-.18,edge+n*.38)));
   col=mix(col,hazeTint,clamp(.23*cloudiness+smoothstep(5.,32.,d)*haze,0.,1.));
   gl_FragColor=vec4(col,1.);
  }`,
    }),
    102,
    -0.56,
    0,
  )
  const hemi = new T.HemisphereLight(0xb9d7ff, 0xdb9a9d, 1.35)
  const sun = new T.DirectionalLight(0xffc299, 2.2)
  sun.position.set(24, 32, 12)
  sun.castShadow = true
  sun.shadow.mapSize.set(3072, 3072)
  Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 61, bottom: -59, near: 0.5, far: 170 })
  sun.shadow.bias = -0.00023
  sun.shadow.normalBias = 0.026
  sun.shadow.camera.updateProjectionMatrix()
  scene.add(hemi, sun)
  // Night, sunset, daytime and dawn. Keep the palette in display space
  // for the custom sky/sea shaders and in linear space for Three's lights.
  const moods = [
    [
      '#090f38',
      '#293775',
      '#866399',
      '#0e3158',
      0x343360,
      0xb6c7ff,
      1.31,
      0xffc49d,
      1.55,
      1,
      0,
      0.217,
      -0.103,
      79,
      29,
      1,
      0.016,
    ],
    [
      '#463b8b',
      '#b95e91',
      '#ffad60',
      '#294371',
      0xaf728a,
      0xeddaff,
      1.65,
      0xffba71,
      2.24,
      0.2,
      1,
      0.107,
      -0.103,
      32,
      29,
      0.83,
      0.016,
    ],
    [
      '#2371cc',
      '#70bfee',
      '#ffe8c5',
      '#1389b3',
      0xafcada,
      0xfffcff,
      2,
      0xfff0d8,
      2.05,
      0,
      0,
      0.296,
      -0.103,
      79,
      -26,
      0.13,
      0.012,
    ],
    [
      '#425eaa',
      '#81bbdb',
      '#ffc6a6',
      '#377aaa',
      0xe4bab0,
      0xffe7ed,
      1.69,
      0xffc897,
      1.91,
      0.09,
      0.36,
      0.092,
      -0.211,
      26,
      -38,
      0.36,
      0.019,
    ],
  ].map(
    ([top, mid, low, water, fog, ambient, fill, light, key, night, dusk, alt, az, y, z, lamps, density]) => ({
      top: new T.Color(top).convertLinearToSRGB(),
      mid: new T.Color(mid).convertLinearToSRGB(),
      low: new T.Color(low).convertLinearToSRGB(),
      water: new T.Color(water).convertLinearToSRGB(),
      fog: new T.Color(fog),
      ambient: new T.Color(ambient),
      light: new T.Color(light),
      disc: new T.Vector3(1, alt, az).normalize(),
      direction: new T.Vector3(64, y, z),
      fill,
      key,
      night,
      dusk,
      lamps,
      density,
    }),
  )
  const state = {}
  const from = {}
  const fields = Object.keys(moods[0])
  for (const field of fields) {
    const value = moods[0][field]
    state[field] = value.clone?.() ?? value
    from[field] = value.clone?.() ?? value
  }
  scene.fog = new T.FogExp2()
  let target = moods[0],
    progress = 0,
    duration = 0,
    lastShadow = -1,
    dirty = true
  function set(i, seconds = 1.55) {
    // Snapshot the visible sky so rapid taps never jump to an old target.
    for (const field of fields) {
      const value = state[field]
      if (typeof value === 'number') from[field] = value
      else from[field].copy(value)
    }
    progress = 0
    duration = seconds
    target = moods[i]
    dirty = true
    lastShadow = -1
  }
  function daylight(dt) {
    if (!dirty) return false
    progress = duration ? Math.min(1, progress + dt / duration) : 1
    const mix = progress * progress * (3 - 2 * progress)
    for (const field of fields) {
      const a = from[field],
        b = target[field]
      if (typeof a === 'number') state[field] = a + (b - a) * mix
      else state[field].copy(a).lerp(b, mix)
    }
    for (const key of ['top', 'mid', 'low', 'water', 'disc', 'night', 'dusk'])
      uniforms[key].value = state[key]
    state.disc.normalize()
    scene.fog.color.copy(state.fog)
    scene.fog.density = state.density
    hemi.color.copy(state.ambient)
    hemi.intensity = state.fill
    sun.color.copy(state.light)
    sun.intensity = state.key
    k.outdoorLights(state.lamps)
    windowLights(state.lamps)
    dirty = progress < 1
    // Bound full 3072px shadow passes even on a long real-time fade.
    if (dirty && mix - lastShadow < 0.054) return false
    lastShadow = mix
    sun.position.copy(state.direction)
    sun.shadow.needsUpdate = true
    return true
  }
  // The higher viewpoint can see beyond the walkable town at both ends.
  for (const side of [-1, 1]) {
    const z = side < 0 ? -38 : 48
    for (let i = 0; i < 6; i++) {
      k.ball(14 - i * 7, -3.65, z + side * 6, 13, 5.55 + i % 3, 12, '#334858')
      k.ball(18 - i * 2, -2.55, z + side * (i * 4), 8, 3.92, 7.5, '#536272')
    }
  }
  // Distant silhouettes and individually lit windows. Clear the entire sea horizon.
  for (let i = 0; i < 56; i++) {
    let a = (TAU * i) / 56
    const x = Math.sin(a) * (75 + rand() * 19),
      z = Math.cos(a) * (75 + rand() * 20)
    if (x < 32 || Math.abs(z) > 44) k.ball(x, -5, z, 13 + rand() * 14, 6 + rand() * 6, 14, '#415376')
  }
  for (let i = 0; i < 64; i++) {
    const a = (TAU * i) / 64,
      dist = 67 + rand() * 19,
      x = Math.sin(a) * dist,
      z = Math.cos(a) * dist
    if (x > 17) continue
    k.group(x, -1, z, a + Math.PI, () => {
      const h = 5 + rand() * 10
      k.box(0, h / 2, 0, 4.6, h, 4.4, '#44516b')
      k.box(0, h + 0.43, 0, 2, 0.8, 1.5, '#36425d')
      for (let f = 1; f < h - 0.4; f += 1.18)
        for (let j = -1; j <= 1; j++) {
          if (rand() > 0.5) k.box(j * 1.22, f, 2.23, 0.68, 0.46, 0.02, rand() < 0.7 ? '!#ffc882' : '!#83b8d4')
        }
    })
  }
  // The ground floor and landing are part of the walkable coastline.
  k.group(lighthouseDeck.x, .18, lighthouseDeck.z, 0, () => {
    k.frame.scale(new T.Vector3(1.1, 1.12, 1.1))
    for (let i = 1; i < 5; i++)
      k.cyl(0, 1.4 + 1.7 * i, 0, 1.5 - i * .14, 1.71, i % 2 ? '#c84941' : '#fff1cf', 16, 1.36 - i * .14)
    for (const h of [3.4, 6.8]) k.box(-1.06, h, 0, 0.46, 0.68, 0.43, '#26364a')
    for (let i = 0; i < 20; i++)
      k.group(0, 0, 0, (i * TAU) / 20, () => {
        k.box(2.48, 9.72, 0, .049, .88, .049, '#293946')
        if (i % 4 === 0) k.box(.82, 9.98, 0, .083, 1.51, .083, '#293946')
        if (i % 2 === 0) k.beam([1.05,8.4,0],[2.34,9.1,0],.105,'#384455')
        k.group(0, 0, 0, TAU/40, () => {
          k.box(2.45, 9.73, 0, .041, .043, .79, '#435266')
          k.box(2.45, 10.16, 0, .081, .067, .8, '#d4a260')
        })
      })
    k.cyl(0, 11.8, 0, 0.064, 1.24, '#203341')
    k.ball(0, 12.45, 0, 0.13, 0.13, 0.13, '!#ffc069')
    k.cyl(0, 9.17, 0, 2.57, .22, '#384455', 40)
    k.cyl(0, 9.275, 0, 2.55, .05, '#bd8c58', 40)
    k.cyl(0, 9.96, 0, 0.82, 1.35, '!#fff69c')
    k.cyl(0, 11, 0, 1.45, 0.9, '#982e30', 12, 0.1)
    k.glow(0, 10, 0, 10)
  })
  for (const [x, z] of [
    [64, -47],
    [55, 3],
    [78, -5],
    [53, 26],
  ]) {
    k.group(x, 0, z, -half, () => {
      k.cyl(0, -0.43, 0, 0.77, 0.54, '#ab5041', 6, 1.15)
      k.box(0, 1, 0, 0.055, 3, 0.055, '#554442')
      k.box(0, 2.4, 0, 0.024, 1.9, 0.024, '#493c40')
      k.box(0.24, 3.24, 0, 0.46, 0.21, 0.025, k.flag)
      for (const side of [-1, 1]) {
        const shape = new T.Shape()
        shape.moveTo(0.065 * side, -0.06)
        shape.lineTo(1.26 * side, -0.06)
        shape.quadraticCurveTo(0.63 * side, 0.82, 0.065 * side, side > 0 ? 3.02 : 2.29)
        const geo = new T.ShapeGeometry(shape)
        // ShapeGeometry faces +Z. The viewer is on the west shore.
        k.add(geo, side > 0 ? '#fff3d8' : '#ffb066', 0, 0, 0, 1, 1, 1)
      }
    })
  }
  const sweep = lighthouse(k.root)
  const flight = gulls(scene)
  const overcast = new T.Color(0xb2c2cf),
    dark = new T.Color(0x28324a),
    tint = new T.Color()
  let profile = { cloud: 0, wind: 0.12, haze: 0 },
    season = '春'
  return {
    set,
    get night() {
      return state.night
    },
    get lamps() {
      return state.lamps
    },
    weather(value, currentSeason, rainbow = 0, meteor = -1) {
      uniforms.summer.value = currentSeason === '夏' ? (1 - state.night) * (1 - value.cloud) : 0
      uniforms.meteor.value = meteor
      uniforms.rainbow.value = rainbow
      profile = value
      season = currentSeason
      uniforms.cloudiness.value = value.cloud
      uniforms.wind.value = value.wind
      uniforms.haze.value = Math.min(1, value.haze * 15)
    },
    tick: (t, camera, elapsed, indoors, gallery = false) => {
      uniforms.time.value = t
      uniforms.travel.value += Math.min(elapsed, 1) * profile.wind
      sky.position.copy(camera.position)
      const changed = daylight(elapsed)
      const cloud = indoors ? 0 : profile.cloud
      tint.copy(overcast).lerp(dark, state.night)
      scene.fog.color.copy(state.fog).lerp(tint, cloud)
      scene.fog.density = gallery ? state.density * .38 + profile.haze * .7 :
        state.density + (indoors ? 0 : profile.haze)
      uniforms.hazeTint.value.copy(scene.fog.color).convertLinearToSRGB()
      sun.intensity = state.key * (1 - 0.74 * cloud) * (season === '夏' ? 1.12 : season === '冬' ? 0.87 : 1)
      hemi.intensity = state.fill * (1 - 0.11 * cloud)
      sweep(t, camera, gallery ? 0 : state.lamps, profile.haze)
      flight(t, profile.haze >= 0.02 ? 1 : state.night)
      return changed
    },
  }
}

// A single dynamic mesh for three distant gulls. The outer wing trails the
// shoulder on a downstroke. Most of the orbit is a shallow banking glide.
function gulls(scene) {
  const geometry = new T.BufferGeometry()
  const points = new T.BufferAttribute(new Float32Array(3 * 2 * 3 * 3 * 3), 3)
  points.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', points)
  geometry.boundingSphere = new T.Sphere(new T.Vector3(49, 14, -14), 20)
  const flock = new T.Mesh(geometry, flat('#3b324a', { side: T.DoubleSide }))
  scene.add(flock)
  return (t, night) => {
    flock.visible = night < 1
    if (!flock.visible) return
    let index = 0
    for (let i = 0; i < 3; i++) {
      const phase = t * 0.175 - i * 0.23 - 0.52
      const x = 49 + 14 * Math.sin(phase)
      const y = 13 + Math.sin(phase * 2) + [0, 1.1, -0.46][i]
      const z = -15 + 9 * Math.cos(phase) + i * 1.8
      const bearing = Math.atan2(-9 * Math.sin(phase), 14 * Math.cos(phase))
      const ux = Math.cos(bearing),
        uz = Math.sin(bearing)
      const flap = Math.max(0, Math.cos(phase * 3.1)) ** 4
      const beat = t * 6.1 + i
      for (const side of [-1, 1]) {
        const bank = 0.14 * side * Math.sin(phase)
        const elbow = 0.26 + flap * 0.24 * Math.sin(beat) + bank
        const tip = 0.06 + flap * 0.54 * Math.sin(beat - 0.55) + bank * 2
        const vertex = (forward, up, span) =>
          points.setXYZ(
            index++,
            x + ux * forward - uz * side * span,
            y + up,
            z + uz * forward + ux * side * span,
          )
        vertex(0.24, 0, 0)
        vertex(-0.24, 0, 0)
        vertex(0.09, elbow, 0.42)
        vertex(-0.24, 0, 0)
        vertex(-0.14, elbow, 0.42)
        vertex(0.09, elbow, 0.42)
        vertex(-0.14, elbow, 0.42)
        vertex(0.09, elbow, 0.42)
        vertex(-0.26, tip, 1.06)
      }
    }
    points.needsUpdate = true
  }
}
