// The yoga poses of the story "Yoga class", for tools/yoga.mjs. moves.js explains how a pose is written.
// Each has: id, its name, its Sanskrit name, the pose it is entered from, and the body. "sides": it is done on both sides, one after the other.
const mx=v=>Array.isArray(v)?[-v[0],v[1],v[2]]:v;
const limb=v=>Array.isArray(v)?v.map(mx):v&&v.to?{...v,to:mx(v.to),pole:mx(v.pole),of:v.of&&v.of.replace(/^l(?=[kfhs]$)/,'r')}:v;
// Written for the left, the same on the right.
const both=p=>{const o={...p};if(p.ll&&!('rl'in p))o.rl=limb(p.ll);if(p.la&&!('ra'in p))o.ra=limb(p.la);
  if('lf'in p&&!('rf'in p))o.rf=typeof p.lf==='number'?-p.lf:Array.isArray(p.lf)?typeof p.lf[0]==='number'?[-p.lf[0],p.lf[1]]:p.lf.map(mx):p.lf;if('lh'in p&&!('rh'in p))o.rh=Array.isArray(p.lh)?p.lh.map(mx):p.lh;
  if(p.still)o.still=p.still.flatMap(s=>s[0]==='l'?[s,'r'+s.slice(1)]:[s]);return o;};
const IN=[null,[-1,0,0]],UP=[null,[0,1,0]],DOWN=[null,[0,-1,0]],FRONT=[null,[0,0,1]];
const PRAY={la:{to:[.05,.12,.42],of:'chest',pole:[1,-.35,0]},lh:[[0,1,.12],[-1,0,0]]};
const RAISED={la:[[.16,1,0],[.02,1,0]],lh:IN};
const STAND={ll:[[.07,-1,0],[.03,-1,0]],lf:0};
const LUNGE={hips:[0,.62,0],ll:{to:[.09,0,.5],of:'floor',pole:[.1,0,1]},lf:0};
const W2={hips:[0,.64,0],pelvis:[0,0,-78],ll:{to:[0,0,.56],of:'floor',pole:[.1,0,1]},rl:{to:[0,0,-.68],of:'floor',pole:[-1,0,-.2]},lf:0,rf:-80};
const SPREAD={hips:[0,.8,0],ll:{to:[0,0,.52],of:'floor',pole:[0,0,1]},rl:{to:[0,0,-.56],of:'floor',pole:[-1,0,0]},lf:0,rf:-75};
const KNEEL={ll:[[.06,-1,0],[0,0,-1]],still:['ll'],lf:'point'};
export const POSES=[
  // standing
  ['mountain','Mountain','Tadasana',null,both({...STAND,la:[[.22,-.97,.02],[.1,-.99,.06]],lh:FRONT})],
  ['salute','Upward salute','Urdhva Hastasana','mountain',both({...STAND,spine:[-8,0,0],head:[-14,0,0],...RAISED})],
  ['chair','Chair','Utkatasana','mountain',both({pelvis:[38,0,0],spine:[-8,0,0],head:[-12,0,0],ll:[[.05,-.55,.83],[0,-.88,-.47]],lf:0,la:[[.16,.84,.54],[.02,.84,.54]],lh:IN})],
  ['fold','Standing forward fold','Uttanasana','mountain',both({pelvis:[112,0,0],spine:[42,0,0],head:[14,0,0],ll:[[.03,-1,.08],[0,-1,.06]],lf:0,la:[[.06,-1,.08],[0,-1,.05]],lh:[null,[0,0,-1]]})],
  ['half-lift','Half lift','Ardha Uttanasana','mountain',both({pelvis:[84,0,0],spine:[-4,0,0],head:[-14,0,0],ll:[[.03,-1,.08],[0,-1,.06]],lf:0,la:{to:[.03,.62,.12],of:'lf',pole:[1,.2,0]}})],
  ['star','Five pointed star','Utthita Tadasana','mountain',both({ll:[[.42,-1,0],[.42,-1,0],[.3,0,1]],lf:20,la:[[1,.12,0],[1,.12,0]],lh:FRONT})],
  ['goddess','Goddess','Utkata Konasana','star',both({pelvis:[4,0,0],ll:[[.82,-.42,.34],[-.04,-1,-.06]],lf:42,la:[[1,.02,0],[0,1,0]],lh:FRONT})],
  ['wide-fold','Wide-legged forward fold','Prasarita Padottanasana','star',both({pelvis:[112,0,0],spine:[40,0,0],head:[10,0,0],ll:[[.5,-1,.1],[.5,-1,.08],[0,0,1]],lf:4,la:[[.06,-1,-.02],[0,-1,-.06]],lh:[[0,-.4,1],[0,-1,-.3]]})],
  ['warrior-1','Warrior I','Virabhadrasana I','mountain',{...LUNGE,...both(RAISED),pelvis:[4,0,-12],spine:[-14,0,12],head:[-10,0,0],rl:{to:[-.1,0,-.72],of:'floor',pole:[-.6,0,1]},rf:-48},1],
  ['warrior-2','Warrior II','Virabhadrasana II','star',{...W2,la:[[.05,0,1],[.05,0,1]],ra:[[-.05,0,-1],[-.05,0,-1]],lh:DOWN,rh:DOWN,head:[0,0,72]},1],
  ['reverse-warrior','Reverse warrior','Viparita Virabhadrasana','star',{...W2,spine:[-4,-34,0],la:[[0,1,-.12],[-.05,.9,-.45]],lh:[null,[-1,0,0]],ra:{to:[-.02,-.1,.05],of:'rk',pole:[-1,0,-.4]},head:[-8,-6,30]},1],
  ['side-angle','Extended side angle','Utthita Parsvakonasana','star',{...W2,hips:[0,.6,0],pelvis:[0,42,-82],spine:[0,24,-6],la:[[-.14,-1,.12],[-.1,-1,.02]],lh:[[0,-.5,1],[-1,0,0]],ra:[[-.1,.62,.78],[0,.56,.83]],rh:[null,[0,-.8,.5]],head:[0,-6,-40]},1],
  ['triangle','Triangle','Trikonasana','star',{...SPREAD,pelvis:[0,52,-84],spine:[0,24,-4],la:{to:[-.12,.32,-.06],of:'lf',pole:[1,0,-.2]},ra:[[-.05,1,0],[-.05,1,0]],rh:[null,[-1,0,0]],head:[0,-8,-55]},1],
  ['revolved-triangle','Revolved triangle','Parivrtta Trikonasana','star',{...SPREAD,hips:[0,.86,0],ll:{to:[.07,0,.5],of:'floor',pole:[0,0,1]},rl:{to:[-.09,0,-.54],of:'floor',pole:[-.4,0,1]},rf:-40,pelvis:[80,0,8],spine:[6,0,74],ra:{to:[.1,.34,-.05],of:'lf',pole:[-1,0,-.2]},la:[[.05,1,0],[.05,1,0]],lh:[null,[1,0,0]],head:[0,0,20]},1],
  ['crescent','Crescent lunge','Ashta Chandrasana','mountain',{...LUNGE,...both(RAISED),hips:[0,.6,0],spine:[-10,0,0],head:[-6,0,0],rl:{to:[-.09,0,-.79],of:'floor',pole:[0,-.4,1]},rf:[0,52]},1],
  ['garland','Garland squat','Malasana','mountain',both({pelvis:[26,0,0],spine:[10,0,0],head:[-26,0,0],ll:[[.52,.2,.83],[-.1,-.9,-.44]],lf:32,...PRAY})],
  // on one leg
  ['tree','Tree','Vrksasana','mountain',{lf:0,ll:[[0,-1,0],[0,-1,0]],rl:{to:[-.055,.13,.02],of:'lk',pole:[-1,-.1,.35]},rf:[[.05,-1,.12],[1,0,0]],...both({la:{to:[.045,.86,.04],of:'head',pole:[1,.1,0]},lh:[[0,1,0],[-1,0,0]]})},1],
  ['eagle','Eagle','Garudasana','mountain',{pelvis:[20,0,0],spine:[0,0,0],lf:0,ll:[[.02,-.86,.5],[0,-.91,-.41]],rl:[[.4,-.56,.72],[.2,-.86,-.5]],rf:'point',la:[[-.3,-.12,.92],[.12,1,.12]],ra:[[.34,-.34,.88],[-.16,1,.16]],lh:[null,[-1,0,0]],rh:[null,[1,0,0]]},1],
  ['dancer','Dancer','Natarajasana','mountain',{pelvis:[34,0,0],spine:[-26,0,0],head:[-6,0,0],lf:0,ll:[[0,-1,0],[0,-1,0]],rl:[[-.1,-.12,-1],[.04,.94,-.3]],rf:'point',ra:{to:[0,0,-.02],of:'rf',pole:[-1,-.2,0]},la:[[.05,.42,.9],[0,.42,.9]],lh:DOWN},1],
  ['warrior-3','Warrior III','Virabhadrasana III','mountain',{pelvis:[84,0,0],spine:[-2,0,0],head:[-10,0,0],lf:0,ll:[[0,-1,0],[0,-1,0]],rl:[[0,.05,-1],[0,.05,-1],[0,-1,0]],rf:'flex',...both({la:[[.1,.06,1],[.02,.06,1]],lh:IN})},1],
  ['half-moon','Half moon','Ardha Chandrasana','star',{pelvis:[0,90,-84],spine:[0,22,0],head:[0,0,-20],lf:0,ll:[[0,-1,0],[0,-1,0],[0,0,1]],rl:[[0,.08,-1],[0,.08,-1],[-1,0,0]],rf:'flex',la:[[0,-1,.16],[0,-1,.06]],ra:[[0,1,0],[0,1,0]],rh:[null,[-1,0,0]]},1],
  ['standing-split','Standing split','Urdhva Prasarita Eka Padasana','fold',{pelvis:[126,0,0],spine:[28,0,0],head:[8,0,0],lf:0,ll:[[0,-1,.04],[0,-1,.04]],rl:[[0,.93,-.36],[0,.95,-.3]],rf:'point',...both({la:[[.08,-1,.05],[0,-1,.1]],lh:[[0,-.4,1],[0,-1,-.3]]})},1],
  ['big-toe','Hand to big toe','Utthita Hasta Padangusthasana','mountain',{pelvis:[4,0,0],spine:[8,0,6],lf:0,ll:[[0,-1,0],[0,-1,0]],rl:[[-.04,.42,.9],[-.02,.42,.9]],rf:'flex',ra:{to:[0,.04,-.02],of:'rf',pole:[-.6,-1,0]},la:{to:[.36,.1,.02],of:'pelvis',pole:[1,0,-.35]},lh:[[-.7,-.4,.4],[-1,0,0]]},1],
  // hands and knees, and face down
  ['table','Tabletop','Bharmanasana',null,both({...KNEEL,pelvis:[90,0,0],head:[-14,0,0],la:[[.02,-1,0],[0,-1,0]],lh:'flat',level:['hands','knees']})],
  ['cat','Cat','Marjaryasana','table',both({...KNEEL,pelvis:[66,0,0],spine:[56,0,0],head:[38,0,0],la:[[.02,-1,0],[0,-1,0]],lh:'flat',level:['hands','knees']})],
  ['cow','Cow','Bitilasana','table',both({...KNEEL,pelvis:[108,0,0],spine:[-34,0,0],head:[-42,0,0],la:[[.02,-1,0],[0,-1,0]],lh:'flat',level:['hands','knees']})],
  ['bird-dog','Bird dog','Parsva Balasana','table',{...both({lh:'flat',lf:'point'}),still:['ll'],pelvis:[90,0,0],head:[-14,0,0],ll:[[.04,-1,0],[0,0,-1]],rl:[[0,.06,-1],[0,.06,-1]],ra:[[0,-1,0],[0,-1,0]],la:[[.06,.1,1],[0,.1,1]],lh:IN,level:['rhand','lknee']},1],
  ['down-dog','Downward dog','Adho Mukha Svanasana','table',both({pelvis:[139,0,0],spine:[2,0,0],head:[2,0,0],ll:[[.06,-.88,-.46],[0,-.88,-.46]],lf:[0,4],la:[[.08,-.76,.65],[.02,-.76,.65]],lh:'flat',level:['hands','feet']})],
  ['three-legged-dog','Three-legged dog','Tri Pada Adho Mukha Svanasana','down-dog',{pelvis:[128,0,0],spine:[2,0,0],head:[4,0,0],ll:[[0,-.86,-.5],[0,-.86,-.5]],rl:[[0,.62,-.78],[0,.62,-.78]],lf:[0,10],rf:'point',...both({la:[[.08,-.62,.78],[.02,-.62,.78]],lh:'flat'}),level:['hands','lfoot']},1],
  ['dolphin','Dolphin','Ardha Pincha Mayurasana','table',both({pelvis:[132,0,0],head:[0,0,0],ll:[[.05,-.88,-.47],[0,-.88,-.47]],lf:[0,14],la:[[.04,-.86,.5],[0,0,1]],still:['la'],lh:'flat',level:['elbows','feet']})],
  ['plank','Plank','Phalakasana','table',both({pelvis:[76,0,0],spine:[2,0,0],head:[-10,0,0],ll:[[.04,-.24,-.97],[0,-.24,-.97]],lf:[0,72],la:[[.03,-1,0],[0,-1,0]],lh:'flat',level:['hands','feet']})],
  ['chaturanga','Four-limbed staff','Chaturanga Dandasana','plank',both({pelvis:[88,0,0],head:[-14,0,0],ll:[[.04,-.05,-1],[0,-.05,-1]],lf:[0,78],la:[[.08,.08,-1],[0,-1,.1]],lh:'flat',level:['hands','feet']})],
  ['side-plank','Side plank','Vasisthasana','plank',{pelvis:[0,68,-90],head:[0,0,-20],ll:[[0,-.36,-.93],[0,-.36,-.93],[-1,0,0]],rl:[[0,-.4,-.92],[0,-.4,-.92],[-1,0,0]],lf:[[-1,0,0],[0,-.6,-.8]],rf:[[-1,0,0],[0,-.6,-.8]],la:[[0,-1,.08],[0,-1,.04]],lh:[[-.3,0,1],[0,-1,0]],ra:[[0,1,0],[0,1,0]],rh:[null,[-1,0,0]],level:['lhand','lfoot']},1],
  ['cobra','Cobra','Bhujangasana','prone',both({down:'seat',pelvis:[86,0,0],spine:[-56,0,0],head:[-20,0,0],ll:[[.05,-.02,-1],[0,0,-1]],lf:'point',la:[[.12,-.7,-.55],[-.02,-.86,.42]],lh:'flat',level:['hands','knees']})],
  ['up-dog','Upward dog','Urdhva Mukha Svanasana','prone',both({pelvis:[68,0,0],spine:[-58,0,0],head:[-18,0,0],ll:[[.05,-.16,-1],[0,-.16,-1]],lf:'point',la:[[.05,-1,-.06],[0,-1,-.02]],lh:'flat',level:['hands','feet']})],
  ['sphinx','Sphinx','Salamba Bhujangasana','prone',both({down:'seat',pelvis:[88,0,0],spine:[-44,0,0],head:[-22,0,0],ll:[[.05,0,-1],[0,0,-1]],lf:'point',la:[[.05,-1,.1],[-.04,0,1]],still:['la'],lh:'flat',level:['elbows','knees']})],
  ['prone','Face down rest','Advasana',null,both({down:'seat',pelvis:[90,0,0],head:[-6,0,0],ll:[[.08,0,-1],[.02,0,-1]],lf:'point',la:[[.75,-.02,.5],[-.75,-.05,.62]],lh:DOWN})],
  ['locust','Locust','Salabhasana','prone',both({pelvis:[90,0,0],spine:[-34,0,0],head:[-16,0,0],ll:[[.06,.26,-1],[0,.3,-1]],lf:'point',la:[[.2,.12,-1],[.1,.16,-1]],lh:IN})],
  ['bow','Bow','Dhanurasana','prone',both({pelvis:[90,0,0],spine:[-54,0,0],head:[-22,0,0],ll:[[.16,.4,-1],[-.08,.9,.5]],lf:'point',la:{to:[.02,.02,.02],of:'lf',pole:[1,.4,0]}})],
  ['child','Child\'s pose','Balasana','table',both({pelvis:[84,0,0],spine:[30,0,0],head:[-6,0,0],ll:[[.3,-.34,.93],[-.14,0,-1]],still:['ll'],lf:'point',level:['knees','head'],la:[[.12,-.08,1],[0,-.3,1]],lh:'flat'})],
  ['puppy','Puppy','Uttana Shishosana','table',both({...KNEEL,pelvis:[118,0,0],spine:[-16,0,0],head:[-6,0,0],la:[[.08,-.3,1],[0,-.2,1]],lh:'flat',level:['knees','hands']})],
  ['thread','Thread the needle','Parsva Balasana','table',{...both({ll:[[.08,-1,0],[0,0,-1]],still:['ll'],lf:'point'}),pelvis:[112,0,0],spine:[10,0,62],head:[0,0,10],ra:[[.96,-.12,.2],[1,-.05,.1]],rh:UP,la:[[.35,-.1,1],[-.1,-.7,.7]],lh:'flat',level:['knees','rhand']},1],
  ['pigeon','Pigeon','Eka Pada Rajakapotasana','table',{pelvis:[8,0,0],spine:[-12,0,0],head:[-6,0,0],ll:[[.5,-.06,.86],[-.94,-.04,.32]],rl:[[-.04,-.1,-1],[0,-.03,-1],[0,-1,0]],lf:'point',rf:'point',...both({la:[[.16,-1,.34],[.02,-1,.3]],lh:'flat'}),level:['lknee','rknee']},1],
  ['low-lunge','Low lunge','Anjaneyasana','table',{...both(RAISED),spine:[-18,0,0],head:[-12,0,0],ll:[[.05,.16,1],[0,-1,.02]],lf:0,rl:[[-.04,-.72,-.7],[0,0,-1]],still:['rl'],rf:'point',level:['lfoot','rknee']},1],
  ['splits','Splits','Hanumanasana','low-lunge',{...both(PRAY),spine:[-6,0,0],ll:[[.04,-.04,1],[0,-.04,1]],rl:[[-.04,-.04,-1],[0,-.04,-1],[0,-1,0]],lf:'flex',rf:'point',level:['lfoot','rfoot']},1],
  ['camel','Camel','Ustrasana','kneel',both({...KNEEL,pelvis:[-10,0,0],spine:[-62,0,0],head:[-34,0,0],ll:[[.06,-1,-.1],[0,0,-1]],la:{to:[.02,.12,.03],of:'lf',pole:[.4,0,-1]}})],
  ['kneel','Kneeling','Vajrasana',null,both({...KNEEL,la:[[.22,-.97,.02],[.1,-.99,.1]],lh:IN})],
  ['gate','Gate','Parighasana','kneel',{ll:[[.04,-1,0],[0,0,-1]],still:['ll'],lf:'point',rl:[[-.84,-.6,.05],[-.84,-.6,.05],[0,.3,1]],rf:[[-.45,.3,.84],[-.3,-1,0]],pelvis:[0,-12,0],spine:[0,-42,0],ra:{to:[0,.12,.06],of:'rk',pole:[-.4,0,-1]},la:[[-.2,1,0],[-.75,.7,0]],lh:[null,[-.7,-.7,0]],level:['lknee','rfoot']},1],
  // sitting
  ['easy','Easy seat','Sukhasana',null,both({down:'seat',pelvis:[4,0,0],spine:[-4,0,0],ll:[[.8,.06,.6],[-.88,-.26,.2]],lf:'point',la:{to:[-.02,.16,-.1],of:'lk',pole:[1,-.4,-.4]},lh:[[.3,0,1],[0,1,0]]})],
  ['lotus','Lotus','Padmasana','easy',{down:'seat',...both({pelvis:[4,0,0],spine:[-6,0,0],lf:'point',...PRAY}),ll:[[.74,.04,.66],[-.9,.12,-.12]],rl:[[-.74,.02,.66],[.9,-.12,.06]]}],
  ['staff','Staff','Dandasana',null,both({down:'seat',ll:[[.04,0,1],[0,0,1]],lf:'flex',la:[[.18,-1,-.08],[.04,-1,.02]],lh:'flat'})],
  ['seated-fold','Seated forward fold','Paschimottanasana','staff',both({down:'seat',pelvis:[42,0,0],spine:[50,0,0],head:[8,0,0],ll:[[.04,0,1],[0,0,1]],lf:'flex',la:{to:[.08,.04,-.08],of:'lf',pole:[1,-.3,0]}})],
  ['head-to-knee','Head to knee','Janu Sirsasana','staff',{down:'seat',pelvis:[36,0,6],spine:[46,0,6],head:[6,0,0],ll:[[.05,0,1],[.02,0,1]],lf:'flex',rl:[[-.84,.02,.54],[.92,-.08,-.1]],rf:'point',...both({la:{to:[.07,.04,-.1],of:'lf',pole:[1,-.3,0]}}),ra:{to:[-.07,.04,-.1],of:'lf',pole:[-1,-.3,0]}},1],
  ['bound-angle','Bound angle','Baddha Konasana','staff',both({down:'seat',pelvis:[8,0,0],spine:[-4,0,0],ll:[[.84,.1,.54],[-.88,-.24,.4]],lf:[[-.2,.1,1],[-1,0,0]],la:{to:[.05,.05,.02],of:'lf',pole:[1,.1,-.2]}})],
  ['wide-seat','Wide-angle seated fold','Upavistha Konasana','staff',both({down:'seat',pelvis:[40,0,0],spine:[26,0,0],head:[-14,0,0],ll:[[.78,0,.62],[.78,0,.62],[0,1,0]],lf:'flex',la:[[.12,-.5,.86],[0,-.3,1]],lh:[[0,0,1],[0,-1,0]]})],
  ['seated-twist','Half lord of the fishes','Ardha Matsyendrasana','staff',{down:'seat',pelvis:[-2,0,0],spine:[0,0,-62],head:[0,0,-24],ll:[[.1,0,1],[.06,0,1]],lf:'flex',rl:[[.2,.72,.7],[.2,-1,-.06]],rf:4,la:{to:[-.2,-.06,.12],of:'rk',pole:[.1,-1,0]},lh:[[-.2,.9,.3],[-1,0,0]],ra:[[-.3,-1,-.5],[-.05,-1,-.16]],rh:[[-1,0,-.5],[0,-1,0]]},1],
  ['side-seat','Seated side bend','Parsva Sukhasana','easy',{down:'seat',pelvis:[2,0,0],spine:[0,-38,0],head:[0,-6,14],...both({ll:[[.8,.06,.6],[-.88,-.26,.2]],lf:'point'}),ra:[[-.6,-.9,.1],[-.7,-.5,.1]],rh:[[-1,0,.2],[0,-1,0]],la:[[-.1,1,.05],[-.7,.72,.05]],lh:[null,[-.7,-.7,0]]},1],
  ['boat','Boat','Navasana','staff',both({down:'seat',pelvis:[-34,0,0],spine:[4,0,0],head:[8,0,0],ll:[[.03,.6,.8],[0,.6,.8]],lf:'point',la:[[.1,.02,1],[.02,.06,1]],lh:IN})],
  ['hero','Hero','Virasana','kneel',both({pelvis:[2,0,0],ll:[[.14,-.24,1],[.04,0,-1]],still:['ll'],lf:'point',la:{to:[-.02,.18,-.12],of:'lk',pole:[1,-.4,-.4]},lh:[[0,-.2,1],[0,-1,-.2]]})],
  ['cow-face','Cow face arms','Gomukhasana','hero',{...both({ll:[[.14,-.24,1],[.04,0,-1]],still:['ll'],lf:'point'}),pelvis:[2,0,0],spine:[-4,0,0],la:[[.1,1,-.12],[-.34,-.84,-.42]],lh:[null,[0,0,1]],ra:[[-.34,-.9,-.3],[.52,.8,-.3]],rh:[null,[0,0,-1]]},1],
  ['reverse-plank','Upward plank','Purvottanasana','staff',both({pelvis:[-68,0,0],spine:[-6,0,0],head:[-16,0,0],ll:[[.03,-.36,.93],[0,-.36,.93]],lf:'point',la:[[.06,-1,-.08],[0,-1,-.04]],lh:[[0,0,1],[0,-1,0]],level:['hands','feet']})],
  // on the back
  ['corpse','Corpse','Savasana',null,both({down:'seat',pelvis:[-90,0,0],ll:[[.14,0,1],[.12,0,1]],lf:[[.5,.8,.3],[.1,-.3,1]],la:[[.42,-.04,.9],[.3,-.02,.95]],lh:UP})],
  ['bridge','Bridge','Setu Bandha Sarvangasana','back-bent',both({pelvis:[-116,0,0],spine:[-6,0,0],head:[34,0,0],ll:[[.05,.02,1],[0,-1,-.02]],lf:0,la:[[.1,-.42,1],[0,-.02,1]],still:['la'],lh:DOWN,level:['feet','back']})],
  ['back-bent','Constructive rest','Savasana with bent knees','corpse',both({down:'seat',pelvis:[-90,0,0],ll:[[.06,.74,.68],[0,-.88,.47]],lf:0,la:[[.3,-.04,.95],[.2,-.02,.97]],lh:DOWN})],
  ['wheel','Wheel','Urdhva Dhanurasana','back-bent',both({pelvis:[-104,0,0],spine:[-66,0,0],head:[-26,0,0],ll:[[.1,-.28,.96],[0,-1,-.08]],lf:0,la:[[.06,-1,-.14],[0,-1,-.2]],lh:[[0,0,1],[0,-1,0]],level:['hands','feet']})],
  ['fish','Fish','Matsyasana','corpse',both({down:['seat','head'],pelvis:[-62,0,0],spine:[-44,0,0],head:[-24,0,0],ll:[[.03,0,1],[0,0,1]],lf:'point',la:[[.55,-.2,.6],[-.2,-.02,1]],lh:DOWN})],
  ['knees-to-chest','Knees to chest','Apanasana','corpse',both({down:'seat',pelvis:[-84,0,0],spine:[8,0,0],head:[10,0,0],ll:[[.14,.74,-.64],[0,.12,1]],lf:'point',la:{to:[.02,.02,.16],of:'lk',pole:[1,-.2,0]}})],
  ['happy-baby','Happy baby','Ananda Balasana','corpse',both({down:'seat',pelvis:[-78,0,0],spine:[2,0,0],head:[6,0,0],ll:[[.52,.44,-.74],[.02,1,.1]],lf:'flex',la:{to:[.06,.08,.02],of:'lf',pole:[1,-.4,.4]}})],
  ['supine-twist','Supine twist','Supta Matsyendrasana','back-bent',{down:'seat',pelvis:[-90,74,0],spine:[0,0,-66],head:[0,0,-26],ll:[[.9,-.04,.26],[.06,-.03,1]],rl:[[.9,.05,.36],[.12,-.12,1]],lf:'point',rf:'point',...both({la:[[1,-.05,0],[1,-.03,0]],lh:UP})},1],
  ['reclined-angle','Reclined bound angle','Supta Baddha Konasana','corpse',both({down:'seat',pelvis:[-90,0,0],ll:[[.8,.2,.56],[-.88,-.28,.36]],lf:[[-.2,.1,1],[-1,0,0]],la:[[.7,-.04,.7],[.6,-.02,.8]],lh:UP})],
  ['legs-up','Legs up','Viparita Karani','corpse',both({down:'seat',pelvis:[-90,0,0],ll:[[.02,1,.03],[0,1,.03]],la:[[.5,-.04,.86],[.4,-.02,.9]],lh:UP})],
  // upside down
  ['shoulder-stand','Shoulder stand','Salamba Sarvangasana','knees-to-chest',both({pelvis:[-174,0,0],spine:[6,0,0],head:[76,0,0],ll:[[.01,1,.02],[0,1,.02]],lf:'point',la:[[.18,-.3,1],[-.3,.9,-.42]],lh:[[-.2,.9,0],[0,0,-1]]})],
  ['plough','Plough','Halasana','knees-to-chest',both({pelvis:[-204,0,0],spine:[30,0,0],head:[78,0,0],ll:[[.02,-.42,-1],[0,-.42,-1]],lf:'flex',la:[[.12,-.36,1],[0,-.02,1]],still:['la'],lh:DOWN,level:['feet','back']})],
  ['crow','Crow','Bakasana','garland',both({pelvis:[88,0,0],spine:[38,0,0],head:[-46,0,0],ll:[[.34,-.42,.84],[-.24,.2,-1]],lf:'point',la:[[.14,-.86,-.36],[-.06,-.96,.26]],lh:'flat'})],
  ['headstand','Headstand','Sirsasana','child',both({pelvis:[180,0,0],ll:[[.01,1,0],[0,1,0]],lf:'point',la:[[.36,-.62,-.66],[-.5,-.24,.84]],lh:[[-.5,-.2,.8],[-.6,.1,-.6]]})],
  ['forearm-stand','Forearm stand','Pincha Mayurasana','dolphin',both({pelvis:[180,0,0],spine:[-8,0,0],head:[-38,0,0],ll:[[.01,1,0],[0,1,0]],lf:'point',la:[[.02,-1,.04],[0,0,-1]],still:['la'],lh:[[0,0,-1],[0,-1,0]]})],
  ['handstand','Handstand','Adho Mukha Vrksasana','fold',both({pelvis:[180,0,0],spine:[-4,0,0],head:[-22,0,0],ll:[[.01,1,0],[0,1,0]],lf:'point',la:[[.05,-1,0],[0,-1,0]],lh:[[0,0,-1],[0,-1,0]]})],
].map(([id,name,sanskrit,from,body,sides])=>({id,name,sanskrit,from,body,sides:!!sides}));
