// The hotel by the sea on the southern headland, from outside: the house, its garden and its water.
// The models and the light of their lamps come from tools/blender/hotel.py, every place from hotel-plan.js.
import { T, Kit, half, label, pools } from './art.js'
import { richGeometry, richMaterial, richUnion } from './rich.js'
import { keen, townLit } from './night-light.js'
import { outdoors } from './bicycle-model.js'
import { chance } from './woods.js'
import { height } from './town.js'
import { hotelNight } from './hotel-night.js'
import { poolWater } from './hotel-pool.js'
import { areas, arrival, away, benches, cabanas, deckLevel, edge, facing, fire, floor, front, land, lampPosts, loungers, mirror, over, palms, plan, planted, pool, port, portPoint, round, row, site, slopes, toHouse, toTown, tower, walk, wayLamps } from './hotel-plan.js'
import { exits } from './hotel-ground-plan.js'
import { arrivals } from './hotel-hall.js'
import { balcony, bow, brim, side } from './hotel-stay-plan.js'
import { stayCut } from './hotel-finish.js'

const { sin, cos, PI, hypot, min, max, abs } = Math
// From here on the simple model stands for the house.
const near = 60

// Whoever is in a guest room sees the rest of the house round about it, but not that room a second time.
// cell: the corner of its frame in the house, and 1 for a straight room, 2 for the one that follows the sea; reach: left, right,
// how far its terrace goes, and its ceiling; panes: where its glass stands, left and right of the middle; fins: how far the
// walls beside the terrace go. The floor stays. From inside, or over the walls, nothing of the house is before the glass or
// beside the terrace: it would show in the joints.
const carve = { cell: { value: new T.Vector4(0, 0, 0, 0) }, reach: { value: new T.Vector4() }, panes: { value: new T.Vector3() }, lid: { value: 9 }, indoors: stayCut.indoors, lensAt: stayCut.lensAt, walls: stayCut.walls }, whole = { ...carve, cell: { value: new T.Vector4(0, 0, 0, 0) } }
const carving = `uniform vec4 cell,reach;uniform vec3 panes;uniform float lid,indoors;uniform vec3 lensAt;uniform vec4 walls;
  // Behind the wall beside the terrace, as seen from inside.
  bool behindWall(float wall,float way,vec2 q){
    vec2 e=vec2(lensAt.x,-lensAt.z);
    return (q.x-wall)*way>0.&&((e.x-wall)*way>=0.||e.y+(q.y-e.y)*(wall-e.x)/(q.x-e.x)<panes.z);
  }
  // What is left of its own floor beyond its plants: a ledge of stone in the open, where the earth and the boards were.
  bool ownLedge(vec3 p){
    if(cell.w<.5)return false;
    vec3 q=vec3(p.x-cell.x,-p.z-cell.y,p.y-cell.z);
    return abs(q.z)<.04&&q.x>reach.x&&(cell.w<1.5?q.x<reach.y&&q.y<reach.z:length(vec2(q.x,max(0.,q.y))/reach.yz)<1.);
  }
  bool ownRoom(vec3 p){
    if(cell.w<.5)return false;
    vec3 q=vec3(p.x-cell.x,-p.z-cell.y,p.y-cell.z);vec2 o=vec2(q.x,max(0.,q.y));
    // Over the terrace lies the underside of the floor above, lower than the ceiling of the room (lid).
    bool open=cell.w<1.5?q.y>(q.x<0.?panes.x:panes.y):length(o/panes.xy)>1.;
    bool storey=q.z>.03&&q.z<(open?lid:reach.w)&&!(q.z>1.2&&q.y>8.5&&length(p.xz)<7.2); // the gallery of the tower reaches over the corner of 501
    if(cell.w<1.5)return indoors>.5&&(q.y<(q.x<0.?panes.x:panes.y)||behindWall(walls.x,-1.,q.xy)||behindWall(walls.y,1.,q.xy))||storey&&q.x>reach.x&&q.x<reach.y&&q.y<reach.z;
    return indoors>.5&&(q.x<0.?behindWall(0.,-1.,q.xy):length(o/panes.xy)<1.)||storey&&q.x>reach.x&&length(o/reach.yz)<1.;
  }
`
// Metal, stone and timber under the light that Blender has measured: rgb the lamps of the hotel, a the open sky.
// The roughness of a surface names its kind; the grain is worked out from the place, so no pictures are loaded.
function surface(level, snow, room = whole) {
  const material = keen(townLit(richMaterial({ fog: true, envMap: outdoors(), envMapIntensity: .7 })), .74)
  const prepare = material.onBeforeCompile.bind(material), key = material.customProgramCacheKey()
  material.customProgramCacheKey = () => key + '-hotel'
  material.onBeforeCompile = (shader, renderer) => {
    prepare(shader, renderer)
    Object.assign(shader.uniforms, { evening: level, whiteness: snow, ...room })
    shader.vertexShader = 'attribute vec4 light;varying vec4 vLight;varying vec3 vPut,vUpward;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLight=light*light*2.;vPut=position;vUpward=normal;')
      // A landmark: it stands out of the haze a little longer than the houses do.
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvFogDepth*=.72;')
    shader.fragmentShader = carving + `varying vec4 vLight;varying vec3 vPut,vUpward;uniform float evening,whiteness;
      float hHash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
      float hCloud(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(mix(hHash(i),hHash(i+vec3(1,0,0)),f.x),mix(hHash(i+vec3(0,1,0)),hHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hHash(i+vec3(0,0,1)),hHash(i+vec3(1,0,1)),f.x),mix(hHash(i+vec3(0,1,1)),hHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float hLine(float x,float w){float d=fwidth(x);x=abs(fract(x)-.5);return smoothstep(.5-w-d,.5-w*.4,x)*(1.-smoothstep(.25,.6,d));}
      ` + shader.fragmentShader
      // The lamps of the town are not needed here: the house brings its own light.
      .replace('vec4 lamp=texture2D(', 'vec4 lamp=0.*texture2D(')
      .replace('#include <color_fragment>', `#include <color_fragment>
      if(ownRoom(vPut))discard;
      float kind=vFinish.y,shows=1.-smoothstep(18.,46.,length(vViewPosition)),shine=0.;
      #define IS(k) (abs(kind-k)<.0045)
      if(IS(.5765)||IS(.5569)){ // travertine, cut along the vein, laid in courses
        float vein=hCloud(vec3(vPut.x*.55,vPut.y*13.+hCloud(vPut*.9)*2.6,vPut.z*.55)),fine=hCloud(vec3(vPut.x*2.6,vPut.y*46.,vPut.z*2.6));
        diffuseColor.rgb*=1.-(.10*smoothstep(.4,.9,vein)+.08*smoothstep(.55,.9,fine))*mix(.35,1.,shows);
        if(IS(.5765)){float course=vPut.y/.62,row_=floor(course),along=dot(vPut.xz,abs(vUpward.x)>.7?vec2(0.,1.):vec2(1.,0.))/1.5+.5*mod(row_,2.);
          diffuseColor.rgb*=(1.-.26*max(hLine(course+.5,.009),abs(vUpward.y)<.4?hLine(along,.006):0.)*mix(.4,1.,shows))*(.95+.09*hHash(vec3(row_,floor(along+.5),3.)));}
      }else if(IS(.5176)){ // boards
        float across=abs(vUpward.y)>.5?vPut.z/.145:vPut.x/.2,board=floor(across+.5);
        float grain=hCloud(vec3(vPut.x*(abs(vUpward.y)>.5?1.6:19.),vPut.y*2.,vPut.z*(abs(vUpward.y)>.5?21.:2.)+board*7.));
        diffuseColor.rgb*=(.80+.32*hHash(vec3(board,2.,5.)))*(.80+.36*mix(.5,grain,shows))*(1.-.62*hLine(across,.05));
      }else if(IS(.6588)||IS(.6667)){ // slabs and setts
        vec2 q=IS(.6588)?vPut.xz/vec2(1.2,.8):vPut.xz/vec2(.46,.3);q.x+=.5*mod(floor(q.y+.5),2.);
        diffuseColor.rgb*=(.90+.17*hHash(vec3(floor(q+.5),1.)))*(1.-.30*max(hLine(q.x,.014),hLine(q.y,.02)))*(.90+.18*hCloud(vPut*vec3(5.,5.,5.)));
      }else if(IS(.9686)||IS(.9608)){ // grass, mown in broad stripes
        if(IS(.9608))diffuseColor.rgb*=1.75;
        diffuseColor.rgb*=(.78+.42*hCloud(vPut*2.1))*(.80+.40*mix(.5,hCloud(vPut*17.),shows))*(IS(.9686)&&vPut.y<.3&&vPut.y>-.1?.95+.09*step(.5,fract(vPut.x/2.6)):1.);
      }else if(IS(.9294)){diffuseColor.rgb*=.66+.68*hCloud(vPut*vec3(1.6,3.2,1.6));diffuseColor.rgb*=mix(vec3(.42,.46,.40),vec3(1.),smoothstep(-.75,-.25,vPut.y));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.75,.62),smoothstep(-1.3,-3.4,vPut.y));}
      else if(IS(.1765)){ // glazed tiles, row upon row up the dome
        float turn=atan(vPut.z,vPut.x)*13.,tier=vPut.y/.30;turn+=.5*mod(floor(tier+.5),2.);
        diffuseColor.rgb*=(.74+.52*hHash(vec3(floor(turn+.5),floor(tier+.5),7.)))*(1.-.42*max(hLine(tier,.05),hLine(turn,.05)));
        shine=.10*hHash(vec3(floor(turn+.5),floor(tier+.5),9.));
      }else if(IS(.2980)){vec2 q=(abs(vUpward.y)>.5?vPut.xz:abs(vUpward.x)>.5?vPut.zy:vPut.xy)/.22;diffuseColor.rgb*=(.86+.24*hHash(vec3(floor(q+.5),4.)))*mix(vec3(1.),vec3(1.24,1.12,1.08),max(hLine(q.x,.05),hLine(q.y,.05))*shows);}
      // By day a window is a dark mirror; in the evening one after the other lights up.
      float own=hHash(vec3(floor(vPut.x*.7+.3),floor(vPut.y/3.),floor(vPut.z*.7))),lit_=smoothstep(own*.55,own*.55+.4,evening);
      bool room_=vFinish.z>.5&&IS(.2353),window_=room_||vFinish.z>.5&&IS(.2471);
      // From afar a room is no more than its window: bright below the ceiling, darker to the floor, with posts and curtains.
      float within_=1.;
      if(room_){float tall=vPut.y<4.?vPut.y/4.1:fract((vPut.y-${(floor + 3.9).toFixed(2)})/3.15),across=vUpward.z<-.9?vPut.x:atan(vPut.z,vPut.x-${row.end.toFixed(1)})*9.;
        within_=(.50+.95*smoothstep(.05,.85,tall))*(1.-.62*hLine(across/1.15,.035))*(.82+.36*hHash(vec3(floor(across/1.15),floor(vPut.y/3.15),2.)));}
      bool ledge_=ownLedge(vPut);
      if(ledge_)diffuseColor.rgb=vec3(.40,.355,.29)*(.86+.20*hCloud(vPut*vec3(1.3,1.,1.3))+.10*hCloud(vPut*9.));
      if(window_)diffuseColor.rgb=mix(vec3(.045,.066,.075),diffuseColor.rgb,lit_);
      vec3 dome_=IS(.1765)?diffuseColor.rgb*vec3(1.5,1.15,.85)*evening*(.35+2.3*exp(-max(0.,vPut.y-18.2)*.75)):vec3(0.); // washed from the cornice below
      float white=whiteness*smoothstep(.35,.85,vUpward.y)*smoothstep(.25,.8,vLight.a);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.92,1.),white*.9);`)
      .replace('float roughnessFactor=vFinish.y;', 'float roughnessFactor=clamp(vFinish.y+shine+.3*white,.05,1.);')
      .replace('totalEmissiveRadiance+=vColor*vFinish.z*glowLevel;', 'totalEmissiveRadiance+=vColor*vFinish.z*(window_?lit_*(room_?1.15*within_:.92):.10+.98*evening)+dome_;')
      .replace('#include <aomap_fragment>', `float open_=vPut.y<-.8?max(vLight.a,.62):clamp(vLight.a,IS(.9608)||IS(.9686)&&vUpward.y<.995||vPut.z>16.5?.5:0.,1.); // the sun reaches the bottom of the water
      if(ledge_)open_=.8;
      reflectedLight.indirectDiffuse*=.10+.98*open_;
      reflectedLight.indirectSpecular*=.12+.88*open_;
      reflectedLight.directDiffuse*=smoothstep(.02,.24,open_);
      reflectedLight.directSpecular*=smoothstep(.05,.4,open_);
      vec3 warmth=vLight.rgb*evening;
      reflectedLight.directDiffuse+=material.diffuseColor*warmth*1.9;
      reflectedLight.indirectSpecular+=material.specularColor*warmth*.8;`)
  }
  return material
}
// Clear glass: nothing head on, the sky at a slant.
function clear() {
  const m = keen(townLit(new T.MeshStandardMaterial({ color: '#a9cdd2', roughness: .06, metalness: 0, envMap: outdoors(), envMapIntensity: 1.1, transparent: true, opacity: 1, depthWrite: false, side: T.DoubleSide })), .7)
  const prepare = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey()
  m.customProgramCacheKey = () => key + '-pane'
  m.onBeforeCompile = (shader, renderer) => {
    prepare(shader, renderer)
    Object.assign(shader.uniforms, carve)
    shader.vertexShader = 'varying vec3 vPut;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPut=position;')
    shader.fragmentShader = carving + 'varying vec3 vPut;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `if(ownRoom(vPut))discard;
      float slant=1.-abs(dot(normal,normalize(vViewPosition)));
      diffuseColor.a=.07+.62*pow(slant,3.);
      #include <opaque_fragment>`)
  }
  return m
}

// The still black water before the restaurant: it gives back the house, which hangs upside down below it.
// The pool is in hotel-pool.js.
const ripple = `float wHash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.85);}
  float wNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wHash(i),wHash(i+vec2(1,0)),f.x),mix(wHash(i+vec2(0,1)),wHash(i+vec2(1,1)),f.x),f.y);}`
function water(outline, own) {
  const shape = new T.ShapeGeometry(new T.Shape(outline.map(p => new T.Vector2(...p)))).rotateX(-half)
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true,
    uniforms: { ...own, fogColor: { value: new T.Color() }, fogDensity: { value: 0 }, fogNear: { value: 1 }, fogFar: { value: 2 } },
    vertexShader: 'varying vec3 vAt,vHere;void main(){vHere=position;vec4 w=modelMatrix*vec4(position,1.);vAt=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform float time,night,evening,mirrored,fogDensity;uniform vec3 fogColor;varying vec3 vAt,vHere;${ripple}
    void main(){
      vec3 way=vAt-cameraPosition;float d=length(way);way/=d;vec2 p=vHere.xz;
      vec2 lean=vec2(wNoise(p*2.3+time*.5)-wNoise(p*2.1-time*.42+9.),wNoise(p*2.7-time*.47+4.)-wNoise(p*1.9+time*.39+17.))*.028;
      vec3 n=normalize(vec3(lean.x,1.,lean.y));float up=max(.02,dot(-way,n)),slant=pow(1.-up,3.2);
      vec3 haze=pow(fogColor,vec3(.4545));
      vec3 sky=mix(haze,mix(vec3(.25,.52,.86),vec3(.03,.06,.17),night),smoothstep(0.,.75,up));
      vec3 col=mix(vec3(.012,.020,.024),sky,.10+.55*slant);
      // Only towards the house does it give back more than the sky.
      float home=smoothstep(-.05,.35,dot(normalize(way.xz),vec2(-.53,.848)));col=mix(mix(col,sky,.22),col,home);
      float a=mix(.97,mix(.66,.20,slant),mirrored*home);
      float spark=pow(max(0.,dot(reflect(way,n),normalize(vec3(.63,.74,-.25)))),180.);
      col+=vec3(1.,.95,.82)*spark*(1.-night)*.9;
      float fog=1.-exp(-fogDensity*fogDensity*d*d);
      gl_FragColor=vec4(mix(col,haze,fog*(1.-.6*night)),a);
    }`,
  })
  const mesh = new T.Mesh(shape, m)
  mesh.renderOrder = 3
  return mesh
}

// Leaves are lit as soft wholes and move a little in the wind of the town.
// evening: for the palms, which are lit from the foot of the trunk.
function foliage(kit, evening) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  // The palms sway as a whole. Of the other plants every leaf knows how far and which way it may: along its wall, never into it.
  const loose = evening ? 'float free=smoothstep(.1,5.5,position.y)*.75+.25;vec2 way=vec2(free,0.);' : 'vec2 way=give.xy;float free=length(way);'
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { breeze: kit.wind, windClock: kit.windTime, snowCover: kit.snow, ...evening && { evening } })
    shader.vertexShader = (evening ? '' : 'attribute vec2 give;') + 'uniform float breeze,windClock;varying float vUp,vTall;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vUp=normal.y;vTall=position.y;${loose}
      transformed.xz+=way*breeze*(.22*sin(position.z*.7+position.x*.4+windClock*2.)+.09*sin(position.y*2.+position.x*3.+windClock*4.3));
      transformed.y+=free*breeze*.07*sin(position.x*1.7+windClock*3.1);`)
    // Seen from behind a leaf is as bright as from the front: the sun shines through.
    shader.fragmentShader = 'varying float vUp,vTall;uniform float snowCover;\n' + (evening ? 'uniform float evening;\n' : '') + shader.fragmentShader
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal*=faceDirection;\n#endif')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb*(.80+.26*vUp),vec3(.84,.92,1.),snowCover*smoothstep(.35,.95,vUp));')
    if (evening) shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.70,.38)*evening*(1.5*exp(-vTall*.42)+.80*smoothstep(3.2,5.,vTall)*(gl_FrontFacing?1.-.5*abs(vUp):1.));`)
  }
  m.customProgramCacheKey = () => 'hotel-green' + (evening ? '-lit' : '')
  return evening ? keen(m, .74) : m
}
const rim = .46 // how high the front of a trough stands
// How far each leaf moves in the wind, and which way. Beside a corner it hardly moves.
function giving(parts, geo) {
  const at = geo.attributes.position, give = new Int8Array(at.count * 4)
  let c = 0
  for (const [name, , wall] of parts) for (let i = richGeometry(name).attributes.position.count; i--; c++) {
    const [x, z, root, loose] = wall ?? [.25, 0], free = wall ? loose * min(.7, abs(at.getY(c) - root) * 1.1) : 1
    give[c * 4] = x * free * 127
    give[c * 4 + 1] = z * free * 127
  }
  geo.setAttribute('give', new T.BufferAttribute(give, 4, true))
  return geo
}
// The plants in the troughs of the terraces, in the beds and round the pool.
export function greenery() {
  const out = [], put = (name, u, v, y, s, wide = s) => out.push(['hotel-' + name, new T.Matrix4().makeRotationY(chance(u, v, 5) * 7).scale(new T.Vector3(wide, s, wide)).setPosition(u, y, -v)])
  // Those in the troughs are made to measure (hotel.py): they stand in the earth, and what hangs, hangs before the wall.
  // So they are turned to the wall and may grow in length and in height, but not in depth.
  for (let f = 2; f <= 5; f++) {
    const line = edge(front[f], round[f], row.rooms, 14), y = floor + 3.9 + 3.15 * (f - 2) + rim
    // One row for every room, clear of the corners between them; the last goes on round the end.
    for (let r = 0; r < row.rooms; r++) {
      const points = r < row.rooms - 1 ? line.slice(r * 2, r * 2 + 2) : line.slice(r * 2)
      if (!r) points[0] = [planted[f], points[0][1]]
      const long = points.slice(1).reduce((n, [u, v], i) => n + hypot(u - points[i][0], v - points[i][1]), 0), count = Math.floor((long - .84) / .56), gap = (long - .84) / count
      for (let n = 0, i = 1, done = 0; n <= count; n++) {
        const at = .42 + n * gap
        let l
        while (at > done + (l = hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1])) && i < points.length - 1) { done += l; i++ }
        const [a, b] = points[i - 1], [c, d] = points[i], t = (at - done) / l, u = a + (c - a) * t, v = b + (d - b) * t, k = chance(u, v), s = chance(u, v, 2), x = (c - a) / l, z = -(d - b) / l
        const name = k < .44 ? 'vine' : k < .70 ? 'vineflower' : k < .85 ? 'reed' : 'hedge', flip = chance(u, v, 6) < .5 ? -1 : 1
        out.push(['hotel-' + name, new T.Matrix4().makeRotationY(-Math.atan2(z, x)).setPosition(u, y, -v).multiply(new T.Matrix4().makeScale(flip * (.92 + .22 * s), .85 + .45 * s, 1)).multiply(new T.Matrix4().makeTranslation(0, -rim, 0)), [x, z, y, n && n < count ? 1 : .15]])
      }
    }
  }
  // Beds between the terrace and the black water, and along the edge of the lawn.
  // They sit on the earth, each as high as its leaves reach down.
  const reach = { bush: .36, bloom: .44, trail: .5, tuft: 0 }, sit = (name, u, v, ground, s) => put(name, u, v, ground + reach[name] * s, s)
  const bed = (u, v, s = 1) => { const k = chance(u, v, 3); sit(k < .4 ? 'bush' : k < .62 ? 'bloom' : k < .85 ? 'tuft' : 'trail', u, v, .01, s * (.8 + .4 * chance(u, v, 4))) }
  const free = u => slopes.every(s => Math.abs(s.from[0] - u) > s.half + .35 || s.door || s.beach)
  const brim = u => { const i = mirror.findIndex(([a], i) => i && a >= u), [a, b] = mirror[i - 1], [c, d] = mirror[i]; return b + (d - b) * (u - a) / (c - a) }
  for (let u = 7; u < 27; u += .68) if (free(u)) bed(u, brim(u) - .84 - .2 * chance(u, 1), .72)
  for (const [u, v] of [[4.4, 9.4], [4.7, 10.6], [5.3, 9.2], [5.1, 11.6], [28.9, 9.7], [29.5, 11.2], [30.2, 9.4], [28.8, 12], [31, 10.8], [38.2, -8.3], [36.9, -7.2], [37.6, -9.8], [36.7, -11.2], [36, -12.6], [33, -13.4], [14, -14.6], [17, -14.2], [20, -14.8], [23, -14.4], [26, -14.7], [29, -14.6], [8, -14.2], [11, -14.8]]) bed(u, v, 1.35)
  // The raised beds before the entrance; the stone with the name stays free.
  for (const { x, z, w, d } of arrival.beds) for (let b = .45; b < d - .3; b += .6) for (let a = .35; a < w - .25; a += .68) {
    if (w > 2 && b < 1.1) continue
    const p = toHouse(x - w / 2 + (w < 2 ? w / 2 : a + .2 * chance(a + x, b)), z - d / 2 + b), t = chance(p.u, p.v, 3)
    sit(t < .34 ? 'bush' : t < .66 ? 'bloom' : t < .88 ? 'tuft' : 'trail', p.u, p.v, .48, .62 + .3 * chance(p.u, p.v, 4))
  }
  for (const p of palms) { if (p.raised) continue; for (let i = 0; i < 4; i++) {
    const u = p.u + .55 * cos(i * 1.6 + p.u), v = p.v + .55 * sin(i * 1.6 + p.u)
    if (away(plan.terrace, u, v) > .6 && lampPosts.every(l => hypot(l.u - u, l.v - v) > .6)) bed(u, v, .8)
  } }
  for (const s of [-1, 1]) { const [u, v] = portPoint(s * 3.7, -1.45); put('bush', u, v, 1.06, .68); put('tuft', u, v, .62, 1.1, .8) }
  return out
}
// The palms stay when the garden is seen from the hill or the air.
export const grove = () => palms.map(p => ['hotel-palm' + (p.kind === 2 ? '2' : ''), new T.Matrix4().makeRotationY(chance(p.u, p.v, 5) * 7).scale(new T.Vector3(p.s, p.s, p.s)).setPosition(p.u, 0, -p.v)])

function hangings() {
  // The curtains of the three pavilions, gathered at the posts.
  const out = []
  for (const { u, v, a } of cabanas) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const g = new T.PlaneGeometry(.62, 2.32, 6, 6), at = g.attributes.position
    for (let n = 0; n < at.count; n++) { const x = at.getX(n), y = at.getY(n), pinch = 1 - .55 * Math.exp(-((y + .1) ** 2) * 9); at.setXYZ(n, x * pinch, y, .055 * cos(x * 26)) }
    g.applyMatrix4(new T.Matrix4().makeRotationY(-a).setPosition(u + cos(a) * i * 1.02 + sin(a) * j * 1.33, 1.32, -(v - sin(a) * i * 1.02 + cos(a) * j * 1.33)))
    out.push(g)
  }
  const count = out.reduce((n, g) => n + g.attributes.position.count, 0), at = new Float32Array(count * 3), index = []
  let c = 0
  for (const g of out) { at.set(g.attributes.position.array, c * 3); for (const i of g.index.array) index.push(i + c); c += g.attributes.position.count }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(at, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}

export function hotel(town, g, outside) {
  const root = new T.Group(), k = new Kit(new T.Group())
  root.name = 'hotel'
  root.position.set(site.x, 0, site.z)
  root.rotation.y = -site.turn
  outside.add(root, k.root)
  for (const key of ['solid', 'unlit', 'hot', 'signs']) k[key] = town[key]
  const evening = { value: 0 }, own = { time: { value: 0 }, night: { value: 0 }, evening, mirrored: { value: 0 }, zenith: { value: new T.Color() } }
  const skin = surface(evening, town.snow), walls = surface(evening, town.snow, carve), piece = (name, material = skin, order) => {
    const mesh = new T.Mesh(richGeometry('hotel-' + name), material)
    mesh.name = 'hotel-' + name
    if (!mesh.geometry.attributes.light) mesh.geometry.setAttribute('light', new T.BufferAttribute(new Float32Array(mesh.geometry.attributes.position.count * 4).fill(.7), 4))
    mesh.receiveShadow = material !== undefined && name !== 'glass'
    if (order) mesh.renderOrder = order
    root.add(mesh)
    return mesh
  }
  const ground = piece('land'), low = piece('low'), house = piece('house', walls), yard = piece('yard'), glass = piece('glass', clear(), 4)
  const leaf = foliage(town), green = greenery(), plants = new T.Mesh(giving(green, richUnion('hotel-green', green)), leaf), trees = new T.Mesh(richUnion('hotel-grove', grove()), foliage(town, evening)), night = hotelNight(root, own)
  const pond = water(mirror, own), basin = poolWater(own)
  pond.position.y = .085
  // The house as the black water sees it.
  const upside = new T.Mesh(low.geometry, skin)
  upside.scale.y = -1
  upside.position.y = .17
  // Below the mirrored house lies the mirrored sky.
  const depths = new T.Mesh(new T.CircleGeometry(70, 24).rotateX(-half), new T.MeshBasicMaterial({ fog: false }))
  depths.position.set(16, -34, 0)
  const heavens = ['#4f97dc', '#7d4f96', '#0c1740'].map(c => new T.Color(c))
  // A curtain between the eye and the guest who lies there steps aside. guest: where, in the frame of the house; .z is how far down.
  const guest = { value: new T.Vector3() }, lensAt = { value: new T.Vector2() }
  const cloth = new T.MeshLambertMaterial({ color: '#f6efe0', side: T.DoubleSide })
  cloth.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { breeze: town.wind, windClock: town.windTime, guest, lensAt })
    shader.vertexShader = 'uniform float breeze,windClock;varying vec2 vStand;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvStand=position.xz;float loose=smoothstep(2.4,.2,position.y);transformed.x+=loose*(.03+.30*breeze)*sin(windClock*1.7+position.z*1.3+position.y);transformed.z+=loose*(.02+.18*breeze)*cos(windClock*1.3+position.x*1.1);')
    shader.fragmentShader = 'uniform vec3 guest;uniform vec2 lensAt;varying vec2 vStand;\n' + shader.fragmentShader.replace('void main() {', `void main() {
if(guest.z>.01){vec2 way=guest.xy-lensAt,p=vStand-lensAt;float far=length(way),along=dot(p,way)/max(far*far,.01),off=length(p-way*along);
if(along<.97&&guest.z*(1.-smoothstep(.55,.95,off))>fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*.98+.01)discard;}`)
  }
  cloth.customProgramCacheKey = () => 'hotel-cloth'
  const drapes = new T.Mesh(hangings(), cloth)
  // The wings of the door go round all day.
  const wings = new T.Mesh(richGeometry('hotel-in-wings'), skin), gate = tower.radius - .35
  if (!wings.geometry.attributes.light) wings.geometry.setAttribute('light', new T.BufferAttribute(new Float32Array(wings.geometry.attributes.position.count * 4).fill(.5), 4))
  wings.name = 'hotel-wings'
  wings.position.set(gate * cos(port.turn), floor + .02, -gate * sin(port.turn))
  // Fire on its island in the pool.
  const flame = new T.Mesh(new T.PlaneGeometry(.9, 1.05).translate(0, .5, 0), new T.ShaderMaterial({
    uniforms: own, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: 'varying vec2 q;void main(){q=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy;gl_Position=projectionMatrix*c;}',
    fragmentShader: `uniform float time,night;varying vec2 q;${ripple}
    void main(){float x=(q.x-.5)*2.,y=q.y;x+=(wNoise(vec2(y*3.-time*2.6,time*.7))-.5)*.75*y;
      float body=1.-smoothstep(.0,.62*(1.-y)*(.35+1.2*sqrt(y+.02))+.02,abs(x));body*=smoothstep(1.,.45,y+.35*wNoise(vec2(x*3.,y*4.-time*3.4)));
      vec3 c=mix(vec3(1.,.28,.05),vec3(1.,.80,.36),body*(1.-y*.7));gl_FragColor=vec4(c*body*(.75+.35*night),1.);}`,
  }))
  flame.position.set(fire.u, .40, -fire.v)
  flame.renderOrder = 4
  const close = [house, yard, glass, plants, drapes, flame, wings]
  root.add(wings, plants, trees, pond, basin.mesh, upside, depths, drapes, flame)
  for (const o of [house, yard, ground, plants, trees, drapes]) o.castShadow = true
  plants.receiveShadow = drapes.receiveShadow = true
  cloth.shadowSide = T.DoubleSide

  // ---- Where one walks. The floors are plain sheets for the finger; the models draw them.
  const unseen = new T.MeshBasicMaterial({ visible: false, side: T.DoubleSide }), sheet = (outline, y) => {
    const mesh = new T.Mesh(new T.ShapeGeometry(new T.Shape(outline.map(p => new T.Vector2(...p)))).rotateX(-half), unseen)
    mesh.position.y = y
    root.add(mesh)
    return mesh
  }
  const floors = [sheet(land, 0), sheet(plan.fore, 0), sheet(plan.way, 0), sheet(plan.deck, deckLevel), sheet(plan.terrace, floor), sheet(plan.base, floor), sheet(plan.steps, -.3)]
  const post = (u, v, r, h, y = 0) => { const p = toTown(u, v); g.round(p.x, p.z, r, h, y) }
  for (const p of [-4.7, 4.7]) for (const q of [-2.4, 2.4]) post(...portPoint(p, q), .52, 4.6)
  for (const s of [-1, 1]) post(...portPoint(s * 3.7, -1.45), .42, 1.3)
  post(...portPoint(4.7, .1), .5, 1.7)
  // The roofs by the pool, for the camera (camera.js): the middle, how far the corners reach, the underside.
  const roofs = g.roofs = [], under = (x, z, r, y, box) => roofs.push({ x, z, r, y, box })
  for (const { u, v, shade } of loungers) {
    for (const s of [-.5, .5]) for (const d of [-.5, .5]) post(u + s, v + d, .40, .6, deckLevel)
    if (shade) { post(u, v - .35, .06, 2.4, deckLevel); const p = toTown(u, v - .35); under(p.x, p.z, 1.91, 2.24, g.overhead(p.x, p.z, 2.9, 2.9, .5, 2.3)) }
  }
  for (const { u, v, a } of cabanas) {
    post(u + sin(a) * -.2, v - cos(a) * .2, .86, .6, deckLevel)
    for (const i of [-1.35, 1.35]) for (const j of [-1.35, 1.35]) post(u + cos(a) * i + sin(a) * j, v - sin(a) * i + cos(a) * j, .10, 2.5, deckLevel)
    const p = toTown(u, v)
    under(p.x, p.z, 2.34, 2.5, g.overhead(p.x, p.z, 3.9, 3.9, .3, 2.55))
  }
  for (const { u, v } of lampPosts) post(u, v, .12, .7)
  for (const { x, z } of wayLamps) g.round(x, z, .12, .9, 0)
  for (const { u, v, s } of palms) post(u, v, .22 * s, 5)
  // The house stands askew: three storeys of boxes for the eye and the camera, and two steps of the tower.
  const askew = (u0, u1, v0, v1, y0, y1) => { const p = toTown((u0 + u1) / 2, (v0 + v1) / 2); g.overhead(p.x, p.z, u1 - u0, v1 - v0, y1 - y0, y0, site.turn) }
  for (const [f, y0, y1] of [[1, 0, 4], [2, 4, 7.4], [3, 7.4, 10.5], [4, 10.5, 13.8], [5, 13.8, 17.3]]) {
    const v = f === 1 ? front[2] - over : front[f], a = f === 1 ? round[2] - over : round[f]
    askew(row.u0 - 1.2, row.end + a * .35, row.back, v + (f < 5 ? .6 : .2), y0, y1)
    if (f < 5) { askew(row.end, row.end + a * .72, row.back, v - 1.6, y0, y1); askew(row.end, row.end + a * .96, row.back, row.cv + 4.6, y0, y1) }
  }
  for (const [r, y0, y1] of [[tower.radius, 0, 7.4], [4.9, 7.4, 23]]) for (const [a, b] of [[.96, .45], [.45, .96], [.78, .78]]) askew(-r * a, r * a, -r * b, r * b, y0, y1)
  { const p = portPoint(0, 0), t = toTown(...p); g.overhead(t.x, t.z, 12, 7.2, .6, 4.5) }

  // ---- Seats, after all those of the town: loungers by the pool, the beds of the pavilions, benches on the way.
  const seat = (u, v, a, more) => { const c = toTown(u, v); g.seat({ x: c.x, z: c.z, dir: facing(a), ...more }); Object.assign(g.seats.at(-1), { calm: true, ...more?.recline && { roofs } }) }
  for (const { u, v, side } of loungers) for (const s of [-1, 1]) seat(u + s * .5, v, 0, { kind: 'デッキチェア', height: .36, forward: 1.55, recline: true, flank: toTown(u + (side || s) * 1.28, v), viewSide: s })
  for (const { u, v, a, side } of cabanas) for (const s of [-1, 1]) seat(u + cos(a) * s * .5, v - sin(a) * s * .5, a, { kind: '東屋のソファ', viewTurn: .5, height: .56, forward: 1.62, recline: true, flank: toTown(u + cos(a) * (side || s) * 1.5 + sin(a) * .3, v - sin(a) * (side || s) * 1.5 + cos(a) * .3), viewSide: s })
  for (const { x, z } of benches) { g.block(x, z, .5, 1.9, .43, 0); g.seat({ x, z, dir: half, spacing: .9, kind: 'ベンチ', height: .43, capacity: 2 }) }

  // ---- Ways in. The ground floor is a room of its own (hotel-hall.js); main.js opens its side doors.
  const doors = ['front', 'terrace', 'garden'].map(n => {
    const e = exits[n], p = toTown(...e.at)
    return { x: p.x, z: p.z, yaw: facing(half - e.out), radius: n === 'front' ? 2.1 : 1.35, ...(n === 'front' ? { index: 41, name: 'ギコシーサイドホテル' } : { reach: 1.1, name: e.name, label: 'ホテルの中へ', arrive: arrivals[n] }) }
  })
  // Whoever walks here after dark is lit by the same lamps as the stones; they are entered in the map of the town.
  const lampAt = (u, v, w, opacity, color = 0xffbe7a) => { const p = toTown(u, v); pools.push({ root: k.root, at: new T.Vector3(p.x, height(p.x, p.z), p.z), w, d: w, color, opacity }) }
  const name = arrival.beds[0]
  k.plane(name.x, .80, name.z - 2.47, 2.2, .52, label('GIKO SEASIDE HOTEL', '#4a3826', '#d8ccb6', 84), PI)
  k.glow(name.x, .8, name.z - 2.7, 3, 0xffc880, .25)
  lampAt(...portPoint(0, 8), 15, .6)
  lampAt(...portPoint(0, 0), 17, .85); lampAt(0, 0, 21, .6); for (const u of [8, 14, 20, 26]) lampAt(u, 6.4, 10, .62); lampAt(33, .5, 12, .5)
  for (const { u, v } of lampPosts) lampAt(u, v, 6, .42)
  for (const { x, z } of wayLamps) { const p = toHouse(x, z); lampAt(p.u, p.v, 6, .5) }
  for (const { u, v } of cabanas) lampAt(u, v, 7, .45)
  lampAt(fire.u, fire.v, 8, .55, 0xff8a3c)
  k.finish()

  let was, cleared
  const ghost = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })
  const leaves = plants.geometry.index
  return {
    root, floors, doors,
    // For whoever looks out of a window. From the ground floor the house is not drawn: it is round about. From a guest
    // room it is, without that room.
    // stay: the guest room, whose own plants would else hang before the eye. shade: new shadows are about to be drawn,
    // and the house still throws its own.
    within(on, stay, shade) {
      const gone = on && !stay
      for (const o of [house, glass, wings, drapes, upside]) if (gone || o !== upside) o.visible = !gone
      house.material = gone ? ghost : walls
      carve.cell.value.w = 0
      if (on && stay) {
        const { u, v, up } = stay.house
        carve.lid.value = stay.id === '501' ? stay.H + .2 : 2.6 // the suite on the top floor brings the ceiling of its terrace
        carve.cell.value.set(u, v, floor + up, stay.areas ? 1 : 2)
        const bay = Math.floor((u + stay.walls[1] - .1 - row.u0) / row.wide) // no further than the house itself: next to 501 stands the tower
        if (stay.areas) { carve.reach.value.set(stay.walls[0] - (u + stay.walls[0] < row.u0 + .5 ? .1 : side), stay.walls[1] + side, front[stay.floor] + row.step * bay - v + .1, stay.H + .2); carve.panes.value.set(stay.glass ?? 5.35, stay.glass ?? 5.8, max(...stay.areas.map(a => a[3])) + .3) }
        else { carve.reach.value.set(-side, brim.a, brim.b, stay.H + .2); carve.panes.value.set(bow.a, bow.b, bow.b + 1.5) }
      }
      night.water.userData.gone = on
      if (gone && shade) house.visible = true
      if (!on) plants.geometry.setIndex(leaves)
      else if (stay) {
        if (cleared?.stay !== stay) {
          const at = plants.geometry.attributes.position, { u, v, up } = stay.house, kept = []
          for (let i = 0; i < leaves.count; i += 3) { const j = leaves.getX(i); if (!balcony(stay, at.getX(j) - u, -at.getZ(j) - v, at.getY(j) - floor - up)) kept.push(j, leaves.getX(i + 1), leaves.getX(i + 2)) }
          cleared = { stay, index: new T.Uint32BufferAttribute(kept, 1) }
        }
        plants.geometry.setIndex(cleared.index)
      }
    },
    tick(time, lens, sky, shown, people = [], elapsed, lying) {
      root.visible = k.root.visible = shown
      if (!shown) return false
      const at = lens.position, here = toHouse(at.x, at.z), d = hypot(here.u - max(0, min(28, here.u)), here.v - max(-8, min(6, here.v)), at.y - 9), by = d < near
      own.time.value = time
      guest.value.z = lying?.down ?? 0
      if (lying) { const p = toHouse(lying.x, lying.z); guest.value.set(p.u, -p.v, lying.down); lensAt.value.set(here.u, -here.v) }
      wings.rotation.y = time * .38 % (2 * PI)
      own.night.value = sky.night
      evening.value = T.MathUtils.smoothstep(sky.lamps, .2, .84)
      for (const o of close) o.visible = by
      low.visible = !by
      night.tick(by, evening.value)
      // Only from the garden does one look into the black water at an angle that shows the house.
      upside.visible = by && at.y > .2 && here.v > 5 && here.v < 34 && here.u > -14 && here.u < 46
      depths.visible = upside.visible
      depths.material.color.copy(heavens[0]).lerp(heavens[1], evening.value).lerp(heavens[2], sky.night)
      own.mirrored.value = upside.visible ? 1 : 0
      own.zenith.value.copy(depths.material.color).convertLinearToSRGB()
      if (by) basin.tick(people, elapsed)
      const changed = was !== undefined && was !== by
      was = by
      return changed
    },
  }
}
