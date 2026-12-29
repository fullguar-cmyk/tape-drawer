// The sea chart: a skin for Swarm. It only changes how things look and what they're called. Moves, patterns and difficulty live in swarm.js and plan.js
const TAU=Math.PI*2, {sin,cos}=Math;
const gon=(n,r=1,a=0,r2=r,x=0,y=0)=>Array.from({length:n},(_,i)=>{const q=a+i*TAU/n, R=i%2?r2:r;return[x+cos(q)*R,y+sin(q)*R]});
const bar=(x,y,w,h)=>[[x+w,y+h],[x-w,y+h],[x-w,y-h],[x+w,y-h]];
// Paints: 0 the creature's own color, 2 cream, 3 wood, 4 ink. Everything gets an ink outline. All face right
const OWN=0, CREAM=2, WOOD=3, INK=4;
const both=p=>[...p,...p.filter(q=>q[1]).reverse().map(([x,y])=>[x,-y])];
const hull=(l,w,x=0)=>both([[x+l,0],[x+l*.62,w*.62],[x+l*.1,w],[x-l*.7,w*.86],[x-l,w*.55]]);
const sail=(x,w,b=.3,t=.2)=>[[x,w],[x+b*.75,w*.5],[x+b,0],[x+b*.75,-w*.5],[x,-w],[x-t,-w*.9],[x-t*.9,0],[x-t,w*.9]];
const oars=(xs,a,b)=>xs.flatMap(x=>[[WOOD,bar(x,(a+b)/2,.07,(b-a)/2)],[WOOD,bar(x,-(a+b)/2,.07,(b-a)/2)]]);
export const SHAPES={
ship:[[WOOD,hull(1.55,.62)],[CREAM,sail(-.95,.72,.28)],[CREAM,sail(-.2,1.05,.38)],[CREAM,sail(.62,.74,.28)],[OWN,bar(-.06,0,.07,.42)],[OWN,bar(-.02,0,.16,.09)]],
thud:[...oars([-.35,.25],.45,1.1),[WOOD,hull(1.15,.55)],[OWN,hull(.8,.32)]],
snap:[...oars([-.7,-.25,.2],.3,.85),[WOOD,hull(1.05,.4,-.2)],[OWN,[[1.6,0],[.55,.34],[.55,-.34]]],[OWN,bar(-.35,0,.3,.2)]],
flam:[[WOOD,hull(1,.5)],[OWN,sail(-.2,.85,.38)]],
magpie:[[WOOD,hull(1.35,.5)],[INK,sail(-.6,.85,.32)],[INK,sail(.25,1,.36)],[OWN,gon(4,.24,0,.24,.42,0)]],
roll:[[WOOD,hull(1.15,.42).map(([x,y])=>[-y,x])],[OWN,bar(.02,-.25,.2,.42)],[OWN,bar(.02,.45,.18,.2)]],
crash:[[WOOD,gon(10,1.1)],[OWN,gon(8,.3,0,.3,.5,.4)],[OWN,gon(8,.3,0,.3,.5,-.4)],[OWN,gon(8,.3,0,.3,-.25,.6)],[OWN,gon(8,.3,0,.3,-.25,-.6)],[INK,gon(8,.3,0,.3,-.1,0)]],
drone:[[WOOD,bar(0,.62,1,.26)],[OWN,bar(0,0,1,.3)],[WOOD,bar(0,-.62,1,.26)],[INK,bar(-.5,0,.07,.95)],[INK,bar(.5,0,.07,.95)]],
sub:[[OWN,gon(24,1.12,0,.94)],[CREAM,gon(18,.86,.1,.7)],[OWN,gon(14,.62,.2,.48)],[CREAM,gon(10,.38,.3,.28)],[INK,gon(10,.2)]],
wob:[[WOOD,hull(1.15,.85)],[OWN,sail(-.35,1.1,.62,.3)],[CREAM,gon(8,.2,0,.2,-.72,0)]],
mute:[[OWN,gon(12,.92)],[INK,bar(-.1,0,.75,.07)],[INK,bar(.15,0,.06,.72)],[INK,bar(-.45,0,.06,.62)],[CREAM,[[1.2,0],[1.02,.62],[.62,1.1],[.48,.86],[.78,.5],[.88,0],[.78,-.5],[.48,-.86],[.62,-1.1],[1.02,-.62]]]],
rumble:[[WOOD,hull(1.15,.7)],[OWN,gon(14,.72,0,.4,-.15,0)],[CREAM,gon(10,.36,.2,.2,-.15,0)]],
throb:[[OWN,both([[1.15,0],[.95,.5],[.35,.74],[-.35,.52],[-.8,.16],[-1.3,.62],[-1.1,0]])],[CREAM,gon(7,.17,0,.17,.35,0)],[INK,gon(6,.09,0,.09,.78,.38)],[INK,gon(6,.09,0,.09,.78,-.38)]],
vibrato:[[WOOD,hull(1.2,.36)],[OWN,[[.75,-.1],[-.25,1.1],[-.15,-.1]]],[OWN,[[-.15,.1],[-1,-.95],[-.8,.1]]]],
choir:[[OWN,both([[1.3,0],[1.1,.32],[.35,.42],[.05,.85],[-.45,.6],[-.75,.5]])],[CREAM,gon(8,.17,0,.17,.4,.27)],[CREAM,gon(8,.17,0,.17,.4,-.27)],[INK,bar(1.02,0,.2,.05)]],
link:[[OWN,gon(9,.82)],[CREAM,bar(0,0,.12,.48)]],
echo:[[INK,hull(1.5,.6)],[OWN,sail(-.9,.7,.28)],[OWN,sail(-.18,1,.38)],[OWN,sail(.62,.7,.28)]],
solo:[[WOOD,hull(1.05,.62,-.15)],[OWN,sail(-.6,.95,.3)],[INK,bar(.85,0,.75,.15)],[INK,gon(8,.25,0,.25,.1,0)]],
harmony:[[WOOD,gon(8,1.12,Math.PI/8)],[CREAM,gon(8,.86,Math.PI/8)],[OWN,bar(0,0,.2,.72)],[OWN,bar(0,0,.72,.2)]],
refrain:[[WOOD,hull(1.15,.5)],[OWN,sail(-.65,.78,.28)],[CREAM,sail(.18,.95,.34)]],
hats:[[OWN,hull(1.3,.44)],[INK,bar(-.1,0,.08,.85)]],
chime:[[OWN,[[1.25,-.1],[.75,.35],[0,.48],[-.7,.22],[-1.25,.6],[-1.05,.05],[-1.3,-.45],[-.7,-.12],[.1,-.28],[.05,-.72],[.45,-.3],[.9,-.32]]],[INK,gon(6,.09,0,.09,.72,.05)]],
static:[[CREAM,hull(1.3,.5)],[OWN,[[.1,1],[.45,.5],[.3,.2],[.5,-.15],[.3,-.5],[.05,-1],[-.15,-.55],[.05,-.2],[-.15,.2],[0,.55]]],[OWN,[[-.7,.75],[-.4,.3],[-.5,0],[-.38,-.4],[-.75,-.7],[-.8,-.2],[-.7,.2]]]],
spark:[[OWN,both([[1.3,0],[.4,.26],[-.1,1],[-.4,.24],[-1.1,.45],[-.8,0]])]],
glint:[[OWN,both([[1.45,0],[.6,.32],[.2,.36],[-.35,.98],[-.3,.26],[-1,.1],[-1.4,.5],[-1.2,0]])],[INK,bar(-.05,0,.32,.06)]],
needle:[[WOOD,bar(-.3,0,1.1,.12)],[OWN,[[1.8,0],[.7,.42],[.9,0],[.7,-.42]]]],
flag:[[WOOD,hull(1.7,.68)],[INK,bar(-.35,.56,.9,.05)],[INK,bar(-.35,-.56,.9,.05)],[OWN,sail(-1.15,.85,.28)],[OWN,sail(-.4,1.25,.4)],[OWN,sail(.55,.95,.3)],[CREAM,bar(-.2,0,.08,.5)],[CREAM,bar(-.2,0,.24,.1)]]};
// These spin or have no front in the plain skin. Here they point the way they sail
export const SAILS=new Set(['thud','drone','hats','wob','vibrato','magpie','rumble','throb','refrain','static','chime','spark','glint','flam','crash']);
export const COLORS={glint:[.32,.55,.62],choir:[.3,.62,.42],hats:[.93,.68,.16],echo:[.72,.38,.42]};
export const NAMES={thud:['Rowboat','Rows straight at you'],drone:['Raft','Drifts. Easy points'],hats:['Canoes','Come as a crowd'],wob:['Cog','Splits when it sinks'],vibrato:['Caravel','Dodges your shots'],snap:['Ram galley','Aims, then charges'],roll:['Blockade','Sails in a wall'],choir:['Sea serpent','Only the head can be hurt'],throb:['Whale','Swells on every beat'],sub:['Whirlpool','Sleeps until you shoot it'],flam:['Chained boats','Two of them. Mind the chain'],solo:['Gunboat','Keeps away and takes aim'],chime:['Dolphin','Leaps closer on the beat'],magpie:['Pirate','Steals your coins. Get them back'],mute:['Turtle ship','Shielded in front. Hit its back'],rumble:['Fire ship','Leaves the water burning'],glint:['Sharks','Circle you, then close in'],harmony:['Guard fort','Protects the others. Sink it first'],static:['Ghost ship','Fades out between beats'],echo:['Shadow ship','Sails your own path back at you'],crash:['Powder barge','Bursts into sparks. Stand clear'],refrain:['Old sloop','Comes back once']};
export const WORDS={side:['The flagship','Break the ring of guns, then hit the ship'],won:['Flagship sunk','You earned a bomb'],drop:['The drop','Every coin comes to you']};

// ---- Parchment, compass lines and waves. a and b are the same springy grid lines as the plain skin, in ink ----
export const floorTop='uniform float night;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}float wind(vec2 p,float w){float r=length(p),q=.19635,k=mod(atan(p.y,p.x)+q,2.*q)-q;return(1.-smoothstep(w,w+.05,abs(sin(k))*r))*smoothstep(2.,5.,r);}';
export const floorEnd=`float n=exp(-dot(g-me,g-me)/90.), hh=clamp(h,0.,2.5), in_=1.-smoothstep(-.02,.02,out_);
vec3 INK=vec3(.25,.15,.1);float age=ns(g*.16)*.6+ns(g*.55)*.28+ns(g*2.3)*.12;vec3 paper=mix(vec3(.86,.75,.54),vec3(.97,.90,.73),age);
vec3 sea=paper*mix(vec3(.66,.88,.98),vec3(.80,.97,1.06),ns(g*.11+7.));
// The visualizer is a watercolor wash, light around your ship and deeper toward the coast
float wash=0.;if(vizK>.001){vec2 u=(g-eye.xy*.6)/eye.zw*.47+.5;if(swirl>0.)u-=clamp(texture2D(velT,g/hf*.5+.5).xy,-1.5,1.5)*swirl;vec3 m=texture2D(vizT,u).rgb*gain;float L=max(m.r,max(m.g,m.b))+1e-4;vec3 hue=mix(vec3(.15,.50,.72),m/L,.3);wash=1.-exp(-L*1.4);float rim=max(abs(g.x)/hf.x,abs(g.y)/hf.y);sea*=mix(vec3(1.),hue*.5+.42,wash*min(1.,vizK*3.4)*mix(.45,1.,smoothstep(4.,15.,distance(g,me)))*mix(.75,1.3,smoothstep(.62,1.,rim)));}
if(dyeK>0.){vec3 d=texture2D(dyeT,g/hf*.5+.5).rgb*dyeK;float m=max(d.r,max(d.g,d.b))+1e-4;sea*=mix(vec3(1.),d/m*.55+.4,m/(1.+m)*.6);}
// Waves roll with the beat
vec2 w=vec2(g.x+sin(t*.5)*.5,g.y),ce=vec2(4.6,2.7);float ro=floor(w.y/ce.y);w.x+=mod(ro,2.)*2.3+t*.35;vec2 id=floor(w/ce),f=(fract(w/ce)-.5)*ce;f+=(vec2(hs(id),hs(id+9.))-.5)*vec2(1.6,.9);float cr=abs(f.y-abs(sin(f.x*3.1))*(.2+beat*.22));float wv=(1.-smoothstep(.035,.1,cr))*(1.-smoothstep(.85,1.1,abs(f.x)))*step(.35,hs(id+3.));
vec3 c=sea;c=mix(c,INK,wv*(.2+beat*.22+wash*.15));
float rh=max(wind(g,.035),max(wind(g-hf*vec2(.62,.6),.03),wind(g+hf*vec2(.62,.6),.03))*.75);c=mix(c,mix(INK,vec3(.6,.2,.12),.35),rh*.2);
c=mix(c,INK,clamp(a*(.12+n*.07+beat*.06)+b*(.2+n*.08+beat*.16),0.,.6));
// Compass rose
float R=length(g);if(R<6.4){float k=mod(atan(g.y,g.x)+.7854,1.5708)-.7854,k2=mod(atan(g.y,g.x),1.5708)-.7854;vec2 p1=R*vec2(cos(k),abs(sin(k))),p2=R*vec2(cos(k2),abs(sin(k2)));float s1=1.-smoothstep(-.04,.04,p1.y-(5.6-p1.x)*.21),s2=1.-smoothstep(-.04,.04,p2.y-(3.7-p2.x)*.3);float rose=0.;vec3 rc=vec3(.55,.2,.13);float on=max(s1,s2);vec3 col=s1>.5?(k>0.?rc:paper):(k2>0.?vec3(.2,.32,.36):paper);c=mix(c,col,on*(.34+beat*.12));float ci=1.-smoothstep(.03,.1,min(abs(R-6.1),abs(R-5.85)));c=mix(c,INK,ci*.3);}
// Blasts push foam through the grid
c=mix(c,vec3(1.,.98,.92),clamp(hh*.34,0.,.65));c=mix(c,INK,(a*.35+b*.45)*min(1.,hh));
// The coast, with the ruled border of an old map
float co=out_+(ns(g*1.1)-.5)*.5;vec3 land=paper*vec3(.93,.86,.72)*(1.-.12*step(.5,ns(g*1.7)));float shore=1.-smoothstep(0.,.9,-out_);c=mix(c,c*vec3(.7,.84,.84),shore*.55);
float along=abs(g.x)-hf.x>abs(g.y)-hf.y?g.y:g.x;float rule=step(.35,out_)*step(out_,.95)*step(.5,fract(along/5.));land=mix(land,INK,rule*.85);land=mix(land,INK,(1.-smoothstep(.05,.12,min(abs(out_-.3),abs(out_-1.))))*.9);
c=mix(land,c,in_);vec3 hotc=mix(INK,vec3(.85,.12,.06),edge*exp(-dot(g-me,g-me)/260.));c=mix(c,hotc,1.-smoothstep(.1,.2,abs(out_)));c=mix(c,vec3(.85,.12,.06),edge*exp(-abs(out_)*1.4)*exp(-dot(g-me,g-me)/260.)*.75);
if(night>.001)c=mix(c,mix(vec3(.80,.76,.62),vec3(.045,.085,.19),smoothstep(.16,.6,dot(c,vec3(.3,.55,.15)))),night);
gl_FragColor=vec4(c,1.);}`;
export const beast=`uniform float night;varying float s;varying vec4 q;void main(){float hit=max(0.,q.a-1.25);vec3 c=s<.5?clamp(q.rgb*.86,0.,1.):s<1.5?mix(vec3(.16,.09,.07),vec3(.02,.03,.08),night):s<2.5?vec3(1.,.96,.86):s<3.5?vec3(.6,.39,.22):vec3(.22,.14,.13);if(s<.5||s>1.5)c=mix(c,vec3(1.),min(.85,hit));float a=min(1.,q.a);gl_FragColor=vec4(c,a);}`;
// Lights become ink and pigment. 5 is a cannonball, 6 a gold coin
export const ray=`uniform float night;varying vec2 v;varying vec4 q;varying float k;varying vec2 z;void main(){float a;float r=length(v);float hi=max(q.r,max(q.g,q.b))+1e-4,lo=min(q.r,min(q.g,q.b));vec3 c=mix(mix(vec3(.2,.12,.1),vec3(.95,.9,.76),night),clamp(q.rgb/hi,0.,1.)*mix(.74,1.,night),smoothstep(.12,.4,(hi-lo)/hi));float w=max(fwidth(r)*1.2,.02);
if(k<.5)a=pow(max(0.,1.-r),1.6)*.55;
else if(k<1.5)a=(1.-abs(v.y))*smoothstep(-1.,.7,v.x)*(1.-smoothstep(.85,1.,v.x))*1.5;
else if(k<2.5)a=1.-smoothstep(0.,w*2.,abs(r-.94+w));
else if(k<3.5)a=1.-smoothstep(.55,1.,abs(v.y));
else if(k<5.5){a=1.-smoothstep(1.-w,1.,r);c=mix(mix(clamp(q.rgb,0.,1.)*.95,vec3(.98,.93,.8),night*(1.-step(.5,hi))),mix(vec3(.14,.08,.07),vec3(1.,.9,.75),night),smoothstep(.62-w,.62,r));c=mix(c,vec3(1.,.95,.85),(1.-smoothstep(.12,.26,length(v-vec2(-.25,.28))))*.8);}
else{a=1.-smoothstep(1.-w,1.,r);float e=max(1.-smoothstep(.02,.1,abs(r-.58)),step(max(abs(v.x),abs(v.y)*.4),.12)*step(r,.4));c=mix(vec3(.98,.76,.2),vec3(.35,.19,.06),max(smoothstep(.78-w,.78,r),e*.6));}
a=min(1.,a*q.a);gl_FragColor=vec4(c*a,a);}`;
// The last pass keeps the paper as it is
export const last=`uniform sampler2D a;uniform float t,split;uniform vec3 flash;uniform vec2 res;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 d=v-.5;float r=dot(d,d);vec2 o=d*(split*(.4+r*3.));vec3 k=split>.0005?vec3(texture2D(a,v+o).r,texture2D(a,v).g,texture2D(a,v-o).b):texture2D(a,v).rgb;
k=mix(k,vec3(1.,.97,.9),clamp(max(flash.r,max(flash.g,flash.b)),0.,.8));k*=mix(vec3(1.),vec3(.66,.5,.36),smoothstep(.24,.7,r)*.6);float n=hs(floor(v*res/1.5)+floor(t*8.));gl_FragColor=vec4(k+(n-.5)*.03,1.);}`;
