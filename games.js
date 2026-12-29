// Three music games. The level for each song is worked out from its sound, on the device
{
const $=i=>document.getElementById(i), media=$('v'), el=(t,p,...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const COL=['#e8372c','#ffc91f','#7cc7f2','#ff8fb8'], INK='#22131f', RATE=22050, HOP=256, FFT=1024;
const GAMES=[['Tap','Notes slide down four lanes. Tap each lane as its note reaches the line. On a keyboard, use D F J K.'],['Run','Keep the tape running. Tap the right side to jump a block and the left side to slide under a bar. On a keyboard, use the up and down arrows.'],['Slash','Blocks fly at you in 3D. Swipe through each one the way its arrow points. A block with a dot can be cut any way. You can use a mouse too.']];
const LEVELS=['Easy','Medium','Hard'];
document.head.append(el('style',{textContent:`#game{position:fixed;inset:0;z-index:20;background:${INK};color:#fff;display:none;overflow:hidden}#game.open{display:block}#game.see{background:#22131f59}#game.see .hud{color:#fff;text-shadow:0 1px 5px #000,0 0 2px #000}#game .hud div:last-child{display:flex;gap:8px}
#game canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#game [hidden]{display:none!important}
#game .pad{touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair}
#game button{min-height:48px;padding:8px 16px;border-radius:6px;background:#46303f;color:#fff;font-weight:700}#game .go{background:#ffc91f;color:${INK};padding:8px 28px}#game [aria-pressed=true]{background:#fff;color:${INK}}
#game .hud{position:absolute;top:0;left:0;right:0;padding:max(12px,env(safe-area-inset-top)) 16px 0;display:flex;justify-content:space-between;align-items:flex-start;pointer-events:none}#game .hud button{pointer-events:auto}
#game .hud b{font:400 28px/1.1 "Dela Gothic One",Figtree,sans-serif;display:block;font-variant-numeric:tabular-nums}#game .hud.dark{color:${INK}}
#game .menu{position:absolute;inset:0;overflow:auto;background:${INK};display:flex;padding:24px 16px}#game .menu.thin{background:#22131fe0}
#game .menu>div{margin:auto;width:min(520px,100%);display:grid;gap:18px}#game h2{font-size:clamp(28px,7vw,40px)}#game h2:focus{outline:none}
#game .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#game .row>*{flex:0 1 auto}#game .big button{flex:1 1 90px;min-height:64px;font-size:20px}`}));
const box=el('section',{id:'game'}), deep=el('canvas',{hidden:true}), pad=el('canvas',{className:'pad'}), hud=el('div',{className:'hud',hidden:true}), menu=el('div',{className:'menu'}), pts=el('b',{textContent:'0'}), run=el('span',{}), g=pad.getContext('2d');
const btn=(t,f,c='')=>{const b=el('button',{type:'button',textContent:t,className:c});b.onclick=f;return b};
const swap=btn('Visuals',()=>window.visuals?.next());hud.append(el('div',{},pts,run),el('div',{},swap,btn('Pause',()=>hold())));box.append(deep,pad,hud,menu);box.setAttribute('aria-label','Game');document.body.append(box);
const open=btn('Play a game',()=>show());$('keys').append(open);
let W=1,H=1,K=1,kind=0,level=0,late=0,S=null,raf=0,job=0,space=null,keepEnd=null,keepLoop=false;
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('game-'+k));localStorage.setItem('game-'+k,JSON.stringify(v))}catch{return null}};
let behind=store('behind')??!matchMedia('(prefers-reduced-motion:reduce)').matches;const shift=()=>late/1000+(window.visuals?.lag()||0);late=store('late')||0;level=store('level')||0;
const size=()=>{K=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;pad.width=W*K;pad.height=H*K;space?.size(W,H)};

// ---- Listening: find the beats and the sounds that stand out ----
const cos=new Float32Array(FFT/2), sin=new Float32Array(FFT/2), han=new Float32Array(FFT), rev=new Uint16Array(FFT);
for(let i=0;i<FFT;i++){if(i<FFT/2){cos[i]=Math.cos(2*Math.PI*i/FFT);sin[i]=Math.sin(2*Math.PI*i/FFT)}han[i]=.5-.5*Math.cos(2*Math.PI*i/FFT);for(let b=0;b<10;b++)if(i>>b&1)rev[i]|=1<<9-b}
function fft(r,m){for(let i=0;i<FFT;i++){const j=rev[i];if(j>i){let q=r[i];r[i]=r[j];r[j]=q;q=m[i];m[i]=m[j];m[j]=q}}
for(let n=2;n<=FFT;n*=2)for(let h=n/2,s=FFT/n,i=0;i<FFT;i+=n)for(let j=0,k=0;j<h;j++,k+=s){const a=i+j,b=a+h,x=r[b]*cos[k]+m[b]*sin[k],y=m[b]*cos[k]-r[b]*sin[k];r[b]=r[a]-x;m[b]=m[a]-y;r[a]+=x;m[a]+=y}}
const rest=n=>new Promise(f=>n<40&&!document.hidden?requestAnimationFrame(f):setTimeout(f));
const heard=new Map();window.beats=url=>listen(url,()=>{},7);
async function listen(url,say,slice=40){
if(heard.has(url))return heard.get(url);
const r=await fetch(url);if(!r.ok)throw 0;const raw=await r.arrayBuffer(), au=await new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,RATE).decodeAudioData(raw);
const a=au.getChannelData(0), b=au.numberOfChannels>1?au.getChannelData(1):a, n=Math.floor((a.length-FFT)/HOP);if(n<400)throw 0;
const BINS=400, edge=[7,30,120,BINS], flux=[0,1,2,3].map(()=>new Float32Array(n)), tone=new Float32Array(n), loud=new Float32Array(n), old=[0,1,2,3].map(()=>new Float32Array(BINS)), re=new Float32Array(FFT), im=new Float32Array(FFT);
const row=(i,mag)=>{const now=old[i&3], was=old[(i+2)&3];let band=0,sum=0,at=0,all=0;
for(let k=1;k<BINS;k++){if(k>=edge[band])band++;const m=mag(k);all+=m;const v=Math.log1p(m*.4), d=v-was[k];if(d>0){flux[band][i]+=d;sum+=d;at+=d*Math.log2(k)}now[k]=v}
tone[i]=sum?at/sum:0;loud[i]=all};
let clock=performance.now();
for(let i=0;i<n;i+=2){const p=i*HOP;for(let k=0;k<FFT;k++){re[k]=(a[p+k]+b[p+k])*han[k];im[k]=(a[p+HOP+k]+b[p+HOP+k])*han[k]||0}
fft(re,im);row(i,k=>Math.hypot(re[k]+re[FFT-k],im[k]-im[FFT-k])/2);if(i+1<n)row(i+1,k=>Math.hypot(im[k]+im[FFT-k],re[FFT-k]-re[k])/2);
if(performance.now()-clock>slice){say(i/n);await rest(slice);clock=performance.now()}}
// One curve of how strongly something starts at each moment, evened out between loud and quiet parts
const env=new Float32Array(n), gain=[1.5,1,1,.9];
flux.forEach((f,j)=>{let m=0;for(const v of f)m+=v;m=m/n||1;for(let i=0;i<n;i++)env[i]+=f[i]/m*gain[j]});
const smooth=(x,w)=>{const o=new Float32Array(n);let s=0;for(let i=-w;i<n;i++){if(i+w<n)s+=x[i+w];if(i-w-1>=0)s-=x[i-w-1];if(i>=0)o[i]=s/(Math.min(n-1,i+w)-Math.max(0,i-w)+1)}return o};
const base=smooth(env,34);for(let i=0;i<n;i++)env[i]=Math.max(0,env[i]-base[i]);
const lvl=smooth(env.map(v=>v*v),340);let dev=0;for(const v of env)dev+=v*v;dev=Math.sqrt(dev/n)||1;for(let i=0;i<n;i++)env[i]/=.5*Math.sqrt(lvl[i])+.5*dev;
const FPS=RATE/HOP;let per=43,best=-1;
for(let l=Math.round(FPS*60/185);l<=FPS*60/62;l++){let s=0;for(let i=2*l;i<n;i++)s+=env[i]*(env[i-l]+.5*env[i-2*l]);s*=Math.exp(-.5*(Math.log2(l*110/60/FPS)/.7)**2);if(s>best){best=s;per=l}}
// Follow the beat through the song, so drifting tempos still line up
const sc=new Float32Array(n), from=new Int32Array(n).fill(-1);
const cost=Array.from({length:per*2+1},(_,k)=>90*Math.log(k/per)**2);for(let i=0;i<n;i++){let m=0,w=-1;for(let j=Math.max(0,i-per*2);j<=i-(per>>1);j++){const v=sc[j]-cost[i-j];if(v>m){m=v;w=j}}sc[i]=env[i]+m;from[i]=w}
let e=n-1;for(let i=Math.max(0,n-per);i<n;i++)if(sc[i]>sc[e])e=i;const beats=[];for(;e>=0;e=from[e])beats.unshift(e);
let mean=0;for(const v of loud)mean+=v;mean/=n;const near=smooth(loud,20), slots=[];
for(let i=0;i+1<beats.length;i++)for(let q=0;q<4;q++){const c=beats[i]+(beats[i+1]-beats[i])*q/4;let p=Math.round(c),m=0;for(let k=Math.max(0,p-3);k<=Math.min(n-1,p+3);k++)if(env[k]>m){m=env[k];p=k}
slots.push({t:((m>.6?p:c)*HOP+FFT*.5)/RATE,q,m,tone:tone[p],live:near[Math.round(c)]>mean*.12})}
const bars=[];const lo=smooth(flux[0],6);let top=0;for(const v of lo)top=Math.max(top,v);for(let i=0;i<n;i+=8)bars.push(lo[i]/top);
const out={slots,beats:beats.map(x=>(x*HOP+FFT*.5)/RATE),bars,step:8/FPS,bpm:FPS*60/per};heard.set(url,out);return out}

// ---- Turning beats into a level. The same song always gives the same level ----
function chart(d,k,l,seed){
let s=seed||1;const rnd=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
const mid=x=>{const o=x.filter(v=>v.live).map(v=>v.m).sort((a,b)=>a-b);return o[o.length>>1]||0}, M=mid(d.slots.filter(v=>v.q===0));
const need=[[.25,9,9],[.2,.75,9],[.15,.55,.95]][l], gap=k===1?[.95,.72,.56][l]:k===2?[.5,.34,.26][l]:[.42,.23,.13][l], out=[];
for(const v of d.slots){if(!v.live||v.t<.3||v.t>media.duration-.6)continue;const c=need[v.q===0?0:v.q===2?1:2]*M;if(v.m<c)continue;const w=out[out.length-1];if(w&&v.t-w.t<gap){if(v.m>w.m*1.6&&v.q===0&&(out.length<2||v.t-out[out.length-2].t>=gap))out.pop();else continue}out.push({...v})}
const ts=out.map(v=>v.tone).sort((a,b)=>a-b), cut=[.25,.5,.75].map(q=>ts[Math.floor(ts.length*q)]);
let a=-1,b=-1,pt=-9;const more=[];
for(const v of out){let c=cut.filter(x=>v.tone>x).length;if(c===a&&(a===b||v.t-pt<.3))c=(c+1+Math.floor(rnd()*3))%4;b=a;a=c;pt=v.t;v.c=c;v.y=Math.floor(rnd()*3);v.dir=l===0&&rnd()<.6?-1:Math.floor(rnd()*4);if(k===1)v.c=l===0?1:+(c<2);
if(k!==1&&l===2&&v.q===0&&v.m>M*1.5&&rnd()<.4)more.push({...v,c:(c+2)%4,y:v.y})}
return out.concat(more).sort((x,y)=>x.t-y.t)}

// ---- Playing ----
const title=()=>$('now').textContent, code=t=>[...t].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7)&0x7fffffff;
const face=(...k)=>{menu.replaceChildren(el('div',{},...k));menu.hidden=false;const h=menu.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}menu.scrollTop=0};
function home(){
stop();const about=el('p',{}), best=el('p',{}), pick=el('div',{className:'row big'}), lv=el('div',{className:'row'}), bg=btn('',()=>{behind=!behind;store('behind',behind);tell()}), ms=el('span',{});
const tell=()=>{[...pick.children].forEach((x,i)=>x.setAttribute('aria-pressed',i===kind));[...lv.children].forEach((x,i)=>x.setAttribute('aria-pressed',i===level));about.textContent=GAMES[kind][1];bg.textContent='Visualizer behind the game: '+(behind?'On':'Off');const b=store(key());best.textContent=b?'Your best on this song: '+b.toLocaleString():'No score on this song yet.';ms.textContent='Timing: '+(late?Math.abs(late)+' ms '+(late>0?'later':'earlier'):'normal')};
GAMES.forEach((x,i)=>pick.append(btn(x[0],()=>{kind=i;tell()})));LEVELS.forEach((x,i)=>lv.append(btn(x,()=>{level=i;store('level',i);tell()})));
const nudge=n=>()=>{late=Math.max(-300,Math.min(300,late+n));store('late',late);tell()};
face(el('h2',{textContent:title()}),pick,about,lv,el('div',{className:'row'},bg,el('p',{textContent:'It has flashing lights.'})),best,el('div',{className:'row'},btn('Start',()=>begin(),'go'),btn('Close',close)),el('div',{className:'row'},ms,btn('Earlier',nudge(-20)),btn('Later',nudge(20))));tell()}
const key=()=>`${title()}|${kind}|${level}`;
function show(){if(!media.currentSrc)return;kind=store('kind')||0;media.pause();keepEnd=media.onended;keepLoop=media.loop;media.loop=false;media.onended=()=>S?.live&&finish();box.classList.add('open');document.body.style.overflow='hidden';size();home()}
function stop(){job++;cancelAnimationFrame(raf);const was=S;S=null;if(was)media.pause();window.visuals?.stop();box.classList.remove('see');hud.hidden=true;deep.hidden=true;menu.classList.remove('thin');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,pad.width,pad.height)}
function close(){stop();media.onended=keepEnd;media.loop=keepLoop;box.classList.remove('open');document.body.style.overflow='';if(document.fullscreenElement)document.exitFullscreen();open.focus()}
async function begin(){
stop();const me=job, k=kind;store('kind',k);media.pause();const say=el('p',{textContent:'Loading the song…'});say.setAttribute('role','status');
face(el('h2',{textContent:'Finding the beat'}),say,el('div',{className:'row'},btn('Cancel',home)));
let d;try{d=await listen(media.currentSrc,p=>{if(me===job)say.textContent=`Listening to ${title()}: ${Math.round(p*100)}%`})}catch{if(me===job)face(el('h2',{textContent:'This song couldn’t be read'}),el('p',{textContent:navigator.onLine?'Try again, or pick another song.':'You’re offline and this song isn’t saved on this device.'}),el('div',{className:'row'},btn('Try again',()=>begin(),'go'),btn('Back',home)));return}
if(me!==job)return;
if(k===2&&!space)try{space=(await import('./slash.js')).create(deep,COL);size()}catch{if(me===job)face(el('h2',{textContent:'Slash can’t start here'}),el('p',{textContent:'This browser couldn’t load the 3D part. Tap and Run still work.'}),el('div',{className:'row'},btn('Back',home,'go')));return}
if(me!==job)return;
const notes=chart(d,k,level,code(title()));
if(notes.length<8){face(el('h2',{textContent:'No clear beat'}),el('p',{textContent:'This song is too quiet or steady to make a level. Try Hard, or another song.'}),el('div',{className:'row'},btn('Back',home,'go')));return}
let see=false;if(behind&&window.visuals){say.textContent='Starting the visualizer…';try{await visuals.start();see=true}catch{}if(me!==job){if(!S)visuals.stop();return}}box.classList.toggle('see',see);swap.hidden=!see;S={see,k,d,notes,first:0,t:-2.6,last:0,live:true,on:false,score:0,streak:0,top:0,good:0,done:0,errs:[],fx:[],press:[-9,-9,-9,-9],act:[-9,1],trip:-9,trail:[],word:null,lead:[1.9,1.55,1.25][level],still:matchMedia('(prefers-reduced-motion:reduce)').matches};
if(k===2)space.reset(see);media.currentTime=0;menu.hidden=true;hud.hidden=false;hud.classList.toggle('dark',k===1&&!see);deep.hidden=k!==2;tally();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}
const tally=()=>{pts.textContent=S.score.toLocaleString();run.textContent=S.streak>1?`${S.streak} in a row${S.streak>=10?`, ×${times()}`:''}`:''}, times=()=>Math.min(4,1+Math.floor(S.streak/10));
const say=t=>S.word={t,at:S.t};
function hit(n,err,part=1){n.hit=S.t;S.done++;S.good++;S.errs.push(err);S.score+=Math.round((Math.abs(err)<.06?100:60)*part)*times();S.streak++;S.top=Math.max(S.top,S.streak);say(part<1?'Wrong way':Math.abs(err)<.06?'Perfect':'Good');tally()}
function miss(n){n.gone=true;S.done++;S.streak=0;say('Miss');if(S.k===1)S.trip=n.t+.25;tally()}
function press(c){if(!S?.live||hold.on)return;S.press[c]=S.t;if(S.k===1)S.act=[S.t,c];
const w=S.k===0?.15:.17;let b=null;for(let i=S.first;i<S.notes.length&&S.notes[i].t<S.t+w;i++){const n=S.notes[i];if(!n.hit&&!n.gone&&n.c===c&&Math.abs(n.t-S.t)<=w&&(!b||Math.abs(n.t-S.t)<Math.abs(b.t-S.t)))b=n}
if(b){hit(b,S.t-b.t);if(S.k===2)space.cut(b,c%2?1:-1,-1);else S.fx.push({c:b.c,at:S.t})}}
function frame(ms){
raf=requestAnimationFrame(frame);const dt=Math.min(.1,(ms-(S.last||ms))/1000);S.last=ms;if(hold.on)return;
if(!S.on){S.t+=dt;if(S.t>=-shift()){S.on=true;media.play().catch(()=>hold())}}
else if(!media.paused){const real=media.currentTime-shift();S.t+=dt*media.playbackRate;const off=real-S.t;S.t+=Math.abs(off)>.12?off:off*.06}
const w=S.k===0?.15:.18;while(S.first<S.notes.length){const n=S.notes[S.first];if(n.hit||n.gone){if(n.t<S.t-1.5)S.first++;else break}else break}
for(let i=S.first;i<S.notes.length;i++){const n=S.notes[i];if(n.t>S.t-w)break;if(!n.hit&&!n.gone)miss(n)}
if(S.k===2){const now=performance.now();S.trail=S.trail.filter(p=>now-p.at<170);slash(now)}
g.setTransform(K,0,0,K,0,0);g.clearRect(0,0,W,H);[tapes,road,sabre][S.k]();progress();words()}
function slash(now){const p=S.trail.filter(q=>now-q.at<100);if(p.length<2)return;
for(let i=S.first;i<S.notes.length&&S.notes[i].t<S.t+.17;i++){const n=S.notes[i];if(n.hit||n.gone||n.t<S.t-.18)continue;const o=space.where(n,S.t);
for(let j=1;j<p.length;j++){const a=p[j-1],b=p[j];if(a.id!==b.id)continue;const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy;if(L<9)continue;const u=Math.max(0,Math.min(1,((o.x-a.x)*dx+(o.y-a.y)*dy)/L));
if(Math.hypot(a.x+dx*u-o.x,a.y+dy*u-o.y)>o.r)continue;const q=Math.sqrt(L), v=[[0,-1],[1,0],[0,1],[-1,0]][n.dir];hit(n,S.t-n.t,!v||(v[0]*dx+v[1]*dy)/q>.35?1:.4);space.cut(n,dx/q,-dy/q);break}}}

// ---- Drawing ----
const pill=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)));g.fill()};
const level01=(t=S.t)=>S.d.bars[Math.max(0,Math.floor(t/S.d.step))]||0;
function progress(){const p=Math.max(0,Math.min(1,S.t/media.duration||0));g.fillStyle=S.k===1&&!S.see?'#22131f33':'#ffffff33';g.fillRect(0,0,W,4);g.fillStyle=S.k===1&&!S.see?INK:'#ffc91f';g.fillRect(0,0,W*p,4)}
function words(){const w=S.word;if(!w)return;const a=S.t-w.at;if(a>.6||a<0)return;g.globalAlpha=1-a/.6;g.fillStyle=S.k===1?INK:'#fff';g.font='400 30px "Dela Gothic One",Figtree,sans-serif';g.textAlign='center';if(S.see){g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=7;g.lineJoin='round';g.strokeText(w.t,W/2,H*(S.k===0?.5:.27)-(S.still?0:a*26))}g.fillText(w.t,W/2,H*(S.k===0?.5:.27)-(S.still?0:a*26));g.globalAlpha=1}
// Tap
function tapes(){
const top=H*.16, line=H*.82, wide=Math.min(W*.94,520), far=.24, lane=wide/4, at=z=>1/(1+z*(1/far-1)), y=k=>top+(line-top)*(k-far)/(1-far), x=(c,k)=>W/2+(c-2)*lane*k;
const low=at(-.12), quad=(c0,c1,ka,kb)=>{g.beginPath();g.moveTo(x(c0,ka),y(ka));g.lineTo(x(c1,ka),y(ka));g.lineTo(x(c1,kb),y(kb));g.lineTo(x(c0,kb),y(kb));g.fill()};
g.fillStyle=S.see?'#22131fc7':'#38222f';quad(0,4,far,low*1.12);
for(let c=0;c<4;c++){const a=S.t-S.press[c];if(a<.25){g.globalAlpha=.4*(1-a/.25);g.fillStyle=COL[c];quad(c,c+1,far,low*1.12);g.globalAlpha=1}}
g.strokeStyle='#6b4a60';g.lineWidth=2;for(let c=0;c<5;c++){g.beginPath();g.moveTo(x(c,far),y(far));g.lineTo(x(c,low*1.12),y(low*1.12));g.stroke()}
for(const b of S.d.beats){const z=(b-S.t)/S.lead;if(z>1||z<0)continue;const k=at(z);g.globalAlpha=.5;g.beginPath();g.moveTo(x(0,k),y(k));g.lineTo(x(4,k),y(k));g.stroke();g.globalAlpha=1}
for(let c=0;c<4;c++){g.strokeStyle=COL[c];g.lineWidth=4;g.beginPath();g.roundRect(x(c,1)+6,line-17,lane-12,34,10);g.stroke()}
for(let i=S.notes.length-1;i>=S.first;i--){const n=S.notes[i], z=(n.t-S.t)/S.lead;if(z>1||z<-.12||n.hit)continue;const k=at(z), h=30*k, w=(lane-14)*k, X=x(n.c,k)+7*k, Y=y(k);g.globalAlpha=n.gone?.3:Math.min(1,(1-z)*5);
pill(X,Y-h/2+5*k,w,h,9*k,'#0006');pill(X,Y-h/2,w,h,9*k,COL[n.c]);pill(X+w*.2,Y-h*.2,w*.6,h*.4,h,INK);pill(X+w*.27,Y-h*.1,h*.2,h*.2,h,'#fff');pill(X+w*.73-h*.2,Y-h*.1,h*.2,h*.2,h,'#fff');g.globalAlpha=1}
S.fx=S.fx.filter(f=>S.t-f.at<.35);for(const f of S.fx){const a=(S.t-f.at)/.35, X=x(f.c,1)+lane/2;g.globalAlpha=1-a;g.strokeStyle=COL[f.c];g.lineWidth=6*(1-a)+1;g.beginPath();g.ellipse(X,line,lane*(.45+a*.5),20+a*44,0,0,7);g.stroke();g.globalAlpha=1}}
// Run
function road(){
const J=.5, floor=H*.72, u=Math.min(W/9,H/11,64), px=W*.26, speed=Math.max(W*.42,u*6), sx=t=>px+(t-S.t)*speed;
const rim=(x,y,w,h,r)=>{if(S.see)pill(x-3,y-3,w+6,h+6,r+3,'#fff')};if(!S.see){g.fillStyle='#ffc91f';g.fillRect(0,0,W,H)}
const step=S.d.step*3, bw=speed*.35*step, i0=Math.floor((S.t-2)/step)-1;for(let i=i0;i<i0+W/bw+14;i++){const X=(i*step-S.t+2)*speed*.35;if(X>W||S.see)break;const v=level01(i*step);g.fillStyle='#f2a900';g.fillRect(X,floor-u*(1+v*5),bw*.72,u*(1+v*5))}
g.fillStyle=INK;g.fillRect(0,floor,W,H);g.fillStyle='#5b4453';for(const b of S.d.beats){const X=sx(b+J/2);if(X>-20&&X<W+20)g.fillRect(X-3,floor+u*.35,6,u*.5)}
g.font='700 16px Figtree,sans-serif';g.textAlign='center';g.fillStyle='#fff';if(S.t<9){if(level)g.fillText('Tap here to slide',W*.25,H-40);g.fillText('Tap here to jump',level?W*.75:W/2,H-40)}
for(let i=S.first;i<S.notes.length;i++){const n=S.notes[i], X=sx(n.t+J/2);if(X>W+u*2)break;if(X<-u*2)continue;const fall=n.gone&&S.t>n.t+J/2?Math.min(1,(S.t-n.t-J/2)*5):0;g.save();g.translate(X,floor);g.rotate(fall*1.3);
if(n.c===1){rim(-u*.36,-u*.85,u*.72,u*.86,6);pill(-u*.36,-u*.85,u*.72,u*.86,6,'#e8372c');pill(-u*.36,-u*.62,u*.72,u*.16,0,'#fff')}else{rim(-u*.09,-floor,u*.18,floor-u*.95,0);rim(-u*.5,-u*1.6,u,u*.68,8);pill(-u*.09,-floor,u*.18,floor-u*.95,0,INK);pill(-u*.5,-u*1.6,u,u*.68,8,'#2447d8');pill(-u*.5,-u*1.34,u,u*.16,0,'#fff')}g.restore()}
// The runner is a cassette with legs
const s=(S.t-S.act[0])/J, busy=s>=0&&s<1, up=busy&&S.act[1]===1?4*s*(1-s)*u*2.1:0, duck=busy&&S.act[1]===0, hurt=S.t-S.trip, shake=hurt>0&&hurt<.4&&!S.still?Math.sin(hurt*60)*5:0, ph=S.t*S.d.bpm/60*Math.PI, w=u*1.5, h=u*.95;
g.save();g.translate(px+shake,floor-up);if(duck){g.translate(0,-u*.42);g.scale(1.05,.72)}else g.translate(0,-u*.42-h/2-Math.abs(Math.sin(ph))*u*.05);
if(up)g.rotate(-.18+s*.36);g.strokeStyle=S.see?'#fff':INK;g.lineWidth=u*.13;g.lineCap='round';if(!duck)for(const q of[0,Math.PI]){const a=up?.7:Math.sin(ph*2+q)*.8;g.beginPath();g.moveTo(Math.cos(q)*u*.25,h/2-3);g.lineTo(Math.cos(q)*u*.25+Math.sin(a)*u*.42,h/2+u*.4*Math.cos(a));g.stroke()}
if(hurt>0&&hurt<.4)g.globalAlpha=.55;rim(-w/2,-h/2,w,h,u*.12);pill(-w/2,-h/2,w,h,u*.12,INK);pill(-w*.42,-h*.38,w*.84,h*.56,u*.06,'#e8372c');pill(-w*.3,-h*.24,w*.6,h*.3,h,INK);
for(const q of[-1,1]){g.save();g.translate(q*w*.19,-h*.09);g.rotate(S.t*5);g.fillStyle='#fff';g.beginPath();g.arc(0,0,h*.12,0,7);g.fill();g.fillStyle=INK;g.fillRect(-h*.02,-h*.12,h*.04,h*.24);g.restore()}
pill(-w*.24,h*.27,w*.48,h*.23,3,'#5b4453');g.restore()}
// Slash
function sabre(){space.draw(S.notes,S.first,S.t,level01(),S.still);const now=performance.now();g.lineCap='round';for(let i=1;i<S.trail.length;i++){const a=S.trail[i-1],b=S.trail[i];if(a.id!==b.id)continue;const v=1-(now-b.at)/170;g.strokeStyle='#ffc91f';g.globalAlpha=v*.5;g.lineWidth=16*v;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.strokeStyle='#fff';g.globalAlpha=v;g.lineWidth=5*v;g.stroke()}g.globalAlpha=1}

// ---- Pause and results ----
function hold(){if(!S?.live||hold.on)return;hold.on=true;media.pause();menu.classList.add('thin');const out=f=>()=>{hold.on=false;f()};
face(el('h2',{textContent:'Paused'}),el('div',{className:'row'},btn('Keep playing',()=>{if(S.on){media.currentTime=Math.max(0,media.currentTime-1.5);S.t=media.currentTime-shift();media.play().catch(()=>{})}hold.on=false;S.last=0;S.act=[-9,1];S.trip=-9;S.word=null;menu.hidden=true;menu.classList.remove('thin')},'go'),btn('Start over',out(begin)),btn('Change game',out(home)),btn('Close',out(close))))}
hold.on=false;
function finish(){if(!S?.live)return;S.live=false;cancelAnimationFrame(raf);window.visuals?.stop();box.classList.remove('see');const{score,good,top,notes,errs}=S, old=store(key())||0;if(score>old)store(key(),score);
const o=errs.sort((a,b)=>a-b), off=Math.round((o[o.length>>1]||0)*50)*20, fix=kind===0&&errs.length>20&&Math.abs(off)>=40;media.pause();hud.hidden=true;
face(el('h2',{textContent:score.toLocaleString()+' points'}),el('p',{textContent:(score>old&&old?'New best on ':score>old?'First score on ':'')+title()+(score>old?'.':`. Your best is ${old.toLocaleString()}.`)}),el('p',{textContent:`You hit ${good} of ${notes.length} (${Math.round(good/notes.length*100)}%). Longest run: ${top}.`}),
...(fix?[el('div',{className:'row'},el('p',{textContent:`Your taps ran about ${Math.abs(off)} ms ${off>0?'late':'early'}.`}),btn('Fix the timing',e=>{late=Math.max(-300,Math.min(300,late+off));store('late',late);e.target.replaceWith('Fixed for next time.')}))]:[]),
el('div',{className:'row'},btn('Play again',()=>begin(),'go'),btn('Next song',()=>{stop();const me=job, was=media.currentSrc;$('next').click();media.pause();const w=setInterval(()=>{if(me!==job)clearInterval(w);else if(media.currentSrc!==was&&media.duration){clearInterval(w);begin()}},50);setTimeout(()=>clearInterval(w),15000)}),btn('Change game',home),btn('Close',close)))}

// ---- Controls ----
const mark=e=>S.trail.push({x:e.clientX,y:e.clientY,at:performance.now(),id:e.pointerId});
pad.onpointerdown=e=>{e.preventDefault();if(!S)return;if(S.k===0)press(Math.max(0,Math.min(3,Math.floor((e.clientX-W/2)/(Math.min(W*.94,520)/4)+2))));else if(S.k===1)press(level&&e.clientX<W/2?0:1);else mark(e)};
pad.onpointermove=e=>{if(S?.k===2)mark(e)};
pad.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
addEventListener('keydown',e=>{if(!box.classList.contains('open')||e.repeat)return;if(e.key==='Escape'){if(S?.live&&!hold.on)hold();else if(!hold.on)close();return}
if(!S?.live||hold.on)return;const c=S.k===1?{ArrowUp:1,' ':1,ArrowDown:0}[e.key]:{d:0,f:1,j:2,k:3}[e.key.toLowerCase()];if(c!==undefined){e.preventDefault();press(c)}});
addEventListener('resize',()=>{if(box.classList.contains('open'))size()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hold()});
media.addEventListener('pause',()=>{if(S?.live&&S.on&&!media.ended&&media.currentTime<media.duration-.3)hold()});
}
