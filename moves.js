// How each song's own creature moves. Every song in the drawer has one that nothing else in the game does
// Hops that land on the beat cover ground by the clock, so a fast song is no harder than a slow one
const {sin,cos,min,max,abs,exp,floor,ceil,hypot,atan2,PI}=Math, TAU=PI*2, lim=(v,a=0,b=1)=>max(a,min(b,v));
export const moves=({S,move,turn,own,shoot,ring,spark,birth,fx,trail,gone})=>{
const beat=(e,cap=1.1)=>{if(!S().tick||e.t-(e.h||0)<.3)return 0;const g=min(cap,e.t-(e.h||0));e.h=e.t;return g};
const slow=(e,dt,k)=>{const q=exp(-k*dt);e.vx*=q;e.vy*=q}, kick=(e,x,y,v)=>{e.vx+=x*v;e.vy+=y*v}, wall=()=>[fx.w-1.4,fx.h-1.4];
const vanish=(e,c)=>{spark(e.x,e.y,c||e.d[1],12,.7);ring(e.x,e.y,e.d[1],2.5);gone(e)};
return{
rewind(e,dt,x,y){const w=(e.t+e.seed)%2<1.5?1.4:-.9;move(e,x*e.v*w,y*e.v*w,6,dt)},
arc(e,dt,x,y){if(beat(e))e.st^=1;const q=atan2(y,x)+(e.st?1:-1)*(1.15-2.3*min(1,(e.t-(e.h||0))/.6));move(e,cos(q)*e.v*1.25,sin(q)*e.v*1.25,9,dt)},
burn(e,dt,x,y){e.r=max(.6,e.d[2]*1.25-e.t*.08);const v=e.v*min(1.5,.7+e.t*.08);move(e,x*v,y*v,3.5,dt)},
soak(e,dt,x,y,d){e.m-=dt;if(!e.st){e.see=null;move(e,x*e.v*.8,y*e.v*.8,4,dt);if(e.m<0&&e.t>1&&d>7){e.st=1;e.m=.45}}else if(e.st===1){move(e,0,0,9,dt);e.see=max(.12,e.m*2);if(e.m<0){const p=S().p,q=atan2(-y,-x)+own(e,-.8,.8),R=max(6.5,d*.6),[X,Y]=wall();e.x=lim(p.x+cos(q)*R,-X,X);e.y=lim(p.y+sin(q)*R,-Y,Y);ring(e.x,e.y,e.d[1],3);e.st=2;e.m=.5}}else{move(e,0,0,9,dt);e.see=max(.12,1-e.m*2);if(e.m<0){e.st=0;e.m=1.7}}},
comet(e,dt,x,y){e.vx+=x*e.v*1.5*dt;e.vy+=y*e.v*1.5*dt;slow(e,dt,.22);const q=hypot(e.vx,e.vy),m=e.v*1.7;if(q>m){e.vx*=m/q;e.vy*=m/q}},
cuts(e,dt,x,y){slow(e,dt,5);e.m-=dt;if(e.m<0){const q=atan2(y,x)+own(e,-.35,.35);e.st=(e.st+1)%4;if(e.st){kick(e,cos(q),sin(q),e.v*3.4);e.m=.42}else e.m=1.1}},
swing(e,dt,x,y){const w=sin(e.t*2.1+e.seed)*1.6;move(e,(x*.8-y*w)*e.v,(y*.8+x*w)*e.v,3.5,dt)},
wave(e,dt,x,y){const w=.35+S().beat*1.5;move(e,x*e.v*w,y*e.v*w,5,dt)},
fall(e,dt,x,y,d){const p=S().p;if(e.R==null){e.R=max(10,d);e.an=atan2(-y,-x)}e.R=max(0,e.R-dt*1.9);const q=e.R/3.2,i=floor(q),f=q-i,r=3.2*(i+f*f*(3-2*f)),v=e.v/max(3.5,r)*(i%2?1:-1);e.an+=v*dt;const X=p.x+cos(e.an)*r-e.x,Y=p.y+sin(e.an)*r-e.y;e.vx=X*6;e.vy=Y*6;const n=hypot(e.vx,e.vy);if(n>17){e.vx*=17/n;e.vy*=17/n}},
bounce(e,dt,x,y){const[X,Y]=wall();if(!e.st||abs(e.x)>=X&&e.x*e.vx>0||abs(e.y)>=Y&&e.y*e.vy>0){const q=atan2(y,x)+own(e,-.3,.3);e.st=1;e.vx=cos(q)*e.v;e.vy=sin(q)*e.v}},
shell(e,dt,x,y){const p=S().p;e.m-=dt;if(!e.st){move(e,0,0,8,dt);e.q=1;if(e.m<0){e.st=1;e.to=[p.x,p.y];e.m=1.4;const q=hypot(p.x-e.x,p.y-e.y);if(q>13)e.to=[e.x+x*13,e.y+y*13];e.L=min(q,13)}}else{const X=e.to[0]-e.x,Y=e.to[1]-e.y,q=hypot(X,Y)||1;ring(e.to[0],e.to[1],e.d[1],1.1);move(e,X/q*e.v,Y/q*e.v,9,dt);e.q=1+.6*sin(lim(1-q/e.L)*PI);if(q<.8||e.m<0){e.st=0;e.m=.8;ring(e.x,e.y,e.d[1],3.5)}}},
square(e,dt,x,y){if(beat(e)||!e.st){e.st=abs(x)>abs(y)*(e.st===1?1.6:.6)?1:2}move(e,e.st===1?Math.sign(x)*e.v:0,e.st===2?Math.sign(y)*e.v:0,14,dt)},
hops(e,dt,x,y){slow(e,dt,6);const g=beat(e);if(g){const w=[.55,.55,1.9][e.st++%3];kick(e,x,y,6*e.v*g*w)}e.q=1+min(.35,hypot(e.vx,e.vy)*.012)},
divide(e,dt,x,y){const w=sin(e.t*2+e.seed)*.5;move(e,(x-y*w)*e.v,(y+x*w)*e.v,3,dt);if(!e.kid){e.q=1+max(0,e.t-4)*.18;if(e.t>6){for(const s of[-1,1])birth(e.k,e.x-y*s,e.y+x*s,{s:.2,r:e.r*.8,hp:1,kid:true,z:(e.z+s*91)>>>0,vx:-y*s*10,vy:x*s*10});ring(e.x,e.y,e.d[1],3);gone(e)}}},
swoop(e,dt,x,y,d){const c=(e.t+e.seed)%2.3,s=e.seed>50?1:-1;if(c<1.15)move(e,(-y*s*.9-x*(d<12?.35:-.4))*e.v,(x*s*.9-y*(d<12?.35:-.4))*e.v,3,dt);else move(e,x*e.v*1.9,y*e.v*1.9,3.4,dt)},
brolly(e,dt,x,y){if(beat(e))e.st^=1;const w=e.st?.5:1.5;move(e,x*e.v*w,y*e.v*w,6,dt);e.q+=((e.st?1.35:.8)-e.q)*min(1,dt*12)},
match(e,dt,x,y,d){if(!e.st){move(e,x*e.v,y*e.v,3,dt);if(d<8.5){e.st=1;e.m=1.35;spark(e.x,e.y,[1,.8,.3],14,.7)}}else{move(e,x*e.v*1.75,y*e.v*1.75,3,dt);e.q=1+sin(e.t*40)*.12;e.m-=dt;if(e.m<0)vanish(e)}},
perch(e,dt,x,y,d){e.m-=dt;if(!e.st){move(e,0,0,6,dt);if(e.m<0){const p=S().p,[X,Y]=wall();e.to=[lim(p.x+x*7,-X,X),lim(p.y+y*7,-Y,Y)];e.st=1;e.m=1.7}}else{const X=e.to[0]-e.x,Y=e.to[1]-e.y,q=hypot(X,Y)||1;move(e,X/q*e.v*2,Y/q*e.v*2,4,dt);if(q<1.5||e.m<0){e.st=0;e.m=.85}}},
stalk(e,dt,x,y,d){e.m-=dt;if(!e.st){move(e,x*e.v*.85,y*e.v*.85,5,dt);if(d<8.5&&e.m<0){e.st=1;e.m=.42}}else if(e.st===1){move(e,-x*1.5,-y*1.5,9,dt);e.q=.82;if(e.m<0){e.st=2;e.m=.36;e.q=1.1;e.vx=x*21;e.vy=y*21}}else if(e.m<0){e.st=0;e.q=1;e.m=1.3}},
zig(e,dt,x,y){const s=floor((e.t+e.seed)/.4)%2?1:-1,q=atan2(y,x)+s*.9;move(e,cos(q)*e.v*1.5,sin(q)*e.v*1.5,12,dt)},
stitch(e,dt,x,y){move(e,x*e.v,y*e.v,3,dt);const w=sin(e.t*4.2+e.seed);e.see=w>0?1:.24;e.q=1+w*.12},
beetle(e,dt,x,y){e.m-=dt;if(!e.st){move(e,x*e.v*1.6,y*e.v*1.6,2.2,dt);if(e.m<-1){e.st=1;e.m=1}}else{move(e,0,0,5,dt);e.a+=sin(e.t*30)*.12;e.q=1.1;if(e.m<0){e.st=0;e.m=.6;e.q=1}}},
press(e,dt,x,y){const p=S().p,X=p.x-e.x;e.m-=dt;if(!e.st){move(e,Math.sign(X)*e.v*1.35,y*e.v*.3,7,dt);if(abs(X)<1.1&&e.m<0){e.st=1;e.m=.95;e.dy=Math.sign(y)||1}}else{move(e,0,e.dy*e.v*1.9,8,dt);if(e.m<0){e.st=0;e.m=.4}}},
march(e,dt,x,y){slow(e,dt,8);const g=beat(e);if(g)kick(e,x,y,8*e.v*g)},
blown(e,dt,x,y){move(e,x*e.v,y*e.v,2.5,dt);for(const s of S().shots){const X=e.x-s.x,Y=e.y-s.y,q=hypot(X,Y);if(q<3.4&&q>.3){const f=60*dt*(1-q/3.4)/q;e.vx+=X*f;e.vy+=Y*f}}},
late(e,dt,x,y){const A=S(),q=trail().find(o=>o[2]>A.T-1.1);let X=q&&A.T>1.2?q[0]-e.x:x,Y=q&&A.T>1.2?q[1]-e.y:y,m=hypot(X,Y)||1;if(m<1){X=x;Y=y;m=1}move(e,X/m*e.v*1.25,Y/m*e.v*1.25,4,dt)},
edge(e,dt,x,y){const p=S().p,[W,H]=wall();e.m-=dt;if(!e.st){const side=W-abs(e.x)<H-abs(e.y),u=side?p.y-e.y:p.x-e.x;if(side)move(e,Math.sign(e.x||1)*e.v,Math.sign(u)*e.v*1.4,6,dt);else move(e,Math.sign(u)*e.v*1.4,Math.sign(e.y||1)*e.v,6,dt);if(abs(u)<1.5&&e.t>.8&&e.m<0){e.st=1;e.m=1.3}}else{move(e,x*e.v*1.8,y*e.v*1.8,3.5,dt);if(e.m<0){e.st=0;e.m=1.2}}},
jack(e,dt,x,y){slow(e,dt,4.5);e.m-=dt;e.q=1-max(0,min(.2,(1-e.m)*.2));if(e.m<0&&S().tick){e.m=1.5;kick(e,x,y,4.5*e.v*1.9);ring(e.x,e.y,e.d[1],2.5)}},
drive(e,dt,x,y){let q=(atan2(y,x)-e.a)%TAU;if(q>PI)q-=TAU;if(q<-PI)q+=TAU;e.a+=lim(q,-1.8*dt,1.8*dt);const v=e.v*(1.35-min(.6,abs(q)*.35));move(e,cos(e.a)*v,sin(e.a)*v,7,dt)},
swell(e,dt,x,y){move(e,x*e.v,y*e.v,2.5,dt);e.q=1+min(1,e.t*.24);if(e.t>4.4){for(let i=0;i<4;i++)shoot(e.x,e.y,e.seed+i*PI/2,8);vanish(e)}},
waltz(e,dt,x,y){const q=e.t*3.3*(e.seed>50?1:-1)+e.seed;move(e,(x*.75+cos(q))*e.v,(y*.75+sin(q))*e.v,7,dt)},
stream(e,dt,x,y){const w=sin(e.y*.33+S().T*.25)>0?1:-1;move(e,(w*.85+x*.55)*e.v,y*.75*e.v,3,dt);const[X]=wall();if(abs(e.x)>=X-.1&&e.x*w>0)e.vy+=(y>0?1:-1)*e.v*3*dt},
mirror(e,dt,x,y){const p=S().p;move(e,x*e.v*.85-(p.vx||0)*.45,y*e.v*.85+(p.vy||0)*.45,6,dt)},
rise(e,dt,x,y){const p=S().p,[X,Y]=wall();move(e,x*e.v*.75,e.v,4,dt);if(e.y>Y-.2){e.y=-Y;if(abs(e.x-p.x)<7&&p.y+Y<11)e.x=lim(p.x+(p.x>0?-10:10),-X,X);ring(e.x,e.y,e.d[1],2.5);e.see=.3}else if(e.see!=null&&e.y>-Y+3)e.see=null},
tilt(e,dt,x,y){const q=floor(S().T/2.4)*2.1;move(e,(cos(q)*.8+x*.8)*e.v,(sin(q)*.8+y*.8)*e.v,1.5,dt)},
knight(e,dt,x,y){const g=beat(e);if(g){const L=e.v*g,X=abs(x)>abs(y);e.st=1;e.go=X?[Math.sign(x)*L*.95,0,0,(Math.sign(y)||1)*L*.45]:[0,Math.sign(y)*L*.95,(Math.sign(x)||1)*L*.45,0]}const q=e.t-(e.h||0),o=e.go;if(o&&q<.15){e.vx=o[0]/.15;e.vy=o[1]/.15}else if(o&&q<.29){e.vx=o[2]/.14;e.vy=o[3]/.14}else e.vx=e.vy=0},
fog(e,dt,x,y,d){const w=sin(e.t*1.7+e.seed)*.5;move(e,(x-y*w)*e.v,(y+x*w)*e.v,3,dt);e.see=lim(1.3-(d-7)*.13,.24,1)},
behind(e,dt,x,y,d){const p=S().p;e.m-=dt;if(!e.st){e.see=null;move(e,x*e.v*.9,y*e.v*.9,4,dt);if(e.m<0&&e.t>1.4){e.st=1;e.m=.5}}else if(e.st===1){move(e,0,0,9,dt);e.see=max(.1,e.m*2);e.a+=sin(e.t*40)*.2;if(e.m<0){const[X,Y]=wall();e.x=lim(p.x-cos(p.a)*8.5,-X,X);e.y=lim(p.y-sin(p.a)*8.5,-Y,Y);ring(e.x,e.y,e.d[1],3);e.st=2;e.m=.55}}else{move(e,0,0,9,dt);e.see=max(.1,1-e.m*2);if(e.m<0){e.st=0;e.m=2.4}}},
lap(e,dt,x,y,d){const p=S().p,R=hypot(e.x,e.y)||1,P=hypot(p.x,p.y),s=e.seed>50?1:-1;if(P<4||e.t>14)return move(e,x*e.v*.8,y*e.v*.8,3,dt);const w=lim((P-R)*.3,-.7,.7),ux=e.x/R,uy=e.y/R;move(e,(-uy*s+ux*w)*e.v,(ux*s+uy*w)*e.v,5,dt)},
greedy(e,dt,x,y){const A=S();e.k0??=A.kills;const v=e.v*(1+min(.7,(A.kills-e.k0)*.045));move(e,x*v,y*v,3,dt);e.q=1+min(.35,(A.kills-e.k0)*.02)},
turns(e,dt,x,y){slow(e,dt,6);const A=S(),mine=A.beatAt%3===floor(e.seed)%3;if(A.tick&&mine){const g=min(2,e.t-(e.h||0));e.h=e.t;kick(e,x,y,6*e.v*g)}e.q=1+(mine?A.beat*.3:0)},
left(e,dt,x,y){const q=((atan2(y,x)-e.a)%TAU+TAU)%TAU;if(q>.05&&q<TAU-.25)e.a+=min(q,2.5*dt);move(e,cos(e.a)*e.v,sin(e.a)*e.v,9,dt)},
conga(e,dt,x,y){let b=null;for(const o of S().foes){if(o===e)break;if(o.k===e.k&&!o.gone&&o.s<=0)b=o}const w=sin(e.t*5+e.seed*0)*.35;if(b&&e.t<11){const X=b.x-e.x,Y=b.y-e.y,q=hypot(X,Y)||1,v=e.v*lim((q-1.7)*.7,0,1.5);return move(e,X/q*v,Y/q*v,8,dt)}move(e,(x-y*w)*e.v,(y+x*w)*e.v,4,dt)},
glide(e,dt,x,y,d){const w=sin(e.t*7+e.seed)*.55+(d>9?(e.seed>50?.6:-.6):0);move(e,(x-y*w)*e.v,(y+x*w)*e.v,6,dt)},
cork(e,dt,x,y){slow(e,dt,2.1);e.m-=dt;if(e.m<0){const q=atan2(y,x)+own(e,-.45,.45);e.m=1.45;kick(e,cos(q),sin(q),e.v*2.6);spark(e.x,e.y,e.d[1],7,.5)}}
}};
