// An endless dive into the Mandelbrot set, drawn with WebGL2.
// The deep maths (perturbation with rebasing) is drawn once per doubling into square "plates" that hold data, not colour.
// Every screen frame then colours and lights the plates from the music, so motion stays smooth at any depth.
// Each path flies up to one hidden copy of the set, into its edge, and on to another copy inside. The next path starts in there, so the zoom never cuts.
// name, x, y, period, size x, size y, most steps
const PLACES=[
['Coral reef','-0.273209442310060041337323720898','0.842191144553587912831634774219',70,-4.6912362796e-10,3.8765051947e-09,1184],
['Antler maze','0.396507757276463713099978053912','0.603109924747346068702400076151',72,1.5952642968e-08,1.9126690196e-08,1229],
['Lightning road','-0.174882590837901472635074346405','-1.071357779083123806317055729395',49,-4.2739791740e-08,-3.2790741573e-07,950],
['Fern cross','-1.407908572351105880397295005817','0.136942648680693060269564179890',84,-2.1432927955e-10,1.4639405142e-10,1313],
['Snow crown','-0.600493211863457303575381509554','0.664616275111246185594623261839',54,8.0646850856e-12,-5.1906187656e-12,1214],
['Ember forest','0.446058364405947213107094660997','0.373939983812223189419798161793',66,-1.0494482404e-10,-6.4019621021e-10,1343],
['Thorn star','-1.575931360052701243426428299665','0.000000000000000000000000000000',70,1.5586100876e-07,1.4598215226e-121,1205],
['Feather gate','0.397277444856727431560299166922','-0.603291600603328207312666424509',66,4.6547933466e-12,1.4903853791e-12,1280],
['Four winds','-1.765244692996266342292800629483','-0.011852918588720713269407542588',45,3.7942565655e-07,-2.0418689053e-07,950],
['Violet ridge','-0.154107141945654752811113888392','1.039112992297485415948486768690',48,6.3255675377e-08,-5.5979281670e-08,971],
['Frost lace','0.397296199117403373120765704331','0.604997611655834673429730402884',150,-2.8947816537e-12,1.0293592764e-11,2438],
['Sun wheel','-0.039148262899290394851429963614','-0.985320985390885940668789039212',50,-6.1097306004e-12,-1.1630277649e-13,1124],
['Fire canyon','0.387647371157124899975533443696','-0.568720158636369168787637451159',77,-1.2410051266e-08,-2.0375547419e-08,1223],
['Night garden','-0.157254543472758717987938086295','-1.039231429444510928357309679976',100,-1.8053944640e-10,-1.8823431137e-10,1508],
['Golden bridge','-0.157334300867813004469680265830','-1.039621529483792646830400864598',44,-1.4108646847e-08,2.8272009051e-08,1049],
['Jade spiral','-0.154140812251845629692262234903','1.039386661100346360977523306521',40,-6.5641919797e-11,4.4264965266e-11,953],
['Red river','-1.262712528359159862965444275578','-0.408392590936067278580076667793',105,6.0343833616e-12,2.6871454242e-12,1712],
['Autumn maze','0.396582859022363205130912643543','-0.605251582003585003251351369539',72,8.4366803221e-09,4.6496849209e-09,1361],
['Deep kelp','0.359763761815061244218116860755','0.685229092081099417391733734649',102,-2.2210158546e-12,-5.9313324134e-12,1724],
['Dragon path','-0.152655341352108379748366624737','1.037843343913256377571248205371',48,-9.0030161647e-08,6.3114009241e-09,974]];
// Colours run in a loop. Last one is the light on the edges
const COLOURS=[
['#050316','#1b1464','#3a4fd8','#59c9f5','#fdf6d8','#ffb347','#c2402a','#3b0b3f','#fff1c9'],
['#07020f','#3c0a52','#a3195b','#f0533f','#ffc15e','#fff3cf','#c96fb0','#40206f','#ffd9a0'],
['#01080c','#023a45','#0b8a7d','#7fe0a8','#f6f7c4','#e2a23b','#8b3a1d','#1d0f22','#c8fff0'],
['#030208','#1f1147','#5b2bd6','#c05cff','#ffb3ec','#fff2f7','#5fd0ff','#123a86','#bfe9ff'],
['#090302','#421008','#a83312','#f08a24','#ffe29a','#fdfbf0','#7f9fb5','#20344e','#ffcf87'],
['#020a06','#0d3b2a','#3f8f46','#c8d95a','#fff6c2','#ef8fa0','#8a2f73','#1d1240','#eaffb8'],
['#020410','#0a2a6b','#1f7fd6','#bfeaff','#ffffff','#a9b8d8','#4b4f8f','#120f34','#dff4ff'],
['#0b0209','#570f3f','#d81e5b','#ff7a8a','#ffe3d3','#5ad2c8','#12657f','#0b1d3f','#ffc0d0']];
const VERT=`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}`;
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`;
const PLATE=HEAD+`uniform sampler2D orbit;uniform float ext,side;uniform vec2 mid,mini;uniform int period,most;uniform bool shallow;
layout(location=0)out vec4 A;layout(location=1)out vec4 B;
vec2 mul(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
bool heart(vec2 c){float x=c.x-.25,q=x*x+c.y*c.y;return q*(q+x)<.25*c.y*c.y||(c.x+1.)*(c.x+1.)+c.y*c.y<.0625;}
void main(){
vec2 dc=(gl_FragCoord.xy/side*2.-1.)*ext;
A=vec4(.5,.5,0,1);B=vec4(.5,.5,.5,0);
if(shallow&&heart(mid+dc))return;
vec2 w=dc/length(mini);if(dot(w,w)<4.&&heart(mul(w,vec2(mini.x,-mini.y)/length(mini))*1.04))return;
vec2 d=vec2(0),z=vec2(0),der=vec2(0);int m=0,i=0;float s=.5,s0=.5,zz=0.;
for(;i<most;i++){
vec2 Z=texelFetch(orbit,ivec2(m,0),0).xy;
der=2.*mul(z,der);der.x+=ext;
d=mul(2.*Z+d,d)+dc;m++;
if(m==period){m=0;z=d;}else z=texelFetch(orbit,ivec2(m,0),0).xy+d;
zz=dot(z,z);
s0=s;s=mix(s,.5+z.x*z.y/max(zz,1e-30),.3);
if(zz>1e6)break;
if(zz<dot(d,d)){d=z;m=0;}}
if(i>=most)return;
float lg=log2(log2(zz)/19.93157),nu=float(i)+1.-lg,r=sqrt(zz),dl=max(length(der),1e-30),de=r*log(r)/dl;
float turn=.36*sqrt(nu)*6.2831853,fade=smoothstep(.0,2.2/side,de);
vec2 n=mul(z/r,vec2(der.x,-der.y)/dl);
A=vec4(.5+.5*fade*vec2(cos(turn),sin(turn)),clamp((log2(de)+15.)/18.,0.,1.),1);
B=vec4(.5+.5*n*fade,mix(s0,s,clamp(1.-lg,0.,1.)),shallow?pow(smoothstep(2.3,1.,length(mid+dc+vec2(.5,0))),1.6):1.);
// fine noise hides the steps between stored values
uvec3 h=uvec3(gl_FragCoord.xy,7u)*uvec3(1597334677u,3812015801u,2798796415u);h=(h.x^h.y^h.z)*uvec3(1597334677u,3812015801u,2798796415u);h^=h>>15;h*=2246822519u;h^=h>>13;
vec3 e=vec3(h)/4294967296.-.5;A.xyz+=e/1023.;B.xyz+=e.yzx/255.;}`;
const PAINT=HEAD+`uniform sampler2D a0,b0,a1,b1,a2,b2,lut,bars;uniform vec2 res;uniform float part,rot,twist,punch,drift,pal,pal2,mixp,lamp,bass,mid,high,beat,shine;uniform vec3 rings;uniform float show,second,third,hollow;
out vec4 o;
const float TAU=6.2831853;
vec4 A,B;
void lay(sampler2D a,sampler2D b,vec2 q,float j,float w){vec4 u=texture(a,q*.5+.5,-.35),v=texture(b,q*.5+.5,-.35);u.z=u.z*18.-15.+part-j;float e=max(abs(q.x),abs(q.y)),k=(j<.5?1.:smoothstep(1.,.86,e))*w;float m=mix(B.w,v.w,k),h=j<.5?1.:k*v.w/max(m,1e-4);A=mix(A,u,h);B=vec4(mix(B.xyz,v.xyz,h),m);}
vec3 dye(float t){return mix(textureLod(lut,vec2(t,(pal+.5)/8.),0.).rgb,textureLod(lut,vec2(t,(pal2+.5)/8.),0.).rgb,mixp);}
vec3 edge(){return mix(texelFetch(lut,ivec2(512,int(pal)),0).rgb,texelFetch(lut,ivec2(512,int(pal2)),0).rgb,mixp);}
void main(){
vec2 p=(gl_FragCoord.xy*2.-res)/length(res);float r=length(p),lr=log2(max(r,1e-4));
float an=rot+twist*lr;vec2 q=mat2(cos(an),sin(an),-sin(an),cos(an))*p*punch*exp2(-part);
A=B=vec4(0);lay(a0,b0,q,0.,1.);if(second>.5)lay(a1,b1,q*2.,1.,1.);if(third>.5)lay(a2,b2,q*4.,2.,smoothstep(0.,.6,part));
vec2 c=A.xy*2.-1.,n=B.xy*2.-1.;float amp=min(1.,length(c)),t=atan(c.y,c.x)/TAU,de=exp2(A.z),on=B.w;
// colour, washed to the average where the detail is finer than a pixel
float pos=fract(t+drift)*511./513.+.5/513.;
vec3 avg=textureLod(lut,vec2(.5,(pal+.5)/8.),9.).rgb,col=mix(avg,dye(pos),smoothstep(0.,.55,amp));
// two lamps over the relief
vec2 l1=vec2(cos(lamp),sin(lamp)),l2=vec2(cos(-lamp*.7+2.4),sin(-lamp*.7+2.4));
float d1=dot(n,l1),d2=dot(n,l2);
float gray=dot(col,vec3(.2126,.7152,.0722));col=max(vec3(0),mix(vec3(gray),col,1.18))*(.16+1.0*smoothstep(-1.,1.,d1));
float silk=B.z;col*=mix(1.,.45+1.25*smoothstep(.12,.88,silk),.55+.35*mid);
// each colour band is one slice of the sound, low notes to high
float bar=textureLod(bars,vec2(abs(fract(t+drift*.5)*2.-1.),.5),0.).r;col*=.72+bar*1.05+bass*.18;
vec3 lite=edge();
col+=lite*pow(max(d1,0.),14.)*(.16+.2*mid)*shine*amp;
col+=lite.zxy*pow(max(d2,0.),22.)*.10*shine*amp;
// glowing threads along the boundary
col*=1.-.62*exp(-de*42.);float g=.0011/(de+.0011);vec3 thread=mix(lite,dye(fract(t+drift+.4))*1.5,.62)*(.65+.7*silk);col+=thread*g*g*(.10+high*.55+beat*.22);col+=mix(lite,col,.5)*exp(-de*15.)*.05*(1.+bass*1.6);
// a soft ring of light runs outwards on each beat
vec3 e=(vec3(lr)-rings)*vec3(2.4);float ring=dot(exp(-e*e),vec3(1))*smoothstep(-7.,-2.,lr);col*=1.+ring*.55;
col*=on;
// inside the black there is only sound: rings of it, bass in the middle
float hear=textureLod(bars,vec2(clamp((lr+5.5)/6.,0.,1.),.5),0.).r,wave=.5+.5*cos(TAU*(lr*2.5-drift*9.));
col+=dye(fract(lr*.16-drift*1.5))*hear*hear*(.25+.75*wave*wave)*(.07+hollow*1.1)*(1.-on)*smoothstep(-6.5,-3.,lr);
o=vec4(col*show*(1.05-.3*r*r),1);}`;
const DOWN=HEAD+`uniform sampler2D src;uniform float first;out vec4 o;void main(){vec2 s=1./vec2(textureSize(src,0)),u=gl_FragCoord.xy*2.*s;vec3 c=(texture(src,u+s).rgb+texture(src,u-s).rgb+texture(src,u+vec2(s.x,-s.y)).rgb+texture(src,u+vec2(-s.x,s.y)).rgb)*.25;if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.45,1.5,l);c=min(c,vec3(6));}o=vec4(c,1);}`;
const UP=HEAD+`uniform sampler2D src;uniform vec2 to;out vec4 o;void main(){vec2 s=1./vec2(textureSize(src,0)),u=gl_FragCoord.xy/to;vec3 c=texture(src,u).rgb*4.;for(int i=-1;i<2;i+=2){c+=texture(src,u+vec2(i,0)*s).rgb*2.+texture(src,u+vec2(0,i)*s).rgb*2.+texture(src,u+vec2(i,i)*s).rgb+texture(src,u+vec2(i,-i)*s).rgb;}o=vec4(c/16.,1);}`;
const LAST=HEAD+`uniform sampler2D src,glow;uniform vec2 res;uniform float seed,split,haze,rush;out vec4 o;
vec3 film(vec3 x){x*=.92;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float grain(vec2 p){return fract(52.9829189*fract(dot(p+seed*5.588,vec2(.06711056,.00583715))));}
void main(){vec2 u=gl_FragCoord.xy/res,d=(u-.5)*split*dot(u-.5,u-.5);
// blur along the flight path, strongest at the edges, so the eye feels the speed
vec3 c=vec3(0);float j=grain(gl_FragCoord.xy);for(int i=0;i<6;i++){vec2 v=u-(u-.5)*rush*(float(i)+j)/6.;c+=vec3(texture(src,v+d).r,texture(src,v).g,texture(src,v-d).b);}
c=c/6.+texture(glow,u).rgb*haze;
c=film(c);c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
o=vec4(c+(grain(gl_FragCoord.xy)-.5)*(1.6/255.),1);}`;
// Exact start point, kept to 30 digits, then the reference path it follows
const BITS=128n;
const exact=s=>{const m=s[0]==='-',[a,b='']=s.replace('-','').split('.'),v=(BigInt(a+b)<<BITS)/10n**BigInt(b.length);return m?-v:v};
const num=v=>Number(v>>64n)/2**64;
function path(X,Y,p){const o=new Float32Array(512);let x=0n,y=0n;for(let i=0;i<p;i++){o[i*2]=num(x);o[i*2+1]=num(y);const t=(x*x-y*y>>BITS)+X;y=(x*y>>BITS-1n)+Y;x=t}return o}
const WIDE=4, SLOTS=4;
export function create(canvas){
const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});if(!gl)throw 0;
const soft=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');
const phone=matchMedia('(pointer:coarse)').matches;
function program(f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h)}
gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||gl.getShaderInfoLog(gl.getAttachedShaders(p)[1]));
const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}}
const plate=program(PLATE), paint=program(PAINT), down=program(DOWN), up=program(UP), last=program(LAST);
gl.bindVertexArray(gl.createVertexArray());gl.disable(gl.DITHER);
const tex=(min,mag,wrap=gl.CLAMP_TO_EDGE)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,min);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,mag);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
const bind=(P,n,i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(P.u[n],i)};
const target=(...t)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);t.forEach((x,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,x,0));gl.drawBuffers(t.map((_,i)=>gl.COLOR_ATTACHMENT0+i));return f};

// Colour loops, blended in OKLab so no step turns muddy
const lut=tex(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR);{
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4, rgb=h=>[1,3,5].map(i=>lin(parseInt(h.slice(i,i+2),16)/255));
const lab=([r,g,b])=>{const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]};
const back=([L,A,B])=>{const l=(L+.3963377774*A+.2158037573*B)**3,m=(L-.1055613458*A-.0638541728*B)**3,s=(L-.0894841775*A-1.291485548*B)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]};
const d=new Float32Array(513*8*4);COLOURS.forEach((c,j)=>{const k=c.slice(0,8).map(h=>lab(rgb(h)));for(let i=0;i<512;i++){const x=i/64,n=Math.floor(x),f=x-n,q=[0,1,2].map(v=>{const a=k[(n+7)&7][v],b=k[n&7][v],e=k[(n+1)&7][v],g=k[(n+2)&7][v],s=(e-a)*.42,t=(g-b)*.42;return b+s*f+(3*(e-b)-2*s-t)*f*f+(2*(b-e)+s+t)*f*f*f});q[0]=Math.max(0,q[0]);d.set([...back(q).map(v=>Math.max(0,v)),1],(j*513+i)*4)}d.set([...rgb(c[8]),1],(j*513+512)*4)});
// half floats, so every phone can blend them
const F=new Float32Array(1),I=new Int32Array(F.buffer),h=new Uint16Array(d.length);d.forEach((v,i)=>{F[0]=v;const b=I[0],e=(b>>23&255)-112;h[i]=e<=0?0:e<<10|b>>13&1023});
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,513,8,0,gl.RGBA,gl.HALF_FLOAT,h);gl.generateMipmap(gl.TEXTURE_2D)}
const bars=tex(gl.LINEAR,gl.LINEAR), calm=new Float32Array(64), bytes=new Uint8Array(64);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,64,1,0,gl.RED,gl.UNSIGNED_BYTE,bytes);

// Which place each plate shows
const chain=[];let order=[];
const deal=()=>{if(!order.length){order=PLACES.map((_,i)=>i);for(let i=order.length;i>1;){const j=Math.floor(Math.random()*i--);[order[i],order[j]]=[order[j],order[i]]}if(chain.length&&order[0]===chain[chain.length-1].i)order.reverse()}return order.shift()};
function link(start,i=deal()){const[name,x,y,period,sx,sy,most]=PLACES[i],size=Math.hypot(sx,sy),X=exact(x),Y=exact(y);
const orbit=tex(gl.NEAREST,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG32F,256,1,0,gl.RG,gl.FLOAT,path(X,Y,period));
const s={i,name,start,period,most,orbit,mini:[sx,sy],mid:[num(X),num(Y)],full:Math.log2(WIDE/size),end:start+Math.ceil(Math.log2(3.5/(.32*size)))};chain.push(s);return s}
const at=g=>{for(let k=chain.length;k--;)if(chain[k].start<=g){while(g>=chain[chain.length-1].end){link(chain[chain.length-1].end);k=chain.length-1}return chain[k]}return chain[0]};

const SIDES=[512,768,1024,1280,1536,2048];
let grade=phone?2:3, best=4, calmFor=0, slots=[], job=null, ready=-1, zoom=.35, cap=60000, base=.0167, late=0, W=0, H=0, scene, sceneF, mips=[], show=0;
function fit(k,n){let s=slots[k];if(s?.n===n)return s;if(s){gl.deleteTexture(s.a);gl.deleteTexture(s.b);gl.deleteFramebuffer(s.f)}const levels=Math.floor(Math.log2(n))+1;
const a=tex(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR);gl.texStorage2D(gl.TEXTURE_2D,levels,gl.RGB10_A2,n,n);const b=tex(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR);gl.texStorage2D(gl.TEXTURE_2D,levels,gl.RGBA8,n,n);return slots[k]={n,a,b,f:target(a,b),g:-1}}
const has=g=>slots[g%SLOTS]?.g===g;
function work(px,dt){ // draw the next piece of the next plate
const L=Math.floor(zoom);if(ready<L-1){ready=L-1;job=null}if(!job){if(ready+1>L+2)return false;const g=ready+1,s=at(g);job={g,s,y:0,n:g-s.start,slot:fit(g%SLOTS,SIDES[grade]),spent:0}}
const{g,s,n,slot}=job, side=slot.n, ext=WIDE*2**-n;slot.g=-1;job.spent+=dt;
gl.bindFramebuffer(gl.FRAMEBUFFER,slot.f);gl.viewport(0,0,side,side);
if(n>s.full+3){gl.clearBufferfv(gl.COLOR,0,[.5,.5,0,1]);gl.clearBufferfv(gl.COLOR,1,[.5,.5,.5,0]);job.y=side}
else{const rows=Math.max(2,Math.min(side-job.y,Math.round(px/side)));gl.useProgram(plate.p);bind(plate,'orbit',0,s.orbit);const u=plate.u;gl.uniform1f(u.ext,ext);gl.uniform1f(u.side,side);gl.uniform2f(u.mid,...s.mid);gl.uniform2f(u.mini,...s.mini);gl.uniform1i(u.period,s.period);gl.uniform1i(u.most,s.most);gl.uniform1i(u.shallow,n<9);
gl.enable(gl.SCISSOR_TEST);gl.scissor(0,job.y,side,rows);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST);job.y+=rows}
if(job.y>=side){for(const t of[slot.a,slot.b]){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D)}slot.g=ready=g;
// Never slow the flight for sharpness: a slow device gets smaller plates, a fast one gets bigger ones
if(dt&&n<=s.full+3){if(g-zoom<1.05&&show){grade=Math.max(0,grade-1);calmFor=0}else if(job.spent*3<1/Math.max(.3,speed)&&++calmFor>5&&grade<best){grade++;calmFor=0}}job=null}
return true}
function size(w,h){if(w===W&&h===H)return;W=canvas.width=w;H=canvas.height=h;
const d=Math.hypot(w,h);best=d>1300?phone?4:5:d>1050?3:2;grade=Math.min(grade,best);
for(const m of[scene&&{t:scene,f:sceneF},...mips])if(m){gl.deleteTexture(m.t);gl.deleteFramebuffer(m.f)}
const make=(x,y)=>{const t=tex(gl.LINEAR,gl.LINEAR);if(soft)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,x,y,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,x,y,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return{t,f:target(t),x,y}};
const m=make(w,h);scene=m.t;sceneF=m.f;mips=[];for(let x=w,y=h,i=0;i<6&&Math.min(x,y)>12;i++){x=Math.max(1,x>>1);y=Math.max(1,y>>1);mips.push(make(x,y))}}

let rot=Math.random()*6, drift=Math.random(), lamp=Math.random()*6, twist=0, speed=1, energy=.5, beat=0, rush=0, pal=0, pal2=0, mixp=1, shine=1, held=0, ringAt=[9,9,9], ringN=0, seed=0;
const next=()=>{pal=pal2;let n;do n=Math.floor(Math.random()*COLOURS.length);while(n===pal);pal2=n;mixp=0;shine=.7+Math.random()*.8;held=0};
link(0);pal2=Math.floor(Math.random()*COLOURS.length);pal=pal2;
let dead=false;canvas.addEventListener('webglcontextlost',()=>{dead=true});
return{
get dead(){return dead},
get name(){return at(Math.floor(zoom+1)).name},
size,look:next,
render(a){
const dt=a.dt*a.pace, L0=Math.floor(zoom), hit=a.beats?a.tick:a.hit;beat=hit?1:beat*Math.exp(-a.dt*4.5);energy+=(a.bass*.6+a.mid*.9-energy)*Math.min(1,a.dt*.9);
// Spare time goes to the next plate: only as much as it needs, and less if the screen starts to stutter
const gap=a.gap||0;if(gap>.004)base=Math.min(base*1.003,Math.max(.006,gap));late=gap>base*1.7||gap>.036?late+1:0;if(late>1)cap=Math.max(12000,cap*.75);else cap=Math.min(1.5e6,cap*1.02);
if(!show)for(let i=0;i<3&&ready<L0+1;i++)work(cap*1.5,a.dt/3);
else{const g=job?job.g:ready+1, side=job?job.slot.n:SIDES[grade], left=(side-(job?job.y:0))*side, time=Math.max(.05,(g-1.2-zoom)/Math.max(.3,speed));work(Math.min(cap,Math.max(side*4,left/time*Math.max(.004,a.dt)*1.5)),a.dt)}
// The flight: a surge on every beat, so it runs at the song's own tempo
const n0=at(L0), n=zoom-n0.start, hush=n>n0.full-.3||n<1.5&&n0.start>0;
let step;if(a.beats){const t=a.bpm/60;step=a.move*Math.max(.8,Math.min(1.5,.72*t))/t}else step=a.dt*(.45+1.5*beat);
step*=a.pace*(.75+.5*Math.min(1,energy))*(hush?1.6:1);
const was=zoom;if(has(L0))zoom=Math.min(zoom+step,Math.max(zoom,ready+.97));
const now=a.dt?(zoom-was)/a.dt:0;speed+=(now-speed)*Math.min(1,a.dt*.8);rush+=(now-rush)*Math.min(1,a.dt*18);
const L=Math.floor(zoom), s=at(L), S=[0,1,2].map(j=>slots[(L+j)%SLOTS]);while(chain.length>1&&chain[1].start<=L){gl.deleteTexture(chain[0].orbit);chain.shift()}
if(has(L)&&has(L+1))show=Math.min(1,show+a.dt*1.4);
// New colours every so often, on a beat
held+=a.dt;mixp=Math.min(1,mixp+a.dt/2.2);if(held>26&&hit&&mixp>=1)next();
rot+=dt*(.02+a.mid*.04);drift+=dt*(.006+a.mid*.02+beat*.05);lamp+=dt*(.25+a.high*.6);twist+=((a.bass-.4)*.10-twist)*Math.min(1,dt*1.2);
if(hit&&a.bass>.08){ringAt[ringN]=0;ringN=(ringN+1)%3}ringAt=ringAt.map(v=>v+a.dt);
for(let i=0;i<64;i++){calm[i]+=(a.bars[i]-calm[i])*Math.min(1,a.dt*(a.bars[i]>calm[i]?22:6));bytes[i]=calm[i]}
gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,bars);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,64,1,gl.RED,gl.UNSIGNED_BYTE,bytes);
if(!has(L)||!show){if(!show){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)}return}
const deep=zoom-s.start-s.full, young=s===chain[0]&&s.start===0?9:zoom-s.start, bump=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}, hush0=Math.max(bump(.2,1.6,deep),1-bump(-.5,1.5,young));
const two=has(L+1), three=two&&has(L+2), u=paint.u;
gl.bindFramebuffer(gl.FRAMEBUFFER,sceneF);gl.viewport(0,0,W,H);gl.useProgram(paint.p);
[S[0],two?S[1]:S[0],three?S[2]:S[0]].forEach((x,j)=>{bind(paint,'a'+j,j*2,x.a);bind(paint,'b'+j,j*2+1,x.b)});bind(paint,'lut',6,lut);bind(paint,'bars',7,bars);
const f={part:zoom-L,rot,twist,punch:1-.022*beat*a.pace,drift:drift%2,pal,pal2,mixp:mixp*mixp*(3-2*mixp),lamp,bass:a.bass,mid:a.mid,high:a.high,beat:beat*a.pace,shine,show:show*show,hollow:hush0};for(const k in f)gl.uniform1f(u[k],f[k]);
gl.uniform1f(u.second,+two);gl.uniform1f(u.third,+three);gl.uniform2f(u.res,W,H);gl.uniform3f(u.rings,...ringAt.map(v=>-6+v*9));gl.drawArrays(gl.TRIANGLES,0,3);
// Glow
gl.useProgram(down.p);let from=scene;mips.forEach((m,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,m.f);gl.viewport(0,0,m.x,m.y);bind(down,'src',0,from);gl.uniform1f(down.u.first,i?0:1);gl.drawArrays(gl.TRIANGLES,0,3);from=m.t});
gl.useProgram(up.p);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=mips.length-1;i>0;i--){const m=mips[i-1];gl.bindFramebuffer(gl.FRAMEBUFFER,m.f);gl.viewport(0,0,m.x,m.y);bind(up,'src',0,mips[i].t);gl.uniform2f(up.u.to,m.x,m.y);gl.drawArrays(gl.TRIANGLES,0,3)}gl.disable(gl.BLEND);
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(last.p);bind(last,'src',0,scene);bind(last,'glow',1,mips[0].t);gl.uniform2f(last.u.res,W,H);gl.uniform1f(last.u.seed,seed=(seed+1)%64);gl.uniform1f(last.u.split,.003+beat*a.pace*.008);gl.uniform1f(last.u.haze,.11+a.bass*.05);gl.uniform1f(last.u.rush,Math.min(.05,rush*.014));gl.drawArrays(gl.TRIANGLES,0,3)}
}}
