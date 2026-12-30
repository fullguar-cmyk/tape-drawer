// Swarm: a two-thumb shooter. The game sets how hard it gets, the same for every song. The song sets when things land, which creatures come and how it looks
// Dash, stick and formation ideas follow Neon Surge (MIT, (c) 2026 nnnnnnnnnke). swarmfx.js draws it
import {create as picture,rgb} from './swarmfx.js?v=4';
import {compose,dice,SHAPES} from './plan.js?v=4';
import {REALMS} from './atlas.js?v=4';
import {moves} from './moves.js?v=4';
// Song worlds are in realms.js and the sea chart is in sea.js
const {sin,cos,min,max,abs,sqrt,exp,floor,ceil,round,random,hypot,atan2,PI}=Math, TAU=PI*2, clamp=(v,a=0,b=1)=>max(a,min(b,v)), rand=(a,b)=>a+random()*(b-a), pick=a=>a[floor(random()*a.length)];
const turn=(a,b,k)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return a+d*k};
const RED=rgb('#ff4b33'), ORANGE=rgb('#ff8a1f'), BLUE=rgb('#5d7bff'), VIOLET=rgb('#a466ff'), PINK=rgb('#ff5fa8'), ROSE=rgb('#ff9a8f'), GOLD=rgb('#ffd92e'), LIME=rgb('#c8f03c'), WHITE=[1,.97,.9], MINT=rgb('#4dffb0'), HOT=[1,.25,.18];
// name: family (0 bass, 1 drums, 2 voices, 3 highs), color, size, hits, speed, cost, points, how many arrive, when it first shows up, how to beat it, its sound
const K={
thud:[1,RED,1,1,7.2,1,50,[4,9],0,'Walks straight at you',[150,.12,70]],
drone:[0,VIOLET,1.05,1,4,1,25,[3,6],0,'Drifts. Easy points',[110,.2,90]],
hats:[3,GOLD,.62,1,10.5,.45,15,[9,16],9,'Comes as a crowd',[2600,.05,3400]],
wob:[0,BLUE,1.6,3,4.6,2.4,120,[1,3],18,'Splits when it pops',[90,.25,140]],
vibrato:[2,PINK,1,1,8,1.8,100,[2,5],27,'Dodges your shots',[520,.16,660]],
snap:[1,ORANGE,1,1,5,2,120,[2,4],36,'Aims, then charges',[900,.06,300]],
roll:[1,RED,1.15,1,11,1.1,60,[6,10],46,'Marches in a wall',[200,.2,200]],
choir:[2,PINK,1.1,2,7.4,4,250,[1,2],56,'Only the head can be hurt',[330,.3,440]],
throb:[0,BLUE,1.1,3,4.4,2.6,150,[1,3],66,'Swells on every beat',[70,.3,55]],
needle:[3,HOT,.8,1,17,1,40,[1,1],1e9,'Hug the wall and it bites',[3000,.08,1500]],
sub:[0,VIOLET,1.7,14,0,7,600,[1,1],74,'Sleeps until you shoot it',[48,.5,40]],
spark:[3,LIME,.6,1,19,.8,40,[1,1],1e9,'What a full Sub spits out',[3600,.05,2400]],
flam:[1,ORANGE,.95,2,6,2,130,[2,2],82,'Two of them. Mind the wire',[240,.1,240]],
solo:[2,ROSE,1.1,2,5.4,3.2,220,[1,3],90,'Keeps away and takes aim',[700,.2,350]],
chime:[3,LIME,1,1,0,2,140,[2,4],98,'Jumps closer on the beat',[1800,.25,1800]],
magpie:[1,ORANGE,1.1,3,11.5,3,300,[1,1],106,'Steals your notes. Get them back',[1200,.1,1900]],
mute:[0,VIOLET,1.25,3,5.4,3.4,260,[1,3],114,'Shielded in front. Hit its back',[130,.25,60]],
rumble:[0,BLUE,1.4,5,3.6,4,280,[1,2],122,'Leaves the floor burning',[55,.4,50]],
glint:[3,GOLD,.9,1,0,1.6,120,[3,5],130,'Circles you, then closes in',[2200,.12,1100]],
harmony:[2,PINK,1.15,4,5,4,350,[1,1],138,'Protects the others. Kill it first',[440,.3,554]],
static:[3,LIME,1.05,1,8.4,2,160,[2,4],146,'Fades out between beats',[1500,.14,700]],
echo:[2,ROSE,1,1,0,2.4,200,[1,2],154,'Flies your own path back at you',[600,.25,300]],
crash:[1,RED,2.1,9,3.8,5.5,500,[1,1],162,'Bursts into sparks. Stand clear',[320,.5,120]],
refrain:[2,PINK,1.1,2,6.6,2.6,200,[1,3],170,'Comes back once',[392,.2,523]]};
const NAMES=Object.keys(K);
// Creatures that live in one world only. Each stands in for a usual one that costs the same, so no world is harder than another
const EMBER=rgb('#ffb03a'), PALE=rgb('#cfd8ff'), ICE=rgb('#4f9fd0');Object.assign(K,{
soul:[2,EMBER,1.05,1,8.5,2,120,[2,4],36,'',[180,.3,90]],quill:[1,RED,.85,1,12,1.8,100,[2,5],27,'',[900,.18,240]],
moth:[3,PALE,1,1,10,1.8,100,[2,5],27,'',[1300,.12,1700]],grave:[0,MINT,1.45,3,9,2.4,120,[1,3],18,'',[80,.4,60]],
drift:[0,ICE,1.1,1,7.5,2,120,[2,4],36,'',[240,.25,120]],ball:[1,ICE,1,3,8,2.4,120,[1,3],18,'',[120,.3,70]],
saucer:[3,MINT,1.15,1,9.5,2,120,[2,4],36,'',[600,.4,1200]],scare:[1,ORANGE,1.15,3,9.5,2.4,120,[1,3],18,'',[160,.3,210]],
hand:[1,ORANGE,.95,1,2.6,2,120,[2,4],36,'',[1100,.05,700]],hour:[2,EMBER,1.1,2,7.6,1.8,100,[2,5],27,'',[520,.2,390]]});
// The other worlds list their own creatures, and each takes its cost, hits and points from the one it stands in for
const OWN={};for(const w of Object.values(REALMS))for(const[k,o]of Object.entries(w.kinds||{})){const b=K[o.base],h=[...k].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7),f=[70,110,170,260,420,640,980,1500][h%8];K[k]=[b[0],o.col,o.size,b[3],o.v,b[5],b[6],b[7],b[8],'',[f,.08+(h>>>4)%5*.05,f*[.6,.8,1.25,1.6][(h>>>8)%4]]];OWN[k]=o}
const nice=k=>k[0].toUpperCase()+k.slice(1);
export const KINDS=NAMES.length;
export async function create(canvas,g,api){
const fx=picture(canvas);let W=1,H=1,A=null,trail=[];const as=k=>fx.skin?.swap?.[k]||k, skinned=k=>fx.skin?.NAMES?.[k];
const hum=(k,v=.05)=>{const s=K[k][10];api.tone(s[0],s[1],v,s[2],s[0]<250?'triangle':'square')};
 // ---- The floor is Butterchurn, hearing the song. It changes when something big happens in the game
let film=null, asked=false, filmOn=0, gain=1, due=0, age=0, rate=1/31, peek=[];
async function carpet(){const k=(api.far()?512:seenTouch?640:800)/max(W,H), s=[round(W*k),round(H*k)];if(film){film.size(...s);return}if(asked)return;asked=true;try{const v=await api.floor(...s);if(!v){asked=false;return}film=v;fx.viz(v.canvas);newLook(0)}catch{}}
// Each part of a song keeps its own look, so the chorus looks like the chorus every time
function newLook(blend=1.2,key){if(!film||!api.floorOn())return;try{film.look(blend,key?A.name+key:'')}catch{}age=0;peek=[1.2,3.2,7]}
function spool(raw){if(!film||!api.floorOn()){filmOn=0;return}filmOn=min(1,filmOn+raw*.7);age+=raw;due+=raw;if(due<rate)return;due=due>rate*3?0:due-rate;film.draw();fx.vizDrawn();
// Some looks are nearly black or nearly white. Even them out, and skip the empty ones
if(peek.length&&age>peek[0]){peek.shift();const v=film.glow();if(v<.02&&age>3&&A.live)newLook(1);else gain=clamp(.3/max(.05,v),.55,3.2)}}
const blank=()=>({over:false,T:0,t:0,score:0,mult:1,best:1,kills:0,met:new Set(),lives:3,bombs:3,extra:1e5,gun:0,p:{x:0,y:-4,vx:0,vy:0,a:PI/2,safe:1.6,dash:0,cd:0,fire:0,hot:false},foes:[],shots:[],bad:[],notes:[],bits:[],rings:[],pops:[],wires:[],burns:[],marks:[],drops:[],shield:0,shieldAt:20,lifeAt:45,budget:3,next:.6,wall:0,bite:0,boss:null,bossAt:78,bosses:0,plan:null,ev:0,cue:null,cues:0,part:-1,glow:0,wave:null,slow:0,slowTo:1,shake:0,flash:[0,0,0],split:0,ink:0,news:null,beatAt:-1,beat:0,last:-9,snap:true,dying:0,taught:0});
// ---- What the song is doing right now ----
const near=(t,b=A.song.beats)=>{let lo=0,hi=b.length-1;while(lo<hi){const m=lo+hi+1>>1;b[m]<=t?lo=m:hi=m-1}return lo};
const gapAt=i=>{const b=A.song.beats;return clamp((b[i+1]??b[i]+.5)-b[i],.25,1.2)};
function hear(song){const s=song.slots||[], ts=s.map(v=>v.tone).sort((a,b)=>a-b), at=v=>{let lo=0,hi=ts.length;while(lo<hi){const m=lo+hi>>1;ts[m]<v?lo=m+1:hi=m}return lo/(ts.length||1)};
const fam=song.beats.map((_,i)=>{const q=s[i*4];return q?q.m>1.6&&at(q.tone)<.5?1:floor(clamp(at(q.tone),0,.99)*4):1});
// The drop: where the song jumps the most from quiet to loud
const n=song.bars.length, w=round(5/song.step), sum=[0];for(const v of song.bars)sum.push(sum[sum.length-1]+v);let top=-1,drop=-1;for(let i=max(w,round(14/song.step));i<n-w;i++){const v=sum[i+w]-2*sum[i]+sum[i-w];if(v>top){top=v;drop=i*song.step}}if(drop>0){const i=near(drop,song.beats);if(song.beats[i])drop=song.beats[i]}
const ring=Array.from({length:72},(_,i)=>{const a=floor(i/72*n),b=max(a+1,floor((i+1)/72*n));return(sum[b]-sum[a])/(b-a)}), hi=max(...ring,.01);return{...song,fam,drop,ring:ring.map(v=>.25+.75*v/hi)}}

// ---- Bits of light ----
const spark=(x,y,c,n,v=1)=>{for(let i=0;i<n&&A.bits.length<900;i++){const a=rand(0,TAU),s=rand(5,30)*v;A.bits.push({x,y,vx:cos(a)*s,vy:sin(a)*s,c,l:1,f:rand(1.1,2.6),w:rand(.6,1.4)})}};
const ring=(x,y,c,r,v=1)=>A.rings.push({x,y,c,r,l:0,v});
const pop=(x,y,text,size=17,c='#fff')=>{if(A.pops.length<22)A.pops.push({x,y,text,size,c,l:0})};
const jolt=(s,sp=0)=>{if(!api.calm()){A.shake=min(1.3,A.shake+s);A.split=max(A.split,sp)}};
const slow=(to,t)=>{A.slowTo=to;A.slow=t};
const tell=(a,b)=>{A.news={a,b,l:0}};

// ---- Creatures ----
// Each creature rolls its own dice, handed out by the plan, so a song plays out the same way every time
const own=(e,a,b)=>{e.z=Math.imul(e.z^e.z>>>15,0x2c1b3c6d)+0x9E3779B9>>>0;return a+(e.z>>>8)/16777216*(b-a)};
function birth(k,x,y,o={}){const d=K[k];if(A.foes.length>150)return null;const e={k,d,x,y,z:random()*4294967296>>>0,vx:0,vy:0,r:d[2],hp:d[3],v:d[4]*(1+min(.5,A.T/700))*[.92,1,1.1][A.level],a:0,t:0,s:.75,m:0,st:0,seed:0,hit:0,q:1,...o};e.a=o.a??own(e,0,TAU);e.m=own(e,.6,1.6);e.seed=own(e,0,99);A.foes.push(e);if(!A.met.has(k)){A.met.add(k);if(!A.demo&&A.T>1&&!A.cue)tell(...(skinned(k)||[nice(k),d[9]]))}return e}
const spot=(how,n)=>{const p=A.p,X=fx.w-2.5,Y=fx.h-2.5,o=[], far=()=>{let b=null,m=-1;for(let i=0;i<9;i++){const x=rand(-X,X),y=rand(-Y,Y),d=hypot(x-p.x,y-p.y);if(d>m&&d<30){m=d;b=[x,y]}}return b||[-X,Y]};
if(how==='ring'){const a=rand(0,TAU);for(let i=0;i<n;i++)o.push([p.x+cos(a+i*TAU/n)*15,p.y+sin(a+i*TAU/n)*15])}
else if(how==='corner')for(let i=0;i<n;i++)o.push([(i&1?1:-1)*X+rand(-3,3),(i&2?1:-1)*Y+rand(-3,3)]);
else if(how==='pack'){const[x,y]=far();for(let i=0;i<n;i++){const a=i*2.4,r=sqrt(i)*1.25;o.push([x+cos(a)*r,y+sin(a)*r])}}
else for(let i=0;i<n;i++)o.push(far());
return o.map(([x,y])=>{x=clamp(x,-X,X);y=clamp(y,-Y,Y);const dx=x-p.x,dy=y-p.y,d=hypot(dx,dy)||1;return d<9?[clamp(p.x+dx/d*10,-X,X),clamp(p.y+dy/d*10,-Y,Y)]:[x,y]})};
function arrive(k,n){k=as(k);hum(k);if(k==='roll'){const side=floor(rand(0,4)),L=side<2,s=side%2?1:-1,q=clamp((L?A.p.y:A.p.x)+rand(-4,4),-(L?fx.h:fx.w)+n*1.3,(L?fx.h:fx.w)-n*1.3);for(let i=0;i<n;i++){const u=q+(i-(n-1)/2)*2.5,e=L?[s*(fx.w-2),u]:[u,s*(fx.h-2)];birth(k,...e,{a:L?(s>0?PI:0):(s>0?-PI/2:PI/2)})}return}
const how=k==='hats'?'pack':k==='thud'?pick(['ring','corner','pack','corner']):k==='glint'?'ring':k==='drone'?'any':pick(['any','corner','any']), at=spot(how,n);
if(k==='flam'){const[x,y]=at[0],a=birth(k,x,y),b=birth(k,x,y);if(a&&b){a.b=b;b.b=a;a.st=1}return}
for(const[x,y]of at){const e=birth(k,x,y);if(e&&k==='choir')e.body=Array.from({length:9},()=>[x,y]);if(e&&k==='echo')e.lag=rand(1.7,2.4);if(e&&k==='glint'){e.a=atan2(y-A.p.y,x-A.p.x);e.R=max(10,hypot(y-A.p.y,x-A.p.x))}}}
// Where a planned group comes in. Places are fixed on the floor, so they can be learned, but never right on top of you
const SIDE=[[1,0],[0,1],[-1,0],[0,-1]];
function place(shape,n,turn,r){const p=A.p,X=fx.w-2.5,Y=fx.h-2.5,o=[], q=(a,b)=>a+r()*(b-a), edge=(s,u)=>{const[a,b]=SIDE[(s%4+4)%4];return a?[a*X,u*Y*.9]:[u*X*.9,b*Y]};
if(shape==='ring')for(let i=0,a=turn*PI/2;i<n;i++)o.push([p.x+cos(a+i*TAU/n)*15,p.y+sin(a+i*TAU/n)*15,0]);
else if(shape==='sides')for(let i=0;i<n;i++)o.push([...edge(turn+(i&1)*2,n>2?((i>>1)+.5)/ceil(n/2)*1.5-.75:0),0]);
else if(shape==='cross')for(let i=0;i<n;i++)o.push([...edge(turn+i%4,((i>>2)-(ceil(n/4)-1)/2)*.22),(i>>2)*.12]);
else if(shape==='corners')for(let i=0;i<n;i++){const c=(i+turn)%4;o.push([(c===0||c===3?1:-1)*X+q(-3,3),(c<2?1:-1)*Y+q(-3,3),0])}
else if(shape==='wall')for(let i=0;i<n;i++)o.push([...edge(turn,n>1?i/(n-1)*2-1:0),0]);
else if(shape==='spiral')for(let i=0;i<n;i++){const a=turn*PI/2+i*.75;o.push([cos(a)*X*.92,sin(a)*Y*.92,i*.13])}
else if(shape==='stream'){const at=edge(turn,q(-.7,.7));for(let i=0;i<n;i++)o.push([...at,i*.16])}
else if(shape==='pack'){const[x,y]=edge(turn,q(-.6,.6));for(let i=0;i<n;i++){const a=i*2.4,d=sqrt(i)*1.25;o.push([x*.88+cos(a)*d,y*.88+sin(a)*d,0])}}
else for(let i=0;i<n;i++)o.push([q(-X,X),q(-Y,Y),0]);
return o.map(([x,y,w])=>{x=clamp(x,-X,X);y=clamp(y,-Y,Y);const dx=x-p.x,dy=y-p.y,d=hypot(dx,dy)||1;return d<9?[clamp(p.x+dx/d*10,-X,X),clamp(p.y+dy/d*10,-Y,Y),w]:[x,y,w]})}
function launch(ev,n){const{z,turn}=ev, k=as(ev.k), r=dice(z), id=i=>(z+Math.imul(i+1,0x9E3779B1))>>>0;hum(k,ev.big?.08:.05);
if(k==='roll'){const[a,b]=SIDE[turn], L=abs(a)>0, H=L?fx.h:fx.w, mid=clamp((r()*2-1)*H*.5,-H+n*1.3,H-n*1.3);for(let i=0;i<n;i++){const u=mid+(i-(n-1)/2)*2.5;birth(k,...(L?[a*(fx.w-2),u]:[u,b*(fx.h-2)]),{z:id(i),a:atan2(-b,-a)})}return}
const at=place(ev.shape,k==='flam'?1:n,turn,r);if(k==='flam'){const[x,y]=at[0],a=birth(k,x,y,{z:id(0)}),b=birth(k,x,y,{z:id(1)});if(a&&b){a.b=b;b.b=a;a.st=1}return}
at.forEach(([x,y,w],i)=>{const e=birth(k,x,y,{z:id(i),s:.75+w});if(!e)return;if(k==='choir')e.body=Array.from({length:9},()=>[x,y]);if(k==='echo')e.lag=1.7+r()*.7;if(k==='glint'){e.a=atan2(y-A.p.y,x-A.p.x);e.R=max(10,hypot(y-A.p.y,x-A.p.x))}});
if(ev.big){fx.push(0,0,18,30,A.tape.cb,.9);jolt(.18)}}
const NAME={chorus:'Big part coming',drop:'The drop is coming',boss:'Boss coming'};
function follow(t){const P=A.plan, L=[.7,1,1.45][A.level], room=min(210,24+A.T*.72)*L;
while(A.cues<P.cues.length&&P.cues[A.cues].t<=t){const c=P.cues[A.cues++];if(c.at>t+.4&&!A.boss){A.cue=c;tell(NAME[c.kind],c.kind==='boss'?'Get your bombs ready':SHAPES[c.shape]||'Get ready');api.tone(150,min(2.4,c.at-t),.07,c.kind==='boss'?75:620,'triangle')}}
if(A.cue&&t>=A.cue.at)A.cue=null;
let now=-1;for(let i=0;i<P.sections.length&&P.sections[i].t<=t+.02;i++)now=i;if(now!==A.part){const a=P.sections[A.part],b=P.sections[now];A.part=now;if(!A.boss&&b&&(!a||a.label!==b.label||b.drop))newLook(a?.8:0,A.look=b.drop?'drop':'part'+b.label)}
while(A.bi<P.bosses.length&&P.bosses[A.bi]<t-4)A.bi++;
if(A.tick&&!A.boss&&A.bi<P.bosses.length&&t>=P.bosses[A.bi]-.02){A.bi++;side();return}
let alive=0;for(const e of A.foes)alive+=e.d[5];
for(;A.ev<P.events.length&&P.events[A.ev].t<=t+.02;A.ev++){const ev=P.events[A.ev];if(ev.t<t-1.5)continue;
// A boss brings only a little company
if(A.boss){if(A.boss.s<=0&&t>A.next&&alive<9*L&&ev.i%4===0){A.next=t+3.4;launch({...ev,k:['hats','thud','drone'][ev.z%3],shape:'pack',big:false},5)}continue}
// If you're far behind, the next group comes smaller
const over=(alive-room)/room, n=over>0?round(ev.n*(1-over*2)):ev.n;if(n<1)continue;launch(ev,n);alive+=n*ev.d}}
// The menu's demo has no song, so it makes things up as it goes
function direct(beatNow,fam){const L=[.7,1,1.45][A.level], room=min(210,24+A.T*.72)*L;let alive=A.foes.reduce((s,e)=>s+e.d[5],0);
if(A.boss){if(beatNow&&A.T>A.next&&alive<9*L){A.next=A.T+3.4;arrive(pick(['hats','thud','drone']),5)}return}
if(A.T>=A.bossAt){if(!A.foes.length||A.T>A.bossAt+5){if(beatNow)side()}return}
if(!beatNow)return;// A slow beat brings more groups at once, so every song gets the same number
for(let go=0;go<6&&A.T>=A.next&&alive<room&&A.budget>0;go++){
const open=NAMES.filter(k=>K[k][8]<=A.T), fresh=open.find(k=>!A.met.has(k));let k=fresh;
if(!k){const w=open.map(k=>(K[k][0]===fam?3.2:1)*(k==='sub'&&A.foes.some(e=>e.k==='sub')?0:1)*(k==='magpie'&&A.notes.length<4?0:1)*(K[k][5]<=A.budget+2?1:.05));let r=random()*w.reduce((a,b)=>a+b);k=open.find((_,i)=>(r-=w[i])<=0)||'thud'}
const d=K[k],[lo,hi]=d[7],n=max(k==='flam'?2:1,min(hi+(hi>3?floor(A.T/80):0),round(clamp(A.budget/d[5]*rand(.5,1),lo,hi+2+A.T/60))));arrive(k,n);A.budget-=n*d[5];alive+=n*d[5];A.next=max(A.next,A.T-1.2)+max(.3,1-A.T/260)}}
const move=(e,x,y,k,dt)=>{const f=1-exp(-k*dt);e.vx+=(x-e.vx)*f;e.vy+=(y-e.vy)*f};
const shoot=(x,y,a,v,c=HOT)=>{if(A.bad.length<220)A.bad.push({x,y,vx:cos(a)*v,vy:sin(a)*v,c,l:0})};
const ACT={
thud(e,dt,x,y){move(e,x*e.v,y*e.v,3,dt);e.a+=dt*2},
drone(e,dt){e.m-=dt;if(e.m<0){e.m=own(e,.8,2);e.dir=own(e,0,TAU)}move(e,cos(e.dir||0)*e.v,sin(e.dir||0)*e.v,1.5,dt);e.a+=dt*2.4},
hats(e,dt,x,y){const w=sin(e.t*5+e.seed)*.8;move(e,(x-y*w)*e.v,(y+x*w)*e.v,2.6,dt);e.a=atan2(e.vy,e.vx)},
wob(e,dt,x,y){const w=sin(e.t*1.6+e.seed)*.7;move(e,(x-y*w)*e.v,(y+x*w)*e.v,2,dt);e.a+=dt;e.q=1+sin(e.t*9)*.06},
vibrato(e,dt,x,y){let sx=0,sy=0;for(const s of A.shots){const dx=e.x-s.x,dy=e.y-s.y,al=dx*s.c+dy*s.s;if(al<0||al>9)continue;const o=dx*-s.s+dy*s.c;if(abs(o)<2){const q=o<0?-1:1;sx-=s.s*q*(1-al/9);sy+=s.c*q*(1-al/9)}}const m=hypot(sx,sy);if(m>.05)move(e,sx/m*17+x*2,sy/m*17+y*2,8,dt);else move(e,x*e.v,y*e.v,3,dt);e.a+=dt*5},
snap(e,dt,x,y,d){e.m-=dt;if(e.st===0){const w=d>12?1:-.2;move(e,(x*w-y*.7)*e.v,(y*w+x*.7)*e.v,2,dt);e.a=turn(e.a,atan2(y,x),1-exp(-8*dt));if(e.m<0){e.st=1;e.m=.65;e.hush=false}}
else if(e.st===1){move(e,0,0,8,dt);A.wires.push([e.x,e.y,e.x+cos(e.a)*26,e.y+sin(e.a)*26,.06,e.d[1],.75*(1-e.m/.65)]);if(e.m<0){e.st=2;e.m=.6;e.vx=cos(e.a)*36;e.vy=sin(e.a)*36;hum('snap',.07)}}
else{if(e.st===2&&e.m<0){e.st=3;e.m=.5}if(e.st===3){move(e,0,0,4,dt);if(e.m<0){e.st=0;e.m=own(e,.8,1.6)}}}},
roll(e,dt){e.vx=cos(e.a)*e.v;e.vy=sin(e.a)*e.v;if(abs(e.x)>fx.w-1.4&&e.x*e.vx>0||abs(e.y)>fx.h-1.4&&e.y*e.vy>0){e.a+=PI;e.st++}},
choir(e,dt,x,y){const w=sin(e.t*2.4+e.seed)*.9;const a=turn(atan2(e.vy,e.vx),atan2(y+x*w,x-y*w),1-exp(-3.4*dt));e.vx=cos(a)*e.v;e.vy=sin(a)*e.v;e.a=a;let q=[e.x,e.y];for(const s of e.body){const dx=q[0]-s[0],dy=q[1]-s[1],d=hypot(dx,dy);if(d>1.15){s[0]+=dx/d*(d-1.15);s[1]+=dy/d*(d-1.15)}q=s}},
throb(e,dt,x,y){move(e,x*e.v,y*e.v,2,dt);e.q=1+A.beat*1.15;e.a+=dt},
needle(e,dt){e.a=atan2(e.vy,e.vx);if(e.t>.3&&(abs(e.x)>fx.w-1||abs(e.y)>fx.h-1))e.gone=true},
sub(e,dt){if(e.st){e.a-=dt*(3+e.fed*.3);e.pull=min(1,(e.pull||0)+dt);e.q=1+(e.fed||0)*.05+A.beat*.12;fx.push(e.x,e.y,6,-70*dt*e.pull,e.d[1],.05,0);
for(const o of A.foes){if(o===e||o.s>0||o.k==='sub')continue;const dx=e.x-o.x,dy=e.y-o.y,d=hypot(dx,dy);if(d<13){o.vx+=dx/d*34*dt*(1.4-d/13);o.vy+=dy/d*34*dt*(1.4-d/13);if(d<e.r*1.1&&o.k!=='spark'){o.gone=true;e.fed++;e.hp+=1;spark(o.x,o.y,o.d[1],5,.6)}}}
if(e.fed>=11){e.gone=true;for(let i=0;i<9;i++){const a=i*TAU/9;birth('spark',e.x,e.y,{s:.15,vx:cos(a)*19,vy:sin(a)*19})}fx.push(e.x,e.y,10,60,e.d[1],2);ring(e.x,e.y,e.d[1],13);jolt(.5,.01);hum('spark',.09)}}else e.a+=dt*.4},
spark(e,dt,x,y){const a=turn(atan2(e.vy,e.vx),atan2(y,x),1-exp(-1.1*dt));e.vx=cos(a)*e.v;e.vy=sin(a)*e.v;e.a+=dt*12},
flam(e,dt,x,y){const b=e.b;if(b&&!b.gone){const dx=b.x-e.x,dy=b.y-e.y,d=hypot(dx,dy)||1,w=(d-8)*.9;const s=e.st?1:-1;move(e,x*e.v+dx/d*w-dy/d*4*s,y*e.v+dy/d*w+dx/d*4*s,2.4,dt);e.a=atan2(dy,dx);if(e.st&&e.s<=0){A.wires.push([e.x,e.y,b.x,b.y,.13+A.beat*.1,HOT,.9]);const p=A.p,L=clamp(((p.x-e.x)*dx+(p.y-e.y)*dy)/(d*d));if(hypot(e.x+dx*L-p.x,e.y+dy*L-p.y)<.7)hurt()}}else{e.b=null;move(e,x*e.v*1.7,y*e.v*1.7,3,dt);e.a+=dt*8}},
solo(e,dt,x,y,d){const w=clamp((d-14)*.5,-1,1);move(e,(x*w-y*.6)*e.v,(y*w+x*.6)*e.v,2,dt);e.a=turn(e.a,atan2(y,x),1-exp(-9*dt));e.m-=dt;if(e.m<.6)A.wires.push([e.x,e.y,e.x+cos(e.a)*d,e.y+sin(e.a)*d,.045,e.d[1],.6*(1-e.m/.6)]);if(e.m<0){e.m=own(e,1.9,2.8);shoot(e.x+cos(e.a)*1.5,e.y+sin(e.a)*1.5,e.a,15);hum('solo',.05)}},
chime(e,dt,x,y,d){move(e,0,0,9,dt);e.a=sin(e.t*3)*.25;if(A.tick&&e.s<=0&&e.t>(e.st||.7)){e.st=e.t+.85;const n=min(6.5,max(0,d-1.2)),a=atan2(y,x)+own(e,-.5,.5);spark(e.x,e.y,e.d[1],4,.5);A.wires.push([e.x,e.y,e.x+cos(a)*n,e.y+sin(a)*n,.1,e.d[1],.8]);e.x+=cos(a)*n;e.y+=sin(a)*n;ring(e.x,e.y,e.d[1],2.4);if(A.last+.1<A.T){hum('chime',.035);A.last=A.T}}},
magpie(e,dt,x,y,d){let b=null,m=1e9;for(const n of A.notes){const q=hypot(n.x-e.x,n.y-e.y);if(q<m){m=q;b=n}}if(b){move(e,(b.x-e.x)/m*e.v,(b.y-e.y)/m*e.v,5,dt);if(m<1.4){b.l=99;e.st++;e.q=1+min(.8,e.st*.05)}}else move(e,-x*e.v*.8,-y*e.v*.8,2,dt);e.a=turn(e.a,atan2(e.vy,e.vx),1-exp(-9*dt))},
mute(e,dt,x,y){move(e,cos(e.a)*e.v,sin(e.a)*e.v,3,dt);e.a=turn(e.a,atan2(y,x),1-exp(-1.7*dt))},
rumble(e,dt,x,y){move(e,x*e.v,y*e.v,1.4,dt);e.a=turn(e.a,atan2(e.vy,e.vx),1-exp(-3*dt));e.m-=dt;if(e.m<0){e.m=.28;if(A.burns.length<70)A.burns.push({x:e.x,y:e.y,l:0})}},
glint(e,dt){e.a2=(e.a2||0)+dt*6;e.a+=dt*1.5;e.R=max(0,e.R-dt*(e.t<3?.7:3.2));const X=A.p.x+cos(e.a)*e.R,Y=A.p.y+sin(e.a)*e.R;e.vx=(X-e.x)*6;e.vy=(Y-e.y)*6;const v=hypot(e.vx,e.vy);if(v>20){e.vx*=20/v;e.vy*=20/v}},
harmony(e,dt,x,y,d){move(e,(-x*(d<16?1:-.4)-y*.4)*e.v,(-y*(d<16?1:-.4)+x*.4)*e.v,2,dt);e.a+=dt*.8;let n=0;for(const o of A.foes)if(o!==e&&o.k!=='harmony'&&o.s<=0&&o.k!=='sub'&&n<5&&hypot(o.x-e.x,o.y-e.y)<11){o.safe=2;n++;A.wires.push([e.x,e.y,o.x,o.y,.05,WHITE,.4])}},
static(e,dt,x,y){const w=sin(e.t*7+e.seed)*.5;move(e,(x-y*w)*e.v,(y+x*w)*e.v,3,dt);e.a+=dt*7;e.see=.16+A.beat*.95},
echo(e,dt){const i=trail.findIndex(q=>q[2]>A.T-e.lag), q=trail[i];if(q&&e.t>.8){const dx=q[0]-e.x,dy=q[1]-e.y;e.a=turn(e.a,q[3],1-exp(-12*dt));const d=hypot(dx,dy),v=min(26,d*9);e.vx=dx/(d||1)*v;e.vy=dy/(d||1)*v}},
crash(e,dt,x,y){move(e,x*e.v,y*e.v,1.3,dt);e.a+=dt*1.2},
// Hell: a ghost on a burning chain, and a quill that writes in fire
soul(e,dt,x,y){if(e.ax==null){e.ax=e.x;e.ay=e.y}const p=A.p,L=6.2;let dx=p.x-e.ax,dy=p.y-e.ay,d=hypot(dx,dy)||1;e.ax+=dx/d*1.7*dt;e.ay+=dy/d*1.7*dt;const w=sin(e.t*2.2+e.seed)*.7;move(e,(x-y*w)*e.v,(y+x*w)*e.v,3,dt);dx=e.x-e.ax;dy=e.y-e.ay;d=hypot(dx,dy)||1;if(d>L){e.x=e.ax+dx/d*L;e.y=e.ay+dy/d*L;const o=(e.vx*dx+e.vy*dy)/d;if(o>0){e.vx-=dx/d*o;e.vy-=dy/d*o}}e.a=turn(e.a,atan2(y,x),1-exp(-6*dt));if(e.t>.7&&line(e.ax,e.ay,e.x,e.y)<.6)hurt()},
quill(e,dt,x,y){if(e.st===0){e.a=atan2(y,x)+own(e,-.5,.5);e.st=1;e.m=0}if(e.st===1){e.vx=cos(e.a)*e.v;e.vy=sin(e.a)*e.v;e.m-=dt;if(e.m<0){e.m=.075;if(A.burns.length<70)A.burns.push({x:e.x-cos(e.a)*1.4,y:e.y-sin(e.a)*1.4,l:2.9,r:.6})}if(abs(e.x)>fx.w-1.2&&e.x*e.vx>0||abs(e.y)>fx.h-1.2&&e.y*e.vy>0){e.st=2;e.m=.55}}else{move(e,0,0,12,dt);e.a=turn(e.a,atan2(y,x),1-exp(-7*dt));e.m-=dt;if(e.m<0)e.st=0}},
// The graveyard: a moth that circles the brightest thing, and a grave with two ghosts in it
moth(e,dt,x,y){e.m-=dt;if(e.m<0){e.m=own(e,1.2,2);let b=null,m=1.15;if(e.t<5)for(const o of A.foes)if(o.k!=='moth'&&o.s<=0&&!o.gone&&o.r>m){m=o.r;b=o}e.to=b}const o=e.to&&!e.to.gone?e.to:A.p, you=o===A.p, R=you?max(0,5.5-(e.near=(e.near||0)+dt)*1.3):3.6, dx=e.x-o.x,dy=e.y-o.y,a=atan2(dy,dx)+(e.seed>50?1:-1)*.75, X=o.x+cos(a)*R-e.x,Y=o.y+sin(a)*R-e.y,d=hypot(X,Y)||1;move(e,X/d*e.v,Y/d*e.v,4,dt);e.a=turn(e.a,atan2(e.vy,e.vx),1-exp(-8*dt));e.q=1+sin(e.t*22)*.09},
grave(e,dt,x,y){if(e.kid){const w=sin(e.t*3+e.seed)*.6;move(e,(x-y*w)*e.v,(y+x*w)*e.v,2.4,dt);e.a=atan2(e.vy,e.vx);return}move(e,x*2.2,y*2.2,2,dt);const k=clamp((e.t-5)/2);e.a=sin(e.t*34)*.13*k;if(e.t>7){spark(e.x,e.y,PALE,16,.8);ring(e.x,e.y,MINT,3);haunt(e);e.gone=true}},
// The whiteout: something under the snow, and a ball that grows
drift(e,dt,x,y,d){if(!e.st){move(e,0,0,9,dt);e.a=0;e.see=.5;if(d<8.5||e.t>8||e.hp<e.d[3]){e.st=1;e.m=.45;hum('drift',.05)}}else if(e.st===1){e.a=sin(e.t*50)*.12;e.see=.9;e.m-=dt;if(e.m<0){e.st=2;e.m=.45;e.see=null;e.a=atan2(y,x);e.vx=x*19;e.vy=y*19;spark(e.x,e.y,WHITE,20,.8);fx.push(e.x,e.y,4,28,WHITE,1)}}else{e.m-=dt;if(e.m<0)move(e,x*e.v,y*e.v,3,dt);e.a=turn(e.a,atan2(y,x),1-exp(-9*dt))}},
ball(e,dt,x,y){move(e,x*e.v,y*e.v,.75,dt);e.a-=dt*hypot(e.vx,e.vy)/e.r*Math.sign(e.vx||1);e.r=min(2.3,e.r+dt*.13)},
// The cornfield: a saucer that carries others to you, and a scarecrow that waits until you look away
saucer(e,dt,x,y,d){e.a+=dt*2.4;const h=e.held;if(h&&(h.gone||h.s>0)){e.held=null;e.m=1.5}if(e.held){h.x+=(e.x-h.x)*min(1,dt*9);h.y+=(e.y-h.y)*min(1,dt*9);h.vx=h.vy=0;const w=d>9?1:0;move(e,x*e.v*w,y*e.v*w,3,dt);if(!w){h.vx=x*6;h.vy=y*6;h.held=false;e.held=null;e.m=2.6;ring(e.x,e.y,MINT,3);hum('saucer',.035)}return}
e.m-=dt;let b=null,m=22;if(e.m<0&&e.t<14)for(const o of A.foes){if(o===e||o.s>0||o.gone||o.held||o.body||o.r>1.3||/^(saucer|sub|roll|flam|spark|needle|glint|scare)$/.test(o.k))continue;const q=hypot(o.x-e.x,o.y-e.y);if(q<m){m=q;b=o}}
if(b){move(e,(b.x-e.x)/m*e.v,(b.y-e.y)/m*e.v,4,dt);if(m<1.6){e.held=b;b.held=true}}else{const w=e.t>4?.62:clamp((d-9)*.4,-1,1);move(e,(x*w-y*.45)*e.v,(y*w+x*.45)*e.v,2.4,dt)}},
scare(e,dt,x,y){const seen=cos(atan2(-y,-x)-A.p.a)>.8;e.st=seen?1:0;move(e,seen?0:x*e.v,seen?0:y*e.v,seen?14:3.4,dt);e.a=seen?0:sin(e.t*13)*.2},
// The clock: a hand that jumps round with the beat, and an hourglass that slips back
hand(e,dt,x,y){move(e,x*e.v,y*e.v,2,dt);if(e.to==null)e.to=e.a=floor(own(e,0,12))*PI/6;if(A.tick&&e.t>(e.st||.5)){e.st=e.t+.42;e.to+=(e.seed>50?1:-1)*PI/6}e.a+=(e.to-e.a)*(1-exp(-16*dt));if(e.t>1&&line(e.x+cos(e.a),e.y+sin(e.a),e.x+cos(e.a)*6,e.y+sin(e.a)*6)<.5)hurt()},
hour(e,dt,x,y){const w=sin(e.t*2.6+e.seed)*.6;move(e,(x-y*w)*e.v,(y+x*w)*e.v,3,dt);e.a=sin(e.t*5+e.seed)*.22;e.m-=dt;if(e.m<0||!e.was){e.m=.1;(e.was??=[]).push([e.x,e.y]);if(e.was.length>13)e.was.shift()}},
refrain(e,dt,x,y){const w=sin(e.t*2+e.seed)*.6;move(e,(x-y*w)*e.v,(y+x*w)*e.v,2.6,dt);e.a=turn(e.a,atan2(y,x),1-exp(-5*dt))}};
// Each song's own creatures: how they move, then how they hold themselves
const MOVES=moves({S:()=>A,move,turn,own,birth,fx,shoot:(...q)=>shoot(...q),ring:(...q)=>ring(...q),spark:(...q)=>spark(...q),trail:()=>trail,gone:e=>{e.gone=true}});
for(const[k,o]of Object.entries(OWN)){const go=MOVES[o.mv]||ACT[o.mv], steer=/^(drive|left|quill|snap)$/.test(o.mv);ACT[k]=(e,dt,x,y,d)=>{go(e,dt,x,y,d);if(steer)return;if(o.pose==='up')e.a=sin(e.t*4+e.seed)*.13;else if(o.pose==='spin')e.a+=dt*(e.seed>50?2.2:-2.2);else if(o.pose==='aim')e.a=turn(e.a,atan2(y,x),1-exp(-7*dt));else if(hypot(e.vx,e.vy)>1)e.a=turn(e.a,atan2(e.vy,e.vx),1-exp(-9*dt))}}
// How far you are from a chain or a blade
const line=(x,y,X,Y)=>{const p=A.p,dx=X-x,dy=Y-y,k=clamp(((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy||1));return hypot(x+dx*k-p.x,y+dy*k-p.y)}, haunt=e=>{for(const s of[-1,1])birth('grave',e.x+s,e.y,{s:.25,r:.9,hp:1,v:8.5,kid:true,z:(e.z+s*77)>>>0,vx:s*12,vy:0})};
function die(e,o={}){if(e.gone)return;e.gone=true;const d=e.d,c=d[1],p=A.p,big=min(3,.7+e.r*.55);spark(e.x,e.y,c,round(9+big*9),.7+big*.25);ring(e.x,e.y,c,2+big*2);fx.push(e.x,e.y,2.2+big,16+big*13,c,.7+big*.3);jolt(.03+big*.035);api.pop(big,d[0]);
if(o.quiet)return;const close=hypot(e.x-p.x,e.y-p.y)<5.5&&!o.bomb, pts=d[6]*A.mult*(close?2:1);A.score+=pts;A.kills++;if((close||d[6]>=100)&&!A.pops.some(q=>q.l<.3&&hypot(q.x-e.x,q.y-e.y)<4))pop(e.x,e.y,pts.toLocaleString(),close?20:15,close?'#ffd92e':'#fff');
if(!o.bomb){const n=e.k==='hats'?(random()<.45?1:0):max(1,round(d[5]*.8));for(let i=0;i<n;i++){const a=rand(0,TAU),v=rand(1,6);A.notes.push({x:e.x,y:e.y,vx:cos(a)*v,vy:sin(a)*v,l:0,s:random()*TAU})}}
if(e.k==='wob'&&!e.kid&&!o.bomb)for(const s of[-1,1])birth('wob',e.x+s,e.y,{s:.2,r:.95,hp:1,v:8.5,kid:true,vx:s*12,vy:rand(-6,6)});
if(e.k==='grave'&&!e.kid&&!o.bomb)haunt(e);if(e.k==='crash'&&!o.bomb)for(let i=0;i<12;i++)shoot(e.x,e.y,i*TAU/12+e.a,10);
if(e.k==='magpie'&&e.st)for(let i=0;i<min(40,e.st);i++){const a=rand(0,TAU),v=rand(2,10);A.notes.push({x:e.x,y:e.y,vx:cos(a)*v,vy:sin(a)*v,l:-2,s:0})}
if(e.k==='refrain'&&!e.kid&&!o.bomb)A.marks.push({x:e.x,y:e.y,l:0});
if(e.k==='sub'){A.score+=e.fed*150*A.mult;fx.push(e.x,e.y,9,90,c,2.5);slow(.35,.35);jolt(.5,.012)}if(A.kills%50===0){api.star();tell(A.kills+' down','')}}
function wound(e,n=1){if(e.gone)return;if(e.safe>0){spark(e.x,e.y,WHITE,2,.4);return}if(e.k==='sub'&&!e.st){e.st=1;e.fed=0;hum('sub',.12)}e.hp-=n;e.hit=1;api.tick();if(e.hp<=0)die(e);else if(e.k==='hour'&&e.was?.length){const[x,y]=e.was[0];for(const q of e.was)spark(...q,EMBER,1,.2);ring(e.x,e.y,EMBER,2.5);e.x=x;e.y=y;e.was=[];ring(x,y,EMBER,3.5)}}

// ---- Drops: a life or a shield lands on the floor with a guard round it. They come by the clock, so every song gets the same help ----
function drop(k){const r=A.luck??=dice(round((A.len||1)*100)+A.level), p=A.p;let x=0,y=0,m=-1;for(let i=0;i<14;i++){const X=(r()*2-1)*(fx.w-7),Y=-fx.h+10+r()*(fx.h*2-19),d=min(hypot(X-p.x,Y-p.y),A.boss?hypot(X-A.boss.x,Y-A.boss.y)+3:99,20);if(d>m){m=d;x=X;y=Y}}
const q={k,x,y,l:0,end:k==='life'?20:17}, n=(k==='life'?[5,7,9]:[3,4,5])[A.level], R=k==='life'?3.6:3;A.drops.push(q);
for(let i=0;i<n;i++){const a=i*TAU/n,e=birth(as('thud'),x+cos(a)*R,y+sin(a)*R,{z:floor(r()*4294967296),s:.7});if(e){e.hp=2;e.post={q,a,R}}}
ring(x,y,k==='life'?GOLD:SKY,9);fx.push(x,y,5,30,k==='life'?GOLD:SKY,1);tell(k==='life'?'Extra life':'Shield','Get past the guards to grab it');api.tone(k==='life'?660:520,.5,.09,k==='life'?1320:1040,'triangle')}
const SKY=rgb('#6fd0ff');
// Guards circle their drop. Shoot one or let the drop go, and they come for you
function guard(e,dt){const o=e.post,q=o.q;if(q.gone||e.held||e.hp<2){e.post=null;return false}o.a+=dt*1.1;move(e,(q.x+cos(o.a)*o.R-e.x)*7,(q.y+sin(o.a)*o.R-e.y)*7,10,dt);e.a=turn(e.a,o.a+PI/2,1-exp(-9*dt));return true}
function drops(dt,t){const p=A.p;if(A.demo||!A.live)return;
if(t>A.shieldAt&&!A.cue&&!A.drops.length){A.shieldAt=t+40;drop('shield')}
else if(t>A.lifeAt&&!A.boss&&!A.cue&&!A.drops.length&&!(A.plan?.bosses||[]).some(b=>b>t&&b<t+15)){A.lifeAt=t+65;if(A.lives<5)drop('life')}
for(const q of A.drops){q.l+=dt;const dx=p.x-q.x,dy=p.y-q.y,d=hypot(dx,dy)||1;if(q.l<.7)continue;if(d<3){q.x+=dx/d*12*dt;q.y+=dy/d*12*dt}
if(d<1.7){q.gone=true;const c=q.k==='life'?GOLD:SKY;if(q.k==='life'){A.lives++;tell('Extra life','');api.star()}else{A.shield=min(4,A.shield+2);tell('Shield up',`It blocks ${A.shield} hits`);api.tone(520,.3,.12,1560,'triangle')}spark(q.x,q.y,c,45,1);ring(p.x,p.y,c,8);fx.push(p.x,p.y,6,40,c,1.2);api.rumble(30)}
else if(q.l>q.end){q.gone=true;ring(q.x,q.y,WHITE,3)}}A.drops=A.drops.filter(q=>!q.gone)}
// A shield takes the hit: you keep your life, your shots and your score
function block(){const p=A.p;A.shield--;p.safe=1.3;spark(p.x,p.y,SKY,40,1.2);ring(p.x,p.y,SKY,10);fx.push(p.x,p.y,9,70,SKY,1.6);jolt(.5,.015);for(const e of A.foes){const dx=e.x-p.x,dy=e.y-p.y,d=hypot(dx,dy)||1;if(d<8&&e.k!=='sub'){e.vx+=dx/d*34;e.vy+=dy/d*34}}A.bad=A.bad.filter(q=>hypot(q.x-p.x,q.y-p.y)>7);pop(p.x,p.y+2,A.shield?'Blocked':'Shield gone',19,'#6fd0ff');api.tone(1400,.3,.14,500,'square');api.rumble(40)}

// ---- The boss: the whole song wrapped into a ring ----
function side(){A.bosses++;const n=A.bosses;A.boss={x:0,y:fx.h*.45,vx:0,vy:0,r:5.2,a:0,hp:60+n*30,full:60+n*30,plates:Array.from({length:12},()=>4+n*2),t:0,m:3,way:0,spin:0,hit:0,s:1.8};A.foes.forEach(e=>e.post||die(e,{quiet:true}));tell(...(fx.skin?fx.skin.WORDS.side:[n%2?'Side A':'Side B','Break the ring, then hit the middle']));newLook(1,'boss'+n);A.dice=dice(n*7919);A.cue=null;api.boss();fx.push(0,fx.h*.45,14,60,HOT,2)}
function fight(dt){const b=A.boss,p=A.p,n=A.bosses,L=[.8,1,1.25][A.level];b.t+=dt;b.hit=max(0,b.hit-dt*6);if(b.s>0){b.s-=dt;return}
b.a+=dt*(.5+n*.08);const X=sin(b.t*.42)*(fx.w-8),Y=fx.h*.22+sin(b.t*.71)*(fx.h*.42);b.x+=(X-b.x)*dt*.7;b.y+=(Y-b.y)*dt*.7;b.m-=dt;
if(b.spin>0){b.spin-=dt;b.q=(b.q||0)-dt;if(b.q<0){b.q=.13/L;for(let i=0;i<2+(n>2?1:0);i++)shoot(b.x,b.y,b.t*2.3+i*TAU/(2+(n>2?1:0)),9.5)}}
if(b.m<0&&A.tick){b.m=2.5/L;const w=b.way++%4;ring(b.x,b.y,WHITE,8);hum('crash',.06);
if(w===0){const k=round(14+n*2),o=A.dice()*TAU;for(let i=0;i<k;i++)shoot(b.x,b.y,o+i*TAU/k,8.5)}
else if(w===1)b.spin=1.7;else if(w===2){const a=atan2(p.y-b.y,p.x-b.x);for(let i=-2;i<=2;i++)for(const v of[11,14])shoot(b.x,b.y,a+i*.2,v)}else{const t=as(['hats','thud','snap'][floor(A.dice()*3)]);for(let i=0;i<(t==='hats'?9:4);i++)birth(t,b.x+A.dice()*6-3,b.y+A.dice()*6-3,{s:.5,z:A.dice()*4294967296>>>0})}}
if(hypot(p.x-b.x,p.y-b.y)<b.r*.9)hurt();if(b.hp<=0){const c=A.tape.cb;newLook(.8,A.look);A.glow=1;A.boss=null;A.bossAt=A.T+82;A.budget=2;A.next=A.T+2.5;A.bad.forEach(q=>spark(q.x,q.y,q.c,2,.5));A.bad=[];A.foes.forEach(e=>die(e,{quiet:true}));const pts=5000*n*A.mult;A.score+=pts;pop(b.x,b.y,pts.toLocaleString(),34,'#ffd92e');for(let i=0;i<5;i++)spark(b.x+rand(-3,3),b.y+rand(-3,3),pick([c,WHITE,GOLD]),50,1.5);for(let i=0;i<45;i++){const a=rand(0,TAU),v=rand(3,16);A.notes.push({x:b.x,y:b.y,vx:cos(a)*v,vy:sin(a)*v,l:-3,s:0})}fx.push(b.x,b.y,16,130,WHITE,2.5);slow(.2,.9);jolt(1.2,.03);A.flash=api.calm()?[0,0,0]:[.5,.45,.35];A.bombs=min(6,A.bombs+1);tell(...(fx.skin?fx.skin.WORDS.won:['Record broken','You earned a bomb']));api.star();api.rumble(120)}}
function strike(s){const b=A.boss,d=hypot(s.x-b.x,s.y-b.y);if(b.s>0||d>b.r+.5)return false;if(d>b.r-1.1){const i=floor(((atan2(s.y-b.y,s.x-b.x)-b.a)%TAU+TAU)%TAU/TAU*12)%12;if(b.plates[i]>0){b.plates[i]--;api.tick();spark(s.x,s.y,A.tape.cb,2,.5);if(!b.plates[i]){A.score+=250*A.mult;spark(s.x,s.y,WHITE,24,1);fx.push(s.x,s.y,4,35,WHITE,1);A.notes.push({x:s.x,y:s.y,vx:0,vy:-3,l:0,s:0});api.pop(1.5,1)}return true}return false}
if(d<2.3){b.hp--;b.hit=1;A.score+=10*A.mult;api.tick();spark(s.x,s.y,HOT,2,.6);return true}return false}

// ---- You ----
function hurt(){const p=A.p;if(p.safe>0||p.dash>0||A.dying||A.over)return;if(A.shield>0){block();return}A.lives--;A.hits=(A.hits||0)+1;spark(p.x,p.y,WHITE,90,1.5);spark(p.x,p.y,HOT,50,1);ring(p.x,p.y,WHITE,14);fx.push(p.x,p.y,13,110,HOT,2.5);jolt(1.3,.04);A.flash=api.calm()?[0,0,0]:[.45,.05,.05];slow(.18,1);api.dead();api.rumble([60,40,120]);A.bad=[];A.burns=[];A.marks=[];for(const e of A.foes)if(!e.post||A.lives<=0)die(e,{quiet:true});
if(A.lives<=0){A.dying=1.7;return}A.mult=max(1,ceilHalf(A.mult));A.gun=max(0,A.gun-1);p.safe=2.6;p.x=0;p.y=A.boss?-fx.h*.5:0;p.vx=p.vy=0;A.budget=2;A.next=A.T+1.4;A.wall=0;trail=[]}
const ceilHalf=n=>Math.ceil(n*.6);
function dash(){const p=A.p;if(!A.live||p.cd>0||A.dying)return;let x=inp.x,y=inp.y,m=hypot(x,y);if(m<.2){x=cos(p.a);y=sin(p.a);m=1}
// On the beat it hits wider and comes straight back
const i=near(A.t),b=A.song.beats,off=min(abs(A.t-b[i]),abs((b[i+1]??1e9)-A.t)), on=off<min(.13,gapAt(i)*.24);p.hot=on;p.dash=on?.25:.17;p.cd=on?.62:1.1;p.vx=x/m*(on?52:46);p.vy=y/m*(on?52:46);p.safe=max(p.safe,p.dash+.12);
fx.push(p.x,p.y,on?6:3.5,on?55:25,on?GOLD:WHITE,on?1.6:.6);if(on){ring(p.x,p.y,GOLD,6);A.combo=(A.combo||0)+1;pop(p.x,p.y+2.2,A.combo>1?`On the beat ×${A.combo}`:'On the beat',18,'#ffd92e');A.score+=25*A.combo*A.mult;api.rumble(18)}else A.combo=0;api.dash(on);jolt(on?.16:.08)}
function bomb(){const p=A.p;if(!A.live||A.bombs<1||A.wave||A.dying)return;A.bombs--;A.wave={x:p.x,y:p.y,r:0};p.safe=max(p.safe,1.3);A.bad=[];ring(p.x,p.y,WHITE,40,.6);fx.push(p.x,p.y,15,150,WHITE,2.5);slow(.4,.5);jolt(1,.03);A.flash=api.calm()?[0,0,0]:[.35,.3,.25];api.boom();api.rumble(90);if(A.boss)A.boss.hp-=25}
function fire(){const p=A.p,n=[2,3,4,5][A.gun],w=[.045,.1,.12,.15][A.gun];for(let i=0;i<n;i++){const o=i-(n-1)/2,a=p.a+o*w,s=n===2?o*.75:0;A.shots.push({x:p.x+cos(p.a)*1.1-sin(p.a)*s,y:p.y+sin(p.a)*1.1+cos(p.a)*s,c:cos(n===2?p.a:a),s:sin(n===2?p.a:a),l:0})}fx.drag(p.x+cos(p.a)*2,p.y+sin(p.a)*2,cos(p.a)*7,sin(p.a)*7,1.5,A.tape.ca,A.shots.length%3?0:.05);api.shot()}
const closest=(r=40)=>{let b=null,m=r;for(const e of A.foes){if(e.s>.2||e.gone||e.k==='sub'&&!e.st)continue;const d=hypot(e.x-A.p.x,e.y-A.p.y)*(e.safe>0?1.6:1);if(d<m){m=d;b=e}}if(A.boss&&A.boss.s<=0){const d=hypot(A.boss.x-A.p.x,A.boss.y-A.p.y)-4;if(d<m)b=A.boss}return b};

// ---- Controls: two thumbs, mouse and keys, a controller, or a TV remote ----
const inp={x:0,y:0,ax:0,ay:0,aim:false}, stick={L:null,R:null}, mouse={x:0,y:0,on:false}, keys=new Set();let padWas=[], seenTouch=matchMedia('(pointer:coarse)').matches&&!api.far();
const bombAt=()=>({x:W-46,y:H*.5,r:32});
function touch(e,down){if(e.pointerType==='mouse'){mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=true;if(down)e.button===2?bomb():dash();return}
seenTouch=true;mouse.on=false;if(down){const b=bombAt();if(hypot(e.clientX-b.x,e.clientY-b.y)<b.r+12){bomb();return}const k=e.clientX<W/2?'L':'R';if(!stick[k])stick[k]={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,at:performance.now(),far:0};return}
for(const k of['L','R']){const s=stick[k];if(s?.id!==e.pointerId)continue;const R=50;let dx=e.clientX-s.x,dy=e.clientY-s.y;const l=hypot(dx,dy);s.far=max(s.far,l);if(l>R){s.x+=dx/l*(l-R);s.y+=dy/l*(l-R);dx=e.clientX-s.x;dy=e.clientY-s.y}s.dx=dx/R;s.dy=-dy/R}}
// A quick tap with the right thumb is the dash
function lift(id){for(const k of['L','R'])if(stick[k]?.id===id){const s=stick[k];stick[k]=null;if(k==='R'&&A?.live&&performance.now()-s.at<230&&s.far<16)dash()}}
let okAt=0;function key(e,down){const k=e.key.toLowerCase();if(api.far()&&(k==='enter'||k===' ')){if(down){if(!okAt)okAt=performance.now()}else{if(okAt&&performance.now()-okAt<450)dash();else if(okAt)bomb();okAt=0}return true}
if(down){if(keys.has(k))return true;if(k===' '||k==='shift'){dash();return true}if(k==='e'||k==='b'||k==='enter'){bomb();return true}}if(/^(w|a|s|d|arrow(up|down|left|right))$/.test(k)){down?keys.add(k):keys.delete(k);return true}return false}
function read(){let x=0,y=0,ax=0,ay=0;const far=api.far(), on=(...k)=>k.some(q=>keys.has(q))?1:0;x=on('d')-on('a');y=on('w')-on('s');const kx=on('arrowright')-on('arrowleft'),ky=on('arrowup')-on('arrowdown');if(far){x=x||kx;y=y||ky}else{ax=kx;ay=ky}
let gp=null;try{gp=[...(navigator.getGamepads?.()||[])].find(q=>q?.connected&&q.axes.length>3)}catch{}if(gp){const a=gp.axes,b=gp.buttons.map(q=>q.pressed);if(hypot(a[0],a[1])>.2){x=a[0];y=-a[1];mouse.on=false}if(hypot(a[2],a[3])>.3){ax=a[2];ay=-a[3];mouse.on=false}const hit=(...i)=>i.some(j=>b[j]&&!padWas[j]);if(hit(0,5,7))dash();if(hit(1,4,6))bomb();if(hit(9))api.pause();padWas=b}
if(stick.L){x=stick.L.dx;y=stick.L.dy}if(stick.R&&hypot(stick.R.dx,stick.R.dy)>.28){ax=stick.R.dx;ay=stick.R.dy}
const m=hypot(x,y);if(m>1){x/=m;y/=m}inp.x=m<.12?0:x;inp.y=m<.12?0:y;inp.aim=hypot(ax,ay)>.2;
if(!inp.aim&&mouse.on&&!far){const[wx,wy]=fx.toWorld(mouse.x,mouse.y);ax=wx-A.p.x;ay=wy-A.p.y;inp.aim=hypot(ax,ay)>.5}
// Nothing aims for you. A TV remote has no second stick, so there you shoot the way you fly
if(!inp.aim&&far){const go=hypot(inp.x,inp.y)>.3;ax=go?inp.x:cos(A.p.a);ay=go?inp.y:sin(A.p.a);inp.aim=true}inp.ax=ax;inp.ay=ay}
// Plays by itself behind the menu
function bot(){const p=A.p;let x=0,y=0;for(const e of A.foes)if((e.k==='hand'||e.k==='soul'&&e.ax!=null)&&e.s<=0){const[X,Y,u,v]=e.k==='soul'?[e.ax,e.ay,e.x,e.y]:[e.x,e.y,e.x+cos(e.a)*6.4,e.y+sin(e.a)*6.4],dx=u-X,dy=v-Y,k=clamp(((p.x-X)*dx+(p.y-Y)*dy)/(dx*dx+dy*dy||1)),qx=p.x-X-dx*k,qy=p.y-Y-dy*k,d=hypot(qx,qy)||1;if(d<4.5){x+=qx/d*(4.5-d);y+=qy/d*(4.5-d)}}for(const e of A.foes){const dx=p.x-e.x,dy=p.y-e.y,d=hypot(dx,dy)||1;if(d<10){const f=(10-d)/d*(e.s>0?.5:1.4);x+=dx/d*f;y+=dy/d*f}}for(const b of A.bad){const dx=p.x-b.x,dy=p.y-b.y,d=hypot(dx,dy)||1;if(d<7){const s=dx*b.vy-dy*b.vx>0?1:-1;x+=(dx/d-b.vy/12*-s)*(7-d)/3;y+=(dy/d+b.vx/12*-s)*(7-d)/3}}if(A.boss){const dx=p.x-A.boss.x,dy=p.y-A.boss.y,d=hypot(dx,dy)||1;if(d<14){x+=dx/d*3;y+=dy/d*3}}
let n=A.drops[0]||null,m=n?hypot(n.x-p.x,n.y-p.y):16;if(!n)for(const q of A.notes){const d=hypot(q.x-p.x,q.y-p.y);if(d<m){m=d;n=q}}if(n){x+=(n.x-p.x)/m*.7;y+=(n.y-p.y)/m*.7}x-=(p.x/fx.w)**5*4+p.x*.012;y-=(p.y/fx.h)**5*4+p.y*.012;const l=hypot(x,y);inp.x=l>.15?x/max(1,l):0;inp.y=l>.15?y/max(1,l):0;const e=closest();inp.aim=!!e;if(e){inp.ax=e.x-p.x;inp.ay=e.y-p.y}
if(A.tick&&p.cd<=0&&A.foes.some(e=>e.s<=0&&hypot(e.x-p.x,e.y-p.y)<4))dash();if(A.live&&A.lives<2&&A.foes.filter(e=>hypot(e.x-p.x,e.y-p.y)<5).length>4)bomb()}

// ---- One step ----
// Slow frames are played out in small pieces, so everyone gets the whole game however fast their screen is
function step(span,t){if(!A)return;if(A.exit){escape_(min(span,.05));draw(span);return}if(A.enter>0)A.enter=max(0,A.enter-span/.9);const n=max(1,ceil(span/.034)), h=span/n;for(let i=1;i<=n&&!A.over;i++){A.wires=[];tock(h,t-span+h*i)}draw(span)}
// The song is beaten: the swarm runs for a tear in the floor and you dive in after it
function leave(next){const p=A.p,y=p.y>0?p.y-13:p.y+13;A.bad=[];A.burns=[];A.marks=[];A.drops=[];A.wave=null;A.cue=null;A.dying=0;if(A.boss){spark(A.boss.x,A.boss.y,A.tape.cb,80,1.6);fx.push(A.boss.x,A.boss.y,16,110,WHITE,2);A.boss=null}p.dash=0;p.safe=9;A.slow=0;const c=next?[rgb(next.a),rgb(next.b)]:[A.tape.cb,A.tape.ca];A.exit={t:0,x:clamp(p.x*.4,-fx.w+7,fx.w-7),y:clamp(y,-fx.h+7,fx.h-7),cover:0,size:1,pair:[A.tape.ca,A.tape.cb],to:c};tell('They’re getting away',next?.name?'Follow them to '+next.name:'Follow them');if(A.news.b.length>34)A.news.b='Follow them';stick.L=stick.R=null;api.tone(70,1.6,.16,420,'sawtooth');api.rumble(60)}
function escape_(dt){const e=A.exit,p=A.p,was=e.t;e.t+=dt;A.T+=dt;A.beat*=exp(-dt*5);A.ink*=exp(-dt*4);A.wires=[];const R=5.2*(1-(1-clamp(e.t/.8))**3)*(1+sin(e.t*9)*.03);
for(const f of A.foes){const dx=e.x-f.x,dy=e.y-f.y,d=hypot(dx,dy)||1,v=(7+max(0,e.t-.3)*46);f.s=min(f.s,0);f.ax=null;f.x+=(dx/d*v-dy/d*v*.45)*dt;f.y+=(dy/d*v+dx/d*v*.45)*dt;if(d<6)f.r=max(.12,f.r-dt*3);if(f.body)for(const b of f.body){b[0]+=(f.x-b[0])*dt*9;b[1]+=(f.y-b[1])*dt*9}if(d<max(1,v*dt*1.4)||f.r<.15){f.gone=true;spark(e.x,e.y,f.d[1],3,.5)}}A.foes=A.foes.filter(f=>!f.gone);
for(const n of A.notes){n.x+=(p.x-n.x)*min(1,dt*8);n.y+=(p.y-n.y)*min(1,dt*8);if(hypot(n.x-p.x,n.y-p.y)<1.2)n.l=99}A.notes=A.notes.filter(n=>n.l<90);A.shots=[];
fx.push(e.x,e.y,8,-60*dt,e.to[1],.08,0);if(!e.in){const dx=e.x-p.x,dy=e.y-p.y,d=hypot(dx,dy)||1;p.a=turn(p.a,atan2(dy,dx),1-exp(-7*dt));const v=e.t<1?-1.5:(e.t-1)*(e.t-1)*150+4;p.x+=dx/d*v*dt;p.y+=dy/d*v*dt;e.size=d<5?max(.15,d/5):1;if(e.t>1)A.bits.push({x:p.x,y:p.y,vx:-dx/d*6,vy:-dy/d*6,c:WHITE,l:.8,f:2.4,w:1.2});if(e.t>1&&d<max(1,v*dt*1.3)){e.in=e.t;A.flash=api.calm()?[0,0,0]:[.5,.5,.5];jolt(.8,.03);api.dash(true);api.tone(320,2,.10,70,'sine')}}
else{e.cover=clamp((e.t-e.in)/.32);const k=clamp((e.t-e.in-.4)/1.2);e.pair=[0,1].map(i=>[0,1,2].map(j=>[A.tape.ca,A.tape.cb][i][j]*(1-k)+e.to[i][j]*k));if(e.t-e.in>2.1)e.done=true}
if(!e.in||e.cover<1)fx.portal(e.x,e.y,R,...e.to);
for(const b of A.bits){b.l-=dt*b.f;b.x+=b.vx*dt;b.y+=b.vy*dt}for(const r of A.rings)r.l+=dt*2.4*r.v;for(const q of A.pops)q.l+=dt*1.5;A.bits=A.bits.filter(b=>b.l>0);A.rings=A.rings.filter(r=>r.l<1);A.pops=A.pops.filter(q=>q.l<1);A.shake*=exp(-dt*6);A.split*=exp(-dt*5);A.flash=A.flash.map(v=>v*exp(-dt*7));if(A.news&&(A.news.l+=dt)>2.6)A.news=null}
function tock(raw,t){A.slow-=raw;const dt=raw*(A.slow>0?A.slowTo:1), p=A.p, was=A.beatAt;A.t=t;A.beatAt=near(t);A.tick=A.beatAt!==was&&was>=0&&t>=A.song.beats[0];const G=gapAt(A.beatAt), since=t-A.song.beats[A.beatAt];A.beat=since>=0?exp(-since*6):0;
if(A.tick){const strong=A.song.fam[A.beatAt]<2, i=A.beatAt%4;// The beat rolls across the floor from a different side each time
const X=[-fx.w,0,fx.w,0][i],Y=[0,fx.h,0,-fx.h][i];fx.push(X,Y,strong?9:6,strong?26:13,i%2?A.tape.ca:A.tape.cb,strong?.55:.3,.8)}
const paper=!A.demo&&A.song.drop>0&&t>=A.song.drop&&t<A.song.drop+max(5,G*16);A.ink+=((paper?1:0)-A.ink)*(1-exp(-raw*(paper?9:3)));if(paper&&!A.papered){A.papered=true;for(const n of A.notes)n.pull=true;if(!A.plan)newLook(.4);tell(...(fx.skin?fx.skin.WORDS.drop:['The drop','Every note comes to you']));fx.push(p.x,p.y,16,90,WHITE,2);jolt(.6,.02)}if(!paper)A.papered=false;
if(A.dying){A.dying-=raw;if(A.dying<=0){A.over=true;A.live=false}}
else{A.T+=dt;A.budget=min(34,A.budget+dt*(2+min(22,A.T*.085))*[.7,1,1.45][A.level]);A.glow*=exp(-raw*.9);if(A.plan)follow(t);else direct(A.tick,A.song.fam[A.beatAt]);A.demo||A.auto?bot():read();
p.safe-=dt;p.cd-=raw;if(p.dash>0){p.dash-=dt;for(let i=0;i<2;i++)A.bits.push({x:p.x+rand(-.6,.6),y:p.y+rand(-.6,.6),vx:-p.vx*.1,vy:-p.vy*.1,c:p.hot?GOLD:WHITE,l:.8,f:3,w:1.2});fx.drag(p.x,p.y,p.vx*.12,p.vy*.12,2.6,p.hot?GOLD:A.tape.ca,.15);const R=p.hot?3.6:1.7;for(const e of A.foes)if(e.s<=0&&hypot(e.x-p.x,e.y-p.y)<R+e.r)e.k==='sub'?wound(e,p.hot?3:1):die(e);if(p.dash<=0){p.vx*=.35;p.vy*=.35}}
else{const f=1-exp(-dt*14);p.vx+=(inp.x*19-p.vx)*f;p.vy+=(inp.y*19-p.vy)*f}
const w=fx.flow(p.x,p.y);let gx=0,gy=0;for(const e of A.foes)if(e.k==='sub'&&e.st){const dx=e.x-p.x,dy=e.y-p.y,d=hypot(dx,dy);if(d<13&&d>.1){gx+=dx/d*9*(1-d/13);gy+=dy/d*9*(1-d/13)}}
p.x=clamp(p.x+(p.vx+clamp(w[0]*.12,-4,4)+gx)*dt,1-fx.w,fx.w-1);p.y=clamp(p.y+(p.vy+clamp(w[1]*.12,-4,4)+gy)*dt,1-fx.h,fx.h-1);if(inp.aim)p.a=turn(p.a,atan2(inp.ay,inp.ax),1-exp(-raw*26));else if(hypot(inp.x,inp.y)>.3)p.a=turn(p.a,atan2(inp.y,inp.x),1-exp(-raw*10));
if(hypot(p.vx,p.vy)>5&&random()<.7){const a=atan2(p.vy,p.vx);A.bits.push({x:p.x-cos(a)*.8,y:p.y-sin(a)*.8,vx:-p.vx*.3+rand(-3,3),vy:-p.vy*.3+rand(-3,3),c:A.tape.cb,l:.7,f:2.6,w:.8})}if(random()<.3)fx.drag(p.x,p.y,p.vx*.05,p.vy*.05,1.8,A.tape.cb,.05);
trail.push([p.x,p.y,A.T,p.a]);if(trail.length>400)trail.splice(0,150);p.fire-=dt;if(inp.aim&&p.fire<=0){p.fire=.105;fire()}
// Staying by the wall wakes it up
const edge=min(fx.w-abs(p.x),fx.h-abs(p.y));A.wall=clamp(A.wall+(edge<3.2?dt/2.6:-dt/1.4),0,1.3);A.bite-=dt;if(A.wall>=1&&A.bite<0&&!A.demo){A.bite=.62;const L=fx.w-abs(p.x)<fx.h-abs(p.y),s=L?Math.sign(p.x):Math.sign(p.y),o=rand(6,11)*pick([-1,1]),x=clamp(L?s*(fx.w-1.2):p.x+o,1.2-fx.w,fx.w-1.2),y=clamp(L?p.y+o:s*(fx.h-1.2),1.2-fx.h,fx.h-1.2),a=atan2(p.y-y,p.x-x);birth('needle',x,y,{s:.45,vx:cos(a)*17,vy:sin(a)*17,a});hum('needle',.04)}}
// Creatures
for(const e of A.foes){if(e.gone)continue;e.hit=max(0,e.hit-dt*7);e.safe=(e.safe||0)-1;if(e.s>0){e.s-=dt;if(e.s<=0)fx.push(e.x,e.y,2,9,e.d[1],.4,0);continue}e.t+=dt;const dx=p.x-e.x,dy=p.y-e.y,d=hypot(dx,dy)||1;if(!e.post||!guard(e,dt))ACT[e.k](e,dt,dx/d,dy/d,d);if(e.gone)continue;const f=fx.flow(e.x,e.y), m=e.k==='sub'?0:.1/e.r;e.x+=(e.vx+clamp(f[0]*m,-5,5))*dt;e.y+=(e.vy+clamp(f[1]*m,-5,5))*dt;
const R=e.r;if(abs(e.x)>fx.w-R){e.x=Math.sign(e.x)*(fx.w-R);if(e.k!=='roll')e.vx*=-.9;if(e.dir!=null)e.dir=PI-e.dir}if(abs(e.y)>fx.h-R){e.y=Math.sign(e.y)*(fx.h-R);if(e.k!=='roll')e.vy*=-.9;if(e.dir!=null)e.dir=-e.dir}
if(!A.dying&&!A.over){if(d<R*e.q*.82+.42)hurt();else if(e.body)for(const s of e.body)if(hypot(s[0]-p.x,s[1]-p.y)<1){hurt();break}}}
// Keep them from piling into one dot
const F=A.foes;for(let i=0;i<F.length;i++){const a=F[i];if(a.s>0||a.post||a.k==='sub'||a.k==='roll')continue;for(let j=i+1;j<F.length;j++){const b=F[j];if(b.s>0||b.k==='sub'||b.k==='roll')continue;const dx=b.x-a.x,dy=b.y-a.y,r=(a.r+b.r)*.8,q=dx*dx+dy*dy;if(q<r*r&&q>1e-5){const d=sqrt(q),o=(r-d)/d*.25;a.x-=dx*o;a.y-=dy*o;b.x+=dx*o;b.y+=dy*o}}}
// Shots
for(const s of A.shots){s.x+=s.c*54*dt;s.y+=s.s*54*dt;s.l+=dt;if(abs(s.x)>fx.w||abs(s.y)>fx.h){s.l=9;spark(clamp(s.x,-fx.w,fx.w),clamp(s.y,-fx.h,fx.h),WHITE,2,.4);continue}for(const e of F)if(e.k==='sub'&&e.st){const dx=e.x-s.x,dy=e.y-s.y,d=hypot(dx,dy);if(d<10){const a=turn(atan2(s.s,s.c),atan2(dy,dx),dt*2.2*(1-d/10));s.c=cos(a);s.s=sin(a)}}
for(const e of F){if(e.gone||e.s>.35)continue;const dx=e.x-s.x,dy=e.y-s.y,r=e.r*e.q+.45;if(dx*dx+dy*dy<r*r){s.l=9;if(e.k==='mute'&&cos(atan2(-dy,-dx)-e.a)>.1){spark(s.x,s.y,WHITE,3,.6);api.tick();break}e.vx+=s.c*(e.hp>1?3:0);e.vy+=s.s*(e.hp>1?3:0);wound(e);break}if(e.body){for(const b of e.body)if((b[0]-s.x)**2+(b[1]-s.y)**2<1){s.l=9;spark(s.x,s.y,WHITE,1,.4);break}if(s.l===9)break}}
if(s.l<9&&A.boss&&strike(s))s.l=9}
for(const b of A.bad){b.l+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(abs(b.x)>fx.w||abs(b.y)>fx.h)b.l=99;else if(hypot(b.x-p.x,b.y-p.y)<.75){if(p.dash>0){b.l=99;A.score+=20*A.mult;spark(b.x,b.y,GOLD,4,.6)}else hurt()}}
if(A.boss&&!A.dying)fight(dt);if(A.wave){const v=A.wave;v.r+=dt*62;for(const e of F)if(!e.gone&&hypot(e.x-v.x,e.y-v.y)<v.r){e.safe=0;die(e,{bomb:true})}if(v.r>90)A.wave=null}
for(const m of A.marks){m.l+=dt;if(m.l>1.5){m.gone=true;birth('refrain',m.x,m.y,{s:.4,kid:true,hp:1,v:8.5});hum('refrain',.05)}}
for(const b of A.burns){b.l+=dt;if(b.l<4&&b.l>.3&&hypot(b.x-p.x,b.y-p.y)<(b.r||.95)&&!A.dying)hurt()}
drops(dt,t);
// Notes: the greed. They fade unless you go and get them
for(const n of A.notes){n.l+=dt;const dx=p.x-n.x,dy=p.y-n.y,d=hypot(dx,dy)||1;if(n.pull||d<4.6){const v=n.pull?34:26;n.vx+=(dx/d*v-n.vx)*min(1,dt*9);n.vy+=(dy/d*v-n.vy)*min(1,dt*9)}else{n.vx*=exp(-dt*2.5);n.vy*=exp(-dt*2.5)}n.x=clamp(n.x+n.vx*dt,1-fx.w,fx.w-1);n.y=clamp(n.y+n.vy*dt,1-fx.h,fx.h-1);if(d<1.3&&!A.dying&&n.l<90){n.l=99;A.mult++;A.best=max(A.best,A.mult);A.score+=5;api.coin(A.mult);const gun=[25,80,180].filter(q=>A.mult>=q).length;if(gun>A.gun){A.gun=gun;tell('Stronger shots','');api.star()}}else if(n.l>5.5)n.l=99}
if(A.score>=A.extra){A.extra*=10;A.lives++;A.bombs=min(6,A.bombs+1);tell('Extra life','and a bomb');api.star()}
for(const b of A.bits){b.l-=dt*b.f;b.x+=b.vx*dt;b.y+=b.vy*dt;const q=exp(-dt*2.2);b.vx*=q;b.vy*=q;if(abs(b.x)>fx.w){b.x=Math.sign(b.x)*fx.w;b.vx*=-.8}if(abs(b.y)>fx.h){b.y=Math.sign(b.y)*fx.h;b.vy*=-.8}}for(const r of A.rings)r.l+=dt*2.4*r.v;for(const q of A.pops)q.l+=raw*1.5;
A.foes=A.foes.filter(e=>!e.gone);A.shots=A.shots.filter(s=>s.l<3);A.bad=A.bad.filter(b=>b.l<20);A.notes=A.notes.filter(n=>n.l<90);A.bits=A.bits.filter(b=>b.l>0);A.rings=A.rings.filter(r=>r.l<1);A.pops=A.pops.filter(q=>q.l<1);A.marks=A.marks.filter(m=>!m.gone);A.burns=A.burns.filter(b=>b.l<4.6);if(A.notes.length>260)A.notes.splice(0,A.notes.length-260);
A.shake*=exp(-raw*6);A.split*=exp(-raw*5);A.flash=A.flash.map(v=>v*exp(-raw*7));if(A.news&&(A.news.l+=raw)>2.6)A.news=null}

// ---- The picture ----
// Boats point the way they sail. This only turns the drawing, never the creature
const way=e=>{if(!fx.skin?.SAILS?.has(e.k))return e.k==='glint'?e.a2:e.a;const v=hypot(e.vx,e.vy), to=v>.6?atan2(e.vy,e.vx):e.way??atan2(A.p.y-e.y,A.p.x-e.x);return e.way=e.way==null?to:turn(e.way,to,.14)}, tint=e=>fx.skin?.COLORS?.[e.k]||e.d[1], body=e=>e.k==='grave'&&e.kid?'wisp':e.k==='drift'&&e.st>1?'yeti':e.k;
function draw(dt){const p=A.p,b=A.beat,crowd=clamp(A.foes.length/80);spool(dt);if(filmOn&&age>38&&A.tick&&!A.boss&&!A.plan)newLook(2.5);A.gain=(A.gain||1)+(gain-(A.gain||1))*min(1,dt*2);
const look=fx.skin, sea=look?.light, own_=look?.swap;if(filmOn||look){for(const e of A.foes){if(e.s>.75)continue;fx.shade(e.x,e.y,e.r*e.q*3.1+.9,.95);if(e.body)for(const z of e.body)fx.shade(z[0],z[1],2,.6)}for(const q of A.bad)fx.shade(q.x,q.y,2.2,.95);for(const n of A.notes)fx.shade(n.x,n.y,1.3,.8);fx.shade(p.x,p.y,3.4,.75);if(A.boss)fx.shade(A.boss.x,A.boss.y,A.boss.r*2,.8)}
for(const n of A.notes){const f=n.l>3.8?.35+.65*(sin(n.l*22)>0):1;fx.light(n.x,n.y+sin(A.T*3+n.s)*.12,sin(A.T*4+n.s)*.18,sea?.5:.62,sea?.5:.62,MINT,1.15*f,sea?6:4)}
for(const q of A.burns)fx.light(q.x,q.y,0,q.r?1:1.5,q.r?1:1.5,HOT,.75*min(1,(4.6-q.l)*1.4)*(.7+.3*sin(q.l*17+q.x)),0);for(const m of A.marks)fx.light(m.x,m.y,0,2.4-m.l,2.4-m.l,PINK,.9,2);
for(const e of A.foes){if(e.s>.75)continue;const o=tint(e), c=e.hit>.05?o.map(v=>v+(1.4-v)*e.hit):o, q=e.s>0?1-e.s/.75:1, s=e.r*e.q*(e.s>0?1.7-.7*q:1)*(1+b*.07), see=e.see!=null?min(1,e.see):1;if(e.s>0){fx.light(e.x,e.y,0,e.r*(3.2-2*q),e.r*(3.2-2*q),c,.7*q,2);fx.put(body(e),e.x,e.y,own_?e.k in{grave:1,drift:1,scare:1,hour:1}||look.up?.has(e.k)?0:e.a:look?way(e):e.a,s,c,q*.8);continue}
if(own_)extra(e,c);
if(e.body)e.body.forEach((z,i)=>fx.put('link',z[0],z[1],e.a,.95-i*.045,c,.8));fx.put(body(e),e.x,e.y,way(e),s,c,see<1?see:1+e.hit*.8+b*.12);if(e.safe>0)fx.light(e.x,e.y,0,e.r*1.6,e.r*1.6,WHITE,.8,2);if(e.k==='sub'&&e.st)fx.light(e.x,e.y,0,4+e.fed*.2,4+e.fed*.2,c,.5+b*.3,0);if(e.k==='throb')fx.light(e.x,e.y,0,s*1.5,s*1.5,c,b*.6,2)}
// Before a big part, the sides it comes from light up
if(A.cue&&!A.over){const c=A.cue,k=clamp(1-(c.at-A.t)/3), f=(.35+.65*k)*(.55+.45*sin(A.t*(8+k*10))), C=c.kind==='boss'?HOT:GOLD, on={sides:[0,2],wall:[0],stream:[0],pack:[0],cross:[0,1,2,3],spiral:[0,1,2,3],corners:[0,1,2,3],scatter:[]}[c.shape]||[], X=fx.w,Y=fx.h;
if(c.kind==='boss')fx.light(0,Y*.45,0,6-k*2,6-k*2,C,f,2);else if(c.shape==='ring')fx.light(p.x,p.y,0,15,15,C,f*.8,2);else if(c.shape==='corners')for(const a of[-1,1])for(const b of[-1,1])fx.light(a*(X-2),b*(Y-2),0,3.4,3.4,C,f,2);
else for(const o of on){const[a,b]=SIDE[(o+c.turn)%4];fx.light(a*(X-.7),b*(Y-.7),a?PI/2:0,(a?Y:X)*.8,.7,C,f,3);for(let i=-2;i<=2;i++)fx.light(a?a*(X-2.6):i*X*.3,b?b*(Y-2.6):i*Y*.3,atan2(-b,-a),1.3,.35,C,f,1)}}
for(const w of A.wires)fx.wire(...w);A.wires=[];const o=A.boss;
if(o){const q=o.s>0?1-o.s/1.8:1, C=A.tape.cb, done=A.t/(A.len||1);for(let i=0;i<72;i++){const a=o.a*.35+i*TAU/72,l=A.song.ring[i]*(2.1+b*.9)*q,R=o.r+.7+l/2;fx.light(o.x+cos(a)*R,o.y+sin(a)*R,a,l/2,.13,i/72<done?WHITE:C,.85*q,3)}
for(let i=0;i<12;i++)if(o.plates[i]>0){const n=5;for(let j=0;j<n;j++){const a=o.a+(i+(j+.5)/n*.88+.06)*TAU/12;fx.light(o.x+cos(a)*(o.r-.1)*q,o.y+sin(a)*(o.r-.1)*q,a+PI/2,.27*q,.24,C,.55+min(.8,o.plates[i]*.14),3)}}
fx.put(look?'flag':'sub',o.x,o.y,own_?sin(o.a*.6)*.16:look?PI/2+sin(o.a*.6)*.5:-o.a*2,(own_?1.5:look?1.75:2.4)*q*(1+b*.1),o.hit>.05?[1.3,1.2,1.1]:own_&&!sea?A.tape.cb:HOT,1.1+o.hit);fx.light(o.x,o.y,0,o.r*1.1,o.r*1.1,HOT,.3+b*.3,0);const f=o.hp/o.full;for(let i=0;i<40;i++)if(i/40<f){const a=PI/2+i*TAU/40;fx.light(o.x+cos(a)*3.2*q,o.y+sin(a)*3.2*q,a+PI/2,.2,.09,WHITE,.8,3)}}
if(sea)for(const s of A.shots){fx.light(s.x-s.c*.5,s.y-s.s*.5,atan2(s.s,s.c),.8,.2,WHITE,.35,1);fx.light(s.x,s.y,0,.36,.36,[.2,.13,.12],1,5)}else for(const s of A.shots)fx.light(s.x,s.y,atan2(s.s,s.c),1.05,.24,WHITE,1.25,1);if(sea)for(const q of A.bad){fx.light(q.x,q.y,0,1.2,1.2,HOT,1,0);fx.light(q.x,q.y,0,.62,.62,HOT,1,5)}else for(const q of A.bad){fx.light(q.x,q.y,0,1.15,1.15,q.c,1,0);fx.light(q.x,q.y,0,.42,.42,WHITE,1.6,0)}
for(const q of A.bits){const v=hypot(q.vx,q.vy);fx.light(q.x,q.y,atan2(q.vy,q.vx),.12+v*.035,.09*q.w,q.c,min(1.3,q.l*1.5)*(1-crowd*.35),1)}for(const r of A.rings){const k=1-(1-r.l)**3;fx.light(r.x,r.y,0,r.r*k,r.r*k,r.c,(1-r.l)*.9,2)}if(A.wave)fx.light(A.wave.x,A.wave.y,0,A.wave.r,A.wave.r,WHITE,1,2);
if(!A.dying&&!A.over&&!A.exit?.in){const blink=p.safe>0&&p.dash<=0&&sin(A.T*26)>.2?.45:1;fx.light(p.x,p.y,0,3.3,3.3,A.tape.cb,.34+crowd*.3,0);fx.put('ship',p.x,p.y,p.a,(look?1.12:1.02)*(A.exit?.size??1)+b*.05,p.hot&&p.dash>0?GOLD:look?look.ship||RED:WHITE,(sea?1.2:1.45)*blink);
// This ring shrinks onto the ship as the beat comes
if(!A.demo&&!A.exit){const i=A.beatAt,k=clamp((A.t-A.song.beats[i])/gapAt(i)),R=1.55+(1-k)*2.3;fx.light(p.x,p.y,0,R,R,p.cd>0?A.tape.ca:GOLD,(p.cd>0?.16:.5)*k,2)}}
const see=A.boss&&!A.dying?[p.x+(A.boss.x-p.x)*.42,p.y+(A.boss.y-p.y)*.42]:[p.x,p.y];fx.frame(dt,{x:p.x,y:p.y,see,beat:api.calm()?.2:b,edge:clamp(A.wall),ink:api.calm()?0:A.ink,viz:filmOn*(.21-crowd*.06+A.glow*.55)*(1-A.ink*.8)*(api.calm()?.5:1),gain:A.gain,shake:api.calm()?0:A.shake,flash:A.flash,split:A.split,snap:A.snap,...pulse()});A.snap=false;const cover=A.exit?A.exit.cover:A.enter>0?A.enter:0;if(cover>0)fx.tunnel(dt,cover*cover*(3-2*cover),...(A.exit?.pair||[A.tape.ca,A.tape.cb]),A.exit?2.2:1.2);if(!A.exit?.in)words()}
// What the song is doing, for the floor: how loud, how far into this beat, which beat, and how much of the song is gone
function pulse(){if(api.calm())return{loud:.4,bp:1,tk:0,prog:A.t/(A.len||1)};const i=max(0,A.beatAt),at=A.song.bars[floor(A.t/A.song.step)]||0;A.peak??=[...A.song.bars].sort((a,b)=>a-b)[floor(A.song.bars.length*.95)]||1;return{loud:clamp(at/A.peak),bp:clamp((A.t-A.song.beats[i])/gapAt(i)),tk:i,prog:clamp(A.t/(A.len||1))}}
// Chains, blades and beams
function extra(e,c){if(e.k==='soul'&&e.ax!=null){const n=7,on=e.t>.7;for(let i=1;i<n;i++){const k=i/n;fx.put('chain',e.ax+(e.x-e.ax)*k,e.ay+(e.y-e.ay)*k,i%2?0:PI/6,1,c,on?1.25:.45)}fx.put('ball',e.ax,e.ay,e.t,.85,c,1);if(on)fx.wire(e.ax,e.ay,e.x,e.y,.09,HOT,.55+A.beat*.4)}
else if(e.k==='hand'){const on=e.t>1;fx.put('blade',e.x,e.y,e.a,1,c,on?1+A.beat*.5:.35);if(!on)fx.wire(e.x+cos(e.a),e.y+sin(e.a),e.x+cos(e.a)*6.2,e.y+sin(e.a)*6.2,.06,c,.5)}
else if(e.k==='saucer'&&e.held){const h=e.held;fx.light(e.x,e.y,0,2.7,2.7,MINT,.7+A.beat*.4,0);fx.wire(e.x,e.y,h.x,h.y,.3,MINT,.7)}}
const font=n=>`400 ${n}px "Dela Gothic One",Figtree,sans-serif`;
const arrow=(x,y,r)=>{g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.8,y+r*.8);g.lineTo(x,y+r*.35);g.lineTo(x-r*.8,y+r*.8);g.closePath()}, crest=(x,y,r)=>{g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.85,y-r*.6);g.quadraticCurveTo(x+r*.85,y+r*.55,x,y+r);g.quadraticCurveTo(x-r*.85,y+r*.55,x-r*.85,y-r*.6);g.closePath()};
function gifts(){const p=A.p,[px,py]=fx.toScreen(p.x,p.y),u=hypot(fx.toScreen(p.x+1,p.y)[0]-px,fx.toScreen(p.x+1,p.y)[1]-py);
// A drop off the screen shows at the edge, with a pointer toward it
for(const q of A.drops){const[X,Y]=fx.toScreen(q.x,q.y),x=clamp(X,34,W-34),y=Y<60?H*.2+74:min(Y,H-34),off=hypot(X-x,Y-y)>14,c=q.k==='life'?'#ffd92e':'#6fd0ff',left=1-q.l/q.end,r=max(15,u*1.35)*(1+A.beat*.08)*min(1,q.l*4);g.globalAlpha=left<.25&&sin(q.l*16)<0?.45:1;g.fillStyle='#140a18d9';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.strokeStyle='#140a18';g.lineWidth=7;g.stroke();g.strokeStyle=c;g.lineWidth=3.5;g.beginPath();g.arc(x,y,r,-PI/2,-PI/2+TAU*max(0,left));g.stroke();g.fillStyle=c;(q.k==='life'?arrow:crest)(x,y,r*.56);g.fill();if(off){const w=atan2(Y-y,X-x),R=r+13;g.beginPath();g.moveTo(x+cos(w)*R,y+sin(w)*R);g.lineTo(x+cos(w+.42)*(r+5),y+sin(w+.42)*(r+5));g.lineTo(x+cos(w-.42)*(r+5),y+sin(w-.42)*(r+5));g.closePath();g.strokeStyle='#140a18';g.lineWidth=4;g.stroke();g.fill()}}
if(A.shield>0&&!A.dying&&!A.over)for(let i=0;i<A.shield;i++){const w=TAU/A.shield,a=A.T*.9+i*w,r=max(19,u*1.95);g.beginPath();g.arc(px,py,r,a+.14,a+w-.14);g.globalAlpha=.8;g.strokeStyle='#140a18';g.lineWidth=6;g.stroke();g.globalAlpha=1;g.strokeStyle='#6fd0ff';g.lineWidth=3;g.stroke()}g.globalAlpha=1}
function words(){if(A.demo)return;gifts();g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const write=(t,x,y,n,c,a,f=font(n))=>{g.globalAlpha=clamp(a);g.font=f;g.lineWidth=n*.26;g.strokeStyle='#140a18e6';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)};
for(const q of A.pops){const[x,y]=fx.toScreen(q.x,q.y);write(q.text,x,y-14-q.l*22,q.size,q.c,(1-q.l)*2)}
if(A.news){const n=A.news,a=min(1,n.l*7,(2.6-n.l)*3),y=H>W?H*.2:H*.19;write(n.a,W/2,y,min(34,W*.085),'#ffd92e',a);if(n.b)write(n.b,W/2,y+30,17,'#fff',a,'700 17px Figtree,sans-serif')}
g.globalAlpha=1;const y0=H>W?104:96;for(let i=0;i<min(4,A.lives-1);i++){const x=W-24-i*20;g.beginPath();g.moveTo(x,y0-9);g.lineTo(x+7,y0+7);g.lineTo(x,y0+3);g.lineTo(x-7,y0+7);g.closePath();g.fillStyle='#fff8e6';g.strokeStyle='#140a18';g.lineWidth=3;g.stroke();g.fill()}
if(seenTouch){for(const k of['L','R']){const s=stick[k];if(!s){if(A.T<7){const x=k==='L'?W*.24:W*.72,y=H*.84;g.globalAlpha=.75*min(1,7-A.T);g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(x,y,38,0,TAU);g.stroke();write(k==='L'?'Move':'Aim',x,y,16,'#fff',g.globalAlpha,'700 16px Figtree,sans-serif');if(k==='R')write('Tap to dash',x,y+56,15,'#ffd92e',g.globalAlpha,'700 15px Figtree,sans-serif');g.globalAlpha=1}continue}g.globalAlpha=.4;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(s.x,s.y,50,0,TAU);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(s.x+s.dx*50,s.y-s.dy*50,19,0,TAU);g.fill();g.globalAlpha=1}
const q=bombAt();g.globalAlpha=A.bombs?.92:.35;g.fillStyle='#2a1630';g.strokeStyle='#ffd92e';g.lineWidth=3;g.beginPath();g.arc(q.x,q.y,q.r,0,TAU);g.fill();g.stroke();write('Bomb',q.x,q.y-7,14,'#fff',g.globalAlpha,'700 14px Figtree,sans-serif');write('×'+A.bombs,q.x,q.y+11,16,'#ffd92e',A.bombs?1:.5)}
else{for(let i=0;i<A.bombs;i++){const x=W-24-i*20;g.beginPath();g.arc(x,y0+26,6,0,TAU);g.fillStyle='#ffd92e';g.strokeStyle='#140a18';g.lineWidth=3;g.stroke();g.fill()}}g.globalAlpha=1}

return{size(w,h,k){W=w;H=h;fx.size(w,h,k)},
begin({song,tape,level=0,demo=false,len=1,map='grid',arrive:from=false}){A={...blank(),song:hear(song),level,demo,len,live:!demo,tape:{...tape}};const lift=c=>{const m=max(...c);return m<.35?[.62,.36,.6]:min(...c)>.9?[1,.9,.74]:c};A.tape.ca=lift(rgb(tape.a));A.tape.cb=lift(rgb(tape.b));A.name=tape.n||'';A.bi=0;if(!demo&&song.beats.length>16)try{A.plan=compose(A.song,{K,names:NAMES,level,len})}catch(e){console.error(e);A.plan=null}trail=[];stick.L=stick.R=null;keys.clear();okAt=0;const tall=H>W*1.02;fx.arena(tall?23:40,tall?40:23,tape,map);if(fx.skin?.a){A.tape.ca=rgb(fx.skin.a);A.tape.cb=rgb(fx.skin.b)}if(from&&!api.calm())A.enter=1;if(api.floorOn())carpet();if(film&&!demo&&!A.plan)newLook(0);if(demo){A.T=60;A.budget=14;A.lives=99;NAMES.slice(0,9).forEach(k=>A.met.add(k))}return A},leave,fly(dt,a,b){fx.tunnel(dt,1,rgb(a),rgb(b),1.6)},
// Called when the device can't keep up: draw the visualizer less often, then drop it
lighter(){if(!film||!filmOn)return false;if(rate<.05){rate=1/16;return true}api.floorOff();return true},step,touch,lift,key,free(){stick.L=stick.R=null;keys.clear();okAt=0},stop(){A=null},get A(){return A},get fx(){return fx},birth,arrive,side,names:NAMES}}
