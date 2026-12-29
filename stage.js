// Draws Tap and Run on a flat canvas, plus the sparks and words for all three games.
// Everything detailed is painted once into a sprite and reused, so phones keep up
export const COL=['#ff4a3d','#ffc91f','#6fd0ff','#ff8fc4'], INK='#1a0f1f';
const TAU=Math.PI*2, {min,max,sin,cos,abs,floor,random}=Math, clamp=(v,a=0,b=1)=>max(a,min(b,v));
const FONT='"Dela Gothic One",Figtree,sans-serif';
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
export function create(g){
let W=1, H=1, K=1, art={}, bits=[], rings=[];
const sprite=(name,w,h,draw)=>art[name]??=(()=>{const c=document.createElement('canvas');c.width=Math.ceil(w*K);c.height=Math.ceil(h*K);const x=c.getContext('2d');x.scale(K,K);draw(x,w,h);return Object.assign(c,{w,h})})();
const put=(s,x,y,k=1)=>g.drawImage(s,x-s.w*k/2,y-s.h*k/2,s.w*k,s.h*k);
const box=(x,X,Y,w,h,r,c)=>{x.fillStyle=c;x.beginPath();x.roundRect(X,Y,w,h,clamp(r,0,min(w,h)/2));x.fill()}, disc=(x,X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()};
const fall=(x,x0,y0,x1,y1,...s)=>{const f=x.createLinearGradient(x0,y0,x1,y1);s.forEach(([p,c])=>f.addColorStop(p,c));return f};
const glow=(c,r=60)=>sprite('glow'+c+r,r*2,r*2,x=>{const f=x.createRadialGradient(r,r,0,r,r,r);f.addColorStop(0,c+'cc');f.addColorStop(.35,c+'55');f.addColorStop(1,c+'00');x.fillStyle=f;x.fillRect(0,0,r*2,r*2)});
const shine=(c,x,y,r,a=1)=>{g.globalCompositeOperation='lighter';g.globalAlpha=clamp(a);const s=glow(c);g.drawImage(s,x-r,y-r,r*2,r*2);g.globalAlpha=1;g.globalCompositeOperation='source-over'};

// ---- Shared scenery ----
const sky=()=>sprite('sky',W,H,(x,w,h)=>{x.fillStyle=fall(x,0,0,0,h*.78,[0,'#12081c'],[.45,'#34114a'],[.74,'#9c2350'],[.92,'#ff6b3d'],[1,'#ffc04d']);x.fillRect(0,0,w,h);let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<70;i++)disc(x,r()*w,r()*h*.42,.5+r()*1.1,`rgba(255,240,220,${.2+r()*.6})`)});
const record=r=>sprite('record'+Math.round(r),r*2,r*2,x=>{x.translate(r,r);disc(x,0,0,r,'#150b1b');for(let i=0;i<16;i++){x.strokeStyle=i%4?'#ffffff12':'#ffffff26';x.lineWidth=1;x.beginPath();x.arc(0,0,r*(.42+i*.036),0,TAU);x.stroke()}
for(const a of[.5,3.64]){x.fillStyle='#ffffff17';x.beginPath();x.moveTo(0,0);x.arc(0,0,r*.98,a,a+.42);x.fill()}
disc(x,0,0,r*.37,'#ffc91f');x.fillStyle='#ff4a3d';x.beginPath();x.arc(0,0,r*.37,0,Math.PI);x.fill();disc(x,0,0,r*.29,'#ffe9b0');x.fillStyle=INK;x.fillRect(-r*.17,-r*.1,r*.34,r*.035);x.fillRect(-r*.11,r*.07,r*.22,r*.03);disc(x,0,0,r*.045,INK)});
const spin=(x,y,r,a,k=1)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);put(record(r),0,0);g.restore()};

// ---- Sparks, rings and words ----
const burst=(x,y,c,n=14,f=1)=>{for(let i=0;i<n&&bits.length<260;i++){const a=random()*TAU, v=(90+random()*300)*f;bits.push({x,y,vx:cos(a)*v,vy:sin(a)*v-120*f,life:1,fade:1.6+random()*1.6,c:random()<.25?'#ffffff':c,s:2+random()*4,r:random()*6})}};
const ring=(x,y,c,r=46)=>rings.push({x,y,c,r,a:0});
function sparks(dt){for(const b of bits){b.life-=dt*b.fade;b.vy+=620*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=dt*9}bits=bits.filter(b=>b.life>0);rings=rings.filter(r=>(r.a+=dt*3)<1);
for(const r of rings){const e=1-(1-r.a)**3;g.globalAlpha=1-r.a;g.strokeStyle=r.c;g.lineWidth=7*(1-r.a)+1;g.beginPath();g.ellipse(r.x,r.y,r.r*(.5+e),r.r*(.5+e)*(r.flat||.55),0,0,TAU);g.stroke()}
for(const b of bits){g.globalAlpha=min(1,b.life*1.6);g.fillStyle=b.c;g.save();g.translate(b.x,b.y);g.rotate(b.r);g.fillRect(-b.s/2,-b.s/2,b.s,b.s*.7);g.restore()}g.globalAlpha=1}
const label=(t,x,y,size,c,a=1,k=1)=>{g.save();g.globalAlpha=clamp(a);g.translate(x,y);g.scale(k,k);g.font=`400 ${size}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*.24;g.strokeStyle='#1a0f1fd9';g.strokeText(t,0,0);g.fillStyle=c;g.fillText(t,0,0);g.restore()};
const TONE={Perfect:'#ffd84a',Good:'#8fe0ff',Miss:'#ff7d73'};
function words(S){
const y=H*(S.k===0?.47:S.k===1?.2:.24), w=S.word, big=S.shout;
if(!S.demo&&S.streak>4){const a=S.t-S.popAt;label(S.streak,W/2,y+44,34,S.streak>=30?'#ffd84a':'#fff',.95,S.still?1:1+.35*clamp(1-a/.16));}
if(w){const a=S.t-w.at;if(a>=0&&a<.55)label(w.t,W/2,y-(S.still?0:a*18),27,TONE[w.t]||'#fff',(1-a/.55)*2,S.still?1:1+.4*clamp(1-a/.1))}
if(big){const a=S.t-big.at;if(a>=0&&a<1.1)label(big.t,W/2,H*.34,min(46,W*.11),'#ffd84a',(1.1-a)*2.5,S.still?1:.7+.3*clamp(a/.12)+.25*clamp(1-abs(a-.12)/.1))}
if(S.t<0&&!S.demo){const n=Math.ceil(-S.t/.8), a=(-S.t/.8)%1;if(n<4)label(n,W/2,H*.4,96,'#fff',a*2,S.still?1:.75+a*.5)}else if(S.t<.6&&!S.demo)label('Go!',W/2,H*.4,72,'#ffd84a',(.6-S.t)*3,1+S.t*.5)}

// ---- Tap ----
const lanes=()=>{const wide=min(W*.96,540);return{wide,lane:wide/4,line:H*.81,top:H*.17,far:.19}};
const tapeNote=c=>sprite('note'+c,132,66,x=>{const k=COL[c];box(x,4,14,124,48,12,'#00000066');box(x,4,10,124,48,12,mix(k,'#000000',.45));box(x,4,4,124,48,12,k);x.fillStyle=fall(x,0,4,0,52,[0,'#ffffff80'],[.22,'#ffffff14'],[1,'#00000026']);x.beginPath();x.roundRect(4,4,124,48,12);x.fill();box(x,24,15,84,26,13,INK);box(x,52,20,28,16,3,'#6b4632');for(const X of[38,94]){disc(x,X,28,9.5,'#fff');x.fillStyle=INK;for(let i=0;i<6;i++){x.save();x.translate(X,28);x.rotate(i*TAU/6);x.fillRect(-1.3,-9.5,2.6,5);x.restore()}disc(x,X,28,3.6,INK)}});
function tap(S,beat){
const{lane,line,top,far}=lanes(), at=z=>1/(1+z*(1/far-1)), y=k=>top+(line-top)*(k-far)/(1-far), x=(c,k)=>W/2+(c-2)*lane*k, hot=S.streak>=30, end=1.32;
const quad=(a,b,k0,k1)=>{g.beginPath();g.moveTo(x(a,k0),y(k0));g.lineTo(x(b,k0),y(k0));g.lineTo(x(b,k1),y(k1));g.lineTo(x(a,k1),y(k1));g.closePath()};
if(!S.see){g.drawImage(sky(),0,-H*.52,W,H);g.fillStyle='#160b1f';g.fillRect(0,top+H*.09,W,H);shine('#ff6b3d',W/2,top+10,W*.75,.55+beat*.4);spin(W/2,top+6,min(W*.34,170),S.t*1.1,S.still?1:1+beat*.05);g.fillStyle=fall(g,0,top-10,0,top+H*.3,[0,'#160b1f00'],[.32,'#160b1fee'],[1,'#160b1f']);g.fillRect(0,top-10,W,H)}
g.fillStyle=fall(g,0,top,0,y(end),[0,S.see?'#160b1f66':'#2a153a00'],[.2,'#26123aee'],[1,'#150a1ef5']);quad(0,4,far,end);g.fill();
// Lane light, brighter while a finger is down
for(let c=0;c<4;c++){const a=S.down[c]?0:S.t-S.press[c];g.globalAlpha=.07+.55*clamp(1-a/.3);g.fillStyle=fall(g,0,line,0,top,[0,COL[c]],[.7,COL[c]+'00']);quad(c,c+1,far,end);g.fill()}g.globalAlpha=1;
g.lineWidth=1.5;g.strokeStyle='#ffffff24';for(let c=1;c<4;c++){g.beginPath();g.moveTo(x(c,far),y(far));g.lineTo(x(c,end),y(end));g.stroke()}
for(let i=S.beatAt;i<S.d.beats.length;i++){const z=(S.d.beats[i]-S.t)/S.lead;if(z>1)break;if(z<-.2)continue;const k=at(z);g.globalAlpha=clamp((1-z)*2)*.32;g.lineWidth=i%4?1:3;g.strokeStyle='#fff';g.beginPath();g.moveTo(x(0,k),y(k));g.lineTo(x(4,k),y(k));g.stroke()}g.globalAlpha=1;
for(const c of[0,4]){const col=hot?'#ffc91f':'#ff4a8d';for(const[w,a]of[[16,.12+beat*.16],[7,.3+beat*.3],[2.5,1]]){g.globalAlpha=min(1,a);g.strokeStyle=w<3?'#fff':col;g.lineWidth=w;g.beginPath();g.moveTo(x(c,far),y(far));g.lineTo(x(c,end),y(end));g.stroke()}}g.globalAlpha=1;
// Where to tap
for(let c=0;c<4;c++){const on=clamp(1-(S.down[c]?0:S.t-S.press[c])/.16), X=x(c,1)+5, w=lane-10, h=lane*.52, d=on*4;box(g,X,line-h/2+7,w,h,12,'#00000080');box(g,X,line-h/2+d,w,h,12,mix('#231130',COL[c],.12+on*.6));g.strokeStyle=COL[c];g.lineWidth=3;g.beginPath();g.roundRect(X+1.5,line-h/2+d+1.5,w-3,h-3,11);g.stroke();if(S.pad){const u=h*.24;g.save();g.translate(X+w/2,line+d);g.rotate([-1,2,0,1][c]*TAU/4);g.fillStyle=on?'#fff':COL[c];g.beginPath();g.moveTo(0,-u*1.3);g.lineTo(u*1.2,u*.7);g.lineTo(-u*1.2,u*.7);g.fill();g.restore()}else box(g,X+w*.3,line-3+d,w*.4,6,3,on?'#fff':COL[c]);if(on)shine(COL[c],X+w/2,line,lane*.95,on*.7)}
let last=S.notes.length;for(let i=S.first;i<last;i++)if(S.notes[i].t>S.t+S.lead)last=i;
// Hold notes: a strip of tape from the note to where you let go
for(let i=last-1;i>=S.first;i--){const n=S.notes[i];if(!n.len||n.over||n.gone&&S.t>n.t+n.len)continue;const z0=n.hit?0:(n.t-S.t)/S.lead, z1=min(1,(n.t+n.len-S.t)/S.lead);if(z1<=z0)continue;const k0=min(end,at(max(z0,-.18))), k1=at(z1), on=n.hit&&!n.over;g.globalAlpha=n.gone?.22:.92;g.fillStyle=mix(COL[n.c],'#1a0f1f',on?.05:.35);quad(n.c+.26,n.c+.74,k1,k0);g.fill();g.fillStyle='#ffffff59';quad(n.c+.46,n.c+.54,k1,k0);g.fill();g.globalAlpha=1;if(on){shine(COL[n.c],x(n.c+.5,1),line,lane*(.9+.15*sin(S.t*40)),.9);if(!S.still&&random()<.5)burst(x(n.c+.5,1),line,COL[n.c],1,.8)}}
for(let i=last-1;i>=S.first;i--){const n=S.notes[i], z=(n.t-S.t)/S.lead;if(n.hit||z<-.18)continue;const k=at(z), s=tapeNote(n.c);g.globalAlpha=n.gone?.25:clamp((1-z)*6);put(s,x(n.c+.5,k),y(k)-4*k,lane*.93*k/s.w);g.globalAlpha=1}}

// ---- Run ----
const JUMP=.5, unit=()=>min(W/7.2,H/9,76);
const tower=(i,u)=>sprite('tower'+i,u*1.5,u*9,(x,w,h)=>{const c=['#2b1240','#34123f','#241046','#3b1238'][i%4];x.fillStyle=fall(x,0,0,0,h,[0,mix(c,'#ff6b3d',.12)],[1,c]);x.fillRect(0,u*.3,w,h);if(i%3===0){x.fillRect(w*.44,0,w*.07,u*.4);disc(x,w*.475,3,3,'#ff4a3d')}else if(i%3===1)x.fillRect(w*.18,u*.12,w*.5,u*.2);let s=i*97+5;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let Y=u*.55;Y<h;Y+=u*.42)for(let X=0;X<4;X++)if(r()<.62)box(x,w*(.12+X*.205),Y,w*.12,u*.22,1.5,r()<.7?`rgba(255,201,90,${.35+r()*.6})`:'#6fd0ff99')});
const far=()=>sprite('far',W*1.4,H*.3,(x,w,h)=>{let s=31;const r=()=>(s=(s*16807)%2147483647)/2147483647;x.fillStyle='#5a1a4c';for(let X=0;X<w;){const b=min(w-X,18+r()*34);x.fillRect(X,h*(.15+r()*.6),b+.5,h);X+=b}});
const speaker=u=>sprite('speaker',u*1.1,u*1.15,(x,w,h)=>{box(x,u*.06,u*.12,u*.98,u*1.03,u*.1,'#00000055');box(x,u*.05,u*.05,u,u*1.1,u*.1,'#c92a21');box(x,u*.05,u*.05,u,u*1.02,u*.1,'#ff4a3d');box(x,u*.13,u*.13,u*.84,u*.86,u*.06,'#2a1420');for(const[X,Y]of[[.2,.2],[.9,.2],[.2,.92],[.9,.92]])disc(x,u*X,u*Y,u*.025,'#ffffff80')});
const sign=u=>sprite('sign',u*1.5,u*.95,(x,w,h)=>{box(x,u*.05,u*.1,u*1.4,u*.8,u*.12,'#0b3a66');box(x,u*.05,u*.05,u*1.4,u*.78,u*.12,'#1f8fe0');box(x,u*.13,u*.13,u*1.24,u*.62,u*.07,'#0c1c38');x.strokeStyle='#6fd0ff';x.lineWidth=u*.09;x.lineCap=x.lineJoin='round';for(const q of[-.34,0,.34]){x.beginPath();x.moveTo(w/2+u*(q-.12),u*.34);x.lineTo(w/2+u*q,u*.5);x.lineTo(w/2+u*(q+.12),u*.34);x.stroke()}});
const coin=u=>sprite('coin',u*.5,u*.5,(x,w)=>{const r=w/2;disc(x,r,r,r*.95,'#b8780a');disc(x,r,r*.94,r*.88,'#ffc91f');disc(x,r,r*.94,r*.66,'#ffe27a');x.fillStyle='#b8780a';x.fillRect(r*1.08,r*.5,r*.13,r*.72);x.beginPath();x.ellipse(r*.93,r*1.22,r*.27,r*.2,-.3,0,TAU);x.fill();x.fillRect(r*1.08,r*.5,r*.38,r*.16)});
const lift=(S,t=S.t)=>{const s=(t-S.act[0])/JUMP;return s>=0&&s<1&&S.act[1]===1?4*s*(1-s)*2.1:0}, ducking=S=>S.t-S.act[0]<JUMP&&S.t>=S.act[0]&&S.act[1]===0;
const street=()=>({u:unit(),floor:H*(H<560?.84:.73),px:W*.25,speed:max(W*.55,unit()*5.4)});
function hero(S,u,x,y,beat){
const s=(S.t-S.act[0])/JUMP, up=lift(S)*u, duck=ducking(S), hurt=S.t-S.trip, bad=hurt>0&&hurt<.5, ph=S.t*S.d.bpm/60*Math.PI, w=u*1.5, h=u*1.02, bob=up||duck?0:abs(sin(ph))*u*.08, land=S.t-S.act[0]-JUMP, sq=S.still?0:land>0&&land<.14&&S.act[1]===1?1-land/.14:0;
g.globalAlpha=.4*(1-up/u/3.2);g.fillStyle='#000';g.beginPath();g.ellipse(x,y+3,u*.62*(1-up/u/5),u*.1,0,0,TAU);g.fill();g.globalAlpha=1;
g.save();g.translate(x+(bad&&!S.still?sin(hurt*70)*6*(1-hurt*2):0),y-up);
const cy=duck?-u*.45:-u*.5-h/2-bob+sq*u*.12;
// Loose tape streams out behind
g.lineCap='round';g.lineJoin='round';for(const[o,c]of[[0,'#8a5a3c'],[.16,'#b07a52']]){g.strokeStyle=c;g.lineWidth=u*.09;g.beginPath();g.moveTo(-w*.4,cy+u*(o-.05));for(let i=1;i<9;i++)g.lineTo(-w*.4-i*u*.24,cy+u*(o-.05)+sin(S.t*11-i*.8+o*9)*u*.035*i+(up?i*u*.05*(s-.35)*3:0));g.stroke()}
// Legs and shoes
if(!duck)for(const q of[Math.PI,0]){const a=up?(q?.9:-.5):sin(ph*2+q)*.95, k=up?.8:max(0,-cos(ph*2+q))*.7, hx=cos(q)*u*.2, hy=-u*.52-bob, kx=hx+sin(a)*u*.27, ky=hy+cos(a)*u*.27, fx=kx+sin(a-k)*u*.27, fy=ky+cos(a-k)*u*.25;g.strokeStyle=q?'#c9b6c4':'#fff';g.lineWidth=u*.13;g.beginPath();g.moveTo(hx,hy);g.lineTo(kx,ky);g.lineTo(fx,fy);g.stroke();box(g,fx-u*.1,fy-u*.05,u*.32,u*.16,u*.07,q?'#d99a00':'#ffc91f')}
g.translate(0,cy);g.scale((duck?1.12:1)+sq*.1,(duck?.72:1)-sq*.14);g.rotate(up?-.16+s*.3:duck?-.05:.05);if(bad)g.globalAlpha=.6+.4*sin(hurt*50);
if(S.see)box(g,-w/2-4,-h/2-4,w+8,h+8,u*.18,'#fff');
box(g,-w/2,-h/2+u*.06,w,h,u*.15,'#7a1712');box(g,-w/2,-h/2,w,h,u*.15,'#ff4a3d');box(g,-w/2,-h/2,w,h*.2,u*.15,'#ff8a7a');box(g,-w*.42,-h*.36,w*.84,h*.58,u*.08,'#fff4dc');box(g,-w*.42,-h*.36,w*.84,h*.1,u*.05,'#ffc91f');box(g,-w*.34,-h*.2,w*.68,h*.34,h,INK);
for(const q of[-1,1]){disc(g,q*w*.19,-h*.03,h*.14,'#fff');const l=bad?0:h*.045;if(bad){g.strokeStyle=INK;g.lineWidth=u*.05;for(const a of[-1,1]){g.beginPath();g.moveTo(q*w*.19-h*.07,-h*.03-a*h*.07);g.lineTo(q*w*.19+h*.07,-h*.03+a*h*.07);g.stroke()}}else disc(g,q*w*.19+l,-h*.03-(up?h*.03:0),h*.065,INK)}
box(g,-w*.24,h*.28,w*.48,h*.2,3,'#7a1712');disc(g,-w*.14,h*.38,h*.035,'#fff4dc');disc(g,w*.14,h*.38,h*.035,'#fff4dc');
// Headphones
g.strokeStyle=INK;g.lineWidth=u*.1;g.beginPath();g.arc(0,-h*.12,w*.53,Math.PI*1.13,Math.PI*1.87);g.stroke();for(const q of[-1,1])box(g,q*w*.51-u*.09,-h*.36,u*.18,u*.4,u*.07,'#6fd0ff');
// Swinging arm
if(!duck){const a=up?-2.2:sin(ph*2)*.9;g.strokeStyle='#fff';g.lineWidth=u*.11;g.beginPath();g.moveTo(w*.1,h*.3);g.lineTo(w*.1+sin(a)*u*.2,h*.3+cos(a)*u*.2);g.lineTo(w*.1+sin(a+.9)*u*.36,h*.3+cos(a+.9)*u*.3);g.stroke()}
g.restore()}
function run(S,beat,level){
const{u,floor:F,px,speed}=street(), sx=t=>px+(t-S.t)*speed, hot=S.streak>=30, T=S.t+4;
if(!S.see){g.drawImage(sky(),0,F-H*.78,W,H);const R=u*2.5;shine('#ffb347',W*.68,F-u*3.1,R*2.1,.55+beat*.35);spin(W*.68,F-u*3.1,R,S.t*.8,S.still?1:1+beat*.04);
const f=far(), o=-(T*speed*.05)%f.w;for(let X=o;X<W;X+=f.w)g.drawImage(f,X,F-f.h,f.w,f.h)}
// Buildings bounce like the bars on a stereo
const bw=u*1.42, off=T*speed*.22, i0=floor(off/bw);g.globalAlpha=S.see?.55:1;for(let i=i0;i*bw-off<W;i++){const X=i*bw-off, v=level(S.t-(i-i0)*.045), h=u*(1.5+(i*37%9)*.28+(S.still?.6:v*2.6));g.drawImage(tower(i%8,u),X,F-h,u*1.5,u*9)}g.globalAlpha=1;
g.fillStyle='#1a0f1f';g.fillRect(0,F,W,H);g.fillStyle=fall(g,0,F,0,F+u*2.4,[0,'#4a2254'],[1,'#1a0f1f']);g.fillRect(0,F,W,u*2.4);
const edge=hot?'#ffc91f':'#ff4a8d';g.fillStyle=edge+'55';g.fillRect(0,F-3,W,9);g.fillStyle='#fff';g.fillRect(0,F,W,2.5);
g.fillStyle='#ffffff38';const dash=u*1.5;for(let X=-(T*speed)%dash;X<W;X+=dash){g.beginPath();g.moveTo(X+8,F+u*.75);g.lineTo(X+u*.75+8,F+u*.75);g.lineTo(X+u*.68,F+u*.9);g.lineTo(X,F+u*.9);g.fill()}
for(const c of S.coins){const X=sx(c.t);if(X>W+u)break;if(c.got||X<-u)continue;const k=S.still?1:.35+.65*abs(cos(S.t*4+c.t*3)), Y=F-u*(c.y+.75)-(S.still?0:sin(S.t*5+c.t*6)*u*.05), s=coin(u);shine('#ffc91f',X,Y,u*.5,.35);g.drawImage(s,X-s.w*k/2,Y-s.h/2,s.w*k,s.h)}
for(let i=S.first;i<S.notes.length;i++){const n=S.notes[i], X=sx(n.t+JUMP/2);if(X>W+u*2)break;if(X<-u*2)continue;const q=n.gone&&S.t>n.t+JUMP/2?S.t-n.t-JUMP/2:0;g.save();g.translate(X,F);if(q){g.translate(q*u*5,-q*u*9+q*q*u*22);g.rotate(q*7)}
if(n.c===1){const s=speaker(u), k=1+(S.still?0:beat*.16);if(S.see)box(g,-u*.54,-u*1.13,u*1.08,u*1.15,u*.14,'#fff');g.drawImage(s,-s.w/2,-u*1.08,s.w,s.h);for(const[Y,r]of[[-.4,.29],[-.8,.14]]){disc(g,0,Y*u,r*u*k,'#120a14');disc(g,0,Y*u,r*u*.8*k,'#5b4453');disc(g,0,Y*u,r*u*.36*k,'#ffc91f')}}
else{const s=sign(u);for(const Q of[-.45,.45]){g.fillStyle='#ffffff55';g.fillRect(u*Q-1.5,-F,3,F-u*1.7);g.fillStyle='#0b0612';g.fillRect(u*Q-.75,-F,1.5,F-u*1.7)}if(S.see)box(g,-u*.75,-u*1.79,u*1.5,u*.88,u*.16,'#fff');shine('#6fd0ff',0,-u*1.35,u*1.2,.35+beat*.4);g.drawImage(s,-s.w/2,-u*1.8,s.w,s.h)}g.restore()}
if(hot&&!S.still){g.strokeStyle='#ffffff40';g.lineWidth=2;for(let i=0;i<7;i++){const X=W-((S.t*speed*2.2+i*W*.37)%(W*1.6)), Y=F-u*(1+i*.85);g.beginPath();g.moveTo(X,Y);g.lineTo(X+u*1.6,Y);g.stroke()}}
hero(S,u,px,F,beat);
if(!S.demo&&H-F>u*2.4){const t=F+u*1.35, h=min(H-t-18,u*2.7), P=(X,w,c,name,k)=>{const a=clamp(1-(S.act[1]===k?S.t-S.act[0]:9)/.25);g.globalAlpha=.16+a*.5;box(g,X,t+a*3,w,h,16,c);g.globalAlpha=1;g.strokeStyle=c;g.lineWidth=2.5;g.beginPath();g.roundRect(X,t+a*3,w,h,16);g.stroke();const m=X+w/2, y=t+h/2+a*3, d=k?-1:1;g.lineWidth=u*.12;g.lineCap=g.lineJoin='round';g.strokeStyle='#fff';g.beginPath();g.moveTo(m-u*.3,y-u*.3-d*u*.12);g.lineTo(m,y-u*.3+d*u*.16);g.lineTo(m+u*.3,y-u*.3-d*u*.12);g.stroke();label(name,m,y+u*.32,20,'#fff')};
if(S.slides){P(14,W/2-20,'#6fd0ff','Slide',0);P(W/2+6,W/2-20,'#ff4a3d','Jump',1)}else P(14,W-28,'#ff4a3d','Jump',1)}}

// ---- Slash: the blade ----
function blade(S,now){const p=S.trail;g.lineCap='round';g.lineJoin='round';for(const[w,c,a]of[[26,'#ffc91f',.22],[13,'#ffdf80',.5],[5,'#ffffff',1]])for(let i=1;i<p.length;i++){const A=p[i-1],B=p[i];if(A.id!==B.id)continue;const v=clamp(1-(now-B.at)/170);g.globalAlpha=v*a;g.strokeStyle=c;g.lineWidth=w*v;g.beginPath();g.moveTo(A.x,A.y);g.lineTo(B.x,B.y);g.stroke()}g.globalAlpha=1}
return{size(w,h,k){if(w!==W||h!==H||k!==K)art={};W=w;H=h;K=k},clear(){bits=[];rings=[]},tap,run,blade,sparks,words,burst,ring,lanes,street,lift,ducking,JUMP}}
