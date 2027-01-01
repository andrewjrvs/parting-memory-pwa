from places import *
from more import detour
def add(a):
    detour(a,'crate',(('low2','Nobody has been down to the Low Dark. Skarn will come with you'),('stairs2','Find anybody who cannot get up the stairs by themselves'),('tomas2','Pip has followed you down'),('house2','There are blankets, and medicine, in Halcyon House. They have left guards'),('store2','Get through to the storeroom'),('gant2','There is a baby crying, in the lodging house. It has been crying for hours'),('home2','Go back to the kitchen. Something has come for you')))
    f=a.floor('lowb','The Low Dark, the second day','abyss',46,30,fps=True,dark={},height=6);f.plan='low';f.room('bunks',2,12,7,6).room('road',11,11,9,8).room('pump',12,2,8,6).room('yard',12,22,9,6).room('mid',23,10,10,7).room('stairs',36,11,8,8).room('grate',25,2,9,5).room('pit',24,20,10,7)
    for r in((9,14,2,2),(15,8,2,3),(15,19,2,3),(20,13,3,2),(21,24,3,2),(28,17,2,3),(33,13,3,2),(29,7,2,3)):f.hall(*r)
    f.start('stairs',5,3,3);f.e('stairs',4,'up',sc('steps','Ninety-one stairs',use='Go up'));f.at('pump',3,3,'h1',body('uranian','f',5,doing='sit',called='The woman by the pump'));f.at('grate',4,2,'h2',body('terran','m',5,doing='sit',called='Bartholomew'));f.at('yard',5,3,'h3',body('neptunian','f',1,'talk',p('terran','m',1),called='Two under one blanket'));f.at('pit',6,4,'h4',body('jovian','m',5,doing='sit',called='The old fighter'));f.at('road',4,3,'gb1',foes('They are out of their minds with it','brawler','brawler','breaker'));f.at('mid',4,3,'gb2',foes('And so are they','breaker','brawler','brawler','brawler'));f.w_('bunks',2,'inb',sc('hole','The way in to the bunks',use='Go in'));f.at('stairs',3,5,'skb',who('skarn',doing='carry'))
    b=ice(a,'bunkb','The bunks',22,16,dict(room=(2,2,12,7),nook=(16,3,4,5)),[(14,5,2,1)],('room',6,3,2),height=3,fps=True,dark={});b.door(7,9,'out',way('Outside'));b.n('room',[1,2,4,5,8],'bunks',sc('bunks','An empty bunk'));b.n('room',10,'tom',bed('terran','m',2,'deadcurl',name='Your old bunk',use='Look'));b.at('room',8,4,'pipb',who('pip',doing='stand'),d=0)
    h=a.floor('housex','Halcyon House, shut','salon',40,24,height=5,dark={});h.room('lobby',3,9,10,7).room('stairsx',16,4,8,7).room('files',16,14,8,7).room('store',28,8,9,9);h.hall(13,11,3,1).hall(15,10,1,1);h.hall(18,11,2,3);h.hall(24,6,2,1).hall(25,7,1,3).hall(25,10,3,1).hall(13,14,3,2);h.door(2,12,'out',way('The street'));h.start('lobby',1,3,1)
    h.at('lobby',5,2,'gx1',foes('They were told to stay','trooper','marksman','trooper'));h.at('stairsx',4,3,'gx2',foes('Somebody left the alarm on','drone','sentry','shock','drone'));h.at('files',4,3,'filex',sc('foodtable','A table, all set out for a party'));h.n('files',[1,5],'shx',sc('shelves','Files'));h.at('store',4,3,'gx3',foes('The ones on the storeroom door','enforcer','marksman','trooper','trooper'));h.e('store',4,'stock',sc('heap','Blankets. Four hundred. And a case of plain medicine',art='blankets',use='Take it'));h.n('store',2,'medx',med())
    g=a.floor('gant','Number four','council',14,12,height=3.2,dark={});g.room('room',2,2,9,7);g.door(6,9,'out',way('The passage'));g.start('room',4,5,0);g.at('room',3,2,'gantx',body('jovian','m',4,doing='sit',called='Mr. Gant'));g.n('room',[6],'cot',sc('bunks','A very small bed'));g.at('room',7,3,'joanx',body('terran','f',5,doing='stand',called='Battling Joan'),d=3)
    HELP=lambda x,t:[gone(x.replace('hb','h')),flag(x),val('chores',1),goal('tomas2',ifValue={'chores':'four'}),toast(t,'',ifNot='allb'),flag('allb',ifValue={'chores':'four'}),toast('That is everybody','Except for the bunks. Pip is down here somewhere',ifFlag='allb')]
    a.script(r'''
@ bump town.d_locks goal=low2 once
# Ninety-one stairs
"There's nobody *been* down there," Skarn had said. She'd put down her cleaver. "They'll be lying there. They'll think that it's only them." She's got a coil of rope over her shoulder, and she's shaking, too. She had it bad, Skarn, and she never said. "I know all of the holes," says Skarn. "I lived in most of them."

It comes up the stairs to meet you. It isn't a smell, this time. It's a sound. You'd thought that it was the pumps.
! goto('lowb','up'), goal('stairs2'), val('chores',0,how='set')
@ last lowb.up goal=house2
! goto('town','d_locks')
@ last lowb.up
# Ninety-one stairs
Not by yourself.
@ last lowb.skb
# Skarn
"Give them *here*," says Skarn. She's got one over each shoulder. She's going up and down those stairs like a bucket on a rope.
@ win lowb.gb1 once
# The low road
You know how they feel. You'd have bitten your own hand off. You sit on the last of them, till he stops. "It's a green door," you say into his ear. "It's a green door. It's a green door."
@ win lowb.gb2 once
# Under the lamp
There isn't one that you'd have called a bad man. That one's the baker.
@ bump lowb.h1 goal=stairs2 not=hb1
# The woman by the pump
She's got your scarf wound round her face, and she's lying on her side. She's bitten through it. "Oh, it's *you*," she says. "You come for your scarf?"

"I've come for you."

"I'm not worth ninety-one stairs," says the woman by the pump.

"Nor was I," you tell her. She thinks that over, and she puts up her arms, like a child.
! HELP('hb1','The woman by the pump')
@ bump lowb.h2 goal=stairs2 not=hb2
# Bartholomew
"I thought that I'd be all right," says Bartholomew. "I'm only on the *scrapings*." His lips are the color of slate. He's folded up his spoon in a handkerchief. "I can hear my wife," he says. "I've not been able to hear her for eleven years. I *knew* there was a reason." He looks up at you, and his face cracks. "She's so mad," says Bartholomew. "She's so *mad* at me. It's lovely."
! HELP('hb2','Bartholomew')
@ bump lowb.h3 goal=stairs2 not=hb3
# Two under one blanket
It's only the one of them that's moving.

She's sitting up. She's got him in her lap. She's combing his hair, with her fingers, and she's talking to him. She's telling him all about the boat. "He's only cold," says the girl. "He said that he was going to have a nap. He said, wake me up when there's some." She holds the edge of the blanket out to you. "You can get in, if you like," she says. "There's room."
? Two under one blanket
She's seventeen. She's got a ring on, made out of a bit of wire.
- "He's dead, my love. Come on. I've got you." => hb3_truth, honesty+4, people+2
- Get in. Sit with her, until she knows => hb3_sit, people+5
# Two under one blanket {if=hb3_truth}
"*No*," says the girl. She says it quite reasonably, as though you'd got the wrong house. She goes on saying it, the whole of the way up. You've got her over your shoulder, and she's beating on your back with her fists, in time. *No. No. No.* You say, "I know. I know." You go back down for him.
# Two under one blanket {if=hb3_sit}
It's half an hour that you haven't got. You get in. It's cold on that side. She goes on combing. She gets slower. And then her hand just stops where it is. She puts her face down in his neck. And she makes one noise. It isn't a loud one. And you take the other end of him, and the two of you carry him up.
! HELP('hb3','The girl with the wire ring')
@ bump lowb.h4 goal=stairs2 not=hb4
# The old fighter
"I can't see you," says the old fighter. "Is it the captain? I know your step. You favor the left." He's enormous. He's sitting in a pool of his own sick, with his hands on his knees, very upright. "I'll walk," he says. "I'll not be carried. You tell me where the edges are."

He puts his hand on your shoulder. It's ninety-one stairs. He counts each one of them out loud, like somebody counting a man out.
! HELP('hb4','The old fighter')
'''+''.join('''
@ last lowb.h%d
# The Low Dark
There's only the place where they'd been. Skarn's got them.
'''%i for i in(1,2,3,4))+r'''
@ last lowb.inb goal=tomas2
! goto('bunkb','out')
@ last lowb.inb
# The bunks
There's no noise from in there. Do the ones that are making a noise.
@ last bunkb.out goal=house2
! goto('lowb','inb')
@ last bunkb.out
# Outside
You can't just go.
@ last bunkb.bunks
# An empty bunk
They've all crawled out, toward the stairs. They got about as far as the door.
@ bump bunkb.pipb goal=tomas2 once
# Pip
She's standing by the end of it, with her back to you. She's got her apron on. She's got her list under her arm.

There's half a loaf at the end of the bunk, with a cloth over it. It's gone green.

"He'd saved me the big half," says Pip.
# Pip
He's been dead for some time. It was before any of this. It might have been a month. He's lying with his face to the wall, with his knees up. He's got a button in his hand. It's brass. It's got an anchor on it.

"I knew he was," says Pip. "I did know. I only thought, if nobody *looked*." She isn't crying. You'd give anything for her to cry. She's ten. She gets out her pencil. She licks the end of it. She opens up the list, and she rules a line, at the top of a new column, and she stops.

"I don't know how you spell it," says Pip.
? Pip
She's looking at the paper. The point of the pencil's gone right through.
- "You don't have to write him down." => pipd_dont, people+2
- "D, A, D." => pipd_dad, people+5
- "T, O, M, A, S. I'll do it with you." => pipd_tom, people+4
# Pip {if=pipd_dont}
"Yes I do," says Pip. "Somebody's *got* to. He wasn't just *anybody*." And she writes it in by herself. She puts *DAD*. She gets the D's the right way round.
# Pip {if=pipd_dad}
She writes it. She does it ever so slowly. She gets the D's the right way round. She's never done that before. She looks at it. "That's right, isn't it?" says Pip. And you say that it is.
# Pip {if=pipd_tom}
You put your hand round hers. You do the T, and you do the O. She leans back against you. And by the time you've got to the S there's a big wet spot come on the paper, and there's another.
# Pip
You carry him. She won't have Skarn do it. She walks in front with the lamp, and she tells you where the edges are. She's got the loaf under her arm.

At the top of the stairs she stops, and she gives you the lamp to hold. She puts out her hand, and she takes hold of his. It's hanging down. She keeps hold of it, the whole way across the road.

"It wasn't for *me*," says Pip.
! val('people',2), goal('house2'), flag('tomas_dead'), goto('town','d_locks')
> Halcyon House | Sool says that there are blankets in there, and plain medicine
@ last bunkb.pipb
# Pip
She's holding his hand.
@ last bunkb.tom
# Your old bunk
He's got your dent.
@ bump town.d_office goal=house2 once
! goto('housex','out'), goal('store2')
# Halcyon House
It's all dark. It's got its nice clean smell. They've left the clock going.

"Who's *there*?" says somebody, on the stairs. His voice cracks. "I've got orders! I've got to shoot!" He's shaking so much that you can hear his buttons. They've been cut off as well. Nobody's told them. They've been sat in here in the dark for two days, guarding a cupboard, thinking that they'd got the flu.
@ bump housex.out goal=gant2
! goto('town','d_office')
@ last housex.out
# The street
You came for the blankets.
@ win housex.gx1 once
# The lobby
"There's soup," you tell him. You're sitting on his chest. "Put that down. There's *soup*."

"I'm on till six," says the guard. He bursts into tears.
@ last housex.filex
# A table
There's a paper cloth on it, and paper hats. There's a cake. *30,000 CUSTOMERS,* it says. It's Underlight, and all of the moons. It was for Friday.
@ last housex.shx
# Files
KELP STREET, it says. There's a page for each door. *No. 9. Hall, Mrs. Good payer. Will not last.* And underneath, somebody's ticked it.
@ win housex.gx3 once
# The storeroom
There isn't any Hush in there. They'd looked. They'd torn up half of the floor.
@ bump housex.stock goal=store2 once
# The storeroom
There's four hundred blankets. They've all got HALCYON on the hem. SLEEP WELL. There's clean sheets, and salt, and sugar. There's the plain sort of medicine, for hearts.

It's been here the whole time. There's enough to have kept every old person in Underlight warm for nineteen winters. There's a note pinned on it. *Not for issue. Would affect sales.*
! goal('gant2'), val('anger',1), val('people',2), sound('pick')
> The lodging house | There is a baby. You can hear it from the square
@ last housex.stock
# The storeroom
They're passing it out through the window.
@ bump town.d_flats goal=gant2 once
! goto('gant','out')
# Number four
It's stopped. That's worse.

There isn't any answer. You put your shoulder to it.
@ bump gant.out goal=home2
! goto('town','d_flats')
@ last gant.out
# The passage
You can't just leave them.
@ last gant.cot
# A very small bed
There's a rabbit, with a bandage on its ear.
@ bump gant.gantx goal=gant2 once
# Mr. Gant
He's on the floor, in the corner, with his back jammed in against the wall, and his knees up. He's gray, and he's pouring with sweat. He's got both his great arms straight out in front of him. He's holding the baby. He's holding it as far away from himself as he can get it.

"Take him," says Mr. Gant. His teeth are going. "Take him. Take him. I don't know what I'm going to *do*. I've been sat here since last night. He wouldn't stop. And I thought, if I don't put him down- and I thought, if I *do* put him down-" He can't open his hands. "I'd only the one a week," says Mr. Gant. "For my back."
# Mr. Gant
He's asleep. He's only asleep. He's worn himself out. He's got his fist wound up in his dad's shirt. It's like a walnut.

You get down next to them. You don't know a thing about babies. You've got sick down your front, and you've been up for two days. You had that man's cocoa tin off him.
? Mr. Gant
He hasn't forgotten it. He's looking right at you. "*You*," says Mr. Gant.
- "Me. Give him here. I've got him." => gx_me, people+4
- "I owe you thirty-one credits." => gx_owe, honesty+5, people+2
# Mr. Gant {if=gx_owe}
"*Now?*" says Mr. Gant. And something happens in his face. It's nearly a laugh. "You pick your times," he says.
# Mr. Gant
It takes you a while to get him to let go. You do the fingers, one by one. You've had some practice.

And there's a knock. It's an old woman, with a broken nose, and a cardigan on. She's got a pillow under her arm. She isn't shaking at all. She stopped twenty-six years ago. "I've done three on this floor," says Battling Joan. "Is this the next one?" She looks at Mr. Gant. She hitches up her skirt. And she sits down on his chest.

"There," says Joan. "Nobody's going anywhere. You cry all you like, my dear. I'm two hundred pounds."
# Number four
You carry the baby home, inside your apron. He wakes up, about halfway. He looks at you. He looks at the whale's light, going along the wall. He puts up his hand, and he gets hold of your nose, and he hangs on.

He'd been called after you. You'd forgotten that. You stand there, in the middle of Kelp Street, in the dark, with the whole town screaming. You've never been so frightened of anything in your life. And he thinks that you're a *captain*.
! val('people',2), goal('home2'), flag('gant_ok'), val('chores',0,how='set')
> The kitchen | There is something in the yard
@ last gant.gantx
# Mr. Gant
"She's *heavy*," says Mr. Gant.
@ last gant.joanx
# Battling Joan
"You got somebody to sit on your chest, then," says Joan. "I said so."
@ bump town.d_kitchen goal=home2 once
! goal('crate'), goto('kitchen','out')
# Hob's kitchen
Skarn takes the baby off you. She holds it as if it were a bomb. "What do I *do* with it?" says Skarn.

"Just that," you say.

"There's a man been," says Pip. She doesn't look up. She's been peeling the same onion for some time. "He'd got a hat. He left something in the yard."
''',HELP=HELP)
    for e in a.E+a.late:
        if any(d.get('t')=='goal' and d['id']=='low2' for d in e[3]):
            for d in e[3]:
                if d.get('t')=='toast' and 'hat' in str(d.get('text')):d['title'],d['text']='The Low Dark','Nobody has been down there. Skarn is waiting, by the locks'
