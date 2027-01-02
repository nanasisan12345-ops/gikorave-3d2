import { moonAt } from './almanac.js'
import { skyline } from './skyline.js'
import { floodlit, lighthouse } from './landmarks.js'
import { lighthouseDeck } from './town.js'
import { T, Kit, TAU, flat, worldPlane, pools } from './art.js'
import { lightTown, nightfall } from './night-light.js'
import { water } from './sea-light.js'
import { farTown } from './far-town.js'
const noise = `
 float hash(vec2 p){return fract(sin(dot(p,vec2(51.23,64.29)))*4392.113);}
 float noise(vec2 p){
  vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
  return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1,1)),b.x),b.y);
 }`
const vertexShader = `varying vec3 v;void main(){vec4 w=modelMatrix*vec4(position,1.);v=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`
export function atmosphere(scene, k, models) {
  const uniforms = {
    waveTime:{value:0},detail:{value:1},murk:water.murk,thick:water.thick,
    time: { value: 0 }, phase:{value:Math.PI}, fire:{value:new T.Vector4()},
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
 uniform float rainbow,summer,meteor,phase;
 ${noise}
 void main(){
  vec3 dir=normalize(v-cameraPosition);float h=max(dir.y,0.);
  vec3 col=mix(low,mid,smoothstep(-.02,.25,h));
  col=mix(col,top,smoothstep(.10,.65,h));
  float r=distance(dir,disc);
  float radius=.032+.024*dusk,deep=smoothstep(.25,1.,night);
  vec3 light=mix(vec3(1.,.55,.2),vec3(.45,.67,1.),night);
  float moonGlow=.5-.5*cos(phase);
  col+=light*mix(1.,moonGlow,night)*(.16*exp(-r*5.)*(1.-.55*deep)+.37*exp(-r*17.));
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
  float cover=smoothstep(.57,.74,cloud)*smoothstep(.02,.14,h);
  vec3 tangent=normalize(cross(disc,vec3(0.,1.,0.)));
  float sunlit=dot(dir-disc,tangent)/radius*sin(phase)-sqrt(max(0.,1.-r*r/(radius*radius)))*cos(phase);
  float lit=mix(1.,smoothstep(-.04,.04,sunlit),night);
  float discMask=1.-smoothstep(radius-mix(.009,.0015,night),radius,r);
  col+=vec3(1.,.61,.23)*(1.-night)*(.27+.36*dusk)*exp(-abs(r-radius)*48.)*(1.-cover);
  col=mix(col,vec3(1.,.968,.79),lit*(1.-cover)*discMask);
  // A broken, misty headland below the sun. Keep an opening towards the east.
  if(dir.x>0. && dir.y<.12) {
    float u=dir.z;
    float ridge=.054*noise(vec2(u*9.,3.))+.017*noise(vec2(u*36.,0.))-.037+.04*smoothstep(.12,.5,abs(u+.1));
    vec3 mist=mix(low,mid,.53);
    col=mix(col,mist,(1.-smoothstep(ridge,ridge+.002,dir.y))*.64*smoothstep(0.,.36,dir.x));
    float cape=ridge*.55-.034+.031*sin(u*13.)+.023*noise(vec2(u*53.,2.));
    col+=.039*noise(vec2(u*46.,dir.y*16.))*(1.-smoothstep(.005,.052,dir.y));
    col=mix(col,mix(mid,top,.41),(1.-smoothstep(cape,cape+.002,dir.y))*.53*smoothstep(.14,.46,abs(u+.1))*smoothstep(0.,.36,dir.x));
  }
  vec2 p=dir.xz/(h+.36)*99.;
  float star=hash(floor(p));
  col+=(1.-discMask)*(1.-cover)*smoothstep(.962-.017*deep,1.-.015*deep,star)*(1.-smoothstep(0.,.17,length(fract(p)-.5)))*smoothstep(.04,.23,h)*night;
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
  col=mix(low,col,smoothstep(-.007,.014,dir.y));
  col=mix(col,hazeTint,haze*(1.-smoothstep(.0,.05,h)));
  gl_FragColor=vec4(col,1.);
 }`,
    }),
  )
  sky.renderOrder = -100
  scene.add(sky)
  const sea = worldPlane(
    scene,
    740,
    740,
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader: `
  uniform vec4 fire; uniform float phase,waveTime,detail;
  uniform float cloudiness,wind,haze,travel;uniform vec3 hazeTint;varying vec3 v;uniform vec3 water,low,mid,disc,murk;uniform float thick;uniform float time,night,dusk;
  ${noise}
  void main(){
   vec2 p=v.xz; float t=time*.88+travel;
   if(p.x < -20. && p.x > -32. && p.y>0. && p.y<16.) discard; // below the subway opening
   float shore=1.-smoothstep(0.,8.,max(-39.-p.y,p.y-124.));
   float beach=15.*smoothstep(78.,95.,p.y)*(1.-smoothstep(102.,126.,p.y))+26.28+6.33*smoothstep(16.5,28.,p.y)*(1.-smoothstep(40.8,52.,p.y))-.62*smoothstep(36.,49.,abs(p.y-5.))+.41*sin(.38*p.y)+.16*sin(.92*p.y);
   float wash=.38*sin(t*1.27+.22*p.y)+.18*sin(p.y*.84+t*.6)+.13*sin(p.y*1.42+t*.44);
   float edge=mix(21.,p.x-beach+wash,shore);
   float n=noise(p*vec2(3.1,.48)+vec2(t*.81,t*.1));
   float swell=sin(edge*5.+n*3.+t*1.7);
   float d=distance(cameraPosition,v);vec3 dir=normalize(v-cameraPosition);
   if(cameraPosition.y < -.6){
     // From below: the whole sky in one round window overhead, and the lagoon mirrored around it.
     vec2 lean=.17*vec2(noise(p*1.9+t)-.5,noise(p.yx*1.7-t*.8)-.5)+.07*vec2(sin(p.x*2.3+n*4.+t*1.6),cos(p.y*2.1-t*1.3+n*3.));
     float c=abs(dot(dir,normalize(vec3(lean.x,1.,lean.y))));
     float window=smoothstep(.60,.74,c);
     float glow=pow(max(0.,dot(dir,normalize(vec3(.34+lean.x,1.,.15+lean.y)))),24.);
     vec3 mirror=murk*(.92+.34*n)+vec3(.02,.09,.08)*(1.-night);
     vec3 above=mix(vec3(.50,.90,.97),vec3(.90,1.,1.),smoothstep(.72,.98,c))*(1.-.86*night);
     vec3 seen=mix(mirror,above,window)+vec3(.55,.5,.4)*glow*(1.-night);
     gl_FragColor=vec4(mix(murk,seen,exp(-d*d*thick*thick)),1.);
     return;
   }
   // The rule of the sea floor, as in swimming.js: a pale lagoon, then the drop into the blue.
   float seaward=max(0.,p.x-beach);
   float isle=length(p-vec2(55.,-26.4));
   float deep=min(min(.06+1.25*(1.-exp(-max(0.,edge-.7)*2.4))+max(0.,edge-.7)*.62,4.3+7.*smoothstep(15.,34.,seaward)),2.+max(0.,isle-6.)*1.44);
   deep=mix(11.3,deep,shore);
   float outer=max(max(smoothstep(62.,88.,p.x),smoothstep(104.,126.,p.y)*smoothstep(40.,56.,p.x)),1.-shore);
   float clear=1.-smoothstep(3.,10.,deep);
   vec3 col=mix(vec3(.62,.95,.88),vec3(.07,.80,.79),smoothstep(.15,3.4,deep));
   col=mix(col,vec3(.02,.53,.80),smoothstep(4.6,10.6,deep));
   col=mix(col,vec3(.015,.36,.70),max(outer,smoothstep(50.,84.,p.x)*.8));
   float mood=max(night,dusk*.62);
   col=mix(col,water*(1.+(1.1-.5*night)*clear)+vec3(0.,.035,.04)*clear,mood*.88);
   col+=vec3(.05,.11,.14)*(n-.35+(.2+.58*wind)*swell)*mix(1.,.42,clear);
   col*=1.-.33*cloudiness;
   float ref=abs(dir.z-disc.z+(n-.5)*.14);
   float path=exp(-16.*ref)*smoothstep(.3,.95,dir.x);
   vec3 glint=mix(vec3(1.,.66,.27),vec3(.57,.8,1.),night);
   col+=glint*path*mix(1.,.11+.89*(.5-.5*cos(phase)),night)*(.23+.29*dusk+smoothstep(.46,.88,n)*1.33);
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
   // The floodlit tower lies orange on the water round its island.
   col+=vec3(1.,.47,.04)*(.09+.5*smoothstep(.48,.88,n))*night*exp(-max(0.,dist-7.)*.2);
   float ray=max(0.,dot(offset/max(.1,dist),vec2(cos(time*.2244),-sin(time*.2244))));
   col+=vec3(1.,.84,.48)*pow(ray,128.)*(1.-smoothstep(8.,34.,dist))*(.14+n*.45)*max(night,dusk);
   col+=vec3(.39,.61,.65)*smoothstep(.93,1.,swell)*smoothstep(.56,.83,n)*(.76-.52*night)*mix(1.,.5,clear);
   // Seen flat, the surface gives back the sky; looked into, it is a pane over the sand.
   float flat_=1.-abs(dir.y);
   float sheen=.02+.98*pow(flat_,5.);
   col=mix(col,mix(mid,hazeTint,haze),sheen*.34*(1.-.5*night));
   // Keep surf seaward of the visible beach. Suppress it under the north
   // quay, the entrance and the L pier even at grazing camera angles.
   bool basin=p.x>32.02 && p.x<35.08 && p.y>9.02 && p.y<16.1;
   if ((shore>.01 && p.x<beach-.96) || (!basin && p.x<=42. && ((p.y>=-25.9 && p.y<=13.2) ||
       (p.x>=30. && p.y>=13.2 && p.y<=16.) || (p.x>=36. && p.y>=16. && p.y<=28.)))) discard;
   if(edge<-.22)discard;
   float crest=mod(p.x-32.+waveTime*3.4+.31*sin(p.y*.6)+n*.41,17.);
   float breaker=(1.-smoothstep(.15,1.06,abs(crest-.56)))*smoothstep(24.,31.,p.y)*(1.-smoothstep(42.+10.*detail,52.+22.*detail,p.x));
   col=mix(col,vec3(.8,.98,1.)*(1.-night*.51),breaker*(.48+.41*n));
   float foam=1.-smoothstep(.016,.18,abs(edge+.11-n*.22));
   col=mix(col,vec3(.85,.97,1.),foam*(.34+.31*n));
   if(fire.w>0.){
     vec2 toward=vec2(64.,11.)-cameraPosition.xz;
     float along=dot(p-cameraPosition.xz,toward)/max(1.,dot(toward,toward));
     float crossWave=length(p-cameraPosition.xz-toward*along);
     float path=1.-smoothstep(.1,2.4+5.2*along,crossWave+1.6*(n-.5));
     col+=fire.rgb*fire.w*(.26+1.7*smoothstep(.34,.8,n))*path*smoothstep(.08,.41,along)*(1.-smoothstep(.86,1.16,along));
   }
   col=mix(col,hazeTint,clamp(.23*cloudiness+smoothstep(5.,32.,d)*haze,0.,1.));
   float through=deep/sqrt(1.-(1.-dir.y*dir.y)*.565);
   float alpha=1.-exp(-through*(.092+.05*night+.03*dusk+.05*cloudiness));
   alpha=max(alpha+(1.-alpha)*sheen*.8,outer);
   alpha=mix(alpha,1.,smoothstep(34.,75.,d));
   alpha=max(alpha,max(foam,breaker)*.92)*smoothstep(-.22,-.09,edge);
   // The water carries on to the shore of the town across the bay (far-town.js).
   float over=smoothstep(.62,.84,dot(normalize(dir.xz),vec2(.545,-.839)))*(1.-haze);
   col=mix(col,mix(low,hazeTint,haze),smoothstep(mix(48.,105.,over),mix(166.,320.,over),d+9.*(n-.5)));
   gl_FragColor=vec4(col,alpha);
  }`,
    }),
    37,
    -0.56,
    0,
  )
  sea.material.transparent=true
  sea.material.depthWrite=false
  sea.material.side=T.DoubleSide
  sea.material.forceSinglePass=true
  sea.renderOrder=2
  const hemi = new T.HemisphereLight(0xb9d7ff, 0xdb9a9d, 1.35)
  const sun = new T.DirectionalLight(0xffc299, 2.2)
  sun.position.set(24, 32, 12)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -63, right: 63, top: 61, bottom: -59, near: 0.5, far: 170 })
  sun.shadow.bias = -0.00023
  sun.shadow.normalBias = 0.026
  sun.shadow.camera.updateProjectionMatrix()
  // Centred between the island pier and the school at the northern end.
  sun.target.position.set(0, 0, -12)
  sun.position.z -= 12
  scene.add(hemi, sun, sun.target)
  // Night, sunset, daytime and dawn. Keep the palette in display space
  // for the custom sky/sea shaders and in linear space for Three's lights.
  const moods = [
    [
      '#040a20',
      '#0a1840',
      '#122553',
      '#06193a',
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
    south = false,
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
    dirty = progress < 1
    // Bound full 3072px shadow passes even on a long real-time fade.
    if (dirty && mix - lastShadow < 0.054) return false
    lastShadow = mix
    sun.position.copy(state.direction).add(sun.target.position)
    sun.shadow.needsUpdate = true
    return true
  }
  const outskirts=skyline(k,models), across=farTown(scene,uniforms)
  // The ground floor and landing are part of the walkable coastline.
  k.group(lighthouseDeck.x, .18, lighthouseDeck.z, 0, () => {
    k.frame.scale(new T.Vector3(1.1, 1.12, 1.1))
    for (let i = 1; i < 5; i++)
      k.cyl(0, 1.4 + 1.7 * i, 0, 1.5 - i * .14, 1.71, floodlit(i % 2 ? '#c84941' : '#fff1cf'), 16, 1.36 - i * .14)
    for (const h of [3.4, 6.8]) k.box(-1.06, h, 0, 0.46, 0.68, 0.43, '#26364a')
    for (let i = 0; i < 20; i++)
      k.group(0, 0, 0, (i * TAU) / 20, () => {
        k.box(2.48, 9.72, 0, .049, .88, .049, '#293946')
        if (i % 4 === 0) k.box(.82, 9.98, 0, .083, 1.51, .083, '#293946')
        if (i % 2 === 0) k.beam([1.05,8.4,0],[2.34,9.1,0],.105,floodlit('#384455'))
        k.group(0, 0, 0, TAU/40, () => {
          k.box(2.45, 9.73, 0, .041, .043, .79, '#435266')
          k.box(2.45, 10.16, 0, .081, .067, .8, '#d4a260')
        })
      })
    k.cyl(0, 11.8, 0, 0.064, 1.24, '#203341')
    k.ball(0, 12.45, 0, 0.13, 0.13, 0.13, '!#ffc069')
    k.cyl(0, 9.17, 0, 2.57, .22, floodlit('#384455'), 40)
    k.cyl(0, 9.275, 0, 2.55, .05, '#bd8c58', 40)
    k.cyl(0, 9.96, 0, 0.82, 1.35, '!#fff69c')
    k.cyl(0, 11, 0, 1.45, 0.9, floodlit('#982e30'), 12, 0.1)
    k.glow(0, 10, 0, 10)
    // The orange air round the tower, and the lamps on the rim of the base that light it.
    for (const [y, size, o] of [[2.6, 7.5, .30], [5.6, 6.5, .30], [8, 6, .24]]) k.glow(0, y, 0, size, 0xff8a2c, o)
    for (let i = 0; i < 8; i++) k.group(0, 0, 0, (i + .5) * TAU / 8, () => {
      k.box(1.52, 2.42, 0, .13, .12, .24, '#26364a')
      k.box(1.50, 2.49, 0, .09, .03, .20, '!#ffcf86')
    })
    pools.push({ root: k.root, at: new T.Vector3(0, 4.4, 0).applyMatrix4(k.frame), w: 9, d: 9, color: 0xffa050, opacity: .85 })
  })
  const sweep = lighthouse(k.root)
  const flight = gulls(scene)
  const overcast = new T.Color(0xb2c2cf),
    dark = new T.Color(0x28324a),
    tint = new T.Color()
  // Out of doors the haze is as deep a blue as the sky; rooms keep the old one.
  const deep = new T.Color('#101f4a'), deepCloud = new T.Color('#111a33')
  let profile = { cloud: 0, wind: 0.12, haze: 0 },
    season = '春'
  return {
    set,
    fire:uniforms.fire.value,
    get night() {
      return state.night
    },
    get lamps() {
      return state.lamps
    },
    weather(value, currentSeason, rainbow = 0, meteor = -1) {
      uniforms.summer.value = currentSeason === '夏' ? (1 - state.night) * (1 - value.cloud) : 0
      uniforms.meteor.value = meteor
      // The sun makes it: none after dark, whatever the clouds do.
      uniforms.rainbow.value = rainbow * Math.max(0, 1 - 1.8 * state.night)
      profile = value
      season = currentSeason
      uniforms.cloudiness.value = value.cloud
      uniforms.wind.value = value.wind
      uniforms.haze.value = Math.min(1, value.haze * 15)
    },
    dome: sky,
    // The side of the shadow map. 0 leaves the shadows of the sun out.
    shadows(size) {
      sun.castShadow = size > 0
      if (size) sun.shadow.mapSize.set(size, size)
      sun.shadow.map?.dispose()
      sun.shadow.map = null
      sun.shadow.needsUpdate = dirty = true
    },
    tick: (t, camera, elapsed, indoors, gallery = false, ms=Date.now()) => {
      sea.visible=!indoors
      const minute=Math.floor(ms/60000)
      if(uniforms.phase.minute!==minute){uniforms.phase.value=moonAt(ms,uniforms.phase.value);uniforms.phase.minute=minute}
      uniforms.detail.value+=(Number(innerWidth>=540 && elapsed<.044)-uniforms.detail.value)*.05
      uniforms.waveTime.value=(ms/1000)%500
      uniforms.time.value = t
      uniforms.travel.value += Math.min(elapsed, 1) * profile.wind
      sky.position.copy(camera.position)
      // The shadows follow whoever goes down to the hotel, which lies beyond their usual reach.
      // Behind a window of the hotel ('window') they stay where they are.
    const there = indoors === 'window' ? south : !indoors && camera.position.z > (south ? 44 : 50)
      const moved = there !== south
      if (moved) {
        south = there
        sun.target.position.z = south ? 44 : -12
        sun.position.copy(state.direction).add(sun.target.position)
        sun.shadow.needsUpdate = true
      }
      const changed = daylight(elapsed) || moved
      const cloud = indoors ? 0 : profile.cloud
      const outdoors = indoors || camera.position.y < -1 ? 0 : 1, fall = Math.max(0, Math.min(1, (state.night - .25) / .75)), dim = outdoors * fall * fall * (3 - 2 * fall)
      if (outdoors) lightTown(k.root)
      nightfall(dim)
      tint.copy(overcast).lerp(dark, state.night).lerp(deepCloud, dim)
      scene.fog.color.copy(state.fog).lerp(deep, dim).lerp(tint, cloud)
      scene.fog.density = gallery ? state.density * .38 + profile.haze * .7 :
        state.density + (indoors ? 0 : profile.haze)
      uniforms.hazeTint.value.copy(scene.fog.color).convertLinearToSRGB()
      sun.intensity = state.key * (1 - 0.74 * cloud) * (season === '夏' ? 1.12 : season === '冬' ? 0.87 : 1)
      hemi.intensity = state.fill * (1 - 0.11 * cloud)
      sweep(t, camera, gallery ? 0 : state.lamps, profile.haze)
      outskirts(camera.position,state.lamps)
      across(camera.position,state.lamps,season,ms,indoors)
      flight(t, profile.haze >= 0.02 ? 1 : state.night)
      return changed
    },
  }
}

// Three gulls share one body mesh. Only their wingtips and elbows deform.
function gulls(scene) {
  const body=new T.Group(), k=new Kit(body)
  k.ball(0,0,0,.136,.137,.344,'#edf1f4')
  k.ball(0,.019,-.065,.145,.117,.244,'#acbccd')
  k.ball(0,.089,.25,.123,.123,.132,'#fffdf4')
  k.beam([0,.066,.34],[0,.047,.486],.052,'#ffaf3e')
  for(const s of [-1,1]) {
    k.ball(.102*s,.104,.301,.025,.025,.027,'#273749')
    k.box(.048*s,.031,-.361,.122,.029,.265,'#fff9f2',0,-s*.27)
  }
  k.finish()
  const birds=[body,body.clone(),body.clone()]
  for(const b of birds) {b.children.forEach(m=>m.castShadow=false);scene.add(b)}
  const geometry=new T.BufferGeometry()
  const points=new T.BufferAttribute(new Float32Array(3*2*8*3),3).setUsage(T.DynamicDrawUsage)
  const colors=[], indices=[]
  for(let wing=0;wing<6;wing++) {
    for(const c of [0xf4f7ff,0xffffff,0xb5c8d7,0xf5f7fc,0xd7e3ee,0xc2d2e1,0x293b55,0x314260])
      colors.push(...new T.Color(c).toArray())
    for(let i=0;i<6;i+=2){
      const j=wing*8+i
      indices.push(j,j+1,j+2,j+2,j+1,j+3)
    }
  }
  geometry.setAttribute('position',points)
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  const wings=new T.Mesh(geometry,flat(0xffffff,{vertexColors:true,side:T.DoubleSide}))
  wings.frustumCulled=false
  scene.add(wings)
  return (t,night)=>{
    wings.visible=night<1
    let j=0
    for(const [i,bird] of birds.entries()){
      bird.visible=wings.visible
      if(!bird.visible) continue
      // Different approach directions and altitude bands, clear of the lantern.
      const sign=i===1?-1:1, a=t*(.152+.019*i)*sign-i*1.33-.52
      const rx=13+2*i,rz=8+i
      bird.scale.setScalar([.77,1,.63][i])
      bird.position.set(49+rx*Math.sin(a),8.3+i*1.18+1.31*Math.sin(a*2),-9+rz*Math.cos(a)+i*1.1)
      bird.rotation.set(-.13*Math.cos(2*a)*sign,Math.atan2(sign*rx*Math.cos(a),-sign*rz*Math.sin(a)),.21*Math.sin(a),'YXZ')
      bird.updateMatrix()
      const flap=Math.max(0,Math.cos(3.1*a))**3, beat=t*9+i
      const elbow=.16+flap*.25*Math.sin(beat),tip=.043+flap*.59*Math.sin(beat-.55)
      const e=bird.matrix.elements
      for(const s of [-1,1]){
        const edge=(x,y,z)=>points.setXYZ(j++,e[12]+e[0]*s*x+e[4]*y+e[8]*z,
          e[13]+e[1]*s*x+e[5]*y+e[9]*z,e[14]+e[2]*s*x+e[6]*y+e[10]*z)
        edge(.077,.045,.117);edge(.077,.042,-.224)
        edge(.43,elbow,.143);edge(.43,elbow,-.149)
        edge(.79,.36*elbow+.64*tip,-.04);edge(.79,.36*elbow+.64*tip,-.215)
        edge(1.064,tip,-.25);edge(1.026,tip,-.288)
      }
    }
    points.needsUpdate=true
  }
}
