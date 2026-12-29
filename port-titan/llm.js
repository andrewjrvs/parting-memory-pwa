// Replies that a small language model writes for a story's characters, on the player's own device. It is off until the player turns it on in the settings,
// which downloads the model once. Nothing the player does is sent anywhere. Used by game/story.js (speak) and game/saves.js (the settings).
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
/* What the model is asked. o: {context, knows: [sentences, the last one says what is going on], examples: [[the crew says, the answer], ...], past: the same for what was really said, cue: what the crew just said or did}.
   A model this small follows examples far better than instructions, so the examples and the past are put to it as if they had been said. */
const plain=t=>String(t==null?'':t).replace(/<\|/g,'').replace(/\s+/g,' ').trim(),bare=t=>plain(t).replace(/^["“]+|["”]+$/g,'').trim();
function prompt(o){
  const part=(who,t)=>'<|im_start|>'+who+'\n'+t+'<|im_end|>\n';
  return part('system',[o.context,...o.knows||[],'You answer in one short sentence.'].map(plain).filter(Boolean).join(' ').slice(0,1500))+
    [...(o.examples||[]).slice(0,6),...(o.past||[]).slice(-2)].map(([q,a])=>part('user',bare(q).slice(0,160))+part('assistant',bare(a).slice(0,160))).join('')+part('user',bare(o.cue).slice(0,200))+'<|im_start|>assistant\n';
}
// The first sentence of what it wrote, or the first two if the first is very short. Empty if it is no use: cut off, out of character, or only an echo.
const ODD=/\b(as an ai|ai (model|assistant)|language model|assistant|chatbot|i'm sorry, but|i can(no|')t (help|assist)|user|prompt|sentence|fuck\w*|shit\w*|bitch\w*|rap(e|ed|ist)|cunt\w*|nigg\w*|fag\w*|suicid\w*|kill yourself)\b/i;
const words=t=>t.toLowerCase().replace(/[^a-z0-9' ]+/g,' ').trim();
function tidy(raw,o={}){
  const t=plain(String(raw||'').split('\n').find(l=>l.trim())||'').replace(/\([^)]*\)|\*[^*]*\*/g,' ').replace(/[{}"“”|]/g,'').replace(/\s+([.,!?])/g,'$1').replace(/\s+/g,' ').trim();
  const all=t.match(/[^.!?]+(?:[.!?]+(?=\s|$)|[.!?](?=\S))+/g)||[];let s=(all[0]||'').trim();if(s&&s.split(' ').length<4&&all[1])s+=' '+all[1].trim();
  if(s.length<4||s.length>170||s.split(' ').length<2||/^[^a-z]*[A-Z][\w ]{0,20}:/.test(s)||/[<>#\[\]]|\d\)/.test(s)||ODD.test(s))return'';
  if([o.cue,...(o.examples||[]).flat(),...(o.past||[]).flat()].some(x=>x&&words(bare(x))===words(s)))return'';
  return s[0].toUpperCase()+s.slice(1);
}
const enough=(t,o)=>/[.!?]["”]?\s+\S/.test(t)&&tidy(t.replace(/\s+\S*$/,''),o);
// One at a time: what is asked for later waits.
let queue=Promise.resolve();const inTurn=fn=>{const p=queue.then(fn,fn);queue=p.catch(()=>{});return p;};
// Reads what is known already, while the player is still choosing an answer, so that the reply comes sooner.
const warm=o=>inTurn(async()=>{const{w}=await load();await w.createCompletion({prompt:prompt({...o,cue:''}),max_tokens:1,cache_prompt:true});settle();}).catch(()=>{});
// A sentence, or an empty text when there is none worth showing within the time (ms). The caller then shows the line that the story has.
// tell(text, used) hears everything it wrote, for replies.html.
async function reply(o,time=12e3,tell){
  const stop=new AbortController(),clock=setTimeout(()=>stop.abort(),time),late=new Promise(res=>stop.signal.addEventListener('abort',()=>res('')));
  let heard=false;const work=inTurn(async()=>{
    let at=await load();const p=prompt(o);
    for(let i=0;i<4&&!stop.signal.aborted;i++){
      let t='';const cut=new AbortController(),end=()=>cut.abort();stop.signal.addEventListener('abort',end);
      try{await at.w.createCompletion({prompt:p,max_tokens:44,temperature:.5,top_k:40,top_p:.9,min_p:.05,repeat_penalty:1.1,seed:1+Math.floor(Math.random()*1e9),cache_prompt:true,stream:true,abortSignal:cut.signal,onData(c){heard=true;t+=c.choices[0]&&c.choices[0].text||'';if(enough(t,o))cut.abort();}});}catch(e){if(!cut.signal.aborted){if(!at.gpu||!live)throw e;setGpu(false);rest();at=await load();continue;}}
      settle();stop.signal.removeEventListener('abort',end);const s=tidy(t,o);if(tell)tell(t.trim(),!!s);if(s&&!stop.signal.aborted)return s;
    }
    return'';}).catch(()=>'');
  try{return await Promise.race([work,late]);}finally{clearTimeout(clock);if(stop.signal.aborted&&!heard&&onGpu())leaveGpu();else stir();}
}
/* ---------- the crew's own answers ---------- */
// Says one of the crew's answers in other words, to fit what was just said to them. It has to mean the same, because the answer decides what happens next.
const TURNS=[['You will never understand us.','Tell us where the ship is.','Then help us understand. Where is the ship?'],['I could have you shot.','We trust each other.','Shoot, then. We still trust each other.'],['Everybody leaves in the end.','You are wrong.','No, you are wrong about that.'],
  ['You are only children.','What is behind that door?','Old enough to ask what is behind that door. So, what is it?'],['It is too late now.','We came to help.','It is never too late. We came to help.']];
const TURN='Rewrite the line as an answer to what was said. Keep its meaning and its most important word. One short sentence.';
const SMALL=new Set('a an the is are was were be been am i you we he she it they us me him them my your our his her their that this these those to of in on at for and or but so with as do does did not no never nobody none nothing what who why how when where ever than then there here if will would can could just have has had'.split(' '));
const whole=t=>words(t.replace(/[’]/g,"'").replace(/won't/gi,'will not').replace(/can't/gi,'can not').replace(/n't\b/gi,' not').replace(/'re\b/gi,' are').replace(/'ve\b/gi,' have').replace(/'ll\b/gi,' will').replace(/'m\b/gi,' am').replace(/'(s|d)\b/gi,'')).replace(/'/g,'').split(' ').filter(Boolean);
const root=w=>w.replace(/(ing|ed|es|ly|s)$/,'').slice(0,5),kin={i:'me',me:'me',my:'me',we:'us',us:'us',our:'us',you:'you',your:'you',he:'he',him:'he',his:'he',she:'she',her:'she',they:'them',them:'them',their:'them'};
const people=l=>l.map(w=>kin[w]).filter(Boolean).filter((p,i,a)=>p!==a[i-1]).join(),denies=l=>l.some(w=>/^(not|no|never|nobody|none|nothing)$/.test(w));
// Whether b still says what a says, as far as words can tell: the same people in the same order (you could let us go is not we could let you go), a question or not, a denial or not, and at least half of the words that carry the meaning.
function keeps(a,b){
  const A=whole(a),B=whole(b),key=l=>new Set(l.filter(w=>!SMALL.has(w)).map(root)),k=[...key(A)],h=key(B),tail=B.slice(B.length-A.length).join(' ')===A.join(' ');
  if(!b||A.join(' ')===B.join(' ')||B.length>Math.max(12,A.length*2)||/\?/.test(a)!==/\?/.test(b))return false;
  return k.filter(w=>h.has(w)).length>=Math.max(1,Math.ceil(k.length/2))&&(people(A)===people(B))&&(denies(A)===denies(B)||tail);
}
/* heard: what was just said to the crew. lines: their answers. Starts at once, and gives {done, out, stop}: out fills with one text for each answer, empty where the
   story's own words are better; done is when it has tried them all; stop() ends it. */
function reword(heard,lines){
  const out=lines.map(()=>''),cut=new AbortController(),ask=(h,l)=>'Said: '+bare(h).slice(0,200)+'\nLine: '+bare(l).slice(0,160);
  const one=(line,i)=>inTurn(async()=>{
    if(cut.signal.aborted||out[i])return;stir();const{w}=await load(),part=(who,t)=>'<|im_start|>'+who+'\n'+t+'<|im_end|>\n';
    const r=await w.createCompletion({prompt:part('system',TURN)+TURNS.map(([h,l,a])=>part('user',ask(h,l))+part('assistant',a)).join('')+part('user',ask(heard,line))+'<|im_start|>assistant\n',max_tokens:28,temperature:.6,top_k:40,top_p:.9,min_p:.05,repeat_penalty:1.05,seed:1+Math.floor(Math.random()*1e9),cache_prompt:true,abortSignal:cut.signal});
    settle();
    // both of two short sentences count here, since the second one often is the line
    const raw=plain(r.choices[0].text.split('\n')[0]),two=tidyAll(raw),t=[two,tidy(raw)].find(x=>keeps(bare(line),x));if(t)out[i]=t;}).catch(()=>{});
  const done=(async()=>{for(let n=0;n<3;n++)for(let i=0;i<lines.length;i++)if(!out[i]&&!cut.signal.aborted)await one(lines[i],i);})();
  return{done,out,stop:()=>cut.abort()};
}
const tidyAll=raw=>{const l=raw.match(/[^.!?]+[.!?]+(?=\s|$)/g)||[];if(l.length!==2||l.join('').length>110)return'';const t=l.map(x=>tidy(x.trim()));return t[1]?(t[0]||'')&&t.join(' '):'';};
return{MODELS,model,pick,size,on,turn,ready,download,remove,load,rest,onGpu,lostGpu,useGpu,chip,warm,reply,reword,keeps,prompt,tidy};
})();
