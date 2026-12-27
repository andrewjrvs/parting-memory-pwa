// Makes the story "Yoga class" as a .zip, for Settings > Stories > Add a story in the game.
//   node tools/yoga.mjs yoga-class.zip
// The poses are in yoga-poses.mjs. Everybody in a yoga outfit is in one of five studios, 18 to a room, and Mia teaches in the first.
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {POSES} from './yoga-poses.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));globalThis.window=globalThis;
for(const f of['shared.js','data.js','moves.js','stories.js'])(0,eval)(fs.readFileSync(path.join(here,'..',f),'utf8'));

const by=new Map(POSES.map(p=>[p.id,p])),need=id=>{if(!by.has(id))throw new Error('No pose '+id);return by.get(id);};
const poses=POSES.flatMap(p=>[{id:p.id,name:p.name,...p.body},...p.sides?[{id:p.id+'-r',name:p.name+', right',like:p.id,flip:true}]:[]]);
// keys from a list of [pose, seconds to get there, seconds held]
const keys=l=>{let t=0;return l.map(([p,go,hold],i)=>{if(i)t+=go;const k=hold?[+t.toFixed(2),p,hold]:[+t.toFixed(2),p];t+=hold||0;return k;});};
// One pose, entered from the one it begins in and left the same way; on both sides if it has two.
const practice=p=>{const f=p.from||p.id;return{id:'do-'+p.id,name:p.name,loop:true,keys:keys(!p.from?[[p.id,0,10]]:p.sides?[[f,0,1.2],[p.id,2.4,6],[f,2.2,.8],[p.id+'-r',2.4,6],[f,2.2,.4]]:[[f,0,1.2],[p.id,2.6,8],[f,2.4,.4]])};};
const SUN=[['mountain',0,1.5],['salute',1.8,1.5],['fold',2.2,1.5],['half-lift',1.4,1.2],['plank',1.8,1.4],['chaturanga',1.6,.8],['up-dog',1.6,2],['down-dog',2,5]];
const flows=[
  {id:'sun',name:'Sun salutation',loop:true,keys:keys([...SUN,['half-lift',2,1],['fold',1.4,1.2],['salute',2.2,1.5],['mountain',1.8,1]])},
  {id:'warriors',name:'Warrior flow',loop:true,keys:keys([['mountain',0,1.5],...['','-r'].flatMap(r=>[['warrior-1'+r,2.6,3.5],['warrior-2'+r,2.2,3.5],['reverse-warrior'+r,1.8,3],['side-angle'+r,2.2,3.5],['triangle'+r,2,3.5],['star',2,1],['mountain',1.8,1]])])},
  {id:'balance',name:'Balance flow',loop:true,keys:keys([['mountain',0,1.5],...['','-r'].flatMap(r=>[['tree'+r,2.4,5],['eagle'+r,2.6,4.5],['warrior-3'+r,2.8,4],['mountain',2.4,1.2],['dancer'+r,2.6,4.5],['mountain',2.2,1.2]])])},
  {id:'cat-cow',name:'Cat and cow',loop:true,keys:keys([['table',0,1],...[0,1,2].flatMap(()=>[['cow',1.8,1.4],['cat',2.2,1.4]]),['child',2.6,5],['table',2.2,1],['bird-dog',2,3.5],['table',1.6,.8],['bird-dog-r',2,3.5],['table',1.6,.5]])},
  {id:'seated',name:'Seated stretches',loop:true,keys:keys([['easy',0,2],['side-seat',2.2,3.5],['easy',1.8,.6],['side-seat-r',2.2,3.5],['easy',1.8,1],['staff',2.2,1.5],['seated-fold',2.6,5],['staff',2.2,1],['boat',2,4],['staff',2,1],['bound-angle',2.2,5],['easy',2.2,1]])},
  {id:'rest',name:'Winding down',loop:true,keys:keys([['corpse',0,4],['back-bent',2.4,1],['bridge',2.4,5],['back-bent',2.4,1],['knees-to-chest',2.2,4],['supine-twist',2.6,4.5],['back-bent',2.4,.6],['supine-twist-r',2.6,4.5],['back-bent',2.4,.6],['happy-baby',2.6,4.5],['corpse',3,6]])}];
const animations=[...POSES.map(practice),...flows];

// what is going on in each studio: the poses the class works on, and what the teacher can lead
const ROOMS=[
  {id:'sun-room',name:'The Sun Room',about:'Standing poses',lead:['sun','warriors'],do:['mountain','salute','chair','fold','half-lift','star','goddess','wide-fold','warrior-1','warrior-2','reverse-warrior','side-angle','triangle','revolved-triangle','crescent','garland','low-lunge','standing-split']},
  {id:'crane-room',name:'The Crane Room',about:'Balances, and upside down',lead:['balance','sun'],do:['tree','eagle','dancer','warrior-3','half-moon','big-toe','standing-split','crow','headstand','forearm-stand','handstand','shoulder-stand','plough','side-plank','tree','dancer','half-moon','warrior-3']},
  {id:'tiger-room',name:'The Tiger Room',about:'Hands and knees',lead:['cat-cow','sun'],do:['table','cat','cow','bird-dog','down-dog','three-legged-dog','dolphin','plank','chaturanga','side-plank','puppy','thread','child','cobra','up-dog','gate','camel','pigeon']},
  {id:'lotus-room',name:'The Lotus Room',about:'Sitting and kneeling',lead:['seated','cat-cow'],do:['easy','lotus','staff','seated-fold','head-to-knee','bound-angle','wide-seat','seated-twist','side-seat','boat','hero','cow-face','kneel','splits','reverse-plank','pigeon','camel','lotus']},
  {id:'moon-room',name:'The Moon Room',about:'Down on the mat',lead:['rest','seated'],do:['prone','sphinx','locust','bow','cobra','corpse','back-bent','bridge','wheel','fish','knees-to-chest','happy-baby','supine-twist','reclined-angle','legs-up','plough','shoulder-stand','corpse']}];
{const used=new Set(ROOMS.flatMap(r=>r.do)),not=POSES.filter(p=>!used.has(p.id));if(not.length)throw new Error('Nobody does '+not.map(p=>p.id));for(const r of ROOMS)if(r.do.length!==18)throw new Error(r.id+' has '+r.do.length);}

// Everybody with a yoga outfit: nine origins, women and men, five looks each. Every room gets one woman and one man from every origin, and all the looks.
const ORIGINS=['terran','martian','venusian','mercurian','jovian','saturnian','uranian','neptunian','holo'],LOOKS=['generic','engineer','scientist','ninja','soldier'],FIGURE=21,LETTERS='abcdefghijklmnopqr';
const people=k=>ORIGINS.flatMap((race,o)=>['f','m'].map((gender,g)=>({race,gender,figure:FIGURE+(o+g*2+k)%5}))).map((p,i,all)=>all[(i*7)%18]);
const {ORIGINS:names}=window.PT_DATA;
const floors=[],events=[],on=(when,key,floor,steps,more)=>events.push({when,key,floor,...more,do:steps});

for(const[k,room]of ROOMS.entries()){
  const legend={S:{kind:'start',dir:0},'+':{kind:'prop',look:'scenery',place:'plant',dir:2,name:'A plant that has seen a lot of yoga'},X:{kind:'door',name:'Way out',stay:true},J:{kind:'prop',look:'scenery',place:'mat',dir:0,name:'A free mat'}};
  const crowd=people(k),mat=(who,anim,dir)=>({kind:'prop',look:'person',place:'mat',dir,...who,anim});
  // the most experienced of the class teaches, except where Mia does
  crowd.forEach((who,i)=>{const p=need(room.do[i]);legend[LETTERS[i]]={...mat(who,'do-'+p.id,0),name:p.name};
    on('bump',LETTERS[i],room.id,[{t:'say',title:p.name+(p.name===p.sanskrit?'':' · '+p.sanskrit),text:line(who,LOOKS[who.figure-FIGURE],p,i+k),button:'Leave them to it'}]);});
  legend.T=k?{...mat({race:crowd[3].race,gender:crowd[3].gender,figure:crowd[3].figure},'do-'+need(room.do[3]).id,2),name:'The teacher'}:{...mat({who:'mia'},'do-mountain',2),name:'Mia'};
  let letters=LETTERS;if(k){delete legend[LETTERS[3]];events.splice(events.findIndex(e=>e.floor===room.id&&e.key===LETTERS[3]),1);letters=LETTERS.replace(LETTERS[3],'');}
  const all=letters+'T',flow=id=>flows.find(f=>f.id===id);
  floors.push({id:room.id,name:room.name,desc:room.about+'. The mat in front of you is free',view:'studio',locked:true,traffic:false,height:3.9,legend,grid:[
    '###############','#+,,,,,T,,,,,+#','#,,,,,,,,,,,,,#','#,a,b,c,'+(k?',':'d')+',e,f,#','#,,,,,,,,,,,,,#','#,g,h,i,j,k,l,#','#,,,,,,,,,,,,,#','#,m,n,oJp,q,r,#','#,,,,,,,,,,,,,#','#+,,,,,S,,,,,+#','#######X#######','###############']});
  on('bump','T',room.id,[{t:'choice',title:k?'The teacher':'Mia',text:k?'"'+room.about+' today," the teacher says without coming out of the pose. "You are welcome to watch. Or shall I lead everybody through something?"':'Mia comes out of her pose and smiles.\n\n"You found us. Everybody works on their own pose in here, or they can all follow me. What would you like to see?"',options:[
      ...room.lead.map((id,i)=>({label:flow(id).name,flag:'lead'+i})),{label:'Every pose, one after another',flag:'leadAll'},{label:'Everybody does their own',flag:'leadOwn'}]},
    ...room.lead.flatMap((id,i)=>[{t:'anim',at:all,anim:id,ifFlag:'lead'+i},{t:'toast',title:flow(id).name,text:'Everybody follows the teacher',ifFlag:'lead'+i}]),
    {t:'anim',at:all,anim:POSES.map(p=>'do-'+p.id),ifFlag:'leadAll'},{t:'toast',title:'Every pose',text:POSES.length+' poses, one after another',ifFlag:'leadAll'},
    {t:'anim',at:all,ifFlag:'leadOwn'},...['lead0','lead1','leadAll','leadOwn'].map(name=>({t:'flag',name,value:false}))]);
  // the free mat: what this room does comes first, and then everything else
  on('bump','J',room.id,[{t:'join',at:'J',with:'T',wear:'yoga',title:room.name,anims:[...new Set([...room.lead,...room.do.map(id=>'do-'+id),...flows.map(f=>f.id),...POSES.map(p=>'do-'+p.id)])]}]);
  on('bump','X',room.id,[{t:'goto',floor:'lobby',at:String(k+1)}]);
}
function line(who,look,p,n){
  const a=names[who.race],one='A'+(/^[AEIOU]/.test(a)?'n ':' ')+a+(look==='generic'?'':' '+look);
  return one+' is working on '+p.name+'.\n\n'+['"Breathe in," they say, mostly to themselves. "And out."','"I could not do this a month ago," they say.','They do not open their eyes, but they nod.','"There is a free spot in the next class," they say, a little out of breath.','"The trick is not to think about the trick," they say.','They hold up one finger. One more breath.'][n%6];
}
floors.unshift({id:'lobby',name:'The yoga school',desc:'Five studios, one front desk',view:'studio',locked:true,traffic:false,height:3.9,
  grid:['#####################','###1###2###3###4###5#','#,,,,,,,,,,,,,,,,,,,#','#,,,,,,,,,,,,,,,,,,,#','#,p,,,,,,,S,,,,,,,p,#','#,,,,,,,,,,,,,,,,,,,#','#,,b,,,,,,D,,,,,,b,,#','#####################'],
  legend:{S:{kind:'start',dir:0},p:{kind:'prop',look:'scenery',place:'plant',dir:0,name:'A plant'},b:{kind:'prop',look:'scenery',place:'bench',dir:0,name:'Somewhere to leave your shoes'},
    D:{kind:'prop',look:'person',race:'venusian',gender:'f',figure:5,place:'desk',sign:'YOGA SCHOOL',dir:0,name:'The front desk'},
    ...Object.fromEntries(ROOMS.map((r,i)=>[String(i+1),{kind:'door',name:r.name,stay:true}]))}});
ROOMS.forEach((r,i)=>on('bump',String(i+1),'lobby',[{t:'choice',title:r.name,text:r.about+'. '+(i?'Eighteen':'Nineteen')+' mats, and not a sound but breathing.',options:[{label:'Go in',flag:'goIn'},{label:'Not this one',flag:'stayOut'}]},{t:'flag',name:'stayOut',value:false},{t:'goto',floor:r.id,ifFlag:'goIn'},{t:'flag',name:'goIn',value:false}]));
on('bump','D','lobby',[{t:'choice',title:'The front desk',text:'"First time? Then it is free," says the clerk. "Five studios, and every one of them has a class on. Go in quietly, and talk to the teacher at the front if you want the whole room to follow along. There is a free mat in every room, if you would rather join in."',options:[{label:'Look around',flag:'stayOn'},{label:'Go home',flag:'goHome'}]},{t:'flag',name:'stayOn',value:false},{t:'end',title:'Class dismissed',text:'You leave with loose shoulders and the address of a mat shop.',ifFlag:'goHome'}]);

const story={kind:'story',id:'yoga-class',title:'Yoga class',blurb:'A trial class at the yoga school: five studios, '+(ORIGINS.length*10+1)+' people and '+POSES.length+' poses. Walk around, talk to anybody about their pose, ask a teacher to lead the whole room, or join in on the free mat.',start:'class',
  characters:[{id:'mia',name:'Mia',race:'terran',gender:'f',figure:12}],poses,animations,
  chapters:[{id:'class',title:'The trial class',attacks:false,intro:'The sign on the door says that the first class is free.\n\nInside it is warm, and it smells of wood and clean mats. Five doors, five studios. Somebody behind one of them is breathing out very slowly.',start:{floor:'lobby'},goals:[{id:'look',text:'Look into the studios'}],floors,events}]};
// the checks that the game makes when a story is added
const S=window.PT_STORIES,ok=S.clean(JSON.parse(JSON.stringify(story))),wrong=S.problems(ok);if(wrong.length){console.error(wrong.join('\n'));process.exit(1);}
const out=process.argv[2]||'yoga-class.zip';if(/\.json$/.test(out))fs.writeFileSync(out,JSON.stringify(story,null,1));
else fs.writeFileSync(out,Buffer.from(await S.zip([['story.json',new TextEncoder().encode(JSON.stringify(story,null,1))]]).arrayBuffer()));
console.log(out+': '+POSES.length+' poses, '+animations.length+' animations, '+floors.reduce((n,f)=>n+Object.values(f.legend).filter(l=>l.place==='mat'&&l.look==='person').length,0)+' people on mats, '+Math.round(fs.statSync(out).size/1024)+' KB');
