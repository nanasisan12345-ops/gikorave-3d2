// Runs in the page before the game. Every shader the game hands to the graphics card gets one more step at its end:
// the town can be born out of lines of light, roll up over the street, close into a small planet or jump to the beat.
// The numbers live in one uniform block, shared by all programs; all zero = the town as it is.
(() => {
  const P = WebGL2RenderingContext.prototype, SLOT = 11, N = 8
  const fx = globalThis.__fx = {
    born: [0, 0, 0, 0],    // centre x,z, radius of what is there, width of the band of light (0 = off)
    look: [0, 0, 0, 0],    // lines instead of surfaces 0..1, height of the jump, phase of the jump, time
    roll: [0, 0, 0, 0],    // origin x,z, curvature (1/radius), flat stretch before it starts
    way: [0, -1, 1, 0],    // direction of the roll x,z, 1 = both ends, twist
    ball: [0, 0, 0, 0],    // centre x,z, curvature, how far the sea reaches
    ring: [0, 0, 0, 0],    // centre x,z, radius, strength of a ring of light
    tint: [1, .3, .8, 0],  // colour of the ring, darkness of everything else
    more: [0, 0, 0, 0],
  }
  const order = ['born', 'look', 'roll', 'way', 'ball', 'ring', 'tint', 'more']
  const block = `layout(std140) uniform TownFx{vec4 fxBorn,fxLook,fxRoll,fxWay,fxBall,fxRing,fxTint,fxMore;};\n`
  const vert = `
float fxSoft(float e0,float e1,float x){float t=clamp((x-e0)/(e1-e0),0.,1.);return t*t*(3.-2.*t);}
void main(){
  fxMain();fxAt=vec3(0.,-9999.,0.);
  if(abs(projectionMatrix[3][3])>.5)return;
  vec4 c=gl_Position;
  if(c.x==2.&&c.y==2.&&c.w==1.)return;
  vec3 v=vec3((c.x+c.w*projectionMatrix[2][0])/projectionMatrix[0][0],(c.y+c.w*projectionMatrix[2][1])/projectionMatrix[1][1],-c.w);
  mat3 R=mat3(viewMatrix);vec3 w=transpose(R)*(v-viewMatrix[3].xyz);
  fxAt=w;
  float on=fxBorn.w+fxLook.y+abs(fxRoll.z)+abs(fxBall.z);
  if(on<=0.)return;
  float d=length(w.xz-fxBorn.xy);
  if(fxBorn.w>0.){float k=clamp((fxBorn.z-d)/(fxBorn.w*1.6),0.,1.);float g=k<=0.?0.:1.-pow(2.,-9.*k)*cos(k*11.);if(w.y>.02)w.y*=mix(.02,1.,g);}
  if(fxLook.y>0.&&w.y>.05){float s=sin(floor(w.x*.13)*2.1+floor(w.z*.13)*3.7)*.5+.5;w.y*=1.+fxLook.y*(.35+.65*s);}
  if(abs(fxRoll.z)>0.){
    vec2 f=normalize(fxWay.xy),r=vec2(-f.y,f.x),q=w.xz-fxRoll.xy;float s=dot(q,f),side=dot(q,r),m=s<0.?-1.:1.;
    if(m>0.||fxWay.z>.5){float o=max(0.,abs(s)-fxRoll.w),a=min(o*fxRoll.z,3.14159),rad=1./fxRoll.z,h=rad-w.y;
      if(o>0.){s=m*(fxRoll.w+sin(a)*h);w.y=rad-cos(a)*h;if(o*fxRoll.z>3.14159)s-=m*(o-3.14159*rad);}
      w.xz=fxRoll.xy+f*s+r*side;}
  }
  if(abs(fxBall.z)>0.){
    vec2 q=w.xz-fxBall.xy;float l=max(length(q),1e-4),rad=1./fxBall.z,a=min(l*fxBall.z,3.14159);
    w.xz=fxBall.xy+q/l*sin(a)*(rad+w.y);w.y=-rad+cos(a)*(rad+w.y);
  }
  v=R*w+viewMatrix[3].xyz;
  float z=c.z;gl_Position=projectionMatrix*vec4(v,1.);
}`
  const frag = `
vec3 fxLines(vec3 p){
  vec3 dx=dFdx(p),dy=dFdy(p),n=normalize(cross(dx,dy)+1e-9),w=abs(dx)+abs(dy);float l=0.;
  for(int k=0;k<3;k++){float flatness=1.-smoothstep(.75,.97,abs(n[k]));for(int s=0;s<2;s++){float size=s==0?1.:.25,g=abs(fract(p[k]/size-.5)-.5)*size,near=1.-smoothstep(size*.18,size*.5,w[k]);l=max(l,(1.-smoothstep(w[k]*.5,w[k]*1.6,g))*flatness*near*(s==0?1.:.28));}}
  float edge=clamp(length(fwidth(n))*.55,0.,1.);l=max(l,edge);
  vec3 low=vec3(.10,.75,1.),high=vec3(1.,.25,.78);
  return mix(low,high,clamp(p.y*.085+.15*sin(p.x*.06+p.z*.05),0.,1.))*(l*1.15+.018);
}
void main(){
  float there=fxAt.y>-9000.?1.:0.,d=length(fxAt.xz-fxBorn.xy),turn=sin(atan(fxAt.z-fxBorn.y,fxAt.x-fxBorn.x)*7.)*.025+sin(fxAt.x*.7)*sin(fxAt.z*.6)*.012;
  vec3 wire=vec3(0.);
  if(there>.5&&(fxLook.x>0.||fxBorn.w>0.))wire=fxLines(fxAt);
  if(there>.5&&fxBorn.w>0.&&d*(1.+turn)>fxBorn.z)discard;
  fxMain();
  if(there<.5)return;
  vec3 c=FXOUT.rgb;float lines=fxLook.x;
  if(fxBorn.w>0.)lines=max(lines,1.-smoothstep(fxBorn.w*.9,fxBorn.w*2.4,fxBorn.z-d*(1.+turn)));
  c=mix(c,wire,lines);
  if(fxTint.w>0.)c*=1.-fxTint.w;
  if(fxBorn.w>0.){float e=(fxBorn.z-d*(1.+turn))/fxBorn.w;c+=vec3(.55,.9,1.)*exp(-e*9.)*1.3;}
  if(fxRing.w>0.){float r=length(fxAt.xz-fxRing.xy)-fxRing.z;c+=fxTint.rgb*fxRing.w*(exp(-r*r*.55)+.35*exp(-max(0.,-r)*.28)*step(r,0.));}
  FXOUT.rgb=c;
}`
  const plain = s => /v=w\.xyz;gl_Position=projectionMatrix\*viewMatrix\*w;\}/.test(s) || /gl_Position\s*=\s*vec4\(\s*position\.xy/.test(s) || /h=position\.y\/150\./.test(s) || /\/\/fx-none/.test(s)
  const main = /void\s+main\s*\(\s*(void)?\s*\)/
  const source = P.shaderSource
  P.shaderSource = function (sh, s) {
    try {
      const isV = this.getShaderParameter(sh, this.SHADER_TYPE) === this.VERTEX_SHADER
      if (s.startsWith('#version 300 es') && main.test(s) && !this.__plainFx) {
        const at = s.indexOf('\nprecision '), cut = s.indexOf('\n', at + 1) + 1
        if (isV && /uniform mat4 projectionMatrix/.test(s)) {
          const skip = plain(s), head = skip ? 'out vec3 fxAt;\n' : block + 'out vec3 fxAt;\n'
          s = s.slice(0, cut) + head + s.slice(cut).replace(main, 'void fxMain()') + (skip ? '\nvoid main(){fxMain();fxAt=vec3(0.,-9999.,0.);}' : vert)
        } else if (!isV) {
          const out = /out\s+highp\s+vec4\s+pc_fragColor/.test(s) ? 'pc_fragColor' : /out\s+(?:highp\s+|mediump\s+)?vec4\s+(\w+)/.exec(s)?.[1]
          if (out) s = s.slice(0, cut) + block + 'in highp vec3 fxAt;\n' + s.slice(cut).replace(main, 'void fxMain()') + frag.replaceAll('FXOUT', out)
        }
      }
    } catch (e) { console.error('fx', e) }
    return source.call(this, sh, s)
  }
  const link = P.linkProgram
  P.linkProgram = function (p) { link.call(this, p); if (this.__plainFx) return; const i = this.getUniformBlockIndex(p, 'TownFx'); if (i !== this.INVALID_INDEX) this.uniformBlockBinding(p, i, SLOT); if (!this.__fxBuffer) { this.__fxBuffer = this.createBuffer(); this.bindBuffer(this.UNIFORM_BUFFER, this.__fxBuffer); this.bufferData(this.UNIFORM_BUFFER, N * 16, this.DYNAMIC_DRAW); this.bindBufferBase(this.UNIFORM_BUFFER, SLOT, this.__fxBuffer); fx.gl = this } }
  const flat = new Float32Array(N * 4)
  fx.send = () => { const g = fx.gl; if (!g) return; order.forEach((n, i) => flat.set(fx[n], i * 4)); g.bindBuffer(g.UNIFORM_BUFFER, g.__fxBuffer); g.bufferSubData(g.UNIFORM_BUFFER, 0, flat); g.bindBufferBase(g.UNIFORM_BUFFER, SLOT, g.__fxBuffer) }
  fx.reset = () => { for (const n of order) fx[n] = n === 'way' ? [0, -1, 1, 0] : n === 'tint' ? [1, .3, .8, 0] : [0, 0, 0, 0] }
})()
