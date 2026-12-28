// The "Save for offline" button. sw.js does the playing when there's no signal
if('serviceWorker'in navigator&&'caches'in window){
const CDN='https://cdn.jsdelivr.net/npm/', LIBS=['three@0.180.0/build/three.module.min.js','three@0.180.0/build/three.core.min.js','butterchurn@2.6.7/lib/butterchurn.min.js',...['','Extra','Extra2','MD1'].map(x=>'butterchurn-presets@2.4.7/lib/butterchurnPresets'+x+'.min.js')].map(x=>CDN+x);
const el=(t,p)=>Object.assign(document.createElement(t),p), full=u=>new URL(u,location).href;
document.head.append(el('style',{textContent:`#off{flex:1 1 100%;order:9;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center}
#off button{min-height:48px;padding:8px 16px;border-radius:6px;background:var(--ink);color:#fff;font-weight:700}#off .quiet{background:none;color:var(--ink);padding:8px 0;font-weight:500;text-decoration:underline;text-underline-offset:4px}#off [hidden]{display:none}`}));
const box=el('div',{id:'off'}), save=el('button',{type:'button'}), drop=el('button',{type:'button',className:'quiet',textContent:'Remove saved songs'}), say=el('p',{});
say.setAttribute('role','status');box.append(save,drop,say);document.getElementById('top').append(box);box.hidden=true;box.style.display='none';
let songs=[], stop=null;
const ready=navigator.serviceWorker.register('sw.js').catch(()=>null);
// Songs not on this device yet, or replaced by a new version since
async function missing(){const c=await caches.open('songs'), have=new Map((await c.keys()).map(r=>[r.url,r])), out=[];
for(const s of songs){const r=have.get(full(s.u));if(!r){out.push(s);continue}if(s.b){const n=+(await c.match(r,{ignoreVary:true})).headers.get('content-length');if(n&&n!==s.b)out.push(s)}}
return{out,kept:have.size}}
async function show(){const{out,kept}=await missing(), mb=Math.round(out.reduce((t,s)=>t+(s.b||0),0)/1e6);
box.style.display=songs.length?'':'none';drop.hidden=!kept;
save.hidden=!out.length||!navigator.onLine;save.textContent=(out.length===songs.length?'Save all songs for offline':`Save ${out.length} more ${out.length===1?'song':'songs'} for offline`)+(mb?` (${mb} MB)`:'');
if(!out.length)say.textContent=`All ${songs.length} songs are saved on this device.`;return out}
async function extras(){const c=await caches.open('shell');
await Promise.allSettled(LIBS.map(async u=>await c.match(u,{ignoreVary:true})||c.add(u)));
try{const css=document.querySelector('link[href*="fonts.googleapis"]').href, r=await fetch(css,{mode:'cors'}), t=await r.clone().text();await c.put(css,r);await Promise.allSettled([...t.matchAll(/url\((https:[^)]+)\)/g)].map(m=>c.add(m[1])))}catch{}}
save.onclick=async()=>{
if(stop){stop.abort();return}
stop=new AbortController();const out=(await missing()).out, c=await caches.open('songs');let n=0, bad=0, full0=false;save.textContent='Stop';drop.hidden=true;say.textContent='Getting ready…';
try{navigator.storage?.persist?.().catch(()=>{});if(!await ready)throw 0;await navigator.serviceWorker.ready;await extras();
for(const s of out){if(stop.signal.aborted)break;say.textContent=`Saving ${n+bad+1} of ${out.length}: ${s.t}`;
try{const r=await fetch(s.u,{signal:stop.signal,cache:'reload'});if(!r.ok)throw 0;await c.put(full(s.u),r);n++}catch(x){if(stop.signal.aborted)break;if(x.name==='QuotaExceededError'){full0=true;break}bad++}}
}catch{bad=out.length}
const quit=stop.signal.aborted;stop=null;const left=await show();
if(full0)say.textContent=`This device ran out of space. ${n} ${n===1?'song was':'songs were'} saved.`;
else if(quit)say.textContent='Stopped. The songs saved so far will play offline.';
else if(left.length)say.textContent=`${left.length} ${left.length===1?'song':'songs'} didn’t save. Check your connection and try again.`};
drop.onclick=async()=>{await caches.delete('songs');await show();say.textContent='Saved songs removed from this device.'};
const start=()=>{songs=window.tapes||[];show()};
addEventListener('tapes',start);if(window.tapes)start();
for(const e of['online','offline'])addEventListener(e,()=>{if(!stop)show()});
}
