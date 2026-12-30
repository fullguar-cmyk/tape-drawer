// Finds the beat of a song and the sounds that stand out, on the device. Used by the games and the Mandelbrot visualizer
{
const RATE=22050, HOP=256, FFT=1024;
const cos=new Float32Array(FFT/2), sin=new Float32Array(FFT/2), han=new Float32Array(FFT), rev=new Uint16Array(FFT);
for(let i=0;i<FFT;i++){if(i<FFT/2){cos[i]=Math.cos(2*Math.PI*i/FFT);sin[i]=Math.sin(2*Math.PI*i/FFT)}han[i]=.5-.5*Math.cos(2*Math.PI*i/FFT);for(let b=0;b<10;b++)if(i>>b&1)rev[i]|=1<<9-b}
function fft(r,m){for(let i=0;i<FFT;i++){const j=rev[i];if(j>i){let q=r[i];r[i]=r[j];r[j]=q;q=m[i];m[i]=m[j];m[j]=q}}
for(let n=2;n<=FFT;n*=2)for(let h=n/2,s=FFT/n,i=0;i<FFT;i+=n)for(let j=0,k=0;j<h;j++,k+=s){const a=i+j,b=a+h,x=r[b]*cos[k]+m[b]*sin[k],y=m[b]*cos[k]-r[b]*sin[k];r[b]=r[a]-x;m[b]=m[a]-y;r[a]+=x;m[a]+=y}}
const rest=n=>new Promise(f=>n<40&&!document.hidden?requestAnimationFrame(f):setTimeout(f));
const heard=new Map();window.beats=url=>listen(url,()=>{},7);window.listenTo=(url,say)=>listen(url,say);
async function listen(url,say,slice=40){
if(heard.has(url))return heard.get(url);
const r=await fetch(url);if(!r.ok)throw 0;const raw=await r.arrayBuffer(), au=await new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,RATE).decodeAudioData(raw);
const a=au.getChannelData(0), b=au.numberOfChannels>1?au.getChannelData(1):a, n=Math.floor((a.length-FFT)/HOP);if(n<400)throw 0;
const BINS=400, edge=[7,30,120,BINS], flux=[0,1,2,3].map(()=>new Float32Array(n)), tone=new Float32Array(n), loud=new Float32Array(n), old=[0,1,2,3].map(()=>new Float32Array(BINS)), re=new Float32Array(FFT), im=new Float32Array(FFT);
// What each moment sounds like: 14 tone bands and the 12 notes of the scale. The plan uses it to tell the parts of a song apart
const DIM=26, feel=new Float32Array(n*DIM), band=new Uint8Array(BINS), note=new Int8Array(BINS).fill(-1);for(let k=1;k<BINS;k++){band[k]=Math.min(13,Math.floor(Math.log2(k)*1.65));const f=k*RATE/FFT;if(f>190&&f<2200)note[k]=((Math.round(12*Math.log2(f/440))%12)+12)%12}
const row=(i,mag)=>{const now=old[i&3], was=old[(i+2)&3];let part=0,sum=0,at=0,all=0;
for(let k=1;k<BINS;k++){if(k>=edge[part])part++;const m=mag(k);all+=m;feel[i*DIM+band[k]]+=m;if(note[k]>=0)feel[i*DIM+14+note[k]]+=m;const v=Math.log1p(m*.4), d=v-was[k];if(d>0){flux[part][i]+=d;sum+=d;at+=d*Math.log2(k)}now[k]=v}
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
const each=[], vol=[];for(let j=0;j<beats.length;j++){const a=beats[j], b=Math.max(a+1,Math.min(n,beats[j+1]??a+per)), v=new Float32Array(DIM);let l=0;for(let i=a;i<b;i++){l+=loud[i];for(let k=0;k<DIM;k++)v[k]+=feel[i*DIM+k]}
let top=1e-6;for(let k=14;k<DIM;k++)top=Math.max(top,v[k]);for(let k=0;k<14;k++)v[k]=Math.log1p(v[k]/(b-a));for(let k=14;k<DIM;k++)v[k]/=top;each.push(v);vol.push(Math.log1p(l/(b-a)))}
const out={feel:each,vol,slots,beats:beats.map(x=>(x*HOP+FFT*.5)/RATE),bars,step:8/FPS,bpm:FPS*60/per};heard.set(url,out);return out}
document.body.append(Object.assign(document.createElement('script'),{src:'arcade.js?v=5'}));
}
