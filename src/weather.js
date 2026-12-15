import * as T from 'three'
import { plazaLampX } from './town.js'
import { currentSeason, weatherTypes, preferences, particles } from './climate.js'

// Circular, camera-local field, with world-space motion. One draw call for
// precipitation; the camera never drags nearby flakes along with it.
function falling() {
  const geo = new T.BufferGeometry()
  const seeds = new Float32Array(1800 * 3)
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random()
  geo.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const uniforms = {
    origin: { value: new T.Vector2() },
    t: { value: 0 },
    speed: { value: 0 },
    kind: { value: 0 },
    scale: { value: 1 },
    tint: { value: new T.Color() },
    opacity: { value: 0 },
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
   uniform vec2 origin;
   uniform float t,speed,kind,scale;
   varying float alpha,spin;
   void main(){
     float rain=1.-step(.5,kind);
     float leaf=step(1.5,kind);
     float phase=position.y*62.;
     float rate=(1.4+rain*13.-leaf*.48)*(.77+position.z*.45);
     float y=mod(position.y*17.-t*rate,17.)-1.;
     vec2 drift=vec2(-speed*3.2*t,t*speed*1.3);
     drift+=vec2(sin(t+phase),cos(t*.66+phase))*(1.-rain)*(.39+.61*leaf);
     vec2 xz=mod(position.xz*28.+drift-origin+14.,28.)-14.;
     alpha=(1.-smoothstep(9.,14.,length(xz)))*smoothstep(-.7,.16,y);
     xz+=origin;
     if(xz.x>-21.2&&xz.x< -16.25&&abs(xz.y+14.)<5.6&&y<5.6)alpha=0.;
     if(xz.x>14.&&xz.x<22.&&abs(xz.y-3.5)<4.&&y<4.5)alpha=0.;
     vec4 mv=viewMatrix*vec4(xz.x,y,xz.y,1.);
     alpha*=smoothstep(1.5,4.,-mv.z);
     gl_Position=projectionMatrix*mv;
     gl_PointSize=scale*clamp((rain*131.+leaf*55.+41.)/max(-mv.z,1.),2.,29.);
     spin=phase+t*(1.+position.x);
   }`,
    fragmentShader: `
   uniform float kind,opacity;
   uniform vec3 tint;
   varying float alpha,spin;
   void main(){
     vec2 p=gl_PointCoord-.5;
     if(kind<.5)p.x=(p.x+p.y*.14)*10.;
     else if(kind>1.5){
       p=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*p;
       p.x*=1.35+1.2*abs(cos(spin));
     }
     float a=1.-smoothstep(.26,.5,length(p));
     gl_FragColor=vec4(tint,a*opacity*alpha);
     #include <colorspace_fragment>
   }`,
  })
  const field = new T.Points(geo, mat)
  field.frustumCulled = false
  field.renderOrder = 1
  return { field, uniforms }
}

function pavement(material, weather) {
  const prepare = material.onBeforeCompile.bind(material)
  const program = 'paving-' + material.customProgramCacheKey()
  material.customProgramCacheKey = () => program
  material.onBeforeCompile = (shader, renderer) => {
    prepare(shader, renderer)
    shader.uniforms.surface = weather
    shader.vertexShader =
      'varying vec3 streetPos;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nstreetPos=(modelMatrix*vec4(transformed,1.)).xyz;',
      )
    shader.fragmentShader =
      `varying vec3 streetPos;
uniform vec3 surface;
float groundHash(vec2 p) {
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float groundNoise(vec2 p) {
 vec2 a=floor(p),b=smoothstep(0.,1.,fract(p));
 return mix(mix(groundHash(a),groundHash(a+vec2(1,0)),b.x),
 mix(groundHash(a+vec2(0,1)),groundHash(a+vec2(1,1)),b.x),b.y);
}
` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      if(surface.x+surface.y>.001){
        vec2 p=streetPos.xz;
        float noiseLevel=.54*groundNoise(p*.57)+.32*groundNoise(p*1.75)+.14*groundNoise(p*6.);
        float pool=smoothstep(.44,.6,noiseLevel);
        vec3 ray=normalize(streetPos-cameraPosition);
        float glint=pow(max(0.,1.-abs(ray.y)),3.);
        vec2 reflected=p+ray.xz*(3.4/max(.1,abs(ray.y)));
        reflected+=.7*(groundNoise(p*vec2(3.,24.))-.5);
        vec2 lamp=abs(reflected+vec2(0.,14.))-vec2(reflected.y < -14. ? ${plazaLampX.north} : ${plazaLampX.south},6.66);
        float glow=1./(1.+dot(lamp,lamp)*1.5);
        float fountain=1.-smoothstep(.25,2.,length(reflected+vec2(0.,14.)));
        vec3 light=glow*vec3(.94,.52,.21)+fountain*vec3(.12,.46,.75);
        outgoingLight=mix(outgoingLight,outgoingLight*.57+(.14+.86*pool)*(glint*vec3(.1,.16,.24)+light*(1.22-surface.z)),surface.x);
        vec3 snow=vec3(.65,.77,.91)*surface.z;
        outgoingLight=mix(outgoingLight,snow,surface.y*(.34+.59*smoothstep(.18,.74,noiseLevel)));
      }
      #include <opaque_fragment>`,
      )
  }
}

// Spring preserves the town's original mix of cherry blossom and green trees.
const foliage = {
  春: [
    '#17615b',
    '#488363',
    '#649558',
    '#205958',
    '#86a752',
    '#df7290',
    '#f191ab',
    '#faafbd',
    '#c15680',
    '#ffb6ae',
  ],
  夏: [
    '#155549',
    '#247551',
    '#448e4b',
    '#164c41',
    '#63ad5b',
    '#24775c',
    '#409954',
    '#63b751',
    '#328657',
    '#8dc553',
  ],
  秋: [
    '#91492c',
    '#ce702e',
    '#ebb649',
    '#a44225',
    '#ffc14b',
    '#ae3526',
    '#e95b31',
    '#ffa038',
    '#912039',
    '#f48034',
  ],
  冬: [
    '#355765',
    '#507278',
    '#71959a',
    '#31445d',
    '#acc2c2',
    '#6b8090',
    '#8ba1b5',
    '#aec5cd',
    '#53647a',
    '#d6e1e6',
  ],
}
const key = 'gikorave.climate.v1'
export function localClimate(root, kit, sky) {
  let saved
  try {
    saved = JSON.parse(localStorage.getItem(key))
  } catch {}
  const settings = preferences(saved)
  const { field, uniforms } = falling()
  root.add(field)
  const surface = { value: new T.Vector3() }
  root.traverse((o) => {
    if (o.material?.userData?.pavement) pavement(o.material, surface)
  })
  let season
  function apply(next = currentSeason(settings.season, Date.now())) {
    season = next
    const { weather, density } = settings
    const profile = weatherTypes[weather]
    const { effect, count } = particles(weather, season, density)
    sky.weather(profile, season)
    const flowers = {
      春: ['#ffd769', '#ff8792', '#ffb053'],
      夏: ['#fff779', '#e0495b', '#92cdff'],
      秋: ['#eb8038', '#fdcf46', '#ffac69'],
      冬: ['#ec3648', '#edfbff', '#a5dce8'],
    }
    kit.flowers.forEach((m, i) => m.color.set(flowers[season][i]))
    kit.trees.forEach((m, i) => m.color.set(foliage[season][i]))
    kit.wind.value = profile.wind
    field.visible = count > 0
    field.geometry.setDrawRange(0, count)
    uniforms.speed.value = profile.wind
    uniforms.kind.value = effect === 'rain' ? 0 : effect === 'snow' ? 1 : 2
    uniforms.tint.value.set(
      effect === 'rain'
        ? '#b4d8ff'
        : effect === 'snow'
          ? '#ffffff'
          : { 春: '#ffaaca', 夏: '#a6d765', 秋: '#ff903b', 冬: '#c5d6df' }[season],
    )
    uniforms.opacity.value = effect === 'rain' ? 0.46 : 0.88
    surface.value.set(weather === '雨' ? 1 : 0, weather === '雪' ? 1 : 0, 1)
  }
  apply()
  return {
    settings,
    get season() {
      return season
    },
    change(values) {
      Object.assign(settings, preferences({ ...settings, ...values }))
      try {
        localStorage.setItem(key, JSON.stringify(settings))
      } catch {}
      apply()
    },
    syncCalendar(now) {
      const next = currentSeason(settings.season, now)
      if (season !== next) apply(next)
    },
    tick(time, player, scale) {
      kit.windTime.value = time
      surface.value.z = 1 - 0.68 * sky.night
      if (!field.visible) return
      uniforms.origin.value.set(player.x, player.z)
      uniforms.scale.value = scale
      uniforms.t.value = time
    },
  }
}
