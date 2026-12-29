// The three music games: levels, scoring, high scores, sounds and menus. games.js finds the beat, stage.js and slash.js draw
{
const $=i=>document.getElementById(i), media=$('v'), el=(t,p,...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const INK='#1a0f1f', LEVELS=['Easy','Medium','Hard'], GAMES=[
['Tap','Tap each lane when a tape reaches the line. Hold down for the long ones.','Keys: D F J K'],
['Run','Tap the right side to jump the speakers. Tap the left side to slide under the signs.','Keys: up and down arrows'],
['Slash','Swipe through each block the way its arrow points. A dot can be cut any way.','A mouse works too']];
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/></svg>', icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
document.head.append(el('style',{textContent:`#game{position:fixed;inset:0;z-index:20;background:${INK};color:#fff;display:none;overflow:hidden}#game.open{display:block}#game.see{background:#1a0f1f59}
#game canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#game [hidden]{display:none!important}
#game.show canvas{height:45%}#game .pad{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
#game button,#game select,#game input{min-height:48px;padding:8px 16px;border:0;border-radius:8px;background:#46303f;color:#fff;font:700 17px/1.2 Figtree,sans-serif}#game input{background:#fff;color:${INK};width:100%;font-size:18px}
#game :focus-visible{outline:3px solid #6fd0ff;outline-offset:2px}#game button:active{transform:translateY(2px)}
#game .go{background:#ffc91f;color:${INK};box-shadow:0 5px 0 #b8780a;min-height:58px;font:400 22px "Dela Gothic One",Figtree,sans-serif}#game .go:active{transform:translateY(4px);box-shadow:0 1px 0 #b8780a}
#game .pic{width:48px;padding:0;display:grid;place-items:center;background:#1a0f1fb3;flex:none}#game .pic svg{width:24px;height:24px;fill:#fff}
#game .hud{position:absolute;inset:0 0 auto;padding:max(14px,env(safe-area-inset-top)) 14px 0;display:grid;grid-template-columns:1fr auto;gap:4px 12px;pointer-events:none;text-shadow:0 2px 6px #000,0 0 2px #000}#game .hud button{pointer-events:auto}#game .hud .row{flex-wrap:nowrap}
#game .hud b{font:400 30px/1.05 "Dela Gothic One",Figtree,sans-serif;font-variant-numeric:tabular-nums}#game .times{display:inline-block;margin-left:10px;padding:2px 9px;border-radius:6px;background:#ffc91f;color:${INK};font-weight:700;text-shadow:none;vertical-align:5px}#game .goal{font-size:15px}
#game .meter{grid-column:1/-1;position:relative;height:10px;border-radius:5px;background:#0009;margin:8px 9px 0 0}#game .meter i{position:absolute;inset:0 auto 0 0;border-radius:5px;background:#ffc91f;width:0}#game .meter svg{position:absolute;top:-6px;width:22px;height:22px;margin-left:-11px;fill:#6b5466;stroke:${INK};stroke-width:1.5}#game .meter .on{fill:#ffc91f;transform:scale(1.25);transition:transform .2s}
#game .menu{position:absolute;inset:0;overflow:auto;display:flex;padding:16px;background:#1a0f1fe6}#game .menu.home{background:linear-gradient(#1a0f1f00 36%,#1a0f1f 45%);align-items:flex-end;padding:0}
#game .menu>div{margin:auto;width:min(460px,100%);display:grid;gap:16px}#game .menu.home>div{margin:auto auto 0;padding:42vh 16px max(18px,env(safe-area-inset-bottom));gap:13px}
#game h2{font-size:clamp(26px,7vw,36px);text-wrap:balance}#game h2:focus{outline:none}#game p{text-wrap:pretty}#game .dim{color:#d9c6d2}
#game .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#game .tabs{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px}#game .tabs button{padding:8px 4px}#game .tabs.main button{min-height:58px;font:400 20px "Dela Gothic One",Figtree,sans-serif}#game [aria-pressed=true]{background:#fff;color:${INK}}
#game .top{position:absolute;top:max(12px,env(safe-area-inset-top));left:12px;right:12px;display:flex;justify-content:space-between}#game .grow{flex:1}#game select{width:100%;appearance:none;background:#46303f;text-overflow:ellipsis}
#game .stars{display:flex;gap:4px}#game .stars svg{width:20px;height:20px;fill:#5b4453}#game .stars .on{fill:#ffc91f}#game .end>.stars{justify-content:center;gap:8px}#game .end>.stars svg{width:42px;height:42px}#game .end>.stars svg:nth-child(3){width:54px;height:54px;margin-top:-10px}#game td .stars{gap:1px}#game td .stars svg{width:16px;height:16px}
#game .end{text-align:center}#game .end .row{justify-content:center}#game .grade{width:128px;height:128px;margin:0 auto;border-radius:50%;display:grid;place-items:center;font:400 50px "Dela Gothic One",Figtree,sans-serif;color:${INK};background:radial-gradient(circle,#ffc91f 0 41%,#0d0710 42% 43%,#33203c 44% 46%,#120a17 47% 52%,#33203c 53% 54%,#120a17 55% 62%,#33203c 63% 64%,#120a17 65%)}
#game .big{font:400 46px/1 "Dela Gothic One",Figtree,sans-serif;font-variant-numeric:tabular-nums}#game dl{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0}#game dt{font-size:15px;color:#d9c6d2}#game dd{margin:0;font-weight:700;font-size:22px}
#game table{width:100%;border-collapse:collapse;text-align:left}#game td,#game th{padding:9px 6px;border-top:1px solid #ffffff24;font-weight:500}#game th{border:0;font-size:15px;color:#d9c6d2}#game td:last-child,#game th:last-child{text-align:right;font-variant-numeric:tabular-nums;font-weight:700}#game .me td{color:#ffc91f;font-weight:700}#game td:nth-child(2){overflow-wrap:anywhere}
#game label{display:grid;gap:6px;text-align:left}#dare{margin-top:14px;display:grid;gap:10px;justify-items:start}#dare button{min-height:48px;padding:8px 18px;border-radius:6px;background:var(--y);color:var(--ink);font-weight:700}
@media(min-aspect-ratio:1/1){#game .menu.home>div{padding-top:34vh}}
@media(prefers-reduced-motion:no-preference){#game .pop svg.on{animation:pop .45s backwards cubic-bezier(.3,1.7,.5,1)}#game .pop svg:nth-child(2){animation-delay:.18s}#game .pop svg:nth-child(3){animation-delay:.36s}#game .pop svg:nth-child(4){animation-delay:.54s}#game .pop svg:nth-child(5){animation-delay:.72s}#game .grade{animation:drop .5s cubic-bezier(.3,1.5,.5,1)}@keyframes pop{from{transform:scale(0) rotate(-80deg)}}@keyframes drop{from{transform:scale(1.7) rotate(-120deg);opacity:0}}}`}));
const box=el('section',{id:'game'}), deep=el('canvas',{hidden:true}), pad=el('canvas',{className:'pad'}), pts=el('b',{textContent:'0'}), mult=el('span',{className:'times',hidden:true}), goal=el('div',{className:'goal'}), fill=el('i'), meter=el('div',{className:'meter',ariaHidden:'true'},fill), hud=el('div',{className:'hud',hidden:true}), menu=el('div',{className:'menu'}), g=pad.getContext('2d');
const btn=(t,f,c='')=>{const b=el('button',{type:'button',className:c});b.append(t);b.onclick=f;return b}, pic=(name,d,f)=>{const b=btn('',f,'pic');b.innerHTML=icon(d);b.setAttribute('aria-label',name);b.title=name;return b}, stars=(n,c='')=>{const d=el('div',{className:'stars '+c});d.innerHTML=STAR.repeat(5);[...d.children].forEach((x,i)=>x.classList.toggle('on',i<n));d.setAttribute('role','img');d.setAttribute('aria-label',n+' of 5 stars');return d};
const swap=pic('Change visualizer','M4 6h11l-2.5-2.5L14 2l5 5-5 5-1.5-1.5L15 8H4zm16 12H9l2.5 2.5L10 22l-5-5 5-5 1.5 1.5L9 16h11z',()=>window.visuals?.next());
hud.append(el('div',{},pts,mult,goal),el('div',{className:'row'},swap,pic('Pause','M6 4h4v16H6zm8 0h4v16h-4z',()=>hold())),meter);
const PASS=[.3,.5,.7,.85,.95];meter.insertAdjacentHTML('beforeend',STAR.repeat(5));[...meter.querySelectorAll('svg')].forEach((s,i)=>s.style.left=PASS[i]*100+'%');
box.append(deep,pad,hud,menu);box.setAttribute('aria-label','Game');document.body.append(box);const open=btn('Play a game',()=>show());$('keys').append(open);
let W=1,H=1,K=1,kind=0,level=0,late=0,S=null,raf=0,job=0,stage=null,space=null,keepEnd=null,keepLoop=false,dare=null,lock=null;
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('game-'+k));localStorage.setItem('game-'+k,JSON.stringify(v))}catch{return null}};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;let behind=store('behind')??!calm(), noisy=store('noise')??true, buzz=store('buzz')??true;late=store('late')||0;level=store('level')||0;
const shift=()=>late/1000+(window.visuals?.lag()||0), playing=()=>S?.live&&!S.demo, name=()=>store('name')||'You';
const size=()=>{K=Math.min(devicePixelRatio||1,2);W=innerWidth;H=Math.round(innerHeight*(box.classList.contains('show')?.45:1));pad.width=W*K;pad.height=H*K;stage?.size(W,H,K);space?.size(W,H)};

// ---- Sounds, made on the spot ----
let ac=null,air=null;const wake=()=>{try{ac??=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});ac.resume();if(!air){air=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const d=air.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}}catch{}};
const amp=(v,t,at)=>{const a=ac.createGain();a.gain.setValueAtTime(v,at);a.gain.exponentialRampToValueAtTime(.0001,at+t);a.connect(ac.destination);return a};
const tone=(f,t,v,to=f,type='triangle',wait=0)=>{if(!noisy||!ac||ac.state!=='running')return;const at=ac.currentTime+wait,o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(to,at+t);o.connect(amp(v,t,at));o.start(at);o.stop(at+t)};
const hiss=(f,t,v,to=f)=>{if(!noisy||!ac||ac.state!=='running')return;const at=ac.currentTime,o=ac.createBufferSource(),b=ac.createBiquadFilter();o.buffer=air;b.type='bandpass';b.Q.value=.9;b.frequency.setValueAtTime(f,at);b.frequency.exponentialRampToValueAtTime(to,at+t);o.connect(b).connect(amp(v,t,at));o.start(at);o.stop(at+t)};
const SND={hit(p){hiss(p?5200:3000,.05,.3);tone(p?1180:780,.07,.13)},cut(){hiss(1400,.14,.5,6500);tone(900,.09,.08,300)},miss(){tone(150,.2,.16,70,'sawtooth')},jump(){tone(280,.17,.09,640,'square')},slide(){hiss(2400,.22,.25,500)},coin(n){tone(1050*2**(Math.min(n,12)/12),.12,.1);tone(1575*2**(Math.min(n,12)/12),.16,.08,undefined,'sine',.05)},star(){[784,988,1319].forEach((f,i)=>tone(f,.22,.13,f,'triangle',i*.07))},end(ok){(ok?[523,659,784,1047]:[392,330,262]).forEach((f,i)=>tone(f,.34,.16,f,'triangle',i*.13))},tick(){tone(660,.06,.12)}};
const rumble=n=>{if(buzz&&!S?.demo)try{navigator.vibrate?.(n)}catch{}};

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
let all=out.concat(more).sort((x,y)=>x.t-y.t);if(k)return all;
// Long notes last whole beats. Other notes meanwhile move to the free hand, or step aside on Easy
const beat=60/d.bpm, keep=[];let h=null,free=4;for(const n of all){if(h&&n.t<h.t+h.len+.2){if(l===0||n.t-h.t<.1)continue;if((n.c<2)===(h.c<2))n.c=(n.c+2)%4}else if(n.q===0&&n.t>free&&n.m>M*.7&&n.t+beat*4<media.duration-2&&rnd()<[.34,.26,.3][l]){n.len=beat*(beat<.5?4:2);h=n;free=n.t+n.len+beat*3}keep.push(n)}return keep}
// Coins sit where a well-timed jump goes, and along the ground in quiet stretches
function treasure(notes,end){const J=stage.JUMP, out=[];notes.forEach((n,i)=>{if(n.c===1)for(const p of[.24,.5,.76])out.push({t:n.t+J*p,y:4*p*(1-p)*2.1});const q=notes[i+1]?.t??end;if(q-n.t>1.5)for(let t=n.t+.75;t<q-.35;t+=.2)out.push({t,y:0})});return out.sort((a,b)=>a.t-b.t)}

// ---- High scores: the ten best for each song, game and level, kept on this device ----
const title=()=>$('now').textContent, code=t=>[...t].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7)&0x7fffffff, key=()=>`${title()}|${kind}|${level}`;
const board=()=>{const b=store('top|'+key());if(Array.isArray(b)&&b.length)return b;const o=store(key());return o?[{n:name(),s:o}]:[]}, rate=p=>PASS.filter(x=>p>=x).length, grade=p=>'DCBAS'[Math.max(0,rate(p)-1)];
function record(score,p){const b=board(), old=b[0]?.s||0, e={n:name(),s:score,p};if(score<=0)return{b,old,at:-1};b.push(e);b.sort((x,y)=>y.s-x.s);b.length=Math.min(10,b.length);const at=b.indexOf(e);if(at>=0){store('top|'+key(),b);store(key(),b[0].s)}return{b,old,at}}
const table=(b,at=-1)=>{const t=el('tbody');b.forEach((e,i)=>t.append(el('tr',{className:i===at?'me':''},el('td',{textContent:i+1}),el('td',{textContent:e.n}),el('td',{},stars(rate(e.p||0))),el('td',{textContent:e.s.toLocaleString()}))));return el('table',{},el('thead',{},el('tr',{},...['Place','Name','Stars','Score'].map(x=>el('th',{textContent:x})))),t)};

// ---- Menus ----
const face=(c,...k)=>{menu.className='menu '+c;menu.replaceChildren(el('div',{},...k));menu.hidden=false;const h=menu.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}menu.scrollTop=0};
const press1=(row,at)=>[...row.children].forEach((x,i)=>x.setAttribute('aria-pressed',i===at));
const ready=()=>media.duration>0?Promise.resolve():new Promise(f=>{media.addEventListener('loadedmetadata',f,{once:true});setTimeout(f,12000)});
function choose(u){const i=(window.tapes||[]).findIndex(s=>s.u===u), b=document.querySelector(`#list [data-i="${i}"]`);if(b)b.click();else location.hash=u.split('/').pop();media.pause();setTimeout(()=>media.pause())}
function home(){
stop();const about=el('p'), keys=el('p',{className:'dim'}), best=el('p',{className:'grow'}), shine=el('span'), pick=el('div',{className:'tabs main'}), lv=el('div',{className:'tabs'}), tunes=el('select',{ariaLabel:'Song'});
const here=()=>decodeURI(new URL(media.currentSrc||location.href).pathname);for(const s of window.tapes||[])tunes.append(el('option',{value:s.u,textContent:s.t,selected:decodeURI(new URL(s.u,location).pathname)===here()}));tunes.onchange=async()=>{const me=job;choose(tunes.value);await new Promise(f=>setTimeout(f,60));if(me===job)tell()};
const tell=()=>{press1(pick,kind);press1(lv,level);about.textContent=GAMES[kind][1];keys.textContent=GAMES[kind][2];keys.hidden=matchMedia('(pointer:coarse)').matches;const b=board()[0];best.textContent=b?`Best: ${b.s.toLocaleString()} by ${b.n}`:'No score yet. Set the first one.';shine.replaceChildren(...(b?[stars(rate(b.p||0))]:[]))};
GAMES.forEach((x,i)=>pick.append(btn(x[0],()=>{kind=i;store('kind',i);tell();demo()})));LEVELS.forEach((x,i)=>lv.append(btn(x,()=>{level=i;store('level',i);tell()})));
face('home',el('div',{className:'top'},pic('Close games','M6.4 5L12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z',close),pic('Settings','M3 6h9a3 3 0 015.800 0H21v2h-3.200A3 3 0 0112 8H3zm0 10h3.200a3 3 0 015.800 0h9v2h-9a3 3 0 01-5.800 0H3z',settings)),pick,about,keys,tunes,lv,el('div',{className:'row'},best,shine,btn('High scores',scores)),btn('Play',begin,'go'));tell();demo()}
function scores(){stop();const lv=el('div',{className:'tabs'}), gm=el('div',{className:'tabs'}), out=el('div'), tell=()=>{press1(gm,kind);press1(lv,level);const b=board();out.replaceChildren(b.length?table(b):el('p',{textContent:`Nobody has a score here yet. Play ${GAMES[kind][0]} on ${LEVELS[level]} to be first.`}))};
GAMES.forEach((x,i)=>gm.append(btn(x[0],()=>{kind=i;tell()})));LEVELS.forEach((x,i)=>lv.append(btn(x,()=>{level=i;tell()})));face('',el('h2',{textContent:'High scores'}),el('p',{textContent:title()}),gm,lv,out,el('p',{className:'dim',textContent:'Scores are kept on this device.'}),el('div',{className:'row'},btn('Back',home),btn('Play',begin,'go')));tell()}
function settings(){stop();const row=(t,f,s)=>{const b=btn('',()=>{f();tell()});const tell=()=>{b.textContent=t+': '+s()};tell();return b}, on=x=>x?'On':'Off', nudge=n=>()=>{late=Math.max(-300,Math.min(300,late+n));store('late',late);ms.textContent=now()}, now=()=>'Timing: '+(late?Math.abs(late)+' ms '+(late>0?'later':'earlier'):'normal'), ms=el('p',{textContent:now()});
face('',el('h2',{textContent:'Game settings'}),row('Game sounds',()=>{noisy=!noisy;store('noise',noisy);wake()},()=>on(noisy)),row('Vibration',()=>{buzz=!buzz;store('buzz',buzz);rumble(30)},()=>on(buzz)),row('Visualizer behind the game',()=>{behind=!behind;store('behind',behind)},()=>on(behind)),el('p',{className:'dim',textContent:'The visualizer has flashing lights.'}),ms,el('div',{className:'row'},btn('Earlier',nudge(-20)),btn('Later',nudge(20))),el('p',{className:'dim',textContent:'If your taps count as late, choose Later. Bluetooth headphones often need this.'}),btn('Done',home,'go'))}
async function show(){if(!media.currentSrc)return;media.pause();if(!stage)try{open.textContent='Loading…';stage=(await import('./stage.js')).create(g);stage.COL=(await import('./stage.js')).COL}catch{$('msg').textContent='The games couldn’t load. Check your connection and try again.';return}finally{open.textContent='Play a game'}
await document.fonts?.load('40px "Dela Gothic One"').catch(()=>{});kind=store('kind')||0;if(dare){kind=dare.k;level=dare.l}keepEnd=media.onended;keepLoop=media.loop;media.loop=false;media.onended=()=>{if(playing())finish()};box.classList.add('open');document.body.style.overflow='hidden';size();home()}
function stop(){job++;cancelAnimationFrame(raf);const was=S;S=null;if(was&&!was.demo)media.pause();window.visuals?.stop();box.classList.remove('see');hud.hidden=true;deep.hidden=true;hold.on=false;lock?.release?.().catch(()=>{});lock=null;if(box.classList.contains('show')){box.classList.remove('show');size()}stage.clear();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,pad.width,pad.height)}
function close(){stop();media.onended=keepEnd;media.loop=keepLoop;box.classList.remove('open');document.body.style.overflow='';if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});open.focus()}
const fresh=o=>({k:kind,first:0,beatAt:0,coin:0,coins:[],holds:[],down:[0,0,0,0],on:false,last:0,live:true,score:0,streak:0,top:0,perfect:0,good:0,done:0,gain:0,got:0,errs:[],press:[-9,-9,-9,-9],act:[-9,1],trip:-9,trail:[],word:null,shout:null,popAt:-9,lead:1.55,slides:level>0,still:calm(),see:false,...o});
const load3d=async()=>{if(!space){space=(await import('./slash.js')).create(deep,stage.COL);size()}};
// Behind the menu, the game plays itself so you can see how it works
async function demo(){const me=++job;cancelAnimationFrame(raf);S=null;stage.clear();deep.hidden=true;box.classList.add('show');size();if(kind===2)try{await load3d()}catch{return}if(me!==job)return;
const b=.52, beats=Array.from({length:130},(_,i)=>i*b), bars=Array.from({length:640},(_,i)=>{const p=(i*.1/b)%1;return Math.max(.12,Math.exp(-p*4))*(.7+.3*Math.sin(i*.31))}), gap=kind===1?2:1, notes=[];
for(let i=4;i<118;i+=gap){const c=kind===1?+((i/2)%3!==1):[0,2,1,3,1,0,3,2][i%8], n={t:i*b,c,y:[1,0,2,1][i%4],dir:[1,3,-1,0,2][i%5]};if(!kind&&i%8===4){n.len=b*2;notes.push(n);i+=2;continue}notes.push(n)}
S=fresh({demo:true,t:1,d:{beats,bars,step:.1,bpm:60/b},notes,slides:true});if(kind===1)S.coins=treasure(notes,60);if(kind===2)space.reset(false);deep.hidden=kind!==2;raf=requestAnimationFrame(frame)}
async function begin(){
wake();if(matchMedia('(pointer:coarse)').matches&&!document.fullscreenElement)document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{});
stop();const me=job, k=kind;media.pause();const say=el('p',{textContent:'Loading the song…'});say.setAttribute('role','status');face('',el('h2',{textContent:'Finding the beat'}),say,el('div',{className:'row'},btn('Cancel',home)));await ready();if(me!==job)return;media.pause();
let d;try{d=await window.listenTo(media.currentSrc,p=>{if(me===job)say.textContent=`Listening to ${title()}: ${Math.round(p*100)}%`})}catch{if(me===job)face('',el('h2',{textContent:'This song couldn’t be read'}),el('p',{textContent:navigator.onLine?'Try again, or pick another song.':'You’re offline and this song isn’t saved on this device.'}),el('div',{className:'row'},btn('Try again',begin,'go'),btn('Back',home)));return}
if(me!==job)return;
if(k===2)try{await load3d()}catch{if(me===job)face('',el('h2',{textContent:'Slash can’t start here'}),el('p',{textContent:'This browser couldn’t load the 3D part. Tap and Run still work.'}),btn('Back',home,'go'));return}
if(me!==job)return;const notes=chart(d,k,level,code(title()));
if(notes.length<8){face('',el('h2',{textContent:'No clear beat'}),el('p',{textContent:'This song is too quiet or steady to make a level. Try Hard, or another song.'}),btn('Back',home,'go'));return}
let see=false;if(behind&&window.visuals){say.textContent='Starting the visualizer…';try{await visuals.start();see=true}catch{}if(me!==job){if(!S||S.demo)visuals.stop();return}}box.classList.toggle('see',see);swap.hidden=!see;
S=fresh({see,d,notes,t:-2.6,lead:[1.9,1.55,1.25][level],all:notes.length+notes.filter(n=>n.len).length,best:board()[0]?.s||0});S.target=dare&&dare.k===k&&dare.l===level&&dare.t===title()?dare:S.best?{s:S.best,n:'Best'}:null;if(k===1)S.coins=treasure(notes,media.duration-1);
if(k===2)space.reset(see);media.currentTime=0;menu.hidden=true;hud.hidden=false;deep.hidden=k!==2;tally();navigator.wakeLock?.request('screen').then(l=>{if(me===job)lock=l;else l.release()}).catch(()=>{});cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}

// ---- Playing ----
const times=()=>Math.min(4,1+Math.floor(S.streak/10)), say=t=>S.word={t,at:S.t}, shout=t=>S.shout={t,at:S.t};
function tally(){if(S.demo)return;pts.textContent=S.score.toLocaleString();const m=times();mult.hidden=m<2;mult.textContent='×'+m;const p=S.gain/S.all;fill.style.width=Math.min(100,p*100)+'%';const n=rate(p);if(n>S.got){S.got=n;SND.star();[...meter.querySelectorAll('svg')].forEach((x,i)=>x.classList.toggle('on',i<n))}else if(!S.done)meter.querySelectorAll('svg').forEach(x=>x.classList.remove('on'));
const g=S.target;goal.textContent=!g?'':S.score>g.s?(S.beat?'':(S.beat=true,shout(g.n==='Best'?'New best!':'You beat '+g.n),SND.star(),''),g.n==='Best'?'New best':'Ahead of '+g.n):`${g.n}: ${g.s.toLocaleString()}`}
const spot=n=>{if(S.k===0){const l=stage.lanes();return[W/2+(n.c-1.5)*l.lane,l.line]}if(S.k===1){const r=stage.street();return[r.px,r.floor-r.u*(n.c?2.2:.4)]}const o=space.where(n,S.t);return[o.x,o.y]};
function hit(n,err,part=1){const sharp=Math.abs(err)<.06&&part===1, was=times();n.hit=S.t;S.done++;S.good++;S.gain+=part<1?.4:sharp?1:.7;if(sharp)S.perfect++;S.errs.push(err);S.streak++;S.top=Math.max(S.top,S.streak);S.popAt=S.t;S.score+=Math.round((sharp?100:60)*part)*times();if(n.len)S.holds.push(n);
const[x,y]=spot(n), c=stage.COL[n.c];if(S.k===0){stage.ring(x,y,c,W>700?60:46);stage.burst(x,y,c,sharp?14:7)}else if(S.k===1&&sharp)stage.burst(x,y,'#ffc91f',6,.6);
if(S.demo)return;say(part<1?'Wrong way':sharp?'Perfect':'Good');if(S.k===2)SND.cut();else if(S.k===0)SND.hit(sharp);rumble(sharp?12:7);
if([25,50,100,150,200,300,400,500].includes(S.streak)){shout(S.streak+' in a row!');SND.star();stage.burst(W/2,H*.34,'#ffc91f',30,1.3)}else if(times()>was)shout('×'+times());tally()}
function miss(n){n.gone=true;S.done++;if(S.streak>9)rumble(60);S.streak=0;say('Miss');if(S.k===1)S.trip=n.t+.25;if(!S.demo)SND.miss();tally()}
function press(c){if(!playing()||hold.on)return;S.press[c]=S.t;if(S.k===1){S.act=[S.t,c];c?SND.jump():SND.slide()}
const w=S.k===0?.15:.17;let b=null;for(let i=S.first;i<S.notes.length&&S.notes[i].t<S.t+w;i++){const n=S.notes[i];if(!n.hit&&!n.gone&&n.c===c&&Math.abs(n.t-S.t)<=w&&(!b||Math.abs(n.t-S.t)<Math.abs(b.t-S.t)))b=n}if(b)hit(b,S.t-b.t)}
// Long notes pay out while you keep holding
function holding(){S.holds=S.holds.filter(n=>{const end=n.t+n.len, on=S.demo||S.down[n.c]>0, had=Math.min(1,Math.max(0,(S.t-n.t)/n.len)), tick=Math.floor(Math.min(n.len,S.t-n.hit)/.1);if(on&&tick>(n.tick||0)){S.score+=10*times()*(tick-(n.tick||0));n.tick=tick;tally()}if(on&&S.t<end)return true;n.over=true;const full=S.t>end-.2;S.gain+=full?1:had;if(full){S.score+=50*times();const[x,y]=spot(n);stage.burst(x,y,stage.COL[n.c],18);if(!S.demo){say('Perfect');SND.hit(true)}}else say('Too soon');tally();return false})}
function gather(){const r=stage.street(), up=stage.lift(S);while(S.coin<S.coins.length&&S.coins[S.coin].t<S.t-.12)S.coin++;for(let i=S.coin;i<S.coins.length&&S.coins[i].t<=S.t+.05;i++){const c=S.coins[i];if(c.got||Math.abs(up-c.y)>.75||S.t-S.trip<.4)continue;c.got=true;S.run=S.t-(S.coinAt||0)<.6?(S.run||0)+1:0;S.coinAt=S.t;S.score+=10*times();stage.burst(r.px+r.u*.3,r.floor-r.u*(c.y+.75),'#ffc91f',5,.5);if(!S.demo)SND.coin(S.run);tally()}}
function auto(){for(let i=S.first;i<S.notes.length&&S.notes[i].t<=S.t;i++){const n=S.notes[i];if(n.hit)continue;S.press[n.c]=S.t;if(S.k===1)S.act=[S.t,n.c];if(S.k===2){const o=space.where(n,S.t), v=[[0,-1],[1,0],[0,1],[-1,0]][n.dir]||[.8,.6], now=performance.now();for(let j=-6;j<7;j++)S.trail.push({x:o.x+v[0]*j*13,y:o.y+v[1]*j*13,at:now+j*5,id:i});space.cut(n,v[0],-v[1])}hit(n,0)}if(S.t>60)demo()}
function frame(ms){
raf=requestAnimationFrame(frame);const dt=Math.min(.1,(ms-(S.last||ms))/1000);S.last=ms;if(hold.on)return;
if(S.demo){if(!S.still||S.t<3.2)S.t+=S.still?.4:dt}
else if(!S.on){const a=Math.ceil(-S.t/.8);S.t+=dt;if(Math.ceil(-S.t/.8)!==a&&a<=3)SND.tick();if(S.t>=-shift()){S.on=true;media.play().catch(()=>hold())}}
else if(!media.paused){const real=media.currentTime-shift();S.t+=dt*media.playbackRate;const off=real-S.t;S.t+=Math.abs(off)>.12?off:off*.06}
const w=S.k===0?.15:.18;while(S.first<S.notes.length){const n=S.notes[S.first];if((n.hit||n.gone)&&n.t+(n.len||0)<S.t-1.5)S.first++;else break}while(S.d.beats[S.beatAt]<S.t-.5)S.beatAt++;
if(S.demo){auto();if(!S||S.t>60)return}else for(let i=S.first;i<S.notes.length;i++){const n=S.notes[i];if(n.t>S.t-w)break;if(!n.hit&&!n.gone)miss(n)}
if(S.k===0)holding();if(S.k===1)gather();const now=performance.now();if(S.k===2){S.trail=S.trail.filter(p=>now-p.at<170);if(!S.demo)slash(now)}
const loud=t=>S.d.bars[Math.max(0,Math.floor(t/S.d.step))]||0, beat=S.still?.3:loud(S.t), jolt=S.still||S.demo?0:Math.max(0,1-(S.t-S.trip)/.25)*(S.t>S.trip?1:0)*5;
g.setTransform(K,0,0,K,(Math.random()-.5)*jolt*K,(Math.random()-.5)*jolt*K);g.clearRect(-9,-9,W+18,H+18);
if(S.k===0)stage.tap(S,beat);else if(S.k===1)stage.run(S,beat,loud);else{space.draw(S.notes,S.first,S.t,beat,S.still,S.streak>=30);stage.blade(S,now)}stage.sparks(dt);stage.words(S);
if(!S.demo){g.fillStyle='#ffffff2e';g.fillRect(0,0,W,4);g.fillStyle='#fff';g.fillRect(0,0,W*Math.max(0,Math.min(1,S.t/media.duration||0)),4)}}
function slash(now){const p=S.trail.filter(q=>now-q.at<100);if(p.length<2)return;
for(let i=S.first;i<S.notes.length&&S.notes[i].t<S.t+.17;i++){const n=S.notes[i];if(n.hit||n.gone||n.t<S.t-.18)continue;const o=space.where(n,S.t);
for(let j=1;j<p.length;j++){const a=p[j-1],b=p[j];if(a.id!==b.id)continue;const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy;if(L<9)continue;const u=Math.max(0,Math.min(1,((o.x-a.x)*dx+(o.y-a.y)*dy)/L));
if(Math.hypot(a.x+dx*u-o.x,a.y+dy*u-o.y)>o.r)continue;const q=Math.sqrt(L), v=[[0,-1],[1,0],[0,1],[-1,0]][n.dir];hit(n,S.t-n.t,!v||(v[0]*dx+v[1]*dy)/q>.35?1:.4);space.cut(n,dx/q,-dy/q);break}}}

// ---- Pause and results ----
function hold(){if(!playing()||hold.on)return;hold.on=true;media.pause();S.down=[0,0,0,0];for(const n of S.holds){n.over=true;S.gain++}S.holds=[];
face('',el('h2',{textContent:'Paused'}),el('p',{textContent:`${title()}. ${S.score.toLocaleString()} points so far.`}),btn('Keep playing',()=>{wake();if(S.on){media.currentTime=Math.max(0,media.currentTime-1.5);S.t=media.currentTime-shift();S.beatAt=0;S.coin=0;media.play().catch(()=>{})}hold.on=false;S.last=0;S.act=[-9,1];S.trip=-9;S.word=S.shout=null;menu.hidden=true},'go'),el('div',{className:'row'},btn('Start over',begin),btn('Change game',home),btn('Close',close)))}
hold.on=false;
const link=(s,k,l)=>location.origin+location.pathname+'?beat='+[s,k,l,encodeURIComponent(name()).replaceAll('.','')].join('.')+'#'+media.currentSrc.split('/').pop();
function finish(){if(!playing())return;S.live=false;cancelAnimationFrame(raf);window.visuals?.stop();box.classList.remove('see');deep.hidden=true;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,pad.width,pad.height);media.pause();hud.hidden=true;lock?.release?.().catch(()=>{});lock=null;
const{score,good,perfect,top,notes,errs,gain,all,target}=S, p=Math.min(1,gain/all), n=rate(p), missed=notes.length-good, r=record(score,p), o=errs.sort((a,b)=>a-b), off=Math.round((o[o.length>>1]||0)*50)*20, fix=kind===0&&errs.length>20&&Math.abs(off)>=40, won=target&&target.n!=='Best'&&score>target.s;
SND.end(n>1);const big=el('div',{className:'big',textContent:score.toLocaleString()}), spotb=el('div');if(!calm()&&score){const t0=performance.now(), me=job;(function up(){const q=Math.min(1,(performance.now()-t0)/900);big.textContent=Math.round(score*(1-(1-q)**3)).toLocaleString();if(q<1&&me===job)requestAnimationFrame(up)})()}
const head=won?`You beat ${target.n}!`:missed===0?'Full combo!':r.at===0&&r.old?'New high score!':r.at===0?'First score on this song':r.at>0?`Number ${r.at+1} on this song`:n>2?'Nice run':'Give it another go', put=()=>spotb.replaceChildren(table(r.b.slice(0,Math.max(3,r.at+1)),r.at));put();
const who=el('input',{value:store('name')||'',placeholder:'Your name',maxLength:14,autocomplete:'off',enterKeyHint:'done'});who.oninput=()=>{const v=who.value.trim();store('name',v||null);r.b[r.at].n=v||'You';store('top|'+key(),r.b);put()};who.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')who.blur()};
const send=btn('Challenge a friend',async()=>{const url=link(score,kind,level), text=`I scored ${score.toLocaleString()} on ${title()} in ${GAMES[kind][0]}. Beat that!`;if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{return await navigator.share({title:title(),text,url})}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(text+' '+url);send.textContent='Link copied'}catch{prompt('Copy this link',url)}});
face('',el('div',{className:'grade',textContent:grade(p),ariaLabel:'Grade '+grade(p)}),el('h2',{textContent:head}),stars(n,'pop'),big,el('p',{className:'dim',textContent:`${title()}, ${GAMES[kind][0]}, ${LEVELS[level]}`}),
el('dl',{},...[['Perfect',perfect],['Good',good-perfect],['Missed',missed],['Best run',top]].map(([a,b])=>el('div',{},el('dt',{textContent:a}),el('dd',{textContent:b})))),
...(fix?[el('div',{className:'row'},el('p',{textContent:`Your taps ran about ${Math.abs(off)} ms ${off>0?'late':'early'}.`}),btn('Fix the timing',e=>{late=Math.max(-300,Math.min(300,late+off));store('late',late);e.target.replaceWith('Fixed for next time.')}))]:[]),
...(r.at>=0?[el('label',{},'Name for the high scores',who),spotb]:[]),btn('Play again',begin,'go'),el('div',{className:'row'},...(score?[send]:[]),btn('Next song',next),btn('Change game',home),btn('Close',close)));menu.firstChild.classList.add('end')}
function next(){stop();const me=job, was=media.currentSrc;$('next').click();media.pause();const w=setInterval(()=>{if(me!==job)clearInterval(w);else if(media.currentSrc!==was&&media.duration){clearInterval(w);begin()}},50);setTimeout(()=>clearInterval(w),15000)}

// ---- A friend's score, from a link ----
const q=(new URLSearchParams(location.search).get('beat')||'').split('.');if(+q[0]>0&&GAMES[q[1]]&&LEVELS[q[2]]){const tell=()=>{if(dare||!location.hash||!window.tapes?.length)return;let n='A friend';try{n=decodeURIComponent(q[3]||'').slice(0,14).trim()||n}catch{}if(n==='You')n='A friend';dare={s:Math.floor(+q[0]),k:+q[1],l:+q[2],n,t:title()};$('msg').after(el('div',{id:'dare'},el('p',{textContent:`${n} scored ${dare.s.toLocaleString()} on ${dare.t} in ${GAMES[dare.k][0]}, ${LEVELS[dare.l]}. Can you beat it?`}),btn('Take the challenge',()=>show())))};addEventListener('tapes',()=>setTimeout(tell));tell()}

// ---- Controls ----
const mark=e=>S.trail.push({x:e.clientX,y:e.clientY,at:performance.now(),id:e.pointerId}), at=new Map(), KEYS={d:0,f:1,j:2,k:3};
const lift=id=>{if(!at.has(id))return;const c=at.get(id);at.delete(id);if(S)S.down[c]=Math.max(0,S.down[c]-1)}, land=(id,c)=>{lift(id);at.set(id,c);S.down[c]++;press(c)};
pad.onpointerdown=e=>{e.preventDefault();if(!playing())return;if(S.k===0){const l=stage.lanes();land(e.pointerId,Math.max(0,Math.min(3,Math.floor((e.clientX-W/2)/l.lane+2))))}else if(S.k===1)press(S.slides&&e.clientX<W/2?0:1);else mark(e)};
pad.onpointermove=e=>{if(playing()&&S.k===2)for(const p of e.getCoalescedEvents?.().slice(-6)||[])mark(p);if(playing()&&S.k===2)mark(e)};
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>lift(e.pointerId));
pad.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});pad.oncontextmenu=e=>e.preventDefault();
addEventListener('keydown',e=>{if(!box.classList.contains('open')||e.repeat)return;if(e.key==='Escape'){if(playing()&&!hold.on)hold();else if(!hold.on)close();return}
if(!playing()||hold.on)return;const c=S.k===1?{ArrowUp:1,' ':1,ArrowDown:0}[e.key]:S.k===0?KEYS[e.key.toLowerCase()]:undefined;if(c===undefined)return;e.preventDefault();if(S.k===0)land(e.key.toLowerCase(),c);else press(c)});
addEventListener('keyup',e=>lift(e.key.toLowerCase()));
addEventListener('resize',()=>{if(box.classList.contains('open'))size()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hold()});document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)hold()});
media.addEventListener('pause',()=>{if(playing()&&S.on&&!media.ended&&media.currentTime<media.duration-.3)hold()});
}
