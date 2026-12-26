// The town on the far side of the sea, north-east of the lighthouse: clear of the fireworks, of the
// moon and of the rising sun. By day it stands in the haze, painted with the colours of the sky;
// after dark its windows, the cars on the bridge and the lamps on the cables light up.
import { T } from './art.js'
import { richGeometry } from './rich.js'
import { bearing, townAt, bridge, cable, cableColor, slopeLamps } from './far-town-plan.js'

const shared = `uniform vec3 top,mid,low,hazeTint;uniform float night,dusk,haze,cloudiness,time,lamps;`
const vertexHaze = `float veil(){return clamp(haze*.96+cloudiness*.3,0.,1.);}`

export function farTown(scene, uniforms) {
  const own = { lamps: { value: 0 }, dots: { value: 800 }, cables: { value: new T.Color() }, eye: { value: new T.Vector3() }, ...uniforms }
  const root = new T.Group(), color = new T.Color()
  root.rotation.y = bearing - Math.PI / 2
  const body = new T.Mesh(richGeometry('far-town'), new T.ShaderMaterial({
    uniforms: own,
    vertexShader: `attribute vec3 color,finish;varying vec3 c,n;varying float lit,up,odd;
    void main(){c=pow(color,vec3(.4545));lit=finish.z;up=position.y;odd=fract(sin(dot(floor(position.xy*vec2(.9,.7)),vec2(12.99,78.23)))*4375.5);
      n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `${shared}varying vec3 c,n;varying float lit,up,odd;${vertexHaze}
    void main(){
      float sun=max(0.,dot(normalize(n),normalize(vec3(-.45,.62,.55))));
      vec3 day=c*(.60+.52*sun)*mix(vec3(1.),vec3(1.02,.80,.74),dusk);
      vec3 dark=c*vec3(.15,.20,.36)*(.7+.6*sun)+vec3(.02,.03,.065);
      vec3 col=mix(day,dark,night);
      // The air between: the same mist as the painted headlands.
      vec3 mist=mix(mix(low,mid,.53),mix(mid,top,.35),night);
      col=mix(col,mist,mix(.40,.30,night)+.20*exp(-max(up,0.)*.22));
      // The street lamps shine up the foot of every wall.
      col+=vec3(.42,.25,.11)*night*lamps*(exp(-max(up-.8,0.)*.42)*.72+exp(-max(up,0.)*.11)*.13);
      if(lit>.5){
        float awake=mix(1.,step(.16,odd),night)*(.90+.10*sin(time*(.5+odd)+odd*40.));
        col=mix(mix(col,vec3(.55,.68,.78),.5),min(c*1.12+.05,1.),clamp(lamps*1.05,0.,1.)*awake);
      }
      col=mix(col,hazeTint,veil());
      gl_FragColor=vec4(col,1.);
    }`,
  }))
  root.add(body)

  // Lamps. `run`: how far a car goes along the bridge, its speed; `kind` 1 blinks, 2 is on the cables.
  const at = [], paint = [], size = [], run = [], kind = []
  const lamp = (x, y, z, c, s, k = 0, move = 0) => { at.push(x, y, z); paint.push(...color.set(c).convertLinearToSRGB().toArray()); size.push(s); kind.push(k); run.push(move) }
  for (let i = 0; i < 27; i++) lamp(-64 + i * 3.95, 2.1, 2.2, i % 5 ? '#ffc071' : '#fff0cf', 2.3)
  for (const p of slopeLamps) lamp(...p, '#ffb765', 1.7)
  for (let i = 0; i <= 54; i++) { const x = bridge.x0 + (bridge.x1 - bridge.x0) * i / 54; lamp(x, cable(x), bridge.z + 1.3, '#ffffff', 1.45, 2) }
  for (let i = 0; i < 18; i++) lamp(bridge.x0 + (bridge.x1 - bridge.x0) * i / 18, bridge.deck + 1.1, bridge.z + 1.2, i % 2 ? '#ffe9bd' : '#ff6a4a', .95, 3, i % 2 ? 3.4 + i % 4 * .3 : -3.1 - i % 3 * .4)
  for (const [x, y, z] of [[bridge.t0, 20, 2.6], [bridge.t1, 20, 2.6], [-45.5, 23.6, -3], [-23.5, 22.6, -7], [-17.6, 32, -6], [-7, 26, -6], [-77, 13.8, 3], [-69.5, 13.8, 3], [-62, 13.8, 3]]) lamp(x, y, z, '#ff3b30', 1.9, 1)
  const lights = new T.BufferGeometry()
  for (const [n, list, k] of [['position', at, 3], ['paint', paint, 3], ['size', size, 1], ['kind', kind, 1], ['run', run, 1]]) lights.setAttribute(n, new T.Float32BufferAttribute(list, k))
  const glow = { uniforms: own, transparent: true, depthWrite: false, blending: T.AdditiveBlending }
  const lampset = new T.Points(lights, new T.ShaderMaterial({
    ...glow,
    vertexShader: `attribute vec3 paint;attribute float size,kind,run;uniform float time,dots;uniform vec3 cables;varying vec3 c;
    void main(){vec3 p=position;c=paint;
      if(kind>2.5)p.x=${bridge.x0.toFixed(1)}+mod(p.x-${bridge.x0.toFixed(1)}+time*run,${(bridge.x1 - bridge.x0).toFixed(1)});
      else if(kind>1.5)c=cables*(.86+.3*sin(p.x*.19-time*.9));
      else if(kind>.5)c*=smoothstep(.1,.6,sin(time*2.1+p.x*.02));
      vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=max(2.,size*2.6*projectionMatrix[1][1]*dots*.5/-v.z);}`,
    fragmentShader: `${shared}varying vec3 c;${vertexHaze}
    void main(){float r=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-r);gl_FragColor=vec4((c*a*a+vec3(.8)*c*smoothstep(.45,.1,r))*lamps*(1.-.9*veil()),1.);}`,
  }))
  // Their long reflections, which reach over the sea towards whoever looks, and the glow above the roofs.
  const spots = [], tones = [], ways = [], reach = [], index = []
  const streak = (x, w, long, c, k = 0) => {
    const i = spots.length / 3
    for (const [s, e] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { spots.push(x, .12, 4.5); ways.push(s, e, k); reach.push(w, long); tones.push(...color.set(c).convertLinearToSRGB().toArray()) }
    index.push(i, i + 2, i + 1, i, i + 3, i + 2)
  }
  for (let i = 0; i < 26; i++) streak(-62 + i * 4.1 + Math.sin(i * 5), .75 + .5 * Math.abs(Math.sin(i * 3)), 72 + 48 * Math.abs(Math.sin(i * 2.3)), ['#ffb765', '#ffd59a', '#ffc27a', '#cfe2ff'][i % 4])
  streak(-45.5, 1.3, 125, '#7ff0dc')
  for (let i = 0; i < 9; i++) streak(bridge.x0 + 8 + i * 8.4, 1.5, 84, '#ffffff', 1)
  streak(-14, 62, 34, '#ff9f5a', 2)
  streak(-18, 26, 46, '#ffb877', 2)
  const water = new T.BufferGeometry()
  for (const [n, list] of [['position', spots], ['paint', tones], ['way', ways]]) water.setAttribute(n, new T.Float32BufferAttribute(list, 3))
  water.setAttribute('reach', new T.Float32BufferAttribute(reach, 2))
  water.setIndex(index)
  const mirror = new T.Mesh(water, new T.ShaderMaterial({
    ...glow, side: T.DoubleSide,
    vertexShader: `attribute vec3 paint,way;attribute vec2 reach;uniform vec3 cables,eye;varying vec3 c,w;varying float far;
    void main(){c=paint;w=way;far=way.y*reach.y;vec3 p=position;
      if(way.z>1.5){p+=vec3(way.x*reach.x,far-1.,-17.);}
      else{if(way.z>.5)c=cables*.75;vec2 to=normalize(eye.xz-p.xz);p.xz+=to*far+vec2(-to.y,to.x)*way.x*reach.x*(1.-way.y*.25);}
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `${shared}varying vec3 c,w;varying float far;${vertexHaze}
    void main(){float a=(1.-w.x*w.x)*(1.-w.y)*(1.-w.y);
      if(w.z>1.5)a*=.26*(1.-w.x*w.x);else a*=(.62+.38*sin(far*2.3-time*1.7+c.r*9.)*sin(far*.71+time*.6));gl_FragColor=vec4(c*a*1.05*lamps*(1.-.9*veil()),1.);}`,
  }))
  // After the sea, which is drawn with the see-through things.
  lampset.renderOrder = mirror.renderOrder = 3
  root.add(lampset, mirror)
  scene.add(root)
  for (const m of root.children) { m.geometry.computeBoundingSphere(); m.castShadow = m.receiveShadow = false }
  mirror.geometry.boundingSphere.radius += 125

  return (camera, dark, season, ms, hidden) => {
    root.visible = !hidden && camera.y > -.4
    if (!root.visible) return
    const p = townAt(camera.x, camera.z)
    root.position.set(p.x, -.56, p.z)
    root.updateMatrixWorld()
    root.worldToLocal(own.eye.value.copy(camera))
    own.lamps.value = Math.max(0, Math.min(1, (dark - .3) / .5))
    own.dots.value = innerHeight * Math.min(2, devicePixelRatio)
    own.cables.value.set(cableColor(season, ms)).convertLinearToSRGB()
    lampset.visible = mirror.visible = own.lamps.value > .02
  }
}
