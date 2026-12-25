// The installable version's own part of the title screen: install, download everything, update.
(()=>{
'use strict';
const title=document.getElementById('title');if(!title)return;
const css=document.createElement('style');
css.textContent='#title{justify-content:safe center}#appBox{display:grid;gap:8px;width:min(320px,100%);justify-items:stretch}#appBox:empty{display:none}#appBox .mini{min-height:44px;font-size:15px}#appBox p{font-size:14px;opacity:.9}#appBar{height:6px;border-radius:3px;background:rgba(160,200,255,.2);overflow:hidden}#appBar i{display:block;height:100%;width:0;background:var(--cyan)}#appBox [hidden]{display:none}';
document.head.append(css);
const box=document.createElement('div');box.id='appBox';title.append(box);
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;e.hidden=true;box.append(e);return e;};
const upd=make('button','go','Update and restart'),inst=make('button','mini','Install as an app'),off=make('button','mini',''),bar=make('div');bar.id='appBar';bar.append(document.createElement('i'));
const say=make('p');say.setAttribute('role','status');
const tell=t=>{say.textContent=t;say.hidden=!t;};
const installed=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;

// Install. Chrome, Edge and Samsung Internet offer a prompt; on iPhone and iPad the player does it from the Share menu.
let ask=null;const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;inst.hidden=installed();});
addEventListener('appinstalled',()=>{ask=null;inst.hidden=true;tell('Port Titan is installed. Open it from your home screen or app list.');});
if(apple&&!installed())inst.hidden=false;
inst.onclick=async()=>{
  if(ask){const a=ask;ask=null;inst.hidden=true;a.prompt();return;}
  tell('Tap the Share button, then Add to Home Screen. Do this before you start a game: the installed app keeps its own saves, apart from the ones here.');
};

if(!('serviceWorker'in navigator))return;
const sw=navigator.serviceWorker;
// Files the page asked for before the service worker was ready are kept now.
const first=!sw.controller;let going=false;
sw.addEventListener('controllerchange',()=>{
  if(going)return location.reload();
  if(first&&sw.controller)sw.controller.postMessage({type:'keep',urls:performance.getEntriesByType('resource').map(r=>r.name)});
});
// The backdrop holds still while the browser looks for an update and fetches it, for 12 seconds at most.
let calm=0;const quiet=on=>{clearTimeout(calm);window.ptQuiet=on;if(on)calm=setTimeout(()=>quiet(false),12000);};
let waiting=null;const offer=w=>{waiting=w;upd.hidden=false;};
upd.onclick=()=>{going=true;quiet(true);upd.disabled=true;waiting.postMessage({type:'switch'});};
sw.register('sw.js').then(reg=>{
  if(reg.waiting&&sw.controller)offer(reg.waiting);
  reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed'&&sw.controller)offer(w);if(w.state==='installed'||w.state==='redundant')quiet(going);});});
  // Look for an update at every visit to the title screen: when the game opens, when the player comes back to it from a game or another
  // screen, and when the app comes to the front with it showing. During a game, coming to the front looks once an hour.
  let looking=false,last=Date.now();
  const check=()=>{if(looking||going||!sw.controller)return;looking=true;last=Date.now();quiet(true);
    reg.update().then(r=>{if(!r.installing)quiet(going);},()=>quiet(going)).then(()=>{looking=false;});};
  // A moment later, so that the backdrop is drawn before it holds still.
  let soon=0;const visit=()=>{clearTimeout(soon);soon=setTimeout(check,400);};
  visit();
  // The story editor opens over the title screen, so closing it is a visit too.
  const over=document.getElementById('edwrap'),here=()=>!title.hidden&&!(over&&!over.hidden);let was=here();
  const eye=new MutationObserver(()=>{const now=here();if(now&&!was)visit();was=now;});
  for(const e of[title,over])if(e)eye.observe(e,{attributes:true,attributeFilter:['hidden']});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(here()||Date.now()-last>36e5))visit();});
}).catch(()=>{});

// Download everything. Without it, each character is kept the first time it appears.
const files=()=>new Promise((res,rej)=>{const ch=new MessageChannel();ch.port1.onmessage=e=>res(e.data.files);setTimeout(()=>rej(new Error()),8000);sw.controller.postMessage({type:'files'},[ch.port2]);});
const missing=async()=>{const all=await files(),c=await caches.open('port-titan-app'),had=new Set((await c.keys()).map(r=>r.url));return all.filter(f=>!had.has(f.key));};
const mb=n=>Math.max(1,Math.round(n/1e6))+' MB',sum=l=>l.reduce((n,f)=>n+f.bytes,0);
let stop=null;
async function look(){try{const l=await missing();off.hidden=!l.length;off.textContent='Download everything ('+mb(sum(l))+')';return l;}catch(e){off.hidden=true;return null;}}
off.onclick=async()=>{
  if(stop){stop.abort();return;}
  const list=await look();if(!list||!list.length)return;
  const total=sum(list),fill=bar.firstChild;let done=0,why='';stop=new AbortController();const mine=stop;
  try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist();}catch(e){}
  try{const s=await navigator.storage.estimate();if(s.quota-s.usage<total*1.1)why='There is not enough free space for the whole game.';}catch(e){}
  off.textContent='Stop the download';fill.style.width='0';bar.hidden=false;
  const cache=await caches.open('port-titan-app'),queue=list.slice();
  const show=()=>{fill.style.width=done/total*100+'%';tell('Downloaded '+Math.round(done/1e6)+' of '+mb(total)+'. You can play while it runs.');};
  const work=async()=>{while(queue.length&&!why&&!mine.signal.aborted){const f=queue.shift();
    try{
      // Through the service worker, which keeps the file; the check makes sure it did.
      const r=await fetch(f.url,{signal:mine.signal});if(!r.ok)throw new Error();const copy=r.clone();await r.blob();
      if(!await cache.match(f.key))await cache.put(f.key,copy);
      done+=f.bytes;show();
    }catch(e){if(!mine.signal.aborted)why=e&&e.name==='QuotaExceededError'?'The browser ran out of space.':'The download stopped. Check your connection and try again. What arrived is kept.';}}};
  if(!why){show();await Promise.all([work(),work(),work()]);}
  stop=null;bar.hidden=true;await look();
  tell(why||(mine.signal.aborted?'Stopped. What arrived is kept.':'Everything is downloaded. The whole game now works without a connection.'));
};
sw.ready.then(()=>{if(sw.controller)look();else sw.addEventListener('controllerchange',look,{once:true});});
// Coming back to the title screen after playing, the size left may be smaller.
new MutationObserver(()=>{if(!title.hidden&&!stop&&sw.controller)look();}).observe(title,{attributes:true,attributeFilter:['hidden']});
})();
