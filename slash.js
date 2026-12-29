// The 3D part of the Slash game, drawn with three.js (MIT licence)
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
export function create(canvas,COL){
const gl=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'}), s=new T.Scene(), cam=new T.PerspectiveCamera(60,1,.1,160), SKY='#170a24', SPEED=20, TAU=Math.PI*2;
s.background=new T.Color(SKY);s.fog=new T.Fog(SKY,24,74);cam.position.set(0,1.9,7);cam.lookAt(0,1.7,0);
const basic=(color,o)=>new T.MeshBasicMaterial({color,...o}), light=(map,o)=>new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,...o});
const paint=(w,h,f)=>{const k=document.createElement('canvas');k.width=w;k.height=h;f(k.getContext('2d'),w,h);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const shade=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();
// Block faces: an arrow, or a dot for any direction
const face=(c,dir)=>paint(256,256,g=>{const f=g.createLinearGradient(0,0,0,256);f.addColorStop(0,'#fff');f.addColorStop(.1,c);f.addColorStop(1,shade(c,.55));g.fillStyle=f;g.fillRect(0,0,256,256);g.fillStyle='#1a0f1f';g.beginPath();g.roundRect(24,24,208,208,26);g.fill();g.strokeStyle=c;g.lineWidth=5;g.stroke();g.translate(128,128);g.rotate(dir*Math.PI/2);g.shadowColor=c;g.shadowBlur=26;g.fillStyle='#fff';g.beginPath();if(dir<0)g.arc(0,0,38,0,TAU);else{g.moveTo(0,-68);g.lineTo(66,8);g.lineTo(26,8);g.lineTo(26,66);g.lineTo(-26,66);g.lineTo(-26,8);g.lineTo(-66,8);g.closePath()}g.fill();g.shadowBlur=0;g.fill()});
const cube=new T.BoxGeometry(1.06,1.06,1), half=new T.BoxGeometry(1.06,.5,1), sides=COL.map(c=>basic(shade(c,.42))), tops=COL.map(c=>basic(shade(c,.85))), cores=COL.map(c=>basic(new T.Color(c).lerp(new T.Color('#fff'),.45))), fronts=COL.map(c=>[-1,0,1,2,3].map(d=>basic('#fff',{map:face(c,d)}))), skins=COL.map((_,c)=>fronts[c].map(f=>[sides[c],sides[c],tops[c],sides[c],f,sides[c]])), cutSkin=COL.map((_,c)=>[sides[c],sides[c],cores[c],cores[c],tops[c],sides[c]]);
const soft=paint(128,128,g=>{const f=g.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'#fff');f.addColorStop(.35,'#ffffff66');f.addColorStop(1,'#ffffff00');g.fillStyle=f;g.fillRect(0,0,128,128)}), quad=new T.PlaneGeometry(1,1), halo=COL.map(c=>light(soft,{color:c,opacity:.5}));
const pool=Array.from({length:36},()=>{const m=new T.Mesh(cube,skins[0][0]), h=new T.Mesh(quad,halo[0]);h.scale.setScalar(2.7);h.position.z=-.3;m.add(h);m.visible=false;s.add(m);return Object.assign(m,{h})});
const bits=Array.from({length:20},()=>{const m=new T.Mesh(half,cutSkin[0]);m.visible=false;m.life=0;s.add(m);return m});let turn=0;
// Sparks fly off every cut
const N=220, spots=new Float32Array(N*3).fill(99), tint=new Float32Array(N*3), fly=Array.from({length:N},()=>({l:0,v:[0,0,0]})), sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(spots,3));sg.setAttribute('color',new T.BufferAttribute(tint,3));
const sparks=new T.Points(sg,new T.PointsMaterial({size:.2,map:soft,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));sparks.frustumCulled=false;s.add(sparks);let next=0;const flash=new T.Mesh(quad,light(soft,{opacity:0}));s.add(flash);
// Far away: a sun made from a record, with stars
const disc=paint(512,512,g=>{g.translate(256,256);const r=250, c=(R,f)=>{g.fillStyle=f;g.beginPath();g.arc(0,0,R,0,TAU);g.fill()};const f=g.createLinearGradient(0,-r,0,r);f.addColorStop(0,'#ffc91f');f.addColorStop(.55,'#ff6b3d');f.addColorStop(1,'#d8246a');c(r,f);for(let i=0;i<12;i++){g.strokeStyle='#170a2433';g.lineWidth=i%3?2:5;g.beginPath();g.arc(0,0,r*(.4+i*.05),0,TAU);g.stroke()}c(r*.34,'#170a24');c(r*.3,'#fff4dc');g.fillStyle='#ff4a3d';g.beginPath();g.arc(0,0,r*.3,0,Math.PI);g.fill();c(r*.05,'#170a24')});
const sun=new T.Mesh(new T.CircleGeometry(13,48),new T.MeshBasicMaterial({map:disc,fog:false})), aura=new T.Mesh(quad,light(soft,{color:'#ff6b3d',opacity:.55}));sun.position.set(0,7,-88);aura.position.set(0,7,-89);s.add(aura,sun);
const st=new Float32Array(420);for(let i=0;i<140;i++){st[i*3]=((i*73)%200)-100;st[i*3+1]=2+(i*37)%60;st[i*3+2]=-95}const stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(st,3)),new T.PointsMaterial({color:'#ffe9d0',size:.5,fog:false,transparent:true,opacity:.7}));s.add(stars);
// The road with neon edges, lines on it, gates over it, and towers that rise with the music
const road=new T.Mesh(new T.PlaneGeometry(5.6,100),basic('#22102f',{transparent:true}));road.rotation.x=-Math.PI/2;road.position.set(0,-.75,-43);s.add(road);
const strip=paint(64,4,g=>{const f=g.createLinearGradient(0,0,64,0);f.addColorStop(0,'#fff0');f.addColorStop(.5,'#fff');f.addColorStop(1,'#fff0');g.fillStyle=f;g.fillRect(0,0,64,4)}), neon=light(strip,{color:'#ff4a8d',fog:true});
for(const x of[-2.8,2.8]){const e=new T.Mesh(new T.BoxGeometry(.07,.07,100),basic('#fff'));e.position.set(x,-.71,-43);const h=new T.Mesh(new T.PlaneGeometry(1.7,100),neon);h.rotation.x=-Math.PI/2;h.position.set(x,-.7,-43);s.add(e,h)}
const lines=new T.InstancedMesh(new T.BoxGeometry(5.6,.02,.08),basic('#8a4fb8'),22), d=new T.Object3D(), pal=['#8a3fe0','#2f62ff','#ff4a8d','#ff6b3d'];
const wall=paint(64,256,g=>{g.fillStyle='#4a4a4a';g.fillRect(0,0,64,256);let q=7;for(let y=6;y<250;y+=16)for(let x=6;x<56;x+=14){q=(q*16807)%2147483647;g.fillStyle=q%10<6?'#fff':'#2a2a2a';g.fillRect(x,y,8,9)}g.fillStyle='#fff';g.fillRect(0,0,64,4)});
const towers=new T.InstancedMesh(new T.BoxGeometry(1.7,1,1.7),basic('#fff',{map:wall}),52);lines.frustumCulled=towers.frustumCulled=false;for(let i=0;i<52;i++)towers.setColorAt(i,new T.Color(pal[(i*7+(i>>2))%4]).multiplyScalar(.75));s.add(lines,towers);
const gateG=new T.TorusGeometry(4.1,.05,8,72), gates=pal.map(c=>{const m=new T.Mesh(gateG,basic(new T.Color(c).lerp(new T.Color('#fff'),.35)));s.add(m);return m});
// A frame that shows where to cut
const goal=new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(5,4)),new T.LineBasicMaterial({color:'#fff',transparent:true,opacity:.16}));goal.position.set(0,1.45,.5);s.add(goal);
const place=(n,t,o)=>o.set((n.c-1.5)*1.22,.1+n.y*1.35,-(n.t-t)*SPEED), v=new T.Vector3(), q=new T.Vector3(), hue=new T.Color();let W=1,H=1,was=0,beat=0,kick=0;
return{
size(w,h,k=2){W=w;H=h;gl.setPixelRatio(Math.min(devicePixelRatio||1,1.75,k));gl.setSize(w,h,false);cam.aspect=w/h;cam.fov=Math.max(48,2*Math.atan(.43/cam.aspect)*180/Math.PI);cam.updateProjectionMatrix()},
reset(see){for(const b of bits)b.visible=false;for(const f of fly)f.l=0;spots.fill(99);sg.attributes.position.needsUpdate=true;flash.material.opacity=0;was=-9;s.background=see?null:new T.Color(SKY);s.fog.near=see?1e5:24;s.fog.far=see?1e6:74;towers.visible=sun.visible=aura.visible=stars.visible=!see;road.material.opacity=see?.72:1},
// Where a block is on the screen. Late and early blocks are judged at the front
where(n,t){place(n,t,v);v.z=Math.max(-2.5,Math.min(1.5,v.z))+.5;q.copy(v);q.x+=.5;v.project(cam);q.project(cam);return{x:(v.x+1)/2*W,y:(1-v.y)/2*H,r:Math.max(34,(q.x-v.x)/2*W*1.5)}},
cut(n,dx,dy){kick=1;place(n,n.hit,v);v.z=Math.min(1.5,v.z);for(const k of[-1,1]){const b=bits[turn++%20];b.material=cutSkin[n.c];b.position.copy(v);b.rotation.set(0,0,Math.atan2(dy,dx));b.position.x-=dy*k*.28;b.position.y+=dx*k*.28;b.go=[-dy*k*3.6+dx*2,dx*k*3.6+dy*2+1,k*5];b.life=.45;b.visible=true;b.scale.setScalar(1)}
flash.position.copy(v);flash.position.z+=.7;flash.material.color.set(COL[n.c]);flash.material.opacity=.9;hue.set(COL[n.c]);for(let i=0;i<16;i++){const j=next++%N, f=fly[j], a=(Math.random()-.5)*1.6, m=3+Math.random()*7;f.l=1;f.v=[(dx*Math.cos(a)-dy*Math.sin(a))*m,(dy*Math.cos(a)+dx*Math.sin(a))*m+1.5,Math.random()*4-1];spots.set([v.x,v.y,v.z+.4],j*3);f.c=Math.random()<.35?[1,1,1]:[hue.r,hue.g,hue.b]}},
draw(notes,first,t,level,still,hot){
const dt=was<-8?0:Math.max(0,Math.min(.05,t-was));was=t;beat+=(level-beat)*.25;kick*=Math.exp(-dt*12);let k=0;
for(let i=first;i<notes.length&&k<36;i++){const n=notes[i];if(n.t>t+3)break;if(n.hit||n.t<t-.35)continue;const m=pool[k++], far=n.t-t;m.visible=true;m.material=skins[n.c][n.dir+1];m.h.material=halo[n.c];place(n,t,m.position);m.rotation.z=still?0:Math.max(0,far-.5)*(n.c%2?.5:-.5);m.scale.setScalar(Math.min(1,(3-far)*3))}
for(;k<36;k++)pool[k].visible=false;
for(const b of bits){if(!b.visible)continue;b.life-=dt;if(b.life<=0){b.visible=false;continue}b.go[1]-=11*dt;b.position.x+=b.go[0]*dt;b.position.y+=b.go[1]*dt;b.rotation.x+=b.go[2]*dt;b.scale.setScalar(Math.min(1,b.life*3.2))}
flash.material.opacity*=Math.exp(-dt*14);flash.scale.setScalar(3.4-flash.material.opacity*1.2);
for(let j=0;j<N;j++){const f=fly[j];if(f.l<=0)continue;f.l-=dt*1.9;f.v[1]-=12*dt;for(let a=0;a<3;a++){spots[j*3+a]+=f.v[a]*dt;tint[j*3+a]=f.c[a]*Math.max(0,f.l)}if(f.l<=0)spots[j*3]=99}sg.attributes.position.needsUpdate=sg.attributes.color.needsUpdate=true;
for(let i=0;i<22;i++){d.position.set(0,-.73,((i*4.5+t*SPEED)%99+99)%99-91);d.rotation.set(0,0,0);d.scale.set(1,1,1);d.updateMatrix();lines.setMatrixAt(i,d.matrix)}
for(let i=0;i<52;i++){const z=(((i>>1)*3.6+t*SPEED*.5)%94+94)%94-88, h=2.5+(i*37%11)*.8+(still?0:beat*(2.5+(i*13%5)));d.position.set((i%2?1:-1)*(6+(i*29%7)*.9),h/2-3,z);d.scale.set(1,h,1);d.updateMatrix();towers.setMatrixAt(i,d.matrix)}
gates.forEach((m,i)=>{m.position.set(0,1.4,((i*24+t*SPEED)%96+96)%96-88);m.scale.setScalar(still?1:1+beat*.09);m.rotation.z=t*.3*(i%2?1:-1);m.visible=m.position.z<3});
neon.color.set(hot?'#ffc91f':'#ff4a8d');neon.opacity=.45+(still?.2:beat*.55);sun.rotation.z=-t*.35;sun.scale.setScalar(still?1:1+beat*.05);aura.scale.setScalar(62*(still?1:1+beat*.14));goal.material.opacity=.12+(still?0:beat*.14);
cam.position.set(still?0:Math.sin(t*.5)*.12,1.9+(still?0:Math.sin(t*.7)*.05),7-(still?0:kick*.12));cam.lookAt(0,1.7,0);cam.updateMatrixWorld();
lines.instanceMatrix.needsUpdate=towers.instanceMatrix.needsUpdate=true;gl.render(s,cam)}}}
