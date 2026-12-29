// Port Titan saved games and newer stories: moves a saved game to another version of the story it was started with.
// Used by index.html (updateSave()). It knows nothing about the page, so it can be run by itself: see tools/test_saves.mjs.
//
// A save holds its own copy of the story. What the crew has done is written down beside it, and some of that by position: the events that have run by their
// place in the act's list, and what is left on a floor by its tile. rebase() finds the same events, things and people in the new version and carries over what
// happened to them. Whatever is new in it is there as in a new game. Flags, values, credits, the crew and their mail do not depend on the version and stay.
//
// rebase(save, story, {craft, past}) returns a new save and leaves the old one as it is. It throws an Error, for the player to read, if the act is gone.
//   craft   the ship the crew flies, since a floor can have a grid for each (floor.ships)
//   past    the places that the crew can walk past (PT_DATA.PAST)
window.PT_UPDATE=(()=>{
'use strict';
const arr=a=>Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[],byId=(l,id)=>arr(l).find(x=>x.id===id),str=x=>JSON.stringify(x===undefined?null:x);

/* ---------- events: which one of the new list is this one of the old list? ---------- */
// From the surest sign to the weakest. Events that look alike are told apart by their order.
const SIGNS=[e=>str(e),e=>str([e.when,e.key||'',e.floor||'',!!e.once,e.ifFlag,e.ifNot,e.ifGoal,e.ifValue,e.ifCrew,e.ifNoCrew,e.ifDrawn]),e=>str([e.when,e.key||'',e.floor||'',!!e.once])];
function pairEvents(was,now){
  const to=new Map(),taken=new Set();
  for(const sign of SIGNS){
    const free=new Map();now.forEach((e,i)=>{if(!taken.has(i)){const s=sign(e);free.has(s)?free.get(s).push(i):free.set(s,[i]);}});
    was.forEach((e,i)=>{if(to.has(i))return;const l=free.get(sign(e));if(l&&l.length){const j=l.shift();to.set(i,j);taken.add(j);}});
  }
  return to;
}

/* ---------- floors ---------- */
function read(fl,craft){
  const own=fl.ships&&fl.ships[craft];if(own&&Array.isArray(own.grid))fl=Object.assign({},fl,own,{legend:Object.assign({},fl.legend,own.legend)});
  const rows=fl.grid||['#'],H=rows.length,W=Math.max(1,...rows.map(r=>r.length)),lg=fl.legend||{},cells=new Map(),letters={};
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){const c=rows[z][x]||'#',L='#.,~'.includes(c)?null:lg[c];if(L){cells.set(z*W+x,{c,L});(letters[c]=letters[c]||[]).push(z*W+x);}}
  const char=k=>rows[k/W|0][k%W]||'#',solid=k=>{const c=char(k),L=(cells.get(k)||{}).L;return c==='#'||c==='~'||!!L&&(L.kind==='terminal'||L.kind==='prop'&&L.look==='ship');};
  const start=[...cells].filter(([,o])=>o.L.kind==='start').map(([k])=>k).pop();
  // the tile of this floor at the place of tile k of another floor, or -1
  const same=(k,o)=>{const x=k%o.W,z=k/o.W|0;return x<W&&z<H?z*W+x:-1;};
  const beside=k=>[k%W?k-1:-1,k%W<W-1?k+1:-1,k-W,k+W].filter(n=>n>=0&&n<W*H);
  // the tiles that can be reached from k without going through a wall, the nearest first
  const reach=k=>{const got=new Set([k]);for(const a of got)for(const b of beside(a))if(!solid(b))got.add(b);return got;};
  return{W,H,cells,letters,solid,start,same,reach};
}
const who=L=>L.who||L.name||'',alike=(a,b)=>a.kind===b.kind&&(a.look||'')===(b.look||'')&&(a.place||'')===(b.place||'');
// The tiles where the thing on tile k of the new floor was in the old one. null: it was not there.
function origin(N,O,k){
  const{c,L}=N.cells.get(k),at=O.same(k,N),o=O.cells.get(at);if(o&&alike(o.L,L)&&(o.c===c||who(o.L)===who(L)))return[at];
  const l=O.letters[c],first=l&&O.cells.get(l[0]).L;if(!first||who(first)!==who(L)||!(who(L)?first.kind===L.kind&&(first.look||'')===(L.look||''):alike(first,L)))return null;
  const mine=N.letters[c];return mine.length===l.length?[l[mine.indexOf(k)]]:l;
}
const fight=(k,c,L)=>({k,group:L.group,title:L.title,boss:!!L.boss,fists:!!L.fists,allies:L.allies,letter:c});
function moveFloor(sv,O,N){
  const had=new Set(arr0(sv.props)),locks=new Map(arr0(sv.doors)),foes=new Map(arr(sv.enc).map(e=>[e.k,e])),props=[],doors=[],enc=[],full=new Set();
  const put=e=>{if(!full.has(e.k)){full.add(e.k);enc.push(e);}};
  for(const[k,{c,L}]of N.cells){
    const from=origin(N,O,k);
    if(L.kind==='foes'){
      if(!arr0(L.group).length)continue;const was=from&&O.cells.get(from[0]).L;if(!was||!arr0(was.group).length){put(fight(k,c,L));continue;}
      const e=from.map(f=>foes.get(f)).find(Boolean);if(!e)continue;
      // a group that an event has changed stays as it was changed
      put(str(e.group)===str(was.group)?fight(k,c,L):Object.assign({},e,{k,letter:c}));
    }else if(L.kind==='prop'||L.kind==='door'||L.kind==='terminal'){
      if(from&&L.kind!=='terminal'&&!from.some(f=>had.has(f)))continue;props.push(k);
      if(L.kind==='door'){
        // A door that was opened to the crew stays open to them. One that is still as it was at first follows the new version.
        const f=from&&from.find(x=>locks.has(x)),now=f==null?null:!!locks.get(f);doors.push([k,now===null||now&&!!O.cells.get(f).L.locked?!!L.locked:now]);
      }
    }
  }
  // enemies that an event has brought in: they stand on a tile that is not theirs on the floor plan
  for(const e of foes.values()){
    const o=O.cells.get(e.k);if(o&&o.L.kind==='foes'&&o.c===e.letter)continue;
    const l=N.letters[e.letter]||[],at=N.same(e.k,O),i=(O.letters[e.letter]||[]).indexOf(e.k),k=l.includes(at)||!l.length?at:l[Math.min(Math.max(i,0),l.length-1)];
    if(k>=0&&!N.solid(k))put(Object.assign({},e,{k}));
  }
  const seen=new Array(N.W*N.H).fill(0);arr0(sv.seen).forEach((v,k)=>{const n=N.same(k,O);if(v&&n>=0)seen[n]=v;});
  return{seen,props,doors,enc};
}
const arr0=a=>Array.isArray(a)?a:[];

/* Where the crew stands. Their tile may be a wall now, have something on it, or be cut off from the rest of the floor. Then they get the nearest good tile that they
   could have walked to, or else the floor's first tile (none: the game puts them there). */
function stand(pos,O,N,left,past){
  const none={x:-1,z:-1,dir:0};if(!pos)return none;
  const x=pos.x|0,z=pos.z|0;if(x<0||z<0||x>=O.W||z>=O.H)return none;
  const there=new Set(left.props),foes=new Set(left.enc.map(e=>e.k)),was=O.reach(z*O.W+x),main=N.start==null?null:N.reach(N.start),bound=main&&O.start!=null&&was.has(O.start);
  const good=k=>{if(k<0||N.solid(k)||foes.has(k)||bound&&!main.has(k))return false;const o=N.cells.get(k);return!(there.has(k)&&o&&!(o.L.look==='scenery'&&o.L.place in past));};
  // the tile they are on is fine if nothing was put there, even beside something they were allowed to stand in
  for(const a of was){const k=N.same(a,O);if(good(k))return{x:k%N.W,z:k/N.W|0,dir:pos.dir|0};}
  return none;
}

function rebase(save,story,{craft='wren',past={}}={}){
  const g=JSON.parse(JSON.stringify(save)),old=g.story,st=JSON.parse(JSON.stringify(story)),run=g.run,was=byId(old.chapters,run.chapter),now=byId(st.chapters,run.chapter);
  if(!was||!now)throw new Error('The new version no longer has the act that this save is in.');
  // Saves from before there were runs are kept together by the story's id, so the save keeps the one it has.
  st.id=old.id;g.story=st;
  const fired={},pairs={};
  for(const key of Object.keys(run.fired||{})){
    const cut=key.lastIndexOf(':'),id=key.slice(0,cut),a=byId(old.chapters,id),b=byId(st.chapters,id);if(!a||!b)continue;
    const to=(pairs[id]||(pairs[id]=pairEvents(arr0(a.events),arr0(b.events)))).get(+key.slice(cut+1));if(to!=null)fired[id+':'+to]=run.fired[key];
  }
  run.fired=fired;
  if(run.goal!=null&&!byId(now.goals,run.goal)){const i=arr(was.goals).findIndex(x=>x.id===run.goal),l=arr(now.goals);run.goal=l.length?l[Math.min(Math.max(i,0),l.length-1)].id:null;}
  const bodies=arr(st.chapters).flatMap(c=>arr(c.bodies));run.bodies=arr(run.bodies).map(b=>b.def?Object.assign({},b,{def:byId(bodies,b.def.id)||b.def}):byId(bodies,b.id)||b);
  const floors={},at=run.loc&&run.loc.type==='floor'?run.loc.id:null;
  for(const id of Object.keys(run.floors||{})){
    const a=byId(was.floors,id),b=byId(now.floors,id);if(!a||!b)continue;const O=read(a,craft),N=read(b,craft);
    floors[id]=moveFloor(run.floors[id],O,N);if(id===at)g.pos=stand(g.pos,O,N,floors[id],past);
  }
  run.floors=floors;
  // The floor they are on is gone: they go to where the act begins.
  if(at&&!byId(now.floors,at)){const s=now.start||{},f=byId(now.floors,s.floor)||(!s.space&&arr(now.floors)[0]);run.loc=f?{type:'floor',id:f.id}:null;g.pos={x:-1,z:-1,dir:0};}
  return g;
}
return{rebase,pairEvents};
})();
