from places import *
from act07 import F6
F7=F6+['do_onions','on1','on2','say_shoe','dag_yes','tk_joke','go_walk','teo_dead','shout_hob','h_sit','eu_fifty','st_dayone','wrote_elke','hasbook']
sp=lambda at:dict(t='space',at=at)
a=Act('act8','Act Eight: The List',start=dict(floor='kitchen'),attacks=False,system='sol',bodies=[ENC],begin=dict(flags=F7,values=dict(people=62,honesty=95,anger=1),credits=0,level=7,habit=dict(n=23,day=38),alone=True),
  foeLooks=dict(trooper=dict(who='raider',called='Claim-jumper'),marksman=dict(who='raiderw',called='Claim-jumper'),enforcer=dict(who='bigguard',called='Halcyon man'),brawler=dict(who='raiderf',called='A friend of his')))
a.goal(('wim8','Wim Pell is first. He will be at the shop, on the low street'),('hall8','Mr. Hall. Number nine, Kelp Street'),('ship8','You need a boat. Ask at the whalers\' hall'),('boat8','Captain Marrack is in the net shed, at the locks'),('list','Mars, Venus, Earth, Ceres, and Ganymede, by Jupiter. In any order'),
  ('mars2','Keep them off the yard'),('mars3','Talk to Tamsin Roe'),('venus2','Find Mirrin. Listen for her'),('gany2','Go down to the stores'),('gany3','Go back up to Dr. Voss'),('earth2','Somebody is washing a plane, across the field'),('ceres2','Win the truth off Ostrander'),('home8','That is all five. Go home, to Enceladus'),('lorne8','Lorne has the thing that you sold him. He is at the whalers\' hall'),('sool8','Dr. Sool. He lives in the lodging house now'))
VISIT=lambda f,n:[flag(f),val('chores',1),goal('home8',ifValue={'chores':'five'}),goal('list',ifValue={'chores':['one','two','three','four']}),toast(n,'That is a name off the list')]
k=kitchen(a);k.at('main',4,2,'hob',who('hob',doing='work'),d=0);k.at('main',10,6,'pip',who('pip',doing='sit'),d=3);k.at('main',9,8,'eat1',body('neptunian','m',4,'cafe',p('terran','f',2),p('jovian','m',1)))
t=town(a,'peg ned merrow',queue=4,sign='NEW! NO. 2. TWICE AS QUICK');t.at('square',2,6,'nan',who('nan','cafe'));t.n('low',19,'ada',sc('frontdoor',"Pell's",art='red',use='Go in'));t.n('low',9,'hallsdoor',sc('frontdoor','Number nine, Kelp Street',art='green',use='Knock'))
pl=a.floor('pells',"Pell's",'council',18,10,height=3.2);pl.room('shop',2,2,13,5);pl.door(15,4,'out',way('The street'));pl.start('shop',11,2,3);pl.n('shop',[1,3],'sh',sc('shelves','Rope. Tin'));pl.n('shop',6,'wim',who('wim','shop',sign='PELL. ROPE, TIN, ODDMENTS',art='accounts'));pl.at('shop',3,1,'cor',who('cor',doing='sit'),d=1);pl.w_('shop',2,'dr',sc('drawers','Oddments, in little drawers'));pl.s_('shop',1,'reel',sc('reels','Rope, by the yard'));pl.s_('shop',3,'shb',sc('shelves','Tins. Lamp glass. Candles'));pl.s_('shop',5,'cratesp',sc('crates','Boxes of nails, and a box with nothing written on it'));pl.s_('shop',8,'barr',sc('barrels','Oil, by the can',art='full'));pl.s_('shop',10,'coatsp',sc('coats','Oilskins, on hooks'));pl.at('shop',5,2,'barr2',sc('bundle','Canvas, tied up with string'));pl.at('shop',8,2,'sack2',sc('sack','Dried peas. There is a scoop'));pl.at('shop',10,3,'lampp',sc('lamp','A table, with a lamp for sale on it'));pl.n('shop',11,'sackp',sc('sacks','Sacks of salt'));pl.n('shop',9,'gap',sc('patch','A clean square on the wall'))
m=a.floor('nine','Number nine, Kelp Street','council',14,12,height=3.2);m.room('room',2,2,9,7);m.door(6,9,'out',way('The street'));m.start('room',4,5,0);m.n('room',[1,2],'bed',sc('bunks','Her bed. It has been made'));m.at('room',5,2,'mrhall',who('hall',doing='sit'));m.at('room',7,4,'night',sc('lamp','A lamp. It is lit'))
h=hall(a);h.at('main',17,2,'marrack',sc('longtable','Her table'));h.at('main',3,10,'dag',who('dag','longtable','rill'));h.at('back',1,1,'lorne',body('neptunian','m',4,'cafe',p('uranian','m',1),p('jovian','f',2),called='Lorne'))
l=locks(a,ships=False);l.at('quay',6,3,'mae',body('neptunian','f',5,'desk',sign='HARBOR',called='The harbor clerk'));l.at('shed',4,3,'marrack',who('marrack',doing='work',only=dict(ifGoal='boat8')));l.moor('quay',7,'boat',ship('The Patience',model='raider-neptunian',use='Go aboard'),2)
f2=flat(a,'soolroom','A room in the lodging house');f2.at('room',4,2,'sool',who('sool',doing='sit'),d=2);f2.w_('room',3,'things',sc('shelves','A jar of whale\'s teeth. A shoe. A book about deserts'))
# Mars
y=a.floor('yard',"Roe's Yard, Mars",'mars',30,20,height=6);y.room('yard',3,4,16,12,'.').room('office',21,6,6,6);y.hall(19,8,2,1);y.door(2,9,'boat',way('The boat'));y.start('yard',1,5,1);y.at('office',3,2,'tamsin',who('tamsin','desk',sign='ROE. SALVAGE. NO CREDIT'),d=2);y.at('yard',9,3,'wreck',sc('engine','Half of a ship'));y.at('yard',5,8,'wreck2',sc('drive','The other half'));y.at('yard',12,7,'m1',mark());y.at('yard',7,6,'m2',mark());y.dress('yard',sc('fuel','Fuel'),sc('crates','Bolts, by weight'),sc('cart','An ore cart, full of taps'));y.n('office',1,'photo',sc('board','A photograph'))
# Venus
v=a.floor('row',"Calder's Row, Venus",'venus',34,20,height=6);v.room('row',3,8,27,5,'.').room('garden',6,14,8,4,'.').room('wall',20,3,9,4,'.');v.hall(9,13,1,1);v.hall(24,7,1,1);v.door(2,10,'boat',way('The boat'));v.start('row',1,2,1);v.n('row',8,'sabe',who('sabe','stall',sign='BUTTONS MENDED')) ;v.at('garden',5,2,'swing',sc('tree','A tree, in a tub. There is a swing on it, and nobody on the swing',use='Look'));v.at('garden',1,1,'pail',sc('fountain','A small fountain'));v.at('wall',6,1,'mirrin',who('mirrin',doing='sit'));v.at('row',20,1,'post',sc('postbox','A mailbox. Somebody has been sitting next to it for a long time: there is an apple core',use='Look'));v.dress('row',sc('plant','Basil'),sc('seat','A bench'),sc('plant','Basil'))
# Ganymede
q=a.floor('hospital','The relief hospital, Ganymede','ward',28,16,height=4);q.room('ward',2,2,16,10).room('lift',20,5,5,5);q.hall(18,7,2,1);q.door(1,7,'boat',way('The boat'));q.start('ward',1,5,1);q.sleepers('ward',[2,4,6,8,10],'beds',*(bed(r,'m',n,name='Somebody in bed',use='Look') for r,n in(('terran',1),('jovian',2),('martian',3),('neptunian',4),('terran',5))));q.at('ward',9,5,'voss',who('voss',doing='work'),d=2);q.at('ward',5,7,'june',who('june',doing='carry'));q.e('lift',2,'down',sc('lift','The elevator down to the stores',use='Go down'));q.s_('ward',[3,7],'pat',body('jovian','m',1,doing='sit'))
q2=ice(a,'stores','The stores',40,20,dict(land=(2,8,5,5),a=(9,5,9,9),b=(21,3,8,7),c=(21,12,8,6),cold=(32,7,5,6)),[(7,10,2,1),(18,7,3,1),(18,12,1,3),(19,14,2,1),(29,6,2,1),(30,6,1,4),(30,9,2,1)],('land',1,2,1),view='mine',height=3.5,fps=True,dark={},tough=.8)
q2.w_('land',2,'up',sc('lift','The elevator',use='Go up'));q2.at('a',4,4,'r1',sc('crystals','The ice'));q2.at('a',2,2,'x1',sc('icerocks','Ice. It has come down on top of the shelves'));q2.at('a',6,6,'x2',sc('icerocks','Ice. It has come down on top of the shelves'));q2.at('a',6,2,'g1',foes('They have been through the stores already','trooper','trooper'));q2.at('b',4,3,'g2',foes('One of them has a gun','marksman','trooper'));q2.at('c',4,3,'boy',body('terran','m',1,doing='sit'));q2.at('cold',3,3,'box',sc('coldbox','A cold box, with a red cross on it',use='Open it'));q2.at('b',6,5,'kit1',crate('A dressings box',potions=1))
# Earth
e=a.floor('lane','A lane, on Earth','earth',36,22,height=7);e.room('lane',3,10,18,4,'.').room('field',23,5,10,12,'.').room('gate',8,6,7,3,'.');e.hall(21,11,2,1);e.hall(11,9,1,1);e.door(2,12,'boat',way('The boat'));e.start('lane',1,1,1);e.n('gate',3,'ruth',sc('frontdoor','A blue front door',art='blue',use='Knock'));e.at('gate',1,1,'rose',sc('roses','Roses'));e.at('gate',5,1,'rose2',sc('roses','Roses'));e.at('field',4,3,'plane',sc('fuel','Tanks of fuel'));e.at('field',6,6,'bryn',who('bryn2',doing='work'),d=3);e.at('field',7,6,'plane2',ship('A small yellow plane'));e.at('field',4,9,'shed',sc('tree','An apple tree'));e.dress('lane',sc('tree','An oak'),sc('seat','A bench, in memory of somebody'))
# Ceres
b=a.floor('bar','The Last Chance but One, Ceres','arcade',26,16,height=4.5);b.room('bar',2,3,16,9).room('back',20,5,4,5);b.hall(18,7,2,1);b.door(1,7,'boat',way('The boat'));b.start('bar',1,4,1);b.at('bar',8,3,'ost',who('ostrander','cafe',p('jovian','f',4),p('terran','m',2)),d=2);b.n('bar',[3,5,11],'mach',sc('shelves','Bottles'));b.at('bar',12,6,'keep',body('uranian','f',5,'desk',sign='NO CREDIT. NO SINGING'));b.at('back',2,2,'strandx',who('strand',doing='sit'));b.at('bar',3,6,'mk',mark())
STAR=r'''
@ land {w} goal=list not=v_{f}
! goto('{f}')
@ last {f}.boat
! sp('{w}')
'''
# a game that was saved before the money was taken has it still. What Hob put in the envelope is left
for fl in a.F:a.late.append((None,'enter',fl,[flag('broke7'),spend(80,"You count it, to see. You'd had {had} credits. You could have sworn to it.\n\nThat was before. It went on Hush, every bit of it, months ago. There's what Hob put in the envelope. It's eighty, for the pans. It's the only money in there that's yours.")],dict(ifNot='broke7')))
a.script(r'''
@ start
! card('"You say what you did," said Hob. "You say it without the because. And then you shut up."',button='Go on'), goal('wim8'), val('chores',0,how='set')
# The list
It's two sheets. You've folded it so often that it's coming apart along the creases.

You've had it in your pocket for a week. You've been going to start on Monday. This morning Hob came down, and he took the broom out of your hand, and he held the door open, and he stood there, letting the heat out. "It's Wednesday," said Hob.

There was an envelope in your coat, when you put it on. It says WAGES on it. "That's for the pans," said Hob. He was looking at the ceiling. "You'll want it, where you're going. Don't you thank me."
! pay(80,'Wages, for the pans')
@ last kitchen.out
! goto('town','d_kitchen')
@ last kitchen.hob
# Hob Tarn
"Did they throw you down the stairs?" says Hob. He puts a bowl in front of you, either way.
@ last kitchen.pip
# Pip
"Dad never did a list," says Pip. "He did a *speech*."
@ last kitchen.eat1
# The long table
"I did mine in a week," says the whaler. "I went round at a run. I had to go back and do the whole lot again, slower."
@ last kitchen.chair
# The chair
There are two that nobody sits in, now. One's got a hat on it.
@ last town.peg
# Peg Ottery
"Thirty-one credits, and a pie," says Peg Ottery, before you can say a word. "I've had it written down." You've got nine. You put it on the counter. She looks at it. "Twenty-two," says Peg. And she gives you a pie. "And *two* pies," she says.
@ last town.ned
# Ned, from Halcyon
"We miss him," says Ned. "He used to do a voice." He hasn't got the hat on. He's holding on to the edge of the stall. "I did tell him," says Ned. "I said, it's twice as quick. It's on the *label*."
@ last town.queue
# The line
There's a gap in it. They're leaving one for him.
@ last town.nan
# Nan
"Sixty-one days," says Nan. "He'll be playing with the nurses." There's a letter in front of her. She's written on it, *Please Forward.* It's come back.
@ last town.merrow
# Merrow
"Twelve," says Merrow. You tell her about the horn: who blew it, and who didn't. It takes about as long as it takes her to light a lamp. She goes on up the ladder. She lights it. She comes back down.

"I knew that," says Merrow. "I wanted to see if you'd get round to it."

// ------------------------------------------------------------ Wim
@ bump town.ada goal=wim8
! goto('pells')
@ last town.ada
! goto('pells')
@ last pells.out
! goto('town','ada')
@ last pells.sh
# The shelves
There's nothing on them but dust. He's dusted it into lines.
@ last pells.gap
# The wall
A clean square. It's a bit less clean than it was.
@ bump pells.wim goal=wim8 once
# Wim Pell
He's behind the counter. He's standing on a box. He's thirteen now, and he looks about forty. He's doing the accounts in capitals.

"We're closed," says Wim.
# Wim Pell
He doesn't look up. He's been told that he's not to run away from people. He's gripping the pencil so hard that his knuckles have gone white.

Cor's on his stool. He's awake. He stops whittling.
? Wim Pell
*Without the because,* said Hob.
- "I took her drops. I put water in the bottle. It wasn't your coat." => wim_told, honesty+8, people+5
- "I'm sorry about everything, Wim." => wim_vague, honesty-3
# Wim Pell {if=wim_vague}
"What everything?" says Wim. He's looked up. He's got his mother's eyes. "You've got to say what. Miss Fenn says it doesn't count if you don't say what."

And so you've got to say what. It was Mrs. Hall. You'd told him that you would put it in her hand. You took it. You put water in the bottle.
# Wim Pell
He's gone perfectly still.

"I didn't keep it too warm," says Wim.

"No."

"I've got a *thermometer*," says Wim. "I got it with the stove money. I've been keeping them all in a sock." He's talking very fast. "I go and see her. I've been taking her flowers. I've been telling her that I was *sorry*-"
# Wim Pell
He comes round the counter. He kicks you. It's a good one, on the shin, and then he gets you with his fists, both of them, all over the front of your coat, like somebody trying to get in at a door. He's yelling. There aren't any words in it.

You stand there. Cor's half up off his stool. You shake your head at him.

It goes on for quite a while. And then he's not hitting you, he's holding on. He's howling into your third button. He's put it down. You can feel him put it down. He's been carrying it for eight months, and he's *twelve*, he's thirteen, he comes up to about here.
# Wim Pell
"I don't forgive you," says Wim, when he can.

"No," you say.

"I don't *ever*."

"No."

He wipes his nose along his whole arm. "You've got to tell *him*, now," says Wim. "Mr. Hall. He gave me a *quarter*." And he goes back behind the counter, and he gets up on his box. He picks up his pencil. He's still shaking. But he's holding it like somebody who's thirteen.
! val('people',2), flag('peace_wim'), goal('hall8')
@ bump pells.cor goal=hall8 once
# Cor Pell
"I got up four times," says Cor Pell.

"Five," you say.

He thinks about it. "Was it five?" He goes back to his whittling. It's a whale, or it's a potato. "I've not touched it since," says Cor. "I thought that I'd sooner be awake for the next one." He blows off the dust. "You bring back my wife," he says. "You're going to all those places. You go to that Brightwater, and you bring back my wife. And we'll see."
@ last pells.cor
# Cor Pell
"She'd have that window cleaned," says Cor.
@ last pells.wim
# Wim Pell
"We're *closed*," says Wim.

// ------------------------------------------------------------ Mr. Hall
@ bump town.hallsdoor goal=hall8
! goto('nine')
@ last town.hallsdoor
# Number nine
There's a light on.
@ last nine.out
! goto('town','hallsdoor')
@ last nine.bed
# The bed
He's made it with both pillows.
@ last nine.night
# A lamp
He keeps it lit. He's got a second one ready beside it, in case.
@ bump nine.mrhall goal=hall8 once
# Mr. Hall
He's eighty if he's a day. He has a blanket over his knees, and he's mending a net that nobody's going to use. "Come in, come in," says Mr. Hall. "You're the one who came and read to her. The boy told me. You sat with her."

You tell him no.
# Mr. Hall
You tell him. It's only four sentences. You say them to his hands.

They stop, about halfway through the second one. They don't start again.

"She wrote to me that it was lovely," says Mr. Hall. "She had the boy put it down. It's the last one that I've got. *The captain came, and it was lovely.*" He's looking at you, with great attention, as you'd look at weather. "I've had that in my hat."
? Mr. Hall
The lamp ticks.
- Stay, and say nothing => hall_stay, people+4
- "What can I do?" => hall_do, people+3
- "I'll go." => hall_go, people+1
# Mr. Hall {if=hall_stay}
You stay there. He doesn't say anything, for so long that you think he's forgotten you. You can hear the whole street going by.

"Forty-four years," says Mr. Hall. "And I was home for eleven of them. I've been sat here, working it out. I kept thinking, I ought to have been there." He picks up his net. His hands won't do it. "I don't want to have somebody to blame instead," he says. "I'd got *used* to it."
# Mr. Hall {if=hall_do}
"Do?" says Mr. Hall. He really thinks about it. He's a practical man. "You might fix that step," he says. "She was always on at me about that step."

It takes you an hour. He doesn't watch. When you've finished, he comes, and he tries it with his foot. He stands on it. "She'd have liked that," says Mr. Hall, and his face just goes.
# Mr. Hall {if=hall_go}
"Yes," says Mr. Hall. "I think that you'd better." But when you've got to the door, he says, "Watch the step."
# Mr. Hall
"Don't come back here," says Mr. Hall. He's not angry. He's only asking. "I might get to like you. I don't think that I could stand it."
! flag('peace_hall'), goal('ship8')
> The rest of them | They are a good way off. You are going to need a boat
@ last nine.mrhall
# Mr. Hall
He has the letter out of his hat. He's reading it again, with the other thing in it now.

// ------------------------------------------------------------ the boat
@ bump hall.dag goal=ship8 once
# Dag
"A *boat*?" says Dag. "Who'd lend *you* a boat?" And there's a silence, and she and Rill look at each other.

"She'd not," says Rill.

"She might," says Dag. "It's Sunday. She'll be in the shed."
! goal('boat8')
@ last hall.dag
# Dag and Rill
"Twelve whales," says Rill. "That's not a season. That's a *funeral*."
@ last hall.marrack
# The long table
It's empty, and everybody walks round it.
@ last hall.bones
# The jaw
There's still that place next to it, scrubbed clean.
@ last hall.fire
# The fire
Somebody shifts up. It's only an inch.
@ last locks.mae
# The harbor clerk
"Sundries," says the harbor clerk.
@ bump locks.marrack goal=boat8 once
# Captain Marrack
It's in the net shed, under a tarpaulin. She comes here on Sundays. Everybody knows, and nobody says it.

She's in her sweater, with a pot of varnish. And there's a boat. It's a small one, clinker-built, and blue. Every plank of her's been broken, and every plank's been mended. You can see all the scars. PATIENCE, it says on the bow.

"They brought her up in the spring," says Captain Marrack. "Nineteen years ago. She was in four hundred pieces. I had nothing else on."
# Captain Marrack
"I know what you want," she says. "I know what you are. I've watched you slither in and out of this town for a year. I've never had a drop of that in me, and I've got no patience with them that-" She stops. She looks at what it says on the bow. "He'd have lent it to you," says Captain Marrack. She says it as if it were the worst thing about him. "He'd have lent it to anyone."
? Captain Marrack
She goes on varnishing. It's had about forty coats.
- "I'll bring her back." => mk_back
- "Why do you come here?" => mk_why, honesty+2
- "I don't know how to do this, either." => mk_either, honesty+4, people+2
# Captain Marrack {if=mk_back}
"That's what he said," says Captain Marrack.
# Captain Marrack {if=mk_why}
"Because it's Sunday," says Captain Marrack. The brush goes up, and it comes back. "I can't stop," she says. She sounds surprised. She dips the brush.
# Captain Marrack {if=mk_either}
"Do what?" says Captain Marrack.

"Stop," you say. And for a moment there isn't a pane of glass between you. And she picks up a rag, and she wipes it off.
# Captain Marrack
"There's a price," she says. "I've got one more voyage in me. I'm going down for the white one when the ice goes out. I'm short of a captain who isn't afraid to be down there." Her eyes are like two nails. "When I send for you, you'll come. You don't argue. You don't ask me *why*."

You say yes. You'd have said yes to anything. You remember that about yourself, and it's a moment too late.
! dict(t='ship',id='patience',quiet=True), gone('marrack',floor='locks'), val('chores',0,how='set'), goal('list')
> The Patience | She is yours, until she is sent for. Mars, Venus, Earth, Ceres, Ganymede
@ bump locks.boat goal=list
! sp('enceladus')
@ bump locks.boat goal=boat8
# The Patience
She's tied up, and her varnish is still wet. You'd better ask the captain first.
@ last locks.boat
# The Patience
She's small, and she's very well made, and she leaks a little, by the feet.
@ land enceladus goal=list
! goto('locks','boat')
@ land enceladus goal=home8 once
! goto('locks','boat'), goal('lorne8',ifFlag='mitten_gone'), goal('sool8',ifNot='mitten_gone')
# The locks
The harbor clerk's crossed out *sundries*. She's written *paid*. You ask her who by.

"I forget," says the harbor clerk.
@ bump town.d_flats goal=sool8
! goto('soolroom','out')
'''+''.join(STAR.format(w=w,f=f) for w,f in(('mars','yard'),('venus','row'),('ganymede','hospital'),('earth','lane'),('ceres','bar')))+r'''
// ------------------------------------------------------------ Mars
@ enter yard once
# Mars
It's a yard full of dead ships, in a red wind. There's a tin office on stilts. Somebody's singing in it, loudly, and not well.

It was in the good season. You were bringing oil up to Saturn. There was a voice on the radio. *Any ship. Any ship. This is the Magpie. We've lost heat.* You were eleven hours away, and you'd a meeting. You turned it down. You'd only turned it down, so that you could hear yourself think.
@ last yard.wreck
# Half of a ship
MAG, it says.
@ last yard.wreck2
# The other half
PIE. There's a mark on the inside of the hatch. It's the shape of two people, sitting very close together. The frost took the paint off everywhere else.
@ last yard.photo
# A photograph
It's two people in front of a ship, squinting. They've got their arms round each other's necks. She's got two fingers up behind his head. KES + ME + MAG.
@ bump yard.tamsin goal=list once
# Tamsin Roe
"Buying or selling?" says Tamsin Roe. She has a red face, and a big voice. She's got three fingers on one hand, and two on the other.

You say who you are. You say where you were, on the ninth of October. You say that you heard her. You say, "I turned it down."
# Tamsin Roe
She stares at you. Her mouth's a bit open.

And she starts to laugh.
# Tamsin Roe
It isn't a nice laugh, and it isn't a nasty one. She has to hold on to the desk. "Oh, you poor old thing," says Tamsin Roe. "Did you come all this way? Did you think that it was *you*?" She's wiping her eyes with the hand that's got two on it. "There were *nine ships*. I had them all on the board! I had a good long time to look at them! There was a cruise liner, love. It had a *band* on."
# Tamsin Roe
"I cursed every one of you," she says. "By name. I did it alphabetically. I'd never heard of you. I've never thought of you from that day to this." She's stopped laughing, quite suddenly, as though someone had turned off a faucet. "Kes lasted until the Tuesday," says Tamsin Roe. "He'd given me his gloves."
? Tamsin Roe
You'd thought about this for a month. You'd lain awake. You'd been the one who killed them.
- "I still turned it down." => tam_still, honesty+4, people+3
- "Nine isn't any better." => tam_nine, people+3
- "What was he like?" => tam_kes, people+4
# Tamsin Roe {if=tam_still}
"Yes," says Tamsin Roe. She looks at you properly. "You did, too. Well, you can have your ninth. I'd not want to do you out of it."
# Tamsin Roe {if=tam_nine}
"No," says Tamsin Roe. "No, it's a good deal worse. I can't even *hate* anybody. I've got nowhere to put it down."
# Tamsin Roe {if=tam_kes}
Nobody's asked her that. You can see it. They always ask about the fingers. "He hummed," says Tamsin Roe. "It drove me up the wall. He hummed until the Monday."
! sound('alarm')
# Tamsin Roe
Something hits the tin wall, *spang*. "Oh, what *now*," says Tamsin Roe. She's got a rifle out from under the desk before you've finished ducking. She holds it in a way that she's had to work out for herself. "Claim-jumpers," she says. "They think I'm two people short of a crew. Are you any use?"
! goal('mars2'), spawn('m1','Claim-jumpers, over the fence','trooper','marksman','trooper','enforcer',allies=['tamsin']), spawn('m2','Claim-jumpers, in the Magpie','trooper','trooper','marksman',allies=['tamsin'])
@ win yard.m1 not=mb once
! flag('ma')
> The rest are by the wreck | They have got the Magpie's door off
@ win yard.m2 not=ma once
! flag('mb')
> The rest are by the fence | They have got a cart
@ win yard.m1 if=mb once
! goal('mars3'), heal
@ win yard.m2 if=ma once
! goal('mars3'), heal
@ bump yard.tamsin goal=mars3 once
# Tamsin Roe
"Well, you can come again," says Tamsin Roe. She's sitting on the step of the office, loading. "I thought you were going to cry on me. They do, you know. I've had two of the others. One of them wanted me to *hit* him."
# Tamsin Roe
"I'll tell you what you can do," she says. "You can leave the damn thing *on*. That's all. You go about with the radio on, for the rest of your life, and if somebody calls, you pick it up. You don't have to do it for me. I'll not know." She holds out her hand, and you shake what there is of it. "I'll know," says Tamsin Roe.
! flag('peace_tamsin'), VISIT('v_yard','Tamsin Roe')
# The boat {if=parted}
There's somebody sitting on the bollard by the Patience, with a bag. They've been there since before the shooting started. They've got red dust all down one side.

"I was working in the next yard," says {next}. "I heard somebody in there telling the truth. I thought, that can't be right." {next} picks up the bag. "You did it badly," says {next}. "But you did *do* it."
! back(ifFlag='parted'), sp('mars')
@ last yard.tamsin
# Tamsin Roe
"Nine," says Tamsin Roe, and chuckles.

// ------------------------------------------------------------ Venus
@ enter row once
# Venus
It's a row of little houses, hung on the edge of a cloud. Everything's gold. There's washing out. Somebody's baking. You've got a hat in one hand, and a bag in the other. You'd thought that it would be raining.

Somewhere up over your head there's somebody whistling. They've got a gap in their teeth.
@ last row.pail
# A small fountain
There are wishes in it. They're mostly buttons.
@ last row.swing goal=venus2
# The swing
It's still moving.
@ last row.swing
# The swing
He told you about it. He said that he'd put it up himself. It's crooked.
@ last row.post goal=venus2
# The mailbox
There's an apple core on the ground, and it's still white. She's only just gone. The whistling's nearer. It's over the wall.
@ last row.post
# A mailbox
There's a worn place on the step next to it. It's about the size of a child.
@ bump row.sabe goal=list once
# Sabe Lund
She's mending a shirt, behind a stall. She's small, and straight, and she's got pins in her mouth. She sees the hat.

She takes the pins out, one at a time, and sticks them in the cushion. She lines them up.

"We went to the boat," says Sabe Lund.
# Sabe Lund
You tell her. You tell her about the bench, and what was in his hand. You say that he had his ticket in his pocket. And you tell her about the shoe. That wasn't on the list. You've found that they come along by themselves, now. They've heard that the door's open.

She listens to it all. She goes on sewing.
? Sabe Lund
"Was he by himself?" says Sabe Lund.
- "Yes. At the end, he was." => sabe_yes, honesty+5
- "Nobody could have known." => sabe_known
- "He'd put his good collar on." => sabe_collar, people+2
# Sabe Lund
"I threw him out," says Sabe Lund. "I want you to know that. I'm not going to have you go round thinking that he just *left*. He sold her bed. She was *in* it." She bites off the thread. She's got very bright eyes. "And do you know, I've been so angry with that man, for four years. And then there were nineteen letters. I had to sit down. I laughed till I was ill. I'd got the bed all made up." She puts her hand down flat on the shirt. "I'd got the *bed* made up," she says.
# Sabe Lund
It's his shirt. You'd only just seen it. It's got a green card pinned to the collar. It's the other half of a ticket.

"You can't tell her," says Sabe. "I've told her that he missed the boat." And then she listens. The whistling's stopped. "Oh, go on, then," says Sabe Lund. "*You* do it. I've not got it in me. You do it, you were his *friend*."
! goal('venus2')
@ last row.sabe
# Sabe Lund
She's taking in the shirt. She's making it smaller.
@ bump row.mirrin goal=venus2 once
# Mirrin Lund
She's up on the wall, with her legs over the edge, and about forty miles of cloud beneath her boots. She's ten. She has his mouth.

"He didn't miss the boat," says Mirrin. "He'd have written a joke about it."
# Mirrin Lund
You get up beside her. It's a long way down. You put the hat between you.

You've thought about how to say it, all the way here, and what you'd thought of was a great many words.

"No," you say. "He died, Mirrin. He had thirty days, and he was coming home. And then he had one more, and it was too strong."
# Mirrin Lund
She doesn't cry. She nods, several times, like somebody who's been given the answer to a sum, and it's the one that they'd got.

"Was it a *bad* joke?" she asks you. "The one about me? He did one where I was a turnip."

"You gave it a nine," you say.

"It was only an eight," says Mirrin. "I was being nice." And then she does. She puts her whole face into the hat.
# Mirrin Lund
You sit there. You haven't got anything that'll help. You don't look for it. There's only the two of you, and it goes on hurting, and you stay where you are. That's the whole trick of it. You wish that somebody'd told you.
# Mirrin Lund
After a good long while, a voice says, out of the hat, "What did he write? The man on the rock?"

"He wouldn't tell me," you say. "He said that he was saving it for you."

She comes up. She's got ink on her nose. She's frowning. You see it arrive. It starts at the eyebrows. And it's *him*, it's him all over, he's sitting right there on the wall.

"Oh!" says Mirrin Lund. "Oh, that's *terrible*. That's the worst one that he ever did!"
? Mirrin Lund
She's laughing. She's got tears running into her ears.
- "What is it?" => mir_what, people+2
- "Is it a ten?" => mir_ten, people+2
- Give her the book about the flea => mir_flea, people+3
# Mirrin Lund {if=mir_what}
"I'm not *telling* you," says Mirrin. "You've got to do it at the right time. He was always doing it at the wrong time."
# Mirrin Lund {if=mir_ten}
She thinks about it, for a long time. She wants to be fair. "I'll have to see how it goes down," says Mirrin.
# Mirrin Lund {if=mir_flea}
She holds it in both hands. THE FLEA. It's tied up with string, and it weighs nothing. She unties it. She reads the first page, with her lips moving.

"It's got *spelling* in it," says Mirrin. She puts it inside her coat. "I'll have to finish it," she says.
# Mirrin Lund
"Is the thing that killed him still in the shop?" says Mirrin.

You say that it is.

"Well," says Mirrin Lund. "Somebody ought to *do* something." {pic=mirrin}
! flag('peace_mirrin'), val('people',3), flag('gave_flea'), VISIT('v_row','Mirrin Lund'), sp('venus')
@ last row.mirrin
# Mirrin Lund
She's whistling it right through. She does the verses in the wrong order.

// ------------------------------------------------------------ Ganymede
@ enter hospital once
# Ganymede
It's a field hospital: six huts and a flag. The war that it was put up for was over a long time ago. Nobody ever came to take it down, and people went on getting hurt.

You carried for them once. It was a favor. It was on the way. There was a cold box, with a red cross on it, and there were eleven glasses of a clean, plain painkiller in there. There was nobody about. You'd thought, *they'll have more.*
@ last hospital.beds
# A bed
He's looking at the ceiling. He's counting something up there.
@ last hospital.pat
# A man on a bench
"Is it my turn?" he says.
@ last hospital.june
# June
"Watch your back," says June. She's got a tray, and four buckets, and a pencil behind each ear. "If you're a visitor, sit down. If you're not, pick something up."
@ last hospital.down
# The elevator
It goes down to the stores. There's a smell of wet coats coming up.
@ bump hospital.voss goal=list once
# Dr. Voss
She's a Jovian, about six foot six, and she's sewing somebody up. She doesn't stop. "Talk," says Dr. Voss.

You talk. You say the date. You say, eleven glasses.

Her hands don't so much as pause. She ties off. She cuts. She washes, right up to the elbows, and she dries each of her fingers. And then she takes down a book.
# Dr. Voss
"Fourteenth of August," reads Dr. Voss. "Leg. Male. Thirty-one. He was awake. Fifteenth of August. Leg. Male. Nineteen." She turns over. "He was awake. Fifteenth. Hand, crushed, female, *eight*." She's got a voice like a door being closed, again and again. "She was awake," says Dr. Voss. "We sang. There were five of us holding her, and we sang."

She reads you all eleven.
? Dr. Voss
She shuts the book. She's looking down at you. She'd like to know what you thought that you were going to get.
- Say nothing => voss_nothing, people+2
- "What do you need?" => voss_need, people+4
- "I can't ever put that right." => voss_right, honesty+4
# Dr. Voss {if=voss_nothing}
"Good," says Dr. Voss. "I've not got time to make you feel better."
# Dr. Voss {if=voss_need}
"*Hands*," says Dr. Voss.
# Dr. Voss {if=voss_right}
"No," says Dr. Voss. "You can't. That's not what it's *for*." She throws you an apron.
# Dr. Voss
"There's a cold box in the lower store," she says. "Somebody's in there. They came in last night. They're after the same as you were." She's already bending over the next one. "I've a boy on the table at four. I'd like him to be asleep," says Dr. Voss. "I'd go down there myself, but I'd kill them."
! goal('gany2')
@ bump hospital.down goal=gany2
! goto('stores')
@ enter stores once
# The stores
It's dark. They've had all the shelves over. There's glass everywhere. They didn't even look at most of it. You know just how they went round. You could draw a map.
@ last stores.up
! goto('hospital','down')
@ last stores.r1
# Ice
The pipe's gone. They never turned it off.
@ bump stores.boy not=met_boy once
# A boy
He's sitting behind a cabinet, with his arms round his knees. He's eighteen or so. He's dropped his crowbar. He's got a blue glass in his hand, and it's empty. NO. 2.

"I didn't *touch* anybody," says the boy. "I only held the lamp."
? A boy
He's shaking. He's got one shoe on. He looks up at you, with the lamp behind you, and he can't see your face. He thinks that you're somebody.
- "I did this. This same room." => boy_same, honesty+6, people+3
- "Go home." => boy_go
- "There's a kitchen, on Enceladus. The door's green." => boy_door, people+4
# A boy {if=boy_same}
"You *never*," says the boy.

"Eleven glasses," you say. "In August."

He takes that in. He's looking at your apron. "And they let you back *in*?" says the boy.
# A boy {if=boy_go}
"I can't," says the boy. "I sold it."
# A boy {if=boy_door}
"What've I got to do?" says the boy.

"Breakfast," you tell him.
! flag('met_boy')
@ last stores.boy
# A boy
He's got his forehead on his knees. He's breathing. In, when it gets big.
@ bump stores.box goal=gany2 once
# A cold box
It's got a red cross on it. You know the catch. Your thumb goes straight to it.

They didn't get it open. They're all in there, in their rows. It isn't blue. It's the clean, plain kind. But it'd do. It would take the corners off. You've got one of them in your hand. It's so cold that it's stuck to your fingers.

There'd be nineteen, and nobody would ever count.
? A cold box
There's a boy on the table at four o'clock.
- Put it back, and shut the lid, and carry it up => box_carry, people+3
- Shout up the shaft for June to come and take it => box_june, honesty+4, people+4
# A cold box {if=box_june}
"I don't trust myself with it!" you shout. It echoes all the way up. It's the most embarrassing thing that you've ever said.

"*Right you are!*" shouts June. And there she is, with all her pencils. She takes the other handle. She doesn't make anything of it. She's known a good many surgeons.
! goal('gany3'), sound('pick'), goto('hospital','down')
@ last stores.box
# A cold box
Twenty. It's empty now.
@ bump hospital.voss goal=gany3 once
# Dr. Voss
She opens the lid. She counts. She looks at you, and she counts again.

"Twenty," says Dr. Voss. She very nearly has an expression.
# Dr. Voss
You hold the lamp for her, until ten at night. The boy on the table's called Anselm, and he's asleep. She's humming. It's the one that they'd sung.

"That's Number Two," says Dr. Voss, when she's washing. She's picked up the glass that the boy had dropped. She's holding it to the light. "I've had nine of them in here this month. They come in blue, with their hats on. I took one apart. It isn't oil. It's the same stuff, but it's *early*. It's been taken from something very young. It's so pure that it'd stop a horse."
# Dr. Voss
"They make it at Brightwater," she says. "I wrote to them. I thought that it must be a mistake. It's a *hospital*. I sent them four people who were trying to get off it, in the spring. They take ninety days." She's folding her towel, in half, and in half again. "I've never had a letter from one of them," says Dr. Voss. "I've just never liked to ask myself why not."
! flag('peace_voss'), flag('voss_proof'), VISIT('v_hospital','Dr. Voss')
# The boat {if=parted}
Somebody's leaning on the rail, next to the Patience. They've an apron on. It's got blood down it.

"I've been here since October," says {next}. "I came to give her a hand. I was the one who found that the box was short." {next} doesn't look at you. "I knew that it was you. I never told her. I've been waiting to see if you'd come and say."

It's a while before either of you can think of anything.

"She'd have liked you to stay," says {next}. "She said that you were *adequate*."
! back(ifFlag='parted')
# The Patience
You're an hour out when there's a shadow over the glass. It's a smart white cutter, with a wave on the side. It's been waiting for you behind the moon.

"*Captain,*" says the radio. It's got lovely manners. "*I believe that the doctor gave you a little blue bottle. We'd be so glad to have it back.*"

It's on. You've left it on. You might've known.
! dict(t='shipfight',ship='raider-saturnian',title='The Good Night',mend=True), sp('ganymede')
@ last hospital.voss
# Dr. Voss
"Hands," says Dr. Voss.

// ------------------------------------------------------------ Earth
@ enter lane once
# Earth
It's raining.

You'd forgotten that it did it by itself. You stand there, in a lane, with your face up. It smells of earth. There are leaves, and every one of them's being hit, and it goes on, and on, and nobody has to turn it off.

It's a small white house, with a blue front door.
@ last lane.rose
# Roses
They've been tied up with string. It's very neat. It's all been done with one hand, and teeth.
@ last lane.rose2
# Roses
Yellow ones.
@ bump lane.ruth goal=list once
# Ruth Ashby
She's got Bryn's chin. She's got flour on her hands. She looks at you, standing on her mat, in the rain, with a hat that isn't yours in your hand, and a bit of paper.

"I know who you are," says Ruth Ashby. "She's drawn you."
? Ruth Ashby
You've said it to the mirror. You've said it to the kettle. You've said it all the way from Mars.
- "I was asleep on watch. Your daughter lost her arm because of it." => ruth_said, honesty+6, people+2
- "I came to say that I'm sorry." => ruth_sorry
# Ruth Ashby {if=ruth_sorry}
"For what?" says Ruth Ashby. She's really asking. "I'd like to hear you say it. I've said it often enough."

You say it. It takes two goes.
# Ruth Ashby
"She wakes up at half past five," says Ruth Ashby. "Every morning. She gets up, and she goes round the house, and looks at the ceilings. She's not twenty until June." Her voice doesn't shake at all. "She wrote me a letter about you every week. I used to read them out at the shop. I had you down as a sort of *saint*. I used to say a prayer for you."
# Ruth Ashby
"I expect that it's all part of your getting better," says Ruth Ashby. "I expect somebody's told you that you've got to. Well, I'm very glad for you. I hope that it helps." She's taken hold of the edge of the door. "You don't get to have it from me," she says. "I want you to go away from my house, and never come back to it. I'll be wanting that when I'm ninety."

She closes the door. She doesn't slam it. You hear her put the chain on.
# The lane
She's right. That's what you'd like to explain to somebody. You stand there, with the rain running down your neck. There isn't any *but*. You look at the door for a bit. It's a good door. It's doing just what a door's for.

*They might throw you down the stairs,* said Hob. He never said that they'd be wrong.
! goal('earth2')
@ last lane.ruth
# A blue front door
No.
@ last lane.bryn goal=list
# A field
There's somebody over there, by a plane. You haven't been to the house yet.
@ bump lane.bryn goal=earth2 once
# Bryn
It's a grass field, and a shed. There's a little yellow plane with its nose up. There's somebody washing it. She's got her hair cut short, and one sleeve pinned up. She has the bucket hooked over her elbow, and she's doing the tail.

She's seen you. She saw you get out of the boat. She dips the sponge.

"Did Mom do the chain?" says Bryn.
# Bryn
"They let me wash them," she says. "For lessons. He says there's a man in Peru who does it with his *feet*." She isn't smiling. She isn't not. She's different. It takes you a moment: she doesn't put a question mark on the end of things. "I can go up," says Bryn. "I can go round. I can't land. My hand goes out for the throttle. It's still *there*. It hurts where it isn't."
? Bryn
There's one thing that you've come here to say, and it isn't the one that she's expecting.
- "You did hear something. In the tunnel. It was Elke." => told_bryn, honesty+12, people+6
- "I was asleep, and I'd sold the ear, and I knew about the drills." => told_half, honesty+5, people+2
# Bryn {if=told_half}
"I know," says Bryn. "I worked all that out. I had a lot of time." She's wringing out the sponge. It's hard, with one. She's got it between her knees. "Is that it?" says Bryn. She's watching you. She's got that small line between her eyes. "Is that all of them?"

You could stop there. It would be so *easy* to stop there.

And you find that you can't. It's already halfway out. It's like trying to shut a door on the sea. "You did hear something," you say. "In the tunnel."
! flag('told_bryn'), val('people',3), val('honesty',6)
# Bryn
The sponge goes in the bucket.

"She was singing," you say. "I heard her, too. I told you that it was an echo. I told you to go, because if you'd known, you would have gone back in there. I let you think that you'd imagined it. And then I let you think so for a *year*."
# Bryn
She doesn't move, for so long that a bird comes down on the wing.

"I thought that I was going mad," says Bryn. "I used to say it, over and over. In the clinic. I asked *everyone*. They gave me a pill." She's breathing as if she'd been running. "It wasn't the arm," says Bryn. "You idiot. It was never the *arm*. I could have- The arm was an *accident*. You looked at me, and you told me I hadn't heard what I'd heard. I've not been able to believe my own *ears* since."
# Bryn
She throws the bucket. It's a good throw. It gets you in the chest.

"I can't land," shouts Bryn, "because I don't know if I can trust what I *see*!"

And it stops. You both of you hear it. It goes right across the field, and it comes back off the trees.

"Oh," says Bryn. {pic=brynfield}
# Bryn
You're soaked. There's a sponge on your foot. She's got her hand over her mouth, and her shoulders are shaking, and you don't know which it is. You don't think that she knows, either.

"I was right," says Bryn. It's very small. "I heard her. I was *right*."

"You were right about all of it," you say. "You were always good at math."
# Bryn
"I want you to go away," says Bryn. She wipes her face on her shoulder. "Not like Mom. I don't mean for ever. I just- I mean *now*. I've got to go up. I want to try something." She's already got one boot on the wing.

You're halfway to the lane when you hear the engine. You don't look back. You stand behind a hedge, like a thief, with your fingers in your ears, and you count.

She bounces it twice. But she's down. You hear her, all the way from there. She's screaming like a kettle.
! gone('bryn'), flag('peace_bryn'), VISIT('v_lane','Bryn'), sp('earth')
@ last lane.bryn
# A yellow plane
She's gone round again.
! gone('bryn')

// ------------------------------------------------------------ Ceres
@ enter bar once
# Ceres
*Ostrander,* it says. *Ceres. ???*

You did it. You know that you did. You wrote it down the first night, before you'd even got to Bryn's mother, and you've no idea what it is. You've been over it, and over it. There's a bar. There's a lot of smoke. There's somebody with a nice face.
@ last bar.keep
# Behind the bar
"Ostrander?" says the barkeep. "He's always here. He *lives* here. He had a farm." She looks at you again. "You were here last winter," she says. "You bought the whole house a drink. You were *lovely*."
@ last bar.mach
# Bottles
There's a shelf of blue, at the end. It's between the gin and the matches.
@ last bar.strandx
# A man in the back
"I'm writing a memoir," he tells you. He's been asleep on it.
@ bump bar.ost goal=list once
# Ostrander
He's a young Uranian, with a nice face that's been left out in the rain. He's playing patience with half of a pack. His coat's done up with string. And he sees you. It's like someone putting a lamp on.

"It's *you*!" says Ostrander. He's up. He's shaking your hand, with both of his. "I've told everybody about you! It's the captain! It's the one I *told* you about!"
# Ostrander
"I've got you on a list," you say. "I did something to you. I'm sorry. I can't remember what it was."

He goes on smiling. It's just that there's no longer anyone behind it.

"Can't you?" says Ostrander.
? Ostrander
He sits down again, quite slowly. He squares up the cards.
- "No. Tell me." => ost_tell, honesty+4
- "I was using. There's a lot that I don't-" => ost_using, honesty+1
# Ostrander {if=ost_using}
"Oh, I *know*," says Ostrander. "I know you were."
# Ostrander
"I'll play you for it," he says. He's shuffling. He drops some. "No, I will. I don't like to just *say* it. I've told that story such a lot of times, and it's always been the best night of my life. You win, and I'll tell you what you did."
! goal('ceres2'), dict(t='poker',title='The Last Chance but One',at='ost',names=['Ostrander','Big Meg','Tully'],stakes=['10','25'])
# Ostrander
It doesn't matter who won. He's put his cards down. He's forgotten what was in them.

"It was my birthday," says Ostrander. "I'd just sold my first crop. I didn't know a soul. I was sat over there, and I'd a bad tooth. And *you* came in. And you were so kind. You asked me my *name*." He's got it all by heart. "You said, you can't have toothache on your birthday. And you got it out of your pocket, and you said, just until it's mended. You held it up to the light for me. You said, here. Have one of mine."
# Ostrander
You've gone cold, from the feet up.

There it is. It's got the whole room round it: the smoke, and the coats. It's got your own voice in it, as warm as a hand. You hadn't wanted anything from him. That's why it wasn't anywhere that you'd looked. You had been looking in among the things that you were ashamed of.

It was the nicest thing that you did all year.
# Ostrander
"It was *wonderful*," says Ostrander. "It was just like you said." He's turned out his pocket, to look for a handkerchief, and there's a little blue glass in it, and another one. There are five or six. "I've not got the farm," he says. "But I still tell people."
? Ostrander
Somewhere, Dr. Sool is putting down his pen. *I don't like watching people be brave, when they don't have to be.*
- "I gave you that. I did this to you." => ost_did, honesty+8, people+4
- "There's a kitchen, on Enceladus. I'll take you there now." => ost_kitchen, people+5
# Ostrander {if=ost_did}
"No, no," says Ostrander. He's upset for you. He's patting your sleeve. "No, you mustn't. You were the only one who was ever *nice*."
# Ostrander {if=ost_kitchen}
"That's so *like* you," says Ostrander. His eyes have filled up. "I'd love to. I will. I'll come on Monday."
# Ostrander
You write it down for him. You write it on the back of the list, and tear it off. *Hob's. Underlight. Green door. It isn't locked.* You put it in his top pocket, and you do up the button.

"On *Monday*," says Ostrander.

There are two large friends of his, at the bar, who've been listening. They don't like to see a good customer upset.
! fight('Two friends of his','brawler','brawler','brawler',fists=True,allies=[]), heal
# The bar
You sit on the step, outside, with a lump on your head. You had thought that you were the one who'd been bitten. It hadn't crossed your mind that you were walking about with teeth.
! flag('peace_ost'), VISIT('v_bar','Ostrander')
# The boat {if=parted}
"You've got blood on your collar," says somebody.

It's {next}. They're sitting in the stern of the Patience, with a hamper, as though you'd arranged to meet there. "I've been following you for two worlds," says {next}. "You've got the radio on. You keep on talking to yourself."

They hold out a clean handkerchief. You take it.

"I'm not here because you're sorry," says {next}. "Anybody can be sorry. I'm here because you went back for the one that you couldn't remember."
! back(ifFlag='parted'), sp('ceres')
@ last bar.ost
# Ostrander
"Here's the one I told you about!" says Ostrander.

// ------------------------------------------------------------ home
@ bump hall.lorne goal=lorne8 once
# Lorne
"I wondered when," says Lorne. He puts down his hand. He takes a cigar box out of his coat. He's been carrying it about with him for four months.

"I've come to buy it back," you tell him. You've got what's left of your wages in your hand.

"It's not for sale," says Lorne. "I told you that when I bought it." And he opens your hand, and he puts it in. It's very small, and it's red. "I've done a lot of business in my life," he says. "I've never had anything *look* at me before."
! flag('has_mitten'), goal('sool8')
@ last hall.lorne
# Lorne
"Boots," says Lorne. He hasn't got his heart in it.
@ last soolroom.out
! goto('town','d_flats')
@ last soolroom.things
# A shelf
You don't touch anything.
@ bump soolroom.sool goal=sool8 once
# Dr. Sool
It's your old room. It's got your old table in it. He's taken out the bed, to make space for the papers. They're all over the walls: tides, and air, and a plan of the tunnels, with a little red cross, and a circle round the cross, and a circle round that.

"Captain!" says Dr. Sool. He's moving a pile of books, so that you can sit. He hasn't got any glass in one side of his spectacles. "I was just thinking about you. I think that I've *got* it, you know. I think it was the pump. It makes a sort of a-"

"Emeric," you say. You've never called him that.
# Dr. Sool {if=mitten_kept}
You put it on the table. You've had it inside your shirt since the winter.

He looks at it. He feels in his own pocket, and then in the other.
# Dr. Sool {if=has_mitten}
You put it on the table.

He looks at it. He feels in his own pocket, and then in the other.
# Dr. Sool
*You say it without the because.*

"It wasn't the pump," you say. "It was Elke. I heard her. She was alive, and she was singing, and I had the beam on my back. I knew that she was there. I told Bryn that it was an echo. I told you that I hadn't heard anything. You asked me four times."
# Dr. Sool
It's so quiet that you can hear the faucet.

He's still got a book in his hand. He looks at it. He puts it down, very carefully, on top of the others, and he lines up the edge.

"What was she singing?" says Dr. Sool.
? Dr. Sool
You'd been ready for anything else.
- Sing it => sang_it, people+6, honesty+6
- "The one about the eel." => told_eel, people+3, honesty+4
# Dr. Sool {if=told_eel}
"How does it go?" says Dr. Sool.
# Dr. Sool
So you sing it. You can't sing. You've got a voice like a gate. You do the first verse, and he's shut his eyes. You do the second. He's moving his lips. He's got his hand out, in front of him, a little way above the floor, just about as high as you'd hold it if there were somebody walking next to you.

You do all seven. You do the party. You do the bit at the end.

*And he never got his legs, O, but he went there all the same.*
# Dr. Sool
"She always went flat on the *legs*," says Dr. Sool.

"Yes," you say. "She did."
# Dr. Sool
He sits down. You see him do it. It goes all the way through him. He's been on his feet for a year and a half, and he sits down.

"Thank you," says Dr. Sool. He's got the mitten in both of his hands. He isn't looking at you. He's always had such lovely manners. "I'd like you to leave me alone, now, if you don't mind. I don't think that I can be polite to you."
! flag('told_sool'), flag('peace_sool'), val('people',3)
# The stairs
You get as far as the landing. You sit on the top step for a good long time.

He's not making any noise. And after a while there's a light going along under the door. He's taking the papers down. You can hear the pins, going into a saucer, one by one. {pic=soolroom}
# The stairs
It doesn't feel better. You'd thought that it might. It feels like having put down something heavy, and finding that it had been holding your arm on.

But it's *quiet*. You sit there on the step, and you listen for her. And there's nobody there. She's gone home.
! card('She never sang to you again. You missed her.',button='Go on'), habit(more=52), goto('kitchen','out')
# Hob Tarn
"Well?" says Hob. He's waited up.

You take out the list. It's in four pieces. There isn't a name on it that hasn't got a line through. And there's one more bit of paper, in with the rest. It's a blue label, and there's some very small writing on it.

"Brightwater," you say. "Old Ivo's in there. So's Ada Pell. They take ninety days. Hob, did you ever in your life meet anybody who came *back*?"
# Hob Tarn
He doesn't answer. He's looking at the two of you, {you, and everybody who's come in behind you,|you, and your reflection in the window,} dripping on his clean floor. He goes and gets the big pan.

"You'll want something hot," says Hob.
! act('act9')
''')
streets(a,dict(d_kitchen='kitchen',d_hall='hall',d_locks='locks'),closed=dict(d_clinic="There's a new brass plate. It's shut for lunch. It's always shut for lunch.",d_flats="There's a light on, in your old window."))
ACT=a
