// Lets a TV remote work the whole site: arrows move, OK presses, Back goes back
{
const root=document.documentElement, $=i=>document.getElementById(i), DIR={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
// Phones have no arrow keys, so arrows on Android mean a remote. On a computer, arrows still scroll the page
const tv=/[?&]tv\b/.test(location.search)||/Android|\bTV\b|SmartTV|Tizen|Web0S|AFT/i.test(navigator.userAgent)||/arm|aarch/i.test(navigator.platform||'')&&!/iPhone|iPad|Mac/i.test(navigator.platform||'');
const touch=matchMedia('(any-pointer:coarse)').matches;
const me=window.remote={tv:tv&&!touch||/[?&]tv\b/.test(location.search),on:false,quiet:0};me.on=me.tv;
document.head.append(Object.assign(document.createElement('style'),{textContent:`.remote :focus{outline:4px solid #fff!important;outline-offset:0!important;box-shadow:0 0 0 9px #e8372c!important;position:relative;z-index:1}.remote #list button:focus{border-radius:8px}.remote #list .sh{visibility:hidden}.remote #game h2:focus,.remote #game .menu:focus{outline:0!important;box-shadow:none!important}.remote main{padding-bottom:40vh}`}));
const mark=()=>{me.on=true;root.classList.add('remote')};if(me.tv)mark();
const game=()=>window.arcade, viz=()=>document.querySelector('#viz.open');
const scope=()=>game()?.open?document.querySelector('#game .menu'):viz()||document.body;
const all=s=>[...s.querySelectorAll('button,select,input,a[href]')].filter(e=>!e.disabled&&!e.matches('#list .sh')&&(s!==document.body||!e.closest('#game,#viz'))&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
const text=e=>e?.matches?.('input:not([type=range])');
let last=null, pending=null, depth=0, skip=false, idle=0;
const flush=()=>{if(!pending)return;clearTimeout(pending.t);const e=pending.e;pending=null;e.dispatchEvent(new Event('change',{bubbles:true}))};
function go(e){flush();if(text(e)){e.readOnly=true;e.addEventListener('blur',()=>{e.readOnly=false},{once:true})}e.focus({preventScroll:true});last=e;e.scrollIntoView({block:e.closest('#list')?'center':'nearest'});if(e.closest('#keys,#deck'))scrollTo(0,0)}
const first=s=>s===document.body?$('play'):s.querySelector('.go')||s.querySelector('[aria-pressed=true]')||all(s)[0];
function move(s,d){
const a=document.activeElement, here=s.contains(a)&&a!==document.body&&a.tagName!=='H2'?a:last&&s.contains(last)&&last.getClientRects().length?null:undefined;
if(!here){const e=here===null?last:first(s);if(e)go(e);return}
const r=here.getBoundingClientRect(), [x,y]=d;let best=null,low=1e9;
for(const e of all(s)){if(e===here)continue;const q=e.getBoundingClientRect(), along=x>0?q.left-r.right:x<0?r.left-q.right:y>0?q.top-r.bottom:r.top-q.bottom;if(along<-6)continue;
const apart=x?Math.max(0,q.top-r.bottom,r.top-q.bottom):Math.max(0,q.left-r.right,r.left-q.right), mid=x?Math.abs(q.top+q.height/2-r.top-r.height/2):Math.abs(q.left+q.width/2-r.left-r.width/2);
if(x&&apart>0)continue;const cost=Math.max(0,along)+apart*2+mid*.15;if(cost<low){low=cost;best=e}}
if(best)go(best);else if(y)(s===document.body?window:s).scrollBy(0,y*140)}
// Back: out of a game or the visualizer, then up to the player, then off the site
function back(){flush();const s=scope();if(game()?.open)return game().back();if(viz()){const b=viz().querySelectorAll('button');b[b.length-1].click();return true}
if($('list').contains(document.activeElement)){go($('play'));return true}return false}
let spot=location.hash;addEventListener('popstate',e=>{if(location.hash!==spot){spot=location.hash;if(depth)history.replaceState({r:depth},'');return}const n=e.state?.r||0;if(skip||n>=depth)return;depth=n;if(!back()&&depth){skip=true;history.go(-depth);depth=0;setTimeout(()=>skip=false,300)}});
addEventListener('keydown',e=>{
const code=e.keyCode, odd=!e.key||e.key==='Unidentified', k=odd?{37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',13:'Enter',23:'Enter',4:'GoBack',19:'ArrowUp',20:'ArrowDown',21:'ArrowLeft',22:'ArrowRight'}[code]:e.key==='Select'?'Enter':e.key;
if(k==='GoBack'||k==='BrowserBack'||code===10009||code===461){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!back())history.back();return}
const d=DIR[k], open=game()?.open;if(!d&&k!=='Enter'||e.ctrlKey||e.altKey||e.metaKey)return;if(!tv&&!open)return;
if(d)mark();if(!me.on)return;
if(tv&&depth<3)history.pushState({r:++depth},'');
if(game()?.live)return;
const s=scope(), a=document.activeElement;
if(viz()&&!open){clearTimeout(idle);idle=setTimeout(()=>{if(viz()&&viz().contains(document.activeElement))document.activeElement.blur()},5000)}
if(k==='Enter'){if(performance.now()<me.quiet){e.preventDefault();e.stopImmediatePropagation();return}
if(!s.contains(a)||a===document.body)return;if(text(a)){if(a.readOnly){e.preventDefault();a.blur();a.readOnly=false;a.focus();a.select?.()}else{e.preventDefault();e.stopImmediatePropagation();a.blur();go(a)}return}
if(a.tagName==='SELECT'){flush();return}
if(a.tagName==='BUTTON'||a.tagName==='A'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){flush();a.click()}}return}
if(text(a)&&!a.readOnly&&d[0]&&a.value)return;
e.preventDefault();
if(d[0]&&a.id==='seek'){const v=$('v');if(isFinite(v.duration))v.currentTime=Math.max(0,Math.min(v.duration-1,v.currentTime+d[0]*10));return}
if(d[0]&&a.tagName==='SELECT'&&s.contains(a)){const n=a.options.length;a.selectedIndex=(a.selectedIndex+d[0]+n)%n;clearTimeout(pending?.t);pending={e:a,t:setTimeout(flush,450)};return}
move(s,d)},true);
if(me.tv)addEventListener('tapes',()=>setTimeout(()=>{if(document.activeElement===document.body)go($('play'))}),{once:true});
}
