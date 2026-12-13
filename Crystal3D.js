// Crystal3D.js — V17 B04: REAL 3D crystal cubes for the board (raw WebGL2, no library).
// Geometry: chamfered cube (faceted gem top, 4 bevel facets, 4 corner facets, octagonal walls) built once and shared by every cube (instanced, one draw call).
// Light: key + fill + rim + studio environment reflection + fresnel + controlled specular + edge highlight + wall AO. Per-colour material table (not just a tint).
// Camera: mild perspective centred on the board so cubes toward the edges show a sliver of side wall = real depth.
// Safety: game rules never depend on this file. If WebGL2 is missing, init fails, or the context is lost, body.gl3d is removed and the CSS/sprite cubes are shown again; state is untouched.
import {Anim} from './Anim.js';
const N_COL=6;
// per colour: base, deep, [specPow, specStrength, fresnel, metal], [facetContrast, innerGlow, frost, envStrength]
const MAT=[
 {n:'blue glossy crystal',  base:[.13,.40,.88],deep:[.02,.10,.46],p:[90,.95,.85,0],  q:[1.0,.60,0,.75]},
 {n:'emerald polished gem', base:[.14,.76,.20],deep:[0,.26,.09],  p:[150,1.15,.60,0],q:[1.3,.50,0,.85]},
 {n:'gold precious metal',  base:[.92,.60,.15],deep:[.38,.18,.02],p:[55,1.0,.45,.75],q:[.8,.30,0,1.0]},
 {n:'violet rich crystal',  base:[.64,.16,.88],deep:[.18,.02,.40],p:[100,.9,1.1,0],  q:[1.1,.85,0,1.1]},
 {n:'ruby dense gem',       base:[.88,.10,.13],deep:[.30,0,.04],  p:[115,.85,.50,0], q:[1.2,.40,0,.7]},
 {n:'cyan frosted crystal', base:[.10,.76,.86],deep:[0,.28,.40],  p:[28,.50,1.0,0],  q:[.9,.70,.65,.6]}];
const VS=`#version 300 es
precision highp float;
in vec3 a_pos;in vec3 a_nrm;in float a_reg;
in vec2 i_cell;in float i_col;in float i_birth;in float i_flag;
uniform vec2 u_view;uniform float u_cell;uniform float u_time;uniform float u_D;uniform float u_zmax;
out vec3 v_n;out vec3 v_loc;out float v_reg;out float v_col;out float v_glow;out float v_flag;
float eob(float k){float c1=1.70158,c3=c1+1.;return 1.+c3*pow(k-1.,3.)+c1*pow(k-1.,2.);}
void main(){
 float age=(u_time-i_birth);float k=clamp(age/.30,0.,1.);if(i_birth<0.)k=1.;
 float sc=mix(.72,1.,eob(k));float drop=(1.-k)*.55;      // settle: drops in with overshoot, then rests
 vec3 p=a_pos;p.xy*=sc;p.z=p.z*sc+drop;
 vec3 wp=vec3(i_cell+p.xy*u_cell,p.z*u_cell);
 vec2 c=u_view*.5;float s=u_D/(u_D-wp.z);vec2 sp=c+(wp.xy-c)*s;
 gl_Position=vec4(sp.x/u_view.x*2.-1.,1.-sp.y/u_view.y*2.,-wp.z/u_zmax,1.);
 v_n=a_nrm;v_loc=vec3(a_pos.xy,a_pos.z);v_reg=a_reg;v_col=i_col;v_glow=(1.-k)*(1.-k);v_flag=i_flag;}`;
const FS=`#version 300 es
precision highp float;
in vec3 v_n;in vec3 v_loc;in float v_reg;in float v_col;in float v_glow;in float v_flag;
uniform vec3 u_base[6];uniform vec3 u_deep[6];uniform vec4 u_p[6];uniform vec4 u_q[6];uniform float u_lite;
out vec4 o;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
 int ci=int(v_col+.5);vec3 base=u_base[ci],deep=u_deep[ci];vec4 P=u_p[ci],Q=u_q[ci];
 vec3 N=normalize(v_n);vec3 V=vec3(0.,0.,1.);
 vec3 L1=normalize(vec3(-.50,-.62,.78)),L2=normalize(vec3(.72,.55,.42));
 float d1=max(dot(N,L1),0.),d2=max(dot(N,L2),0.);
 float rad=length(v_loc.xy)*1.6;                              // 0 centre .. ~1 edge
 float glow=(1.-smoothstep(0.,.62,rad))*Q.y;                   // internal light, strongest at the heart of the top face
 vec3 body=mix(base,deep,smoothstep(.25,1.,rad)*.65);        // depth: deeper colour toward the rim
 vec3 col=body*(.26+.86*d1)+vec3(.55,.70,1.)*body*.20*d2;     // key + cool fill
 col+=base*glow*(.55+.25*v_glow);                              // inner glow
 float ft=1.-max(dot(N,V),0.);float fres=pow(ft,3.)*P.z;       // fresnel rim
 vec3 H=normalize(L1+V);float sp=pow(max(dot(N,H),0.),P.x)*P.y; // controlled specular
 vec3 R=reflect(-V,N);float box=pow(clamp(dot(R,normalize(vec3(-.45,-.75,.55))),0.,1.),7.);
 float sky=smoothstep(-.6,.9,-R.y)*.22;
 vec3 envc=mix(vec3(1.),base*1.4+.2,P.w);vec3 env=(box*.9+sky)*envc*Q.w;
 float frost=Q.z;if(frost>0.){float g=hash(floor(v_loc.xy*46.));sp*=mix(1.,.45,frost);env*=mix(1.,.6,frost);col*=1.-frost*.10*g;col+=frost*.06;}
 float lit=1.-u_lite;                                          // low-power: fewer terms
 col+=(env+sp)*lit+sp*u_lite;col+=fres*mix(base,vec3(1.),.45)*.42*lit;
 if(v_reg<.5){float f=abs(v_n.x)+abs(v_n.y);col*=1.-(.05*Q.x)*f*3.;}                       // facet contrast on the gem top
 if(v_reg>.5&&v_reg<1.5){float e=smoothstep(.40,.50,max(abs(v_loc.x),abs(v_loc.y)));col+=vec3(1.)*e*d1*.22;}  // polished edge highlight
 if(v_reg>1.5){float h=clamp(v_loc.z/.34,0.,1.);col*=mix(.28,.72,h);}                       // wall ambient occlusion
 col+=vec3(1.,.95,.8)*v_glow*.35;                              // placement flash
 col*=1.+v_flag*.55;col=mix(col,col*vec3(1.1,1.1,1.1)+.06*v_flag,v_flag);
 col=col/(1.+col*.10);o=vec4(clamp(col,0.,1.),1.);}`;
// ---- geometry: chamfered cube, unit footprint (x,y in [-.5,.5]*S), z up
function buildGeometry(){
 const S=.45,B=.11,Z=.34,F=.05,I=S-B;const V=[];                       // half size, bevel, top height, gem-top facet lift, inner half
 const tri=(a,b,c,reg)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const m=Math.hypot(n[0],n[1],n[2])||1;n=n.map(x=>x/m);[a,b,c].forEach(p=>V.push(p[0],p[1],p[2],n[0],n[1],n[2],reg))};
 const C=[0,0,Z+F];                                                    // gem top apex (slightly raised centre = 4 facets)
 const q=[[-I,-I,Z],[I,-I,Z],[I,I,Z],[-I,I,Z]];
 for(let i=0;i<4;i++)tri(q[i],q[(i+1)%4],C,0);
 const o=[[-S,-I,Z-B],[-I,-S,Z-B],[I,-S,Z-B],[S,-I,Z-B],[S,I,Z-B],[I,S,Z-B],[-I,S,Z-B],[-S,I,Z-B]];       // octagon at the bevel foot
 // edge bevels (quads) : top edge i -> octagon side
 tri(q[0],o[2],o[1],1);tri(q[0],q[1],o[2],1);          // bottom edge (y=-I)
 tri(q[1],o[4],o[3],1);tri(q[1],q[2],o[4],1);          // right edge
 tri(q[2],o[6],o[5],1);tri(q[2],q[3],o[6],1);          // top edge
 tri(q[3],o[0],o[7],1);tri(q[3],q[0],o[0],1);          // left edge
 // corner facets
 tri(q[0],o[1],o[0],1);tri(q[1],o[3],o[2],1);tri(q[2],o[5],o[4],1);tri(q[3],o[7],o[6],1);
 // octagonal walls down to z=0
 for(let i=0;i<8;i++){const a=o[i],b=o[(i+1)%8],a0=[a[0],a[1],0],b0=[b[0],b[1],0];tri(a,a0,b0,2);tri(a,b0,b,2)}
 return new Float32Array(V);}
const GEO=buildGeometry(),VCOUNT=GEO.length/7;
export const Crystal3D=(()=>{
 let host=null,cv=null,gl=null,prog=null,vao=null,geoBuf=null,instBuf=null,loc={},on=false,lost=false,level='high',dprCap=2,lite=0,cellsEl=null,N=8,
     inst=new Float32Array(64*5),prev=new Int8Array(64),births=new Float32Array(64).fill(-1),flags=new Float32Array(64),grid=null,t0=performance.now(),activeUntil=0,
     cssW=0,cssH=0,res={programs:0,buffers:0,vaos:0},made=0,frames=0,lastSig='',failReason='',onState=null;
 const now=()=>(performance.now()-t0)/1000;
 const setBody=v=>{if(typeof document!=='undefined')document.body.classList.toggle('gl3d',!!v)};
 const mkShader=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(s);gl.deleteShader(s);throw new Error('shader: '+e)}return s};
 function build(){
  const vs=mkShader(gl.VERTEX_SHADER,VS),fs=mkShader(gl.FRAGMENT_SHADER,FS);prog=gl.createProgram();gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error('link: '+gl.getProgramInfoLog(prog));gl.deleteShader(vs);gl.deleteShader(fs);res.programs++;
  ['a_pos','a_nrm','a_reg','i_cell','i_col','i_birth','i_flag'].forEach(n=>loc[n]=gl.getAttribLocation(prog,n));
  ['u_view','u_cell','u_time','u_D','u_zmax','u_lite'].forEach(n=>loc[n]=gl.getUniformLocation(prog,n));
  ['u_base','u_deep','u_p','u_q'].forEach(n=>loc[n]=gl.getUniformLocation(prog,n+'[0]'));
  vao=gl.createVertexArray();res.vaos++;gl.bindVertexArray(vao);
  geoBuf=gl.createBuffer();res.buffers++;gl.bindBuffer(gl.ARRAY_BUFFER,geoBuf);gl.bufferData(gl.ARRAY_BUFFER,GEO,gl.STATIC_DRAW);
  const st=7*4;gl.enableVertexAttribArray(loc.a_pos);gl.vertexAttribPointer(loc.a_pos,3,gl.FLOAT,false,st,0);gl.enableVertexAttribArray(loc.a_nrm);gl.vertexAttribPointer(loc.a_nrm,3,gl.FLOAT,false,st,12);gl.enableVertexAttribArray(loc.a_reg);gl.vertexAttribPointer(loc.a_reg,1,gl.FLOAT,false,st,24);
  instBuf=gl.createBuffer();res.buffers++;gl.bindBuffer(gl.ARRAY_BUFFER,instBuf);gl.bufferData(gl.ARRAY_BUFFER,inst.byteLength,gl.DYNAMIC_DRAW);
  const is=5*4;[['i_cell',2,0],['i_col',1,8],['i_birth',1,12],['i_flag',1,16]].forEach(([n,sz,off])=>{gl.enableVertexAttribArray(loc[n]);gl.vertexAttribPointer(loc[n],sz,gl.FLOAT,false,is,off);gl.vertexAttribDivisor(loc[n],1)});
  gl.bindVertexArray(null);
  gl.useProgram(prog);gl.uniform3fv(loc.u_base,MAT.flatMap(m=>m.base));gl.uniform3fv(loc.u_deep,MAT.flatMap(m=>m.deep));gl.uniform4fv(loc.u_p,MAT.flatMap(m=>m.p));gl.uniform4fv(loc.u_q,MAT.flatMap(m=>m.q));
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);}
 function freeGL(){if(!gl)return;try{if(!gl.isContextLost()){if(instBuf){gl.deleteBuffer(instBuf);res.buffers--}if(geoBuf){gl.deleteBuffer(geoBuf);res.buffers--}if(vao){gl.deleteVertexArray(vao);res.vaos--}if(prog){gl.deleteProgram(prog);res.programs--}}}catch(e){}
  instBuf=geoBuf=vao=prog=null;if(gl.isContextLost()){res.buffers=res.vaos=res.programs=0}}
 function fail(why){failReason=why;on=false;setBody(false);Anim.cancel('gl3d');if(onState)onState(false,why)}
 function onLost(e){e.preventDefault();lost=true;on=false;setBody(false);Anim.cancel('gl3d');res.buffers=res.vaos=res.programs=0;instBuf=geoBuf=vao=prog=null;if(onState)onState(false,'context lost')}
 function onRestored(){lost=false;try{build();on=true;sizeCanvas(true);pushInst(true);setBody(true);wake(600);if(onState)onState(true,'context restored')}catch(err){fail(String(err.message||err))}}
 function sizeCanvas(force){if(!cv||!host)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,dprCap);const bw=Math.round(w*d),bh=Math.round(h*d);
  if(force||w!==cssW||h!==cssH||cv.width!==bw||cv.height!==bh){cssW=w;cssH=h;cv.width=bw;cv.height=bh;cv.style.width=w+'px';cv.style.height=h+'px';wake(80)}}
 function pushInst(force){if(!gl||!on||!instBuf)return;let n=0;const cs=cssW/N,g=grid;if(!g)return;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const i=r*N+c,v=g[r][c];if(!v)continue;const o=n*5;inst[o]=(c+.5)*cs;inst[o+1]=(r+.5)*cs;inst[o+2]=(v-1)%N_COL;inst[o+3]=births[i];inst[o+4]=flags[i];n++}
  inst._n=n;gl.bindBuffer(gl.ARRAY_BUFFER,instBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,inst,0,n*5)}
 function draw(){if(!gl||!on||gl.isContextLost()||!cssW)return;const t=now();
  // read the live "about to clear" highlight from the DOM (class set by the existing preview code) so that feedback still shows on 3D cubes
  let ch=false;if(cellsEl){for(let i=0;i<cellsEl.length;i++){const f=cellsEl[i].classList.contains('clr')?1:0;if(flags[i]!==f){flags[i]=f;ch=true}}}
  if(ch)pushInst();
  gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const n=inst._n|0;if(n){gl.useProgram(prog);gl.uniform2f(loc.u_view,cssW,cssH);gl.uniform1f(loc.u_cell,cssW/N);gl.uniform1f(loc.u_time,t);gl.uniform1f(loc.u_D,cssW*1.5);gl.uniform1f(loc.u_zmax,cssW/N*1.2);gl.uniform1f(loc.u_lite,lite);
   gl.bindVertexArray(vao);gl.drawArraysInstanced(gl.TRIANGLES,0,VCOUNT,n);gl.bindVertexArray(null)}
  frames++}
 function wake(ms){activeUntil=Math.max(activeUntil,performance.now()+ms);if(!on||Anim.has('gl3d'))return;
  Anim.drive('gl3d',()=>{draw();if(performance.now()<activeUntil)return true;for(let i=0;i<64;i++)if(births[i]>=0&&now()-births[i]<.4)return true;return false})}
 return{
  get supported(){return !!(typeof document!=='undefined'&&document.createElement('canvas').getContext('webgl2'))},
  get on(){return on},get lost(){return lost},get failReason(){return failReason},materials:MAT,
  onState(cb){onState=cb},
  // attach to the board element: creates the canvas (z-index between the cells and the effects) and the GL resources
  attach(hostEl,cellEls,n){if(cv)return on;host=hostEl;cellsEl=cellEls;N=n||8;
   cv=document.createElement('canvas');cv.id='gl3d';cv.setAttribute('aria-hidden','true');host.appendChild(cv);
   cv.addEventListener('webglcontextlost',onLost);cv.addEventListener('webglcontextrestored',onRestored);
   return dprCap>0?this.enable():false},
  enable(){if(!cv||on)return on;try{gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,depth:true,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!gl){fail('WebGL2 unavailable');return false}
    build();on=true;made++;sizeCanvas(true);pushInst(true);setBody(true);wake(600);if(onState)onState(true,'');return true}catch(err){fail(String(err.message||err));return false}},
  // release every GPU resource (used on low quality / dispose / quality switches); CSS cubes return immediately
  disable(){if(!cv)return;on=false;setBody(false);Anim.cancel('gl3d');freeGL();if(gl&&!gl.isContextLost()){const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}gl=null;
   const c=cv.cloneNode(false);cv.removeEventListener('webglcontextlost',onLost);cv.removeEventListener('webglcontextrestored',onRestored);cv.replaceWith(c);cv=c;cv.addEventListener('webglcontextlost',onLost);cv.addEventListener('webglcontextrestored',onRestored);lost=false;cssW=cssH=0;if(onState)onState(false,'disabled')},
  dispose(){this.disable();if(cv){cv.remove();cv=null}host=null;cellsEl=null},
  setLevel(l,cfg){level=l;const want=cfg&&cfg.gl>0;dprCap=cfg?cfg.gl:2;lite=cfg&&cfg.lite?1:0;if(!cv)return;if(want&&!on&&!lost&&!failReason)this.enable();else if(!want&&on)this.disable();else if(on){sizeCanvas(true);wake(200)}},
  resize(){if(on)sizeCanvas(false)},
  // grid sync from the game state; newly filled cells get the settle animation
  sync(g,animate){grid=g;const t=now();for(let r=0;r<N;r++)for(let c=0;c<N;c++){const i=r*N+c,v=g[r][c]|0;if(v&&!prev[i])births[i]=animate?t:-1;else if(!v)births[i]=-1;prev[i]=v}
   if(on){pushInst();wake(animate?520:120)}},
  invalidate(ms){wake(ms||120)},
  stats(){return{on,lost,supported:undefined,failReason,level,dprCap,frames,created:made,cubes:inst._n|0,canvas:cv?[cv.width,cv.height]:null,resources:{...res},triangles:VCOUNT/3,materials:MAT.length}}
 }})();
