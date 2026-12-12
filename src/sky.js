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
    top: { value: null },
    low: { value: null },
    mid: { value: null },
    water: { value: null },
    night: { value: 1 },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(225, 48, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader,
      fragmentShader: `
 varying vec3 v;uniform vec3 top,low,mid;uniform float night,time;
 ${noise}
 void main(){
  vec3 dir=normalize(v-cameraPosition);float h=max(dir.y,0.);
  vec3 col=mix(low,mid,smoothstep(-.02,.25,h));
  col=mix(col,top,smoothstep(.10,.65,h));
  float moon=distance(dir,normalize(vec3(.92,.195,-.347)));
  col+=vec3(1.,.75,.45)*(.088*exp(-moon*5.)+.24*exp(-moon*21.));
  col=mix(col,vec3(1.,.951,.72),1.-smoothstep(.038,.04,moon));
  vec2 q=dir.xz/(h+.035);
  float cloud=noise(q*vec2(.74,2.3)+time*.008)*.72+noise(q*vec2(1.5,4.6))*.28;
  col=mix(col,mix(low,vec3(1.),.26),smoothstep(.62,.81,cloud)*.28*(1.-smoothstep(.18,.52,h)));
  vec2 p=dir.xz/(h+.36)*99.;
  float star=hash(floor(p));
  col+=smoothstep(.977,1.,star)*(1.-smoothstep(0.,.17,length(fract(p)-.5)))*smoothstep(.04,.23,h)*night;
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
  varying vec3 v;uniform vec3 water,low;uniform float time,night;
  ${noise}
  void main(){
   vec2 p=v.xz; float t=time;
   if(p.x>23.97&&((p.x<44.04&&abs(p.y-23.)<2.39)||(p.x>37.98&&p.x<44.04&&abs(p.y-23.)<5.34)))discard;
   float edge=p.x-25.45+.23*sin(p.y*.84+t*.6)+.26*sin(p.y*1.42+t*.44)+.33*sin(t*1.27);
   float n=noise(p*vec2(3.1,.48)+vec2(t*.81,t*.1));
   float swell=sin(edge*5.+n*3.+t*1.7);
   float d=distance(cameraPosition,v);vec3 dir=normalize(v-cameraPosition);
   vec3 col=mix(water,low*.88,smoothstep(14.,67.,d));
   col+=vec3(.05,.11,.14)*(n+.27*swell);
   col+=vec3(.02,.22,.19)*(1.-smoothstep(-1.,5.,edge));
   float ref=abs(dir.z+.38+(n-.5)*.27);
   col+=vec3(1.,.69,.4)*smoothstep(.49,.88,n)*exp(-12.*ref)*1.6;
   col+=vec3(.33,.61,.65)*smoothstep(.9,1.,swell)*smoothstep(.54,.88,n);
   if(edge<-.65)discard;
   col=mix(col,vec3(.81,.96,1.),.79*(1.-smoothstep(-.50,-.18,edge+n*.38)));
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
  const moods = [
    ['#0e1549', '#333775', '#996061', '#0e3158', 0x343360, 0xb6c7ff, 1.31, 0xffc49d, 1.55, 1],
    ['#423781', '#bc659d', '#ffbf78', '#294371', 0xaf728a, 0xeddaff, 1.65, 0xffba71, 2.24, 0.2],
    ['#2371cc', '#70bfee', '#ffe8c5', '#1389b3', 0xafcada, 0xfffcff, 2.0, 0xfff0d8, 2.05, 0],
  ]
  function set(i) {
    const a = moods[i]
    for (const [j, key] of ['top', 'mid', 'low', 'water'].entries())
      uniforms[key].value = new T.Color(a[j]).convertLinearToSRGB()
    uniforms.night.value = a[9]
    scene.fog = new T.FogExp2(a[4], i === 2 ? 0.012 : 0.016)
    hemi.color.set(a[5])
    hemi.intensity = a[6]
    sun.color.set(a[7])
    sun.intensity = a[8]
    sun.position.set(64, i === 1 ? 32 : 79, i === 2 ? -26 : 29)
    sun.shadow.needsUpdate = true
  }
  set(0)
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
  // Lighthouse, rocky islet, sails.
  k.group(52, 0, -12, 0, () => {
    for (let n = 0; n < 25; n++)
      k.ball(rand() * 9 - 4.5, -0.7, rand() * 7 - 3.5, 2, rand() * 2 + 0.5, 2, '#526073')
    for (let i = 0; i < 5; i++)
      k.cyl(0, 1.4 + 1.7 * i, 0, 1.5 - i * 0.14, 1.71, i % 2 ? '#c84941' : '#fff1cf', 16, 1.36 - i * 0.14)
    k.cyl(0, 9.15, 0, 1.44, 0.3, '#384455')
    k.cyl(0, 9.96, 0, 0.82, 1.35, '!#fff69c')
    k.cyl(0, 11, 0, 1.45, 0.9, '#982e30', 12, 0.1)
    k.glow(0, 10, 0, 10)
  })
  for (const [x, z] of [
    [35, -6],
    [44, 9],
    [65, -5],
    [56, 18],
  ]) {
    k.group(x, 0, z, half, () => {
      k.cyl(0, -0.43, 0, 0.77, 0.54, '#ab5041', 6, 1.15)
      k.box(0, 1, 0, 0.055, 3, 0.055, '#554442')
      for (let j = 0; j < 11; j++)
        k.box(0.5 - j * 0.042, 0.02 + j * 0.21, 0, 1 - j * 0.084, 0.22, 0.05, '#fff4d5')
    })
  }
  return {
    set,
    tick: (t, camera) => {
      uniforms.time.value = t
      sky.position.copy(camera.position)
    },
  }
}
