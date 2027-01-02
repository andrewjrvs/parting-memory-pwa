from places import *
from act11 import F10
def END(t_,x,f=None):return [dict(t='card',text=x,button='Go on',**({'ifFlag':f} if f else {})),dict(t='end',title=t_,text='The Long Way Up is over. The Hush button is still there. It is not glowing.' if t_!='Day one' else 'The Long Way Up is over, and it starts again in the morning.',**({'ifFlag':f} if f else {}))]
F11=F10+['apron','pip_truth','g_coal','sool_need','key_me','pan_say','ned_do','ned_dead','chose_hob','looked_hob','hob_here','hob_shove','pip_told','held_door']
a=Act('act12','Act Twelve: The Long Way Up',start=dict(floor='walk12'),attacks=False,system='sol',bodies=[ENC],begin=dict(flags=F11,values=dict(people=225,honesty=140,anger=1,chores=0),credits=200,level=11,habit=dict(n=22,day=120)),
  foeLooks=dict(trooper=dict(who='guard',called='A Halcyon diver'),marksman=dict(who='guardf',called='A Halcyon diver'),enforcer=dict(who='bigguard',called='A Halcyon diver')))
a.goal(('rope12','Talk to Hob, about the rope'),('pool12','Go to the diving frame, when you are ready'),('light12','There is a light down here. It is yellow. Go and see'),('wren12','Look round the Wren'),('bell12','Find Halcyon\'s bell'),('auld12','There is somebody in there'),('calf12','It is in the pool. It is not moving'),('flask12','There is some left'),('leave12','Go back to the rope'),
  ('climb','Go up'),('year','There is somebody on the step'),('year2','There is a light under the door'))
WW=[dict(at=[30,26],up=-6,size=3.2,ring=5,speed=.1,color='#ffffff'),dict(at=[26,30],up=-9,size=1.3,ring=12,speed=.25),dict(at=[36,30],up=-8,size=1.1,ring=13,speed=-.2,color='#bff0e0'),dict(at=[20,28],up=-12,size=1.5,ring=9,speed=.18,color='#ffe0a0')]
w=a.floor('walk12','The sea walk','underlight',44,20,height=6,whales=WW,dark={});w.room('walk',3,5,36,10,'.');w.view_edge(4,15,34,2);w.door(5,4,'town',way('The town'));w.start('walk',3,4,1)
w.at('walk',28,6,'frame',sc('gantry','The diving frame. They have brought it up from the locks',use='Put on the helmet'));w.at('walk',24,4,'hob',who('hob',doing='sit'),d=3);w.at('walk',26,2,'pip',who('pip',doing='read'),d=2);w.at('walk',20,2,'cor',who('cor',doing='work'));w.at('walk',18,2,'ada',who('ada',doing='work'));w.at('walk',15,5,'folk',body('neptunian','m',4,'talk',p('jovian','f',4),p('terran','m',5)));w.at('walk',12,2,'marrack',who('marrack',doing='stand'),d=2);w.at('walk',22,7,'sool',who('sool',doing='stand'),d=0);w.at('walk',9,6,'merrow',who('merrow'));w.at('walk',31,3,'dag',who('dag',doing='work'));w.at('walk',31,7,'bryn',mark());w.at('walk',16,7,'skarn',who('skarn',doing='carry'));w.at('walk',12,7,'folk2',body('uranian','f',2,'talk',p('terran','f',1),p('neptunian','m',2)))
b=ice(a,'bottom','The bottom of the Deep',52,30,dict(land=(2,12,7,7),field=(12,9,12,13),hull=(15,2,8,4),fall=(14,24,9,4),gap=(28,11,8,9),bell=(40,8,10,13)),[(9,14,3,3),(17,6,3,3),(17,22,3,2),(24,13,4,4),(36,13,4,4)],('land',1,3,1),view='abyss',height=10,fps=True,dark={},whales=[])
b.w_('land',3,'rope',sc('rope','The rope',use='Go up'));b.n('hull',4,'hatch',sc('hatch','The Wren. Her light is on',use='Go in'));b.at('field',3,4,'r1',sc('rocks','Rock'));b.at('field',8,9,'r2',sc('rocks','Rock'));b.at('fall',4,1,'ice',sc('crystals','Ice, blue, a great heap of it. It has come down from above',use='Look'));b.at('gap',3,4,'divers',mark());b.at('bell',5,5,'bell',sc('bell',"Halcyon's bell. It is as big as a church",use='Go in'));b.at('gap',5,1,'ribs',sc('heap','A lot of small boots. Somebody has thrown them down here',art='boots'))
r=wren(a,'wren12','The Wren, on the bottom',quay=('bottom','hatch'),dark={},fps=True,outside=SNOW,whales=[dict(at=[40,6],up=2,size=1.5,ring=10,speed=.3,color='#dfeef4')]);r.at('bridge',1,0,'chair',sc('chair',"The captain's chair",art='captain',use='Sit down'),d=1);r.at('bridge',2,1,'helm',sc('helm','The wheel'),d=3);r.s_('bunks',0,'boot',sc('boot','One boot'))
h=a.floor('inbell','Inside the bell','ward',24,18,height=7,dark={});h.room('in',3,3,17,11);h.door(11,14,'out',way('The water'));h.start('in',8,9,0);h.at('in',13,3,'auld',who('auld',doing='sit'),d=3);h.at('in',6,4,'pool',sc('pool','The pool',use='Kneel down'));h.at('in',9,1,'flask',sc('bottle','A glass jar, about as big as a bucket',art='jar',use='Look'));h.n('in',[2,3],'pipes',sc('station','Dials'));h.n('in',[13,14],'bunk',sc('bunks','A camp bed, made very tight'));h.w_('in',7,'hooks',sc('crates','Eleven tail cards, in a box'))
q=ice(a,'step12',"The step",16,12,dict(st=(2,3,11,6)),[],('st',8,4,3),view='underlight',height=5,whales=WW);q.door(6,2,'door',way('A green door, with a light under it'));q.at('st',2,2,'who',mark());q.w_('st',3,'bins',sc('bins','The trash cans'));q.e('st',3,'bench',sc('seat','A bench'));q.n('st',8,'lamp',sc('board','A list, in a frame',art='names'))
q.at('st',2,1,'soolx',who('sool',doing='sit'),d=2)
for i,n in((13,'The step, the other side of it'),(14,'The step, going by')):
    z=ice(a,'step%d'%i,n,16,12,dict(st=(2,3,11,6)),[],('st',8,4,3),view='underlight',height=5,whales=WW,**(dict(dark={}) if i==13 else {}));z.door(6,2,'door',way('A green door, with a light under it'));z.w_('st',3,'bins',sc('bins','The trash cans'));z.e('st',3,'bench',sc('seat','A bench. NED FALLOW, LAMPLIGHTER'))
    if i==14:z.at('st',2,1,'mk',who('marrack',doing='sit'),d=2)
e=kitchen(a,id='kitchen12',name="Hob's kitchen, a year later");e.at('main',6,2,'hob',who('hob',doing='work'),d=2);e.at('main',9,2,'pip',who('pip',doing='read'),d=2);e.at('scullery',2,2,'skarn',who('skarn',doing='work'),d=0);e.at('main',11,7,'ada',who('ada','cafe','cor','wim'));e.at('main',5,6,'mar',who('marrack',doing='sit'),d=1);e.at('main',12,3,'mir',who('mirrin',doing='read'),d=3);e.at('main',2,7,'ivo',who('ivo','cafe','nan'));e.n('main',1,'book',sc('shelves','Books. There is a new one'))
a.script(r'''
@ start
! goal('rope12')
# The sea walk
There isn't a rope in Underlight that's nine hundred fathoms long. So they're making one.

They've been at it since the bell. There's whale line, and there's washing line. There's the good manila off the Resolute. There's the tenor rope, out of the chapel, and the cord from the schoolroom blinds. There are three hundred people, sitting all down the edge of the ice with their legs hanging over, and not one of them's got hands that are properly steady yet. They're tying knots.

And there she is, just underneath them, as white as a bone. She's lying quite still. She's listening.
@ last walk12.town
# The town
It's empty. They're all out here.
@ last walk12.merrow
# Merrow
"It's stopped for longer that time," says Merrow. "It did eleven, and then it stopped. *Go* on, if you're going."
@ last walk12.cor
# Cor Pell
ROPE, TIN, ODDMENTS. He's brought all of it. He takes each of the knots, as it comes to him, and puts it over his knee, and tries to break it. He's broken nine. He hands them back. He doesn't say a word about it.
@ last walk12.ada
# Ada Pell
She's whipping the ends with bead thread. Red, and blue, and green. "So that you'll know how far you've got," says Ada. "I did one for every ten. It gave me something to *do* with it."
@ last walk12.folk
# On the edge
There's the big whaler, and the one he'd carried, and the old schoolmaster. They've got their shoulders together. They're on the same bit of rope, and they're arguing about it.

"Granny," says the schoolmaster.

"It's a *reef*," says the whaler.
@ last walk12.folk2
# On the edge
"I don't know you," says the tall Uranian. "I nearly got on that streetcar." She pulls a knot tight with her teeth. "So," she says.
@ last walk12.skarn
# Skarn
"Don't look at me like that," says Skarn. She's got a hundredweight of chain over her shoulder. "I'm only doing it for the *potatoes*."
@ last walk12.dag
# Dag
"I said I wouldn't bang on it," says Dag. She's polishing your helmet with her sleeve. She's been polishing the same place for some time.
@ bump walk12.marrack not=mk12
# Captain Marrack
She's at the edge, by herself. She's got a knife in her hand. A.M. She's splicing. She's very quick.

"I'd like to have gone," says Captain Marrack. "I've not got the lungs." She doesn't look round. "You'll see him," she says. "He went down just there, by the shelf. They never found- He'd have been wearing a blue one. I knitted it." She holds the splice up to the light. She tests it, and she tests it again. "You don't have to *say* anything to him," says Captain Marrack. "I'd only like you to go by."
! flag('mk12')
@ last walk12.marrack
# Captain Marrack
"That'll hold," says Captain Marrack.
@ bump walk12.sool not=sl12
# Dr. Sool
He isn't tying anything. He's standing with his hands in his pockets. He's been up for eight days. His eyes look like something that somebody's left out.

"It's the pressure," says Dr. Sool. "On the way up. You're to stop where the rope's marked. If you don't stop, it comes out in the blood, like a bottle of pop. You can't hurry it. It doesn't matter how much you want to." He takes something out of his vest. He's got the one red mitten on his palm. "That ice went down," says Dr. Sool. "When it went. I always wondered where it had gone *to*."
# Dr. Sool {if=key_sool}
There's the key, too. He's been keeping it in the same pocket. He looks at it as if he wasn't sure what it was. "There are nineteen bottles left," he says. "Or it may be eighteen." And he smiles at you, rather quickly, and he puts it away.
# Dr. Sool {not=key_sool}
"There are nineteen bottles left, in the pantry," he says. "I said that I'd see to them. I said that I'd pour them out." He smiles at you, rather quickly. It isn't like him. You think about it, for a moment. And somebody calls you.
! flag('sl12')
@ last walk12.sool
# Dr. Sool
"Slowly," says Dr. Sool.
@ last walk12.pip
# Pip
She's got the list. It's got a hundred and sixty knots on it, and who did each of them. "So that I'll know who to *shout* at," says Pip.
@ step walk12.bryn if=peace_bryn once
# Bryn
She's got one end of it round her waist, and the other round the frame. She's doing math on the ice with a bit of chalk.

"It's four minutes at six hundred," says Bryn, "and nine at four. And it's twenty-two at two-fifty." She doesn't look up. "I checked it three times. I did it the other way round as well. I'm *right*."

"I know you are," you say.

Her chalk stops. It's a very small thing. She's got her back to you. "Well, don't die, then," says Bryn.
@ bump walk12.hob goal=rope12 once
# Hob Tarn
He's in a chair. They've carried it out. It's that one. He's got two blankets on, and a bucket, and he's as gray as putty. It's his third day. You know what that's like.

They've put the end of the rope down beside him. He's looking at it as if it was a snake.

"Not me," says Hob. "You're not to ask me. You can't. You've got *three hundred* of them, look."
? Hob Tarn
He's right. You've got three hundred of them. Any one of them would do.
- "I've got three hundred. I want you on the front." => hr_front, people+3
- "You held it. Forty-one minutes. You never blinked." => hr_held, people+2, honesty+2
- "You don't have to. Come and sit by it." => hr_sit, people+2
# Hob Tarn {if=hr_front}
"I'll drop you," says Hob.

"Then there'll be somebody behind you," you say. "That's the whole idea. That's what we've been getting *wrong*."
# Hob Tarn {if=hr_held}
"I'd not had any, then," says Hob.

"You hadn't had any for nineteen years," you say. "And you'd got up that morning, and you didn't have any then, either. It's the same hands."
# Hob Tarn {if=hr_sit}
He thinks about it. "I could *sit* by it," says Hob. He puts out one foot, in a sock. He puts it on the rope, quite gently, as you'd put your foot on a dog.
# Hob Tarn
He picks it up. He can't close his fingers. They're jumping about all over the place. And Pip puts down her list. She gets in next to him, on the chair, and puts both her hands over one of his. And there's somebody's hand comes over the back of the chair, and takes hold as well, just above. It's as thin as a bird's foot.

Hob doesn't look round. He's gone absolutely still.

"I'm not doing it for *you*," says Captain Marrack. {pic=rope12}
! goal('pool12'), val('people',2)
@ last walk12.hob
# Hob Tarn
"Three pulls," says Hob.
@ last walk12.frame goal=rope12
# The diving frame
Not without somebody on the other end.
@ bump walk12.frame goal=pool12 once
# The helmet
Brass hat. Lead boots. Dag does up the bolts. She's got a telephone wire, and she's wound it all down the rope, and there's a little tin trumpet by your ear. She doesn't bang on it.

You look round, through the little window. You want to have it to take with you. There's three hundred people. They're sick, and they're ugly, and they haven't washed. They've got hold of a clothesline.

It's a hundred and twenty days since you knocked on a door. And you think that you'd never in your life been so frightened, and you hadn't ever had so much to be frightened *for*.
# The helmet
"Say if it talks to you," says Hob, in the trumpet. He's trying to keep his teeth still. "You tell us what it says. We'll tell it to shove off."
! part(quiet=True), flag('gone_down'), game('dive','Down','Swing round the ice. If you sink too fast, it hurts your ears.','tilt=1, mode=down, deep=900, dark=1, white=1, lines=One bead. Two|She is coming down with you. She is keeping just out of the lamp|That is where the cage was|That is the shelf that he went down by|The telephone has gone quiet|Nobody has ever been this far|You can hear your own blood|It is singing')
! card('There is a kind of dark that has never been anything else.',button='Put your foot down'), goto('bottom','rope'), goal('light12')

// ------------------------------------------------------------ the bottom
@ enter bottom once
# The bottom of the Deep
It's soft. Your boots go in up to the ankle. It's snow. It's been falling down here, out of the dark, very slowly, since before there was anyone. It's everything that ever died up there.

You can't hear the town. You can't hear Hob. There's only you, and the thing that you've been hearing since you were at six hundred. It isn't the calf. You *know* what it is. It knows you. It's pleased that you could come.

And there's a light. It's only small. It's yellow.
@ last bottom.rope goal=light12
# The rope
It's still there. There's a tremble in it. That's him.
@ last bottom.rope goal=bell12
# The rope
You haven't got what you came for.
@ last bottom.r1
# Rock
There's a mug on it. It's standing the right way up.
@ last bottom.r2
# Rock
It's a drowned tree. You can't think how.
@ last bottom.ribs
# Boots
They're all small. They're all left ones. It takes you a moment. They're what floats away from a diver, when they get him out of the suit in a hurry. It's nineteen years of somebody else doing the going down.
@ bump bottom.ice once
# Ice
It's blue, and it's clear right through. It's the roof of the tunnels, and it's the wall. It came down here when it went, and it never melted.

You don't want to look. You hold your lamp up, and you look.

There's nobody there. There's only ice. You go all the way round it. You go round it twice, with your glove on it, saying her name, in a brass hat, at the bottom of the sea.
# Ice
And there's something red.

It's about as deep in as your hand is wide. It's on the end of a bit of string. It's got its thumb stuck out, as if it wanted a lift. You chip it out with the handle of your knife. It takes you a quarter of an hour. You talk to it the whole time. You tell it about the mayor of the seaside.

It weighs nothing at all. You put it in your glove, against your hand, where it's warm. {pic=mitten}
! flag('other_mitten'), val('people',2), sound('pick')
@ last bottom.ice
# Ice
You say, "Good night, Elke."
@ bump bottom.hatch goal=light12
! goto('wren12','out'), goal('wren12')
# The Wren
She's sitting upright. She's got snow all along her rail. She came down nine hundred fathoms with her light on, and she's had it on ever since. There isn't a soul to see it. She's been leaving it on for you.
@ last bottom.hatch
! goto('wren12','out')
@ last wren12.bunks
# Your bunk
It's been made. You never made it. That was Bryn, on the last night. She'd have done it while you were on watch.
@ last wren12.galley
# The galley stove
There's the pot, still tied on. There's something in it. You don't look.
@ last wren12.boot
# One boot
It's Bryn's. It's the left.
@ last wren12.helm
# The wheel
You put your hands on it. Ten and two.
@ last wren12.radio
# The radio
It's dead. You say it anyhow. "Underlight harbor, this is the Wren."
@ bump wren12.map not=got_card
# A chart, and a postcard
There's a small arrow on the picture of Enceladus. HERE??, it says. Two question marks.

And there's the beach. It's gone soft, but it's all there: the sea, and a striped umbrella. You take it down. There's writing on the back. You'd never turned it over. You'd looked at that card every single day for a year, and it had never once come into your head to turn it over.

*If found please return to Bryn. She is a PILOT (soon).*
! flag('got_card'), sound('pick')
@ last wren12.map
# A chart
HERE??
@ bump wren12.chair goal=wren12 once
# The captain's chair
You've come all this way. You might as well.

You sit down in it. It gives the same creak. There are the spoons, hanging all along the ladder on their bit of string, and they're moving, ever so slightly, though there isn't any wind. This is where you were. You were sitting just here, with your eyes wide open.
# The captain's chair
You wait for it to say something. You've been so afraid of this chair. You've dreamed about it. You'd thought that there'd be something here to find, in the dark, with its back to you: whatever it was that did it.

There's nobody in it. There's a dent. It's just about your size.

You had thought that it was a monster. It was only somebody who was tired.
? The captain's chair
It's four in the morning, by the clock. It's always going to be.
- "I forgive you," you say, to the dent => ch_forgive, people+2
- "I don't forgive you. Get up. Come on, anyway." => ch_getup, honesty+4, people+1
- Ring the spoons => ch_spoons, people+1
# The captain's chair {if=ch_forgive}
It sounds very stupid, in a helmet. You try it again. It's a bit better.
# The captain's chair {if=ch_getup}
And you get up. It's quite simple, when it comes down to it. It always was. It's only that there had to be somebody on the other end.
# The captain's chair {if=ch_spoons}
*Ting.* All the way along, from one end to the other. *Ting, ting, ting.* You should've heard them. Anybody would've heard them. And it comes back to you, out of the dark, a good way off. It's the same four notes. It's very small, and it's very high up.

It's answering.
! goal('bell12'), flag('sat12')
> Halcyon's bell | You can hear it from here. It is singing to the spoons
@ last wren12.chair
# The captain's chair
You've done that.
@ bump bottom.bell goal=bell12 once
! fight('Three who work down here','trooper','marksman','enforcer',allies=[]), heal
# Halcyon's bell
They don't want to fight, much. One of them's just sat down in the snow. He's nineteen or so. He's holding his hose, where it's come off, with his thumb in it.

You screw it back on for him. You point up. You do it three times, until he's got it. "There's soup!" you shout, through two lots of brass, and he can't possibly have heard you. He nods, as if he had.
! goto('inbell','out'), goal('auld12')
# Inside the bell
You come up through the floor, and you take off the helmet.

It's warm. It's very bright, and very clean, with a little humming noise. You could hear a pin drop.

And you stop, with the water running off you. It's in the *air*. You're breathing it.
@ early bottom.bell before=bell12
# Halcyon's bell
It's all lit up, like a shop, and it's humming. There are three of them outside it, with hoses, looking the other way. You'll have to go past them. You've got something else to see to first.
@ last bottom.bell
! goto('inbell','out')
@ last inbell.out goal=leave12
! goto('bottom','bell')
@ last inbell.out
# The water
It's black, and it's cold. You'd much rather stay in here. That's exactly what's wrong with it.
@ last inbell.pipes
# Dials
They're all at zero.
@ last inbell.bunk
# A camp bed
There's a photograph on the pillow. It's a girl, with her arms up over her head, and one leg stuck out behind. She's laughing. She's about to fall over.
@ last inbell.hooks
# Eleven cards
She'd written out the twelfth.

// ------------------------------------------------------------ Auld
@ bump inbell.auld goal=auld12 once
# Director Auld
She's sitting on a stool, in her gray skirt, with her shoes off. She's put them side by side. She's got her hands in her lap. She looks up, and she gives you the sweetest smile.

Her eyes are as black as the sea.

"Oh, it's *you*," says Vesna Auld. "Oh, I'm so glad. You never *said*."
# Director Auld
"Somebody had to test it," she says. "I couldn't give it to Lis, without. I've never touched it. Did you know that? Twenty years. I used to look at you all, and I'd think, what on earth can it *be*?" She's looking at her own hands. She's turning them over. "She fell off a wall," says Vesna Auld. "I'd told her that she could. I was on the telephone. I've heard it every day since. It's a sort of little crack. And do you know, it's *stopped*?" The tears are running right down into her smile. "You should have told me that it was *kind*," says Vesna Auld.
? Director Auld
You'd had a speech. You've had it for a year. And there's nobody here to make it to. There's just one more of them, with her shoes off.
- "I know. I know it is." => a12_know, people+3
- "How much did you have?" => a12_much, people+2
- "Thirty-one people, Vesna." => a12_count, honesty+3, anger+1
# Director Auld {if=a12_know}
You get down in front of her. You take hold of her hands. They're the same as everyone's. "It's kind for about an hour," you tell her. "And then it sends you the bill."

"But I've got ever such a *lot*," says Vesna Auld.
# Director Auld {if=a12_much}
"Just the one," says Vesna Auld. And then she thinks. And she looks so puzzled. "Just the one each time," she says.
# Director Auld {if=a12_count}
"Yes," says Vesna Auld. She nods. She's quite interested. She says it over, as though it was a telephone number. You could say all of their names to her. You could shout them. It'd go in, and it'd float there, and it wouldn't ever touch the sides. It's the cruelest thing that you've ever seen. You used to *be* that.
! goal('calf12')
> The pool | It is not moving
@ last inbell.auld
# Director Auld
"It's so *quiet*," says Vesna Auld.
@ bump inbell.pool goal=calf12 once
# The pool
It's lying on the bottom, on its side.

It's gone gray. All its lamps are out, except for the first. That goes on, and it waits. You count. You get to nineteen, and it goes on again. There's a tube, taped on behind its fin. It's all run out of there, every drop. It's all gone into that jar.

They'd taken the whole of it. They took it all at once. They'd dropped it off the edge.

It's in its second week of life, and it's in withdrawal.
# The pool
It opens its eye. It's got no idea what you are. It looks at you, and looks at you. It shakes.

*A little less each day,* you think. *And the others stay close.*

You're going to have to give it some. You're going to have to take the lid off that jar, and put your hand in, and measure it out, drop by drop. It's the strongest that there has ever been in the world. And you'll have to do it slowly, and there's not one single soul here who's watching.
> The jar | It is as big as a bucket, and it is lit up like a window
! goal('flask12')
@ last inbell.pool
# The pool
It's watching your hands.
@ last inbell.flask goal=auld12
# A glass jar
You look at it. You look straight away.
@ last inbell.flask goal=calf12
# A glass jar
See to the little one first.
@ bump inbell.flask goal=flask12 once
# A glass jar
You take off the lid.

*Hello,* it says.

It isn't a voice. It never was. It's every time that anyone was ever pleased to see you. It's the best night of your life, with the light going across the ceiling. Your back stops. You hadn't even touched it. Your back just *stops*, like someone putting down a suitcase. And you remember Teo, and it's only nice. You remember a hill, in Ohio. You can't remember what it was that you'd been so upset about.
# A glass jar
"They can't hear you," says Vesna Auld dreamily. "The wire only goes as far as the door."

She's right. It's quite quiet, in the trumpet. You could have one. You could have it, and you could save the calf as well. You'd do it *better*. You'd have steady hands. And you could go up, and they'd all be so happy. And they'd never know. Nobody in the whole world, ever, would know, except for you.

You dip in the spoon. It's one of the Wren's.
! game('breathe','Drop by drop','Breathe with the light. One drop each time. They are not for you.','breaths=8, shake=5, lines=One. Its second lamp comes on|Two. It has got hold of your thumb|You would like one. You would like one more than you would like to live|Four|It was made for somebody who has just been born and is afraid of the dark|Six. She wants to give it. She turns her head|Seven|That is enough. It will cry')
# Drop by drop
It's got six of its lamps lit.

It wants more. It butts at your hand. It starts to cry, and it's dreadful, it's like a wire going through you. There's a whole bucket of it there. You *could*.

And you put the spoon down. You turn your head away. You stay just where you are, with your arm in the water up to the shoulder, and it holds on to your thumb with its whole mouth, and it cries itself out.

You can see why it took a mother.
? A glass jar
The jar's still three parts full. It lights up the whole of the roof. The lid's in your other hand.
- Drink it => took_it
- Tip it out, all of it, into the sea => poured, people+3, honesty+4
- "Hob," you say. "Hob. It's talking to me." => said12, people+6, honesty+8
# A glass jar {if=took_it}
You didn't decide. They'll ask you about that, afterward, and it's the truth, and it's no use to anybody. There wasn't a moment. There was only the jar, and then it was lighter.

It's so much *better* than you remembered.

You stand there, a hundred and twenty days old. You love everyone. You've got your arms open. You love that poor woman on her stool. You can hear a tiny voice, in a tin trumpet, a long way off. It's saying your name. It's been saying it for some time.
# A glass jar {if=poured}
It goes down through the floor, like a sunrise going the wrong way. You have to hold on to the edge. Everything that you've got goes after it. You hear yourself make a noise. You didn't know that a person could make that.

It lights up the whole of the bottom of the sea. You can see the Wren. You can see for *miles*. And it thins out, and it's only gold, and then it's only water.
# A glass jar {if=said12}
It isn't loud. You've got the trumpet in your hand. You've walked right over to the door with it, and you've left the jar behind you with its lid off, and you can feel it looking at the back of your neck. "I want it," you say. "It's right *here*. There's nobody watching. I don't think that I can-"

There's nothing. It hisses.

"*I'm here,*" says Hob. He's got his teeth together. He's sick as a dog. You can hear the bucket. "*Same here, love,*" says Hob. "*I'd have the whole lot. I'd have the* jar*. What's it saying?*"

"It says that nobody would know."

"*Well, that's buggered* that*, then,*" says Hob. "*There's three hundred of us listening.*"
# A glass jar {if=said12}
You laugh. It comes up out of your boots. You're crying, and your nose is running, and you go back over there, still laughing, with the trumpet on the end of its wire, and you put your foot against the jar, and you push it in the sea. They hear it go. You hold up the trumpet for them. It lights up everything for miles.

They *cheer*. You can hear it coming down nine hundred fathoms of washing line.
! habit(take=True,ifFlag='took_it'), flag('slipped',ifFlag='took_it')
# The pool
There's a shadow comes across the floor. It's white.

She's come right up underneath. She can't get in. She's too big for the door. She's put her one good eye up against the hole. And the calf goes as stiff as a poker. It puts on every lamp it's got.

You cut the tape. You get both your arms in under it. It's about as heavy as a grown man, and it's slippery, and it hits you in the face with its tail. And you tip it in.
# The white one
You've never heard it before. You had only ever heard her calling. You'd thought that it was sad because that was how it went.

It's got a second half. {pic=calfhome}
! val('people',2), sound('win'), goal('leave12')
> The way out | There is still Vesna Auld
@ last inbell.flask
# A glass jar
It isn't there.
@ bump bottom.rope goal=leave12 once
# The rope
You've got your hand on it. You look back.

There's the bell, all lit up, and there's a gray shape in the window of it, sitting on a stool, with her shoes off. There's air in there for about a day. She won't come up. She doesn't know that there's an up. She's got no one on a rope.

There's a big wheel, on the outside, next to your shoulder. It says FLOOD.
? Vesna Auld
Thirty-one, in the one week. Three hundred and eleven, before that. And Teo Lund. And eleven little ones, on hooks.
- Go back, and get her => got_auld, people+5
- Leave her there => left_auld, anger+1
- Turn the wheel => broke_bell, anger+4, people-25
# Vesna Auld {if=got_auld}
She comes along like a lamb. You have to put her shoes on for her. You've got one spare hat. You do the bolts up yourself. And she holds on to your belt, with both hands, like somebody on the back of a bicycle.

"Where are we going?" says Vesna Auld.

"It's a kitchen," you tell her. "It's horrible. You'll hate it."
# Vesna Auld {if=left_auld}
You don't do anything to her. You've got that to hold on to. You just don't do anything. You walk back to the rope, and you don't turn round again. You've known for some while that that's a thing you can do to someone, as well.

You tell them, when you get up. You tell them straight off, and somebody goes down for her. It's two days. They get there. She never speaks again.
# Vesna Auld {if=broke_bell}
It's stiff. It takes the whole of your weight.

She doesn't even stop smiling. She looks at it coming up round her ankles. She lifts up her feet, like a girl on a beach.

It's over quite quickly. And you're still holding on to the wheel. You'd thought that there'd be something. You had thought that it would be like putting something down. You stand there, and you wait for it. It's so *cold*. You feel wonderfully awake.
! goal('climb')
# The rope
Three pulls.

And there's nothing. There's nothing. And there's a *heave*.
@ last bottom.rope
# The rope
Not yet.

// ------------------------------------------------------------ up, the good way
@ bump bottom.rope goal=climb once
! flag('dark12',ifFlag='took_it'), flag('dark12',ifFlag='broke_bell'), flag('no_many',ifValue={'people':['none','few','some']}), flag('no_many',ifValue={'honesty':['low','medium']}), flag('clear12',ifNot='dark12'), flag('c_bryn',ifFlag='peace_bryn',ifNot='dark12'), flag('c_sool',ifFlag='other_mitten',ifNot='dark12'), flag('c_mir',ifFlag='peace_mirrin',ifNot='dark12'), flag('no_mir',ifFlag='clear12',ifNot='peace_mirrin'), flag('c_crew',ifFlag='parted',ifNot='dark12'), flag('end_white',ifFlag='broke_bell',ifNot='took_it'), flag('end_many',ifFlag='clear12',ifNot='no_many'), flag('end_short',ifFlag='clear12',ifNot='end_many')
# Nine hundred {if=clear12}
It's a long way up.

Going down, there'd been something pulling. There's nothing pulling now. There's a clothesline, and there's a red bead, and there's a blue one. You put the one hand over the other. Your back's on fire. It hurts so *much*, and you've got another eight hundred and ninety-nine.

"*That's one,*" says Hob, in the trumpet.
# Six hundred {if=clear12}
"*That's far enough,*" says Hob. "*Four minutes. Hang there.*"

You hang there. There's nothing above you, and there's nothing underneath. It's the sort of place where you'd generally have started to think.

"*Don't you start thinking,*" says Hob. "*I can hear you. Tell me what you had for your breakfast.*"

"Toast," you say.

"*What was on it?*" says Hob. And he goes on like that. He wants to know about the butter. It isn't anything. It's only four minutes. It's only that it's four minutes that you hadn't got to do by yourself. And it comes to you that he's shaking so hard that he can barely hold the trumpet, and that he's asking because he needs somebody to tell him about the toast.
# Four hundred {if=c_bryn}
"*Nine minutes,*" says somebody else.

It's Bryn. You hear her settle herself. She's sniffing. It's cold up there.

"I've got your postcard," you say.

The line hums. "*I* know *where I left it,*" says Bryn. And then, "*Is she all right? The Wren?*"

"She's got her light on."

"*I did that,*" says Bryn. "*I went back for it. I thought, if they come back, and it's dark.*" She stops. "*I've got a boat,*" says Bryn. It comes out in a rush. "*I've put the money down. She's horrible. She's got a hole in. I'm going to do the mail. And I thought that I might want a deckhand. It's only sweeping. It wouldn't be for ages.*" There's a good long crackle. "*You'd have to* ask *me,*" says Bryn.
# Four hundred {if=c_bryn}
You're hanging by your hands, in the pitch dark, at four hundred fathoms.

"Could I fly her?" you say.

And there's a silence. You can hear it dawn on her. You can hear it all the way down.

"*Soon,*" says Bryn. {pic=soon}
# Two hundred and fifty {if=c_sool}
"*Twenty-two minutes,*" says Dr. Sool. He sounds a little thick. "*I make it twenty-two.*"

You can't think how you ought to say it. "I've got the other one," you tell him. "It was in the ice. It's in my glove. It's keeping quite warm."

You'd thought that the wire had gone. You wait. You count beads.

And then he starts. He hasn't much of a voice. He's very exact about it. There was an eel, and it wanted some legs. He does the cobbler, and he does the mayor of the seaside. You come in at the second verse, out of tune, inside of a brass hat. And there's another one, and there's a whole line of them. There's three hundred people, sitting on the edge of the ice. They all know it. They've all known it since they were five.

*And he never got his legs, O.* It goes down past you, and it goes on down.
# A hundred and twenty {if=c_mir}
"*Is this on?*" says somebody grumpy. "*Hello? They've put me through. It's Mirrin. Are you the one who's down the* hole*?*"

You say that you are.

"*I worked it out,*" says Mirrin Lund. "*I said that I wouldn't tell you. But Pip says that you're just* hanging *there. So. There's a diver. He's down at the bottom, in the whole suit, with the boots. And he looks up, and there's a man sitting on a rock with nothing on. He's just in his undershirt. And the diver gets out his slate, and he writes, HOW ARE YOU DOING THIS WITHOUT A SUIT? And the man holds out his hand for the chalk.*"

"And what does he write?" you say. You find that you're holding your breath.

"*He writes,*" says Mirrin, "*I'M DROWNING, YOU BIG LUMP.*"
# A hundred and twenty {if=c_mir}
It's very quiet.

And it gets you somewhere under the ribs. You think of a man in an alley, in his shirt, being so funny. He'd told it to you eleven times. He'd got all the way up to the end, every single time, and there'd been a bell, or a streetcar, or else you'd had somewhere that you had to be. He'd had his hand held out for the chalk.

And you laugh. You can't help it. You laugh until your boots ring. You're howling. You've fogged up the whole of the window. It's the best joke that you ever heard in your life.

"*I've given it ten,*" says Mirrin. Her voice goes, right at the end. "*I should have given it ten.*" {pic=joke}
# A hundred and twenty {if=no_mir}
There's nobody on the wire. It's only breathing. So you think about a joke.

There's a diver, and there's a man on a rock, in his undershirt. HOW ARE YOU DOING THIS WITHOUT A SUIT? And the man puts out his hand for the chalk. You never did get the end of it. He'd told you eleven times, and you had always had somewhere to be. You're hanging there, at a hundred and twenty, with your hand held out. And you look at it. You look at your own hand.

*I'm drowning,* he writes. *I'm drowning, you big lump.*

Oh, Teo, you think. Oh, you poor funny man. You'd been holding it up to us the whole time.
# Forty {if=c_crew}
"*Hold on,*" says {next}. "*We've got you. Don't try and help. You're terrible at it. Just hold on.*"
! game('dive','Up','Not too fast. Hold still where the rope is marked.','tilt=1, mode=up, deep=240, white=1, stops=170/6|100/7|40/8, who=The whalers|The school|Everybody, lines=A green bead|There is light up there|It hurts. You can feel all of it|There are so many hands',ifFlag='end_many')
! game('dive','Up','Not too fast. Hold still where the rope is marked.','tilt=1, mode=up, deep=240, white=1, stops=170/7|100/8|40/9, who=Hob||Hob, lines=A green bead|It has gone slack|You will have to do this bit by yourself|It is a short rope. It is a rope',ifFlag='end_short')
# The top {if=end_many}
There's ice, and there's light behind it.

There are hands. They come down through the hole, dozens of them. They've all got knots printed on them, and blood. They've got hold of you by the boots, and the hat, and the hair. You come out of there like a calf being born. You're lying on your back on the ice, and there's three hundred faces, upside down, and nobody says anything at all.

And Hob's there. He's on his hands and knees. He's still got the rope wound twice round his fist, and a small girl hanging on to the end of it. He undoes your window.

"Does it still hurt?" says Hob.

You think about it. You do him the courtesy of thinking. It hurts in your back, and your arm. It hurts where Teo was. It hurts all the way down to the bottom of the sea.

"Yes," you say.

"*That's* it," says Hob Tarn. He's crying all over your helmet. "That's it. That's how you can tell." {pic=manyhands}
# The top {if=end_short}
The last of it you do by yourself.

There'd been three hundred of them. But it's cold, and they're sick, and somewhere round a hundred and fifty it'd started to slip. You don't blame them. You'd never told them how heavy it was. You'd told them that it was all going very well. You do it with your teeth, in the end.

And you get one arm up over the edge. There's about a dozen left. There's Pip. There's Dag, and Skarn. There's a big man, in a chair, with his hands cut down to the bone. They hadn't let go. There's a dozen of them, and there's nine hundred fathoms, and they'd never once let go.

"Does it still hurt?" says Hob.

"Yes," you say.

"That's how you can tell," says Hob. {pic=shortrope}
# The sea walk {if=clear12}
And somebody says, "*Look.*"

It's under the ice. It's going right down the whole length of the town, from the one end to the other. It's the white one. She's got every lamp lit. You'd never known that she had so many. And there's something next to her, about as long as a rowing boat, going round and round her like a puppy. It's got all twenty-eight. It's showing off.

It lights up all of you. It lights up the lampposts, all down Kelp Street, two hundred and six of them, with their wicks trimmed.

Nobody takes it. Nobody's got a bucket. You all just stand there in it for a bit, and let it go by.
! back(all=True,ifFlag='c_crew')

// ------------------------------------------------------------ up, the others
# Somewhere {if=took_it}
You don't remember the way up. They tell you about it.

You'd got hold of the rope, and you were singing. You didn't stop at six hundred. You thought that it was so *slow*. And Hob's hauling, and they're all hauling, and there's somebody gets in front of them all, with her one arm out. "*Stop!*" yells Bryn. "*Stop pulling! Can't you hear? They're* gone*! If you bring them up like that it'll kill them!*" She'd got the rope in her teeth. She held you there, at six hundred, for four minutes. You fought her. You called her a good many things, in the trumpet. You told her that she was only a deckhand. And then she held you there for nine.
# The sea walk {if=took_it}
You're lying on your back, on the ice. There's three hundred faces, upside down. They're *lovely*. You tell them so.

Nobody says anything.

And it starts to go. You can feel it going, out at the edges, like the tide. And there's Hob, on his hands and knees. He's got no skin left on his palms. He's undoing your window. He looks into your eyes, the one, and then the other. He sits back on his heels.

"Oh, love," says Hob Tarn.
# The sea walk {if=took_it}
"I got the calf out," you say.

"You did," says Hob. "You did do that."

"I had it. I had it in my *hand*. I was going to put it-" You can hear yourself. You've got a *because* coming. You can feel it, just behind your teeth. And there's Pip. She's standing there with her list. She isn't crying. She's just got her pencil, and she's waiting for you to say it, so that she can write it down.

There's a word that you can say. You've said it eleven times already. It's the smallest one there is.

"One," you say. {pic=one}
# Six hundred {if=end_white}
"*Four minutes,*" says Hob. "*Hang there. What did you have for your breakfast?*"

You don't say anything.

"*Are you there, love?*" says Hob. "*We felt a bump. It came right up the rope.*"

You look at your hands. They're quite steady. You could hold them out, and put a glass of water on them. You think, *I'll tell them it was the ice.*
# A hundred and twenty {if=end_white}
"*Give me that,*" says somebody. It's Captain Marrack. You can hear her breathing. You can hear three hundred people not saying anything.

"*I know that quiet,*" says Captain Marrack. "*I've been making it for nineteen years. What did you do? What did you do to her, you young fool?*"

"She'd have died anyway," you say.

"*Yes,*" says Captain Marrack. "*That's right. That's what I used to say. How do you feel?*"

"Awake."

"*Oh, God,*" says Captain Marrack. "*Somebody else take this rope.*"
# The sea walk {if=end_white}
They pull you out. They did say that they would. There are plenty of hands, and there's a blanket. And Lis is there. She'd come in on the mail boat, with a chart in her bag. She's twenty-four days clean. She's looking past you, at the hole. "Is my mother behind you?" says Lis.

You've never told a lie since February. You're proud of that. "No," you say.

You watch it go in. You did that with your eyes wide open. There wasn't any Hush in it. There's nothing at all that you can put it down to. {pic=lis}
! habit(more=345), card('A year went by. It went by one day at a time, like all of them.',button='Go on'), YEAR()

// ------------------------------------------------------------ a year later: the kitchen
@ enter kitchen12 once
# Underlight, a year later {if=end_many}
Halcyon's gone. It took nine days. They'd had it up in front of a judge, on Ganymede, and somebody *asked* him, and Ledger stood there, with his beautiful hands folded, and he told them. He did it from memory. He did all of the names. Mr. Pike sat next to him, and turned the pages that weren't there.

And there's a new one. It came in on the spring boat. It's green. They call it Ease. It's a very polite young man who sells it, and he's got a family to feed.

So you've put in forty more chairs.
# Underlight, a year later {if=end_short}
Halcyon's gone. It took nine days, and a judge. They've got a new name over the door, and some of the same people.

It's a smaller town than it was. There's a good few went away. They'd look at the chapel, and the two rows under the wall, and they couldn't. There's a new one come in, on the spring boat. It's green. They call it Ease.

There's eleven of you, most nights. It isn't three hundred. You've got the chairs for it.
# Underlight, a year later {if=slipped}
You don't say how many days it is. You do know. It isn't as many as you'd hoped, and there's an eraser on the end of the pencil, and you've had to use it. You say how many it is since the last one. That's the only way that anybody here counts.
# Underlight, a year later {not=slipped}
It's four hundred and eighty-five days.
# Underlight, a year later
Hob's on three hundred and sixty-eight. He's got it written over the range, in chalk, and every morning he wets his thumb. Nobody mentions the other number. He did, just the once. "It wasn't a wasted nineteen years," said Hob. "I got a good few breakfasts out of it."
@ last kitchen12.hob
# Hob Tarn
"You've missed a bit," says Hob. He holds up the bowl, and there's you in it, upside down. He gives it you back.
@ last kitchen12.pip
# Pip
She's eleven. She's at the school. She's got the B's the right way round, and she's furious that nobody ever told her. "I've got a *column* for you," says Pip. "It's the long one."
@ last kitchen12.skarn
# Skarn
"I've been asked to do the *dessert*," says Skarn. She can hardly get it out.
@ last kitchen12.ada
# The Pells
Ada's had three bad weeks out of the fifty-two. She went out of the door, in March, and she was gone four days. Cor walked up and down the sea walk with a lamp. He never said a word to her when she came in. He put the stove on. Wim's got a new cap.
@ last kitchen12.ivo
# Nan and Old Ivo
"In *three*," says Nan.

He doesn't always know her. But he always knows whose move it is.
@ last kitchen12.mar
# Captain Marrack
She comes on a Tuesday. She doesn't talk to him. She sits with her back to him, and she peels. Last week he'd put a bowl down next to her, and gone away again, as he always does. And she said, "It wants salt."

He had to go out in the yard for a bit.

There are eight whales. She goes out in the Resolute, every night, and she takes the lance off, and she sits there with the lamp lit, in case anyone should come after them.
@ last kitchen12.mir
# Mirrin Lund
She's come for the holidays. She's ten, nearly. She's reading the back of a sauce bottle, and correcting it.

"I've *finished* it," says Mirrin. "It's on the shelf. I had to do all of the ending. He'd only put, *And then something nice.*"
@ last kitchen12.book
# A new book
It's very thin. Somebody's sewn it, with red thread.

THE FLEA, it says. *By T. Lund and M. Lund.*

You open it. *Everybody says that you can't write a great big book about a flea,* it says. *They say, he is too small, and he only does one thing. He holds on. He doesn't even know what to. My dad said that was the whole story. He said the big part isn't the flea. It's the letting go. He said that it's the longest book there is, because you have to write it again every day.*

*He didn't get to the end,* it says. *But he did four of the best chapters.* {pic=flea}
@ last kitchen12.chair
# The chair
It's pulled out a little. It's for whoever's next.
@ last kitchen12.stove
# The range
It's been out the once.
@ bump kitchen12.out goal=year once
# The door
It's gone eleven. You've done the bowls. You go to put the cat out.

There's somebody on the step.
! goto('step12','door')
@ last kitchen12.out
! goto('step12','door')
@ last step12.door
! goto('kitchen12','out')
@ last step12.lamp
# A list, in a frame
It's forty-one names. They're not all crossed out. Somebody's added one at the bottom, quite lately, in the same hand. And under that, *Nearly.*
@ last step12.bins
# The trash cans
Somebody small's been feeding a cat.
@ last step12.bench
# A bench
NED FALLOW, it says. LAMPLIGHTER. You did the round tonight, before supper. It takes an hour and ten. You trim the wicks. People don't.
@ bump step12.soolx goal=year once
# The step
He's sitting right on the edge, in a good black coat, with his knees together. He's got his hands in his sleeves. It's snowing a bit. There's snow on his hat. He's been there for some time.

He's got a mitten on each hand, as far as they'll go. They're red.
# The step {if=key_sool}
You'd given him the key. It was so sensible. You'd been so relieved.
# The step
"I was passing," says Dr. Sool.

He's lost forty pounds. His eyes are as black as the sea. And you know. You knew it on the walk. You'd seen him smile, and you'd thought, *that isn't like him*, and somebody had called you. You've got to put that on the list as well.

"There were nineteen," says Dr. Sool. He's being very exact. "I poured out eighteen. I only wanted to know what it was that she heard. I thought that it would be a matter of the one evening." He looks down at his two hands. "It was her," he says. "It's every verse. She's just in the next room. I go in there, and she's in the *next* room."
# The step
You don't say that it isn't her. He's a doctor.

You sit down on the step. It's wet. It goes straight through. Your back gives a great long twinge, all the way up, like somebody running a stick along a fence. It's got worse, this winter. It's going to be one of those nights. You shove up, so that he'll have room.

There's a light going by, a long way underneath you, and a little one after it.
? The step
He's looking at the line of light under the door. He's got his hand out, toward it, about an inch. You know how far that is. It's the longest way there is in the world.
- "Does it still hurt?" => ask_hurt, people+2, honesty+2
- Say nothing. Peel an onion => ask_onion, people+2
# The step {if=ask_onion}
You've got one in your apron. You generally have. You go round it once, and once again, and it comes off all in the one piece. He watches it go.

"Does it still hurt?" you say. You're not looking at him when you say it. You're looking at the onion.
# The step
He opens his mouth. You see him reach for it. You see him feel about for the nice, easy thing that you say. *Not at all. Hardly. Now and then.*

"Yes," says Dr. Sool.

"That's it," you tell him. "Budge up. What day is it?" {pic=step}
! goal('year2')
> The door | It is never locked
@ last step12.soolx
# Dr. Sool
He's holding on to your sleeve, with two fingers.
@ bump step12.door goal=year2 once
# Hob's kitchen
It's warm. It smells of onions. They all look round, and then they all look away again, and somebody shoves up. He stands there, dripping, in the door, with his hat in his hands. He's looking at the chair.

"Well, don't let the heat out," says Hob.
# Bryn {if=end_many}
"Is there any tea in that?" says somebody behind you. She's got her goggles up. She's got the mailbag over her good shoulder, and there's ice on her eyebrows. She's brought that horrible boat down the whole length of the shaft, in the dark, with one hand. She's called it *The Soon*.

"You took your time," you say.

"I was *doing the math*," says Bryn. She looks at you, and she's got her head on one side. She's got to be off by six. There's a run to Titan, and back again by Thursday. "You can hold her," says Bryn. "On the straight bit. If you want. I'll be *standing* there."
# A postcard {if=end_short}
There's a postcard, stuck up behind the clock. It came on Monday. It's a beach. It's got a striped umbrella.

You turned it over. You always do, these days.

*HERE!!* it says. There's an arrow. There aren't any question marks. She didn't say when. She didn't say *come*. You've read it about forty times. She's put a stamp on, for the answer.
# Hob's kitchen
There's nobody singing. It isn't the morning yet. If you feel for the place, low down on the left, the way that you'd feel for a stair in the dark, it's there. It's every bit of it there.

It's the same as it was at noon. It'll be the same at six. You've never once got used to it.

You take down two bowls.
! FIN_MANY(), FIN_SHORT()

// ------------------------------------------------------------ Day one
@ enter step13 once
# The step, a year later
It was going to be so different.

You did a hundred and ninety. You did that one all in a row. You'd got a little speech that you gave. And after that there was a Tuesday. There've been a few ones, since. You don't always remember what it was about. There's a new kind. It's green.

You've been sitting here since ten. It's snowing. You've got your back against the trash cans. You can see the light under the door, and it's about four feet away. They're doing the bowls. You can hear Hob. You can hear somebody being told that they've missed a bit.

You're only going to sit here for a minute. You'll go in when you look a bit more like somebody.
@ last step13.bins
# The trash cans
You've slept against these. You know where the soft bit is.
@ last step13.bench
# A bench
NED FALLOW. You'd said that you'd do his lamps for him. You did them for a hundred and ninety days. There's someone else doing them now. They never said a word. They kept your name up on the schedule.
@ bump step13.door goal=year once
# A green door
You get as far as the door. You've got your hand up. It's shaking.

It's no good. You know all their faces. You've done it to them *eleven times*. There's Pip, with her pencil. They must be so tired of you. You'd be tired of you. You take your hand down, and you turn round, and you sit back down on the step.

And the door opens.
# The step
It isn't Hob.

She's got an apron on, over her flying things, and a bowl under her stump. She's in with the mail. She's got flour on her chin. You'd thought that she'd be at the other end of the sky. You try and get your face right, and there isn't time, and it's just your face.

Bryn looks at you. She's got that line between her eyes. She looks at you for about a year.

She doesn't say, *you said*. She doesn't say, *again*.
# Bryn
She sits down. It's wet, and it goes straight through, and she swears. She shoves you over with her hip. She's got an onion, in her pocket, and she holds it between her knees, and she goes round it with the knife, in her one hand, quite slowly. It comes off in bits. She's never been any good at it.

There's a light going by, a long way underneath, and a little one after it.

"Does it still hurt?" says Bryn. {pic=daystep}
? The step
She isn't looking at you when she says it. She's looking at the onion.
- "Yes." => day_yes, honesty+10
- "Yes. I'm sorry. Yes." => day_sorry, honesty+10
# The step
"That's it," says Bryn. She gets up. She's got you by the collar. She's surprisingly strong, for somebody with one arm, and she only ever needed the one. "Come on, then. What day is it?"

You know this one. It's the only one that you've ever really had to know. Everybody in there's started with it. Every single one of them has only ever got as far as today.

"One," you say.

"Good," says Bryn. "There's toast."
! FIN_DAY()

// ------------------------------------------------------------ The white whale
@ enter step14 once
# The step, a year later
Three hundred and forty-five days, since the bell. You've not had a drop. You've not wanted it.

You've got a boat. She's gray, and she's fast. There were nineteen of them, on Halcyon's board, and there were the agents, and there were the men who'd driven the streetcars. You've got a chart for each. You've had seven. You look in at the windows first. You like to see who it is.

It gets you up in the morning. You haven't had a cold all year.

You're only in for water. You weren't going to come this way. It's just that it's the quickest, from the locks. It's snowing. There's a light under the door, and you can hear the bowls.
@ last step14.bins
# The trash cans
You slept there, once. You can't think who that was.
@ last step14.bench
# A bench
NED FALLOW. You don't stop.
@ last step14.door
# A green door
You can see through the crack. They're all in there. There's Hob, and there's Pip, and the Pells. Dr. Sool's in the chair, with his head in his hands. He's had a bad year, and nobody'd told you. There's a girl there with her hair cut short, and her sleeve pinned up, laughing. They've put a plate out, down at the far end. There's nobody at it. They've laid it every night.

Nobody told you. But you know whose it is. You've seen that done before.
@ bump step14.mk goal=year once
# Captain Marrack
There's an old woman on the step, with a bucket between her knees. She's peeling. She doesn't look up.

"How many?" says Captain Marrack.

"Seven."

"I did three hundred and six," says Captain Marrack. "You'll want to get a move on." She goes round the potato. She's got quite good at it. "Lis writes to me," she says. "She's got eighty of them out of there by the front door. She asks after you. She says to tell you that she doesn't forgive you, and there's a bed."
# Captain Marrack
"What happens afterward?" says Captain Marrack. "When you've got them all?"

You open your mouth. And there isn't anything there at all. It's like putting your foot out for a stair.

"No," says Captain Marrack. "I never knew either." She reaches behind her. She doesn't get up. She gets hold of something, and she holds it out to you, over her shoulder, by the blade. It's a little knife, for potatoes. It says A.M.
? Captain Marrack
There's a light going by, a long way underneath you, and a little one after it. The snow's coming down on the both of you. It's four feet to the door.
- Take the knife, and sit down => white_sit, people+5
- "I've got a boat waiting." => white_go, anger+1
# Captain Marrack {if=white_sit}
Your knees crack. It's wet. It goes straight through.

You take a potato. You've forgotten how. It comes off in lumps. Your hands have started to shake, for the first time in a year, and you look at them, and you can't make them stop. And it's all there. It's all been sitting there, waiting for you, the whole of it, right up to a girl on a stool who was lifting up her feet.

"Ah," says Captain Marrack. "There it is. Does it hurt?"

You can't speak. You nod.

"Good," says Captain Marrack. "That's a good sign. I'm told that there's soup." {pic=knife}
# Captain Marrack {if=white_go}
"Aye," says Captain Marrack. "I'd one of those."

You go off down Kelp Street. They're all lit. Somebody's trimmed them. You don't look round. But you can hear it, all the way down to the locks: *scrape*, and *scrape*, and a small splash. She's not gone in. She's sitting out there in the snow, in the dark, with the door open behind her. And you understand that she's going to go on sitting there. She's got nineteen years to spare, and she knows just how long it takes.
! FIN_WHITE()
''',YEAR=lambda:[goto('kitchen12','out',ifFlag='clear12'),goto('step13','bins',ifFlag='took_it'),goto('step14','bins',ifFlag='end_white'),goal('year'),sound('door')],
FIN_MANY=lambda:END('Many hands','You got to the bottom, and you told them that you wanted it, or you tipped it in the sea, and there were three hundred people on the other end. It still hurts. There is toast at seven.','end_many'),
FIN_SHORT=lambda:END('A short rope','There were not very many of them, in the end, and you did some of it with your teeth. It was a short rope. It held. It still hurts. There is toast at seven.','end_short'),
FIN_DAY=lambda:END('Day one','It is not the end. It was never going to be. It is only the smallest number there is, and everybody in that kitchen has started from it. There is toast.'),
FIN_WHITE=lambda:END('The white whale','Three hundred and forty-five days since the bell, and not one drop. There is more than one thing that you can hold on to until it has you. The door is not locked. It never has been.'))
ACT=a
