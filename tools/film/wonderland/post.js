// Runs in the page after the game is up: the lens of the film. The game's picture goes through a second graphics context:
// glow, zoom blur, split colours, flash, vignette, grain; a flat sheet of lettering can lie on top.
globalThis.__post = (() => {
  const W = innerWidth, H = innerHeight, cv = document.createElement('canvas'); cv.width = W; cv.height = H
  const g = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false }); g.__plainFx = true
  const sheet = document.createElement('canvas'); sheet.width = W; sheet.height = H; const pen = sheet.getContext('2d')
  const vs = '#version 300 es\nout vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,0.,1.);}'
  const make = fs => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;in vec2 q;out vec4 o;' + fs]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); g.attachShader(p, h) } g.linkProgram(p); return { p, u: new Proxy({}, { get: (_, n) => g.getUniformLocation(p, n) }) } }
  const bright = make('uniform sampler2D a;uniform float cut;void main(){vec3 c=texture(a,q).rgb;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(cut,1.,l),1.);}')
  const blur = make('uniform sampler2D a;uniform vec2 s;void main(){vec3 c=vec3(0.);float n=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/14.);c+=texture(a,q+s*float(i)).rgb*k;n+=k;}o=vec4(c/n,1.);}')
  const last = make(`uniform sampler2D a,b1,b2,b3,t;uniform vec4 f,h;uniform vec3 wash;uniform float time,mono;
float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 c=q-.5;float split=f.y*(.3+dot(c,c)*3.);vec3 s=vec3(0.);float n=0.;
  vec2 j=h.x>0.?vec2((r(vec2(floor(q.y*26.),floor(time*30.)))-.5)*h.x*step(.55,r(vec2(floor(q.y*26.)+9.,floor(time*30.)))),0.):vec2(0.);
  int m=f.z>0.?18:1;for(int i=0;i<m;i++){float k=m>1?(float(i)+r(q+time))/float(m)*f.z:0.;vec2 u=.5+c*(1.-k)+j;s+=vec3(texture(a,u+c*split).r,texture(a,u).g,texture(a,u-c*split).b);n++;}s/=n;
  vec3 glow=texture(b1,q+j).rgb*.55+texture(b2,q+j).rgb*.75+texture(b3,q+j).rgb*.85;
  s=s+glow*f.x*(1.-s*.55);s=mix(s,vec3(dot(s,vec3(.3,.59,.11))),mono);
  vec4 ink=texture(t,vec2(q.x,1.-q.y));s=s*(1.-ink.a)+ink.rgb;
  s*=1.-dot(c,c)*h.z;s=mix(s,wash,f.w);s+=(r(q*vec2(1921.,1083.)+fract(time))-.5)*h.y;s*=h.w;o=vec4(s,1.);}`)
  const tex = (w, h) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); if (w) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t }
  const into = (w, h) => { const t = tex(w, h), f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, f, w, h } }
  const pic = tex(), ink = tex(), L = [2, 5, 14].map(k => [into(W / k | 0, H / k | 0), into(W / k | 0, H / k | 0)])
  const use = (p, to, ...t) => { g.useProgram(p.p); g.bindFramebuffer(g.FRAMEBUFFER, to?.f ?? null); g.viewport(0, 0, to?.w ?? W, to?.h ?? H); t.forEach(([n, x], i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, x); g.uniform1i(p.u[n], i) }) }
  const draw = () => g.drawArrays(g.TRIANGLES, 0, 3)
  const P = { canvas: cv, sheet, pen, W, H, glow: .42, cut: .74, split: 0, zoom: 0, flash: 0, wash: [1, 1, 1], tear: 0, grain: .035, dark: .55, level: 1, mono: 0, inked: false }
  P.rest = { ...P }
  P.run = (from, time) => {
    g.activeTexture(g.TEXTURE0); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.bindTexture(g.TEXTURE_2D, pic); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, from)
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.bindTexture(g.TEXTURE_2D, ink); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, sheet); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    let src = pic
    L.forEach(([x, y], i) => { use(i ? blur : bright, x, ['a', src]); i ? g.uniform2f(blur.u.s, 1 / x.w, 0) : g.uniform1f(bright.u.cut, P.cut); draw(); for (let k = 0; k < 2; k++) { use(blur, y, ['a', x.t]); g.uniform2f(blur.u.s, 1 / x.w, 0); draw(); use(blur, x, ['a', y.t]); g.uniform2f(blur.u.s, 0, 1 / x.h); draw() } src = x.t })
    use(last, null, ['a', pic], ['b1', L[0][0].t], ['b2', L[1][0].t], ['b3', L[2][0].t], ['t', ink])
    g.uniform4f(last.u.f, P.glow, P.split, P.zoom, P.flash); g.uniform4f(last.u.h, P.tear, P.grain, P.dark, P.level); g.uniform3f(last.u.wash, ...P.wash); g.uniform1f(last.u.time, time % 50); g.uniform1f(last.u.mono, P.mono); draw()
    return cv
  }
  return P
})()
