// Comments that a small language model writes for the people in a story, on the player's own device. It is off until the player turns it on in the settings,
// which downloads the model once. Nothing the player does is sent anywhere. Used by game/story.js (COMMENTS), game/saves.js (the settings), replies.html and ask.html.
//
// To offer another model, add it to MODELS: a .gguf that llama.cpp reads and that takes ChatML prompts (<|im_start|>), with its exact size in bytes. Name the exact revision in its address.
// The first one is the default. A download that is not exactly that size is turned away.
window.PT_LLM=(()=>{
'use strict';
const MODELS=[{id:'smollm2-135m',name:'SmolLM2 135M',about:'The small one. Quick, but often odd.',bytes:144811072,url:'https://huggingface.co/unsloth/SmolLM2-135M-Instruct-GGUF/resolve/9e6855bc4be717fca1ef21360a1db4b29d5c559a/SmolLM2-135M-Instruct-Q8_0.gguf'},
  {id:'smollm2-360m',name:'SmolLM2 360M',about:'Makes more sense, but takes about two to three times as long to answer. For a newer phone or a computer.',bytes:386404960,url:'https://huggingface.co/unsloth/SmolLM2-360M-Instruct-GGUF/resolve/391ed11137586e383b1be0fab9acf01d282c2e11/SmolLM2-360M-Instruct-Q8_0.gguf'}];
// llama.cpp for the browser (llm/wllama.js) needs one of these two. The second is for browsers without the newest WebAssembly features, such as Safari.
// They come with the model, not with the game, and are used only if their contents have this key (keyOf in stories.js). Both must be of the version of llm/wllama.js.
const ENGINES={main:{bytes:10126184,key:'4479bbad00e1d88b434c846313ceac3e47b4fb96',url:'https://cdn.jsdelivr.net/npm/@wllama/wllama@4.1.0/esm/wasm/wllama.wasm'},
  compat:{bytes:16841276,key:'2e2607e958db4acb1938fdda61bced292eefbde8',url:'https://cdn.jsdelivr.net/npm/@wllama/wllama-compat@4.1.0/wasm/wllama.wasm'}};
const STORE='port-titan-llm',KEEP='portTitan.llm',IDLE=45e3;
// The same choice that wllama makes. The bytes are a tiny program that uses relaxed SIMD.
const relaxed=()=>WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,15,1,13,0,65,0,253,15,65,0,253,15,253,128,2,11]));
const engine=()=>!relaxed()||(!WebAssembly.Suspending&&!/Firefox\//.test(navigator.userAgent))?ENGINES.compat:ENGINES.main;
const read=()=>{try{return JSON.parse(localStorage.getItem(KEEP))||{};}catch(e){return{};}},write=o=>{try{localStorage.setItem(KEEP,JSON.stringify({...read(),...o}));}catch(e){}};
const model=()=>MODELS.find(m=>m.id===read().model)||MODELS[0];
const on=()=>!!read().on,turn=v=>{write({on:!!v});if(!v)rest();};
// Which model answers from now on.
const pick=id=>{if(model().id!==id)rest();write({model:id});};
const size=(m=model())=>m.bytes+engine().bytes;

/* ---------- the download ---------- */
const shelf=()=>{if(!window.caches)throw new Error('This browser cannot keep the model.');return caches.open(STORE);};
async function ready(m=model()){try{const c=await shelf();return!!(await c.match(m.url)&&await c.match(engine().url));}catch(e){return false;}}
const WRONG={net:'It could not be downloaded. Check your connection and try again.',half:'The download stopped halfway. Try again.',size:'The file that came is not the one the game expects.',full:'There is not enough free space for it on this device.'};
// Fetches one file into the shelf in a worker, because the 3D backdrop would hold it up here. Answers with ok, stop, or a word of WRONG. Nothing half is kept.
const FETCHER=`onmessage=async({data:{url,bytes,store}})=>{const c=await caches.open(store);let n=0,said=0,r=null,why='net';
  try{r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok||!r.body)throw 0;why='half';
    const count=new TransformStream({transform(u,to){n+=u.length;if(n>bytes){why='size';throw new Error('size');}const t=Date.now();if(t-said>150){said=t;postMessage(n);}to.enqueue(u);}});
    await c.put(url,new Response(r.body.pipeThrough(count),{headers:{'content-type':/wasm$/.test(url)?'application/wasm':'application/octet-stream'}}));
    if(n!==bytes){why='size';throw 0;}postMessage('ok');
  }catch(e){await c.delete(url).catch(()=>{});postMessage(e&&e.name==='QuotaExceededError'?'full':why);}}`;
const fetchOff=(f,tell,signal)=>new Promise(res=>{
  if(signal&&signal.aborted)return res('stop');const at=URL.createObjectURL(new Blob([FETCHER],{type:'text/javascript'})),w=new Worker(at),end=v=>{w.terminate();URL.revokeObjectURL(at);res(v);};
  w.onmessage=e=>typeof e.data==='number'?tell(e.data):end(e.data);w.onerror=()=>end('net');if(signal)signal.addEventListener('abort',()=>end('stop'));w.postMessage({url:f.url,bytes:f.bytes,store:STORE});});
// tell(bytes so far, bytes in all) hears how far it is. What is here already is not fetched again.
async function download(tell,signal,m=model()){
  const c=await shelf(),all=size(m);let done=0;
  if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate().catch(()=>null);if(e&&e.quota&&e.quota-e.usage<all*1.1-(await c.match(engine().url)?engine().bytes:0))throw new Error(WRONG.full);}
  for(const f of[engine(),m]){
    if(await c.match(f.url)){done+=f.bytes;tell(done,all);continue;}
    const got=await fetchOff(f,n=>tell(done+n,all),signal);
    if(got==='ok'&&f.key){const u=new Uint8Array(await(await c.match(f.url)).arrayBuffer());if(await PT_STORIES.keyOf(u)!==f.key){await c.delete(f.url);throw new Error(WRONG.size);}}
    if(got==='stop')throw new Error('Cancelled.');if(got!=='ok')throw new Error(WRONG[got]||WRONG.net);
    done+=f.bytes;
  }
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
}
// The engine goes with the last model.
async function remove(m=model()){
  if(m.id===model().id)turn(false);if(!window.caches)return;const c=await shelf();await c.delete(m.url);
  for(const x of MODELS)if(await c.match(x.url))return;await caches.delete(STORE);}

/* ---------- the model at work ---------- */
// It is loaded when a scene is about to need it, and leaves the memory again when nobody has spoken for a while.
let live=null,idle=0;
const rid=o=>{URL.revokeObjectURL(o.wasm);return Promise.race([o.w.exit().catch(()=>{}),new Promise(r=>setTimeout(r,3e3))]);};
const rest=()=>{clearTimeout(idle);const l=live;live=null;if(l)l.then(rid).catch(()=>{});};
const stir=()=>{clearTimeout(idle);idle=setTimeout(rest,IDLE);};
async function start(gpu){
  const c=await shelf(),e=engine(),[wasm,gguf]=await Promise.all([c.match(e.url),c.match(model().url)]);if(!wasm||!gguf)throw new Error('The model is not here.');
  const url=URL.createObjectURL(await wasm.blob()),{Wllama}=await import(new URL('llm/wllama.js',document.baseURI).href),mute=()=>{};
  const w=new Wllama({default:url},{suppressNativeLog:true,logger:{debug:mute,log:mute,warn:mute,error:mute}});w.setCompat({wasm:url});
  try{await w.loadModel([await gguf.blob()],{n_ctx:1024,n_threads:1,n_gpu_layers:gpu?99:0});}catch(x){URL.revokeObjectURL(url);w.exit().catch(()=>{});throw x;}
  return{w,wasm:url,gpu};
}
// The graphics chip (GPU) is used only if the player ticks it in the settings. If it fails, the processor takes over and the tick goes, and lost tells the settings so.
// If the page died while the chip was starting up, trying is still there, and the chip is left alone.
const onGpu=()=>!!read().gpu,lostGpu=()=>!!read().lost,settle=()=>{if(read().trying)write({trying:false});},setGpu=(v,lost=!v)=>write({gpu:v,lost});
const useGpu=v=>{setGpu(!!v,false);settle();rest();},chip=async()=>{try{return!!(navigator.gpu&&await navigator.gpu.requestAdapter());}catch(e){return false;}};
if(read().trying){setGpu(false);settle();}window.addEventListener('pagehide',settle);
function load(){
  stir();if(live)return live;
  const mine=live=(async()=>{
    if(!onGpu())return start(false);
    write({trying:true});try{return await start(true);}catch(e){setGpu(false);settle();return start(false);}})();
  mine.catch(()=>{if(live===mine)live=null;});return mine;
}
// The graphics chip gave no answer in time: back to the processor. What waited behind it is let go.
const leaveGpu=()=>{setGpu(false);settle();rest();queue=Promise.resolve();};
/* What the model is asked. o: {speaker, place, situation, crew, mood: a few words each, opening: the first words of the comment}.
   A model this small follows examples far better than instructions, so it sees five comments first. And it stays on the subject far better when it goes on from words that are there already. */
const plain=t=>String(t==null?'':t).replace(/<\|/g,'').replace(/\s+/g,' ').trim(),bare=t=>plain(t).replace(/^["“]+|["”]+$/g,'').trim();
const RULES='You write what people in a space adventure say when the crew of a small ship walks past. One short sentence, in their own voice, about what is going on.';
const EXAMPLES=[[{speaker:'a dock worker',place:'the docks of a space station',situation:'He hung four hundred flags for the ceremony.',crew:'a Terran, known for being kind',mood:'tired'},'Four hundred flags, and who do you think will take them down?'],
  [{speaker:'an old pilot',place:'the docks of a space station',situation:'He writes down every ship that lands.',crew:'two Martians, not known yet',mood:'friendly'},'You always park a bit crooked, and I like that.'],
  [{speaker:'a noodle seller',place:'a food stall',situation:'The big ceremony took all the customers.',crew:'a Jovian and a Terran, known for being selfish',mood:'suspicious'},"I've heard about you, so you pay before you eat."],
  [{speaker:'a traveller',place:'a waiting room',situation:'Her ship is six hours late.',crew:'a Venusian, known for being kind',mood:'bored'},'Six hours, and I have read this ticket nine times.'],
  [{speaker:'a guard',place:'a locked gate',situation:'Nobody may pass until the gate is mended.',crew:'a Holo and a Martian, not known yet',mood:'nervous'},"Please don't stand there, I'm nervous enough already."]];
function prompt(o){
  const part=(who,t)=>'<|im_start|>'+who+'\n'+t+'<|im_end|>\n',
    ask=x=>[['Speaker',x.speaker,100],['Place',x.place,80],['What is going on',x.situation,400],['Talking to',x.crew,160],['Mood',x.mood,100]].filter(l=>plain(l[1])).map(([k,v,n])=>k+': '+plain(v).slice(0,n)).join('\n');
  return part('system',plain(o.rules||RULES).slice(0,600))+EXAMPLES.map(([x,a])=>part('user',ask(x))+part('assistant',a)).join('')+part('user',ask(o))+'<|im_start|>assistant\n'+bare(o.opening).slice(0,80);
}
// The first sentence of what it wrote, or the first two if the first is very short. Empty if it is no use: cut off, out of character, from our own world, or only an echo.
const ODD=/\b(as an ai|ai (model|assistant)|language model|assistant|chatbot|i'm sorry, but|i can(no|')t (help|assist)|user|prompt|sentence|fuck\w*|shit\w*|bitch\w*|rap(e|ed|ist)|cunt\w*|nigg\w*|fag\w*|suicid\w*|kill yourself|(19|20)\d\d|pounds|dollars|euros|tv|internet|emails?)\b/i;
const words=t=>t.toLowerCase().replace(/[^a-z0-9' ]+/g,' ').trim();
function tidy(raw,o={}){
  const t=plain(String(raw||'').split('\n').find(l=>l.trim())||'').replace(/\([^)]*\)|\*[^*]*\*/g,' ').replace(/[{}"“”|]/g,'').replace(/\s+([.,!?])/g,'$1').replace(/\s+/g,' ').trim();
  const all=t.match(/[^.!?]+(?:[.!?]+(?=\s|$)|[.!?](?=\S))+/g)||[];let s=(all[0]||'').trim();if(s&&s.split(' ').length<4&&all[1])s+=' '+all[1].trim();
  if(s.length<4||s.length>170||s.split(' ').length<2||/^[^a-z]*[A-Z][\w ]{0,20}:/.test(s)||/[<>#\[\]]|\d\)|(\.\.|…)$/.test(s)||ODD.test(s))return'';
  // it has to add something to the words it was given, and not repeat an example
  if(words(s).split(' ').length<words(bare(o.opening)).split(' ').filter(Boolean).length+2||EXAMPLES.some(x=>words(x[1])===words(s)))return'';
  return s[0].toUpperCase()+s.slice(1);
}
const enough=(t,o)=>/[.!?]["”]?\s+\S/.test(t)&&tidy(t.replace(/\s+\S*$/,''),o);
// How a reply is written, and a seed, which makes every one different.
const HOW={temperature:.7,top_k:40,top_p:.9,min_p:.05,repeat_penalty:1.1,max_tokens:36},dice=()=>1+Math.floor(Math.random()*1e9);
// One at a time: what is asked for later waits.
let queue=Promise.resolve();const inTurn=fn=>{const p=queue.then(fn,fn);queue=p.catch(()=>{});return p;};
// A sentence, or an empty text when there is none worth showing within the time (ms). The caller then shows the line that the story has. The time is long, because nobody waits for it and a slow phone may need half a minute to read the examples once.
// tell(text, used) hears everything it wrote, for replies.html.
async function comment(o,time=120e3,tell){
  const stop=new AbortController(),clock=setTimeout(()=>stop.abort(),time),late=new Promise(res=>stop.signal.addEventListener('abort',()=>res('')));
  let heard=false;const work=inTurn(async()=>{
    let at=await load();const p=prompt(o);
    for(let i=0;i<4&&!stop.signal.aborted;i++){
      const lead=bare(o.opening);let t=lead;const cut=new AbortController(),end=()=>cut.abort();stop.signal.addEventListener('abort',end);
      try{await at.w.createCompletion({prompt:p,...HOW,seed:dice(),cache_prompt:true,stream:true,abortSignal:cut.signal,onData(c){heard=true;t+=c.choices[0]&&c.choices[0].text||'';if(enough(t,o))cut.abort();}});}catch(e){if(!cut.signal.aborted){if(!at.gpu||!live)throw e;setGpu(false);rest();at=await load();continue;}}
      settle();stop.signal.removeEventListener('abort',end);const s=tidy(t,o);if(tell)tell(t.trim(),!!s);if(s&&!stop.signal.aborted)return s;
    }
    return'';}).catch(()=>'');
  try{return await Promise.race([work,late]);}finally{clearTimeout(clock);if(stop.signal.aborted&&!heard&&onGpu())leaveGpu();else stir();}
}
// For ask.html: goes on from a prompt as it stands, and hands over all that came. hear(text) gets it as it grows. how: HOW, and a seed if it has to be the same again.
const raw=(text,how,hear,signal)=>inTurn(async()=>{
  const once=async()=>{const at=await load();let t='';clearTimeout(idle);
    try{await at.w.createCompletion({prompt:text,...HOW,seed:dice(),...how,cache_prompt:true,stream:true,abortSignal:signal,onData(c){t+=c.choices[0]&&c.choices[0].text||'';hear(t);}});}
    catch(e){if(!signal.aborted){if(at.gpu&&live){setGpu(false);rest();return once();}throw e;}}finally{settle();stir();}
    return t;};
  return once();});
return{MODELS,model,pick,size,on,turn,ready,download,remove,load,rest,onGpu,lostGpu,useGpu,chip,comment,raw,prompt,tidy,RULES,HOW};
})();
