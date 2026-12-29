// Turns a song into a fight. The same song always gives the same fight, so it can be learned.
// Every song spends the same amount of trouble per second. The song decides what comes, when and from where
const {min,max,floor,round,abs,hypot,exp,log2,sqrt,PI}=Math, clamp=(v,a=0,b=1)=>max(a,min(b,v));
export const dice=s=>{s=(s>>>0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const mean=a=>a.reduce((x,y)=>x+y,0)/(a.length||1), mix=(...n)=>{let h=2166136261;for(const v of n)h=Math.imul(h^(v|0),16777619);return h>>>0};

// ---- Finding the parts of the song: where it changes, and which parts come back ----
export function parts(song,unit){
const F=song.feel, V=song.vol, B=song.beats, N=floor(B.length/unit);
if(!F||N<12)return [{from:0,to:B.length,label:0,e:0,kind:'verse'}];
const D=F[0].length, X=[], vol=[];
for(let i=0;i<N;i++){const v=new Float32Array(D);let l=0;for(let j=0;j<unit;j++){const f=F[i*unit+j];for(let k=0;k<D;k++)v[k]+=f[k]/unit;l+=V[i*unit+j]/unit}X.push(v);vol.push(l)}
for(let k=0;k<D;k++){let m=0,s=0;for(const x of X)m+=x[k]/N;for(const x of X)s+=(x[k]-m)**2/N;s=sqrt(s)||1;for(const x of X)x[k]=(x[k]-m)/s}
const vm=mean(vol), vs=sqrt(mean(vol.map(v=>(v-vm)**2)))||1, z=vol.map(v=>(v-vm)/vs);
const far=(a,b)=>{let s=0;for(let k=0;k<D;k++)s+=(a[k]-b[k])**2;return s/D};
const avg=(a,b)=>{const o=new Float32Array(D);for(let i=a;i<b;i++)for(let k=0;k<D;k++)o[k]+=X[i][k]/(b-a);return o};
// How different the next stretch is from the last one, at every point
const w=6, nov=X.map((_,i)=>{if(i<4||i>N-4)return 0;const a=max(0,i-w),b=min(N,i+w);return far(avg(a,i),avg(i,b))+.5*abs(mean(z.slice(a,i))-mean(z.slice(i,b)))});
const cuts=[0], LEAST=8, MOST=26, order=nov.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]), bar=mean(nov)*1.15;
for(const[v,i]of order){if(v<bar)break;if(i>=LEAST&&i<=N-LEAST&&cuts.every(c=>abs(c-i)>=LEAST))cuts.push(i)}
cuts.sort((a,b)=>a-b);cuts.push(N);
for(let j=0;j+1<cuts.length;j++)if(cuts[j+1]-cuts[j]>MOST){let at=-1,m=-1;for(let i=cuts[j]+LEAST;i<=cuts[j+1]-LEAST;i++){const v=nov[i]+.02*(1-abs((i-cuts[j])/(cuts[j+1]-cuts[j])-.5));if(v>m){m=v;at=i}}cuts.splice(j+1,0,at);j--}
const P=[];for(let j=0;j+1<cuts.length;j++)P.push({a:cuts[j],b:cuts[j+1],f:avg(cuts[j],cuts[j+1]),e:mean(z.slice(cuts[j],cuts[j+1]))});
// Parts that sound alike get the same label
let G=P.map((_,i)=>[i]);const size=g=>g.reduce((a,i)=>a+P[i].b-P[i].a,0), heart=g=>{const o=new Float32Array(D+1),n=size(g);for(const i of g){const q=(P[i].b-P[i].a)/n;for(let k=0;k<D;k++)o[k]+=P[i].f[k]*q;o[D]+=P[i].e*q}return o};
// Big groups cost more to join, so no single part swallows the song
const apart=(g,h)=>{const a=heart(g),b=heart(h),x=size(g),y=size(h);return x*y/(x+y)*(far(a,b)+.5*(a[D]-b[D])**2)}, want=clamp(round(P.length*.45),3,6);
while(G.length>min(want,P.length)){let m=1e9,at=[0,1];for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++){const d=apart(G[i],G[j]);if(d<m){m=d;at=[i,j]}}G[at[0]].push(...G[at[1]]);G.splice(at[1],1)}
G.forEach(g=>g.sort((a,b)=>a-b));G.sort((a,b)=>a[0]-b[0]);G.forEach((g,l)=>g.forEach(i=>P[i].label=l));
// The chorus is the loud part that keeps coming back
const loud=G.map(g=>heart(g)[D]+(g.length>1?.5:-.2)-(g[0]===0?.3:0)-(size(g)>N*.42?.5:0)), chorus=loud.indexOf(max(...loud));
P.forEach((p,i)=>{p.kind=p.label===chorus&&(i>0||G[chorus].length<2)?'chorus':p.e<-.65||i===0&&p.e<-.1?'quiet':'verse'});
return P.map((p,i)=>({from:p.a*unit,to:i===P.length-1?B.length:p.b*unit,label:p.label,e:p.e,kind:p.kind}))}

// How a group comes in, and how to say so
export const SHAPES={ring:'They surround you',sides:'From both sides',corners:'From every corner',wall:'A wall is coming',spiral:'They spiral in',cross:'From all four sides',pack:'One big pack',stream:'One after another',scatter:''};
const SWARMS=['thud','hats','vibrato','wob','throb','static','snap'];

export function compose(song,{K,names,level=0,len=0}){
const B=song.beats, last=B.length-1, L=[.61,.87,1.09][level], gap=i=>clamp((B[i+1]??B[i]+.5)-B[i],.2,1.3);
// Count in steps of about 1.4 seconds, so fast and slow songs keep the same pace
const typical=(B[last]-B[0])/max(1,last), unit=2**clamp(round(log2(1.4/typical)),0,3), S=parts(song,unit);
const seed=mix(B.length,round(B[last]*100),round((B[floor(last/2)]||0)*1000)), big=['ring','sides','corners','cross','spiral','wall'], small=['pack','sides','stream','corners','stream','pack'];
const roll=dice(seed), shuffle=a=>{a=[...a];for(let i=a.length;i-->1;){const j=floor(roll()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const bigs=shuffle(big), smalls=shuffle(small), sig={};let nb=0,ns=0;
for(const s of S){if(!sig[s.label])sig[s.label]={shape:s.kind==='chorus'?bigs[nb++%6]:S.every(q=>q.label!==s.label||q.kind==='quiet')?'scatter':smalls[ns++%6],turn:floor(roll()*4),z:mix(seed,s.label+1),script:null};s.sig=sig[s.label];s.t=B[s.from]}
// The drop is the biggest jump from quiet to loud. It gets the biggest shape
const dropAt=song.drop>0&&song.drop<(len||B[last])*.85?S.reduce((m,s,i)=>i&&abs(s.t-song.drop)<abs((m?.t??1e9)-song.drop)?s:m,null):null;if(dropAt&&abs(dropAt.t-song.drop)<6){dropAt.drop=true;song.drop=dropAt.t;dropAt.kind='chorus';dropAt.sig={shape:bigs[nb++%6],turn:floor(roll()*4),z:mix(seed,77),script:null}}
// Bosses arrive where the song changes, close to every 80 seconds
const bosses=[];let due=78;const end=len||B[last];while(due<end-24){let b=null;for(const s of S)if(abs(s.t-due)<15&&s.t<end-24&&(!b||abs(s.t-due)-(s.kind==='chorus'?6:0)<abs(b.t-due)-(b.kind==='chorus'?6:0)))b=s;const t=b?b.t:B[B.findIndex(x=>x>=due)]??due;bosses.push(t);due=t+82}
const heavy={quiet:.8,verse:1,chorus:1.2}, whole=S.reduce((a,s)=>a+(B[min(last,s.to)]-s.t),0)||1, even=S.reduce((a,s)=>a+heavy[s.kind]*(B[min(last,s.to)]-s.t),0)/whole;
const events=[], cues=[], met=new Set();let purse=3;
const open=t=>names.filter(k=>K[k][8]<=t);
const add=(i,k,n,shape,turn,z,x={})=>{const d=K[k];purse-=n*d[5];met.add(k);events.push({t:B[i],i,k,n,d:d[5],shape,turn:((turn%4)+4)%4,z,...x})};
S.forEach((s,si)=>{const next=S[si+1], loudNext=next&&(next.kind==='chorus'&&s.kind!=='chorus'||next.drop), G=s.sig, r=dice(mix(G.z,7)), first=!G.script, script=G.script||(G.script=[]);
const steps=max(1,floor((s.to-s.from)/unit)), swell=loudNext&&steps>=8?4:0;
if(s.kind==='chorus'&&S[si-1]?.kind!=='chorus'||s.drop)if(s.t>6)cues.push({t:B[max(0,s.from-2*unit)],at:s.t,kind:s.drop?'drop':'chorus',shape:G.shape,turn:G.turn});
for(let j=0;j<steps;j++){const i=s.from+j*unit, t=B[i];if(t==null||t>end-2)break;for(let q=0;q<unit;q++)purse+=(2+min(22,B[min(last,i+q)]*.085))*L*(heavy[s.kind]/even)*gap(min(last,i+q));purse=min(40+t*.3,purse);
if(t<.6)continue;const O=open(t), fresh=O.find(k=>!met.has(k)), left=steps-j;
// Build-up: single file, faster and faster, until the big part lands
if(swell&&left<=4){const every=max(1,unit>>(4-left>1?1:0));for(let q=0,c=0;q<unit;q+=every,c++){const k=t>9&&(left+c)%2?'hats':'thud';if(purse>1)add(min(last,i+q),k,k==='hats'?4:2,'stream',G.turn+left+c,mix(G.z,j,q))}continue}
if(fresh){const d=K[fresh];add(i,fresh,fresh==='flam'?2:max(1,d[7][0]),fresh==='roll'?'wall':'pack',floor(r()*4),mix(seed,j,99));continue}
// The first time a part plays, its moves are written down. When it comes back, so do they
let m=script[j%16];
if(!m){const beat=j%4, lead=beat===0, fam=song.fam?.[i]??1, pool=lead&&s.kind==='chorus'?O.filter(k=>SWARMS.includes(k)):O;
const w=pool.map(k=>(K[k][0]===fam?3.2:1)*(s.kind==='quiet'&&K[k][4]>8?.4:1)*(k==='roll'?.8:1));let p=r()*w.reduce((a,b)=>a+b,0);const k=lead&&G.lead&&s.kind==='chorus'?G.lead:pool.find((_,x)=>(p-=w[x])<=0)||'thud';if(lead&&s.kind==='chorus')G.lead=k;
m=script[j%16]={k,rest:s.kind==='quiet'&&beat%2===1||s.kind==='verse'&&beat===3&&r()<.5,shape:lead?G.shape:s.kind==='chorus'?['pack','corners','stream'][beat-1]:r()<.45?G.shape:['pack','scatter','corners'][floor(r()*3)],turn:G.turn+(j>>2)+(lead?0:beat),part:.55+.45*r()}}
if(m.rest)continue;
let k=O.includes(m.k)?m.k:'thud';if(k==='sub'&&events.some(e=>e.k==='sub'&&t-e.t<14))k='wob';
const lead=j%4===0, d=K[k], [lo,hi]=d[7], most=hi+(hi>3?floor(t/80):0)+(lead&&s.kind==='chorus'?round(hi*.4):0), n=k==='flam'?2:min(most,clamp(round(purse/d[5]*(lead?.9:m.part)),lo,most));
if(purse>=lo*d[5]*.8)add(i,k,n,k==='roll'?'wall':m.shape,m.turn,mix(G.z,j%16),lead&&s.kind==='chorus'?{big:true}:{});
// Anything left over comes along as an escort
for(let g=0;g<5&&purse>(s.kind==='quiet'?14:6);g++){const rr=dice(mix(G.z,j%16,g+3)), E=O.filter(k=>K[k][5]*K[k][7][0]<=purse+2&&k!=='sub'), e=E[floor(rr()*E.length)]||'hats', q=K[e], m2=q[7][1]+(q[7][1]>3?floor(t/80):0);add(i,e,e==='flam'?2:min(m2,max(q[7][0],round(purse/q[5]*.7))),e==='roll'?'wall':['pack','corners','scatter','sides'][floor(rr()*4)],G.turn+g+1,mix(G.z,j%16,g))}}});
events.sort((a,b)=>a.t-b.t);
for(const t of bosses)cues.push({t:t-3,at:t,kind:'boss'});cues.sort((a,b)=>a.t-b.t);
const clear=cues.filter(c=>c.kind==='boss'||!cues.some(o=>o.kind==='boss'&&abs(o.at-c.at)<5));
return{events,sections:S.map(s=>({t:s.t,label:s.label,kind:s.kind,drop:!!s.drop,shape:s.sig.shape})),cues:clear,bosses,unit}}
