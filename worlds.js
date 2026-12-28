// 3D worlds for the visualizer, drawn with three.js (MIT licence)
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
// Each row: sky, main colour, second colour, light
const PALETTES=[['#12021f','#ff2e88','#5a2bff','#ffd23f'],['#02131c','#00d5c8','#1769ff','#fff3b0'],['#1a0405','#ff3b1f','#ffa51f','#ffe9c7'],['#050a24','#4f7bff','#e04bff','#c9fff4'],['#071208','#5dff6b','#00a3a3','#fff04d'],['#1c0726','#ff8fb8','#e8372c','#fff']];
const COMMON=`uniform vec3 sky,ca,cb,cc;uniform float t,go,bass,mid,high,beat;`;
export const names=['Tunnel','City','Mountains','Galaxy','Beacon'];
export function create(canvas){
const gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
const cam=new T.PerspectiveCamera(70,1,.1,600), col=()=>({value:new T.Color()}), num=()=>({value:0});
const U={sky:col(),ca:col(),cb:col(),cc:col(),t:num(),go:num(),bass:num(),mid:num(),high:num(),beat:num()};
const mat=(vertexShader,fragmentShader,o={},u={})=>new T.ShaderMaterial({uniforms:{...U,...u},vertexShader:COMMON+vertexShader,fragmentShader:COMMON+fragmentShader,...o});
const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
const dummy=new T.Object3D(), rnd=(a,b)=>a+Math.random()*(b-a);
const bars=new T.DataTexture(new Uint8Array(64*128),64,128,T.RedFormat);bars.wrapT=T.RepeatWrapping;bars.magFilter=bars.minFilter=T.LinearFilter;
const now=new T.DataTexture(new Uint8Array(64),64,1,T.RedFormat);now.magFilter=now.minFilter=T.LinearFilter;
const N={now:{value:now}};
const boxes=(n,m,place)=>{const g=new T.InstancedBufferGeometry().copy(new T.BoxGeometry(1,1,1)),d=new Float32Array(n*4);for(let i=0;i<n;i++)d.set(place(i),i*4);g.setAttribute('inst',new T.InstancedBufferAttribute(d,4));g.instanceCount=n;const o=new T.Mesh(g,m);o.frustumCulled=false;return o};
const stars=(n,r)=>{const p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=rnd(0,6.283),y=rnd(-.1,1),q=Math.sqrt(1-y*y);p.set([Math.cos(a)*q*r,y*r,Math.sin(a)*q*r],i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const o=new T.Points(g,mat(`varying float k;void main(){k=fract(position.x*7.3);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=1.2+k*1.7+high*2.5*k;}`,`varying float k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(cc,smoothstep(.5,.1,d)*(.35+.5*k+high*.4));}`,add));o.frustumCulled=false;return o};

const makers=[
// Tunnel: every block follows one note, low notes at the bottom
()=>{const s=new T.Scene(),R=64,K=28;
s.add(boxes(R*K,mat(`attribute vec4 inst;uniform sampler2D now;varying float f,v,e;varying vec3 q;
void main(){float z=mod(inst.x+go,192.);float a=inst.y+z*.012+t*.06;float s=texture2D(now,vec2(abs(inst.z*2.-1.)*.9+.03,.5)).r;v=s;q=position;
vec3 p=position*vec3(1.35,.5+s*5.5,2.1);p.y+=11.-s*2.4;float c=cos(a),n=sin(a);p.xy=mat2(c,n,-n,c)*vec2(p.x,-p.y);
float d=192.-z;p.x+=sin((d-go)*.021)*d*.11;p.y+=cos((d-go)*.017)*d*.07;p.x-=sin(-go*.021)*d*.11;p.y-=cos(-go*.017)*d*.07;
p.z-=d-6.;f=exp(-d*.018);e=inst.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
`varying float f,v,e;varying vec3 q;void main(){vec3 a=abs(q);float m=max(min(a.x,a.y),max(min(a.y,a.z),min(a.x,a.z)));float edge=smoothstep(.43,.49,m);
vec3 c=mix(cb,ca,clamp(v*1.5+e*.25,0.,1.))*(.16+v*1.05);c+=mix(ca,cc,v)*edge*(.45+beat*.7);gl_FragColor=vec4(mix(sky,c,f),1.);}`,{},N),i=>[Math.floor(i/K)*3,i%K/K*6.2832,i%K/K,Math.random()]));
const core=new T.Mesh(new T.PlaneGeometry(60,60),mat(`varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 u;void main(){float d=length(u)*2.;gl_FragColor=vec4(mix(ca,cc,.5),pow(max(0.,1.-d),3.)*(.35+bass*.5));}`,add));core.position.z=-185;s.add(core);
return{s,speed:26,move(a){cam.position.set(Math.sin(a.t*.4)*1.6,Math.cos(a.t*.31)*1.2,0);cam.rotation.set(0,0,Math.sin(a.t*.13)*.5)}}},

// City: buildings grow with the music, windows light on the high notes
()=>{const s=new T.Scene(),L=300;
s.add(boxes(480,mat(`attribute vec4 inst;uniform sampler2D now;varying vec3 q,n;varying float f,v,r,h;
void main(){float z=mod(inst.y+go,${L}.);r=inst.w;v=texture2D(now,vec2(inst.z*.8+.02,.5)).r;h=5.+r*r*r*38.+v*(8.+r*26.);
vec3 k=vec3(5.5+r*3.,h,4.5+r*2.);q=position*k;q.y+=h*.5;n=normal;vec3 p=q;p.x+=inst.x;p.z+=z-${L-20}.;f=exp(-(${L-20}.-z)*.0105);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
`varying vec3 q,n;varying float f,v,r,h;float ha(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){vec3 c=mix(sky,cb,.16+.14*abs(n.x));if(abs(n.y)<.5){vec2 g=vec2(abs(n.x)>.5?q.z:q.x,q.y)/vec2(1.15,1.7);vec2 w=fract(g),o=floor(g);float id=floor(r*500.+.5)*.37;float on=step(.74-high*.5,ha(o+id));float b=step(.2,w.x)*step(w.x,.8)*step(.22,w.y)*step(w.y,.78);
c+=mix(ca,cc,ha(o.yx+id))*b*on*(.4+v*.9);}c+=ca*smoothstep(h-1.2,h,q.y)*(.35+beat*.9);gl_FragColor=vec4(mix(sky*1.4,c,f),1.);}`,{},N),i=>{const lane=Math.floor(i/40),side=lane%2?1:-1,k=Math.floor(lane/2);return[side*(11.5+k*11),i%40*7.5+Math.random()*1.2,Math.min(1,k/6+Math.random()*.5),Math.random()]}));
const road=new T.Mesh(new T.PlaneGeometry(300,L),mat(`varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,`varying vec3 p;void main(){float x=abs(p.x),z=fract((p.z-go)/9.);vec3 c=sky*.9;c+=cc*step(x,.16)*step(z,.5)*.9;c+=ca*smoothstep(.35,.0,abs(x-6.5))*(.6+beat);c+=ca*exp(-abs(x-6.5)*.7)*.25*(bass+beat*.5);gl_FragColor=vec4(mix(sky*1.4,c,exp(p.z*.0105)),1.);}`));road.rotation.x=-Math.PI/2;road.position.z=-L/2+20;s.add(road,stars(500,400));
return{s,speed:24,move(a){cam.position.set(Math.sin(a.t*.23)*3.5,5+Math.sin(a.t*.17)*2.6+a.bass*1.2,0);cam.rotation.set(.12,-Math.sin(a.t*.23)*.1,-Math.sin(a.t*.23+.8)*.07)}}},

// Mountains: the last few seconds of the song become the landscape
()=>{const s=new T.Scene(),row={value:0},g=new T.PlaneGeometry(170,190,127,127);g.rotateX(-Math.PI/2);
const land=new T.Mesh(g,mat(`uniform sampler2D hist;uniform float row;varying vec3 p;varying float h;
void main(){vec3 q=position;float x=abs(q.x)/85.,d=(q.z+95.)/190.;float v=texture2D(hist,vec2(x*.85+.02,(row-d*110.)/128.)).r;
h=v*(9.+bass*20.)*smoothstep(.05,.3,x)*(.7+x);q.y=h;q.z-=85.;p=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
`varying vec3 p;varying float h;void main(){vec2 g=vec2(p.x/2.7,(p.z-go)/2.7),w=fwidth(g);vec2 l=1.-smoothstep(vec2(0.),w*1.6,abs(fract(g-.5)-.5));float e=max(l.x,l.y),f=exp(p.z*.013);
vec3 c=mix(sky*.8,cb*.45,clamp(h/16.,0.,1.));c+=mix(ca,cc,clamp(h/20.,0.,1.))*e*(.55+beat*.6);gl_FragColor=vec4(mix(sky*1.3,c,clamp(f*1.3,0.,1.)),1.);}`,{},{hist:{value:bars},row}));land.frustumCulled=false;
const sun=new T.Mesh(new T.PlaneGeometry(210,210),mat(`varying vec2 u;void main(){u=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 u;void main(){float d=length(u),r=.42+bass*.08;float a=smoothstep(r,r-.012,d);float glow=pow(max(0.,1.-d),2.5)*(.35+beat*.35);vec3 c=mix(ca,cc,clamp(u.y/r*.5+.5,0.,1.));gl_FragColor=vec4(c,max(a,glow));}`,{transparent:true,depthWrite:false}));sun.position.set(0,34,-210);sun.renderOrder=-1;s.add(stars(700,420),sun,land);
return{s,speed:20,row,move(a){cam.position.set(Math.sin(a.t*.2)*5,7.5+Math.sin(a.t*.27)*1.5,8);cam.rotation.set(.05,Math.sin(a.t*.2)*-.06,Math.sin(a.t*.2+1)*.05)}}},

// Galaxy: a spiral of stars that swells on the bass
()=>{const s=new T.Scene(),n=30000,p=new Float32Array(n*4);
for(let i=0;i<n;i++){const r=Math.pow(Math.random(),.62),arm=i%2*3.1416,o=()=>Math.pow(Math.random(),2)*(Math.random()<.5?-1:1);p.set([r,arm+r*6.2+o()*(1.25-.75*r),o()*Math.exp(-r*r*22)*Math.sqrt(Math.max(0,1-r*2.2))*1.5+o()*.22,Math.random()],i*4)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('d',new T.BufferAttribute(p,4));
const pts=new T.Points(g,mat(`attribute vec4 d;uniform sampler2D now;varying float v,r,k;void main(){r=d.x;k=d.w;v=texture2D(now,vec2(r*.85+.02,.5)).r;float a=d.y+t*.11/(r+.25)+go*.004;float R=(.3+r*44.)*(1.+v*.22+beat*.07);
vec3 q=vec3(cos(a)*R,d.z*(5.+bass*3.)*(1.+v*.6),sin(a)*R);vec4 w=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*w;gl_PointSize=min(26.,(38.+k*k*70.+v*70.)/-w.z);}`,
`varying float v,r,k;void main(){float d=length(gl_PointCoord-.5);vec3 c=mix(mix(cc,ca,smoothstep(0.,.35,r)),cb,smoothstep(.35,1.,r));gl_FragColor=vec4(c,smoothstep(.5,0.,d)*mix(.42,.62,smoothstep(.05,.45,r))*(.55+v*.8+bass*.35));}`,add,N));pts.frustumCulled=false;const heart=new T.Mesh(new T.PlaneGeometry(34,34),mat(`varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 u;void main(){gl_FragColor=vec4(mix(ca,cc,.6),pow(max(0.,1.-length(u)*2.),3.)*(.3+bass*.3+beat*.25));}`,add));s.add(pts,heart,stars(900,300));
return{s,speed:12,move(a){const b=a.t*.09,r=36-a.bass*5+Math.sin(a.t*.12)*8;cam.position.set(Math.cos(b)*r,21+Math.sin(a.t*.1+1)*9,Math.sin(b)*r);cam.lookAt(0,0,0);heart.lookAt(cam.position);cam.rotateZ(Math.sin(a.t*.07)*.3)}}},

// Beacon: a lighthouse at night, its beams swing and brighten with the beat
()=>{const s=new T.Scene(),spin={value:0},lamp=new T.Vector3(0,27,-52);
const g=new T.PlaneGeometry(420,420,180,180);g.rotateX(-Math.PI/2);
const sea=new T.Mesh(g,mat(`varying vec3 p;varying float h;void main(){vec3 q=position;q.z-=120.;float a=.35+bass*1.15;h=(sin(q.z*.21+t*1.3+sin(q.x*.06+t*.3)*1.6)+sin(q.z*.13+q.x*.09-t*.9)*.7+sin((q.x*.7-q.z)*.42+t*2.)*.35)*a;q.y=h;p=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
`uniform float spin;varying vec3 p;varying float h;void main(){vec3 n=normalize(cross(dFdx(p),dFdy(p)));float g=sin(p.x*1.3+sin(p.z*1.9+t*1.4)*1.7+t)*sin(p.z*2.6-t*2.2+sin(p.x*.8)*1.3);vec2 d=p.xz-vec2(0.,-52.);float r=length(d);float a=atan(d.y,d.x)-spin,l=pow(abs(cos(a)),60.);
vec3 c=mix(sky*.6,cb,.12+max(0.,n.x)*.35+h*.05);c+=mix(cb,cc,.4)*smoothstep(.55,1.,g)*(.1+high*.3)*exp(p.z*.012);c+=mix(ca,cc,.5)*l*(.5+.8*smoothstep(-.2,1.,g))*(.35+beat*.7+bass*.3)*exp(-r*.009);c+=ca*exp(-r*.06)*.35;c+=cc*smoothstep(1.2,2.6,h)*.12;gl_FragColor=vec4(mix(sky,c,exp(p.z*.007)),1.);}`,{},{spin}));sea.frustumCulled=false;
const tower=new T.Group(),solid=mat(`varying vec3 q,n;void main(){q=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec3 q,n;void main(){float l=.3+.7*max(0.,dot(normalize(n),vec3(-.5,.3,.8)));vec3 c=mix(cc,ca,step(.5,fract(q.y/9.)));gl_FragColor=vec4(c*l*.62,1.);}`);
const dark=mat(`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`void main(){gl_FragColor=vec4(sky*.55+cb*.07,1.);}`),light=mat(`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`void main(){gl_FragColor=vec4(mix(ca,cc,.55+beat*.4),1.);}`);
const put=(geo,m,y)=>{const o=new T.Mesh(geo,m);o.position.y=y;tower.add(o);return o};
put(new T.CylinderGeometry(2.1,3.6,24,28),solid,13);put(new T.CylinderGeometry(3.1,3.1,.7,28),dark,25.2);put(new T.CylinderGeometry(1.6,1.6,3.2,20),light,27);put(new T.ConeGeometry(2.5,2.6,28),dark,29.9);
for(let i=0;i<16;i++){const o=put(new T.IcosahedronGeometry(rnd(3,6.5),0),dark,rnd(-2,1));o.position.x=rnd(-10,10);o.position.z=rnd(-6,6)}tower.position.set(0,0,-52);
const cone=new T.CylinderGeometry(15,.9,190,40,1,true);cone.translate(0,95,0);cone.rotateZ(-Math.PI/2);
const ray=mat(`varying float d;varying vec3 n,e;void main(){d=position.x/190.;vec4 w=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-w.xyz;gl_Position=projectionMatrix*w;}`,`varying float d;varying vec3 n,e;void main(){float k=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(mix(cc,ca,d),pow(1.-d,1.7)*k*k*(.3+bass*.35+beat*.35));}`,{...add,side:T.DoubleSide});
const beams=new T.Group();for(const a of[0,Math.PI]){const o=new T.Mesh(cone,ray);o.rotation.y=a;o.frustumCulled=false;beams.add(o)}beams.position.copy(lamp);
const halo=new T.Mesh(new T.PlaneGeometry(46,46),mat(`varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 u;void main(){gl_FragColor=vec4(mix(ca,cc,.5),pow(max(0.,1.-length(u)*2.),3.)*(.4+beat*.5));}`,add));halo.position.copy(lamp);
s.add(stars(1100,380),sea,tower,beams,halo);let turn=0;
return{s,speed:10,move(a){turn+=a.dt*(.35+a.bass*.9);beams.rotation.y=-turn;spin.value=turn;const x=Math.sin(a.t*.08)*26;cam.position.set(x,7+a.bass*1.5+Math.sin(a.t*.4),6);cam.lookAt(0,17,-52);halo.lookAt(cam.position);cam.rotateZ(Math.sin(a.t*.5)*.025)}}}];

const made=[];let w,rows=0,rowTime=0,pal=-1;
const paint=()=>{let i;do i=Math.floor(Math.random()*PALETTES.length);while(i===pal);pal=i;['sky','ca','cb','cc'].forEach((k,j)=>U[k].value.set(PALETTES[i][j]).convertLinearToSRGB());gl.setClearColor(new T.Color(PALETTES[i][0]))};
return{
set(i){w=made[i]||=makers[i]();paint()},
size(x,y){gl.setPixelRatio(1);gl.setSize(x,y,false);cam.aspect=x/y;cam.fov=x>y?70:88;cam.updateProjectionMatrix()},
render(a){U.t.value=a.t;U.go.value+=a.dt*a.pace*w.speed*(.55+a.bass*.9+a.beat*.5);U.bass.value=a.bass;U.mid.value=a.mid;U.high.value=a.high;U.beat.value=a.beat;
now.image.data.set(a.bars);now.needsUpdate=true;
rowTime+=a.dt*16;while(rowTime>=1){rowTime--;rows++;bars.image.data.set(a.bars,(rows%128)*64);bars.needsUpdate=true}
if(w.row)w.row.value=rows-1+rowTime;
w.move(a);gl.render(w.s,cam)}}}
