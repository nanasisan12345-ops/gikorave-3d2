// The light of clear water: the net of sunlight on the sand, red that is lost with depth, and the
// blue that closes the view. The surface, the sea floor, the coral and the fish all share it.
import { T, canvas } from './art.js'
import { richMaterial } from './rich.js'

export const water = {
  clock: { value: 0 }, dark: { value: 0 },
  // The colour of the distance (as the screen shows it) and how soon it closes in.
  murk: { value: new T.Color() }, thick: { value: .02 },
}
const lagoon = new T.Color('#4fd3dd'), open = new T.Color('#0f78bd'), late = new T.Color('#062038'), far = new T.Color()
export function murk(depth, night, fog) {
  far.copy(lagoon).lerp(open, depth).lerp(late, night * .86)
  water.thick.value = .0185 + depth * .0085 + night * .006
  water.murk.value.copy(far).convertLinearToSRGB()
  if (fog) {
    fog.color.copy(far)
    fog.density = water.thick.value
  }
}

export const netOfLight = `
 float seaRidge(vec2 p,float t){return max(0.,1.-abs(sin(p.x+.8*cos(p.y+t))+cos(p.y+.8*cos(p.x-t)))*.6);}
 float caustic(vec2 p,float t){
  float a=seaRidge(p,t),b=seaRidge(mat2(.8,.6,-.6,.8)*p*1.37+4.,-t*.83);
  a*=a;b*=b;return .75*a*a*a+.5*b*b*b+.7*a*b;
 }`
const under = `
 uniform float seaClock,seaDark;varying vec3 vSea;${netOfLight}
 vec3 underwater(vec3 c,float up){
  float deep=max(0.,-.56-vSea.y),away=distance(vSea,cameraPosition);
  if(deep<=0.)return c;
  float above=smoothstep(-.62,-.5,cameraPosition.y);
  float net=caustic(vSea.xz*1.55,seaClock*.9)*exp(-deep*.13)*smoothstep(0.,.35,deep)*max(0.,up)*(1.-seaDark)*exp(-away*.03);
  c*=(.86+.74*net)*mix(vec3(1.),vec3(.40,.66,.86),seaDark);
  return c*exp(-mix(vec3(.105,.026,.014)*(deep*.55+away*.12),vec3(.2,.028,.018)*deep*1.35,above));
 }`
// Adds the light of the water to a material that has a `transformed` corner.
export function submerge(m, name, { head = '', bend = '' } = {}) {
  const before = m.onBeforeCompile
  m.onBeforeCompile = shader => {
    before?.call(m, shader)
    shader.uniforms.seaClock = water.clock
    shader.uniforms.seaDark = water.dark
    shader.vertexShader = 'uniform float seaClock;varying vec3 vSea;' + head + '\n' + shader.vertexShader.replace('#include <project_vertex>', bend + `
     vec4 seaAt=vec4(transformed,1.);
     #ifdef USE_INSTANCING
      seaAt=instanceMatrix*seaAt;
     #endif
     vSea=(modelMatrix*seaAt).xyz;
     #include <project_vertex>`)
    shader.fragmentShader = under + '\n' + shader.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight=underwater(outgoingLight,dot(normalize(normal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz));\n#include <opaque_fragment>')
  }
  m.customProgramCacheKey = () => 'sea-' + name
  return m
}

// What wet scales reflect: a bright round of sky above, pale sand below.
let around
const lagoonLight = () => around ??= Object.assign(canvas(128, 64, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h)
  for (const [y, s] of [[0, '#ffffff'], [.22, '#c9f6ff'], [.38, '#4bb9d6'], [.55, '#2b86ad'], [.75, '#4c9a9e'], [1, '#9fb79c']]) g.addColorStop(y, s)
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
}, true), { mapping: T.EquirectangularReflectionMapping })

const moves = {
  // Nose at -x: the stroke grows towards the tail.
  fish: 'float s=beat-position.x*4.2;float k=max(0.,position.x+.22);transformed.z+=sin(s)*(.012+.21*k*k);transformed.z+=sin(beat*.9+position.y*5.)*.012*smoothstep(.06,.14,abs(position.z));',
  wing: 'float w=abs(position.z);transformed.y+=.62*sin(beat-w*1.9)*pow(max(0.,w-.13),1.45);transformed.x+=.1*cos(beat-w*1.9)*pow(max(0.,w-.13),1.4);',
  flipper: 'float w=abs(position.z);float f=smoothstep(.27,.72,w);transformed.y+=.34*sin(beat-w*1.4)*f*step(position.x,.12)+.06*sin(beat+1.)*f*step(.12,position.x);transformed.x+=.12*cos(beat-w)*f*step(position.x,.12);',
  sway: 'float h=max(0.,position.y);transformed.x+=.10*h*h*sin(beat+position.x*2.+position.z*3.);transformed.z+=.08*h*h*cos(beat*.83+position.z*2.);',
  still: '',
  rock: '',
}
// Bare rock is painted by whatever crept over it: rose crusts, weed and pale sand in the hollows.
const crust = `
 float rockHash(vec3 p){return fract(sin(dot(p,vec3(51.23,64.29,37.71)))*4392.113);}
 float rockNoise(vec3 p){
  vec3 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);vec2 o=vec2(0.,1.);
  return mix(mix(mix(rockHash(a),rockHash(a+o.yxx),b.x),mix(rockHash(a+o.xyx),rockHash(a+o.yyx),b.x),b.y),
   mix(mix(rockHash(a+o.xxy),rockHash(a+o.yxy),b.x),mix(rockHash(a+o.xyy),rockHash(a+o.yyy),b.x),b.y),b.z);
 }`
export function wet(move) {
  const m = submerge(richMaterial({ fog: true, envMap: lagoonLight(), envMapIntensity: .62 }), move, { head: 'attribute float beat;', bend: moves[move] })
  if (move !== 'rock') return m
  const before = m.onBeforeCompile
  m.onBeforeCompile = shader => {
    before.call(m, shader)
    shader.fragmentShader = crust + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
     if(vFinish.y>.79){
      float big=rockNoise(vSea*1.15),mid=rockNoise(vSea*3.1+5.),fine=rockNoise(vSea*10.);
      vec3 c=mix(vec3(.24,.19,.14),vec3(.42,.35,.26),mid);
      c=mix(c,vec3(.50,.23,.29),smoothstep(.56,.68,big+.25*(mid-.5))*.85);
      c=mix(c,vec3(.19,.26,.10),smoothstep(.58,.70,1.-big+.3*(mid-.5))*.85);
      c=mix(c,vec3(.80,.62,.36),smoothstep(.70,.78,mid)*smoothstep(.4,.6,fine)*.8);
      diffuseColor.rgb*=c/vec3(.27,.20,.13)*(.55+.75*fine);
     }else if(abs(vFinish.y-.647)<.004&&distance(vSea,cameraPosition)<16.){
      // The plate of a table coral: thousands of short tips with shade between them.
      vec2 p=vSea.xz*30.+.35*sin(vSea.zx*9.),a=floor(p),b=fract(p)-.5;
      vec2 off=.45*vec2(rockHash(vec3(a,1.))-.5,rockHash(vec3(a,2.))-.5);
      float tip=smoothstep(.46,.12,length(b-off));
      diffuseColor.rgb*=mix(1.,mix(.66,1.34,tip),smoothstep(12.,4.,distance(vSea,cameraPosition)))*(.82+.36*rockNoise(vSea*2.3));
     }`)
  }
  return m
}
