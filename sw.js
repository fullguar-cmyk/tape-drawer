// Lets the site open and play saved songs with no signal
const SHELL='shell', SONGS='songs', HOME=new URL('./',self.location).href;
const FILES=['./','remote.js','viz.js','worlds.js','fractal.js','offline.js','games.js','arcade.js','stage.js','swarm.js','plan.js','sea.js','realms.js','atlas.js','kit.js','moves.js','w1.js','w2.js','w3.js','w4.js','swarmfx.js','manifest.webmanifest','icon.svg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(SHELL).then(c=>Promise.allSettled(FILES.map(f=>c.add(new Request(f,{cache:'reload'}))))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// Players ask for songs in pieces, so cut the piece out of the saved copy
async function song(req){
const hit=await (await caches.open(SONGS)).match(req.url,{ignoreVary:true});
if(!hit)return fetch(req);
const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range')||'');if(!range)return hit;
const all=await hit.blob(), n=all.size, tail=!range[1];
const from=tail?Math.max(0,n-range[2]):+range[1], to=tail||!range[2]?n-1:Math.min(+range[2],n-1);
if(from>=n)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
return new Response(all.slice(from,to+1),{status:206,headers:{'Content-Type':hit.headers.get('content-type')||'audio/mpeg','Content-Range':`bytes ${from}-${to}/${n}`,'Content-Length':to-from+1,'Accept-Ranges':'bytes'}})}
// The site's own files: newest first, saved copy when there's no signal
async function own(req){
const c=await caches.open(SHELL), key=req.url.split(/[?#]/)[0];
try{const r=await fetch(req);if(r.ok)c.put(key,r.clone());return r}
catch(x){const hit=await c.match(key,{ignoreVary:true})||req.mode==='navigate'&&await c.match(HOME,{ignoreVary:true});if(hit)return hit;throw x}}
async function library(req){return await (await caches.open(SHELL)).match(req.url,{ignoreVary:true})||fetch(req)}
self.addEventListener('fetch',e=>{
const r=e.request, u=new URL(r.url);if(r.method!=='GET')return;
if(u.origin===location.origin&&/\.(mp3|m4a|mp4|m4v|mov|webm|wav|ogg|aac|flac)$/i.test(u.pathname))e.respondWith(song(r));
else if(r.url.startsWith(HOME))e.respondWith(own(r));
else if(/^(cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com)$/.test(u.hostname))e.respondWith(library(r))});
