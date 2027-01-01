// A small language model on the player's own device, to try out: ask.html asks it, and the settings (drawMind in game/saves.js) download it and choose it. The game itself does not use it.
// Nothing that is written there is sent anywhere.
//
// To offer another model, add it to MODELS: a .gguf that llama.cpp reads and that takes ChatML prompts (<|im_start|>), with its exact size in bytes. Name the exact revision in its address.
// The first one is the default. A download that is not exactly that size is turned away.
window.PT_LLM=(()=>{
'use strict';
const MODELS=[{id:'smollm2-135m',name:'SmolLM2 135M',about:'The small one. Quick, but often odd.',bytes:144811072,url:'https://huggingface.co/unsloth/SmolLM2-135M-Instruct-GGUF/resolve/9e6855bc4be717fca1ef21360a1db4b29d5c559a/SmolLM2-135M-Instruct-Q8_0.gguf'},
  {id:'smollm2-360m',name:'SmolLM2 360M',about:'Makes more sense, but takes about two to three times as long to answer. For a newer phone or a computer.',bytes:386404960,url:'https://huggingface.co/unsloth/SmolLM2-360M-Instruct-GGUF/resolve/391ed11137586e383b1be0fab9acf01d282c2e11/SmolLM2-360M-Instruct-Q8_0.gguf'},
  // These two were trained for their small size (QAD).
  {id:'lfm25-350m',name:'LFM2.5 350M',about:'Newer, and made for phones. Simple conversation.',bytes:219312832,url:'https://huggingface.co/LiquidAI/LFM2.5-350M-GGUF/resolve/657e078c94084481950a2d555a941481f715536b/LFM2.5-350M-QAD-Q4_0.gguf'},
  {id:'lfm25-1.2b',name:'LFM2.5 1.2B',about:'The best talker here, but slow. It needs a lot of memory, and may close the page on an older phone.',bytes:695755488,url:'https://huggingface.co/LiquidAI/LFM2.5-1.2B-Instruct-GGUF/resolve/8ed288026e23958ad9dfa92d53ed773a8eee7125/LFM2.5-1.2B-Instruct-QAD-Q4_0.gguf'}];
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
  if(m.id===model().id)rest();if(!window.caches)return;const c=await shelf();await c.delete(m.url);
  for(const x of MODELS)if(await c.match(x.url))return;await caches.delete(STORE);}

/* ---------- the model at work ---------- */
// It is loaded when it is asked something, and leaves the memory again after a while.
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
// How a reply is written, and a seed, which makes every one different.
const HOW={temperature:.7,top_k:40,top_p:.9,min_p:.05,repeat_penalty:1.1,max_tokens:36},dice=()=>1+Math.floor(Math.random()*1e9);
// One at a time: what is asked for later waits.
let queue=Promise.resolve();const inTurn=fn=>{const p=queue.then(fn,fn);queue=p.catch(()=>{});return p;};
// Goes on from a prompt as it stands, and hands over all that came. hear(text) gets it as it grows. how: HOW, and a seed if it has to be the same again.
// Once signal stops it, nobody waits for the model any longer. A graphics chip that had not said a word by then is not used again.
async function raw(text,how,hear,signal){
  let t='',heard=false;const once=async()=>{const at=await load();if(signal.aborted)return;clearTimeout(idle);
    try{await at.w.createCompletion({prompt:text,...HOW,seed:dice(),...how,cache_prompt:true,stream:true,abortSignal:signal,onData(c){heard=true;t+=c.choices[0]&&c.choices[0].text||'';hear(t);}});}
    catch(e){if(signal.aborted)return;if(at.gpu&&live){setGpu(false);rest();t='';return once();}throw e;}
    settle();};
  const work=inTurn(once);work.catch(()=>{});
  try{await Promise.race([work,new Promise(r=>signal.addEventListener('abort',r))]);}finally{if(signal.aborted&&!heard&&onGpu())leaveGpu();else stir();}
  return t;
}
return{MODELS,model,pick,size,ready,download,remove,load,rest,onGpu,lostGpu,useGpu,chip,raw,HOW};
})();
