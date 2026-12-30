// Song worlds for Swarm. Each song's world has its own floor, music trick, ship, boss and two creatures of its own
// The music tricks only change the picture. Grid lines, controls and difficulty are the same everywhere
const TAU=Math.PI*2, PI=Math.PI, {sin,cos}=Math;
const gon=(n,r=1,a=0,r2=r,x=0,y=0)=>Array.from({length:n},(_,i)=>{const q=a+i*TAU/n, R=i%2?r2:r;return[x+cos(q)*R,y+sin(q)*R]});
const bar=(x,y,w,h)=>[[x+w,y+h],[x-w,y+h],[x-w,y-h],[x+w,y-h]];
const both=p=>[...p,...p.filter(q=>q[1]).reverse().map(([x,y])=>[x,-y])], tall=p=>[...p,...p.filter(q=>q[0]).reverse().map(([x,y])=>[-x,y])];
const moon=(r,cut,off,a=0,x=0,y=0)=>{const o=[],n=14,A=.95;for(let i=0;i<=n;i++){const q=A+(TAU-2*A)*i/n;o.push([cos(q)*r,sin(q)*r])}const e=o[n],s=Math.atan2(e[1],e[0]-off),R=Math.hypot(e[0]-off,e[1]);for(let i=1;i<n;i++){const q=s-(TAU+2*s)*i/n;o.push([off+cos(q)*R*cut,sin(q)*R*cut])}return o.map(([u,v])=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)])};
// Paints: 0 the creature's own color, 2 3 4 the world's own materials. Moving things face right, standing things stand up
export {TAU,PI,gon,bar,both,tall,moon,HEAD,FRONT,EDGE};
const OWN=0,A=2,B=3,C=4;

const HEAD=`uniform float night,loud,bp,tk,prog;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+3.7)*.3+ns(p*4.3+9.1)*.15;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float film(vec2 g){if(vizK<=.001)return 0.;vec2 u=(g-eye.xy*.6)/eye.zw*.47+.5;if(swirl>0.)u-=clamp(texture2D(velT,g/hf*.5+.5).xy,-1.5,1.5)*swirl;vec3 m=texture2D(vizT,u).rgb*gain;return(1.-exp(-max(m.r,max(m.g,m.b))*1.5))*min(1.,vizK*4.)*mix(.35,1.,smoothstep(4.,15.,distance(g,me)));}
vec3 blast(vec2 g){if(dyeK<=0.)return vec3(0.);vec3 d=texture2D(dyeT,g/hf*.5+.5).rgb*dyeK;return d/(1.+d);}
float tock(){return tk+1.-pow(1.-min(1.,bp*3.5),3.);}
`;
const FRONT=`float n=exp(-dot(g-me,g-me)/90.),hh=clamp(h,0.,2.5),in_=1.-smoothstep(-.02,.02,out_),clear=smoothstep(2.5,9.,distance(g,me)),V=film(g);vec3 D=blast(g);vec3 c;
`;
// The edge you can't cross. o is what lies outside it
const EDGE=(col,o)=>`if(in_<.999)c=mix(${o},c,in_);{float wall=exp(-abs(out_)*3.2),fw=1.-smoothstep(.06,.2,abs(out_));vec3 wc=mix(${col},vec3(1.,.16,.1),edge*exp(-dot(g-me,g-me)/260.));c+=wc*(wall*(.3+beat*.25+edge*.7)+fw*1.2);}gl_FragColor=vec4(c,1.);}`;

export const REALMS={
hell:{name:'The burning map',a:'#ff7a1f',b:'#ff3b14',paper:[1,.5,.1],ink:[.09,.02,.01],ship:[1,.82,.42],mats:[[.36,.23,.13],[.10,.06,.05],[1.7,.55,.1]],swap:{snap:'soul',vibrato:'quill'},
top:HEAD,end:FRONT+`
// Scorched parchment with an old map still on it. The grid lines split open and fill with lava as the song gets louder
float age=fb(g*.13),e1=fb(g*.09+20.);vec3 par=mix(vec3(.040,.018,.012),vec3(.15,.082,.042),age);
float iso=abs(fract(e1*9.)-.5)/max(fwidth(e1*9.),1e-3);c=par;c*=1.-.55*(1.-smoothstep(.4,1.5,iso));
float char_=smoothstep(.52,.68,fb(g*.2+7.));c*=1.-char_*.75;
float heat=.22+loud*.55+beat*.2,cr=fb(g*.55+40.),open_=smoothstep(.72-heat*.42,.80-heat*.30,cr);
float jag=(ns(g*3.1)-.5)*.6;float ridge=abs(fb(g*.13+3.)-.5+jag*.012),vein=1.-smoothstep(.0,.004+.012*heat,ridge);
float glow_=exp(-ridge*34.)*heat;
vec3 lava=mix(vec3(.75,.07,.015),vec3(1.4,.62,.10),clamp(.2+cr*.7*heat+beat*.4,0.,1.));
c+=lava*(vein*.55+glow_*.22)*mix(.3,1.,clear);
c+=lava*(a*open_*(.34+beat*.25)+b*(.12+open_*.5)*(1.+beat*.4));c+=vec3(.55,.27,.12)*(a*.10+b*.16)*(1.+n*.8);
c+=mix(vec3(.5,.05,.01),vec3(1.1,.45,.08),V)*V*V*.30;
c+=mix(vec3(1.,.35,.05),vec3(1.,.9,.6),.4)*(a*.8+b+.06)*hh;c+=D*(.36+a*.4);
vec2 em=g*.8+vec2(sin(t*.6+g.y)*.2,-t*.9);vec2 id=floor(em);float sp=step(.93,hs(id))*(1.-smoothstep(.02,.09,length(fract(em)-.5-(vec2(hs(id+3.),hs(id+5.))-.5)*.6)));c+=vec3(1.3,.5,.1)*sp*(.5+beat);
float fl=out_+(fb(vec2(g.x+g.y,t*1.6)*.9)-.5)*2.4;vec3 fire=mix(vec3(1.1,.45,.07),vec3(.5,.05,.01),clamp(out_*.55,0.,1.))*(1.-smoothstep(-.2,1.6,fl))*.8;c+=vec3(.9,.25,.04)*exp(min(0.,out_)*.9)*.3*in_;
`+EDGE('vec3(1.,.42,.08)','(vec3(.012,.004,.003)+fire)'),
NAMES:{soul:['Chained soul','Its chain burns. Stay outside it'],quill:['Burning quill','Draws a line of fire behind it']},
COLORS:{hats:[1,.86,.45],thud:[1,.32,.2]},
WORDS:{side:['The cartographer','Break the ring, then hit the middle'],won:['Off the map','You earned a bomb'],drop:['The drop','Every note comes to you']},
shapes:{
ship:[[B,both([[1.5,0],[.7,.34],[-.5,.42],[-.9,.2]])],[OWN,[[.35,.36],[-.35,1.25],[-1.25,1.05],[-.7,.75],[-1.05,.55],[-.5,.4]]],[OWN,[[.35,-.36],[-.35,-1.25],[-1.25,-1.05],[-.7,-.75],[-1.05,-.55],[-.5,-.4]]],[C,both([[.95,0],[.2,.17],[-.6,.1]])]],
soul:[[OWN,both([[.95,0],[.75,.62],[.15,.85],[-.55,.62],[-1.35,.72],[-.95,.3],[-1.6,.12]])],[B,gon(8,.2,0,.2,.42,.33)],[B,gon(8,.2,0,.2,.42,-.33)],[B,bar(.02,0,.13,.3)]],
ball:[[B,gon(12,1)],[A,gon(8,.42)]],
chain:[[OWN,gon(6,.42,0,.3)]],
quill:[[B,both([[1.6,0],[.9,.13],[.7,.1]])],[OWN,[[.8,0],[.35,.5],[-1.5,.62],[-1.1,.3],[-1.7,.12],[-1.2,0]]],[A,[[.8,0],[-1.2,0],[-1.7,-.14],[-1.1,-.3],[-1.5,-.62],[.35,-.5]]]],
flag:[[A,tall([[0,1.05],[.62,.95],[.98,.45],[.95,-.1],[.6,-.45],[.55,-.95],[0,-1.02]])],[B,gon(9,.27,0,.27,.4,.12)],[B,gon(9,.27,0,.27,-.4,.12)],[C,gon(6,.12,0,.12,.4,.1)],[C,gon(6,.12,0,.12,-.4,.1)],[B,[[0,-.12],[-.14,-.4],[.14,-.4]]],[B,bar(-.3,-.78,.05,.17)],[B,bar(0,-.8,.05,.18)],[B,bar(.3,-.78,.05,.17)],[OWN,[[-.7,1],[-.8,1.6],[-.4,1.25],[0,1.75],[.4,1.25],[.8,1.6],[.7,1]]]]}},

moon:{name:'The crooked graveyard',a:'#b9c7ff',b:'#f4e3a1',paper:[.80,.87,1],ink:[.03,.04,.13],ship:[1,.95,.72],mats:[[.42,.47,.60],[.05,.06,.13],[1.25,1.05,.55]],swap:{vibrato:'moth',wob:'grave'},
top:HEAD+`float slab(vec2 p){p.y+=.1;float d=max(abs(p.x)-.62,abs(p.y)-.7);return min(d,length(p-vec2(0.,.7))-.62);}
`,end:FRONT+`
// Moonlight swings across the graves with the bass. Whatever it crosses lights up
float mist=fb(g*.1+vec2(t*.05,0.));c=mix(vec3(.006,.012,.040),vec3(.020,.045,.095),mist);c+=vec3(.004,.022,.022)*fb(g*.8);
vec2 mc=vec2(hf.x*.34,hf.y*.52);float mr=min(hf.x,hf.y)*.40;vec2 md=rot(.42)*(g-mc);float R=length(md);
float disc=1.-smoothstep(mr-.12,mr+.12,R),bite=1.-smoothstep(mr*.86-.2,mr*.86+.2,length(md-vec2(mr*.46,mr*.10)));float cres=disc*(1.-bite);
float crat=smoothstep(.5,.64,fb(md*.38+2.));c+=vec3(.95,.86,.58)*cres*(.42-.17*crat+beat*.10)*mix(.5,1.,clear);c+=vec3(.5,.55,.8)*disc*bite*.022;c+=vec3(.35,.38,.55)*exp(-max(0.,R-mr)*.20)*(.10+loud*.10);
float sw=sin(tock()*.3927)*1.15;vec2 dir=normalize(g-mc+1e-3);float an=atan(dir.x,-dir.y)+.35-sw;float beam=exp(-an*an*9.)*smoothstep(mr*.7,mr*1.5,R)*(.45+loud*.9);
c+=vec3(.26,.36,.74)*beam*.30;
vec2 ce=vec2(8.5,8.5),id=floor(g/ce),f=(fract(g/ce)-.5)*ce;float r1=hs(id+4.),r2=hs(id+9.);if(r1>.42){vec2 p=f-(vec2(r2,hs(id+2.))-.5)*3.;p=rot((r2-.5)*.7)*p;vec2 sh=normalize(id*ce-mc+1e-3);float s=slab(p/1.7)*1.7,sd=1e3;for(int i=1;i<5;i++)sd=min(sd,slab((p-sh*float(i)*.8)/1.7)*1.7);
c*=1.-.6*(1.-smoothstep(0.,.3,sd))*min(1.,beam*2.+.25);float in1=1.-smoothstep(-.05,.05,s);c=mix(c,vec3(.050,.066,.115)*(.7+fb(p*2.)*.7)+vec3(.30,.36,.58)*beam*.7,in1*.94);c+=vec3(.55,.62,.9)*(1.-smoothstep(.04,.13,abs(s)))*(.13+beam*.9);c*=1.-in1*(1.-smoothstep(.05,.1,min(max(abs(p.x)-.36,abs(p.y-.45)-.06),max(abs(p.x)-.06,abs(p.y-.45)-.36))))*.6;}
vec3 sil=vec3(.72,.80,1.15);c+=sil*(a*(.075+n*.09+beam*.55)+b*(.12+n*.09+beam*.7+beat*.1));
c+=mix(vec3(.08,.12,.45),vec3(.35,.45,.80),V)*V*V*.16;c+=vec3(.9,.9,.8)*(a*.7+b*.9+.05)*hh*.9;c+=D*(.38+a*.45);
`+EDGE('vec3(.62,.72,1.1)','(vec3(.006,.009,.022)+vec3(.05,.07,.10)*fb(g*.3+t*.08)*exp(-max(0.,out_)*.35))'),
NAMES:{moth:['Moon moth','Circles the brightest thing around'],grave:['Restless grave','Two ghosts inside. It won’t stay shut']},
COLORS:{thud:[1,.42,.40]},
WORDS:{side:['The crooked moon','Break the ring, then hit the middle'],won:['Moonset','You earned a bomb'],drop:['The drop','Every note comes to you']},
shapes:{
ship:[[OWN,moon(1.15,1,.42,0,-.1,0)],[B,both([[1.5,0],[.5,.2],[-.75,.26],[-1,.12]])],[C,gon(8,.2,0,.2,.2,0)]],
moth:[[OWN,[[.35,.08],[.75,1.05],[.1,1.3],[-.4,.75],[-.15,.1]]],[OWN,[[.35,-.08],[.75,-1.05],[.1,-1.3],[-.4,-.75],[-.15,-.1]]],[A,[[-.1,.1],[-.35,.7],[-.95,.75],[-1,.3],[-.5,.06]]],[A,[[-.1,-.1],[-.35,-.7],[-.95,-.75],[-1,-.3],[-.5,-.06]]],[C,gon(7,.16,0,.16,.25,.7)],[C,gon(7,.16,0,.16,.25,-.7)],[B,bar(-.02,0,.7,.12)]],
grave:[[A,tall([[0,1.1],[.42,1],[.72,.68],[.8,.25],[.8,-.95]])],[B,bar(0,.4,.09,.42)],[B,bar(0,.5,.34,.09)],[OWN,bar(0,-.95,1.05,.2)]],
wisp:[[OWN,both([[1,0],[.7,.65],[0,.75],[-.6,.45],[-1.3,.6],[-.95,.2],[-1.5,0]])],[B,gon(7,.17,0,.17,.4,.3)],[B,gon(7,.17,0,.17,.4,-.3)]],
flag:[[C,moon(1.35,1,.5,.42)],[A,gon(8,.2,0,.2,-.95,.1)],[A,gon(8,.13,0,.13,-.55,-.85)],[OWN,gon(10,.42,0,.17,.45,.2)]]}},

snow:{name:'The whiteout',light:true,a:'#3d7fae',b:'#1d4d78',ship:[.92,.16,.14],clear:[.62,.71,.80],mats:[[.97,.99,1],[.20,.32,.46],[.55,.78,.92]],swap:{snap:'drift',wob:'ball'},
top:HEAD,end:FRONT+`
// Snow lies over the grid. Every beat sends a gust across that blows the lines clean, then it settles again
vec2 wd=normalize(vec2(1.,.32));vec2 u=vec2(dot(g,wd),dot(g,vec2(-wd.y,wd.x)));float lay=fb(vec2(u.x*.10,u.y*.42)+4.),fine=fb(vec2(u.x*.5,u.y*1.7));
c=mix(vec3(.74,.83,.91),vec3(.96,.98,1.),smoothstep(.25,.7,lay*.72+fine*.3));c=mix(c,vec3(.68,.79,.90),smoothstep(.60,.70,fb(g*.11+13.))*.45);
float dirn=mod(tk,2.)<.5?1.:-1.,span=hf.x+hf.y*.4+8.,front=mix(-span,span,min(1.,bp*1.25))*dirn;float behind=(front-u.x)*dirn;float gust=smoothstep(0.,3.,behind)*exp(-max(0.,behind)*.045)*(.45+loud*.55);
float edgeG=exp(-behind*behind*.16)*(.4+loud*.6);
vec3 line=mix(vec3(.22,.40,.58),vec3(.08,.24,.42),gust);
c=mix(c,line,clamp(a*(.20+n*.16+gust*.36)+b*(.40+n*.12+gust*.30),0.,.85));
float str=smoothstep(.62,.95,ns(vec2(u.x*.35-t*7.*1.,u.y*2.6)))*smoothstep(.35,.8,ns(g*.12+t*.2));c=mix(c,vec3(1.),str*(.25+edgeG*.7)*mix(.5,1.,clear));c=mix(c,vec3(1.),edgeG*.45*fine*2.*.6);
c=mix(c,mix(vec3(.62,.80,.93),vec3(.42,.63,.84),V),V*.42);
{float m=max(D.r,max(D.g,D.b))+1e-4;c*=mix(vec3(1.),D/m*.5+.48,min(1.,m)*.55);}
c=mix(c,vec3(1.),clamp(hh*.38,0.,.7));c=mix(c,vec3(.10,.30,.50),(a*.35+b*.45)*min(1.,hh));
vec2 id=floor(g*2.2);c+=vec3(.5)*step(.985,hs(id))*(1.-smoothstep(.05,.16,length(fract(g*2.2)-.5)))*(.3+.7*sin(t*4.+hs(id+1.)*40.));
float ice=out_+(fb(g*.7)-.5)*1.1;vec3 cliff=mix(vec3(.36,.55,.70),vec3(.62,.76,.86),fb(vec2(g.x+g.y,g.x-g.y)*vec2(1.6,.25)));cliff=mix(cliff,vec3(.72,.80,.88),smoothstep(1.,6.,out_));
c=mix(c,c*vec3(.72,.84,.93),(1.-smoothstep(0.,1.1,-out_))*.6);c=mix(cliff,c,in_);vec3 hot_=mix(vec3(.07,.20,.36),vec3(.88,.10,.07),edge*exp(-dot(g-me,g-me)/260.));c=mix(c,hot_,1.-smoothstep(.1,.24,abs(out_)));c=mix(c,vec3(.88,.10,.07),edge*exp(-abs(out_)*1.4)*exp(-dot(g-me,g-me)/260.)*.75);
if(night>.001)c=mix(c,mix(vec3(.72,.88,1.),vec3(.030,.075,.17),smoothstep(.25,.75,dot(c,vec3(.3,.55,.15)))),night);gl_FragColor=vec4(c,1.);}`,
NAMES:{drift:['Snow drift','Hides until you come close'],ball:['Snowball','Grows as it rolls. Get it early'],magpie:['Magpie','Steals your coins. Get them back']},
COLORS:{hats:[.98,.70,.12],spark:[.45,.72,.12],chime:[.36,.70,.16],static:[.40,.72,.20],glint:[.96,.66,.10],harmony:[.93,.32,.58],choir:[.90,.30,.56],refrain:[.90,.30,.56],vibrato:[.92,.32,.58],solo:[.90,.42,.38],echo:[.72,.34,.40]},
WORDS:{side:['The heart of winter','Break the ring, then hit the middle'],won:['The thaw','You earned a bomb'],drop:['The drop','Every coin comes to you']},
shapes:{
ship:[[B,bar(.1,.72,1.15,.1)],[B,bar(.1,-.72,1.15,.1)],[B,bar(.45,0,.08,.72)],[B,bar(-.45,0,.08,.72)],[OWN,both([[1.5,0],[.8,.4],[-.8,.46],[-1.05,.25]])],[A,both([[.75,0],[.35,.22],[-.1,.2]])]],
drift:[[A,tall([[0,.62],[.45,.5],[.8,.12],[1.35,-.12],[1.5,-.45]])],[C,[[-1,-.3],[-.2,.12],[.5,-.05],[1,-.32],[.1,-.2]]]],
yeti:[[A,both([[1.05,0],[.85,.6],[1.2,1.05],[.65,1.15],[.3,.85],[-.4,1.05],[-.95,.7],[-1.15,.3]])],[OWN,both([[.85,0],[.65,.42],[.15,.42],[0,0]])],[B,gon(7,.11,0,.11,.52,.22)],[B,gon(7,.11,0,.11,.52,-.22)]],
ball:[[A,gon(16,1)],[C,gon(9,.5,.3,.42,-.25,.2)],[OWN,gon(6,.17,0,.17,.4,-.4)],[OWN,gon(6,.13,0,.13,.1,.65)]],
flag:[...Array.from({length:6},(_,i)=>{const q=i*TAU/6,t=(x,y)=>[x*cos(q)-y*sin(q),x*sin(q)+y*cos(q)];return[i%2?C:A,[[1.6,0],[1.25,.16],[1.05,.5],[.88,.42],[.95,.14],[.2,.13],[.2,-.13],[.95,-.14],[.88,-.42],[1.05,-.5],[1.25,-.16]].map(p=>t(...p))]}),[OWN,gon(6,.36)]]}},

ufo:{name:'The cornfield',a:'#e3c15a',b:'#7dffc0',paper:[.70,1,.80],ink:[.02,.07,.05],ship:[1,.45,.28],mats:[[.86,.70,.30],[.07,.10,.08],[.75,1.5,1.05]],swap:{snap:'saucer',wob:'scare'},
top:HEAD+`float ring_(float r,float R,float w){return 1.-smoothstep(w,w+.18,abs(r-R));}
`,end:FRONT+`
// Rows of corn at night. Each beat presses the next piece of a crop circle flat, and the grid shines through it
float row=g.x*1.1+sin(g.y*.07)*1.2,rs=abs(fract(row)-.5)*2.;float leaf=ns(vec2(row*2.6,g.y*3.2+floor(row)*7.)),sway=ns(g*.13+vec2(t*.35,t*.2));
vec3 corn=mix(vec3(.012,.026,.014),vec3(.095,.105,.030),smoothstep(.85,.15,rs)*(.35+leaf*.85));corn*=.65+sway*.75;c=corn;
float R=length(g),an=atan(g.y,g.x),S=min(hf.x,hf.y)*.92;float press=0.,lit=0.;float k=floor(tk);
for(int i=0;i<8;i++){float fi=float(i),age=mod(k-fi,8.)+bp,on=smoothstep(0.,.35,age)*(1.-smoothstep(5.5,8.,age)),fresh=exp(-age*1.1),m=0.;
if(i==0)m=1.-smoothstep(S*.17,S*.17+.2,R);else if(i==2)m=ring_(R,S*.34,.75);else if(i==5)m=ring_(R,S*.86,.6);else if(i==7)m=ring_(R,S*.55,.35);
else{float q=(i==1?0.:i==3?1.5708:i==4?.7854:2.3562);vec2 p=rot(q+.2)*g;p.x=abs(p.x);float o=S*(i==4||i==6?.70:.62),r=S*(i==4||i==6?.09:.15);float d=length(p-vec2(o,0.));m=max(1.-smoothstep(r,r+.2,d),ring_(d,r+1.1,.28));m=max(m,(1.-smoothstep(.22,.4,abs(p.y)))*step(S*.36,p.x)*step(p.x,o-r));}
press=max(press,m*on);lit=max(lit,m*fresh);}
float lay=.5+.5*sin(R*5.+an*3.+ns(g*1.5)*3.);c=mix(c,mix(vec3(.14,.125,.045),vec3(.24,.205,.08),lay)*mix(.62,1.,clear),press*.85);c+=vec3(.16,.62,.40)*lit*(.18+loud*.35)*mix(.4,1.,clear);
c+=vec3(.95,.80,.36)*(a*(.085+n*.09+press*.13)+b*(.14+n*.08+press*.16))+vec3(.25,1.,.62)*(a*.5+b*.7)*lit*(.45+beat*.4)+vec3(.95,.80,.36)*b*beat*.10;
c+=mix(vec3(.03,.22,.14),vec3(.45,.80,.40),V)*V*V*.24;c+=vec3(.72,1.,.72)*(a*.7+b*.9+.05)*hh*.9;c+=D*(.38+a*.45);
`+EDGE('vec3(.45,1.,.66)','(corn*.55*exp(-max(0.,out_)*.12)+vec3(.02,.06,.04)*exp(-max(0.,out_)))'),
NAMES:{saucer:['Saucer','Beams up the others and drops them near you'],scare:['Scarecrow','Only moves when you look away']},
COLORS:{},
WORDS:{side:['The mothership','Break the ring, then hit the middle'],won:['Signal lost','You earned a bomb'],drop:['The drop','Every note comes to you']},
shapes:{
ship:[[OWN,bar(.35,0,.27,1.35)],[A,bar(-.95,0,.15,.55)],[B,both([[1.2,0],[1.1,.2],[.2,.26],[-1.2,.1]])],[A,bar(1.24,0,.05,.6)],[OWN,bar(-1.05,0,.25,.07)]],
saucer:[[A,gon(18,1.15)],[B,gon(18,.86)],[OWN,gon(14,.5)],...Array.from({length:6},(_,i)=>[C,gon(6,.11,0,.11,cos(i*TAU/6)*1,sin(i*TAU/6)*1)])],
scare:[[A,bar(0,-.55,.08,.75)],[A,bar(0,.05,1.15,.1)],[OWN,[[-.75,.25],[.75,.25],[.5,-.65],[.25,-.45],[0,-.7],[-.25,-.45],[-.5,-.65]]],[A,gon(9,.36,.2,.36,0,.55)],[B,bar(-.13,.58,.05,.06)],[B,bar(.13,.58,.05,.06)],[B,tall([[0,1.35],[.24,1.2],[.32,.85],[.68,.78],[.68,.7]])]],
flag:[[A,gon(24,1.5)],[B,gon(24,1.18)],[OWN,gon(18,.7)],[C,gon(12,.3)],...Array.from({length:10},(_,i)=>[C,gon(6,.12,0,.12,cos(i*TAU/10)*1.33,sin(i*TAU/10)*1.33)])]}},

clock:{name:'Inside the clock',a:'#e9b45a',b:'#7fd1c0',paper:[1,.93,.76],ink:[.20,.05,.05],ship:[1,.93,.78],mats:[[.62,.42,.17],[.12,.06,.05],[.45,1.0,.86]],swap:{snap:'hand',vibrato:'hour'},
top:HEAD+`vec2 gear(vec2 p,float r,float teeth,float turn){float R=length(p),q=atan(p.y,p.x)+turn,w=.5+.5*cos(q*teeth);float rim=r+smoothstep(.35,.65,w)*.75-.4;float d=R-rim;float s=abs(sin(q*2.5))*R;float hole=max(max(R-(r-1.7),1.5-R),.55-s);d=max(d,-hole);d=max(d,.55-R);return vec2(d,R);}
`,end:FRONT+`
// Brass wheels turn one tooth on every beat. The long hand goes round once in the whole song
float gr=fb(g*vec2(.25,2.2));c=mix(vec3(.040,.019,.016),vec3(.088,.042,.030),gr);float K=tock(),sh=0.;vec3 bras=vec3(.36,.22,.075);
for(int i=0;i<6;i++){vec4 G=i==0?vec4(.0,.0,8.2,24.):i==1?vec4(.62,.46,5.4,16.):i==2?vec4(-.66,.40,6.6,20.):i==3?vec4(-.52,-.58,5.4,16.):i==4?vec4(.60,-.52,7.2,22.):vec4(.02,.86,4.4,13.);
vec2 p=g-G.xy*hf;float way=mod(float(i),2.)<.5?1.:-1.;vec2 d=gear(p,G.z,G.w,way*K*6.28318/G.w);float s2=gear(p-vec2(.5,-.6),G.z,G.w,way*K*6.28318/G.w).x;c*=1.-.45*(1.-smoothstep(-.2,.5,s2));
float in1=1.-smoothstep(-.04,.04,d.x);vec3 m=(i==1||i==4?vec3(.10,.23,.20):i==2?vec3(.30,.13,.075):bras)*(.30+.10*sin(d.y*9.)+.14*fb(p*1.4));c=mix(c,m*mix(.55,.85,clear),in1*.92);c+=(i==1||i==4?vec3(.35,.8,.68):vec3(1.,.70,.28))*(1.-smoothstep(.03,.12,abs(d.x)))*(.11+beat*.20+loud*.08);sh=max(sh,in1);}
float R=length(g),an=atan(g.x,g.y),S=min(hf.x,hf.y)*.90;float m60=abs(fract(an/6.28318*60.+.5)-.5)/60.*6.28318*R,m12=abs(fract(an/6.28318*12.+.5)-.5)/12.*6.28318*R;
float passed=step(mod(an/6.28318+1.,1.),prog);float tm=(1.-smoothstep(.05,.13,m60))*step(abs(R-S),.55);tm=max(tm,(1.-smoothstep(.14,.24,m12))*step(abs(R-S+.35),1.1));float rg=1.-smoothstep(.04,.12,min(abs(R-S-.75),abs(R-S+1.7)));
c+=vec3(1.,.90,.68)*(tm*(.16+passed*.40)+rg*.10);
{float q=prog*6.28318;vec2 p=mat2(cos(q),sin(q),-sin(q),cos(q))*g;float d=max(abs(p.x)-mix(.34,.06,clamp(p.y/S,0.,1.)),max(p.y-S+1.9,-p.y-2.));c=mix(c,vec3(.95,.84,.62)*.42,(1.-smoothstep(-.03,.05,d))*.8*mix(.45,1.,clear));}
c+=vec3(1.05,.74,.32)*(a*(.075+n*.09+beat*.13+sh*.03)+b*(.14+n*.09+beat*.26));
c+=mix(vec3(.18,.05,.03),vec3(.85,.62,.28),V)*V*V*.20;c+=vec3(1.,.9,.7)*(a*.7+b*.9+.05)*hh*.9;c+=D*(.38+a*.45);
`+EDGE('vec3(1.,.72,.30)','(mix(vec3(.030,.015,.012),vec3(.09,.045,.025),fb(vec2(g.x+g.y,g.x-g.y)*.5))*exp(-max(0.,out_)*.09))'),
NAMES:{hand:['Clock hand','Jumps round with the beat. Mind the blade'],hour:['Hourglass','Hit it and it slips back in time']},
COLORS:{},
WORDS:{side:['Midnight','Break the ring, then hit the middle'],won:['Time’s up','You earned a bomb'],drop:['The drop','Every note comes to you']},
shapes:{
ship:[[A,gon(12,.48,0,.48,-.85,.48)],[A,gon(12,.48,0,.48,-.85,-.48)],[B,gon(8,.2,0,.2,-.85,.48)],[B,gon(8,.2,0,.2,-.85,-.48)],[OWN,both([[1.6,0],[1.25,.17],[-.5,.17]])],[OWN,[[1.2,.17],[1.2,.62],[.9,.62],[.9,.42],[.7,.42],[.7,.17]]],[OWN,[[1.2,-.17],[1.2,-.62],[.9,-.62],[.9,-.42],[.7,-.42],[.7,-.17]]]],
hand:[[A,gon(16,1.05,0,.86)],[OWN,gon(12,.5)],[B,gon(8,.2)]],
blade:[[OWN,[[6.4,0],[4.6,.34],[4.1,.16],[.9,.24],[.9,-.24],[4.1,-.16],[4.6,-.34]]]],
hour:[[C,[[-.62,.85],[.62,.85],[.08,0],[.62,-.85],[-.62,-.85],[-.08,0]]],[OWN,[[-.4,-.8],[.4,-.8],[.02,-.32],[-.02,-.32]]],[OWN,[[-.3,.42],[.3,.42],[.04,.06],[-.04,.06]]],[A,bar(0,1,.85,.17)],[A,bar(0,-1,.85,.17)]],
flag:[[A,gon(24,1.5,0,1.38)],[OWN,gon(24,1.2)],...Array.from({length:12},(_,i)=>{const q=i*TAU/12;return[B,gon(4,i%3?.07:.13,q,i%3?.07:.13,cos(q)*.98,sin(q)*.98)]}),[B,[[-.07,-.15],[.07,-.15],[.04,.8],[-.04,.8]]],[B,[[-.07,-.12],[.07,-.12],[-.16,.62],[-.24,.58]]],[C,gon(8,.13)]]}}};

// Creature paint for any world: dark bodies with bright edges, or solid color with a dark outline in the light ones
const v3=a=>`vec3(${a.map(x=>x.toFixed(3))})`;
export const beastFor=r=>`uniform float night;varying float s;varying vec4 q;void main(){vec3 m=s<2.5?${v3(r.mats[0])}:s<3.5?${v3(r.mats[1])}:${v3(r.mats[2])};${r.light?
`float hit=max(0.,q.a-1.25);vec3 c=s<.5?clamp(q.rgb*.92,0.,1.):s<1.5?mix(vec3(.05,.13,.24),vec3(.01,.03,.08),night):m;if(s<.5||s>1.5)c=mix(c,vec3(1.),min(.85,hit));gl_FragColor=vec4(c,min(1.,q.a));`:
`float hit=max(0.,q.a-1.);gl_FragColor=s>.5&&s<1.5?vec4(q.rgb*(1.35+hit),min(1.,q.a)):s<.5?vec4(q.rgb*(.34+hit*.6),.95*min(1.,q.a)):vec4(m*(.62+hit*.6),.97*min(1.,q.a));`}}`;
