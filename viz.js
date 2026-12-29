// Full-screen visualizers. Trippy and Beat use Butterchurn (MilkDrop for the web, MIT licence) by Jordan Berg. 3D worlds are in worlds.js, Mandelbrot is in fractal.js
{
const LIBS=['butterchurn@2.6.7/lib/butterchurn.min.js','butterchurn-presets@2.4.7/lib/butterchurnPresets.min.js'];
const MORE=['butterchurnPresetsExtra','butterchurnPresetsExtra2','butterchurnPresetsMD1'];
const TYPES=4;
const media=document.querySelector('video,audio'), make=(t,p)=>Object.assign(document.createElement(t),p), $=i=>document.getElementById(i);
const style=make('style',{textContent:`#viz{position:fixed;inset:0;z-index:20;background:#000;color:#fff;display:none}#viz.open{display:block}
#viz canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#viz canvas[hidden]{display:none}
#viz div{position:absolute;left:0;right:0;bottom:0;padding:40px 16px max(16px,env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:linear-gradient(#0000,#000c);transition:opacity .4s}
#viz.back{z-index:19}#viz.back div{display:none}#viz.idle div{opacity:0}#viz.idle{cursor:none}#viz div:focus-within{opacity:1}
#viz p{flex:1 1 100%;margin:0;font-weight:700;font-size:20px;text-shadow:0 1px 6px #000}
#viz p span{display:block;font-weight:500;font-size:16px}
#viz button{height:48px;padding:0 16px;border:0;border-radius:6px;background:#fff;color:#22131f;font:inherit;font-weight:700;cursor:pointer}`});
const box=make('section',{id:'viz'}), flat=make('canvas',{}), deep=make('canvas',{hidden:true}), bar=make('div',{}), label=make('p',{}), song=make('b',{}), kind=make('span',{});
box.setAttribute('aria-label','Visualizer');label.append(song,kind);
const btn=(t,f)=>{const b=make('button',{textContent:t,type:'button'});b.onclick=e=>{e.stopPropagation();f()};return b};
const playB=btn('Pause',()=>media.paused?media.play():media.pause());
bar.append(label,playB,btn('Next song',()=>$('next').click()),btn('New look',()=>look(1.5)),btn('Switch visualizer',()=>use((type+1)%TYPES)),btn('Full screen',()=>document.fullscreenElement?document.exitFullscreen():box.requestFullscreen?.().catch(()=>{})),btn('Close',()=>close()));
box.append(flat,deep,bar);document.head.append(style);document.body.append(box);
const open=btn('Visualizer',show);$('keys').append(open);
let dive=make('canvas',{hidden:true}), ctx, src, ear, viz, looks, names, worlds, worldNames, brot, place, world=-1, type=0, shown=-1, ask=0, frame, idle, loading, picked, last=0, changed=0;
const script=s=>new Promise((ok,no)=>document.head.append(make('script',{src:'https://cdn.jsdelivr.net/npm/'+s,onload:ok,onerror:no})));
const lib=n=>window[n].default||window[n], isOpen=()=>box.classList.contains('open'), any=n=>Math.floor(Math.random()*n);
const size=()=>{const k=Math.min(devicePixelRatio||1,(back?[960,640,440][load]:1600)/Math.max(innerWidth,innerHeight)),w=Math.round(innerWidth*k),h=Math.round(innerHeight*k);
if(viz){flat.width=w;flat.height=h;viz.setRendererSize(w,h)}worlds?.size(w,h);brot?.size(w,h)};
// What the music is doing right now: levels from 0 to 1, and a pulse on each beat
const FFT=new Uint8Array(512), a={t:0,dt:0,bass:0,mid:0,high:0,beat:0,hit:false,bars:new Uint8Array(64),pace:matchMedia('(prefers-reduced-motion:reduce)').matches?.35:1};
let avg=0, top=.3, before=0, lastHit=0;
const mean=(f,t)=>{let s=0;for(let i=f;i<t;i++)s+=FFT[i];return s/(t-f)/255};
function listen(ms){
wall=Math.min(.25,(ms-last)/1000||0);a.dt=Math.min(.05,wall);last=ms;a.t+=a.dt*a.pace;a.gap=back?slow/1000:a.dt;ear.getByteFrequencyData(FFT);follow();
const low=mean(1,6);avg+=(low-avg)*Math.min(1,a.dt*1.6);top=Math.max(.25,low,top-a.dt*.03);
a.hit=low>avg*1.08&&low-before>.012&&low>.2&&ms-lastHit>360;before+=(low-before)*.5;if(a.hit)lastHit=ms;
a.beat=a.hit?1:a.beat*Math.exp(-a.dt*5);
const ease=(k,v)=>a[k]+=(v-a[k])*Math.min(1,a.dt*9);ease('bass',Math.pow(low/top,2)*(low>.05));ease('mid',mean(8,60));ease('high',Math.min(1,mean(70,260)*1.8));
for(let i=0;i<64;i++){const f=Math.floor(1+Math.pow(i/63,2)*300),v=Math.pow(FFT[f]/255,1.7)*(.85+i/110)*255;a.bars[i]=Math.min(255,v)}}
// The song's own beats, found by the games' beat finder. a.move is how many beats passed since the last frame, fastest on the beat itself
let wall=0, clock=0, step=0, at=null, grid='';
const surge=x=>x<0?0:1-(1-x)**3, glide=(i,f)=>i+.3*f+.7*surge(f);
function follow(){
const url=media.currentSrc;if(shown===3&&grid!==url&&window.beats){grid=url;a.beats=null;window.beats(url).then(d=>{if(grid===url&&d.beats.length>8){a.bpm=d.bpm;a.beats=d.beats;at=null}}).catch(()=>{})}
const real=media.currentTime-window.visuals.lag();if(media.paused||Math.abs(real-clock)>.15)clock=real;else{clock+=wall*media.playbackRate;clock+=(real-clock)*.08}
a.move=0;a.tick=false;const b=a.beats;if(!b||grid!==url)return;
const len=60/a.bpm, end=b.length-1;let i,f;if(clock<b[0]){f=(clock-b[0])/len;i=Math.floor(f);f-=i}else if(clock>=b[end]){f=(clock-b[end])/len;i=end+Math.floor(f);f%=1}
else{i=Math.max(0,Math.min(end-1,step));while(b[i]>clock)i--;while(b[i+1]<=clock)i++;f=(clock-b[i])/(b[i+1]-b[i])}
const now=glide(i,f);if(at!==null){const m=now-at;if(m>0&&m<1.5){a.move=m;a.tick=i>step}}step=i;at=now}
const tell=()=>{song.textContent=$('now').textContent;kind.textContent=type===3?'Mandelbrot: '+(place||''):type===2?'3D world: '+(worldNames?.[world]||''):type===1?'Beat: changes when the music hits':'Trippy'};
function look(blend){
changed=performance.now();
if(type===2){if(worlds){world=(world+1)%worldNames.length;worlds.set(world)}}
else if(type===3){if(shown===3)brot?.look()}else if(viz)viz.loadPreset(looks[names[any(names.length)]],blend);
tell()}
function draw(ms){
frame=requestAnimationFrame(draw);if(back&&!due(ms))return;listen(ms);
if(shown===3){if(brot.dead){const c=make('canvas',{onclick:dive.onclick});dive.replaceWith(c);dive=c;brot=null;shown=-1;use(3).catch(()=>{});return}
brot.render(a);if(place!==brot.name){place=brot.name;tell()}}else if(shown===2)worlds.render(a);else if(shown>=0)viz.render();
const age=ms-changed;
if(shown===1&&!media.paused&&(a.hit&&age>(back?12000:4000)||age>(back?30000:14000)))look(.7);
else if(shown===0&&age>25000)look(3)}
async function ready(t){
if(t===2){if(!worlds){const m=await import('./worlds.js');worlds=m.create(deep);worldNames=m.names;world=any(worldNames.length)-1}}
else if(t===3){if(!brot){const m=await import('./fractal.js');brot=m.create(dive);place=brot.name}}
else if(!viz){await libs();
if(!flat.getContext('webgl2'))throw 0;
viz=lib('butterchurn').createVisualizer(ctx,flat,{width:800,height:600});viz.connectAudio(src)}
size()}
// Switch type. If one can't load, the other takes over
async function use(t){
const me=++ask;try{await ready(t)}catch{t=t>1?0:2;await ready(t)}
if(me!==ask)return;type=t;look(0);shown=t;flat.hidden=t>1;deep.hidden=t!==2;dive.hidden=t!==3;wake()}
const surprise=()=>{picked=media.currentSrc;return use(any(TYPES))};
const wake=()=>{box.classList.remove('idle');clearTimeout(idle);idle=setTimeout(()=>box.classList.add('idle'),4000)};
const sync=()=>{playB.textContent=media.paused?'Play':'Pause';tell();if(ctx&&!media.paused)ctx.resume();if(isOpen()&&!loading&&picked!==media.currentSrc)surprise().catch(()=>{})};
async function show(){
if(loading)return;loading=true;open.textContent='Loading…';const msg=$('msg');msg.textContent='';
try{
plug();
ctx.resume();if(media.paused)media.play().catch(()=>{});
if(picked!==media.currentSrc||shown<0)await surprise();
box.classList.add('open');document.body.style.overflow='hidden';size();cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);wake();playB.focus({preventScroll:true});playB.blur()
}catch{msg.textContent='The visualizer couldn’t start in this browser. The songs still play as usual.'}
open.textContent='Visualizer';loading=false;sync()}
async function libs(){if(!window.butterchurn)await script(LIBS[0]);if(!window.butterchurnPresets)await script(LIBS[1]);if(!looks){looks={...lib('butterchurnPresets').getPresets()};names=Object.keys(looks);more()}}
async function more(){for(const g of MORE)try{await script('butterchurn-presets@2.4.7/lib/'+g+'.min.js');Object.assign(looks,lib(g).getPresets());names=Object.keys(looks)}catch{}}
function close(){cancelAnimationFrame(frame);clearTimeout(idle);box.classList.remove('open');document.body.style.overflow='';if(document.fullscreenElement)document.exitFullscreen();open.focus()}
open.title='Contains flashing lights';
const note=make('p',{textContent:'The visualizer has flashing lights.'});note.style.cssText='font-size:15px;margin-top:10px;color:#d9c6d2';$('keys').after(note);
flat.onclick=deep.onclick=dive.onclick=()=>{look(1.5);wake()};box.onpointermove=wake;
deep.after(dive);addEventListener('resize',size);addEventListener('keydown',e=>{if(!isOpen()||back)return;wake();if(e.key==='Escape')close()});
for(const e of['play','pause','loadedmetadata'])media.addEventListener(e,sync); let back=false, load=0, slow=16, tick=0, began=0; function plug(){if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();src=ctx.createMediaElementSource(media);src.connect(ctx.destination);ear=ctx.createAnalyser();ear.fftSize=1024;ear.smoothingTimeConstant=.6;src.connect(ear)}ctx.resume()} function due(ms){const gap=ms-tick;tick=ms;if(gap<250)slow+=(gap-slow)*.03;if(slow>28&&ms-began>2500&&load<2){load++;slow=16;began=ms;size()}return ms-last>=[26,44,90][load]} // Swarm paints this one onto its arena floor. It hears the song, but Swarm says when to draw and when to change
// Looks that came out too dark, too white, flat, strobing or slow when every one was measured with a real song
const SKIP=new Set('01b4 04a4 054l 06ef 07gg 09em 0ooj 1ebl 228g 28ai 2llq 37aa 3afv 3i1n 3m0b 4dh7 4egz 4zfz 5j6v 5kr1 5kxt 626x 65j9 6hax 6upb 73ko 7cd9 7em0 7vgd 81cl 867d 89my 89xe 8cbf 8ekp 8on1 9c4d 9i4e 9lwz 9mlf 9rmn 9xj4 a35w aka2 aoui aow5 aq4d bb7f bi4m btzw c312 c3ny cep7 d03q d29c d6j7 dc8e dhpi dk9q drxw du4b dyfu e9dw ecrx ezyu f8c4 gdx3 gmdm gqvb hgiv hpf0 hrsn hxaj i4on iod2 j0xj jq50 jxqt kksi knue kqtc krk1 kwjs kz2z l9xh lnjz lpdd lyfr mf3g mhii mmhp mtjv mwxv n378 nis1 nqwo ntc6 ok9x opsy osfw p1w9 pjal q1pw q791 qa53 qix3 qphz s2ms s5we sjpq sym1 tm90 tr6n ttow u31b u3n1 umyp uxvk vocn vqyx w7zx wcqs whzl wqry wrv6 x84s xcv9 xf10 xi0n xmhc xo5x xrxr xuvr ysnz yuhn yvwt ywxt zccj'.split(' ')), tag=n=>{let v=7;for(let i=0;i<n.length;i++)v=(Math.imul(v,31)+n.charCodeAt(i))>>>0;return(v%1679616).toString(36).padStart(4,'0')};
async function floor(w,h){plug();await libs();const c=make('canvas',{width:w,height:h}), eye=make('canvas',{width:8,height:8}).getContext('2d',{willReadFrequently:true});if(!c.getContext('webgl2'))throw 0;
const v=lib('butterchurn').createVisualizer(ctx,c,{width:w,height:h,pixelRatio:1,textureRatio:1});v.connectAudio(src);
return{canvas:c,size(a,b){if(c.width===a&&c.height===b)return;c.width=a;c.height=b;v.setRendererSize(a,b)},look(blend=0,key=''){let n;if(key){let m=2;const h=s=>{let v=7;for(let i=0;i<s.length;i++)v=Math.imul(v^s.charCodeAt(i),16777619)>>>0;return(v>>>4)/268435456};for(const x of names){if(SKIP.has(tag(x)))continue;const q=h(key+x);if(q<m){m=q;n=x}}}else do n=names[any(names.length)];while(SKIP.has(tag(n))||n===was);was=n;v.loadPreset(looks[n],blend)},draw(){v.render()},
// How bright the picture is, 0 to 1. Only right after draw
glow(){eye.drawImage(c,0,0,8,8);const d=eye.getImageData(0,0,8,8).data;let s=0;for(let i=0;i<256;i+=4)s+=Math.max(d[i],d[i+1],d[i+2]);return s/64/255}}}
let was='';
window.visuals={floor,lag:()=>ctx?Math.min(.5,ctx.outputLatency||ctx.baseLatency||0):0,next:()=>use((type+1)%TYPES).catch(()=>{}),async start(){if(loading)throw 0;loading=back=true;try{plug();await surprise();box.classList.add('open','back');size();cancelAnimationFrame(frame);slow=16;began=performance.now();frame=requestAnimationFrame(draw)}catch(e){back=false;throw e}finally{loading=false}},stop(){if(!back)return;back=false;cancelAnimationFrame(frame);clearTimeout(idle);box.classList.remove('open','back')}};
}
