// Port Titan story files: what a story may bring with it, and reading and writing a story as a .zip.
// Used by index.html (the game) and editor.html (the story editor). Needs data.js.
//
// A story zip holds story.json, the same data as "Copy story as text", and the .glb models it names:
//   "models":     [{"id": "leader", "name": "Leader", "file": "models/leader.glb", "height": 1.95, "gender": "m"}, ...]
//   "characters": [{"id": "leader", "name": "The leader", "race": "uranian", "gender": "m", "figure": 1, "model": "leader"}]
// A person on a floor is one of the characters with "who": "leader". The step {"t": "look", "who": "leader", "model": "leader-hurt"}
// changes that character's model from then on. race, gender and figure are what is drawn if the model cannot be.
//
// "values" are numbers the story keeps track of from the first act to the last, such as a reputation. The player never sees them.
//   "values": [{"id": "reputation", "name": "Reputation", "min": 0, "max": 100, "start": 50,
//               "levels": [{"id": "low", "from": 0}, {"id": "medium", "from": 34}, {"id": "high", "from": 67}]}]
// Only id is needed; readValues() fills in the rest as shown. The step {"t": "value", "id": "reputation", "amount": -10} and an answer's
// "add": {"reputation": -10} change one. Events, steps and answers with "ifValue": {"reputation": ["medium", "high"]} depend on its level.
//
// "allies" are characters who fight beside the crew, each on their own. On a "fight" or "spawn" step or a "foes" letter it is for that fight; on an
// act it is for every fight in it that has no list of its own (an empty list means nobody joins). An entry can have the usual conditions:
//   "allies": [{"who": "scientist", "ifFlag": "helped"}]     or just     "allies": ["scientist"]
// How a character fights is "combat" on the character; readCombat() fills in what is left out:
//   "combat": {"weapon": "pistol", "health": 22, "armor": 1, "move": 3, "damage": 0}
//
// "pictures" are images a story shows above its text: "pictures": [{"id": "ambush", "file": "pictures/ambush.jpg", "alt": "Three soldiers in a hallway"}]
// The steps "say" and "choice" show one with "picture": "ambush". They are kept in the browser the same way as models.
//
// "poses" and "animations" are movements the story brings with it; moves.js explains how they are written. A person on a floor, and anybody in their
// "with", does one with "anim": an animation's id, a pose's id to hold that pose, or a list to do in turn. "raise" lifts them, for something they lie on.
// The step {"t": "anim", "at": "abc", "anim": "sun"} has everybody lettered a, b or c on this floor (or on "floor") begin one together from then on.
//
// "minigames" are games the story brings with it, each one a script: "minigames": [{"id": "volleyball", "name": "Beach volleyball", "file": "minigames/volleyball.js"}]
// The step {"t": "minigame", "game": "volleyball"} plays one. A script can come from anyone, so it never runs in the page itself: minigames.js explains.
//
// Events, steps and answers can also depend on the crew: "ifCrew": "martian" (or a list) needs somebody from there, "ifNoCrew" needs nobody from there.
// Any text can be worded for a crew of one: "{We'll|I'll} find him." shows the first words to a crew of two or more and the second to a captain alone.
// Either side may be empty, neither may hold a blank line or another brace, and "{count}" is the size of the crew as a word ("four"). "{taken 128}" is how often the habit was taken, and 128 more, in words. named() in game/models.js does it.
// The step {"t": "draw", "flags": ["a", "b", "c"]} turns on one of them at random that is still off, and "ifDrawn": "a" is true if it was that one.
//
// An act with "begin" can be picked as the place to start: {"flags": [...], "values": {...}, "looks": {who: model}, "credits": 250, "level": 3}
// is what the crew is taken to have done before it. readBegin() checks it.
//
// "habit" is something the captain takes, and may stop taking (game/habit.js). It puts one more button in every fight while its conditions hold:
//   "habit": {"name": "Hush", "tint": "#8fe4ff", "ifFlag": "hush", "clean": "stopped", "slip": "slipped", "hold": "people", "calls": [{"title": "Hob", "text": "Breathe out.", "ifFlag": "met"}]}
// Each time it does less, and the captain is worse without it. Once the flag "clean" is on they have stopped: the button stays, glows in bad moments and works as it did at first, but
// taking it puts the count of days back to one and turns on the flag "slip". "Hold on" is the other button then: one of the calls, worth more the higher the value "hold" is.
// The step {"t": "habit", "take": true, "day": 30} changes it in the story, and "habit": {"n": 9} in an act's "begin" says how far it had gone.
//
// "looks" on a "fight" step says how its enemies are drawn, by kind, in place of the act's own "foeLooks": {"trooper": {"who": "guard", "called": "A friend"}}. {"me": true} looks like the captain.
// An act with "broke": true gives experience for a fight, but no credits. The step {"t": "spend", "left": 12, "text": "You had {had} credits. ..."} takes what the crew carries, and what is
// in the account, down to what is left, and says where it went. It does nothing if they have no more than that. "pay" with "hand" goes to what they carry, not to the account.
// The step "part" sends everybody but the captain away until "return" brings them back one by one, over as many acts as it takes. "alone": true in "begin" starts an act like that.
// Text can say {captain}, {crew}, {next} (who comes back next) and {back} (who came back last). The step "card", and "card" on an act, show words on a black page.
//
// "fair": true makes fights smaller for a small crew. "whales" on a floor puts some in the water around it: [{"at": [10, -4], "up": 14, "size": 1, "ring": 14, "color": "#9fe4ff"}]
//
// The places glass, pane and bow are real windows, and so is the front of a helm. The wall behind one is left out, so put "~" (open space or sea) in the grid right behind it.
// "outside" on a floor is what is seen there: {"sky": "underlight", "below": "#0e3a4a", "passing": {"kind": "ice", "speed": 1}, "town": true}. All of it may be left out: "sky" is
// the surroundings whose sky is used, "below" the color of what lies beneath, "passing" is ice, snow or bubbles going by, and "town" puts houses there. game/things.js draws it.
//
// "then" on a thing on a floor is how it looks once something has happened, with the usual conditions. A lamp that the captain can light:
//   {"kind": "prop", "look": "scenery", "place": "lamppost", "art": "out", "name": "A lamp. It is out", "then": {"ifFlag": "lit", "art": "lit", "name": "A lamp. You lit it"}}
// "name", "art" and "use" can change, and "place" turns it, or a person, into another piece of scenery. It changes on the spot when a step or an answer turns on the flag.
//
// "only" on a thing on a floor is when it is there at all, with the same conditions: {"kind": "prop", "look": "person", "who": "sool", "only": {"ifGoal": "sool"}} is there only
// while that is the goal. "ifGoal" can be a list of goals here. It comes and goes on the spot with the goal, or with the flag. A "remove" step takes it away for good, whether it is there or not.
//
// "maxCrew": 3 is the largest crew the story takes, the captain included, from 1 to LIMITS.crew. Without it a crew has up to 4. See crewMax().
//
// A character with "lost": "left" (or "right") has no such arm, and "size": 0.66 is how tall they stand against the usual, for a child.
// Under 0.8 they also get the build of a child: a larger head and slighter arms. "hat": true puts a felt hat on them.
// "then" on a thing can be a list, and with "who" and "doing" somebody is there: {"ifGoal": "bench", "who": "teo", "doing": "frozen", "art": "snowbag"}.
//
// A story's models are kept apart from the game's own, so a story can add to the game but not replace any of it.
//
// A zip can come from anyone. Only story.json and the models, pictures and mini-games it names are unpacked, each with a size limit that is counted while
// unpacking, and clean() checks the story before anything else reads it.
//
// A saved game is a zip too: save.json, the story.json it is played with, and every file the two need. See "a saved game in a zip" below.
window.PT_STORIES=(()=>{
'use strict';
const D=window.PT_DATA,M=window.PT_MOVES,MB=1048576;
const LIMITS={zip:300*MB,save:700*MB,json:4*MB,saveJson:16*MB,model:60*MB,all:300*MB,entries:2000,models:40,characters:100,values:40,levels:10,acts:100,floors:60,side:60,group:12,crew:6,allies:4,pictures:120,picture:8*MB,minigames:12,minigame:2*MB};
const ID=/^[a-z0-9-]{1,40}$/i,KEY=/^[0-9a-f]{40}$/,FILE='story-file-';
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),list=v=>Array.isArray(v)?v:[],txt=(v,n)=>String(v==null?'':v).slice(0,n);
const oops=m=>{throw new Error(m);};

/* ---------- the zip format ---------- */
// Lists what is in a zip without unpacking it: Map of name -> {method, at, size}.
function entries(buf){
  const bad='That zip file could not be read. It may be damaged.',dv=new DataView(buf),n=buf.byteLength,out=new Map();
  let i=n-22;const stop=Math.max(0,n-22-65535);while(i>=stop&&dv.getUint32(i,true)!==0x06054b50)i--;if(i<stop)oops('That is not a zip file.');
  const count=dv.getUint16(i+10,true);let p=dv.getUint32(i+16,true);if(count===0xffff||p===0xffffffff)oops('That zip is in the Zip64 format, which the game cannot read. Zip it again with fewer files.');
  if(count>LIMITS.entries)oops('That zip holds more than '+LIMITS.entries+' files.');
  for(let k=0;k<count;k++){
    if(p+46>n||dv.getUint32(p,true)!==0x02014b50)oops(bad);
    const flags=dv.getUint16(p+8,true),method=dv.getUint16(p+10,true),size=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),lo=dv.getUint32(p+42,true);if(p+46+nl>n||lo+30>n)oops(bad);
    const name=new TextDecoder().decode(new Uint8Array(buf,p+46,nl)).replace(/\\/g,'/').replace(/^(\.?\/)+/,'');
    p+=46+nl+dv.getUint16(p+30,true)+dv.getUint16(p+32,true);
    if(!name||name.endsWith('/')||/(^|\/)(__MACOSX|\.[^/]*)(\/|$)/.test(name))continue;
    const at=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);if(dv.getUint32(lo,true)!==0x04034b50||at+size>n)oops(bad);
    out.set(name,{method,at,size,locked:!!(flags&1)});}
  return out;
}
// Unpacks one file, and stops as soon as it passes max bytes, whatever size the zip claims.
async function unpack(buf,name,e,max){
  const big=()=>oops(name+' is over '+Math.round(max/MB)+' MB unpacked.');
  if(e.locked)oops('That zip has a password. Zip it again without one.');if(e.method!==0&&e.method!==8)oops(name+' is packed in a way the game cannot read. Zip it again with the normal setting.');
  const raw=new Uint8Array(buf,e.at,e.size);if(e.method===0){if(raw.length>max)big();return raw.slice();}
  const rd=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[];let n=0;
  for(;;){let r;try{r=await rd.read();}catch(x){oops(name+' is damaged in the zip.');}if(r.done)break;n+=r.value.length;if(n>max){rd.cancel().catch(()=>{});big();}parts.push(r.value);}
  const out=new Uint8Array(n);let at=0;for(const c of parts){out.set(c,at);at+=c.length;}return out;
}
const CRC=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n;});
const crc=u=>{let c=~0;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return~c>>>0;};
// files: [[name, Uint8Array], ...]. Models hardly shrink, so nothing is compressed.
function zip(files){
  const parts=[],dir=[];let at=0,dn=0;
  for(const[name,data]of files){const nm=new TextEncoder().encode(name),c=crc(data),head=(sig,len)=>{const u=new Uint8Array(len+nm.length),v=new DataView(u.buffer),o=len===46?2:0;v.setUint32(0,sig,true);if(o)v.setUint16(4,20,true);
      v.setUint16(4+o,20,true);v.setUint16(6+o,0x800,true);v.setUint16(12+o,0x21,true);v.setUint32(14+o,c,true);v.setUint32(18+o,data.length,true);v.setUint32(22+o,data.length,true);v.setUint16(26+o,nm.length,true);u.set(nm,len);return{u,v};};
    const a=head(0x04034b50,30),b=head(0x02014b50,46);b.v.setUint32(42,at,true);parts.push(a.u,data);dir.push(b.u);at+=a.u.length+data.length;dn+=b.u.length;}
  const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,dn,true);e.setUint32(16,at,true);
  return new Blob([...parts,...dir,e.buffer],{type:'application/zip'});
}

/* ---------- checking a story ---------- */
// Copies plain data, leaving out names that mean something to JavaScript itself, and game ids that do not exist.
// A saved game (save) is bigger, and its own flags and values may be called "race" or "stock", so there those names mean nothing special.
function scrub(v,save){
  let left=save?1e6:200000;const known=save?{}:{group:D.FOES,items:D.ITEMS,stock:D.SHOP},longest=save?200000:20000;
  const go=(x,deep)=>{if(--left<0)oops('That '+(save?'saved game':'story')+' is too big for the game to read.');if(deep>14)oops('That '+(save?'saved game':'story')+' is not laid out the way the game expects.');
    if(typeof x==='string')return x.slice(0,longest);if(typeof x==='number')return isFinite(x)?x:0;if(typeof x==='boolean'||x===null)return x;
    if(Array.isArray(x))return x.map(y=>go(y,deep+1));if(!obj(x))return null;
    const o={};for(const k of Object.keys(x)){if(k==='__proto__'||k==='constructor'||k==='prototype')continue;let y=x[k];
      if(known[k])y=list(y).filter(i=>typeof i==='string'&&has(known[k],i)).slice(0,k==='group'?LIMITS.group:100);
      if(!save&&k==='race'&&!(typeof y==='string'&&has(D.ORIGINS,y)))y='';
      o[k]=go(y,deep+1);}
    return o;};
  return go(v,0);
}
const withId=l=>{const seen=new Set();return list(l).filter(x=>{if(!obj(x)||typeof x.id!=='string'||!x.id||seen.has(x.id))return false;seen.add(x.id);return true;});};
// The same for a list whose ids are also file names, at most max of them. filed: the ones that come with a file, which is under key in this browser.
const listed=(raw,max)=>withId(raw).filter(m=>ID.test(m.id)).slice(0,max),filed=(raw,max,read)=>listed(raw,max).map(m=>{const o={id:m.id,...read(m)};if(KEY.test(m.key||''))o.key=m.key;return o;});
const readModels=raw=>filed(raw,LIMITS.models,m=>{const o={name:txt(m.name,40)||m.id,file:txt(m.file,300)},h=+m.height;if(h>0)o.height=Math.max(.4,Math.min(4,h));if(m.gender==='m'||m.gender==='f')o.gender=m.gender;return o;});
const readPictures=raw=>filed(raw,LIMITS.pictures,m=>({file:txt(m.file,300),alt:txt(m.alt,300)}));
const readMinigames=raw=>filed(raw,LIMITS.minigames,m=>({name:txt(m.name,60)||m.id,file:txt(m.file,300)}));
const readCast=raw=>listed(raw,LIMITS.characters).map(c=>({id:c.id,name:txt(c.name,40),race:c.race||'terran',gender:c.gender==='m'?'m':'f',figure:Math.max(1,Math.min(D.LOOKS.length,c.figure|0||1)),model:typeof c.model==='string'?c.model:'',...(c.lost==='left'||c.lost==='right'?{lost:c.lost}:{}),...(c.size>=.4&&c.size<=1.4&&c.size!==1?{size:+c.size}:{}),...(c.hat===true?{hat:true}:{}),...(obj(c.combat)&&Object.keys(c.combat).length?{combat:readCombat(c.combat)}:{})}));
// How a character fights when they join the crew, with every field filled in. damage is added to what the weapon does.
const readCombat=raw=>{const c=obj(raw)?raw:{},n=(v,d,lo,hi)=>typeof v==='number'&&isFinite(v)?Math.max(lo,Math.min(hi,Math.round(v))):d;
  return{weapon:typeof c.weapon==='string'&&has(D.ALLYARMS,c.weapon)?c.weapon:'pistol',health:n(c.health,22,1,200),armor:n(c.armor,1,0,10),move:n(c.move,3,1,8),damage:n(c.damage,0,0,20)};};
// Who joins a fight: a list of {who, and any conditions}. Nothing at all, rather than an empty list, means the fight does not say.
const readAllies=raw=>Array.isArray(raw)?raw.map(a=>typeof a==='string'?{who:a}:a).filter(a=>obj(a)&&typeof a.who==='string'&&a.who).slice(0,20):undefined;
const setAllies=o=>{const l=readAllies(o.allies);if(l)o.allies=l;else delete o.allies;};
// The story's global values with every field filled in: whole numbers, start inside min to max, levels in rising order.
const BAD_IDS=['constructor','prototype'],whole=(v,d)=>typeof v==='number'&&isFinite(v)?Math.max(-1e6,Math.min(1e6,Math.round(v))):d;
const readValues=raw=>withId(raw).filter(v=>ID.test(v.id)&&!BAD_IDS.includes(v.id)).slice(0,LIMITS.values).map(v=>{
  const min=whole(v.min,0);let max=whole(v.max,min+100);if(max<=min)max=min+100;const mid=Math.round((min+max)/2),third=n=>min+Math.ceil((max-min)*n/3);
  let levels=withId(v.levels).slice(0,LIMITS.levels).map(l=>({id:txt(l.id,40),from:whole(l.from,min)})).sort((a,b)=>a.from-b.from);
  if(!levels.length)levels=[{id:'low',from:min},{id:'medium',from:third(1)},{id:'high',from:third(2)}];
  return{id:v.id,name:txt(v.name,40)||v.id,min,max,start:Math.max(min,Math.min(max,whole(v.start,mid))),levels};});
// The level a number is in: the last one it has reached. Below them all counts as the first.
const levelOf=(d,n)=>d.levels.reduce((a,l)=>n>=l.from?l:a,d.levels[0]).id;
const wants=w=>(Array.isArray(w)?w:[w]).filter(x=>typeof x==='string');
// How a crew that starts at this act arrives, as if it had played the acts before: flags that are on, global values, looks, credits, level, and what they carry.
const readBegin=raw=>{const b=obj(raw)?raw:{},nums=o=>Object.fromEntries(Object.entries(obj(o)?o:{}).filter(([,v])=>typeof v==='number')),n=(v,d,hi)=>Math.max(d,Math.min(hi,Math.round(+v)||d));
  return{flags:wants(b.flags||[]),values:nums(b.values),looks:Object.fromEntries(Object.entries(obj(b.looks)?b.looks:{}).filter(([,v])=>typeof v==='string')),credits:n(b.credits,0,1e6),level:n(b.level,1,20),items:wants(b.items||[]).slice(0,40),potions:n(b.potions,0,99),grenades:n(b.grenades,0,99),...(b.alone===true?{alone:true}:{}),...(obj(b.habit)?{habit:{n:n(b.habit.n,0,999),day:n(b.habit.day,0,99999)}}:{})};};
// What the captain of a story takes (see "habit" at the top). tint as a number, for the 3D scene.
const readHabit=raw=>{const t=/^#[0-9a-f]{6}$/i.test(raw.tint||'')?parseInt(raw.tint.slice(1),16):typeof raw.tint==='number'?raw.tint&0xffffff:0x8fe4ff,o={...raw,name:txt(raw.name,20)||'Habit',tint:t};o.calls=list(raw.calls).filter(c=>obj(c)&&c.text).slice(0,60);return o;};
// How many people a crew can have in this story, the captain included.
const crewMax=st=>{const n=st&&st.maxCrew;return typeof n==='number'&&n>=1?Math.min(LIMITS.crew,Math.floor(n)):4;};
// A floor's map and letters. named is the floor whose name goes in a message, since what "ships" holds for another ship has none of its own.
function cleanFloor(f,named){
  f.grid=list(f.grid).map(r=>txt(r,1e4));if(!f.grid.length)f.grid=['###','#.#','###'];if(f.grid.length>LIMITS.side||f.grid.some(r=>r.length>LIMITS.side))oops('The floor "'+txt(named.name||named.id,40)+'" is bigger than '+LIMITS.side+' by '+LIMITS.side+'.');
  if(f.tall!=null)f.tall=list(f.tall).filter(obj);
  const lg={};if(obj(f.legend))for(const k in f.legend)if(k.length===1&&obj(f.legend[k]))lg[k]=f.legend[k];f.legend=lg;for(const k in lg)setAllies(lg[k]);for(const k in lg)if(lg[k].loot!=null&&!obj(lg[k].loot))delete lg[k].loot;
}
// A story from outside may use a step or a trigger that came after this version of the game. clean() drops such a step, and an event with such a trigger never runs,
// so without this a part of the story would do nothing, and nobody would know why. stale has the game look for its own update.
const tooNew=m=>{throw Object.assign(new Error(m+' Go to the title screen and tap "Update and restart", or close the game and open it again. Then try again.'),{stale:true});};
// The step "comments" and what a side comment was made from: a language model used them for a while in December 2026. A story may still have them, and they do nothing.
const GONE=['comments'],unsaid=s=>{if(s.t==='say')for(const k of['dynamic','opening','situation','mood','speaker'])delete s[k];};
function mustKnow(raw){
  const odd=new Set();for(const c of list(obj(raw)&&raw.chapters))for(const e of list(obj(c)&&c.events))if(obj(e)){if(e.when&&!has(D.TRIGGERS,e.when))odd.add(e.when);for(const s of list(e.do))if(obj(s)&&s.t&&!has(D.STEPS,s.t)&&!GONE.includes(s.t))odd.add(s.t);}
  if(odd.size)tooNew('It needs a newer version of the game, or it has a mistake in it: this version does not know '+[...odd].slice(0,5).map(t=>'"'+txt(String(t),30)+'"').join(', ')+'.');
}
// Returns a story that has everything the game relies on, or throws with what is wrong.
function clean(raw){
  if(!obj(raw)||raw.kind!=='story'||!Array.isArray(raw.chapters))oops('That is not a Port Titan story.');
  const st=scrub(raw);st.title=txt(st.title,120)||'Untitled story';st.blurb=txt(st.blurb,1000);if(st.maxCrew!=null){if(st.maxCrew)st.maxCrew=crewMax(st);else delete st.maxCrew;}
  st.chapters=withId(st.chapters).slice(0,LIMITS.acts);if(!st.chapters.length)oops('That story has no acts.');
  for(const c of st.chapters){c.title=txt(c.title,120);c.start=obj(c.start)?c.start:{};if(c.begin!=null)c.begin=readBegin(c.begin);c.goals=withId(c.goals);c.bodies=withId(c.bodies).slice(0,40);if(!obj(c.foeLooks))c.foeLooks={};for(const k in c.foeLooks)if(!has(D.FOES,k)||!obj(c.foeLooks[k]))delete c.foeLooks[k];
    c.floors=withId(c.floors).slice(0,LIMITS.floors);setAllies(c);
    for(const f of c.floors){cleanFloor(f,f);if(f.ships!=null){const o=obj(f.ships)?f.ships:{};f.ships={};for(const k in o)if(has(D.CRAFT,k)&&obj(o[k])){f.ships[k]=o[k];cleanFloor(o[k],f);}}}
    c.events=list(c.events).filter(obj);for(const e of c.events){e.do=list(e.do).filter(s=>obj(s)&&has(D.STEPS,s.t));for(const s of e.do){setAllies(s);unsaid(s);}for(const s of e.do)if(s.options!=null)s.options=list(s.options).filter(obj);}}
  if(st.systems!=null)st.systems=withId(st.systems).slice(0,20);for(const y of st.systems||[]){y.bodies=withId(y.bodies).slice(0,40);for(const b of y.bodies)if(b.moons!=null)b.moons=withId(b.moons);if(y.suns!=null)y.suns=list(y.suns).filter(obj);}
  if(obj(st.habit))st.habit=readHabit(st.habit);else delete st.habit;
  if(st.models!=null)st.models=readModels(st.models);if(st.pictures!=null)st.pictures=readPictures(st.pictures);if(st.minigames!=null)st.minigames=readMinigames(st.minigames);if(st.characters!=null)st.characters=readCast(st.characters);if(st.values!=null)st.values=readValues(st.values);
  if(st.poses!=null)st.poses=M.readPoses(st.poses);if(st.animations!=null)st.animations=M.readAnims(st.animations);
  return st;
}
// What is wrong with a story's models and characters, for the editor's check and for the note after an upload.
function problems(st){
  const out=[],ms=new Set(list(st.models).map(m=>m.id)),cs=new Set(list(st.characters).map(c=>c.id));
  const ps=new Set(list(st.pictures).map(p=>p.id));for(const p of list(st.pictures))if(!p.key)out.push('The picture "'+p.id+'" has no file yet.');
  for(const c of st.chapters)(c.events||[]).forEach((e,i)=>(e.do||[]).forEach((s,j)=>{if(s.picture&&!ps.has(s.picture))out.push('Act "'+(c.title||c.id)+'", event '+(i+1)+', step '+(j+1)+' shows the picture "'+s.picture+'", which does not exist.');}));
  const gs=new Set(list(st.minigames).map(m=>m.id));for(const m of list(st.minigames))if(!m.key)out.push('The mini-game "'+(m.name||m.id)+'" has no file yet.');
  for(const c of st.chapters)(c.events||[]).forEach((e,i)=>(e.do||[]).forEach((s,j)=>{if(s.t==='minigame'&&!gs.has(s.game))out.push('Act "'+(c.title||c.id)+'", event '+(i+1)+', step '+(j+1)+' plays the mini-game "'+(s.game||'')+'", which does not exist.');}));
  for(const m of list(st.models))if(!m.key)out.push('The custom model "'+(m.name||m.id)+'" has no file yet.');
  for(const c of list(st.characters)){if(c.model&&!ms.has(c.model))out.push('The character "'+(c.name||c.id)+'" uses the custom model "'+c.model+'", which does not exist.');}
  for(const c of st.chapters){const name='Act "'+(c.title||c.id)+'"';
    for(const f of c.floors)for(const k in f.legend){const w=f.legend[k].who;if(w&&!cs.has(w))out.push(name+', floor "'+(f.name||f.id)+'": '+k+' is the character "'+w+'", who does not exist.');}
    for(const k in c.foeLooks||{}){const w=c.foeLooks[k].who;if(w&&!cs.has(w))out.push(name+' draws an enemy as the character "'+w+'", who does not exist.');}
    (c.events||[]).forEach((e,i)=>(e.do||[]).forEach((s,j)=>{if(s.t!=='look')return;const sn=name+', event '+(i+1)+', step '+(j+1);if(!cs.has(s.who))out.push(sn+' changes the look of a character who does not exist.');if(s.model&&!ms.has(s.model))out.push(sn+' uses a custom model that does not exist.');}));}
  const asked=[],ask=(at,o)=>{for(const id of[].concat(o.anim||[]))asked.push([at,String(id)]);};
  for(const c of st.chapters){const an='Act "'+(c.title||c.id)+'"';for(const f of c.floors)for(const[k,l]of[f.legend,...Object.values(f.ships||{}).map(o=>o.legend)].flatMap(g=>Object.entries(g||{})))for(const w of[l,...list(l.with)])if(w)ask(an+', floor "'+(f.name||f.id)+'": '+k,w);
    (c.events||[]).forEach((e,i)=>(e.do||[]).forEach((s,j)=>{if(s.t==='anim')ask(an+', event '+(i+1)+', step '+(j+1),s);if(s.t==='join')ask(an+', event '+(i+1)+', step '+(j+1),{anim:wants(s.anims||[])});}));}
  out.push(...M.problems(st,asked));
  const vs=new Map(readValues(st.values).map(v=>[v.id,v]));
  const need=(o,at)=>{if(!o.ifValue)return;if(!obj(o.ifValue)){out.push(at+' has an "ifValue" that is not laid out right, so it never happens.');return;}
    for(const k in o.ifValue){const v=vs.get(k),w=wants(o.ifValue[k]);if(!v)out.push(at+' depends on the global value "'+k+'", which does not exist.');else{const no=w.filter(x=>!v.levels.some(l=>l.id===x));if(no.length||!w.length)out.push(at+' waits for '+v.name+' to be "'+(no.join('" or "')||'')+'", which is not one of its levels.');}}};
  // origins and drawn flags
  const drawn=new Set(st.chapters.flatMap(c=>(c.events||[]).flatMap(e=>(e.do||[]).filter(s=>s.t==='draw').flatMap(s=>wants(s.flags||[])))));
  const from=(o,at)=>{for(const k of['ifCrew','ifNoCrew'])if(o[k])for(const r of wants(o[k]))if(!has(D.ORIGINS,r))out.push(at+' asks for a crew member from "'+r+'", which is not an origin.');
    if(o.ifDrawn&&!drawn.has(o.ifDrawn))out.push(at+' waits for "'+o.ifDrawn+'" to be drawn, which no step does.');};
  for(const c of st.chapters)(c.events||[]).forEach((e,i)=>{const en='Act "'+(c.title||c.id)+'", event '+(i+1);from(e,en);(e.do||[]).forEach((s,j)=>{const sn=en+', step '+(j+1);from(s,sn);for(const o of list(s.options))from(o,sn+', answer "'+(o.label||'')+'"');if(s.t==='draw'&&!wants(s.flags||[]).length)out.push(sn+' has no flags to draw from.');});});
  // who joins which fight
  const join=(o,at)=>{if(o.allies==null)return;if(!Array.isArray(o.allies)){out.push(at+' has "allies" that is not a list, so nobody is added.');return;}
    for(const a of readAllies(o.allies)){if(!cs.has(a.who))out.push(at+' is joined by the character "'+a.who+'", who does not exist.');need(a,at+', ally "'+a.who+'"');}
    // Allies with a condition are often alternatives, so only the ones who always come count here.
    if(new Set(readAllies(o.allies).filter(a=>Object.keys(a).every(k=>k==='who')).map(a=>a.who)).size>LIMITS.allies)out.push(at+' lists more than '+LIMITS.allies+' allies. Only the first '+LIMITS.allies+' who can come will join.');};
  for(const c of st.chapters){const an='Act "'+(c.title||c.id)+'"';join(c,an);for(const f of c.floors)for(const k in f.legend)join(f.legend[k],an+', floor "'+(f.name||f.id)+'", enemies '+k);
    (c.events||[]).forEach((e,i)=>(e.do||[]).forEach((s,j)=>join(s,an+', event '+(i+1)+', step '+(j+1))));}
  for(const c of list(st.characters)){const w=obj(c.combat)&&c.combat.weapon;if(w&&!has(D.ALLYARMS,w))out.push('The character "'+(c.name||c.id)+'" fights with "'+w+'", which is not a weapon they can use, so they get the blaster pistol.');}
  for(const c of st.chapters)(c.events||[]).forEach((e,i)=>{const en='Act "'+(c.title||c.id)+'", event '+(i+1);need(e,en);(e.do||[]).forEach((s,j)=>{const sn=en+', step '+(j+1);need(s,sn);
    if(s.t==='shop'){const no=wants(s.stock||[]).filter(x=>!has(D.SHOP,x));if(no.length||!wants(s.stock||[]).length)out.push(sn+' opens a shop that sells '+(no.length?'"'+no.join('", "')+'", which the game does not have.':'nothing.'));}
    if(s.t==='value'&&!vs.has(s.id))out.push(sn+' changes a global value that does not exist.');
    if(s.t==='choice')for(const o of list(s.options)){if(!o)continue;const an=sn+', answer "'+(o.label||'')+'"';need(o,an);for(const k in obj(o.add)?o.add:{})if(!vs.has(k))out.push(an+' changes the global value "'+k+'", which does not exist.');}});});
  return out;
}

/* ---------- models ---------- */
// A first look at a .glb, before the 3D loader sees it: is it one, and is it a kind the game can draw?
function checkGLB(u,name){
  const bad=name+' is not a .glb model the game can read.',dv=new DataView(u.buffer,u.byteOffset,u.byteLength);if(u.length>LIMITS.model)oops(name+' is over '+LIMITS.model/MB+' MB.');
  if(u.length<20||dv.getUint32(0,true)!==0x46546C67||dv.getUint32(4,true)!==2||dv.getUint32(16,true)!==0x4E4F534A)oops(bad);
  const n=dv.getUint32(12,true);let j=null;if(20+n<=u.length)try{j=JSON.parse(new TextDecoder().decode(u.subarray(20,20+n)));}catch(e){}if(!obj(j)||!list(j.meshes).length)oops(bad);
  const need=list(j.extensionsRequired);if(need.some(e=>/draco|meshopt/i.test(e)))oops(name+' is compressed. Export it again with mesh compression (Draco or Meshopt) turned off.');
  if(need.some(e=>/basisu/i.test(e)))oops(name+' uses KTX2 textures. Export it again with PNG or JPEG textures.');
  if(list(j.buffers).some(b=>b&&b.uri))oops(name+' keeps its data in separate files. Export it again as a single .glb.');
}
// The same for a picture: a JPEG, PNG or WebP that browsers can show.
function checkPicture(u,name){
  if(u.length>LIMITS.picture)oops(name+' is over '+LIMITS.picture/MB+' MB.');const at=(i,...b)=>b.every((x,k)=>u[i+k]===x);
  if(!(at(0,0xff,0xd8,0xff)||at(0,0x89,0x50,0x4e,0x47)||at(0,0x52,0x49,0x46,0x46)&&at(8,0x57,0x45,0x42,0x50)))oops(name+' is not a picture the game can show. Use a JPEG, PNG or WebP.');
}
// The same for a mini-game: a script in plain text.
function checkMinigame(u,name){
  if(u.length>LIMITS.minigame)oops(name+' is over '+LIMITS.minigame/MB+' MB.');let t='';try{t=new TextDecoder('utf-8',{fatal:true}).decode(u);}catch(e){oops(name+' is not a text file.');}
  if(!/\bPT_MINIGAME\s*\(/.test(t))oops(name+' is not a mini-game: it never calls PT_MINIGAME().');
}
// A model is stored under a name made from its contents, so two stories with the same file share one copy.
// Browsers offer crypto.subtle only on https pages, so on plain http the same SHA-256 is worked out here.
function sha256(u){
  const K=[],H=[],W=new Int32Array(64),root=(n,p)=>(Math.pow(n,p)%1*0x100000000)|0;
  for(let n=2;K.length<64;n++){let prime=true;for(let d=2;d*d<=n;d++)if(n%d===0){prime=false;break;}if(prime){if(H.length<8)H.push(root(n,1/2));K.push(root(n,1/3));}}
  const whole=u.length-u.length%64,tail=new Uint8Array(u.length%64<56?64:128),tv=new DataView(tail.buffer);
  tail.set(u.subarray(whole));tail[u.length%64]=128;
  tv.setUint32(tail.length-8,Math.floor(u.length/0x20000000));tv.setUint32(tail.length-4,(u.length<<3)>>>0);
  const run=(v,len)=>{for(let at=0;at<len;at+=64){
    for(let i=0;i<16;i++)W[i]=v.getInt32(at+i*4);
    for(let i=16;i<64;i++){const x=W[i-15],y=W[i-2];W[i]=W[i-16]+W[i-7]+((x>>>7|x<<25)^(x>>>18|x<<14)^x>>>3)+((y>>>17|y<<15)^(y>>>19|y<<13)^y>>>10);}
    let[a,b,c,d,e,f,g,h]=H;
    for(let i=0;i<64;i++){
      const t=(h+((e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7))+(e&f^~e&g)+K[i]+W[i])|0,m=(((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+(a&b^a&c^b&c))|0;
      h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+m)|0;
    }
    [a,b,c,d,e,f,g,h].forEach((x,i)=>{H[i]=(H[i]+x)|0;});
  }};
  run(new DataView(u.buffer,u.byteOffset,whole),whole);run(tv,tail.length);
  const out=new DataView(new ArrayBuffer(32));H.forEach((x,i)=>out.setInt32(i*4,x));return out.buffer;
}
async function keyOf(u){const c=globalThis.crypto;return[...new Uint8Array(c&&c.subtle?await c.subtle.digest('SHA-256',u):sha256(u))].slice(0,20).map(b=>b.toString(16).padStart(2,'0')).join('');}

// What tells one version of a story from another: its story.json, its models and its pictures. tools/library.py works it out the same way.
const versionOf=async(json,keys)=>keyOf(new TextEncoder().encode([await keyOf(json),...keys.sort()].join(',')));

/* ---------- a story in a zip ---------- */
// Returns {story, files: Map of key -> ArrayBuffer, notes}. The story keeps the id it came with; the caller gives it one of its own.
const openZip=async(file,max)=>{if(!/\.zip$/i.test(file.name))oops('Pick a file that ends in .zip.');if(file.size>max)oops('That zip is over '+max/MB+' MB.');return file.arrayBuffer();};
async function readZip(file){const buf=await openZip(file,LIMITS.zip);return storyIn(buf,entries(buf));}
// lost: a list that gets the names of files that are not in the zip. Without it, a missing file is an error.
async function storyIn(buf,all,lost){
  const names=[...all.keys()],depth=n=>n.split('/').length,base=n=>n.split('/').pop();
  const jsons=names.filter(n=>/\.json$/i.test(n)).sort((a,b)=>depth(a)-depth(b)),jn=jsons.find(n=>base(n).toLowerCase()==='story.json')||(jsons.length===1?jsons[0]:null);if(!jn)oops('There is no story.json in that zip.');
  let raw;const bytes=await unpack(buf,jn,all.get(jn),LIMITS.json),text=new TextDecoder().decode(bytes);try{raw=JSON.parse(text);}catch(e){oops(base(jn)+' has a mistake in it, so it could not be read. '+txt(e.message,120));}
  mustKnow(raw);const story=clean(raw),dir=jn.slice(0,jn.length-base(jn).length),files=new Map(),notes=[],used=new Set();let total=0;
  const named=[...story.models||[],...story.pictures||[],...story.minigames||[]],pics=new Set(story.pictures||[]),plays=new Set(story.minigames||[]);
  for(const m of named){
    const pic=pics.has(m),play=plays.has(m),want=m.file.replace(/\\/g,'/').replace(/^(\.?\/)+/,''),same=names.filter(n=>base(n).toLowerCase()===base(want).toLowerCase());
    const fn=!want?null:all.has(dir+want)?dir+want:all.has(want)?want:same.length===1?same[0]:null;
    if(!fn&&lost){lost.push(m.name||m.id);continue;}
    if(!fn)oops('The story needs '+(m.file||'a file for the '+(pic?'picture "'+m.id:play?'mini-game "'+m.name:'model "'+m.name)+'"')+', which is not in the zip.');
    if(used.has(fn)){m.key=named.find(x=>x.from===fn).key;m.from=fn;continue;}
    const u=await unpack(buf,fn,all.get(fn),pic?LIMITS.picture:play?LIMITS.minigame:LIMITS.model);total+=u.length;if(total>LIMITS.all)oops('The models and pictures in that zip are over '+LIMITS.all/MB+' MB together.');
    (pic?checkPicture:play?checkMinigame:checkGLB)(u,base(fn));m.key=await keyOf(u);m.from=fn;used.add(fn);files.set(m.key,u.buffer);}
  for(const m of named)delete m.from;
  const spare=names.filter(n=>/\.glb$/i.test(n)&&!used.has(n));if(spare.length)notes.push('Not used, because the story does not name '+(spare.length===1?'it':'them')+': '+spare.slice(0,5).map(base).join(', ')+(spare.length>5?' and '+(spare.length-5)+' more':'')+'.');
  notes.push(...problems(story));return{story,files,notes,version:await versionOf(bytes,[...files.keys()])};
}
// The other way round. get(key) gives a model's ArrayBuffer.
async function writeZip(st,get){return zip(await storyOut(st,get));}
// lost: as in storyIn, for files that are not in this browser. Such a model or picture keeps its key and has no file.
async function storyOut(st,get,lost){
  const s=JSON.parse(JSON.stringify(st)),out=[];s.id=s.from||s.id;delete s.from;delete s.when;delete s.version;delete s.library;
  for(const[list,what,end,hint='']of[['models','custom model',()=>'.glb',' Pick its .glb again first.'],['pictures','picture',u=>u[0]===0xff?'.jpg':u[0]===0x89?'.png':'.webp'],['minigames','mini-game',()=>'.js']])for(const m of s[list]||[]){
    const data=m.key&&await get(m.key),name=m.name||m.id;if(!data&&lost){lost.push(name);m.file='';continue;}if(!data)oops('The file for the '+what+' "'+name+'" is not in this browser.'+hint);
    const u=new Uint8Array(data);delete m.key;m.file=list+'/'+m.id+end(u);out.push([m.file,u]);}
  return[['story.json',new TextEncoder().encode(JSON.stringify(s,null,1))],...out];
}

/* ---------- a saved game in a zip ---------- */
// story.json, models/ and pictures/ are the story the save is played with, laid out as in a story zip. crew/<id>.glb are the models the player
// uploaded for the crew, and save.json is the rest:
//   {"format": "port-titan-save", "version": 1, "story": {"id": ..., "from": ...}, "crewModels": [{"id": "m1abc", "name": "...", "file": "crew/m1abc.glb"}], "save": {...}}
// "story" is what the browser knew the story by. A file that cannot be found is left out, because the game can be played without it.
const SAVE='port-titan-save',OWN=/^m[a-z0-9]{1,30}$/;
// The id of an uploaded crew model comes from the file, so uploading it again brings back characters whose copy was lost.
function ownId(u){let h=2166136261;for(let i=0;i<u.length;i++)h=Math.imul(h^u[i],16777619);return'm'+(h>>>0).toString(36)+u.length.toString(36);}
const crewIn=g=>[...list(g.party),...[...list(obj(g.run)&&g.run.away),...list(obj(g.run)&&g.run.gone)].map(a=>obj(a)&&a.who)].filter(obj);
// get(key) gives the ArrayBuffer of a story's model or picture, own(id) gives {name, data} of an uploaded crew model. Returns {zip, lost}.
async function writeSave(g,get,own){
  const lost=[],files=await storyOut(g.story,get,lost),crewModels=[],save=Object.assign({},g),story={};delete save.story;delete save.id;
  for(const k of['id','from','when','version','library'])if(g.story[k]!=null)story[k]=g.story[k];
  for(const id of new Set(crewIn(g).map(h=>h.custom).filter(c=>OWN.test(c||'')))){const m=await own(id);if(!m||!m.data){lost.push((crewIn(g).find(h=>h.custom===id).name||'A crew member')+"'s own model");continue;}
    const file='crew/'+id+'.glb';crewModels.push({id,name:m.name,file});files.push([file,new Uint8Array(m.data)]);}
  return{zip:zip([['save.json',new TextEncoder().encode(JSON.stringify({format:SAVE,version:1,story,crewModels,save}))],...files]),lost};
}
// Returns {save, files: as from readZip, own: [{id, name, data}], lost}. The save has no id; the caller gives it one.
async function readSave(file){
  const buf=await openZip(file,LIMITS.save),all=entries(buf),names=[...all.keys()],sn=names.filter(n=>/(^|\/)save\.json$/i.test(n)).sort((a,b)=>a.length-b.length)[0];
  if(!sn)oops(names.some(n=>/(^|\/)story\.json$/i.test(n))?'It holds a story, not a saved game. Add it under Start a new story.':'There is no saved game in that zip.');
  let raw;try{raw=JSON.parse(new TextDecoder().decode(await unpack(buf,sn,all.get(sn),LIMITS.saveJson)));}catch(e){oops(e instanceof SyntaxError?'save.json has a mistake in it, so it could not be read.':e.message);}
  if(!obj(raw)||raw.format!==SAVE)oops('That is not a Port Titan saved game.');if(raw.version!==1)oops('That saved game was made by a newer version of the game.');
  const g=scrub(raw.save,true);if(!obj(g)||g.kind!=='game'||!obj(g.run)||!list(g.party).some(obj))oops('That is not a Port Titan saved game.');
  g.party=g.party.filter(obj).slice(0,LIMITS.crew);g.run.away=list(g.run.away).filter(a=>obj(a)&&obj(a.who)).slice(0,LIMITS.crew);g.run.bodies=list(g.run.bodies).filter(obj);
  g.name=txt(g.name,200)||'Saved game';if(g.about!=null)g.about=txt(g.about,200);if(!(g.when>0&&g.when<=Date.now()))g.when=Date.now();delete g.id;
  // which run it belongs to, and where that run's autosave goes
  for(const k of['play','slot'])if(typeof g[k]!=='string'||!g[k]||g[k].length>160)delete g[k];
  // only the folder save.json is in counts, so the story is the one next to it
  const dir=sn.slice(0,-9),here=new Map([...all].filter(([n])=>n.startsWith(dir)&&n!==sn).map(([n,e])=>[n.slice(dir.length),e])),lost=[],{story,files}=await storyIn(buf,here,lost),was=obj(raw.story)?raw.story:{};
  if(!story.chapters.some(c=>c.id===g.run.chapter))oops('The saved game and the story in that zip do not belong together.');
  for(const k of['id','from'])if(typeof was[k]==='string'&&/^[\w-]{1,60}$/.test(was[k]))story[k]=was[k];if(typeof was.when==='number')story.when=was.when;if(KEY.test(was.version||''))story.version=was.version;if(was.library===true)story.library=true;
  g.story=story;
  const own=[];for(const id of new Set(crewIn(g).map(h=>h.custom).filter(c=>typeof c==='string'&&OWN.test(c)))){const m=list(raw.crewModels).find(x=>obj(x)&&x.id===id),e=here.get('crew/'+id+'.glb');if(!m||!e){lost.push((txt(crewIn(g).find(h=>h.custom===id).name,40)||'A crew member')+"'s own model");continue;}
    const u=await unpack(buf,'crew/'+id+'.glb',e,LIMITS.model);if(ownId(u)!==id)oops('A crew model in that zip is damaged.');own.push({id,name:txt(m.name,30)||'My model',data:u.buffer});}
  return{save:g,files,own,lost};
}

/* ---------- handing a file to the player ---------- */
// On claude.ai the page may not start a download itself, so it asks the app around it. Opened as a plain web page, it can.
// Returns false if the player said no.
async function saveFile(filename,data){
  let api=null;for(const w of[window,window.parent])try{if(!api&&w.claude&&w.claude.use)api=w.claude;}catch(e){}
  if(!api){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return true;}
  const d=await api.use('downloads');if(!d)throw new Error('This view cannot save files. Open the game on claude.ai in a browser and try again.');
  try{await d.save({filename,data});return true;}catch(e){if(e&&e.code==='declined')return false;throw new Error(e&&e.code==='rate_limited'?'Too many saves at once. Wait a moment and try again.':'This view could not save the file. Open the game on claude.ai in a browser and try again.');}
}

/* ---------- the story library ---------- */
// stories/library.json lists the stories that come with the game. Only the list is read at first: a story downloads when the player adds it.
//   {"format": "port-titan-library", "stories": [{"id": "brotherhood", "title": "...", "blurb": "...", "folder": "brotherhood", "version": "...",
//     "bytes": 44738, "models": [{"file": "models/leader.glb", "key": "...", "bytes": 3366988}]}]}
// The files are in stories/<folder>/: story.json, and each model and picture as <file>.json (both are listed under "models"), because claude.ai does not serve .glb or .zip files.
// tools/library.py makes all of this from a story zip.
const SHELF='stories/',PLAIN=/^[\w-]+(\.[\w-]+)*(\/[\w-]+(\.[\w-]+)*)*$/;
async function readLibrary(){
  const r=await fetch(SHELF+'library.json',{cache:'no-cache'});if(!r.ok)oops('The story library could not be read.');const j=await r.json();
  return withId(j&&j.format==='port-titan-library'?j.stories:[]).filter(s=>PLAIN.test(s.folder||'')).map(s=>({id:s.id,title:txt(s.title,120)||'Untitled story',blurb:txt(s.blurb,1000),folder:s.folder,version:txt(s.version,40),bytes:+s.bytes||0,
    models:list(s.models).filter(m=>obj(m)&&PLAIN.test(m.file||'')&&KEY.test(m.key||'')).map(m=>({file:m.file,key:m.key,bytes:+m.bytes||0}))}));
}
// Downloads one story of the library as a zip, so it is checked and added like any other. have(key) gives a model that is already in this browser.
async function fetchStory(e,have,tell){
  const got=new Map();for(const m of e.models){const d=await have(m.key);if(d)got.set(m.key,new Uint8Array(d));}
  let done=0;const all=e.bytes+e.models.reduce((n,m)=>n+(got.has(m.key)?0:m.bytes),0);
  const load=async p=>{let r;const lost='It could not be downloaded. Check your connection and try again.';try{r=await fetch(SHELF+e.folder+'/'+p,{cache:'no-cache'});}catch(x){oops(lost);}if(!r.ok)oops(lost);
    const parts=[];try{for(const rd=r.body.getReader();;){const{done:end,value}=await rd.read();if(end)break;parts.push(value);done+=value.length;tell(Math.min(done,all),all);}}catch(x){oops(lost);}return new Blob(parts);};
  const files=[['story.json',new Uint8Array(await(await load('story.json')).arrayBuffer())]];
  // The app keeps its own copy of the library's list until it is updated, but a file it has not kept comes from the site, which may be newer.
  // The story is compared with the list first, so that nothing else is downloaded and no file of it is reported as missing.
  const stale=()=>tooNew('It needs a newer version of the game.');
  if(await versionOf(files[0][1],[...new Set(e.models.map(m=>m.key))])!==e.version)stale();
  for(const m of e.models){if(!got.has(m.key)){const j=JSON.parse(await(await load(m.file+'.json')).text());got.set(m.key,Uint8Array.from(atob(j.glb),c=>c.charCodeAt(0)));if(await keyOf(got.get(m.key))!==m.key)stale();}files.push([m.file,got.get(m.key)]);}
  return new File([zip(files)],'story.zip');
}

/* ---------- keeping them in the browser ---------- */
const done=t=>new Promise((res,rej)=>{t.oncomplete=()=>res(true);t.onerror=t.onabort=()=>rej(t.error||new Error('storage'));});
// Saves a story and its models together, or neither.
async function keep(db,story,files){const t=db.transaction(['stories','packs'],'readwrite'),p=t.objectStore('packs');for(const[key,data]of files)p.put({id:FILE+key,data});if(story)t.objectStore('stories').put(story);return done(t);}
// The same for a saved game. own are the crew models that came with it; they join the list of the player's uploads.
async function keepSave(db,save,files,own){
  const t=db.transaction(['saves','packs'],'readwrite'),p=t.objectStore('packs');for(const[key,data]of files)p.put({id:FILE+key,data});for(const m of own)p.put({id:'own-file-'+m.id,data:m.data});
  if(own.length)p.get('own-models').onsuccess=r=>{const had=list(r.target.result&&r.target.result.list);p.put({id:'own-models',list:had.concat(own.filter(m=>!had.some(x=>x.id===m.id)).map(({id,name})=>({id,name})))});};
  t.objectStore('saves').put(save);return done(t);
}
// Removes models that no story and no saved game uses any more.
async function tidy(db){
  const t=db.transaction(['stories','saves','packs'],'readwrite'),used=new Set(),note=s=>{for(const m of[...list(s&&s.models),...list(s&&s.pictures),...list(s&&s.minigames)])if(m&&m.key)used.add(FILE+m.key);};
  t.objectStore('stories').getAll().onsuccess=a=>{a.target.result.forEach(note);t.objectStore('saves').getAll().onsuccess=b=>{b.target.result.forEach(g=>note(g&&g.story));
    const p=t.objectStore('packs');p.getAllKeys().onsuccess=c=>{for(const k of c.target.result)if(String(k).startsWith(FILE)&&!used.has(k))p.delete(k);};};};
  return done(t);
}
return{LIMITS,crewMax,FILE,KEY,entries,zip,clean,mustKnow,problems,readValues,readCombat,readAllies,levelOf,wants,checkGLB,checkPicture,checkMinigame,keyOf,readZip,writeZip,ownId,writeSave,readSave,saveFile,readLibrary,fetchStory,keep,keepSave,tidy};
})();
