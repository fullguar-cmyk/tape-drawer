// Draws Swarm with three.js: a floor on springs, liquid light, 24 creatures and the glow
// The liquid follows Driftfield (MIT, (c) 2026 Louis Emmett). The blast recipe follows Neon Surge (MIT, (c) 2026 nnnnnnnnnke)
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
import * as SEA from './sea.js?v=3';
import {REALMS,beastFor} from './realms.js?v=3';
const TAU=Math.PI*2, {sin,cos,min,max,abs,sqrt,exp,floor,round}=Math;
export const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const gon=(n,r=1,a=0,r2=r)=>Array.from({length:n},(_,i)=>{const q=a+i*TAU/n, R=i%2?r2:r;return[cos(q)*R,sin(q)*R]});
const bar=(x,y,w,h)=>[[x+w,y+h],[x-w,y+h],[x-w,y-h],[x+w,y-h]];
// Every creature has its own outline. They face right
const SHAPES={
ship:[[[1.35,0],[-.75,.95],[-.3,0],[-.75,-.95]],gon(8,.2)],
thud:[gon(4,1.1),gon(4,.45)],
snap:[[[1.35,0],[-.7,.85],[-.15,0],[-.7,-.85]]],
flam:[[[0,0],[1,.8],[1,-.8]],[[0,0],[-1,-.8],[-1,.8]]],
magpie:[[[1.2,0],[.1,.3],[-.35,1.15],[-.75,.9],[-.35,0],[-.75,-.9],[-.35,-1.15],[.1,-.3]]],
roll:[bar(0,0,.38,1.05),bar(0,0,.05,.6)],
crash:[gon(24,1.05,0,.93),gon(12,.62,0,.35)],
drone:[gon(3,1.15),gon(3,.5,Math.PI)],
sub:[gon(22,1),gon(16,.66),gon(10,.3)],
wob:[gon(14,1.08,0,.9),gon(6,.3)],
mute:[[[1.05,0],[.85,.8],[.35,1.15],[.55,.6],[.65,0],[.55,-.6],[.35,-1.15],[.85,-.8]],gon(4,.62,Math.PI/4)],
rumble:[gon(6,.78),bar(0,.95,.95,.16),bar(0,-.95,.95,.16)],
throb:[gon(18,1),gon(3,.5)],
vibrato:[[[1.1,0],[.3,.3],[0,1.1],[-.3,.3],[-1.1,0],[-.3,-.3],[0,-1.1],[.3,-.3]].map(([x,y],i)=>i%2?[x*1.25-y*.55,y*1.25+x*.55]:[x,y])],
choir:[[[1.15,0],[.2,.95],[-.85,.6],[-.85,-.6],[.2,-.95]],bar(.25,.38,.1,.1),bar(.25,-.38,.1,.1)],
link:[gon(6,.8)],
echo:[[[1.35,0],[-.75,.95],[-.3,0],[-.75,-.95]],[[.6,0],[-.38,.45],[-.12,0],[-.38,-.45]]],
solo:[gon(5,.95),[[1.6,.14],[.9,.14],[.9,-.14],[1.6,-.14]]],
harmony:[[[.35,1.05],[-.35,1.05],[-.35,.35],[-1.05,.35],[-1.05,-.35],[-.35,-.35],[-.35,-1.05],[.35,-1.05],[.35,-.35],[1.05,-.35],[1.05,.35],[.35,.35]]],
refrain:[bar(.75,0,.2,1),bar(.18,0,.07,1),gon(6,.2).map(([x,y])=>[x-.5,y+.42]),gon(6,.2).map(([x,y])=>[x-.5,y-.42])],
hats:[[[1.1,0],[-.8,.6],[-.8,-.6]]],
chime:[[[0,1.35],[.62,0],[0,-1.35],[-.62,0]],bar(0,0,.3,.05)],
static:[Array.from({length:14},(_,i)=>{const q=i*TAU/14, r=i%2?[.45,.6,.38][i%3]:[1.2,.9,1.05][i%3];return[cos(q)*r,sin(q)*r]})],
spark:[gon(4,1,0,.42)],
glint:[gon(8,1.3,0,.34)],
needle:[[[1.7,0],[0,.32],[-1.2,0],[0,-.32]]]};
const QV='attribute vec3 position;varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', HP='precision highp float;';
export function create(canvas){
const gl=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});gl.autoClear=false;
const ctx=gl.getContext(), half=!!(gl.extensions.has('EXT_color_buffer_float')||gl.extensions.has('EXT_color_buffer_half_float')), type=half?T.HalfFloatType:T.UnsignedByteType;
const scene=new T.Scene(), cam=new T.PerspectiveCamera(46,1,1,400), look=new T.Vector3(0,0,0);
let W=1,H=1,K=1,HX=23,HY=40,liquid=half,clock=0,shakeT=0;
// ---- Full-screen passes ----
const tri=new T.BufferGeometry();tri.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const quadMesh=new T.Mesh(tri);quadMesh.frustumCulled=false;const qs=new T.Scene();qs.add(quadMesh);const qc=new T.Camera();
const pass=(f,u)=>new T.RawShaderMaterial({vertexShader:HP+QV,fragmentShader:HP+'varying vec2 v;'+f,uniforms:Object.fromEntries(Object.entries(u).map(([k,x])=>[k,{value:x}])),depthTest:false,depthWrite:false});
const run=(m,to,u)=>{for(const k in u)m.uniforms[k].value=u[k];quadMesh.material=m;gl.setRenderTarget(to);gl.render(qs,qc)};
const target=(w,h,o={})=>new T.WebGLRenderTarget(max(1,round(w)),max(1,round(h)),{type,depthBuffer:false,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});

// ---- Liquid light: one swirl that carries every blast ----
const SP=10, pair=(w,h)=>{let a=target(w,h),b=target(w,h);return{get r(){return a},get w(){return b},flip(){[a,b]=[b,a]},drop(){a.dispose();b.dispose()}}};
let vel=null,dye=null,prs=null,div=null,curl=null,tx=new T.Vector2();const queue=[];
const near=c=>`float l=texture2D(${c},v-vec2(x.x,0.)).x,r=texture2D(${c},v+vec2(x.x,0.)).x,b=texture2D(${c},v-vec2(0.,x.y)).x,t=texture2D(${c},v+vec2(0.,x.y)).x;`;
const M={splat:pass(`uniform sampler2D a;uniform float asp,rad;uniform int n;uniform vec2 p[${SP}];uniform vec3 c[${SP}];uniform vec2 s[${SP}];void main(){vec3 o=vec3(0.);for(int i=0;i<${SP};i++){if(i>=n)break;vec2 d=v-p[i];d.x*=asp;float g=exp(-dot(d,d)/s[i].x);o+=g*c[i];if(rad>.5){vec2 q=d/(length(d)+1e-4);q.x/=asp;o.xy+=q*s[i].y*g;}}gl_FragColor=vec4(texture2D(a,v).xyz+o,1.);}`,{a:null,asp:1,rad:0,n:0,p:Array.from({length:SP},()=>new T.Vector2()),c:Array.from({length:SP},()=>new T.Vector3()),s:Array.from({length:SP},()=>new T.Vector2())}),
move:pass('uniform sampler2D a,b;uniform float dt,k;void main(){gl_FragColor=texture2D(b,clamp(v-dt*texture2D(a,v).xy,0.,1.))/(1.+k*dt);}',{a:null,b:null,dt:0,k:0}),
curl:pass('uniform sampler2D a;uniform vec2 x;void main(){float l=texture2D(a,v-vec2(x.x,0.)).y,r=texture2D(a,v+vec2(x.x,0.)).y,b=texture2D(a,v-vec2(0.,x.y)).x,t=texture2D(a,v+vec2(0.,x.y)).x;gl_FragColor=vec4(.5*(r-l-t+b),0.,0.,1.);}',{a:null,x:tx}),
swirl:pass(`uniform sampler2D a,b0;uniform vec2 x;uniform float dt;void main(){${near('b0')}vec2 f=vec2(abs(t)-abs(b),abs(r)-abs(l));f=f/(length(f)+1e-5)*13.*texture2D(b0,v).x;f.y*=-1.;gl_FragColor=vec4(clamp(texture2D(a,v).xy+f*dt,-2.5,2.5),0.,1.);}`,{a:null,b0:null,x:tx,dt:0}),
div:pass('uniform sampler2D a;uniform vec2 x;void main(){gl_FragColor=vec4(.5*(texture2D(a,v+vec2(x.x,0.)).x-texture2D(a,v-vec2(x.x,0.)).x+texture2D(a,v+vec2(0.,x.y)).y-texture2D(a,v-vec2(0.,x.y)).y),0.,0.,1.);}',{a:null,x:tx}),
press:pass(`uniform sampler2D a,d;uniform vec2 x;uniform float k;void main(){${near('a')}gl_FragColor=vec4(((l+r+b+t)*k-texture2D(d,v).x)*.25,0.,0.,1.);}`,{a:null,d:null,x:tx,k:1}),
grad:pass(`uniform sampler2D a,p;uniform vec2 x;void main(){${near('p')}gl_FragColor=vec4(texture2D(a,v).xy-vec2(r-l,t-b),0.,1.);}`,{a:null,p:null,x:tx})};
function pool(){for(const o of[vel,dye,prs])o?.drop();div?.dispose();curl?.dispose();vel=null;if(!half)return;const s=112/max(HX,HY), w=round(HX*s), h=round(HY*s);vel=pair(w,h);dye=pair(w*2,h*2);prs=pair(w,h);div=target(w,h);curl=target(w,h);tx.set(1/w,1/h);for(const o of[vel,dye,prs]){for(let i=0;i<2;i++){gl.setRenderTarget(o.w);gl.setClearColor(0,1);gl.clear();o.flip()}}queue.length=0}
function pour(dt){if(!liquid||!vel||dt<=0)return;dt=min(dt,1/30);const u=M.splat.uniforms, step=(m,o,x)=>{run(m,o.w,x);o.flip()};
if(queue.length){queue.forEach((q,i)=>{u.p.value[i].set(q[0]/HX*.5+.5,q[1]/HY*.5+.5);u.s.value[i].set((q[2]/HY*.5)**2,q[3]);u.c.value[i].set(q[4],q[5],0)});const n=queue.length;step(M.splat,vel,{a:vel.r.texture,asp:HX/HY,rad:1,n});queue.forEach((q,i)=>{const c=q[6];u.c.value[i].set(c[0]*q[7],c[1]*q[7],c[2]*q[7])});step(M.splat,dye,{a:dye.r.texture,rad:0,n});queue.length=0}
run(M.curl,curl,{a:vel.r.texture});step(M.swirl,vel,{a:vel.r.texture,b0:curl.texture,dt});run(M.div,div,{a:vel.r.texture});
for(let i=0;i<11;i++)step(M.press,prs,{a:prs.r.texture,d:div.texture,k:i?1:.8});step(M.grad,vel,{a:vel.r.texture,p:prs.r.texture});
step(M.move,vel,{a:vel.r.texture,b:vel.r.texture,dt,k:.3});step(M.move,dye,{a:vel.r.texture,b:dye.r.texture,dt,k:1.05})}

// ---- The floor: a net of springs. Blasts, shots and bass all pull on the same net ----
const GAP=1.25, PAD=5;let nx=0,ny=0,ox,oy,ux,uy,hot,off=null,floorMesh=null;
const FU={dyeT:{value:null},dyeK:{value:0},half:{value:new T.Vector2()},ca:{value:new T.Vector3()},cb:{value:new T.Vector3()},kind:{value:0},beat:{value:0},me:{value:new T.Vector2()},edge:{value:0},vizT:{value:null},velT:{value:null},vizK:{value:0},eye:{value:new T.Vector4(0,0,1,1)},gain:{value:1},swirl:{value:0},t:{value:0},song:{value:0},night:{value:0},loud:{value:0},bp:{value:0},tk:{value:0},prog:{value:0}};
const floorVert=`attribute vec3 o;varying vec2 g;varying float h;void main(){g=position.xy;h=o.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy+o.xy,-min(6.,length(o.xy)*.9),1.);}`;
// Every skin draws the same grid lines, a and b, and then colors them in its own way
const floorHead=`uniform sampler2D dyeT,vizT,velT;uniform float vizK,gain,swirl,dyeK,kind,beat,edge,t,song;uniform vec2 hf,me;uniform vec4 eye;uniform vec3 ca,cb;varying vec2 g;varying float h;
`, floorGrid=`
float ln(float c,float w){float f=max(fwidth(c),1e-4);float d=abs(fract(c-.5)-.5)/f;return(1.-smoothstep(w,w+1.,d))*(1.-smoothstep(.2,.5,f));}
void main(){vec2 q=abs(g)-hf;float out_=max(q.x,q.y);float a,b;
if(kind<.5){a=max(ln(g.x/2.5,.35),ln(g.y/2.5,.35));b=max(ln(g.x/10.,.8),ln(g.y/10.,.8));}
else if(kind<1.5){vec2 r=vec2(g.x+g.y,g.x-g.y)*.7071;a=max(ln(r.x/2.8,.35),ln(r.y/2.8,.35));b=max(ln(r.x/11.2,.8),ln(r.y/11.2,.8));}
else if(kind<2.5){float R=length(g);float an=atan(g.y,g.x)/6.28318;a=ln(R/1.5,.35);b=max(ln(R/7.5,.8),ln(an*12.,.5)*smoothstep(4.,9.,R));}
else{float w=g.y+sin(g.x*.32+t*.35)*1.1;a=ln(w/1.9,.35);b=max(ln(w/9.5,.8),ln(g.x/9.5,.5));}
`, floorEnd=`float n=exp(-dot(g-me,g-me)/90.), hh=clamp(h,0.,2.5), in_=1.-smoothstep(-.02,.02,out_);
vec3 c=vec3(.017,.009,.021)+ca*.012;
// The visualizer is the floor. It stays dark around your ship and brightens toward the walls, so creatures stay clear
float vis=step(.001,vizK);if(vis>.5){vec2 u=(g-eye.xy*.6)/eye.zw*.47+.5;if(swirl>0.)u-=clamp(texture2D(velT,g/hf*.5+.5).xy,-1.5,1.5)*swirl;vec3 m=texture2D(vizT,u).rgb*gain;m=max(vec3(0.),mix(vec3(dot(m,vec3(.3,.55,.15))),m,1.5));float L=max(m.r,max(m.g,m.b))+1e-4;vec3 hue=m/L;hue=mix(mix(cb,ca,smoothstep(.2,.9,L)),hue,smoothstep(.08,.5,1.-min(hue.r,min(hue.g,hue.b))));float rim=max(abs(g.x)/hf.x,abs(g.y)/hf.y);c+=hue*pow(1.-exp(-L*1.5),1.5)*vizK*(1.+hh*1.3+beat*.25)*mix(.4,1.,smoothstep(4.,15.,distance(g,me)))*mix(.8,1.9,smoothstep(.62,1.,rim));}
c+=(ca*a*(.10+n*.12+beat*.05)+cb*b*(.12+n*.13+beat*.15))*(1.-vis*.35);c+=mix(cb,vec3(1.,.95,.85),.35)*(a*.7+b*.9+.05)*hh;
if(dyeK>0.){vec3 d=texture2D(dyeT,g/hf*.5+.5).rgb*dyeK;c+=d/(1.+d)*(.42+a*.5);}
c*=in_;float wall=exp(-abs(out_)*3.2), fw=1.-smoothstep(.06,.2,abs(out_));vec3 wc=mix(cb,vec3(1.,.16,.1),edge*exp(-dot(g-me,g-me)/260.));
c+=wc*(wall*(.35+beat*.25+edge*.7)+fw*1.25);c+=ca*(1.-in_)*exp(-out_*1.1)*.05;gl_FragColor=vec4(c,1.);}`;
const floorOf=(top,end)=>new T.ShaderMaterial({uniforms:FU,depthTest:false,depthWrite:false,vertexShader:floorVert,fragmentShader:floorHead+top+floorGrid+end});let floorMat=null, skin='grid';const floors={}, SKIN={grid:()=>floorOf('',floorEnd),sea:()=>floorOf(SEA.floorTop,SEA.floorEnd)};for(const k in REALMS)SKIN[k]=()=>floorOf(REALMS[k].top,REALMS[k].end);
// What the current skin changes: names, colors, shapes, and whether it's a light picture. Nothing for the neon grid
const PAPER={...SEA,light:true,clear:[.62,.49,.31],shade:[.95,.95,.86]};let look2=null;
FU.hf=FU.half;
function arena(hx,hy,tape,map='grid'){HX=hx;HY=hy;skin=SKIN[map]?map:'grid';look2=skin==='sea'?PAPER:REALMS[skin]||null;if(look2?.a)tape={...tape,a:look2.a,b:look2.b};floorMat=floors[skin]??=SKIN[skin]();lights.material=look2?.light?rayPaper:rayGlow;shades.material.uniforms.c.value.set(...(look2?.light?look2.shade||[.97,.98,1]:[.008,.004,.012]));lastSea.uniforms.rim.value.set(...(skin==='sea'?[.66,.5,.36]:[.50,.66,.82]));last.uniforms.pap.value.set(...(look2?.paper||[1,.945,.83]));last.uniforms.dark.value.set(...(look2?.ink||[.11,.05,.1]));const lift=c=>{const m=max(...c);return m<.35?[.62,.36,.6]:min(...c)>.9?[1,.9,.74]:c};FU.ca.value.set(...lift(rgb(tape.a)));FU.cb.value.set(...lift(rgb(tape.b)));FU.kind.value=tape.k;FU.half.value.set(hx,hy);
nx=round((hx+PAD)*2/GAP)+1;ny=round((hy+PAD)*2/GAP)+1;const n=nx*ny, pos=new Float32Array(n*3), idx=[];ox=new Float32Array(n);oy=new Float32Array(n);ux=new Float32Array(n);uy=new Float32Array(n);hot=new Float32Array(n);
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i;pos[k*3]=i*GAP-(nx-1)*GAP/2;pos[k*3+1]=j*GAP-(ny-1)*GAP/2;if(i&&j)idx.push(k-nx-1,k-nx,k,k-nx-1,k,k-1)}
floorMesh?.geometry.dispose();if(floorMesh)scene.remove(floorMesh);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));off=new T.BufferAttribute(new Float32Array(n*3),3);off.setUsage(T.DynamicDrawUsage);geo.setAttribute('o',off);geo.setIndex(idx);floorMesh=new T.Mesh(geo,floorMat);floorMesh.frustumCulled=false;scene.add(floorMesh);pool();frameUp()}
const cell=(x,y)=>[(x+(nx-1)*GAP/2)/GAP,(y+(ny-1)*GAP/2)/GAP];
function around(x,y,r,f){const[ci,cj]=cell(x,y),R=r*2.1/GAP;for(let j=max(1,floor(cj-R));j<=min(ny-2,cj+R);j++)for(let i=max(1,floor(ci-R));i<=min(nx-2,ci+R);i++){const dx=(i-ci)*GAP,dy=(j-cj)*GAP;f(j*nx+i,dx,dy,exp(-(dx*dx+dy*dy)/(r*r)))}}
const heatUp=(k,v)=>{hot[k]=min(2.5,hot[k]+v)};
// A blast pushes out, a negative one pulls in. The liquid gets the same shove
function push(x,y,r,f,c=[1,1,1],heat=.6,ink=1){around(x,y,r,(k,dx,dy,g)=>{const d=sqrt(dx*dx+dy*dy)+.4;ux[k]+=dx/d*f*g;uy[k]+=dy/d*f*g;heatUp(k,g*heat)});if(liquid&&ink&&queue.length<SP)queue.push([x,y,r*.8,max(-1,min(1.3,f*.02)),0,0,c,ink*.55])}
function drag(x,y,vx,vy,r,c,ink=.12){around(x,y,r,(k,dx,dy,g)=>{ux[k]+=vx*g;uy[k]+=vy*g});if(liquid&&ink&&queue.length<SP-3)queue.push([x,y,r*.8,0,vx*.012,vy*.02,c,ink])}
const flow=(x,y)=>{const[i,j]=cell(x,y).map(round);const k=max(0,min(ny-1,j))*nx+max(0,min(nx-1,i));return[ux[k],uy[k]]};
function spring(dt){const n=min(3,max(1,round(dt*90))), h=min(dt,.05)/n;for(let s=0;s<n;s++){for(let j=1;j<ny-1;j++)for(let i=1,k=j*nx+1;i<nx-1;i++,k++){ux[k]+=((ox[k-1]+ox[k+1]+ox[k-nx]+ox[k+nx]-4*ox[k])*210-ox[k]*26-ux[k]*3.4)*h;uy[k]+=((oy[k-1]+oy[k+1]+oy[k-nx]+oy[k+nx]-4*oy[k])*210-oy[k]*26-uy[k]*3.4)*h}
for(let k=0;k<ox.length;k++){ox[k]+=ux[k]*h;oy[k]+=uy[k]*h}}const a=off.array, fade=exp(-dt*3.6);for(let k=0;k<ox.length;k++){const m=ox[k]*ox[k]+oy[k]*oy[k];if(m>16){const q=4/sqrt(m);ox[k]*=q;oy[k]*=q}hot[k]*=fade;a[k*3]=ox[k];a[k*3+1]=oy[k];a[k*3+2]=hot[k]}off.needsUpdate=true}

// ---- Soft shadows, so nothing gets lost against the visualizer ----
const SM=700, sg=new T.InstancedBufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));sg.setIndex([0,1,2,0,2,3]);const sp=new T.InstancedBufferAttribute(new Float32Array(SM*4),4);sp.setUsage(T.DynamicDrawUsage);sg.setAttribute('p',sp);let sn=0;
const shades=new T.Mesh(sg,new T.ShaderMaterial({uniforms:{c:{value:new T.Vector3(.008,.004,.012)}},transparent:true,depthTest:false,depthWrite:false,vertexShader:'attribute vec4 p;varying vec2 v;varying float k;void main(){v=position.xy;k=p.w;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy*p.z+p.xy,0.,1.);}',fragmentShader:'uniform vec3 c;varying vec2 v;varying float k;void main(){float r=length(v);gl_FragColor=vec4(c,k*(c.r>.5?.62*(1.-smoothstep(.1,.85,r)):1.-smoothstep(.35,1.,r)));}'}));shades.frustumCulled=false;shades.renderOrder=2;scene.add(shades);
const shade=(x,y,r,k)=>{if(!FU.vizK.value&&!look2||sn>=SM)return;const i=sn++*4,a=sp.array;a[i]=x;a[i+1]=y;a[i+2]=r;a[i+3]=k};
let film=null;const viz=c=>{film?.dispose();film=null;if(c){film=new T.CanvasTexture(c);film.generateMipmaps=false;film.minFilter=film.magFilter=T.LinearFilter;film.wrapS=film.wrapT=T.MirroredRepeatWrapping;film.colorSpace=T.NoColorSpace}else FU.vizK.value=0;FU.vizT.value=film};
const vizDrawn=()=>{if(film)film.needsUpdate=true};
// ---- Creatures: dark bodies with a bright edge, one batch per kind ----
const beastOf=fragmentShader=>new T.ShaderMaterial({uniforms:{night:FU.night},transparent:true,depthTest:false,depthWrite:false,vertexShader:'attribute float e;attribute vec4 p,c;varying float s;varying vec4 q;void main(){s=e;q=c;float a=p.z;vec2 w=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*p.w+p.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(w,0.,1.);}',fragmentShader}),
beastGlow='varying float s;varying vec4 q;void main(){gl_FragColor=s>.5?vec4(q.rgb*(1.5+max(0.,q.a-1.)),min(1.,q.a)):vec4(q.rgb*(.13+max(0.,q.a-1.)*.5),.9*min(1.,q.a));}';
const MAX=160, kits={};
// A skin's creatures are built the first time it's used. Shapes are outlines, or [paint, outline]
function kit(){if(kits[skin])return kits[skin];const sets=kits[skin]={}, R=REALMS[skin], beastMat=beastOf(skin==='sea'?SEA.beast:R?beastFor(R):beastGlow);for(const[name,polys]of Object.entries(skin==='sea'?SEA.SHAPES:R?{...SHAPES,...R.shapes}:SHAPES)){const P=[],E=[],I=[], paints=typeof polys[0][0]==='number';const th=paints?.09:look2?.light?.13:name==='ship'?.2:.17;
for(const one of polys){const pts=paints?one[1]:one, paint=paints?one[0]:0;let area=0;pts.forEach((p,i)=>{const n=pts[(i+1)%pts.length];area+=p[0]*n[1]-n[0]*p[1]});const p=area<0?[...pts].reverse():pts, n=p.length, size=max(...p.map(q=>max(abs(q[0]),abs(q[1])))), t=min(th,size*.55);
const shape=T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]), b0=P.length/3;p.forEach(q=>{P.push(q[0],q[1],0);E.push(paint)});shape.forEach(f=>I.push(...f.map(i=>i+b0)));
const b1=P.length/3;p.forEach((q,i)=>{const a=p[(i+n-1)%n],c=p[(i+1)%n];let ax=q[0]-a[0],ay=q[1]-a[1],cx=c[0]-q[0],cy=c[1]-q[1];const la=Math.hypot(ax,ay)||1,lc=Math.hypot(cx,cy)||1;ax/=la;ay/=la;cx/=lc;cy/=lc;let mx=-(ay+cy),my=ax+cx;const lm=Math.hypot(mx,my)||1;mx/=lm;my/=lm;const k=min(2.2,1/max(.3,mx*-ay+my*ax));P.push(q[0],q[1],0,q[0]+mx*t*k,q[1]+my*t*k,0);E.push(1,1)});
for(let i=0;i<n;i++){const a=b1+i*2,c=b1+((i+1)%n)*2;I.push(a,c,c+1,a,c+1,a+1)}}
const geo=new T.InstancedBufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('e',new T.Float32BufferAttribute(E,1));geo.setIndex(I);const p=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4), c=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4);p.setUsage(T.DynamicDrawUsage);c.setUsage(T.DynamicDrawUsage);geo.setAttribute('p',p);geo.setAttribute('c',c);geo.instanceCount=0;
const m=new T.Mesh(geo,beastMat);m.frustumCulled=false;m.renderOrder=name==='ship'?6:3;scene.add(m);sets[name]={geo,p,c,n:0,m}}return sets}
const put=(k,x,y,a,s,c,glow=1)=>{const o=kit()[k];if(!o||o.n>=MAX)return;const i=o.n++*4,p=o.p.array,q=o.c.array;p[i]=x;p[i+1]=y;p[i+2]=a;p[i+3]=s;q[i]=c[0];q[i+1]=c[1];q[i+2]=c[2];q[i+3]=glow};

// ---- Light: shots, sparks, rings and notes, all in one batch. Kinds: 0 glow, 1 streak, 2 ring, 3 bar, 4 note ----
const QM=3200, qg=new T.InstancedBufferGeometry();qg.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));qg.setIndex([0,1,2,0,2,3]);
const qp=new T.InstancedBufferAttribute(new Float32Array(QM*4),4), qd=new T.InstancedBufferAttribute(new Float32Array(QM*2),2), qk=new T.InstancedBufferAttribute(new Float32Array(QM*4),4);for(const a of[qp,qd,qk])a.setUsage(T.DynamicDrawUsage);qg.setAttribute('p',qp);qg.setAttribute('d',qd);qg.setAttribute('c',qk);let qn=0;
const rayOf=(blendDst,fragmentShader)=>new T.ShaderMaterial({uniforms:{night:FU.night},transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst,vertexShader:'attribute vec4 p,c;attribute vec2 d;varying vec2 v;varying vec4 q;varying float k;varying vec2 z;void main(){v=position.xy;q=c;k=p.w;z=d;float a=p.z;vec2 w=mat2(cos(a),sin(a),-sin(a),cos(a))*(position.xy*d)+p.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(w,0.,1.);}',fragmentShader}),
rayPaper=rayOf(T.OneMinusSrcAlphaFactor,SEA.ray), rayGlow=rayOf(T.OneFactor,`varying vec2 v;varying vec4 q;varying float k;varying vec2 z;void main(){float a;float r=length(v);vec3 c=q.rgb;
if(k<.5)a=pow(max(0.,1.-r),2.2);
else if(k<1.5){a=(1.-abs(v.y))*smoothstep(-1.,.7,v.x)*(1.-smoothstep(.85,1.,v.x));a*=1.6;c=mix(c,vec3(1.),smoothstep(.4,1.,a)*.5);}
else if(k<2.5){float w=max(fwidth(r)*1.3,.02);a=1.-smoothstep(0.,w*2.,abs(r-.94+w));}
else if(k<3.5)a=1.-smoothstep(.55,1.,abs(v.y));
else{float w=fwidth(v.x);float e=length((v-vec2(-.3,-.6))*vec2(1.,1.25))-.38;float s=max(abs(v.x-.02)-.075,abs(v.y-.1)-.75);float f=max(abs(v.x-.27)-.28,abs(v.y-.68+v.x*.55)-.15);a=1.-smoothstep(-w,w,min(e,min(s,f)));a+=pow(max(0.,1.-r),2.)*.3;}
gl_FragColor=vec4(c*a*q.a,0.);}`), lights=new T.Mesh(qg,rayGlow);lights.frustumCulled=false;lights.renderOrder=4;scene.add(lights);
const light=(x,y,a,w,h,c,v=1,kind=0)=>{if(qn>=QM)return;const i=qn++, p=i*4, P=qp.array, Q=qk.array;P[p]=x;P[p+1]=y;P[p+2]=a;P[p+3]=kind;qd.array[i*2]=w;qd.array[i*2+1]=h;Q[p]=c[0];Q[p+1]=c[1];Q[p+2]=c[2];Q[p+3]=v};
const wire=(x,y,X,Y,w,c,v)=>light((x+X)/2,(y+Y)/2,Math.atan2(Y-y,X-x),Math.hypot(X-x,Y-y)/2,w,c,v,3);

// ---- Glow and the last pass, which can turn the whole picture into ink on paper ----
let full=null,b1=null,b2=null,b3=null,b4=null;
const dim=pass('uniform sampler2D a;uniform vec2 x;uniform float k;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(a,v+o*x).rgb,vec3(4.));}c*=.25;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(k,k+.5,m),1.);}',{a:null,x:new T.Vector2(),k:0});
const blur=pass('uniform sampler2D a;uniform vec2 x;void main(){vec3 c=texture2D(a,v).rgb*.227;c+=(texture2D(a,v+x*1.385).rgb+texture2D(a,v-x*1.385).rgb)*.316;c+=(texture2D(a,v+x*3.231).rgb+texture2D(a,v-x*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{a:null,x:new T.Vector2()});
const last=pass(`uniform sampler2D a,b,c;uniform float ink,t,split;uniform vec3 flash,pap,dark;uniform vec2 res;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 d=v-.5;float r=dot(d,d);vec2 o=d*(split*(.4+r*3.));vec3 s=split>.0005?vec3(texture2D(a,v+o).r,texture2D(a,v).g,texture2D(a,v-o).b):texture2D(a,v).rgb;vec3 g=texture2D(b,v).rgb*.5+texture2D(c,v).rgb*.6;
vec3 k=s+g+flash;float mm=max(k.r,max(k.g,k.b))+1e-4;k=k/mm*(1.-exp(-mm*1.9));k=mix(k,vec3(1.,.98,.93),smoothstep(1.7,5.,mm)*.85);k*=1.-smoothstep(.18,.6,r)*.45;float n=hs(floor(v*res/1.5)+floor(t*12.));
if(ink>.001){vec3 u=s+g*.12;float m=max(u.r,max(u.g,u.b)), lo=min(u.r,min(u.g,u.b)), sat=(m-lo)/(m+1e-4);float cov=smoothstep(.05,.42,m+(n-.5)*.1);vec3 hue=mix(dark,u/(m+1e-4)*.82,smoothstep(.25,.6,sat));vec3 paper=pap-n*.035-smoothstep(.15,.6,r)*.1;k=mix(k,mix(paper,hue,cov*.94),ink);}
gl_FragColor=vec4(k+(n-.5)*.018,1.);}`,{a:null,b:null,c:null,ink:0,t:0,split:0,flash:new T.Vector3(),pap:new T.Vector3(1,.945,.83),dark:new T.Vector3(.11,.05,.1),res:new T.Vector2()});
const lastSea=pass(SEA.last,{a:null,rim:new T.Vector3(.66,.5,.36),t:0,split:0,flash:new T.Vector3(),res:new T.Vector2()});
// ---- The way out: a tear in the floor, and the tunnel behind it. The tunnel is made of the song's own visualizer ----
const tear=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{a:{value:new T.Vector3()},b:{value:new T.Vector3()},t:{value:0},k:{value:0}},transparent:true,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 a,b;uniform float t,k;varying vec2 v;void main(){float r=length(v),q=atan(v.y,v.x);float R=.72+.05*sin(q*5.+t*3.)+.035*sin(q*11.-t*5.)+.02*sin(q*23.+t*9.);float in_=1.-smoothstep(R-.02,R,r);float w=1./(r+.12);float s=sin(q*3.+w*2.6-t*5.)*.5+.5,s2=sin(q*5.-w*4.+t*7.)*.5+.5;vec3 c=mix(a,b,s)*(.25+.9*s*s2)*smoothstep(.02,.6,r)+vec3(1.)*pow(max(0.,1.-r*3.2),2.)*.8;float rim=exp(-abs(r-R)*26.),halo=exp(-max(0.,r-R)*9.)*(1.-smoothstep(.8,1.,r));vec3 o=mix(b*halo*.8,c,in_)+mix(b,vec3(1.),.6)*rim;gl_FragColor=vec4(o,max(in_,max(rim,halo*.7))*k);}`}));tear.frustumCulled=false;tear.renderOrder=1;tear.visible=false;scene.add(tear);
const portal=(x,y,r,a,b,k=1)=>{tear.visible=r>.05;tear.position.set(x,y,0);tear.scale.setScalar(r/.72);const u=tear.material.uniforms;u.a.value.set(...a);u.b.value.set(...b);u.k.value=k;u.t.value=clock};
const tube=pass(`uniform sampler2D z;uniform vec3 a,b;uniform float has,t,k,asp,go;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 d=(v-.5)*vec2(asp,1.)/min(1.,asp);d+=vec2(sin(t*1.3),cos(t*1.7))*.04;float r=length(d)+1e-4,q=atan(d.y,d.x)/6.28318;float w=.22/r+t*go,tw=q+w*.06;vec2 u=vec2(abs(fract(tw*3.)-.5)*1.5,abs(fract(w*.35)-.5)*1.6);vec3 m=has>.5?texture2D(z,u).rgb:vec3(0.);float l=max(m.r,max(m.g,m.b));
float bands=smoothstep(.42,.5,abs(fract(w*2.)-.5)),spokes=smoothstep(.45,.5,abs(fract(tw*12.)-.5));vec3 pal=mix(a,b,.5+.5*sin(w*1.3+q*6.28318*2.));vec3 c=pal*(.10+.55*l+bands*.75+spokes*.45);vec2 id=vec2(floor(tw*60.),floor(w*2.2));float st=step(.90,hs(id))*(1.-smoothstep(.05,.45,abs(fract(tw*60.)-.5)))*sin(fract(w*2.2)*3.1416);c+=mix(b,vec3(1.),.6)*st*1.1;c*=smoothstep(.02,.30,r);c+=mix(b,vec3(1.),.7)*exp(-r*11.)*1.3;c=1.-exp(-c*1.8);gl_FragColor=vec4(c,k);}`,{z:null,a:new T.Vector3(),b:new T.Vector3(),has:0,t:0,k:1,asp:1,go:1.6});tube.transparent=true;let tubeT=0;
// k is how much of the tunnel covers the picture. a and b fade from this world's colors to the next one's
const tunnel=(dt,k,a,b,go=1.6)=>{tubeT+=dt;tube.uniforms.a.value.set(...a);tube.uniforms.b.value.set(...b);run(tube,null,{z:film,has:film?1:0,t:tubeT,k,asp:W/H,go})};
function frameUp(){const a=W/H, hh=HY>HX?max(17/a,17):15.5;cam.aspect=a;cam.far=600;cam.updateProjectionMatrix();view.h=hh;view.w=hh*a;view.d=hh/Math.tan(cam.fov*Math.PI/360)}
const view={h:15,w:15,d:40};
function size(w,h,k){if(!w||!h)return;W=w;H=h;K=min(devicePixelRatio||1,1.75,k);liquid=half&&k>.95;gl.setPixelRatio(K);gl.setSize(w,h,false);const pw=w*K,ph=h*K;for(const o of[full,b1,b2,b3,b4])o?.dispose();full=target(pw,ph,{samples:k>1.3?4:0});b1=target(pw/4,ph/4);b2=target(pw/4,ph/4);b3=target(pw/10,ph/10);b4=target(pw/10,ph/10);last.uniforms.res.value.set(w,h);lastSea.uniforms.res.value.set(w,h);frameUp()}
const V=new T.Vector3();
const toWorld=(x,y)=>{V.set(x/W*2-1,1-y/H*2,.5).unproject(cam).sub(cam.position);const k=-cam.position.z/V.z;return[cam.position.x+V.x*k,cam.position.y+V.y*k]}, toScreen=(x,y)=>{V.set(x,y,0).project(cam);return[(V.x+1)/2*W,(1-V.y)/2*H]};
// o: where the ship is, how hard the beat hits, how much paper, how hot the wall is
function frame(dt,o){clock+=dt;spring(dt);pour(dt);FU.dyeT.value=dye?.r.texture||null;FU.dyeK.value=liquid&&dye?(film&&o.viz?1.1:1.5):0;FU.velT.value=vel?.r.texture||null;FU.swirl.value=liquid&&vel?.05:0;FU.vizK.value=film?o.viz||0:0;FU.gain.value=o.gain||1;FU.beat.value=o.beat;FU.me.value.set(o.x,o.y);FU.edge.value=o.edge;FU.t.value=clock;FU.night.value=o.ink;
const mx=max(0,HX+3-view.w), my=max(0,HY+3-view.h), k=1-exp(-dt*7);const q=o.snap?1:k, [lx,ly]=o.see;look.x+=(max(-mx,min(mx,lx))-look.x)*q;look.y+=(max(-my,min(my,ly))-look.y)*q;
const j=o.shake, sx=sin(clock*71)*j, sy=cos(clock*83)*j, tilt=.2;cam.position.set(look.x+sx,look.y+sy-view.d*sin(tilt),view.d*cos(tilt)*(1-o.beat*.006));cam.up.set(sin(clock*57)*j*.02,1,0);cam.lookAt(look.x+sx,look.y+sy,0);cam.updateMatrixWorld();FU.eye.value.set(look.x,look.y,view.w,view.h);
FU.loud.value+=((o.loud||0)-FU.loud.value)*min(1,dt*8);FU.bp.value=o.bp||0;FU.tk.value=o.tk||0;FU.prog.value=o.prog||0;
for(const[id,sets]of Object.entries(kits))for(const s of Object.values(sets)){if(id!==skin)s.n=0;s.m.visible=s.n>0;s.geo.instanceCount=s.n;if(s.n){s.p.needsUpdate=s.c.needsUpdate=true;s.p.clearUpdateRanges();s.c.clearUpdateRanges();s.p.addUpdateRange(0,s.n*4);s.c.addUpdateRange(0,s.n*4)}s.n=0}
sg.instanceCount=sn;if(sn){sp.clearUpdateRanges();sp.addUpdateRange(0,sn*4);sp.needsUpdate=true}sn=0;qg.instanceCount=qn;for(const[a,n]of[[qp,4],[qd,2],[qk,4]]){a.clearUpdateRanges();a.addUpdateRange(0,qn*n);a.needsUpdate=true}qn=0;
gl.setRenderTarget(full);gl.setClearColor(0,1);if(look2?.light)gl.setClearColor(new T.Color().setRGB(...look2.clear,T.LinearSRGBColorSpace),1);gl.clear();gl.render(scene,cam);tear.visible=false;if(look2?.light){lastSea.uniforms.flash.value.set(...o.flash);return run(lastSea,null,{a:full.texture,t:clock,split:o.split})}const X=dim.uniforms.x.value, Y=blur.uniforms.x.value;
X.set(1/full.width,1/full.height);run(dim,b1,{a:full.texture,k:.35});for(let i=0;i<1;i++){Y.set(1/b1.width,0);run(blur,b2,{a:b1.texture});Y.set(0,1/b1.height);run(blur,b1,{a:b2.texture})}
X.set(1/b1.width,1/b1.height);run(dim,b3,{a:b1.texture,k:-.5});for(let i=0;i<2;i++){Y.set(1/b3.width,0);run(blur,b4,{a:b3.texture});Y.set(0,1/b3.height);run(blur,b3,{a:b4.texture})}
last.uniforms.flash.value.set(...o.flash);run(last,null,{a:full.texture,b:b1.texture,c:b3.texture,ink:o.ink,t:clock,split:o.split})}
return{get skin(){return look2},portal,tunnel,viz,vizDrawn,shade,size,arena,push,drag,flow,put,light,wire,frame,toWorld,toScreen,get w(){return HX},get h(){return HY},view}}
