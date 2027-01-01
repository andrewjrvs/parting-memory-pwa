// Storage, the title screen, saved games and settings.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- storage, title screen, saves ---------- */
const DB={p:null,ok:true,mem:{stories:[],teams:[],saves:[],packs:[]},
  open(){return this.p||(this.p=openStore());},
  async tx(n,mode,fn){if(!this.ok)return;try{return await inStore(this.open(),n,mode,fn);}catch(e){this.ok=false;}},
  async all(n){const r=await this.tx(n,'readonly',o=>o.getAll());return this.ok&&r?r:this.mem[n].slice();},
  async get(n,id){const r=await this.tx(n,'readonly',o=>o.get(id));return this.ok?r:this.mem[n].find(x=>x.id===id);},
  // For large records: a full disk fails this one only, and does not switch off saving.
  async keep(n,v){if(!this.ok)return false;try{await inStore(this.open(),n,'readwrite',o=>o.put(v));return true;}catch(e){return false;}},
  async put(n,v){await this.tx(n,'readwrite',o=>o.put(v));if(!this.ok){const a=this.mem[n],i=a.findIndex(x=>x.id===v.id);if(i>=0)a[i]=v;else a.push(v);}return this.ok;},
  async del(n,id){await this.tx(n,'readwrite',o=>o.delete(id));if(!this.ok)this.mem[n]=this.mem[n].filter(x=>x.id!==id);}};
// Someone who explores in first person may have their fists up. Their own weapon is the one to keep.
const inHand=h=>isRoam()&&fp.h===h?fp.own[0]:h.weapon;
const pack=h=>({name:h.name,race:h.race,gender:h.gender,look:h.look,cap:h.cap,...PT_OUTFIT.colors(h),st:h.st,weapon:inHand(h),weapons:h.weapons,wi:h.wi,gear:h.gear,sk:h.sk,pts:h.pts,hp:h.hp,max:h.max,mx:h.mx,code:h.code,custom:h.custom,pack:h.pack,char:h.char});
function hydrate(m,fresh){
  const race=RACES[m.race]?m.race:'terran',st={};for(const k of STATS)st[k]=clamp((m.st&&m.st[k])|0||10,3,20);
  const h={name:String(m.name||'Crew').slice(0,12),race,gender:m.gender==='m'?'m':'f',look:CREW_LOOKS.some(l=>l[0]===(m.look|0))?m.look|0:clamp(m.look|0,0,3),st,weapons:[(m.weapons||[])[0],(m.weapons||[])[1]||null],wi:m.wi?1:0,gear:ARMORS[m.gear]?m.gear:'suit',hero:true,cd:0};
  if(m.cap===true)h.cap=true;for(const k of PT_OUTFIT.PARTS)if(/^#[0-9a-f]{6}$/i.test(m[k]||''))h[k]=m[k];
  // Crews from before skills had +1 damage for each level instead. They get their origin's skills and every point their level has earned.
  Object.assign(h,m.sk&&typeof m.sk==='object'?PTS.clean(SK,race,m.sk,m.pts):PTS.fresh(race,1+clamp(m.bonus|0,0,99)));
  if(!WEAPONS[h.weapons[0]])h.weapons[0]=h.weapons[0]===null?null:'pistol';if(!WEAPONS[h.weapons[1]])h.weapons[1]=null;
  // Saves from 2026-12-28 can say that somebody uses bare hands only (fists). They go on with their brass knuckles in hand, or with an empty first slot if there is room for what is in it.
  if(m.fists===true){const k=h.weapons.indexOf('knuckles');if(k>=0)h.wi=k;else if(!h.weapons[1]){h.weapons=[null,h.weapons[0]];h.wi=0;}}
  if(!h.weapons[h.wi])h.wi=0;h.weapon=h.weapons[h.wi]||'fists';h.bare=handsOnly(h);
  if(typeof m.code==='string')h.code=m.code;if(typeof m.custom==='string'&&/^m[a-z0-9]+$/.test(m.custom))h.custom=m.custom;if(typeof m.pack==='string'&&m.pack){h.pack=m.pack;h.char=String(m.char||'');}h.mx=m.mx|0||m.max|0||baseMax(st,race);h.hp=1;derive(h);h.hp=fresh||m.hp==null?h.max:clamp(m.hp|0,0,h.max);return h;
}
const wholeCrew=()=>[...party.map(pack),...((run&&run.away)||[]).map(a=>a.who)];
// Every crew has one captain. Crews from before there were captains follow the first of them.
function oneCaptain(list){const c=list.find(h=>h.cap)||list[0];for(const h of list)if(h===c)h.cap=true;else delete h.cap;}
const teamRecord=(members,lv,x,name)=>({kind:'team',id:'t'+Date.now(),when:Date.now(),name:name||members[0].name+"'s crew",plevel:lv||1,xp:x||0,members});
let whenFormat=null; // making one takes longer than using it, so it is kept
const whenText=t=>{try{whenFormat=whenFormat||new Intl.DateTimeFormat([],{dateStyle:'medium',timeStyle:'short'});return whenFormat.format(new Date(t));}catch(e){return'';}};
// The buttons of a saved game are pictures. What each one does is its label, for screen readers and under a mouse.
const SAVE_ICONS={Load:'<path class="full" d="M7 4l13 8-13 8z"/>','Update story':'<path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5"/>',History:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2.5"/>',
  Rename:'<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5"/>',Download:'<path d="M12 3v12M6.5 10l5.5 5.5 5.5-5.5M4 20h16"/>',Delete:'<path d="M4 6.5h16M9 6.5V3.5h6v3M6 6.5l1 14h10l1-14M10 10.5v6M14 10.5v6"/>'};
function card(box,title,sub,btns,icons={}){
  const d=document.createElement('div');d.className='card';const t=document.createElement('span'),b=document.createElement('b'),sm=document.createElement('small');b.textContent=title;sm.textContent=sub;t.append(b,sm);
  const r=document.createElement('div');r.className='row';for(const[label,fn,danger]of btns){const e=document.createElement('button');e.className='mini';if(icons[label]){e.classList.add('icon');e.title=label;e.setAttribute('aria-label',label);e.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[label]+'</svg>';}else e.textContent=label;
    e.onclick=danger?()=>{if(e.dataset.sure)fn();else{e.dataset.sure=1;e.classList.remove('icon');e.removeAttribute('title');e.removeAttribute('aria-label');e.textContent=danger===true?'Really delete?':danger;}}:fn;r.append(e);}
  d.append(t,r);box.append(d);return d;
}
function show(id){for(const n of['title','loads','stories','settings','teams','create'])$(n).hidden=n!==id;}
function showTitle(){
  if(trying)endTry();
  dropLive();
  fpClose();state='title';busy=false;document.body.classList.remove('game','combat','space','shipfight');for(const id of['over','win','story','sheet','port','shop','shipUI','landBtn','leaveBtn','menu','coder','skills'])$(id).hidden=true;$('labels').textContent='';$('fade').classList.remove('on');
  sCam.clearViewOffset();sCam.aspect=innerWidth/innerHeight;sCam.updateProjectionMatrix();show('title');
  DB.all('saves').then(a=>{const n=runsOf(a).size;$('tNote').textContent=DB.ok?(n?n+(n===1?' saved game':' saved games')+' in this browser':''):'This browser is not letting the page keep saves. Your game will be gone when you leave the page.';});
  signUpdates();
}
/* A run is one playthrough. Every save belongs to one (play), and the list shows a run once: its newest save loads, and History has the ones from before.
   Saves from before there were runs go together if they have the same story and captain. */
const playOf=g=>g.play||'old-'+((g.story||{}).id||'')+'-'+(captainOf(g)||{}).name;
const captainOf=g=>{const l=[...g.party||[],...((g.run||{}).away||[]).map(a=>a.who)];return l.find(h=>h&&h.cap)||l[0];};
// Where the autosave of this run goes. It is written over all the time, but never by a game that went on from an earlier save: that one gets a slot of its own (loadSave()).
const slotOf=g=>{const own='auto-'+playOf(g);return String(g.slot||'').startsWith(own)?g.slot:own;};
const isAuto=g=>String(g.id).startsWith('auto-'),noAuto=t=>t.replace(/^Autosave · /,'');
// The saves of each run, newest first, and the run played last at the top.
function runsOf(saves){const runs=new Map();for(const g of saves.slice().sort((x,y)=>y.when-x.when)){const k=playOf(g);if(runs.has(k))runs.get(k).push(g);else runs.set(k,[g]);}return runs;}
async function loadSave(g){
  const slot=slotOf(g),last=slot!==g.id&&await DB.get('saves',slot);if($('loads').hidden)return;
  applySave(last&&last.when>g.when?Object.assign({},g,{slot:'auto-'+playOf(g)+'-'+Date.now().toString(36)}):g);
}
let pastRun=null; // the run whose history is open, or null for the list of runs
async function showLoads(key=null){
  pastRun=key;show('loads');BACK.sync();$('loadMsg').textContent='';const box=$('loadList'),runs=runsOf(await DB.all('saves')),mine=await DB.all('stories'),late=newer(mine);if(pastRun!==key)return;
  if(key!==null&&!runs.has(key))return showLoads();
  box.textContent='';$('loadHead').textContent=key===null?'Saved games':'Save history';$('loadAdd').hidden=key!==null;
  if(!runs.size){const e=document.createElement('p');e.className='note';e.textContent='No saved games yet. Use the Menu button while you play to save one.';box.append(e);}
  const draw=(g,title,sub,more,del)=>{const st=newBase(g,mine),wait=!st&&late.some(e=>{const b=baseOf(g,mine);return b&&ownCopy(e,[b]).length;}),
    d=card(box,title,sub+(st?' · There is a newer version of its story.':wait?' · Its story has an update, under Settings.':''),[['Load',()=>loadSave(g)],...(st?[['Update story',()=>updateSave(g,st)]]:[]),...more(()=>d),['Download',()=>downloadSave(g)],del],SAVE_ICONS);};
  const gone=async l=>{for(const g of l)await DB.del('saves',g.id);await tidyModels();showLoads(key);};
  if(key===null)for(const[k,l]of runs){
    const g=l[0],who=(captainOf(g)||{}).name,named=g.about&&g.about!==g.name?'"'+actWords(g,g.name)+'" · ':'';
    draw(g,noAuto(actWords(g,g.about||g.name)),named+(who?who+(g.party.length>1?"'s crew":'')+' · ':'')+whenText(g.when)+(l.length>1?' · '+l.length+' saves':''),()=>[['History',()=>showLoads(k)]],['Delete',()=>gone(l),l.length>1?'Delete all '+l.length+' saves?':true]);}
  // A save the player has named also says where it was made (about). The autosave is written over all the time, so it has no name to give.
  else runs.get(key).forEach((g,i)=>draw(g,actWords(g,g.name),(i?'':'Latest · ')+(g.about&&g.about!==g.name?actWords(g,g.about)+' · ':'')+whenText(g.when),card=>isAuto(g)?[]:[['Rename',()=>renameSave(g,card())]],['Delete',()=>gone([g]),true]));
}
/* A save holds the story as it was when the game began. If the player's copy of that story has changed since then, by an update or in the editor, the save can be moved
   to it (update.js). That is up to the player, and the save from before stays in the history of the run. */
const baseOf=(g,mine)=>{const s=g.story||{},root=x=>x.from||x.id,l=mine.filter(x=>root(x)===root(s));return mine.find(x=>x.id===s.id)||l.find(x=>x.version)||l[0];};
const sameStory=(a,b)=>!!a.version&&a.version===b.version||a.when!=null&&a.when===b.when;
const newBase=(g,mine)=>{const st=baseOf(g,mine);return st&&!sameStory(st,g.story)?st:null;};
let moving=false;
// Stores the moved save under its own id and the one from before beside it. Returns both, or throws an error for the player to read.
async function moveSave(g,st){
  const put=async r=>DB.ok?DB.keep('saves',r):(await DB.put('saves',r),true),name=actWords(g,g.name),now=PT_UPDATE.rebase(g,st,{craft:(g.ship||{}).kind,past:PT_DATA.PAST}),
    was=Object.assign({},g,{id:'g'+Date.now(),when:g.when-1,name:noAuto(name)+' (before the update)',about:g.about||noAuto(name)});
  if(!await put(was)||!await put(now))throw new Error('This browser would not store it.');
  return{now,was};
}
async function updateSave(g,st){
  if(moving||packing)return;moving=true;let say;const name=actWords(g,g.name);
  try{
    const{was}=await moveSave(g,st);
    say='Updated "'+name+'" to the newest version of "'+(st.title||'Untitled story')+'". The save from before is in its history, as "'+was.name+'".';
  }catch(e){say='"'+name+'" was not updated. '+(e&&e.message||'The save could not be read.');}
  moving=false;if(!$('loads').hidden){await showLoads(pastRun);tellSave(say);}
}
// The same for the game that is being played, from the menu. If the newer version is still in the library, it is downloaded first.
const libraryHas=(st,mine)=>st&&newer(mine).find(e=>ownCopy(e,[st]).length);
async function offerUpdate(){
  const b=$('mStory');b.hidden=true;if(trying||site)return;const g={story:STORY},look=async()=>{const mine=await DB.all('stories');return!!(newBase(g,mine)||libraryHas(baseOf(g,mine),mine));};
  let any=await look();if(!any&&!shelf){try{shelf=await PTF.readLibrary();}catch(e){}any=await look();}
  if(any&&g.story===STORY&&!$('menu').hidden)b.hidden=false;
}
async function updateGame(){
  if(moving||packing||adding||busy||trying||site||(state!=='explore'&&state!=='space'))return;moving=busy=true;const tell=t=>{$('menuMsg').textContent=t;},keys=[...$('menu').querySelectorAll('button')],off=keys.map(b=>b.disabled);
  for(const b of keys)b.disabled=true;$('saveAs').hidden=true;tell('Updating the story…');let done=null;
  try{
    const g=snapshot(run.slot,'Autosave · '+saveName());let mine=await DB.all('stories'),st=baseOf(g,mine);const e=libraryHas(st,mine);
    if(e){storyTell=tell;await addStory(null,e,st.id);storyTell=null;mine=await DB.all('stories');st=baseOf(g,mine);if(!st||st.version!==e.version)throw new Error($('storyMsg').textContent.replace('That story was not added. ',''));}
    done=await moveSave(g,st);
  }catch(e){tell('The story was not updated. '+(e&&e.message||''));}
  keys.forEach((b,i)=>{b.disabled=off[i];});moving=busy=false;if(!done)return;
  // The game is left and loaded again, so that nothing of the old floor stays behind.
  $('menu').hidden=true;showTitle();applySave(done.now);if(state==='explore'||state==='space'){keepLive();toast('Story updated','Your game from before is in its save history',3600);}
}
// A small form on a card to give something another name. Asking again puts it away.
function askName(d,{max,label,value,hint},keep){
  const was=d.querySelector('.naming');if(was)return was.remove();const f=el('form','naming'),i=el('input');
  Object.assign(i,{maxLength:max,autocomplete:'off',enterKeyHint:'done',placeholder:hint||'',value});i.setAttribute('aria-label',label);f.append(i,el('button','mini','Keep'));d.append(f);i.focus();
  f.onsubmit=e=>{e.preventDefault();keep(i.value.trim());};
}
const renameSave=(g,d)=>askName(d,{max:40,label:'A name for this save',hint:'Name this save',value:g.about&&g.about!==g.name?g.name:''},async name=>{
  const about=g.about||g.name,ok=await DB.put('saves',Object.assign({},g,{name:name||about,about}));await showLoads(pastRun);if(!ok)$('loadMsg').textContent='This browser would not store the name.';});
// A saved game as a zip, with everything it needs on another device: see stories.js. The game's own models are not in it.
let packing=false;
const tellSave=t=>{const m=$('loadMsg');m.textContent=t;m.scrollIntoView({block:'nearest'});},someOf=l=>l.slice(0,5).join('; ')+(l.length>5?' and '+(l.length-5)+' more':'');
async function downloadSave(g){
  if(packing)return;packing=true;const tell=tellSave;tell('Making the zip…');
  try{
    const{zip,lost}=await PTF.writeSave(g,keptModel,id=>OWN.give(id)),name=actWords(g,g.name).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,60).replace(/^-|-$/g,'')||'saved-game';
    const ok=await PTF.saveFile(name+'.zip',zip);tell(!ok?'Not downloaded.':'Downloaded as '+name+'.zip ('+megabytes(zip.size)+').'+(lost.length?' Not in it, because this browser does not have the files: '+someOf(lost)+'.':''));
  }catch(e){tell('That save was not downloaded. '+(e&&e.message||'The zip could not be made.'));}
  packing=false;
}
// After a story or save that is too new for this version. pwa/app.js shows the button for the newer version once the browser has found it.
const lookNewer=e=>{if(e&&e.stale&&navigator.serviceWorker)navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{});};
// Every model is opened first, as when a story is added.
async function addSave(file){
  if(packing)return;packing=true;$('gameAdd').disabled=true;const tell=tellSave;tell('Reading '+file.name+'…');
  try{
    const{save:g,files,own,lost}=await PTF.readSave(file),models=(g.story.models||[]).filter(m=>files.has(m.key)).map(m=>[m.name,files.get(m.key),{height:m.height,gender:m.gender}]).concat(own.map(m=>[m.name,m.data]));
    // the autosave comes in as a save of its own, so that playing on does not write over it
    const name=noAuto(g.name);g.about=noAuto(g.about||name);g.name=name;
    const twin=(await DB.all('saves')).find(x=>!isAuto(x)&&x.when===g.when&&x.story&&x.story.id===g.story.id);
    if(twin)tell('You already have this saved game, as "'+actWords(twin,twin.name)+'".');
    else{
      for(let i=0;i<models.length;i++){const[n,data,more]=models[i];tell('Checking model '+(i+1)+' of '+models.length+': '+n+'…');try{await OWN.read(data,n,more);}catch(e){throw new Error(n+': '+(e&&e.message||'that model could not be read.'));}}
      await OWN.open();g.id='g'+Date.now();let kept=false;if(DB.ok)try{kept=await PTF.keepSave(await DB.open(),g,files,own);}catch(e){}
      if(!kept){for(const[k,d]of files)TALES.files.set(k,d);for(const m of own)OWN.files[m.id]={data:m.data};await DB.put('saves',g);}
      for(const{id,name}of own){if(!OWN.list.some(x=>x.id===id))OWN.list=OWN.list.concat({id,name});const c=PACKS.own.chars[id];if(c&&c.missing)delete PACKS.own.chars[id];}
      if(!$('loads').hidden)await showLoads(pastRun);
      const l=runsOf(await DB.all('saves')).get(playOf(g))||[g];
      tell('Added "'+actWords(g,g.name)+'".'+(l[0].id===g.id?'':' You have newer saves of that game, so it is in its history.')+(kept?'':' This browser would not store all of it, so some of it will be gone when you leave the page.')+(lost.length?' Not in the zip, so the usual look is shown instead: '+someOf(lost)+'.':''));}
  }catch(e){tell('That saved game was not added. '+(e&&e.message||'The zip could not be read.'));lookNewer(e);}
  packing=false;$('gameAdd').disabled=false;
}
$('gameAdd').onclick=()=>$('gameFile').click();
$('gameFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)addSave(f);};
let pending=null;
const modelCount=st=>{const n=Array.isArray(st.models)?st.models.length:0;return n?' Has '+n+(n===1?' custom model.':' custom models.'):'';};
const treeNote=st=>{const t=PTS.build(st.skillTrees).trees.filter(x=>x.skills.length);return t.length?' Adds '+(t.length===1?'a skill tree: ':t.length+' skill trees: ')+t.map(x=>x.name).join(', ')+'.':'';};
/* The list of stories, the library and the upload are one block (#storyBox). It is on Pick a story, where each story has a Play button, and in the settings. */
const inSettings=()=>!$('settings').hidden;
async function showStories(say){show('stories');$('storyBack').before($('storyBox'));await drawStories(say);}
async function showSettings(){show('settings');$('setStories').append($('storyBox'));if(!working)tellModel('');await Promise.all([drawStories(),drawModels(),drawMind()]);}
async function drawStories(say){
  // a download that is still running goes on telling how far it is
  if(!adding||say!=null){$('storyMsg').textContent=typeof say==='string'?say:'';$('storyAsk').hidden=true;}
  const box=$('storyList'),set=inSettings(),mine=(await DB.all('stories')).sort((x,y)=>(y.when||0)-(x.when||0));if(set!==inSettings())return;box.textContent='';
  for(const st of mine)card(box,st.title||'Untitled story',((set?'':st.blurb||'')+(st.library?' From the library.':st.from?' Added from a zip.':' Made in the story editor.')+modelCount(st)+treeNote(st)).trim(),[...(set?[]:[['Play',()=>showTeams(st)]]),['Delete',async()=>{await DB.del('stories',st.id);await tidyModels();drawStories('Deleted "'+(st.title||'Untitled story')+'".');},true]]);
  if(!mine.length&&set){const e=document.createElement('p');e.className='note';e.textContent='No stories in this browser yet.';box.append(e);}
  await drawLibrary(mine);if(say)$('storyMsg').scrollIntoView({block:'nearest'});
}
/* The story library: stories that come with the game but download only when the player adds one (see stories.js). A story that is here already
   is left out of the list. If the library has a newer version, it is under Updates, and the title screen says so. st.version is set when a story is added and goes when the editor changes it. */
let shelf=null,adding=false,storyTell=null; // storyTell: also hears how far a download is
const megabytes=n=>n<1e5?'under 0.1 MB':(n/1e6).toFixed(n<1e7?1:0)+' MB',ownCopy=(e,mine)=>mine.filter(s=>s.from===e.id||s.id===e.id);
// The stories with a newer version in the library. A copy that was changed in the editor has no version, so it is not one of them.
const newer=mine=>(shelf||[]).filter(e=>{const c=ownCopy(e,mine);return c.some(s=>s.version)&&!c.some(s=>s.version===e.version);});
async function signUpdates(){
  try{shelf=await PTF.readLibrary();}catch(e){}
  const l=newer(await DB.all('stories')),b=$('tUpd');b.hidden=!l.length;b.textContent=l.length===1?'Story update ready: '+l[0].title:l.length+' story updates ready';
}
async function drawLibrary(mine){
  const box=$('library'),top=$('updates');let bad=false;try{shelf=await PTF.readLibrary();}catch(e){bad=!shelf;}
  const fresh=newer(mine),list=(shelf||[]).filter(e=>!fresh.includes(e)&&!ownCopy(e,mine).some(s=>s.version===e.version));box.textContent=top.textContent='';top.hidden=!fresh.length;box.hidden=!bad&&!(shelf||[]).length;
  const head=(b,t)=>{const h=document.createElement('h3');h.textContent=t;b.append(h);};
  const put=(b,e,label,say)=>{const here=new Set(ownCopy(e,mine).flatMap(s=>[...s.models||[],...s.pictures||[],...s.minigames||[]].map(m=>m.key)));
    card(b,e.title,say+' Download: '+megabytes(e.bytes+e.models.reduce((n,m)=>n+(here.has(m.key)?0:m.bytes),0))+'.',[[label,()=>addFromLibrary(e)]]);};
  if(fresh.length){head(top,'Updates');for(const e of fresh)put(top,e,'Update','A newer version is ready.');}
  if(!box.hidden){
    head(box,'Story library');
    if(!list.length){const p=document.createElement('p');p.className='note';p.textContent=bad?'The library could not be loaded. Check your connection and open this page again.':'You have every story in the library.';box.append(p);}
    for(const e of list)put(box,e,'Add',e.blurb+(ownCopy(e,mine).length?' You have your own copy of this one.':''));}
  for(const b of libBtns())b.disabled=adding;
}
const libBtns=()=>document.querySelectorAll('#library button,#updates button');
function askStory(text,opts){$('storyMsg').textContent=text;const ask=$('storyAsk');ask.textContent='';for(const[label,fn]of[...opts,['Cancel',()=>{$('storyMsg').textContent='';}]]){const b=document.createElement('button');b.className='mini';b.textContent=label;b.onclick=()=>{ask.hidden=true;fn();};ask.append(b);}ask.hidden=false;ask.scrollIntoView({block:'nearest'});}
const KEPT_SAVES=' Saved games keep the version they were started with, until you update them under Saved games.';
// A copy that came from a zip before versions were kept, or that was changed in the editor, is only replaced if the player says so.
async function addFromLibrary(e){
  if(adding)return;const old=ownCopy(e,await DB.all('stories')),plain=old.find(s=>s.version);if(plain||!old.length)return addStory(null,e,plain&&plain.id);
  askStory('You already have a copy of "'+e.title+'" that you added from a zip or changed yourself.'+KEPT_SAVES,[['Replace it',()=>addStory(null,e,old[0].id)],['Keep both',()=>addStory(null,e)]]);
}
const keptModel=async key=>{if(TALES.files.has(key))return TALES.files.get(key);const r=await DB.get('packs',PTF.FILE+key);return r?r.data:null;};
const tidyModels=async()=>{if(DB.ok)try{await PTF.tidy(await DB.open());}catch(e){}};
// Adds a story from a zip. Every model in it is opened first, so a story with a broken one is turned away here and not halfway through a game.
// entry: the story comes from the library, and takes the place of the story with the id over, if there is one.
async function addStory(file,entry,over){
  if(adding)return;adding=true;for(const b of libBtns())b.disabled=true;
  const tell=t=>{$('storyMsg').textContent=t;if(storyTell)storyTell(t);};$('storyAsk').hidden=true;$('storyAdd').disabled=true;tell('Reading '+(entry?'"'+entry.title+'"':file.name)+'…');$('storyMsg').scrollIntoView({block:'center'});
  try{
    if(entry)file=await PTF.fetchStory(entry,keptModel,(n,all)=>tell('Downloading "'+entry.title+'": '+(n/1e6).toFixed(1)+' of '+megabytes(all)));
    const{story,files,notes,version}=await PTF.readZip(file),list=story.models||[];
    for(let i=0;i<list.length;i++){const m=list[i];tell('Checking model '+(i+1)+' of '+list.length+': '+m.name+'…');try{const got=await OWN.read(files.get(m.key),m.file.split('/').pop(),{height:m.height,gender:m.gender});if(/^Its bones|^It has no skeleton/.test(got.note))notes.push(m.name+': '+got.note);}catch(e){throw new Error(m.name+': '+(e&&e.message||'that model could not be read.'));}}
    if((story.minigames||[]).length)notes.unshift('It brings its own mini-game, which runs walled off from your saves and the internet.');
    if(entry&&(version!==entry.version||story.id!==entry.id))throw new Error('The library is being updated. Try again in a few minutes.');
    story.from=story.id;story.version=version;if(entry)story.library=true;else delete story.library;
    const twin=(await DB.all('stories')).find(s=>s.id===story.from||s.from===story.from),save=async id=>{
      story.id=id;story.when=Date.now();let kept=false;if(DB.ok)try{kept=await PTF.keep(await DB.open(),story,files);}catch(e){}
      if(!kept){for(const[k,d]of files)TALES.files.set(k,d);await DB.put('stories',story);}else if(twin)await tidyModels();
      adding=false;if(!$('stories').hidden||inSettings())await drawStories((over?'Updated "':'Added "')+story.title+'".'+(kept?'':' This browser would not store all of it, so its models will be gone when you leave the page.')+(notes.length?' '+notes.slice(0,6).join(' '):''));
      // saves that were started with the version from before
      const n=[...runsOf(await DB.all('saves')).values()].filter(l=>newBase(l[0],[story])).length;
      if(n&&(!$('stories').hidden||inSettings()))askStory($('storyMsg').textContent+' '+(n===1?'A saved game still has':n+' saved games still have')+' the older version. You can update '+(n===1?'it':'them')+' too.',[['Go to saved games',()=>showLoads()]]);};
    if(entry||!twin)await save(over||'s'+Date.now());
    else askStory('You already have this story, as "'+(twin.title||'Untitled story')+'".'+KEPT_SAVES,[['Replace it',()=>save(twin.id)],['Keep both',()=>save('s'+Date.now())]]);
  }catch(e){tell('That story was not added. '+(e&&e.message||'The zip could not be read.'));
    $('storyMsg').scrollIntoView({block:'nearest'});lookNewer(e);}
  adding=false;$('storyAdd').disabled=false;for(const b of libBtns())b.disabled=false;if(!$('title').hidden)signUpdates();
}
$('storyAdd').onclick=()=>$('storyFile').click();
$('storyFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)addStory(f);};
/* Replies by a language model, in the settings (llm.js). Turning them on asks first, because of the download. */
let fetching=null;
const inMB=n=>Math.round(n/1e6)+' MB';
async function drawMind(note=''){
  const L=PT_LLM,here=await Promise.all(L.MODELS.map(m=>L.ready(m))),chip=await L.chip();if(fetching)return;const box=$('llmBox'),h=document.createElement('h3'),p=document.createElement('p'),say=document.createElement('p');
  h.textContent='Side comments (experimental)';p.className=say.className='note';say.setAttribute('role','status');say.textContent=note;
  p.textContent='Some of the people you walk up to can say something new every time, about what is going on and who your crew is. A small language model writes it on this device, and nothing is sent anywhere. It sometimes says odd things. Without it you read the lines of the story.';
  box.replaceChildren(h,p);
  L.MODELS.forEach((m,i)=>{
    const on=L.on()&&L.model().id===m.id&&here[i],c=card(box,m.name+(on?': on':''),m.about+(here[i]?' On this device, ':' Download: ')+inMB(here[i]?m.bytes:L.size(m))+'.',here[i]
      ?[[on?'Turn off':'Use this one',()=>{L.pick(m.id);L.turn(!on);drawMind();}],['Delete',async()=>{await L.remove(m);drawMind('Deleted '+m.name+'.'+(on?' People are back to the lines of the story.':''));},true]]
      :[['Turn on',()=>{const ask=document.createElement('div'),q=card(ask,'Download '+m.name+'?','It is '+inMB(L.size(m))+', so use Wi-Fi if you can. After that it works without a connection.',[['Download',()=>getMind(m,q)],['Cancel',()=>drawMind()]]);q.classList.add('ask');c.replaceWith(q);q.querySelector('button').focus();}]]);
    c.classList.add('ask');});
  if(L.on()){
    const l=document.createElement('label'),t=document.createElement('input'),n=document.createElement('p');l.className='keep';t.type='checkbox';t.id='llmGpu';t.checked=chip&&L.onGpu();t.disabled=!chip;l.append(t,' Use the graphics chip (GPU)');n.className='note';t.onchange=()=>{L.useGpu(t.checked);tell();};
    const tell=()=>{n.textContent=!chip?'This browser does not let the game use it.':L.lostGpu()?'The graphics chip did not work, so the game went back to the processor. You can tick it to try again.':'The comments may be written faster, or slower, depending on your device. The 3D scene uses the same chip, so it may stutter meanwhile.';};tell();box.append(l,n);}
  const lab=document.createElement('button');lab.className='mini';lab.id='llmTry';lab.textContent='Try out comments';lab.onclick=()=>openReplies('Comment tester','replies.html');
  const ask=document.createElement('button');ask.className='mini';ask.id='llmAsk';ask.textContent='Ask the model';ask.onclick=()=>openReplies('Ask the model','ask.html');box.append(say,lab,ask);
}
async function getMind(m,old){
  if(fetching)return;const box=$('llmBox'),stop=fetching=new AbortController(),c=card(box,'Downloading '+m.name,'Starting…',[['Cancel',()=>stop.abort()]]),bar=document.createElement('progress');
  old.replaceWith(c);box.querySelector('[role=status]').textContent='';for(const b of box.querySelectorAll('button'))b.disabled=!c.contains(b);
  bar.max=1;bar.value=0;bar.setAttribute('aria-label','Download');c.classList.add('ask');c.querySelector('small').after(bar);let shown=0,say='';
  try{await PT_LLM.download((n,all)=>{const now=performance.now();if(now-shown<150&&n<all)return;shown=now;bar.value=n/all;c.querySelector('small').textContent=Math.round(n/1e6)+' of '+inMB(all)+'. Keep the game open until it is done.';},stop.signal,m);PT_LLM.pick(m.id);PT_LLM.turn(true);say='Ready. '+m.name+' is used from now on.';}
  catch(e){say=stop.signal.aborted?'The download was cancelled.':e&&e.message||'It could not be downloaded.';}
  fetching=null;await drawMind(say);
}
/* The player's own character models, in the settings. A crew member picks one while it is made (see CREATE). */
let working=false;const tellModel=t=>{const m=$('modelMsg');m.textContent=t;if(t)m.scrollIntoView({block:'nearest'});};
const GONE=' This browser would not store all of it, so it will be gone when you leave the page.';
async function drawModels(){
  await OWN.open().catch(()=>{});const box=$('modelList');box.textContent='';const h=document.createElement('h3'),p=document.createElement('p');h.textContent='Your models';p.className='note';
  p.textContent='Character models you can give to a crew member, as .glb files.'+(OWN.list.length?'':' You have not added any yet.');box.append(h,p);
  for(const m of OWN.list){const d=card(box,m.name,'',[['View',()=>openViewer(m.id)],['Rename',()=>renameModel(m,d)],['Replace',()=>{if(working)return;swapping=m;$('modelNew').click();}],['Delete',async()=>{if(working)return;CREATE.swap(m.id);await OWN.drop(m.id);await drawModels();tellModel('Deleted "'+m.name+'". Crew members who used it go back to their usual look.');},true]]);}
}
const renameModel=(m,d)=>askName(d,{max:30,label:'A name for this model',value:m.name},async name=>{const ok=await OWN.rename(m.id,name||m.name);await drawModels();tellModel(ok?'':'This browser would not store the name.');});
async function addModels(files){
  if(working)return;working=true;$('modelAdd').disabled=true;const good=[],bad=[];
  for(const f of files){tellModel('Reading '+f.name+'…');try{const{id,kept}=await OWN.add(f);good.push('Added "'+PACKS.own.chars[id].name+'". '+PACKS.own.chars[id].note+(kept?'':GONE));}catch(e){bad.push(f.name+' was not added. '+(e&&e.message||'That model could not be read.'));}}
  working=false;$('modelAdd').disabled=false;await drawModels();tellModel(bad.concat(good).join(' '));
}
// A newer file for a model: it keeps the name, and everybody who used the old file, in saved crews and saved games too, gets the new one.
let swapping=null;
async function replaceModel(m,f){
  if(working)return;working=true;$('modelAdd').disabled=true;tellModel('Reading '+f.name+'…');let say;
  try{
    const{id,kept}=await OWN.add(f);if(id===m.id){await OWN.rename(id,m.name);say='That is the same file, so nothing changed.';}
    else{
      await OWN.rename(id,m.name);let ok=kept;const turn=l=>{let n=0;for(const h of l||[])if(h&&h.custom===m.id){h.custom=id;n++;}return n;};
      if(ok)for(const n of['teams','saves'])for(const r of await DB.all(n))if(turn(r.members)+turn(r.party)+turn(((r.run||{}).away||[]).map(a=>a&&a.who)))ok=await DB.keep(n,r)&&ok;
      // the old file stays while something may still need it
      if(ok){CREATE.swap(m.id,id);await OWN.drop(m.id);say='Replaced "'+m.name+'". '+PACKS.own.chars[id].note;}else say='The new model was added beside the old one, because this browser would not store all of the change.';}
  }catch(e){say='"'+m.name+'" was not replaced. '+(e&&e.message||'That model could not be read.');}
  working=false;$('modelAdd').disabled=false;await drawModels();tellModel(say);
}
$('modelAdd').onclick=()=>$('modelFile').click();
$('modelFile').onchange=e=>{const l=[...e.target.files];e.target.value='';if(l.length)addModels(l);};
$('modelNew').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f&&swapping)replaceModel(swapping,f);};
async function showTeams(st){
  pending=st;show('teams');$('teamMsg').textContent='';const most=PT_STORIES.crewMax(st);$('teamFor').textContent='For the story "'+(st.title||'Untitled story')+'". '+(most>1?'It takes a crew of up to '+most+'.':'You play it alone, as the captain.');$('teamNew').textContent=most>1?'Create a new crew':'Create a new character';const box=$('teamList');box.textContent='';
  // Acts that say how a crew arrives at them (begin) can be started from here.
  const first=st.chapters.find(c=>c.id===st.start)||st.chapters[0],acts=st.chapters.filter(c=>c===first||c.begin);$('teamAct').hidden=acts.length<2;
  $('teamActs').replaceChildren(...acts.map(c=>{const o=document.createElement('option');o.value=c===first?'':c.id;o.textContent=c.title||c.id;return o;}));
  const a=(await DB.all('teams')).sort((x,y)=>y.when-x.when);
  for(const t of a)card(box,t.name,'Level '+(t.plevel||1)+' · '+t.members.map(m=>m.name).join(', ')+(t.members.length>most?'. You choose '+(most>1?'the '+most+' who go':'who goes'):''),[['Use',e=>{if(t.members.length>most)pickTeam(t,most,e.target.closest('.card'));else startStory(pending,t.members,t);}],['Delete',async()=>{await DB.del('teams',t.id);showTeams(st);},true]]);
}
// A saved crew that is too big for the story: its card asks who goes along. The saved crew stays as it is.
function pickTeam(t,most,old){
  const ask=document.createElement('div'),on=new Set(),who=h=>h.name+', '+((RACES[h.race]||{}).label||h.race);
  const c=card(ask,most>1?'Who goes along? Pick up to '+most:'Who goes? This story takes one',t.name,t.members.map((h,i)=>[who(h),e=>{
    if(most<2)return startStory(pending,[h],t);
    if(!on.delete(i)&&on.size<most)on.add(i);e.target.setAttribute('aria-pressed',on.has(i));go.disabled=!on.size;}]));
  c.classList.add('ask');const row=c.querySelector('.row'),b=(label,fn)=>{const x=document.createElement('button');x.className='mini';x.textContent=label;x.onclick=fn;row.append(x);return x;};
  if(most>1)for(const x of row.children)x.setAttribute('aria-pressed',false);
  const go=most>1?b('Start',()=>startStory(pending,t.members.filter((h,i)=>on.has(i)),t)):null;if(go)go.disabled=true;
  b('Cancel',()=>c.replaceWith(old));old.replaceWith(c);row.firstChild.focus();
}
function startStory(st,members,lv,from=$('teamAct').hidden?'':$('teamActs').value){
  if(!st||!Array.isArray(st.chapters)||!st.chapters.length){$('teamMsg').textContent='This story has no acts yet. Add one in the story editor.';return;}
  initAudio();loadWeapons();STORY=JSON.parse(JSON.stringify(st));useTrees(STORY);useValues(STORY);useModels(STORY);party=members.slice(0,PT_STORIES.crewMax(STORY)).map(m=>hydrate(m,true));oneCaptain(party);
  stash=[];potions=4;grenades=0;credits=0;bank=0;site=null;setCraft('wren');ship.moves=0;ship.since=0;ship.x=0;ship.z=0;plevel=(lv&&lv.plevel)||1;xp=(lv&&lv.xp)||0;wins=0;depth=1;busy=false;cur=null;holoWarned=false;map=null;
  run={chapter:null,goal:null,flags:{},values:{},looks:{},anims:{},fired:{},used:{},floors:{},sealed:{},wild:{},bodies:[],loc:null,system:null,th:{}};run.play='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);run.slot='auto-'+run.play;loadSystem(null);
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  $('fade').classList.add('on');show(null);document.body.classList.add('game');state='explore';
  // Starting at a later act: the crew is taken to have done what its "begin" says, and to have grown as much.
  const at=from&&STORY.chapters.find(c=>c.id===from&&c.begin);
  if(at){const b=at.begin;for(const f of b.flags)run.flags[f]=true;for(const k in b.values)changeValue(k,b.values[k],true);for(const k in b.looks)run.looks[k]=b.looks[k];if(b.habit)habitStep(b.habit);credits=b.credits;potions+=b.potions;grenades+=b.grenades;for(const i of b.items)if(foundOnly()&&GUNS[i])roamGun(i);else if(WEAPONS[i]||ARMORS[i])stash.push(i);while(plevel<b.level)addXp(30*plevel-xp);party.forEach(h=>{h.hp=h.max;});if(b.alone)crewPart({quiet:true});}
  return startChapter(at?from:STORY.chapters.find(c=>c.id===STORY.start)?STORY.start:STORY.chapters[0].id);
}
const saveName=()=>(STORY.title||'Story')+' · '+((chapterNow()||{}).title||'')+' · level '+plevel;
// A save holds how long ago each animation of run.anims began, since the clock starts again with the page.
const savedAnims=()=>Object.fromEntries(Object.entries(run.anims||{}).map(([k,o])=>[k,{id:o.id,at:o.at-time}]));
function snapshot(id,name){
  const fl={};for(const fid in run.floors){const m=run.floors[fid];fl[fid]={seen:Array.from(m.seen),props:[...m.props.keys()],doors:[...m.props].filter(([k,p])=>p.type==='door').map(([k,p])=>[k,p.locked]),enc:[...m.enc].map(([k,e])=>({k,group:e.group,title:e.title,boss:e.boss,fists:e.fists,allies:e.allies,letter:e.letter}))};}
  return{kind:'game',v:1,id,name,play:run.play,slot:run.slot,when:Date.now(),story:STORY,run:{guns:run.guns||[],drops:run.drops||[],lead:run.lead|0,inbox:run.inbox||[],drawn:run.drawn||null,news:run.news||{},chapter:run.chapter,goal:run.goal,flags:run.flags,values:run.values,looks:run.looks,anims:savedAnims(),fired:run.fired,used:run.used,sealed:run.sealed,wild:run.wild,away:run.away||[],gone:run.gone||[],back:run.back||'',habit:run.habit||null,loc:run.loc,bodies:run.bodies,system:run.system,th:(keepTh(),run.th),floors:fl},
    party:party.map(pack),stash,potions,grenades,credits,bank,plevel,xp,wins,ship:{kind:myShip,x:ship.x,z:ship.z,hull:ship.hull,max:ship.max,moves:ship.moves},pos:{x:pos.x,z:pos.z,dir:pos.dir},holo:holoCode};
}
function autosave(){if(trying||!run||!STORY||site||(state!=='explore'&&state!=='space'))return;DB.put('saves',snapshot(run.slot,'Autosave · '+saveName())).catch(()=>{});}
// The Port Titan story was built in at first, and is now the demo world in the library. A save holds its own story, so its old saves still load.
// Those made before chapters were renamed to acts carry the old wording.
const OLD_WORDS=[['Chapter one: Port Titan','Act one: Port Titan'],['Chapter two: Open space','Act two: Open space'],['a story for a later chapter.','a story for a later act.'],
  ["Captain Dray stands in the bay door with his squad","A Saturnian captain stands in the bay door with her squad"],["slam down behind Dray and cut off half his troopers","slam down behind the captain and cut off half her troopers"],["Behind him, two troopers march","Behind her, two troopers march"],["Dray says.","the captain says."],["His whole squad turns","Her whole squad turns"],["With Dray down","With the captain down"],["where Captain Dray appears","where the Saturnian captain appears"],["Captain Dray","Saturnian captain"]];
const actWords=(g,s)=>g.story&&g.story.id==='builtin-port-titan'?OLD_WORDS.reduce((t,[a,b])=>t.split(a).join(b),String(s)):s;
/* A refresh carries on where the crew was. The game as it stands at the last quiet moment, when nobody is talking, fighting or walking, is kept
   in this tab's sessionStorage, and read again when the page opens. The story is kept apart, because it is large and never changes.
   So a refresh in a conversation or a fight goes back to just before it. In the opening of an act (redo) the opening is told again. */
let resuming=false; // the crew is on its way back into the game
let liveStory=null;const LIVE='portTitan.live',LIVE_STORY='portTitan.liveStory';
function keepLive(redo){
  if(trying||!run||!run.chapter||!STORY||site||(busy&&!redo)||(state!=='explore'&&state!=='space'))return;
  try{
    if(liveStory!==STORY){sessionStorage.removeItem(LIVE);liveStory=STORY;try{sessionStorage.setItem(LIVE_STORY,JSON.stringify(STORY));}catch(e){sessionStorage.removeItem(LIVE_STORY);}}   // too large: resumeLive looks in the saves
    sessionStorage.setItem(LIVE,JSON.stringify(Object.assign(snapshot('live',saveName()),{story:{id:STORY.id},redo:!!redo})));
  }catch(e){}
}
function dropLive(){liveStory=null;try{sessionStorage.removeItem(LIVE);sessionStorage.removeItem(LIVE_STORY);}catch(e){}}
function readLive(){try{const g=JSON.parse(sessionStorage.getItem(LIVE));if(!g||g.kind!=='game')return null;const s=sessionStorage.getItem(LIVE_STORY);return{g,story:s?JSON.parse(s):null};}catch(e){return null;}}
async function resumeLive({g,story}){
  resuming=true;  busy=true;show(null);$('fade').classList.add('on');
  try{const id=g.story.id;g.story=story||((await DB.get('saves',slotOf(g)))||(await DB.get('saves','auto-'+id))||{}).story||await DB.get('stories',id);await Promise.race([loadingPacks,wait(8)]);}catch(e){}
  busy=false;applySave(g);resuming=false;if(state!=='explore'&&state!=='space'){$('fade').classList.remove('on');return;}
  if(g.redo){busy=true;keepLive(true);await openChapter(chapterNow());}else keepLive();
}
for(const ev of['pagehide','visibilitychange'])addEventListener(ev,()=>{if(ev==='pagehide'||document.hidden)keepLive();});
function applySave(g){
  try{
    if(!g||g.kind!=='game'||!g.story||!Array.isArray(g.story.chapters)||!Array.isArray(g.party)||!g.run)throw new Error('bad');
    loadWeapons();STORY=JSON.parse(actWords(g,JSON.stringify(g.story)));useTrees(STORY);useValues(STORY);useModels(STORY);run=Object.assign({goal:null,flags:{},values:{},looks:{},anims:{},fired:{},used:{},sealed:{},wild:{},bodies:[],loc:null,system:null,th:null},JSON.parse(JSON.stringify(g.run)),{floors:{}});run.play=playOf(g);run.slot=slotOf(g);run.anims=Object.fromEntries(Object.entries(run.anims||{}).filter(([,o])=>o&&(typeof o.id==='string'||Array.isArray(o.id))).map(([k,o])=>[k,{id:o.id,at:time+Math.min(0,+o.at||0)}]));
    run.bodies=(run.bodies||[]).map(e=>e&&e.def?e:{sys:systemDef(run.system).id,def:e});if(!run.th)run.th={[systemDef(run.system).id]:g.th||{}};
    const ch=chapterNow();if(!ch)throw new Error('chapter');
    loadSystem(run.system);
    party=g.party.slice(0,PT_STORIES.LIMITS.crew).map(m=>hydrate(m));oneCaptain(party.concat((run.away||[]).map(a=>a.who)));stash=(g.stash||[]).filter(i=>WEAPONS[i]||ARMORS[i]);potions=g.potions|0;grenades=g.grenades|0;credits=g.credits|0;bank=g.bank|0;plevel=g.plevel|0||1;xp=g.xp|0;wins=g.wins|0;depth=1;site=null;cur=null;busy=false;holoWarned=false;
    setCraft((g.ship||{}).kind);if(g.ship)Object.assign(ship,{x:g.ship.x|0,z:g.ship.z|0,hull:g.ship.hull|0,max:g.ship.max|0||60,moves:g.ship.moves|0,since:0});if(typeof g.holo==='string')holoCode=g.holo;
    for(const fid in g.run.floors||{}){const fd=(ch.floors||[]).find(f=>f.id===fid);if(!fd)continue;const m=makeFloor(fd),sv=g.run.floors[fid];
      if(sv.seen&&sv.seen.length===m.seen.length)m.seen=Uint8Array.from(sv.seen);const keep=new Set(sv.props||[]);for(const k of[...m.props.keys()])if(!keep.has(k)&&m.props.get(k).type!=='wallterm')m.props.delete(k);for(const[k,l]of sv.doors||[]){const p=m.props.get(k);if(p&&p.type==='door')p.locked=!!l;}
      m.enc=new Map((sv.enc||[]).map(e=>[e.k,{group:(e.group||[]).filter(k=>FOES[k]),title:e.title&&actWords(g,e.title),boss:!!e.boss,fists:!!e.fists,allies:e.allies,letter:e.letter}]));run.floors[fid]=m;}
    show(null);for(const id of['over','win','menu'])$(id).hidden=true;document.body.classList.add('game');$('fade').classList.remove('on');
    if(run.loc&&run.loc.type==='floor'&&placeFloor(run.loc.id)){const P=g.pos||{};if(isOpen(P.x|0,P.z|0))Object.assign(pos,{x:P.x|0,z:P.z|0,dir:(P.dir|0)%4,px:(P.x|0)*CELL,pz:(P.z|0)*CELL,yaw:-((P.dir|0)%4)*Math.PI/2});reveal();}
    else{document.body.classList.remove('combat','shipfight');enterSpace();}
    drawParty();toast('Game loaded',objective(),2600);
  }catch(e){showLoads().then(()=>{$('loadMsg').textContent='That save could not be read.';});}
}
$('tLoad').onclick=()=>showLoads();$('tNew').onclick=()=>showStories();$('loadBack').onclick=()=>pastRun===null?showTitle():showLoads();$('storyBack').onclick=showTitle;$('setBack').onclick=showTitle;$('tSet').onclick=$('tUpd').onclick=()=>showSettings();$('teamBack').onclick=()=>showStories();$('teamNew').onclick=showCreate;
// The frame's page is replaced, so that the editor adds no steps of its own to the browser's history. edDeep: how many pages into the editor the player is.
let edDeep=0,edOver=false;const edGo=url=>$('edframe').contentWindow.location.replace(url);
function openEditor(name,hash,page='editor.html'){$('edName').textContent=$('edframe').title=name;edDeep=0;$('edClose').textContent=edOver?'Close':'Close editor';edGo(new URL(page+hash,document.baseURI).href);$('edwrap').hidden=false;}
// The pages for trying out the model open over the settings (edOver), and closing it goes back to them.
function openReplies(name,page){PT_LLM.rest();edOver=true;openEditor(name,'',page);}
$('tEdit').onclick=()=>openEditor('Story editor','');$('tFloors').onclick=()=>openEditor('Floor editor','#floors');
// Emptied twice: the step back in the browser's history (BACK) can call the first one off, and the page would go on running, with the model in memory.
$('edClose').onclick=()=>{const over=edOver;edOver=false;$('edwrap').hidden=true;edGo('about:blank');setTimeout(()=>{if($('edwrap').hidden&&!trying)edGo('about:blank');},500);if(over)drawMind();else showTitle();};
/* Walk this floor: the floor editor sends a copy of its story, and a crew of four (or as many as the story takes) is put down on one of its floors. Nothing of it is
   saved. The editor stays open behind the game, so leaving, winning or losing (they all end in showTitle) goes back to it as it was. */
let trying=false;
function endTry(){trying=false;$('tryBtn').hidden=true;$('mSave').hidden=$('mTeam').hidden=false;$('edwrap').hidden=false;}
async function tryFloor({story,act,floor}){
  if(trying||busy||state!=='title')return;let st;try{st=PTF.clean(story);if(!st.chapters.some(c=>c.id===act&&c.floors.some(f=>f.id===floor)))return;}catch(e){return;}
  const crew=crewOf(testCrew());
  trying=true;$('edwrap').hidden=true;$('tryBtn').hidden=false;$('mSave').hidden=$('mTeam').hidden=true;
  await startStory(st,crew,null,act);if(trying&&state==='explore')await withBusy(()=>trigger('enter',floor));
}
addEventListener('message',e=>{if(e.source!==$('edframe').contentWindow||!e.data)return;if(e.data.type==='pt-try-floor')tryFloor(e.data);else if(e.data.type==='pt-editor-deep'){edDeep=e.data.deep|0;BACK.sync();}});
$('tryBtn').onclick=()=>{if(!busy&&(state==='explore'||state==='space'))showTitle();};
$('againBtn').onclick=showTitle;$('winBtn').onclick=showTitle;
function openMenu(){if(busy||(state!=='explore'&&state!=='space')||!$('port').hidden||!$('shop').hidden)return;$('menuMsg').textContent=site?'You can save again once you are back aboard the ship.':'';$('mSave').disabled=!!site;$('saveAs').hidden=true;$('saveAsName').value='';justSaved=null;const q=$('mQuit');q.textContent=trying?'Back to the editor':'Quit to title';delete q.dataset.sure;$('menu').hidden=false;offerUpdate();}
$('menuBtn').onclick=()=>{if(fpLive())fpPause();else openMenu();};$('mBack').onclick=()=>{$('menu').hidden=true;};
// Save game saves at once, as the newest of this run. The form under it can give that save a name.
let justSaved=null,saving=false;
$('mSave').onclick=async()=>{
  if(saving||moving)return;saving=true;const about=saveName(),g=Object.assign(snapshot('g'+Date.now(),about),{about}),ok=await DB.put('saves',g);saving=false;
  justSaved=ok?g:null;$('saveAsName').value='';$('saveAs').hidden=!ok;$('menuMsg').textContent=ok?'Saved. You can give this save a name. Your earlier saves are in its history, under Saved games.':'This browser would not store the save.';};
$('saveAs').onsubmit=async e=>{e.preventDefault();const i=$('saveAsName'),name=i.value.trim();if(!justSaved||!name)return;
  const ok=await DB.put('saves',Object.assign(justSaved,{name}));if(ok){i.blur();$('saveAs').hidden=true;}$('menuMsg').textContent=ok?'Saved as "'+name+'".':'This browser would not store the name.';};
$('mStory').onclick=updateGame;
$('mTeam').onclick=async()=>{const ok=await DB.put('teams',teamRecord(wholeCrew(),plevel,xp,party[0].name+"'s crew, level "+plevel));$('menuMsg').textContent=ok?'Crew saved. You can pick it when you start a new story.':'This browser would not store the crew.';};
$('mQuit').onclick=()=>{const q=$('mQuit');if(trying||q.dataset.sure)showTitle();else{q.dataset.sure=1;q.textContent='Unsaved progress is lost. Quit?';}};
sound.changed=on=>{store('snd',on?'1':'0');$('sndBtn').textContent=on?'Sound on':'Sound off';};sound.set(store('snd')!=='0');$('sndBtn').onclick=()=>{sound.set(!sound.on);initAudio();};
const holdStops=[];
function hold(id,fn){const b=$(id);let iv=null;const stop=()=>{clearInterval(iv);iv=null;};holdStops.push(stop);
  b.addEventListener('pointerdown',e=>{e.preventDefault();fn();stop();iv=setInterval(fn,120);});b.addEventListener('pointerup',stop);b.addEventListener('pointercancel',stop);b.addEventListener('pointerleave',stop);
  b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn();}});}
hold('bF',()=>state==='space'?spaceMove(0,-1):step(1,0));hold('bB',()=>state==='space'?spaceMove(0,1):step(-1,0));hold('bSL',()=>state==='space'?spaceMove(-1,0):step(0,-1));hold('bSR',()=>state==='space'?spaceMove(1,0):step(0,1));hold('bTL',()=>turnBtn(-1));hold('bTR',()=>turnBtn(1));
$('swapBtn').onclick=()=>{if(!myTurn()||acted||!otherArm(cur))return;useWeapon(cur,1-cur.wi);mode='basic';refreshUI();};
/* a tap zooms one step; holding keeps going */
for(const[id,n]of[['zoomOut',-1],['zoomIn',1]]){const b=$(id);let tm=null;const stop=()=>{clearTimeout(tm);tm=null;},go=()=>{nudgeZoom(n*3);tm=setTimeout(go,60);};holdStops.push(stop);
  b.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();stop();nudgeZoom(n*10);tm=setTimeout(go,350);});
  for(const ev of['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,stop);
  b.addEventListener('click',e=>{if(e.detail===0)nudgeZoom(n*10);});}
$('zoom').oninput=()=>{if(state==='combat')setZoom(+$('zoom').value);};
$('rotL').onclick=()=>turnView(-1);$('rotR').onclick=()=>turnView(1);$('angBtn').onclick=nextAngle;
$('grenBtn').onclick=()=>{if(!myTurn())return;mode=mode==='grenade'?'basic':'grenade';refreshUI();};
for(const[id,m]of[['punchBtn','punch'],['kickBtn','kick'],['hackBtn','hack'],['rallyBtn','rally'],['revBtn','revive']])$(id).onclick=()=>{if(!myTurn())return;mode=mode===m?'basic':m;refreshUI();};
$('potBtn').onclick=async()=>{if(!myTurn()||potions<1||cur.hp>=cur.max)return;const u=cur;acting=true;clearHL();await drink(u);finish();};
$('endBtn').onclick=()=>{if(myTurn())finish();};
addEventListener('keydown',e=>{
  const t=e.target&&e.target.tagName;if(t==='INPUT'||t==='SELECT'||t==='TEXTAREA')return;
  if(fpLive())return fpKey(e);if(state==='minigame')return GUEST&&GUEST.key(e);
  if(state==='explore'){const c=e.code;if(c==='KeyW'||c==='ArrowUp')step(1,0);else if(c==='KeyS'||c==='ArrowDown')step(-1,0);else if(c==='KeyA'||c==='ArrowLeft')turnBtn(-1);else if(c==='KeyD'||c==='ArrowRight')turnBtn(1);else if(c==='KeyQ')step(0,-1);else if(c==='KeyE')step(0,1);else return;e.preventDefault();}
  else if(state==='join'){if(TOGETHER.at&&TOGETHER.key(e.code))e.preventDefault();}
  else if(state==='viewer'){const c=e.code;if(c==='ArrowLeft')viewStep(-1);else if(c==='ArrowRight')viewStep(1);else if(c==='Escape')$('vwClose').click();else return;e.preventDefault();}
  else if(state==='space'){const c=e.code;if(c==='KeyW'||c==='ArrowUp')spaceMove(0,-1);else if(c==='KeyS'||c==='ArrowDown')spaceMove(0,1);else if(c==='KeyA'||c==='ArrowLeft')spaceMove(-1,0);else if(c==='KeyD'||c==='ArrowRight')spaceMove(1,0);else return;e.preventDefault();}
  else if(state==='combat'){const c=e.code;if(c==='Space')$('endBtn').click();else if(c==='KeyQ')turnView(-1);else if(c==='KeyE')turnView(1);else if(c==='KeyR')tiltTo(pitchTo+.12);else if(c==='KeyF')tiltTo(pitchTo-.12);else if(c==='Equal'||c==='NumpadAdd')setZoom(zoomV+8);else if(c==='Minus'||c==='NumpadSubtract')setZoom(zoomV-8);else return;e.preventDefault();}
});
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();let downAt=null;
let lastAt=null;
/* one finger drags and taps; two fingers pinch to zoom, twist to turn, and slide up or down together to tilt. Mouse: wheel zooms, right-drag turns and tilts. */
const touches=new Map();let pinch=null,spin=null;
const pinchNow=()=>span(touches);
const lift=e=>{pinchStep();touches.delete(e.pointerId);if(touches.size<2)pinch=null;spin=null;};
canvas.addEventListener('pointerdown',e=>{
  initAudio();if(e.isPrimary)touches.clear();touches.set(e.pointerId,[e.clientX,e.clientY]);try{canvas.setPointerCapture(e.pointerId);}catch(_){}
  lastAt=null;pinch=null;spin=null;if(e.pointerType==='mouse'&&e.button===2){downAt=null;spin=[e.clientX,e.clientY];return;}
  if(touches.size===1)downAt=[e.clientX,e.clientY];else{downAt=null;if(touches.size===2){pinch=pinchNow();pinch.turn=0;pinch.d0=pinch.d;pinch.y0=pinch.y;pinch.kind='';}}
});
canvas.addEventListener('pointermove',e=>{
  if(touches.has(e.pointerId))touches.set(e.pointerId,[e.clientX,e.clientY]);
  if(state!=='combat'||(e.pointerType==='mouse'&&!e.buttons))return;
  if(spin!=null){camYaw=yawTo=yawTo-(e.clientX-spin[0])*.008;tiltTo(pitchTo+(e.clientY-spin[1])*.005);pitch=pitchTo;spin=[e.clientX,e.clientY];return;}
  if(pinch){pinch.moved=true;return;}
  if(!downAt)return;
  if(!lastAt){if(Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])<12)return;lastAt=[downAt[0],downAt[1]];}
  panView(e.clientX-lastAt[0],e.clientY-lastAt[1]);lastAt=[e.clientX,e.clientY];
});
/* run once a frame, so both fingers of a pinch have reported their new places */
function pinchStep(){
  if(pinch&&pinch.moved&&touches.size>1){const n=pinchNow();let da=n.a-pinch.a;da-=TAU*Math.round(da/TAU);
    /* the first clear movement decides: sliding together tilts, anything else zooms and turns */
    n.d0=pinch.d0;n.y0=pinch.y0;n.kind=pinch.kind;n.turn=pinch.turn;
    if(!n.kind){const g=Math.abs(n.d/n.d0-1);if(g>.12||n.turn===true)n.kind='map';else if(Math.abs(n.y-n.y0)>18&&g<.1)n.kind='tilt';}
    if(n.kind==='tilt'){tiltTo(pitchTo+(n.y-pinch.y)*.005);pitch=pitchTo;pinch=n;return;}
    camD=clamp(camD*pinch.d/n.d,CAM_MIN,camFull);setZoom(zoomOf(camD));if(n.kind)panView(n.x-pinch.x,n.y-pinch.y);
    /* a twist has to pass about 10 degrees before the view turns, so a plain pinch stays straight */
    let turn=pinch.turn;if(turn===true)camYaw=yawTo=yawTo+da;else{turn+=da;if(Math.abs(turn)>.17)turn=true;}
    pinch=n;pinch.turn=turn;}
}
canvas.addEventListener('wheel',e=>{if(state!=='combat')return;e.preventDefault();setZoom(zoomV-clamp(e.deltaY,-60,60)*.08);},{passive:false});
canvas.addEventListener('pointercancel',e=>{lift(e);downAt=null;lastAt=null;});
function targetAt(px,py){
  let best=null,bd=1e9;const w=innerWidth,h=innerHeight;
  for(const u of units){if(u.dead||!targets.has(ak(u.x,u.z)))continue;const p=u.g.position,at=y=>{v3.set(p.x,y,p.z).project(aCam);return[(v3.x+1)/2*w,(1-v3.y)/2*h,v3.z];},a=at(0),b=at(u.height);if(a[2]>1||b[2]>1)continue;
    const far=v3.set(p.x,0,p.z).distanceTo(aCam.position),rad=Math.max(14,.6*camHu/(2*far*Math.tan(aCam.fov*Math.PI/360))),vx=b[0]-a[0],vy=b[1]-a[1],k=clamp(((px-a[0])*vx+(py-a[1])*vy)/(vx*vx+vy*vy||1),0,1);
    if(Math.hypot(px-a[0]-vx*k,py-a[1]-vy*k)<=rad&&far<bd){bd=far;best=u;}}
  return best;}
canvas.addEventListener('pointerup',e=>{
  lift(e);
  if(!downAt||state!=='combat')return;if(Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>16)return;downAt=null;
  ndc.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(ndc,aCam);const o=ray.ray.origin,d=ray.ray.direction;
  const t=d.y<0?-o.y/d.y:0,x=t?Math.floor((o.x+d.x*t)/TS+GS/2):-1,z=t?Math.floor((o.z+d.z*t)/TS+GS/2):-1;
  /* from a low angle the floor behind a body is a tile or more away, so a tap on a target's body counts as a tap on the target */
  if(mode!=='grenade'&&mode!=='revive'&&!(inGrid(x,z)&&targets.has(ak(x,z)))){const u=targetAt(e.clientX,e.clientY);if(u)return tapCell(u.x,u.z);}
  if(inGrid(x,z))tapCell(x,z);
});
document.addEventListener('contextmenu',e=>{if(!e.target||e.target.tagName!=='TEXTAREA')e.preventDefault();});
