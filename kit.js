// What the song worlds in w1.js to w4.js are built with
import {TAU,PI,gon,bar,both,tall,moon,HEAD,FRONT,EDGE} from './realms.js?v=4';
export {TAU,PI,gon,bar,both,tall,moon};
const {sin,cos}=Math, hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
export const disc=(x,y,r,n=14)=>gon(n,r,0,r,x,y), at=(p,x,y,s=1,a=0)=>p.map(([u,v])=>[x+(u*cos(a)-v*sin(a))*s,y+(u*sin(a)+v*cos(a))*s]);
export const star=(n,r,r2,x=0,y=0,a=PI/2)=>gon(n*2,r,a,r2,x,y), spin=(n,k,p,a=0)=>Array.from({length:n},(_,i)=>[typeof k==='number'?k:k[i%k.length],at(p,0,0,1,a+i*TAU/n)]);
export const heart=(x=0,y=0,s=1)=>at(tall([[0,.55],[.35,.95],[.8,.95],[1.05,.6],[.95,.1],[.5,-.45],[0,-.95]]),x,y,s), drop=(x=0,y=0,s=1,a=0)=>at(both([[1.3,0],[.4,.42],[-.1,.6],[-.6,.5],[-.85,.2]]),x,y,s,a), leaf=(x,y,s=1,a=0)=>at(both([[1,0],[.45,.3],[-.2,.36],[-.8,.15],[-1,0]]),x,y,s,a);
export const wing=(s,k)=>[k,[[.35,.1*s],[.5,.75*s],[-.1,1.35*s],[-.35,1*s],[-.7,1.05*s],[-.7,.65*s],[-1.05,.55*s],[-.6,.1*s]]], eyes=(y,x,r=.12)=>[[3,disc(-x,y,r,7)],[3,disc(x,y,r,7)]];
export const O=0,A=2,B=3,C=4;
const TOOLS=`float Fi(float d){return 1.-smoothstep(-.06,.06,d);}float Ou(float d,float w){return 1.-smoothstep(w,w+.12,abs(d));}
float sg(vec2 p,vec2 q,vec2 e){vec2 u=p-q;e-=q;return length(u-e*clamp(dot(u,e)/dot(e,e),0.,1.));}
float bx(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float hb(vec2 i,float k){return hs(i+mod(k,61.)*1.7+.5);}
`;
// f paints the floor: c is the picture and L is how much the music lights up the grid lines there. The lines themselves never move
export const world=o=>{const l=`vec3(${hex(o.a).map(x=>x.toFixed(3))})`, r={name:o.n,a:o.a,b:o.b,paper:o.p||[1,.95,.85],ink:o.i||[.08,.04,.08],ship:o.s,mats:o.m,up:new Set(),kinds:{},swap:{},NAMES:{},COLORS:o.c||{},WORDS:{side:[o.boss,'Break the ring, then hit the middle'],won:[o.won,'You earned a bomb'],drop:['The drop','Every note comes to you']},shapes:{ship:o.S.ship,flag:o.S.flag},top:HEAD+TOOLS+(o.top||''),
end:FRONT+`c=vec3(0.);float L=0.,P=exp(-bp*3.5),K=tock(),R=length(g),Q=atan(g.y,g.x),S=min(hf.x,hf.y);{
${o.f}
}
c*=mix(.6,1.,clear);c+=${l}*(a*(.075+n*.09+L*.20)+b*(.14+n*.08+L*.28+beat*.10));c+=mix(${l}*.15,mix(${l},vec3(1.),.2)*.8,V)*V*V*.22;c+=mix(${l},vec3(1.),.45)*(a*.7+b*.9+.05)*hh*.9;c+=D*(.38+a*.45);
`+EDGE(`mix(${l},vec3(1.),.15)`,'(c*.32*exp(-max(0.,out_)*.16))')};
o.foes.forEach(([base,mv,pose,col,size,v,name,tip,snd],i)=>{const k=o.id+(i+1);r.swap[base]=k;r.kinds[k]={base,mv,pose,col:hex(col),size,v,snd};r.NAMES[k]=[name,tip];r.shapes[k]=o.S[i?'y':'x'];if(pose==='up')r.up.add(k)});return[o.id,r]};
