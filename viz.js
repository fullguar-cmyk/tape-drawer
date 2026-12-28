// Full-screen visualizer: Butterchurn (MilkDrop for the web, MIT licence) by Jordan Berg
{
const LIBS=['butterchurn@2.6.7/lib/butterchurn.min.js','butterchurn-presets@2.4.7/lib/butterchurnPresets.min.js'];
const media=document.querySelector('video,audio'), make=(t,p)=>Object.assign(document.createElement(t),p);
const style=make('style',{textContent:`#viz{position:fixed;inset:0;z-index:20;background:#000;color:#fff;display:none}#viz.open{display:block}
#viz canvas{width:100%;height:100%;display:block}
#viz div{position:absolute;left:0;right:0;bottom:0;padding:40px 16px max(16px,env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:linear-gradient(#0000,#000c);transition:opacity .4s}
#viz.idle div{opacity:0}#viz.idle{cursor:none}#viz div:focus-within{opacity:1}
#viz p{flex:1 1 100%;margin:0;font-weight:700;font-size:20px;text-shadow:0 1px 6px #000}
#viz button{height:48px;padding:0 16px;border:0;border-radius:6px;background:#fff;color:#22131f;font:inherit;font-weight:700;cursor:pointer}`});
const box=make('section',{id:'viz'}), canvas=make('canvas',{}), bar=make('div',{}), label=make('p',{});
box.setAttribute('aria-label','Visualizer');
const btn=(t,f)=>{const b=make('button',{textContent:t,type:'button'});b.onclick=e=>{e.stopPropagation();f()};return b};
const playB=btn('Pause',()=>media.paused?media.play():media.pause());
bar.append(label,playB,btn('Next song',()=>document.getElementById('next').click()),btn('New look',()=>look(1.5)),btn('Full screen',()=>document.fullscreenElement?document.exitFullscreen():box.requestFullscreen?.().catch(()=>{})),btn('Close',()=>close()));
box.append(canvas,bar);document.head.append(style);document.body.append(box);
const open=btn('Visualizer',show);document.getElementById('keys').append(open);
let ctx, viz, looks, names, frame, idle, lookTimer, loading;
const script=s=>new Promise((ok,no)=>document.head.append(make('script',{src:'https://cdn.jsdelivr.net/npm/'+s,onload:ok,onerror:no})));
const lib=n=>window[n].default||window[n];
const size=()=>{if(!viz)return;const k=Math.min(devicePixelRatio||1,1600/Math.max(innerWidth,innerHeight));canvas.width=innerWidth*k;canvas.height=innerHeight*k;viz.setRendererSize(canvas.width,canvas.height)};
function look(blend){if(!viz)return;viz.loadPreset(looks[names[Math.floor(Math.random()*names.length)]],blend);clearTimeout(lookTimer);lookTimer=setTimeout(()=>look(3),25000)}
const wake=()=>{box.classList.remove('idle');clearTimeout(idle);idle=setTimeout(()=>box.classList.add('idle'),4000)};
const sync=()=>{playB.textContent=media.paused?'Play':'Pause';label.textContent=document.getElementById('now').textContent;if(ctx&&!media.paused)ctx.resume()};
const draw=()=>{viz.render();frame=requestAnimationFrame(draw)};
async function show(){
  if(loading)return;loading=true;open.textContent='Loading…';const msg=document.getElementById('msg');msg.textContent='';
  try{
    if(!window.butterchurn)await script(LIBS[0]);if(!window.butterchurnPresets)await script(LIBS[1]);
    if(!canvas.getContext('webgl2'))throw 0;
    if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();const src=ctx.createMediaElementSource(media);src.connect(ctx.destination);
      looks=lib('butterchurnPresets').getPresets();names=Object.keys(looks);
      viz=lib('butterchurn').createVisualizer(ctx,canvas,{width:800,height:600});viz.connectAudio(src)}
    ctx.resume();box.classList.add('open');document.body.style.overflow='hidden';size();look(0);cancelAnimationFrame(frame);draw();
    if(media.paused)media.play().catch(()=>{});sync();wake();playB.focus({preventScroll:true});playB.blur();
  }catch{msg.textContent='The visualizer couldn’t start in this browser. The songs still play as usual.'}
  open.textContent='Visualizer';loading=false;more()} async function more(){if(more.done||!looks)return;more.done=1;for(const g of['butterchurnPresetsExtra','butterchurnPresetsExtra2','butterchurnPresetsMD1'])try{await script('butterchurn-presets@2.4.7/lib/'+g+'.min.js');Object.assign(looks,lib(g).getPresets());names=Object.keys(looks)}catch{}}
function close(){cancelAnimationFrame(frame);clearTimeout(lookTimer);clearTimeout(idle);box.classList.remove('open');document.body.style.overflow='';if(document.fullscreenElement)document.exitFullscreen();open.focus()}
open.title='Contains flashing lights';
const note=make('p',{textContent:'The visualizer has flashing lights.'});note.style.cssText='font-size:15px;margin-top:10px;color:#d9c6d2';document.getElementById('keys').after(note);
canvas.onclick=()=>{look(1.5);wake()};box.onpointermove=wake;
addEventListener('resize',size);addEventListener('keydown',e=>{if(!box.classList.contains('open'))return;wake();if(e.key==='Escape')close()});
for(const e of['play','pause','loadedmetadata'])media.addEventListener(e,sync);
}
