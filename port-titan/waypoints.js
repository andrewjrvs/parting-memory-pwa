// Port Titan waypoints: where the crew has to go next. The overhead map draws a circle there.
// Used by index.html (spots()). It knows nothing about the page, so it can be run by itself.
//
// A story says what the goal is only in words. The place is worked out from the act's events: which of them moves the story past this goal, what has to
// happen before it can run (a flag, a value, a door that opens, another floor), and so on back to something the crew can do from where they stand.
// So a new story needs nothing extra, and neither does an old saved game.
//
// find(w) returns a list, usually of one: {when, key} for an event on this floor (when: bump, step, meet, win, terminal, or ship for lifting off), or
// {body} for a world to land on. There are several if they are equally good, such as three ways into a camp, and none if nothing moves the story on.
//   w.chapter          the act          w.goal   the id of the goal now          w.task   the floor's own task that stands in for it, if any
//   w.at               the id of the floor the crew is on, or '' in space
//   w.flags            the flags        w.fired(i)   has event number i run?     w.fits(ifValue)   do the global values fit?
//   w.allows(o)        do the conditions about the crew and the drawn flag hold? (ifCrew, ifNoCrew, ifDrawn)
//   w.has(floor, when, key)    is there still something with this letter on that floor, for this kind of event?
//   w.doors(when, key)         the locked doors on this floor between the crew and that letter
//   w.lands(id)        can the crew land on this world?        w.ship(floor)   the letter of a ship that can lift off from there, or ''
window.PT_WAYPOINTS=(()=>{
'use strict';
const TOUCH=['bump','step','meet','win','terminal'],FAR=100,AGAIN=20;
const arr=a=>Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[];
// Floors that lead to each other without a flight belong together.
function groups(events,floorsOf){
  const up={},top=f=>{while(up[f]!=null&&up[f]!==f)f=up[f];return f;};
  for(const e of events)for(const s of arr(e.do))if(s.t==='goto'&&s.floor)for(const f of floorsOf(e))if(f)up[top(f)]=top(s.floor);
  return top;
}
function find(w){
  const ch=w.chapter,events=arr(ch.events),floors=arr(ch.floors),order=arr(ch.goals).map(g=>g.id),now=order.indexOf(w.goal);
  const start=ch.start||{},first=start.floor||(!start.space&&floors[0]?floors[0].id:'');
  // where an event happens. One without a floor happens wherever its letter is.
  const floorsOf=e=>e.when==='enter'?[e.key]:e.when==='start'?[first]:TOUCH.includes(e.when)?e.floor?[e.floor]:floors.filter(f=>f.legend&&f.legend[e.key]).map(f=>f.id):[''];
  const top=groups(events,floorsOf);
  // The goal was given in one part of the act. What moves it on is there too, if anything is, and not on some other world with a story of its own.
  const home=new Set();if(now===0&&first)home.add(top(first));
  for(const e of events)if(arr(e.do).some(s=>s.t==='goal'&&s.id===w.goal))for(const f of e.when==='land'?arr(e.do).filter(s=>s.t==='goto').map(s=>s.floor):floorsOf(e))if(f)home.add(top(f));
  // Going back to a goal the crew has had before is a way on only if there is no new one: a window that still hands out a form is not where the story goes.
  const had=new Set(order.slice(0,1));events.forEach((e,i)=>{if(w.fired(i))for(const s of arr(e.do))if(s.t==='goal'&&w.allows(s))had.add(s.id);});
  const flagOn=f=>!!w.flags[f];
  // conditions as facts that must hold first, or null if they never will
  const needs=(o,own)=>{
    if(o.ifGoal&&o.ifGoal!==w.goal||!w.allows(o))return null;const n=[];
    if(o.ifFlag&&!(own&&own.on.has(o.ifFlag)))n.push('+'+o.ifFlag);
    if(o.ifNot&&!(own&&own.off.has(o.ifNot)))n.push('-'+o.ifNot);
    if(o.ifValue&&!w.fits(o.ifValue)){const ids=Object.keys(o.ifValue);if(!(own&&ids.some(v=>own.val.has(v))))n.push(...ids.map(v=>'='+v));}
    return n;
  };
  // Only the first event that fits runs. Those listed before this one for the same spot have to stop fitting first, such as "not yet" while a flag is off.
  // Returns every way for that to happen as a list of facts. One that runs once is only in the way for a moment.
  const past=(e,i,f)=>events.slice(0,i).filter(o=>o.when===e.when&&(o.key||'')===(e.key||'')&&!o.once&&(!o.floor||!f||o.floor===f)
    &&(!o.ifGoal||o.ifGoal===w.goal)&&w.allows(o)&&(!o.ifFlag||flagOn(o.ifFlag))&&(!o.ifNot||!flagOn(o.ifNot))&&w.fits(o.ifValue)).reduce((ways,o)=>{
    const out=[...(o.ifNot?['+'+o.ifNot]:[]),...(o.ifFlag?['-'+o.ifFlag]:[]),...Object.keys(o.ifValue||{}).map(v=>'='+v)];return ways.flatMap(a=>out.map(x=>[...a,x])).slice(0,16);},[[]]);
  const acts=[];
  const act=(pre,gives,cost,tap,to)=>acts.push({pre:[...new Set(pre)],gives,cost,tap,to});
  events.forEach((e,i)=>{
    if(e.once&&w.fired(i))return;const base=needs(e);if(!base)return;
    const touch=TOUCH.includes(e.when);
    if(e.when==='enter'&&e.key===w.at||e.when==='fly'&&!w.at||!touch&&!['enter','fly','land'].includes(e.when))return;
    if(e.when==='land'&&!w.lands(e.key))return;
    for(const f of floorsOf(e)){
      if(touch&&!w.has(f,e.when,e.key))continue;
      const tap=touch?{when:e.when,key:e.key}:e.when==='land'?{body:e.key}:null,here=touch&&f===w.at?w.doors(e.when,e.key).map(d=>'open:'+d):[];
      for(const way of past(e,i,f)){
      const own={on:new Set(),off:new Set(),val:new Set()},far=touch&&home.size&&!home.has(top(f))||e.when==='enter'&&home.size&&!home.has(top(f))?FAR:0,did=tap?1:0;
      const on=(n,x)=>{act([...n,...base,...way,...here,'at:'+f],['+'+x],did,tap);own.on.add(x);own.off.delete(x);};
      for(const s of arr(e.do)){
        const n=needs(s,own);if(!n)continue;const give=(x,c,to)=>act([...n,...base,...way,...here,'at:'+f],[x],did+(c||0),tap,to);
        if(s.t==='flag'&&s.name){if(s.value!==false)on(n,s.name);else{give('-'+s.name);own.off.add(s.name);own.on.delete(s.name);}}
        else if(s.t==='choice')for(const o of arr(s.options)){const m=needs(o,own);if(!m)continue;if(o.flag)on([...n,...m],o.flag);for(const v in o.add||{}){give('='+v);own.val.add(v);}}
        else if(s.t==='value'){give('='+s.id);own.val.add(s.id);}
        else if(s.t==='draw')for(const x of[].concat(s.flags||[]))on(n,x);
        else if(s.t==='goto')give('at:'+s.floor,.5);
        else if(s.t==='space')give('at:',.5);
        else if(s.t==='lock'&&s.value===false&&(s.floor||f)===w.at)give('open:'+s.key);
        else if(!w.task&&s.t==='goal'&&s.id!==w.goal)give('done',far+(had.has(s.id)?AGAIN:0),s.id);
        else if(!w.task&&(s.t==='chapter'||s.t==='end'))give('done',far+.25);
        else if(s.flag&&s.t!=='message')on(n,s.flag);
      }}
    }
  });
  for(const f of floors){const c=w.ship(f.id);if(c)act(['at:'+f.id],['at:'],1.5,{when:'ship',key:c});}
  if(w.task){const t=w.task,un=[];if(t.ifNot)un.push('+'+t.ifNot);else if(t.ifFlag)un.push('-'+t.ifFlag);for(const x of un)act([x],['done'],0,null);}
  // The cheapest way to every fact, and what to do first on that way. best: fact > {cost, first: Map(name > spot)}
  const best=new Map(),none=new Map();
  const get=x=>best.get(x)||(x==='at:'+w.at||x[0]==='+'&&flagOn(x.slice(1))||x[0]==='-'&&!flagOn(x.slice(1))?{cost:0,first:none}:null);
  for(let round=0,more=true;more&&round<60;round++){
    more=false;
    for(const a of acts){
      let cost=a.cost,lead=null;for(const x of a.pre){const g=get(x);if(!g){cost=Infinity;break;}cost+=g.cost;if(!lead&&g.cost>0)lead=g.first;}
      if(cost===Infinity)continue;
      // "to" is the goal that the spot itself leads to, if it is the last step
      if(!lead)lead=a.tap?new Map([[JSON.stringify(a.tap),{spot:a.tap,to:a.to}]]):none;
      for(const x of a.gives){const old=get(x);
        if(!old||cost<old.cost-1e-6){best.set(x,{cost,first:new Map(lead)});more=true;}
        else if(Math.abs(cost-old.cost)<1e-6&&best.has(x))for(const[k,v]of lead)if(!old.first.has(k)){old.first.set(k,v);more=true;}}
    }
  }
  const end=get('done');if(!end)return[];
  // Of the spots that change the goal themselves, those come first that lead to the next goal on the act's list.
  const all=[...end.first.values()],gap=v=>{const n=order.indexOf(v.to)-now;return n>0?n:n+order.length;},near=Math.min(...all.filter(v=>v.to).map(gap));
  return all.filter(v=>!v.to||gap(v)===near).map(v=>v.spot);
}
return{find};
})();
