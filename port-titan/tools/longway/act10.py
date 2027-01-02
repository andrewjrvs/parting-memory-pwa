from places import *
from act09 import F8
F9=F8+['hob_bad','vey_cant','inside','held_tea','had_tea','f_ada','f_ivo','f_skarn','asked9','has_ledger','lis_ally','lis_come','sp_soup','got_eleven','au_onions','pike_quits','held_dock','ivo_home','ada_home']
a=Act('act10','Act Ten: The Hunt',start=dict(floor='ship1'),attacks=False,system='sol',bodies=[ENC],begin=dict(flags=F9,values=dict(people=138,honesty=130,anger=1),credits=200,level=9,habit=dict(n=23,day=105)),
  foeLooks=dict(trooper=dict(who='guard',called='A Halcyon whaler'),marksman=dict(who='guardf',called='A Halcyon whaler'),enforcer=dict(who='bigguard',called='A Halcyon whaler'),brawler=dict(who='dag',called='Somebody loyal'),**{'captain-neptunian':dict(who='marrack',called='Captain Marrack')}))
a.goal(('mk1','Captain Marrack is in the bow'),('crew10','Talk to Hob. He has brought a pan'),('cabin','Captain Marrack has asked you to come below'),('boarders','There is somebody following. Clear the deck'),('watch10','It is your watch. Go to the wheel'),('hobw','Hob cannot sleep either'),('rope10','Go to the rope, in the waist'),
  ('ledge10','Find out what she is guarding'),('back10','Go back to the rope'),('stop10','Stop Captain Marrack'),('calf10','Halcyon has come for the calf. Clear the deck'),('after10','Go to the bow'),('end10','Somebody ought to talk to Hob'))
W1=[dict(at=[18,-8],up=-5,size=1.2,ring=12,speed=.5),dict(at=[18,24],up=-9,size=1,ring=14,speed=.4)]
def ship_(id,name,whales,**k):
    d=deck(a,id,name,whales=whales,**k);d.at('bow',2,1,'gun',sc('lance','The lance. She has had a new head made for it'));return d
d=ship_('ship1','The Resolute, going down',W1);d.at('bow',5,2,'marrack',who('marrack',doing='point'),d=1);d.at('waist',2,2,'dag',who('dag',doing='work'));d.at('waist',9,7,'rill',who('rill',doing='carry'));d.at('waist',5,7,'hob',who('hob',doing='work'),d=0);d.w_('stern',1,'below',sc('frontdoor',"The captain's cabin",art='iron',use='Go in'));d.at('waist',5,4,'b1',mark());d.at('waist',10,2,'b2',mark());d.at('waist',7,5,'rope',sc('gantry','The diving frame. The rope goes down through the deck'))
e=ship_('ship2','The Resolute, at night',W1,dark={});e.at('waist',7,5,'rope',sc('gantry','The diving frame'));e.at('stern',5,1,'hob2',who('hob',doing='sit'),d=3);e.at('waist',11,8,'marrack2',who('marrack',doing='stand'),d=2);e.w_('stern',1,'below',sc('frontdoor',"The captain's cabin",art='iron'));e.at('waist',2,2,'dag2',who('dag',doing='sit'))
f=ship_('ship3','The Resolute, over the Ledge',[dict(at=[18,7],up=-14,size=3,ring=3,speed=.12,color='#ffffff')]+W1);f.at('waist',7,5,'rope',sc('gantry','The diving frame'));f.at('waist',5,6,'hob3',who('hob',doing='work'),d=1);f.at('bow',3,2,'marrack3',who('marrack',doing='work'),d=1);f.w_('stern',1,'below',sc('frontdoor',"The captain's cabin",art='iron'));f.at('waist',2,2,'dag3',who('dag'));f.at('waist',9,7,'rill3',who('rill'));f.at('waist',5,3,'c1',mark());f.at('waist',10,2,'c2',mark());f.at('bow',0,2,'look',mark())
c=a.floor('cabin','The captain\'s cabin','council',14,11,height=3);c.room('room',2,2,9,6);c.door(6,8,'out',way('The deck'));c.start('room',4,4,0);c.at('room',4,2,'marrackc',who('marrack',doing='stand'),d=2);c.n('room',[1,2],'bunk',sc('bunks','A bunk. Nobody has slept in it'));c.n('room',6,'wall',sc('board','Charts. There are nineteen of them, one on top of another'));c.at('room',7,3,'table',sc('foodtable','A table, laid for two'))
u=ice(a,'ledge','The Deep Ledge',48,30,dict(land=(2,12,6,6),shelf=(11,10,10,10),caves=(12,3,9,5),bones=(12,22,10,5),ring=(25,8,12,13),nest=(40,11,6,7)),[(8,14,3,2),(15,8,2,2),(15,20,2,2),(21,14,4,2),(37,13,3,3)],('land',1,2,1),view='abyss',height=9,fps=True,dark={},whales=[dict(at=[31,14],up=5,size=3.2,ring=6,speed=.12,color='#ffffff'),dict(at=[31,14],up=10,size=1.3,ring=11,speed=.25),dict(at=[31,14],up=8,size=1.1,ring=13,speed=-.2,color='#bff0e0'),dict(at=[31,14],up=12,size=1.5,ring=9,speed=.18,color='#ffe0a0')])
u.w_('land',2,'rope',sc('rope','The rope',use='Go up'));u.at('shelf',3,3,'r1',sc('rocks','The rock'));u.at('shelf',7,6,'r2',sc('rocks','Rock'));u.at('caves',4,2,'hook',sc('shrine','Something made of brass',use='Look'));u.at('bones',5,2,'wreck',sc('windlass','A windlass, off a small boat',use='Look'));u.at('bones',2,2,'rib',sc('rib','A rib. It is as tall as a door'));u.at('ring',5,6,'mid',mark());u.at('nest',3,3,'calf',sc('pool','A hollow, full of light',use='Look'))
a.script(r'''
@ start
! goal('mk1')
# The Resolute
Down.

You've done it before. You did it in nine weeks, and there was nobody on the other end. This is slower. It's black water, and then it's blacker. The old boat ticks, and groans, and lets out a rivet now and again, *spang*. Nobody talks. Every one of them's looking straight down, between their boots.

There are six whales on the sounding board. They're all in the one place. And none of them's singing.
@ last ship1.helm
# The wheel
It's iron, and worn to silver where two hands go. ANDERS, AGED 7.
@ last ship1.gun
# The lance
It's new. It's got three barbs on it, and each of them's as long as your hand. She's had it made to her own drawing. There's a name cut in the blade. It isn't the whale's.
@ last ship1.dag
# Dag
"I said I'd never go again," says Dag. "After the last one. And she looked at me, and I'd got my hat on." She's sharpening something that's already sharp. "You've not seen her, the white one. You've only heard about it. She *looks* at you," says Dag. "It's not like a fish. It's like being looked at by a *magistrate*."
@ last ship1.rill
# Rill
"I've made a will," says Rill. "You've got my other boots."
@ bump ship1.marrack goal=mk1 once
# Captain Marrack
She's been standing there for eleven hours. She's got no hat on. There's frost in her hair.

"She comes up for boats," says Captain Marrack. "Nineteen years, she's been coming up. She's had seven. She goes all round them, and she looks in at the windows. And *then* she hits them." She doesn't turn round. "I've thought about what she's looking for. I think that she likes to see who it is."
? Captain Marrack
She's got one hand on the lance, quite lightly, as you'd rest it on somebody's shoulder.
- "What happens afterward? When you've got her?" => mk_after, honesty+2
- "There's something down there with her." => mk_something
- "Did you eat?" => mk_eat, people+2
# Captain Marrack {if=mk_after}
"After what?" says Captain Marrack.

She really hasn't thought about it. You see her look. There isn't anything there at all. It's like watching someone put out their foot for a stair.

"I'll go home," she says, in the end.
# Captain Marrack {if=mk_something}
"Good," says Captain Marrack. "Then she'll not run."
# Captain Marrack {if=mk_eat}
"When?" says Captain Marrack.
# Captain Marrack
"You'll go down the rope, and you'll find her for me," she says. "That's what you're for. I don't trust you at a wheel." And then, as if it had been dragged out of her, "They tell me that you've got eleven people out of there."

"They walked," you say.

"Hm," says Captain Marrack. "Why's that cook on my boat?"
! goal('crew10')
@ last ship1.marrack
# Captain Marrack
"Down," says Captain Marrack.
@ bump ship1.hob goal=crew10 once
# Hob Tarn
He's got a stove going, in the lee of the winch, and there's a pan on it as big as a cartwheel. He's in an oilskin that doesn't meet in the middle. He hasn't been out on the water in nineteen years. You can see him feeling the deck through his boots.

"Somebody's got to do breakfast," says Hob.
# Hob Tarn
"Who's minding the kitchen?" you ask him.

"Pip," says Hob. "She's got a list. She's got Skarn on potatoes. God help them." He's stirring. He hasn't taken his eyes off the bow. He's been looking at the back of that one gray head since you left the quay. "I couldn't let you go down with *her*," says Hob. "And I couldn't let her go down with- I just thought that I'd better be here."
? Hob Tarn
There's sweat all along his lip. It's nine below.
- "What is it, Hob?" => hb_what, honesty+2
- "Are you all right?" => hb_right, people+1
- "You never told me whose chair it was." => hb_chair, honesty+4
# Hob Tarn {if=hb_what}
"It's autumn," says Hob.
# Hob Tarn {if=hb_right}
"No," says Hob. He's surprised into it. And he shuts his mouth, and he goes back to his pan.
# Hob Tarn {if=hb_chair}
The spoon stops.

"No," says Hob. "I never did, did I?" He looks at the bow. "I said I'd nearly finished my list," says Hob.
# Hob Tarn
He fills a bowl. He wipes the rim with his cloth. He walks up the whole length of that deck, with it held out in front of him in both hands, and he puts it down beside Captain Marrack, on the locker. And he walks back.

She doesn't look round. She doesn't touch it. But it's the first time that you've ever seen her shoulders move.
! goal('cabin')
> Below | The cabin is at the stern
@ last ship1.hob
# Hob Tarn
"It's only soup," says Hob.
@ last ship1.below goal=cabin
! goto('cabin','out')
@ last ship1.below
# The captain's cabin
It's shut.
@ last cabin.out goal=boarders
! goto('ship1','below')
@ last cabin.out
! goto('ship1','below')
@ last cabin.bunk
# A bunk
There's a wooden horse on the shelf. It's got a rope round it, for a bridle.
@ last cabin.wall
# Charts
There's one for each year. Every one's got the same mark on it, and a date, in October. The pencil goes right through the paper.
@ last cabin.table
# A table
Two plates. One of them's chipped. It's been laid like that on every voyage. Rill told you. You're not to sit down.
@ bump cabin.marrackc goal=cabin once
# Captain Marrack
"You lost a man," says Captain Marrack. "The funny one."

"Yes."

"What did you do?"
? Captain Marrack
She's asking because she wants to know. She's never asked anybody. It's cost her something.
- "I cried. I told people. I did the bowls." => cm_bowls, honesty+4, people+2
- "I wanted to smash Halcyon to bits." => cm_smash, anger+1
- "I nearly went after him." => cm_after, honesty+6
# Captain Marrack {if=cm_bowls}
"*Bowls*," says Captain Marrack.
# Captain Marrack {if=cm_smash}
"Yes," says Captain Marrack. "That's right. That's the way. You don't put it down." And it goes down your back like cold water, to hear it in her voice.
# Captain Marrack {if=cm_after}
"Yes," says Captain Marrack. It's hardly a sound. "There's that."
# Captain Marrack
"I'd told him not to go," she says. "I told him that it was no weather. And he said, Mam, there's something that I've got to *put right*. He'd a face on him like a saint. I said, go on, then, and don't come crying to me." She straightens the knife, by the second plate. "So he didn't."

"I'll tell you what they don't tell you about hate," says Captain Marrack. "It gets you up in the morning. I've not had a cold in nineteen years."
! sound('alarm')
# The Resolute
There's a thump, along the side.

"Boat astern!" shouts Dag. "Boat astern, and no lights! They've been sat in our wake since the *shelf*!"
! goal('boarders'), goto('ship1','below'), spawn('b1','Halcyon whalers, over the rail','trooper','marksman','enforcer','trooper',allies=['dag']), spawn('b2','The ones with the nets','trooper','enforcer','marksman',allies=['hob'])
@ last cabin.marrackc
# Captain Marrack
She's straightening the knife.
@ win ship1.b1 not=db once
! flag('da')
> There are more amidships | They have brought nets. They are very small nets
@ win ship1.b2 not=da once
! flag('db')
> There are more by the rail | Dag is sitting on one of them
@ win ship1.b1 if=db once
! NIGHT()
@ win ship1.b2 if=da once
! NIGHT()

// ------------------------------------------------------------ the watch
@ last ship2.gun
# The lance
It's got its own little cover on, for the frost.
@ last ship2.rope
# The diving frame
It's for the morning.
@ last ship2.below
# The captain's cabin
There's a light under the door. She doesn't sleep.
@ last ship2.dag2
# Dag
"I'm not here," says Dag. She's got a blanket round her, and a mug. "I'm just having a sit. I happened to have a sit last time as well, only it was in the wrong place."
@ last ship2.marrack2
# Captain Marrack
She's at the rail, by herself. She's asleep on her feet, with her eyes open. The bowl beside her's empty.
@ bump ship2.helm goal=watch10 once
# The wheel
Two in the morning.

You've got both hands on it. There's the compass, and the clock. *Tick*, it goes, and it waits. It's very quiet, and it's very dark, and it's warm in your coat. And all at once your whole skin's trying to get off you and run.

You can hear spoons.
# The wheel
"I can't do it," you say.

You say it out loud. It's only Dag there. You hadn't known that you were going to. "I can't do this one, Dag. I'm going to go to sleep. I can feel it. I don't know how not to."

It's the first time that it's ever struck you that you could just *say* it.
# Dag
"Right," says Dag. And she gets up, *tock*, *tock*, and comes and leans on the other side of the wheel. "What's the capital of Saturn?"

"Saturn hasn't got a capital."

"See?" says Dag. "You're wide awake." And there's Rill, coming along the deck with his blanket over his head. "I had a feeling," says Rill. He's brought the checkers. {There's {crew}, too, in a row along the locker, with their feet up, like birds.|Nobody had called him.}

Nobody does a watch by themselves. You can't think who ever decided that they should. You were on watch that night from two until six, and it never once crossed your mind to wake anybody *up*. {pic=watch2}
! val('people',4), goal('hobw'), heal
> Four in the morning | Hob is sitting by the stern rail
@ last ship2.helm
# The wheel
"She's got you," says Dag. "Go and stretch your legs."
@ bump ship2.hob2 goal=hobw once
# Hob Tarn
He's got his back against the rail. He has an onion in his hand, and he isn't peeling it.

"I was on the rope," says Hob.
# Hob Tarn
You sit down. You don't say anything. You've learned that off him.

"They'd got one alive," says Hob. "Halcyon had. It was the first. It was only little. They had it in a cage, down on the Ledge, and they'd pay you five hundred credits to go down and milk it. So we went, the pair of us. I'd a good habit by then. I had it raw. I used to lick the *gloves*." He turns the onion over. "And Anders went down, and he saw it. And he came up, and he couldn't speak. He said, Hob, it's a *baby*. He said, it's crying for its mam. I'm going to go and let it out."
# Hob Tarn
"He wasn't there for the money," says Hob. "He'd gone back. In the middle of the night, in that weather. He took his own boat, and he took me. He said, I need somebody on the rope, Hob. It's got to be somebody that I trust."

"He put it in my hand," says Hob. "He folded my fingers shut on it."
# Hob Tarn
It's a long time before he goes on.

"I'd had two," says Hob. "It was cold. It was only to keep my hands warm. He'd be down there for twenty minutes, and there was nothing to do except hold on. I thought, I'll just shut my eyes."

"And when I woke up it was light. And she was coming up underneath of us, white as a sheet, going round, and round. She'd come for her little one. He'd done it. He had let it go. She never even touched him. He'd been pulling on that rope, {captain}. He'd been pulling, for three *hours*."
# Hob Tarn
"I told them that it was the whale," says Hob.

"His mother came down to the quay. She'd got his supper, in a cloth. And I looked her in the face, and I told her that it was the whale that did it. She gave me his *supper*." He's looking at his own hand. He's got it shut tight on nothing. "And she's been killing them, ever since. She's done three hundred and six. Every one of those is mine. I did the wrong list," says Hob. "I did everybody, except for the one."
? Hob Tarn
There's a whole sea going by.
- "You know who it belongs to." => hw_belongs, honesty+6
- Hold his hand => hw_hand, people+4
- "I'd have been the eleventh time." => hw_eleven, people+2
# Hob Tarn {if=hw_belongs}
He flinches. It's what he'd said to you. He'd put his hand on your head.

"I know," says Hob. "I *know* who it belongs to. I've been nineteen years walking round the outside of her."
# Hob Tarn {if=hw_hand}
You open it up. It takes some doing. You get the fingers out, one at a time, and you put your own in there instead.
# Hob Tarn {if=hw_eleven}
"What?" says Hob.

"That door," you say. "If you'd told her, they'd have hanged you. And there'd have been nobody in there when I knocked."

He thinks about that, for a good while. "That's not a *reason*," says Hob.
# Hob Tarn
"You're going down in the morning," he says. "She'll want somebody on the rope. It can't be me. You do see? You'll have to have Dag."

And you look at him. He's sixty-one years old, and he's got flour in his eyebrows. He's sat up with you for seven nights, in a kitchen chair.

"I want you," you say.
# Hob Tarn
"*No*," says Hob.

"I've got to have somebody that I trust."

He makes a noise. It's the sort that you'd make if you were hit. He doesn't say yes. He sits there until it's light, with the end of the rope across his knees, passing it through his hands, inch by inch. He's looking for the bad place.
! card('In the morning there was nothing under them at all. And then, a very long way down, there was something white.',button='Go on'), goal('rope10'), flag('hob_told'), goto('ship3','helm')
@ last ship2.hob2
# Hob Tarn
He's got the rope in his lap.

// ------------------------------------------------------------ the rope
@ last ship3.gun
# The lance
She's taken the cover off.
@ last ship3.below
# The cabin
The door's open. It's been swept.
@ last ship3.helm
# The wheel
Nobody's steering. Nobody needs to.
@ last ship3.dag3
# Dag
"Don't bang on the helmet," says Dag. "It's rude. And it's *loud*."
@ last ship3.rill3
# Rill
"She's just lying there," says Rill. "She knows we're here. Why doesn't she *come*?"
@ last ship3.marrack3 goal=rope10
# Captain Marrack
"Find me her eye," says Captain Marrack. "I only need to know which way she's facing."
@ last ship3.hob3
# Hob Tarn
He's got his feet braced. He's got it round his back, and over his shoulder, and twice about his fist. He won't look at you. He's looking at the rope. "Three pulls for up," says Hob. "I'll *feel* it. I'll feel it if you sneeze."
@ bump ship3.rope goal=rope10 once
# The diving frame
Brass hat. Lead boots. Dag does up the bolts, and bangs on the helmet, and apologizes.

There's a little round window. There's Hob's face in it. His lips are moving. He's counting already, and you haven't left.
! game('dive','Down','Swing round the ice. If you sink too fast, it hurts your ears.','tilt=1, mode=down, deep=260, white=1, lines=Dag sang you the first hundred fathoms. Then the line went quiet|The rope is as tight as a wire. He has not given you an inch too much|There is no gold light down here. There is only the one, and it is white')
! goto('ledge','rope'), goal('ledge10')
# The Deep Ledge
Your boots come down on something, without a sound. You've got a lamp. It's no use. There's no need of it. There's light coming from everywhere, as soft as milk.

Nobody's ever stood here, except for one.
@ last ledge.rope goal=ledge10
# The rope
It's tight. You put your glove on it. There's a tremble coming down it, very faint, and regular. It's his heart.
@ last ledge.r1
# Rock
There are long grooves in it. They're worn smooth. She's been lying in this one place for a great many years.
@ last ledge.r2
# Rock
Something's been rubbing its back on it. Something small.
@ last ledge.rib
# A rib
It's a very small one, for a whale. There are ten more, in a row. They've been laid out straight. She'll have done that with her mouth.
@ bump ledge.hook not=saw_hook
# Something made of brass
It's a cage door. It's as big as a cartwheel. HALCYON, it says, and it's nineteen years old. Somebody's filed through the hinge. It must have taken them an hour and a half. You can see where they'd started it on the one side, and the file had slipped, and they'd started it again.

There's a knife, jammed in the lock. A.M.
! flag('saw_hook'), sound('pick')
@ last ledge.hook
# A cage door
It's open.
@ bump ledge.wreck not=saw_wreck
# A windlass
It's off a little blue boat. There's a rope's end on it, still, gone as hard as wood.

It hasn't been cut. It hasn't been bitten. It's just run out, all the way to the end, with nobody holding it.
! flag('saw_wreck')
@ last ledge.wreck
# A windlass
It's just run out.
@ step ledge.mid goal=ledge10 once
# The white one
She comes round out of the dark like a cliff.

You'd had a word for it. You can't think of it now. She's old. She's covered in scars, and there are hooks in her, and broken-off lances, like pins in a cushion. She's blind on the one side. And the other eye comes down level with your window, and stops. It's as big as a door.

She looks in. She looks to see who it is.
? The white one
She could fold you up like a letter. She's waiting. You've got your whole heart in your ears.
- Hold out both your hands, and show her that they're empty => w_hands, people+2
- Hum it. The first note that you ever heard from her => w_hum, people+3
- Stand still => w_still, people+1
# The white one {if=w_hands}
You turn them over, so that she can see the backs. She looks at the one, and she looks at the other. She takes a full minute about it.
# The white one {if=w_hum}
It's the one that came up through the keel. You go down for it, and down, and you can't get anywhere near it. It makes your helmet buzz.

Her eye gets wider. And there's a shiver, that goes all the way down her, scars and hooks and all. You don't suppose that she gets many visitors who know it.
# The white one {if=w_still}
It's like being looked at by a magistrate. And you think, *go on, then. I've done it all. It's written down.*
# The white one
And she moves over. She does it very slowly, so as not to knock you down. She's been lying across something.
@ bump ledge.calf goal=ledge10 once
# A hollow in the rock
It's about as long as a rowing boat.

It's white. It's all wrinkled, like a hand that's been too long in the bath. It's got its fourteen little lamps down each side, and only the first three are lit. They go on, and they go off. It's never done it before. It's *practicing*.

It sees you. It lets out a small, rude noise, and hides behind its mother's fin.
# A hollow in the rock
She puts her head down. There's a drop, at the corner of her jaw, and it's gold. You can hear it from here. It's the thing itself. It's what they've been boiling down, and watering, and putting in ribbon. It's so strong that the whole sea rings. The calf takes it. It stops shaking, all at once, all over.

And there's a second drop, and the calf butts at her for it. And she holds it back. She *wants* to give it. You can see it in every inch of her. She turns her great head away.

The calf cries. She doesn't leave. She stays just where she is.
# A hollow in the rock
The others come in. You'd thought that they were only passing. There are five of them, gold, and green, and gold. They're all that's left in the whole of the ocean. They lie down in a ring, with their noses in, and they put their sides against it, and they light their lamps. They go on, and off, and on. They're breathing. They're doing it slowly, so that it can keep up.

It's shaking. It cries for a good long while. And it gets to the end of it.

*A little less each day. The others stay close.* You're standing at the bottom of the sea in a brass hat, and you can't wipe your eyes. {pic=nest}
! flag('saw_calf'), val('people',4), goal('back10')
@ last ledge.calf
# A hollow in the rock
Four. It's got the fourth one lit. It's so surprised that it puts out the other three.
@ bump ledge.rope goal=back10 once
# The rope
One pull. And you haven't got to the second, and he's got you. He's got you so hard that your boots leave the ground.
! game('dive','Up','Not too fast. Hold still where the rope is marked.','tilt=1, mode=up, deep=260, white=1, stops=170/7|80/8, who=Hob|Hob, lines=He is not hurrying. You can feel him not hurrying|He is singing. It comes down the rope. He is flat|Nobody has let go')
! goto('ship3','rope'), goal('stop10')
# Hob Tarn
They get the hat off you. And there's Hob, on his knees, with the rope wound round him from his neck to his boots. His hands are in ribbons. He's looking at you as if you were something that he'd baked.

"Forty-one minutes," says Hob. "I never shut them once." He holds up his hands. He's crying like a faucet. "I never *blinked*."
@ last ledge.mid
# The white one
She's watching you go.

// ------------------------------------------------------------ Marrack
@ last ship3.rope
# The diving frame
It's dripping.
@ bump ship3.marrack3 goal=stop10 once
# Captain Marrack
She's got the lance up on its trestle, and she's sighting along it. She's taken off her coat. She's in her son's sweater. She's quite calm. "She'd moved," says Captain Marrack. "I saw. She's got her side to me. What was she lying on?"

"A calf," you say.

"Good," says Captain Marrack. "Then she'll stay."
# Captain Marrack
"There are eleven dead ones," you say. "That's what she's been looking for. She goes round the boats, and she looks in, to see if we've got it. She's been looking for *nineteen years*."

"So have I," says Captain Marrack. She's got her hand on the pin.
? Captain Marrack
Nobody on that whole deck's breathing. There's the pin, and there's about six feet of air.
- "Look at it. Only look at it. Then do what you like." => mk_look, honesty+4
- "Give me the pin, Isolde." => mk_pin, people+2
- Go for the lance => mk_fight, anger+2
# Captain Marrack {if=mk_look}
"I've seen a whale," says Captain Marrack. But she looks. You see her do it. And for a second, in all that white, there's something no longer than a rowing boat, and it's got four lamps.

Her hand doesn't come off the pin. It's only that it's stopped moving.
# Captain Marrack {if=mk_pin}
"Nobody calls me that," says Captain Marrack. Her hand's shaking, for the first time since you've known her. It doesn't come off.
# Captain Marrack {if=mk_fight}
You're quick. She's quicker. She's seventy, and she's made of wire, and two of the old hands have got in front of her, and they don't even know why. They've just been doing it for so long.
! fight('Captain Marrack','brawler','captain-neptunian','brawler',allies=['hob'],ifFlag='mk_fight'), heal
# Captain Marrack {if=mk_fight}
She gets up. She gets up, with blood in her teeth, and she's *still* got the pin in her hand. You could hit her till Christmas. You'd as well hit the tide. "Is that it?" says Captain Marrack. "Is that all you've got?"
# Hob Tarn
"It was me," says Hob.

He's got up. He's still got the rope on. He comes across the deck with it trailing after him, and he stops in front of her. He's twice her size. He's taken off his hat.

"It wasn't the whale, Mrs. Marrack," says Hob. "It was me. I was asleep."
# Hob Tarn
He says it without the because.

He says that there was a cage. He says that Anders had gone to open it. He says that he was on the rope, and that he'd had two, and that he'd gone to sleep, and that her boy had been pulling on it for three hours. He says, "And then I came ashore, and I told you that she did it. You gave me his supper."

He shuts up. He stands there. You can hear the sea.
# Captain Marrack
You've seen a good many people get that, now. You've seen them kick, and throw things, and sit down. She doesn't do anything. There's only her face, getting older.

"He'd gone to put it *right*," says Captain Marrack.

"Yes, ma'am," says Hob.

"He let it *out*?"

"He'd filed right through the hinge," you tell her. You've got the knife in your belt. You hold it out to her. A.M. "He did it, Captain. It got home."
# Captain Marrack
She takes it. She turns it over. She runs her thumb along the letters.

"I've killed three hundred and six," says Captain Marrack.

Nobody says anything.

"He'd have been-" she says. "He'd never have *spoken* to me." And the pin goes *clink*, on the deck. She's let go of it. She looks down at her own hand, as if it belonged to somebody else. She's been holding on for such a long time that it won't open all the way. {pic=pin}
# Captain Marrack
She looks up at Hob. He's still standing there. He'd stand there until he dropped.

"Get that man out of my sight," says Captain Marrack. She doesn't raise her voice. "Put him where I can't see him. Nineteen years. You fed the *town*. I used to send people to you. I used to think, there's the one decent-" She stops. "Get him *away* from me," says Captain Marrack.

And he goes. He puts his hat back on, and he goes off down the deck, quite slowly, and he looks neither to right nor left. And you ought to go after him. That's what you'll remember. You'd taken one step.
! sound('alarm'), goal('calf10'), spawn('c1','Halcyon, with a net','trooper','marksman','enforcer','trooper','marksman',allies=['dag']), spawn('c2','Halcyon, at the winch','enforcer','trooper','marksman','trooper',allies=['rill'])
# The Resolute
There's a light. There are forty. There's a great white cutter coming down out of the dark, and another behind it, and they've got no need to look for anything. They've just followed the rope.

"*Thank you, Captain,*" says the radio. She's got a low, pleasant voice. "*We'd never have found her by ourselves. She's always been so very shy of us.*"
@ win ship3.c1 not=dd once
! flag('dc')
> They are on the winch | They are not even looking at you. They are looking down
@ win ship3.c2 not=dc once
! flag('dd')
> They are at the rail | There is a net in the water
@ win ship3.c1 if=dd once
! LOST()
@ win ship3.c2 if=dc once
! LOST()
@ last ship3.marrack3
# Captain Marrack
She's got the knife in both hands.
@ step ship3.look goal=after10 once
# The bow
You've cleared the deck. You did that very well. There are nineteen of them lying on it. And there was another boat, on the far side. There always is.

It comes up in a net. It's so small. It's got all of its lamps on, all twenty-eight. It didn't know that it could do that. It's so frightened that it's got every one of them lit.

It's calling. It's the same note. It's a good deal higher up.
# The white one
You'd heard about the sound. You'd thought that you had heard it.

It hits the boat like a wall. Every window goes. Dag's got her arms over her head. There's blood coming out of Rill's ears. It goes on, and on. In Underlight, forty miles off, they tell you afterward that every glass in the town fell down off its shelf.

She comes up under the cutter. She comes up with her mouth open. And they hit her with everything that they've got, and she comes again. She comes *again*. And then it's only a light, going away.
# Captain Marrack
"There's your lance," says somebody, in an awful voice. "You've got a clear shot."

It's Captain Marrack. She's saying it to herself. She's on her knees at the rail. The white one's lying alongside, on her blind side, with the blood going up off her like smoke. She's an arm's length away. She's just lying there. She's looking at the place where the light was.

And Isolde Marrack leans out, as far as she can go. She puts her hand flat on that great ruined face.

"I know," says Captain Marrack. "I know. I *know*." {pic=marrackwhale}
! val('people',3), goal('end10')
@ last ship3.look
# The bow
There's nothing out there.
@ bump ship3.helm goal=end10 once
# The Resolute
It's a long way home. Nobody sits down to eat. She follows you. You can see her, off to the side, a long way down, with about four of her lamps still going.

It was you. You'd brought them right to her. You told a room full of people, at Brightwater, that you were going home. And there was that little blue boat, with the lovely varnish, going along with its light on, for anyone to see.

You go to find Hob.
# Hob Tarn
He's in the galley. He's washed up. He's got his hands bandaged, and he's done it himself, and he's got his oilskin on, all buttoned. He's sitting there, on an upturned bucket, looking at the wall.

"She's quite right," says Hob.
? Hob Tarn
He sounds perfectly all right. He sounds like somebody reading you the tides.
- "You held the rope." => h10_rope, people+3
- "Come and have something to eat." => h10_eat, people+1
- "I've got you. Like you had me." => h10_got, people+4, honesty+2
# Hob Tarn {if=h10_rope}
"I did, didn't I?" says Hob. He smiles. It's a lovely smile. It doesn't go in anywhere.
# Hob Tarn {if=h10_eat}
"I've eaten," says Hob. He's looking at the wall. You know that one. You've *said* that one. You look at the bowl, and you look at him.
# Hob Tarn {if=h10_got}
"I know you have," says Hob. He pats your knee, with his bandages. "I know. You're a good boy. You're a good *girl*. You're a good- I'm only tired," says Hob.
# Hob Tarn
"Go up and sit with Dag," says Hob. "She'll be wanting somebody. I'll be up directly. I'm only going to get the bread on."

There isn't any flour. They'd used it all on Tuesday. You think of that when you're halfway up the ladder. You think, *I'll ask him about that.* And Rill shouts.
# Underlight
"There's no lights!" shouts Rill.

You come up over the edge of the shelf. There's the town. There ought to be two hundred and six lamps. It's black, from end to end.

And there's a noise. You take it for the wind. It's coming out of every single window. It's four thousand people, and it's round about the eleventh hour, and they've all just started to *shake*. {pic=darktown}
! act('act11')
''',NIGHT=lambda:[sound('win'),S('The Resolute',"They go back over the side. They leave the nets. Hob's holding one of them up to the lamp. He's got a bruise coming up on his forehead like an egg.\n\n\"What do they want with a net like that?\" says Rill. \"You'd not get a *tenth* of her in there.\"\n\nHob doesn't say anything. He folds it up. He folds it very small."),goal('watch10'),heal,goto('ship2','dag2')],
LOST=lambda:[sound('boom'),goal('after10'),toast('The deck is clear','It was never the deck that they wanted')])
ACT=a
