// The 3D part of the Slash game, drawn with three.js (MIT licence)
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
export function create(canvas,COL){
const gl=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'}), s=new T.Scene(), cam=new T.PerspectiveCamera(60,1,.1,140), SKY='#1b0d2b', SPEED=20;
s.background=new T.Color(SKY);s.fog=new T.Fog(SKY,18,62);cam.position.set(0,1.9,7);cam.lookAt(0,1.7,0);
const basic=(color,o)=>new T.MeshBasicMaterial({color,...o});
// Block fronts: an arrow, or a dot for any direction
const front=(c,dir)=>{const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d');g.fillStyle=c;g.fillRect(0,0,128,128);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(8,8,112,112);g.fillStyle='#22131f';g.translate(64,64);g.rotate(dir*Math.PI/2);g.beginPath();if(dir<0)g.arc(0,0,20,0,7);else{g.moveTo(0,-38);g.lineTo(38,6);g.lineTo(15,6);g.lineTo(15,38);g.lineTo(-15,38);g.lineTo(-15,6);g.lineTo(-38,6)}g.fill();const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;return basic('#fff',{map:t})};
const cube=new T.BoxGeometry(1,1,1), half=new T.BoxGeometry(1,.48,1), sides=COL.map(c=>basic(new T.Color(c).multiplyScalar(.55))), tops=COL.map(c=>basic(new T.Color(c).multiplyScalar(.8))), fronts=COL.map(c=>[-1,0,1,2,3].map(d=>front(c,d)));
const skin=(c,d)=>[sides[c],sides[c],tops[c],sides[c],fronts[c][d+1],sides[c]];
const pool=Array.from({length:40},()=>{const m=new T.Mesh(cube,skin(0,-1));m.visible=false;s.add(m);return m});
const bits=Array.from({length:24},()=>{const m=new T.Mesh(half,tops[0]);m.visible=false;m.life=0;s.add(m);return m});let turn=0;
// The road, moving lines on it, and towers that rise with the music
const road=new T.Mesh(new T.PlaneGeometry(5.6,90),basic('#2c1740',{transparent:true}));road.rotation.x=-Math.PI/2;road.position.set(0,-.75,-38);s.add(road);
for(const x of[-2.8,2.8]){const e=new T.Mesh(new T.BoxGeometry(.08,.08,90),basic('#ffc91f'));e.position.set(x,-.72,-38);s.add(e)}
const lines=new T.InstancedMesh(new T.BoxGeometry(5.6,.02,.07),basic('#7a4fb0'),22), towers=new T.InstancedMesh(new T.BoxGeometry(1.5,1,1.5),basic('#fff'),52), d=new T.Object3D(), pal=['#7a3fd0','#2447d8','#ff8fb8','#e8372c'];
lines.frustumCulled=towers.frustumCulled=false;for(let i=0;i<52;i++)towers.setColorAt(i,new T.Color(pal[(i*7+(i>>2))%4]).multiplyScalar(.42));s.add(lines,towers);
const place=(n,t,o)=>o.set((n.c-1.5)*1.22,.1+n.y*1.35,-(n.t-t)*SPEED);
const v=new T.Vector3(), q=new T.Vector3();let W=1,H=1,was=0,beat=0;
return{
size(w,h){W=w;H=h;gl.setPixelRatio(Math.min(devicePixelRatio||1,1.75));gl.setSize(w,h,false);cam.aspect=w/h;cam.fov=Math.max(48,2*Math.atan(.43/cam.aspect)*180/Math.PI);cam.updateProjectionMatrix()},
reset(see){for(const b of bits)b.visible=false;was=0;s.background=see?null:new T.Color(SKY);s.fog.near=see?1e5:18;s.fog.far=see?1e6:62;towers.visible=!see;road.material.opacity=see?.72:1},
// Where a block is on the screen. Late and early blocks are judged at the front
where(n,t){place(n,t,v);v.z=Math.max(-2.5,Math.min(1.5,v.z))+.5;q.copy(v);q.x+=.5;v.project(cam);q.project(cam);return{x:(v.x+1)/2*W,y:(1-v.y)/2*H,r:Math.max(34,(q.x-v.x)/2*W*1.5)}},
cut(n,dx,dy){for(const k of[-1,1]){const b=bits[turn++%24];b.material=k<0?tops[n.c]:sides[n.c];place(n,n.hit,b.position);b.position.z=Math.min(1.5,b.position.z);b.rotation.set(0,0,Math.atan2(dy,dx));b.position.x-=dy*k*.26;b.position.y+=dx*k*.26;b.go=[-dy*k*3.2+dx*1.5,dx*k*3.2+dy*1.5+1,k*3];b.life=.55;b.visible=true;b.scale.setScalar(1)}},
draw(notes,first,t,level,still){
const dt=Math.max(0,Math.min(.05,t-was));was=t;beat+=(level-beat)*.25;let k=0;
for(let i=first;i<notes.length&&k<40;i++){const n=notes[i];if(n.t>t+3)break;if(n.hit||n.t<t-.35)continue;const m=pool[k++];m.visible=true;m.material=skin(n.c,n.dir);place(n,t,m.position)}
for(;k<40;k++)pool[k].visible=false;
for(const b of bits){if(!b.visible)continue;b.life-=dt;if(b.life<=0){b.visible=false;continue}b.go[1]-=9*dt;b.position.x+=b.go[0]*dt;b.position.y+=b.go[1]*dt;b.rotation.x+=b.go[2]*dt;b.scale.setScalar(Math.min(1,b.life*4))}
for(let i=0;i<22;i++){d.position.set(0,-.73,((i*4+t*SPEED)%88+88)%88-80);d.scale.set(1,1,1);d.updateMatrix();lines.setMatrixAt(i,d.matrix)}
for(let i=0;i<52;i++){const z=(((i>>1)*3.4+t*SPEED*.5)%88+88)%88-80, h=2+(i*37%11)*.7+(still?0:beat*(2+(i*13%5)));d.position.set((i%2?1:-1)*(5.4+(i*29%7)*.8),h/2-3,z);d.scale.set(1,h,1);d.updateMatrix();towers.setMatrixAt(i,d.matrix)}
lines.instanceMatrix.needsUpdate=towers.instanceMatrix.needsUpdate=true;gl.render(s,cam)}}}
