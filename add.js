// Uploads songs straight from this device to the GitHub project. Nothing is accepted without the owner's own key,
// which is kept only in this browser and sent only to api.github.com
{
const API='https://api.github.com/repos/fullguar-cmyk/tape-drawer', STORE='songkey', MOST=35e6, BATCH=20, HEAVY=120e6;
const TYPES=/\.(mp3|m4a|mp4|m4v|mov|webm|wav|ogg|aac|flac)$/i, $=i=>document.getElementById(i), wait=s=>new Promise(r=>setTimeout(r,s*1000));
const mb=n=>Math.max(1,Math.round(n/1e6))+' MB', songs=n=>n+(n===1?' song':' songs'), say=t=>$('say').textContent=t;
let key='', list=[], busy=false, stop=false, live=null;
try{key=localStorage.getItem(STORE)||''}catch{}
$('make').href='https://github.com/settings/personal-access-tokens/new?'+new URLSearchParams({name:'Tape drawer uploads',description:'Lets my phone add songs to the tape drawer',target_name:'fullguar-cmyk',expires_in:'365',contents:'write'});
const view=()=>{$('setup').hidden=!!key;$('pick').hidden=!key||busy;$('forget').hidden=!key||busy;
const ready=list.filter(s=>s.todo), n=ready.filter(s=>s.on);for(const s of list)if(s.box){s.box.disabled=busy;s.box.hidden=!s.todo}all.hidden=busy||!key||ready.length<2;all.textContent=n.length===ready.length?'Untick all':'Tick all';$('up').hidden=!key||!busy&&!n.length;$('up').textContent=busy?'Stop':`Upload ${songs(n.length)} (${mb(n.reduce((t,s)=>t+s.file.size,0))})`;$('bar').hidden=!busy};
// Ready songs have a tick box. Tap anywhere on the row to leave a song out
document.head.append(Object.assign(document.createElement('style'),{textContent:'#files li{display:block;padding:0}#files li>*{display:flex;gap:14px;align-items:center;padding:12px 0;font-weight:500;-webkit-user-select:none;user-select:none}#files label{cursor:pointer}#files span{flex:1}#files input{flex:none;width:28px;height:28px;margin:0;accent-color:var(--ink)}'}));
const all=Object.assign(document.createElement('button'),{type:'button',className:'quiet',hidden:true});$('up').after(all);
all.onclick=()=>{const ready=list.filter(s=>s.todo), on=!ready.every(s=>s.on);for(const s of ready)s.box.checked=s.on=on;view()};
const forget=()=>{key='';try{localStorage.removeItem(STORE)}catch{}};
class Bad extends Error{constructor(status,after){super('GitHub said '+status);this.status=status;this.after=after}}
// XHR, because fetch can't report how much has been sent
const call=(method,path,body,onSent,using=key)=>new Promise((ok,no)=>{const x=live=new XMLHttpRequest();x.open(method,API+path+(method==='GET'?(path.includes('?')?'&':'?')+'t='+Date.now():''));
x.setRequestHeader('Authorization','Bearer '+using);x.setRequestHeader('Accept','application/vnd.github+json');if(body)x.setRequestHeader('Content-Type','application/json');
if(onSent)x.upload.onprogress=e=>onSent(e.loaded/e.total);
x.onload=()=>{if(x.status>=200&&x.status<300)try{ok(JSON.parse(x.responseText))}catch(e){no(e)}else no(new Bad(x.status,+x.getResponseHeader('retry-after')||0))};
x.onerror=x.onabort=()=>no(new Bad(0));x.send(body?JSON.stringify(body):null)});
// Try again when the signal drops or GitHub asks us to slow down
async function sure(f){for(let i=0;;i++)try{return await f()}catch(e){if(stop||!(e instanceof Bad)||i>4||![0,403,409,422,429,500,502,503,504].includes(e.status)||e.status===403&&!e.after)throw e;await wait(Math.min(90,e.after||2**i*2))}}

$('form').onsubmit=async e=>{e.preventDefault();const k=$('key').value.trim(), b=$('form').querySelector('button');
if(!k.startsWith('github_pat_')){say('That isn’t the right kind of key. Use the link in step 1. The key starts with “github_pat_”.');return}
b.disabled=true;say('Checking the key…');
try{await call('POST','/git/blobs',{content:'',encoding:'utf-8'},null,k);key=k;let kept=true;try{localStorage.setItem(STORE,k)}catch{kept=false}$('key').value='';say(kept?'Key saved. Choose your songs.':'The key works, but this browser won’t remember it after you close the page.');view()}
catch(x){say(x.status===0?'Couldn’t reach GitHub. Check your connection and try again.':x.status===401?'GitHub doesn’t recognise that key. Copy the whole key and paste it again.':'That key can’t add songs to the tape drawer. Make a new one, and pick tape-drawer in step 2.')}
b.disabled=false};
$('forget').onclick=()=>{forget();list=[];show();say('Key removed from this phone. To cancel it completely, delete it on GitHub too.');view()};
$('dir').onclick=()=>$('dirIn').click();$('some').onclick=()=>$('someIn').click();

function show(){$('files').textContent='';for(const s of list){const li=s.li=document.createElement('li'),row=document.createElement(s.todo?'label':'div'),a=document.createElement('span'),b=document.createElement('b');a.textContent=s.name;b.textContent=s.note;s.at=b;if(s.todo){const c=s.box=Object.assign(document.createElement('input'),{type:'checkbox',checked:s.on});c.onchange=()=>{s.on=c.checked;view()};row.append(c)}row.append(a,b);li.append(row);$('files').append(li)}}
const note=(s,t)=>{s.note=t;if(s.at)s.at.textContent=t};
const trouble=e=>{if(e.status===401){forget();return'Your key has stopped working. Make a new one with the steps above.'}return e.status===0?'Couldn’t reach GitHub. Check your connection and try again.':e.status===403||e.status===404?'GitHub refused the key. Remove it below and make a new one.':'GitHub had a problem. Try again in a few minutes.'};

$('dirIn').onchange=$('someIn').onchange=async e=>{const all=[...e.target.files];e.target.value='';if(!all.length)return;
const found=all.filter(f=>TYPES.test(f.name)&&!f.name.startsWith('.'));list=[];show();
if(!found.length){say('There are no songs in there. Pick the folder that has your music files.');view();return}
say('Looking through your songs…');
try{const have=new Map((await sure(()=>call('GET','/contents/'))).map(x=>[x.name,x.size]));
// Songs on the other site show up in the drawer too. An identical size means the same song, even if it was renamed
let old=0;const sizes=new Set(have.values());try{const r=await fetch(API.replace('tape-drawer','marrow-and-rouge')+'/contents/');if(r.ok)for(const x of await r.json())if(TYPES.test(x.name))sizes.add(x.size)}catch{}
for(const f of found.sort((a,b)=>a.name.length-b.name.length)){
// Same name but a different song: keep both. Nothing in the drawer is ever replaced
const dot=f.name.lastIndexOf('.'), stem=f.name.slice(0,dot), end=f.name.slice(dot);let name=f.name, i=2, same=f.size>1e5&&sizes.has(f.size);
while(!same&&have.has(name)){if(have.get(name)===f.size){same=true;break}name=`${stem} (${i++})${end}`}
if(same){old++;continue}const s={file:f,name,todo:false,note:''};if(!f.size)s.note='Empty file';else if(f.size>MOST)s.note='Too big ('+mb(f.size)+')';else{s.todo=s.on=true;s.note='Ready';have.set(name,f.size);sizes.add(f.size)}list.push(s)}
list.sort((a,b)=>b.todo-a.todo||a.name.localeCompare(b.name,undefined,{numeric:true}));show();const n=list.filter(s=>s.todo).length;
say((n?`${songs(n)} ready to upload.${n>1?' Tap a song to leave it out.':''}`:'Nothing new to upload.')+(old?` ${songs(old)} already in the drawer ${old===1?'is':'are'} hidden.`:''));
const total=[...have.values()].reduce((a,b)=>a+b,0);if(n&&total>950e6)say(`${songs(n)} ready, but that brings the drawer to ${mb(total)}. GitHub’s limit for a site is about 1,000 MB, so choose fewer songs.`)
}catch(x){say(trouble(x))}view()};

const read=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=()=>no(Error('read'));r.readAsDataURL(f)});
// Put a group of sent songs into the drawer in one go. Starts over from the newest version if something else changed meanwhile
const keep=group=>sure(async()=>{const ref=await call('GET','/git/ref/heads/main'), top=ref.object.sha, was=await call('GET','/git/commits/'+top);
const tree=await call('POST','/git/trees',{base_tree:was.tree.sha,tree:group.map(s=>({path:s.name,mode:'100644',type:'blob',sha:s.sha}))});
const c=await call('POST','/git/commits',{message:`Add ${songs(group.length)}`,tree:tree.sha,parents:[top]});await call('PATCH','/git/refs/heads/main',{sha:c.sha,force:false})});

$('up').onclick=async()=>{
if(busy){stop=true;live?.abort();$('up').disabled=true;say('Stopping…');return}
const todo=list.filter(s=>s.todo&&s.on), total=todo.reduce((t,s)=>t+s.file.size,0);busy=true;stop=false;view();
let sent=0, added=0, group=[], heavy=0, wrong=null, lock=null;const awake=async()=>{try{lock=await navigator.wakeLock.request('screen')}catch{}}, back=()=>{if(!document.hidden)awake()};
awake();document.addEventListener('visibilitychange',back);onbeforeunload=e=>e.preventDefault();
const flush=async()=>{if(!group.length)return;const g=group;group=[];heavy=0;await keep(g);for(const s of g){s.todo=false;s.added=true}added+=g.length};
try{for(const[i,s]of todo.entries()){if(stop)break;say(`Uploading ${i+1} of ${todo.length}. Keep this page open.`);note(s,'Uploading…');
let content;try{content=await read(s.file)}catch{note(s,'Couldn’t read it');sent+=s.file.size;continue}
s.sha=(await sure(()=>call('POST','/git/blobs',{content,encoding:'base64'},p=>{$('bar').value=(sent+p*s.file.size)/total}))).sha;
sent+=s.file.size;$('bar').value=sent/total;s.li.hidden=true;group.push(s);heavy+=s.file.size;if(group.length>=BATCH||heavy>HEAVY)await flush()}
}catch(x){if(!stop)wrong=x}
// Whatever was sent before a stop or a problem still gets added
const halted=stop;stop=false;try{await flush()}catch(x){wrong=wrong||x}
for(const s of todo)if(s.todo&&s.note!=='Couldn’t read it')note(s,'Not added yet');
list=list.filter(s=>!s.added);show();
busy=false;$('up').disabled=false;document.removeEventListener('visibilitychange',back);onbeforeunload=null;try{await lock?.release()}catch{}$('bar').value=0;
const left=todo.filter(s=>s.todo).length, done=added?`${songs(added)} added. Give ${added===1?'it':'them'} about 2 minutes to start playing.`:'';
say([done,wrong?trouble(wrong):halted?'Stopped.':left?`${songs(left)} couldn’t be read. Choose the folder again to retry.`:''].filter(Boolean).join(' '));view()};
view();
}
