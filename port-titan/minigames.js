// Port Titan mini-games: games that a story brings with it as a script (story.minigames in stories.js, and the step "minigame").
// Used by index.html on both sides of a wall. PT_MINIGAMES.host(o) opens a mini-game from the game, and PT_MINIGAMES.guest(G) runs inside the box.
//
// A story can come from anyone, so its script never runs in the game's own page. It runs in a sandboxed frame with an origin of its own:
//   it cannot touch this page or read its storage, so saves, other stories and uploads stay out of reach;
//   its content security policy allows no connections, and the policy of index.html keeps the frame from going to another address;
//   it can only ask for the game's own model files and for the models of the story it came with, and it answers with whether it was won and two short texts.
// The frame holds a second copy of the game that has no menus, with the same floor and the same view, so that a mini-game can use all that the game can draw.
// It is told about one crew member (the one who plays) and how far this story has got. The button to leave belongs to this page and always stays on top.
//
// A script calls PT_MINIGAME(kit => ({load, start, frame, key, close, paused})). HISTORY.txt describes the kit (look for "mini-games").
window.PT_MINIGAMES=(()=>{
'use strict';
// What a mini-game may ask for. No part of a path may begin with a dot.
const FILE=/^packs(\/[A-Za-z0-9_-][\w.-]*)+\.(json|webp|png|jpg)$/,WAIT=60000;
const txt=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u0009\u000b-\u001f]/g,' ').trim().slice(0,n):'';
// "points=7, level=2" as {points: 7, level: 2}
function settings(s){
  const o={};if(s&&typeof s==='object'){for(const k of Object.keys(s))if(/^\w{1,30}$/.test(k)&&['string','number','boolean'].includes(typeof s[k]))o[k]=s[k];return o;}
  // a comma with no "name=" after it belongs to the words before it, as in "say=No, you are not"
  for(const p of String(s||'').split(/,(?=\s*\w{1,30}\s*=)/)){const m=/^\s*(\w{1,30})\s*=\s*([^]*?)[\s,]*$/.exec(p);if(m)o[m[1]]=m[2]!==''&&isFinite(m[2])?+m[2]:m[2];}return o;
}

/* ---------- the game's side ---------- */
// The game's own page with its scripts written into it, because a sandboxed frame may not load them from here. Scripts from another address stay as they are,
// and are the only ones the policy lets in.
async function page(){
  const get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error('');return r.text();},safe=t=>t.replace(/<\/(script)/gi,'<\\/$1').replace(/<!--/g,'<\\!--');
  let html=await get('index.html').catch(()=>'');if(!html.includes('src="minigames.js"'))html=await get(location.href.split('#')[0]);if(!html.includes('src="minigames.js"'))throw new Error('');
  const tags=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]).filter(u=>u!=='app.js'),far=u=>/^https:/.test(u),near=new Map();
  const read=l=>Promise.all(l.filter(u=>!far(u)).map(async u=>near.set(u,safe(await get(u)))));await read(tags);
  // the loaders that the game fetches when it needs them
  const later=[...[...near.values()].join('\n').matchAll(/['"]([^'"\s]+\/(?:GLTFLoader|SkeletonUtils)\.js)['"]/g)].map(m=>m[1]);await read(later);
  const put=u=>far(u)?'<script src="'+u+'"></'+'script>':'<script>'+near.get(u)+'\n</'+'script>';
  html=html.replace(/<link [^>]*>\n?/g,'').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,'').replace(/<script src="app\.js"><\/script>/,'')
    .replace(/<script src="([^"]+)"><\/script>/g,(m,u)=>put(u)+(/three\.min\.js$/.test(u)?later.map(put).join(''):''));
  const ok=[...tags,...later].filter(far);
  return html.replace('<head>',()=>'<head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' '+ok.join(' ')+'; style-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:; connect-src data: blob:; form-action \'none\'; base-uri \'none\'">'
    +'<script>'+PRELUDE+'</'+'script>');
}
// The first script in the frame. Files are asked for through the port, which arrives once the page has loaded.
const PRELUDE=`(()=>{'use strict';
let n=0,open;const port=new Promise(r=>{open=r;}),due=new Map(),K=window.PT_KIT={port,ask:async(kind,name)=>{const p=await port;return new Promise(r=>{due.set(++n,r);p.postMessage({t:'ask',n,kind,name});});}};
addEventListener('message',function f(e){if(e.source!==parent||!e.ports[0])return;removeEventListener('message',f);const p=e.ports[0];p.onmessage=e=>{const d=e.data;if(d.t==='file'){const r=due.get(d.n);due.delete(d.n);if(r)r(d.data);}else if(K.on)K.on(d);};K.first=e.data;open(p);});
for(const k of['RTCPeerConnection','webkitRTCPeerConnection','WebTransport','WebSocket','EventSource'])try{delete window[k];}catch(e){}
const own=window.fetch.bind(window);window.fetch=async(u,o)=>{u=String(u&&u.url||u);if(/^(data|blob):/.test(u))return own(u,o);const d=await K.ask('file',u);return new Response(d,{status:d==null?404:200});};
addEventListener('error',e=>{if(e.message)K.error=e.message;if(e.message&&K.on)port.then(p=>p.postMessage({t:'broken',text:String(e.message)}));});
})();`;
/* Opens a mini-game. o: code (its script), data (what the frame is told), file(kind, name) gives one of the files it may have, box (where the frame goes).
   Resolves once it is ready to play, or throws. play() starts a game and resolves with {won, title, text}, {left} or {broken}. */
async function host(o){
  let doc;try{doc=await page();}catch(e){throw new Error('The game could not be read. Check your connection and try again.');}
  const el=document.createElement('iframe'),ch=new MessageChannel(),port=ch.port1;let over=null,ready=null,bad=null,early=null;
  el.setAttribute('sandbox','allow-scripts allow-pointer-lock');el.setAttribute('allow','autoplay');el.title='Mini-game';el.srcdoc=doc;
  const shut=()=>{port.close();el.remove();};
  const finish=r=>{const f=over;over=null;if(f)f(r);};
  port.onmessage=async e=>{const d=e.data;if(!d||typeof d!=='object')return;
    if(d.t==='ask'){let data=null;const name=String(d.name);try{if(d.kind!=='file'||FILE.test(name))data=await o.file(String(d.kind),name);}catch(x){}try{port.postMessage({t:'file',n:+d.n,data:data==null?null:data});}catch(x){}}
    else if(d.t==='ready'){if(ready)ready();}
    else if(d.t==='end')finish({won:d.won===true,title:txt(d.title,80),text:txt(d.text,400)});
    else if(d.t==='broken'){const r=txt(d.text,200)||'unknown error';if(bad)bad(new Error(r));else if(over)finish({broken:r});else early=r;}};
  try{await new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('It took too long to start.')),WAIT);ready=()=>{clearTimeout(t);bad=null;res();};bad=e=>{clearTimeout(t);bad=null;rej(e);};o.quit=()=>bad&&bad(Object.assign(new Error(''),{left:true}));
    el.onload=()=>{el.onload=null;el.contentWindow.postMessage(Object.assign({code:o.code},o.data),'*',[ch.port2]);};o.box.prepend(el);});}catch(e){shut();throw e;}
  return{el,close:shut,leave(){finish({left:true});},
    play(){return new Promise(res=>{over=res;if(early)return finish({broken:early});port.postMessage({t:'start'});el.focus();});}};
}

/* ---------- inside the frame ---------- */
// G is what index.html hands over: open(data) builds the floor, and kit(data) gives what the script works with. Returns {frame, key, paused}.
function guest(G){
  const K=window.PT_KIT;let game=null,on=false;
  (async()=>{
    const port=await K.port,d=K.first,tell=m=>port.postMessage(m);
    try{
      await G.open(d);const kit=await G.kit(d);kit.end=r=>{if(!on)return;on=false;r=r||{};tell({t:'end',won:r.won===true,title:String(r.title||''),text:String(r.text||'')});};
      let make=null;window.PT_MINIGAME=f=>{make=f;};const s=document.createElement('script');s.textContent=d.code;document.head.append(s);
      if(typeof make!=='function')throw new Error(K.error||'The script never calls PT_MINIGAME().');const g=make(kit);if(!g||typeof g.start!=='function'||typeof g.frame!=='function')throw new Error('PT_MINIGAME() needs a function that returns {start, frame}.');if(g.load)await g.load();
      K.on=m=>{if(m.t!=='start')return;if(game&&g.close)g.close();game=g;on=true;g.start();focus();};
      tell({t:'ready'});
    }catch(e){tell({t:'broken',text:String(e&&e.message||e)});}
  })();
  return{frame:dt=>{if(game)game.frame(dt);},key:e=>{if(game&&game.key)game.key(e);},get paused(){return!!(game&&game.paused);}};
}
return{host,guest,settings};
})();
