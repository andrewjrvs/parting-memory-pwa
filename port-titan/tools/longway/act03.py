from places import *
a=Act('act3','Act Three: Small Lies',start=dict(floor='flat'),attacks=False,system='sol',bodies=[ENC],begin=dict(flags=['hush','metteo','stay1','told_ask','saidready','pickcards','lied_sool','saved_merrow','saved_rill','saved_school','took_job','eulogy_never','sums_tomorrow','slept_promised','cost_nothing','spared_skarn'],values=dict(people=22,honesty=36),credits=60,level=5,habit=dict(n=8,day=0)),
  foeLooks=dict(trooper=dict(who='raider',called='Somebody in a scarf'),marksman=dict(who='guard',called='Halcyon watchman'),enforcer=dict(who='bigguard',called='Halcyon watchman'),brawler=dict(who='cor',called='Cor Pell')))
a.goal(('doctor','You are nearly out. Go and see Dr. Sool'),('ned','Dr. Sool can wait. Go to the white stall, in the square'),('errands','Six small errands. None of them will take a minute'),('supper','Bryn says to come to the kitchen. She says that it is not about anything'),('kelp','There are people standing about in the low street'),('alley','Go home through the alley. It is quicker'))
DONE=lambda f,t,x='':[flag(f),val('chores',1),sound('pick'),toast(t,x),goal('supper',ifValue={'chores':'six'}),toast('That is all six','Bryn is asking for you, at the kitchen',ifValue={'chores':'six'})]
fl=flat(a);fl.at('room',5,2,'bottle',sc('bottle','The bottle',use='Look at it'));fl.w_('room',3,'cards',sc('board','The drawings have come down, all but one corner'));fl.at('room',6,5,'list',sc('desk','A list',use='Read it'))
t=town(a,'peg ned ivo merrow ada wim',queue=4,sign='WHY WAIT TO FEEL BETTER?');t.n('low',9,'hallsdoor',sc('frontdoor','Number nine, Kelp Street',art='green',use='Knock'));t.at('alley',1,2,'teo',who('teo',doing='sit'),d=2);t.at('low',13,1,'crowd',mark());t.w_('walk',7,'loft',sc('steps','The stairs to the lamp loft. Somebody has to climb them twice a day',art='gate',then=dict(ifFlag='loftok',art='')))
cl=clinic(a);cl.at('office',3,1,'sool',who('sool'),d=2);dispensary(cl)
cn=clinic(a,'clinicn','The clinic, at night',dark={});cn.L[cn.N['desk']].update(who('sool','desk',doing='slump'),name='Dr. Sool');cn.at('corridor',9,0,'l1',mark());cn.at('corridor',9,1,'l1');cn.at('ward',5,4,'brandt',who('brandt',doing='sit'));cn.at('ward',3,2,'sleeper',body('neptunian','m',4,doing='sit'));dispensary(cn)
for i,(x,b) in enumerate(((16,[4,0,1]),(12,[4,1,2]),(7,[4,2,3]))):
    for z in(0,1):cn.at('corridor',x,z,'light%d'%i,dict(kind='mark',look='scenery',place='light',beat=b,name="The night nurse's lamp"))
cn.e('office',4,'elke',sc('shelf','A small shelf',use='Look'))
k=kitchen(a);k.at('main',4,2,'hob',who('hob',doing='work'),d=0);k.at('main',6,5,'bryn',who('bryn',doing='sit'),d=2);k.at('main',9,6,'party',body('jovian','f',4,'cafe',p('neptunian','m',2),p('terran','f',2)));k.at('main',11,8,'eat1',body('uranian','m',1,doing='sit'))
h=hall(a);h.at('main',3,10,'dag',who('dag','longtable','rill'));h.at('back',1,1,'lorne',body('neptunian','m',4,'cafe',p('uranian','m',1),p('jovian','f',2),called='Lorne'));h.at('main',17,2,'marrack',who('marrack','longtable'))
of=office(a);of.at('room',4,1,'auld',who('auld'),d=2);of.at('books',6,2,'ledger',who('ledger',doing='work'),d=2);of.at('lobby',3,3,'pike',who('pike'),d=2)
l=locks(a);l.at('quay',6,3,'mae',body('neptunian','f',5,'desk',sign='HARBOR',called='The harbor clerk'))
w=wren(a,'wrend','The Wren, tied up',quay=('locks','wren'),whales=SEA,outside=dict(sky='underlight'));w.s_('bunks',0,'tin',sc('locker',"Bryn's locker",art='plain',use='Open it'));w.s_('bridge',1,'ear',sc('station','The ice ear',use='Look at it'));w.s_('galley',2,'seat',sc('locker','The locker where the good cookies are kept'))
g=ice(a,'loft','The lamp loft',38,22,dict(land=(2,9,5,5),pipes=(10,7,8,8),valves=(21,3,8,7),tank=(21,13,9,6),end=(32,8,4,6)),[(7,11,3,1),(15,15,1,2),(15,16,6,1),(18,8,3,1),(25,10,2,3),(29,15,5,1),(33,14,1,2)],('land',1,2,1),view='mine',height=3.5,dark={})
g.at('pipes',4,3,'g1',foes('The loft has its own caretakers','drone','sentry','drone'));g.at('tank',3,2,'g2',foes('Two watchmen, who know you','marksman','enforcer','drone'));g.at('valves',3,2,'engine',sc('engine','The pumps that lift the oil'));g.e('end',2,'valve',sc('valve','The valve for Kelp Street',use='Turn it'));g.at('valves',5,5,'box',crate("A lamplighter's box",potions=1,grenades=1));g.w_('land',0,'hooks',sc('crates','Wicks, and a flask of tea that has gone cold'))
m=a.floor('nine','Number nine, Kelp Street','council',14,12,height=3.2,dark={});m.room('room',2,2,9,7);m.door(6,9,'out',way('The street'));m.start('room',4,5,0);m.n('room',[1,2],'bed',sc('bunks','Her bed'));m.at('room',2,2,'mrshall',body('neptunian','f',7,doing='sit',called='Mrs. Hall'));m.n('room',6,'gap',sc('patch','A clean square on the wall, where there was a stove'));m.at('room',6,3,'night',sc('bottle','Her bottle',use='Look at it'))
pl=a.floor('pells',"Pell's, at the back",'council',18,14,height=3.2);pl.room('shop',2,2,13,4).room('back',2,8,13,4);pl.hall(8,6,1,2);pl.door(15,3,'out',way('The street'));pl.start('shop',11,1,3);pl.n('shop',[1,3,5],'sh',sc('shelves','Rope. Tin. There are hardly any oddments'));pl.n('shop',7,'till',sc('shop','PELL. ROPE, TIN, ODDMENTS'));pl.s_('shop',2,'drw',sc('drawers','Oddments. Most of the drawers are empty'));pl.s_('shop',10,'bar3',sc('barrels','Oil, by the can',art='full'));pl.at('back',3,1,'cor',who('cor',doing='sit'));pl.n('back',10,'cooker',sc('stove','The stove. It is new. There is still a ribbon on the door'));pl.at('back',8,2,'adap',who('ada'),d=0);pl.at('back',11,2,'wimp',who('wim',doing='sit'),d=3)
a.script(r'''
@ start
! card('Two months later.',button='Get up'), goal('doctor')
# Your room
It's ten past four in the morning. It's been ten past four for a while.

Nothing hurts. You want to be clear about that. It's more that your skin has been put on by somebody in a hurry. Your legs want to be somewhere else. Your nose is running. And there's a hole in the middle of you, about the size of a fist, and there's a draft coming through it.

There's one drop left in the bottle. You've held it up to the light, and turned it, and it's one.
# Your room
You take it.

And it does what it does now, which is that nothing happens at all. The draft stops. Your hands stop. You feel quite ordinary. You feel precisely as you used to feel, every day of your life, for free.
! habit(take=True), sound('heal'), spend(12,"You go through your pockets. You do it every morning.\n\nTwo months ago you had {had} credits. Halcyon gives you the first of the day, for your picture. You'd been paying for the others. There are twelve left.")
@ last flat.cards
# The wall
You took the drawings down. They kept looking at you. There's one corner of green crayon left under the pin: *FREIND.*
@ last flat.bottle
# The bottle
It's empty. You've had the cork out, and wiped round the inside with your finger. You've had warm water in it, twice, and drunk the water.
@ last flat.bed
# Your bed
The sheets are wet through, and they're cold. You could change them. You could do a lot of things.
@ bump flat.list goal=errands
# A list
It's in your own writing. It's very neat.

*Lamps, for Merrow. Wim's round. Bryn's book, back to the ship. See how the Doctor is. Something at the hall. Pells, for Mr. P.*

They're nice things to do. Anybody who read it would think so. You've read it several times, to see if anybody would.
@ last flat.list
# A piece of paper
It says TO DO, and then it doesn't say anything.

// ------------------------------------------------------------ the doctor
@ bump clinic.sool goal=doctor once
# Dr. Sool
He has a sheet of paper in front of him, with a column of figures on it. He's been up all night with it. He's got thin, and there's a button missing, and he's so glad to see you that he half gets up.

"Eighty," says Dr. Sool. "And then eighty. And a hundred and twenty, and that was nineteen days ago." He turns the sheet round, so that you can see it. He isn't accusing you of anything. He's a man showing you an X-ray. "It isn't your back, is it?" he says.
? Dr. Sool
It's very quiet. You can hear the little glasses, next door, ringing to themselves.
- "You don't know what it's like." => sool_rage1, anger+1
- "I dropped a bottle." => sool_lie, honesty-5
- "No. It isn't my back." => sool_true, honesty+6
# Dr. Sool {if=sool_rage1}
You're on your feet. You don't remember getting there. You're shouting, and it's a good shout, it's got the whole nine hundred pounds of that beam in it. You held it up for *him*. For *them*. Where was he? Where was anybody?

He's gone back against the wall. He has his hand up in front of his face, and the mitten's on it.
# Dr. Sool {if=sool_lie}
"Did you?" says Dr. Sool. He writes it down. *Dropped.* He looks at the word. "That was the one before," he says, very low. "You dropped the one before."
# Dr. Sool {if=sool_true}
"No," he says. He shuts his eyes. He looks like someone who's been listening for a step on the stairs, and has heard it. "Thank you. No. I've read the trials again, you know. I read them through to the end, this time. There's a page that-" He stops. "I signed it," says Dr. Sool.
# Dr. Sool
"I'd like to do this properly," he says. "I'd like you to come to me. Every morning. I'll give it to you with my own hand: nine, and then eight, and then seven. It'll be unpleasant. I'll be here." He tries to smile. "I've nowhere else to be."

It's what you want. You really do. You can feel yourself wanting it, like a person waving from the far side of a river.

*Nine,* you think. Yesterday, you had twenty-two.
# Dr. Sool
"Monday," you say. "I'll start on Monday."

"Monday," says Dr. Sool. He's so relieved. He shakes your hand, and doesn't notice that it's wet. "I've locked the dispensary," he says. "I thought that I'd better. You do see?"

You see. It's the second door on the right. It's a four-lever lock. He keeps the key in his top pocket, behind the mitten.
! goal('ned')
@ last clinic.sool
# Dr. Sool
"Monday," says Dr. Sool.
@ last clinic.med
# The bandage cart
Somebody's been through it before you. They've folded the bandages up again. It'll have been a nurse.
@ last clinic.glass
# The dispensary
Small blue glasses, in rows. They're all empty.
@ last clinic.brown
# The dispensary
Cough mixture. Iodine. Something for warts. You've read the back of every one of them, in case.
@ last clinic.book
# The doctor's notebook
There's a page that's nothing but adding up. *In, sixty. Given out, forty-one. Left, seven.* He's done it four times, all down the margin, and he's got the same each time.

*I must be doing it wrong,* he's put, at the bottom.
@ last clinic.slips
# A cabinet of little drawers
The bottom one won't shut any more. There's a new card on the front of it. It only says *LOST*.

There are nine in there with your name on. You'd have said that it was three.
@ last clinic.leaflet
# Hush: some questions answered
*Go on with the drops, and it will pass.*

It's the same leaflet. You don't have to read it. You could say it in your sleep.
@ last clinicn.brown
# The dispensary
Cough mixture. Iodine. Something for warts. You've read the back of every one of them, in case.
@ last clinicn.book
# The doctor's notebook
There's a page that's nothing but adding up. *In, sixty. Given out, forty-one. Left, seven.* He's done it four times, all down the margin, and he's got the same each time.

*I must be doing it wrong,* he's put, at the bottom.
@ last clinicn.slips
# A cabinet of little drawers
The bottom one won't shut any more. There's a new card on the front of it. It only says *LOST*.

There are nine in there with your name on. You'd have said that it was three.
@ last clinicn.leaflet
# Hush: some questions answered
*Go on with the drops, and it will pass.*

It's the same leaflet. You don't have to read it. You could say it in your sleep.
@ last clinic.desk
# The desk
There's a drawing under the glass: a large whale, and a small one. MEE AND UNCLE. The large one's wearing spectacles.

// ------------------------------------------------------------ the stall
@ bump town.ned goal=ned once
# Ned, from Halcyon
There's a new picture up. It's of a young whaler with a fine, brown face, hauling on a rope, and laughing. You look for yours. It's underneath. You can see one of your ears.

"Captain!" says Ned. "Forty."
# Ned, from Halcyon
"Forty what?" you say.

"The blue's gone to forty," says Ned. He's every bit as friendly as he ever was. "The ribbon was a promotion. And the Director's account says that it's closed, when you've a run of sixty days without a voyage, and you've-" He runs his finger down the page. "You missed three. You were down as *unwell*." He tuts, in sympathy. "There's a line," says Ned.
? Ned, from Halcyon
Behind you there are thirty people. They've all stopped looking at you, at the same moment.
- "I held up the sea." => ned_sea
- "Just one. I'll pay you on Friday." => ned_friday
- Say nothing, and go to the back => ned_back
# Ned, from Halcyon {if=ned_sea}
"You did!" says Ned. "You absolutely did." He waits, with his eyebrows up, to see whether that comes to forty.
# Ned, from Halcyon {if=ned_friday}
"Everybody's going to pay me on Friday," says Ned. He laughs. He really likes you. "I'll have to buy a bigger Friday."
# Ned, from Halcyon {if=ned_back}
You stand there for an hour and ten minutes. You get all the way to the front. And then you remember that you still haven't got forty credits. You'd honestly forgotten. You'd thought that waiting in line was the hard part.
# The square
It's all right. It's only a matter of being organized. You find a pencil, and you sit down on the rim of the fountain, and you make a list. It's a good list. They're all kind things, and they all want doing, and none of them will take a minute.
! goal('errands'), val('chores',0,how='set')
> Six small errands | Lamps. Wim. Bryn's book. The Doctor. The hall. The Pells
@ early town.ned before=ned
# Ned, from Halcyon
He's up on a box, with his mouth full of nails. He's hanging a picture. He waves the hammer at you.
@ last town.ned
# Ned, from Halcyon
"Forty!" says Ned, and gives you a little wave.
@ last town.queue
# The line
Nobody's chatting today. They're standing very close together, with their collars up. Each of them is looking at the back of the one in front, and counting.

// ------------------------------------------------------------ one: the lamps
@ bump town.merrow goal=errands not=e_lamps
# Merrow
"Twenty-nine," says Merrow. She has her arm in a sling. "I came off the ladder. It's only the wrist. There's two hundred and six to light, and I've lit forty." Her eyes are wet with the cold. "You wouldn't take Kelp Street for me? It's just the one valve. They're all old, down there. They don't like the dark."

"I'd be glad to," you tell her. And you are. You're so glad that your mouth has started to water.
> The lamp loft | The stairs are halfway along Lamp Walk. Merrow has given you the key
! flag('loftok')
@ early town.merrow before=errands
# Merrow
She's got her arm in a sling. She's looking up at a lamp, and then at the ladder, and then at the next lamp. "Don't mind me," says Merrow. "I'm only working it out."
@ last town.merrow
# Merrow
"You're a good soul," says Merrow. She's still looking up at Kelp Street. "It'll come on in a minute," she says. "It takes a minute."
@ bump town.loft not=e_lamps if=loftok
! goto('loft')
# The lamp loft
It's all pipes. The oil comes up warm from the whalers' tanks, and goes off along the ice, to every street in the town. You can hear it going by.

There's a sign: LAMPLIGHTERS ONLY. AUTOMATIC CARE IS TAKEN OF THIS PLANT.
@ last town.loft not=loftok
# The lamp loft
An iron gate, and a padlock. Merrow has the key on a string round her neck. Nobody else has ever asked for it.
@ last town.loft
# The lamp loft
It goes up, and it comes down. There's nobody in it.
@ last loft.engine
# The pumps
*Thump,* they go. *Thump.* You find that you've been matching them with your foot.
@ last loft.hooks
# Merrow's shelf
There's a stub of pencil on a string, and a card with two hundred and six ticks on it, and a date, and two hundred and six ticks. It goes back for thirty years.
@ meet loft.g2 once
# A watchman
"It's all right," says the older one. He's lowering his lantern. "It's only the captain. It's the one who held up the-"

He sees the cup in your hand. He looks at it for just a moment too long.
@ win loft.g2 once
# A watchman
You know him. He was in the chapel. He'd brought a pie.

You didn't need to hit him again, at the end there. You were thinking about the valve.
@ bump loft.valve not=e_lamps
# The valve
Kelp Street. It says so, in Merrow's writing, on a luggage label. It's a little brass wheel.

If you opened it, the lamps would come on, all down the street. Forty of them. And if you didn't, and you undid the collar underneath instead, and you held the cup just there...

It isn't Hush. It's only what they make it from. It burns all the way down, and it tastes of fish and pennies.
? The valve
It takes the whole street's worth to do what one drop used to do.
- Fill the cup => cup1
- Fill the cup, and your flask => cup2
- Tell yourself that you'll light it afterward, and fill the cup => cup3
! habit(take=True)
# The valve
You sit there, with your back against the warm pipe, until the thumping goes a long way off.

By the time that you think of the wheel again there's nothing in the pipe to light. You turn it anyway. You turn it on, and off, and on. You want it to have been turned.
! DONE('e_lamps','Lamps, for Merrow','Kelp Street is dark'), goto('town','loft')

// ------------------------------------------------------------ two: Wim's round
@ bump town.wim goal=errands not=wimbag
# Wim Pell
He's sitting on a coil of rope, with a canvas bag in his lap. He's only got the one glove. "I've eleven still to do," says Wim. "I've got to be home for Mom. She's not supposed to be on her own when she's-" He stops. "She's got a cold."

"Give me one of them," you say. "I'll do Mrs. Hall."

He looks up at you. His whole face opens. You held up the sea. And now you've come to help him with his round.
# Wim Pell
"You've got to put it *in* her hand," says Wim. "She can't see it, if you put it down. And you've got to wait, and ask her if it's all right. She always says that it's all right. But you've got to ask."

He writes it down, on his list, in capitals. CAPTIN DOING NO. 9. He puts a star.
! flag('wimbag')
> Mrs. Hall | Number nine, Kelp Street. It is along the low street
@ early town.wim before=errands
# Wim Pell
He's counting what's in his bag. His lips are moving. He holds up one finger, for you to wait, and he starts again.
@ last town.wim
# Wim Pell
"Did you ask her if it was all right?" says Wim.

You tell him yes.
@ bump town.hallsdoor if=wimbag not=e_wim
# Number nine
"It's open," says a voice. "It's always open, dear. Watch the step."
! goto('nine')
@ last town.hallsdoor
# Number nine
It's dark in there. You don't knock.
@ last nine.out
! goto('town','hallsdoor')
@ last nine.gap
# The wall
There's a clean square where the stove was. Somebody has put a vase in front of it.
@ last nine.bed
# The bed
It's been made round her. Somebody comes in and does that. It'll be the boy.
@ last nine.night
# Her table
A cup of water, a comb, and a picture of a man in a whaler's hat. There's yesterday's bottle. She's put it upside down in the saucer, to get the last of it.
@ bump nine.mrshall not=e_wim once
# Mrs. Hall
She's very old. She worked the flensing deck for forty years, and her hands have closed up, like a bird's feet, and they won't open any more. You can see what it costs her to turn her head.

"Is that Wim?" she says. "No. That's a big step. Is that the captain? Oh, he said. He said that you might." She's trying to sit up for you. She's trying to do something about her hair. "I'm sorry about the light," says Mrs. Hall. "I don't know what's wrong with the light."
# Mrs. Hall
It's in your hand. It's wrapped up in blue paper, with her name on. It's *tonight*. It's her whole night.

"It's the evenings that are bad," says Mrs. Hall. "I'm all right once I've had it. I count the steps on the stairs." She laughs. "You'll think that I'm a silly old woman."
? Mrs. Hall
There's a cup of water on the table.
- Put the water in the bottle => water1, honesty-8, people-4
- Put half of the water in the bottle => water2, honesty-7, people-4
- Give it to her => water3
# Mrs. Hall {if=water3}
You put it in her hand. You do. You get as far as the door, with your hand on the latch. You could weep, you're so proud of yourself.

And then you think that she'd never miss *some*. And you go back, and you say, "Here, let me help you with the cork."
# Mrs. Hall
She holds it under her tongue, with her eyes shut, as she's been told. You can see her waiting for it.

"Is it all right?" you ask her. You promised Wim.

"It's lovely," says Mrs. Hall. She's feeling for your hand. She pats it. "It's just a bit slow tonight. You go on, dear. You'll have things to do."
! habit(take=True), DONE('e_wim',"Wim's round",'It was only the one door'), goto('town','hallsdoor')
@ last nine.mrshall
# Mrs. Hall
"It'll come," says Mrs. Hall. She's breathing through her nose, slowly, in and out. "It'll come in a minute."

// ------------------------------------------------------------ three: the tin
@ last locks.mae
# The harbor clerk
"I've been meaning to say," says the harbor clerk. "You're four weeks behind, on the berth. It's not like you." She goes back to her knitting. She doesn't look up again until you've gone by.
@ last locks.wren
! goto('wrend')
@ last wrend.bunks
# Bryn's bunk
It's made, with the corners tucked in. She's got a picture over it of a Titan pilot's badge, cut out of a magazine. She's measured it, and drawn it on her own collar in chalk, to see.
@ last wrend.galley
# The galley
A pot of something, with a plate on top, and a note: *for when you get in. B.* It's been there since Sunday.
@ last wrend.radio
# The radio
You keep it turned down. People were calling.
@ last wrend.glass
# The window
There's a face in it. You look at it for a good while before it does anything that you recognize.
@ last wrend.map
# The chart
Bryn has penciled in a line from here to Titan. It's got every hour marked on it. The first of the month has a ring round it, and EXAM!!!!
@ bump wrend.tin goal=errands not=e_tin once
# Bryn's locker
You're bringing her book back. *Principles of Ice Approach.* You borrowed it in the autumn. You're going to put it in her locker, and go.

And there's the tin.
# Bryn's locker
It's a cookie tin. It rattles. It says EXAM on it, and DON'T TOUCH, and under that, *(Captain can touch in an emergency).*

Two hundred and twelve credits. She's been putting in four a week since she was sixteen.
? Bryn's locker
It's only until Friday.
- Take forty => tin40, honesty-6, people-3
- Take two hundred, and leave twelve, so that it rattles => tin200, honesty-9, people-4
- Put the lid on, and go as far as the ladder, and come back => tinback, honesty-6, people-3
# Bryn's locker {if=tin40}
You take forty. That's all you need. And you stand there, with the lid in your hand, and do a sum. Forty's a day. There are five days until Friday.

It's only *sensible* to take two hundred.
# Bryn's locker {if=tinback}
You get right up to the top of the ladder. You can see the lights of the quay. And then you're back in front of the locker, and you've no memory of the ladder in between.
# Bryn's locker
You put the book in on top. It looks nice. It looks as though somebody's been kind.

You notice that there's a folded paper in the lid. It's the form. It says *Name of supervising captain*. And she's filled it in, already, in her best writing, and left a space for you to sign.
! DONE('e_tin',"Bryn's book, back to the ship",'An emergency'), pay(200,'Cash')

// ------------------------------------------------------------ four: the doctor, at night
@ bump town.d_clinic goal=errands not=e_doc
# The clinic
You only want to see how he is. It's one in the morning. He'll be asleep. So you'll see that he's asleep, and that'll be a weight off your mind.

There's a window round the side that doesn't shut. You happen to know.
! goto('clinicn')
> The night nurse | She swings her lamp along the corridor. Angry when it is dark
@ last clinicn.out
! goto('town','d_clinic')
'''+''.join(r'''
@ step clinicn.light%d
# Nurse Brandt
"Who's that?" says the nurse. The light comes round, and it goes up you, from the boots. "Oh! Captain. You gave me a turn. Couldn't you sleep, you poor thing?" She walks you all the way back to the door with a hand under your elbow. She tells you to have some warm milk.
! goto('clinicn','out')'''%i for i in range(3))+r'''
@ last clinicn.brandt
# Nurse Brandt
She's got her back to you, and she's knitting. It's something small, in red.
@ last clinicn.sleeper
# Somebody in a chair
It's the watchman from the harbor. He's got a blanket round him, and his teeth are chattering. "Is it morning?" he says. You put your finger to your lips.
@ last clinicn.med
# The bandage cart
Nothing. You do all three shelves.
@ bump clinicn.elke not=saw_elke once
# A small shelf
He's asleep, with his cheek on the desk, and his glasses pushed up. His jacket's on the back of the chair. The key's in the top pocket.

There's a shelf beside him. It wasn't there before. It has a jar of whale's teeth on it, and a shoe, and a book about deserts.
# A small shelf
Somebody has been writing in an exercise book. It isn't a child's writing. *She would have heard them digging,* it says. *If she was alive until the Friday she would have heard them digging, and she would have known that we were coming. Ask the captain again about the sound. Ask kindly.*

It says it on every page.
! flag('saw_elke')
@ last clinicn.elke
# A small shelf
A jar, a shoe, a book about deserts.
@ bump clinicn.desk if=saw_elke not=e_doc once
# Dr. Sool
You put two fingers into his top pocket. You have to move the mitten, to get at the key. It's warm.

"Elke?" says Dr. Sool.

He doesn't open his eyes. He's smiling a little.
? Dr. Sool
You stand there, with the key in your hand. You don't breathe.
- "Yes. Go back to sleep." => was_elke, honesty-8
- Say nothing => was_nobody
- "It's only the captain." => was_captain, honesty-2
# Dr. Sool {if=was_elke}
"You're cold," says Dr. Sool. He sounds so happy. He turns over his other cheek, and he sighs, right down to his boots, as though somebody had taken a pack off his back. And he sleeps.

You'd like to be able to say that you didn't do the voice.
# Dr. Sool {if=was_nobody}
He waits. You watch his face. You watch it remember.
# Dr. Sool {if=was_captain}
"Oh, good," says Dr. Sool, in his sleep. "You'll know what to do."
# The dispensary
It's a four-lever lock, and it's very well oiled. They're all there, in rows. They start to ring when you open the door. Every one of them, all together, like something small and frightened trying to warn somebody.

You take one. And you take another one, so as not to have to come back. Then you take the shelf.
! habit(take=True), lock('stored',False), DONE('e_doc','See how the Doctor is','He is asleep'), goto('town','d_clinic')
@ last clinicn.desk
# Dr. Sool
He's asleep, with his cheek on the desk.

// ------------------------------------------------------------ five: the hall
@ last hall.dag
# Dag and Rill
"Lend us a tenner," you say.

"I lent you a tenner," says Dag. She isn't angry. It'd be easier if she were. "I lent you one on Monday. I said, what's it for, and you said it was a present for Bryn."
@ last hall.marrack
# Captain Marrack
She doesn't look up. She takes her purse off the table, and she puts it in her coat.
@ last hall.bones
# The jaw
You walk round it, these days.
@ last hall.fire
# The fire
You can't get warm. You've got your hands so close that somebody takes hold of your sleeve, and moves you back.
@ bump hall.lorne goal=errands not=asked_lorne once
# Lorne
"New money," says the man with the cards. Then he sees who it is. "No, it isn't," he says.

"I'm not here to play," you say. "I'm here to sell."
# Lorne
"I don't want your boots," says Lorne. "I've a room full of boots." He shuffles. "I'd give you a hundred for a good ice ear, though. I've a buyer with a long tunnel, and a nervous wife."

An ice ear's a brass box with a needle in it. It listens to the ice over your head. If the ice so much as clears its throat, it rings a bell. There's one on the Wren. Every ship down here has one. You'd have to be mad to sleep under this roof without.
! flag('asked_lorne')
> The ice ear | It is in the wheelhouse of the Wren, at the locks
@ bump wrend.ear if=asked_lorne not=got_ear once
# The ice ear
It's ticking. The needle moves, and comes back. It sounds like somebody asleep.

It's four screws. You've got a screwdriver with you. You'd put it in your pocket this morning, before you'd ever talked to Lorne, for no reason that you could think of.
? The ice ear
You can always buy it back. And nobody's sleeping aboard just now. There's only Bryn.
- Take it out => ear1, honesty-5
- Take it out, and hang a cloth over the hole => ear2, honesty-8
# The ice ear
It goes on ticking all the way up the quay, under your coat, against your ribs.
! flag('got_ear')
@ last wrend.ear
# The ice ear {if=got_ear}
There are four small holes, and a clean place.
# The ice ear {not=got_ear}
It listens to the ice. Bryn dusts it.
@ bump hall.lorne if=got_ear not=e_hall once
# Lorne
He puts it to his own ear, and he listens. "Eighty," says Lorne.

"You said a hundred."

"I did," says Lorne. "But you were a different color then." He counts it out. He doesn't enjoy it. He's a man who's seen a great many people on the other side of this table, and he used to remember all of their names. "Whose is it?" says Lorne.

"Mine," you say. It is. You don't know why it should be the worst lie of the day.
! DONE('e_hall','Something at the hall','You can always buy it back'), pay(80,'Cash')
@ last hall.lorne
# Lorne
"Boots," says Lorne to the others, without looking round, "are always next."

// ------------------------------------------------------------ six: the Pells
@ last office.desk
# The front desk
"Can I help you?" says the girl at the desk. She used to say your name.
@ last office.ledger
# Ledger
"{Taken 401}," says Ledger. And then, because nobody else is near, he puts down his pen. "I'm not able to stop counting," he says. "I wanted you to know that it isn't personal."
@ last office.auld
# Director Auld
"You've been unwell," says Vesna Auld. "I was so sorry to hear it. I've put you down for Thursday week. All the ships are standing a watch on the school roof, one night each: the ice has been moving. It's just a matter of staying awake." She touches your sleeve. "It pays in blue," she says. "I thought that you'd like that."
! flag('knows_watch')
@ bump office.pike goal=errands not=pike_job once
# Mr. Pike
He's a Martian, built like a safe. He does things for Halcyon House that don't go in the annual report. He has a clipboard, and lovely manners.

"Pell, of Rope, Tin and Oddments," says Mr. Pike. "Three months behind, for two persons. There's a stove. I'd go myself, but they know my knock." He holds something up, between two fingers. It catches the light. "They'd let *you* in," says Mr. Pike.
? Mr. Pike
It's a full one. The seal's not broken.
- "It's only a stove." => pike1
- "I'll talk to them." => pike2
- "Give me half of it now." => pike3, honesty+1
# Mr. Pike {if=pike3}
"Oh, I like you," says Mr. Pike. "So few people skip to the end."
! flag('pike_job')
> The Pells | The shop on the low street
@ last office.pike
# Mr. Pike
"No hurry," says Mr. Pike. He looks at his watch, and smiles at it.
@ bump town.ada if=pike_job not=e_pell
# Ada Pell
"Come through!" says Ada Pell. She has a bright spot on each cheek, and she hasn't done her buttons up right. "Come through, come through. Wim said that you did Mrs. Hall. I said, that's who they ought to put on the bottles. Cor! Cor, love, it's the captain!"
! goto('pells')
@ last town.ada
# Ada Pell
The shutter's down. You can hear somebody in there, walking up and down, up and down.
@ last pells.out
! goto('town','ada')
@ last pells.wimp
# Wim Pell
He's got a school book open. It's upside down.
@ last pells.sh
# The shelves
Rope, and tin.
@ last pells.adap
# Ada Pell
"He's a *love*, that boy," says Ada Pell. "I don't know what we'd do. He does everything. He does all of it." She's scratching the inside of her arm. She doesn't know that she is.
@ bump pells.cooker if=pike_job not=e_pell once
# The stove
Wim bought it. It took him nine weeks, at a penny a bottle. There's a ribbon on the door, and a card that says MOM.

"It bakes lovely," says Ada. "I'm going to do a cake in it, when I'm feeling more-" And she sees where you're looking. She sees the clipboard. It doesn't take her long. They've been waiting for somebody to come, and the only surprise is who.

"Oh," says Ada Pell. "Oh, no. Not you."
# Wim Pell
"It's a mistake, Mom," says Wim. He's got up. He's standing in front of it, with his arms out. He's twelve years old, and he comes up to about your second button. "It's all right. It's the captain. It's just a mistake." He's looking up at you. He's waiting for you to tell them.
? The stove
You've got the seal of that bottle in your mind, like a small clean moon.
- "Move, Wim." => pell_move, people-5, anger+1
- "It's only for a few days." => pell_days, honesty-5, people-3
- Don't say anything. Take hold of the handle => pell_handle, people-4
# Cor Pell
You've never seen Cor Pell awake. He gets up off his stool a bit at a time, like a man coming up out of deep water, and he looks at his boy, and at his wife. He looks at the ribbon.

"No," says Cor. His voice has rust on it. "No. I think not."
! fight('Cor Pell, wide awake','brawler',fists=True,allies=[])
# Cor Pell
He was a big man once. He's got nothing to hit you with. He keeps on getting up, and that's the whole of it. He gets up four times. You hear Wim counting.

And the fifth time, he lies there, with his cheek on the boards, and he looks at you, and he isn't even angry. He's ashamed. He's lying there, and it's *him* that's ashamed.
# Wim Pell
Nobody says anything while you get it through the door. It sticks, and you have to go back, and turn it.

"You've got to lift it from the *bottom*," says Wim. He's crying so hard that you can scarcely make it out. "You'll break it. You've got to lift it from the bottom."

He comes and takes the other end.
! DONE('e_pell','Pells, for Mr. P.','It is only a stove'), habit(take=True), val('people',-2), goto('town','ada')
@ last pells.cooker
# The stove
There's a clean square on the wall.
@ last pells.cor
# Cor Pell
"...in a minute," says Cor Pell, in his sleep.

// ------------------------------------------------------------ supper
@ last town.peg
# Peg Ottery
"Nothing for you today, love," says Peg Ottery, quickly, before you've opened your mouth. She's moved the money box.
@ last town.ivo
# Old Ivo and Nan
Nan's playing both sides. "He's gone for a nap," she says. "He's got a cough. They've given him something for it." She moves one of his men, and puts it back. "He'd not have done that," says Nan.
@ bump kitchen.bryn goal=supper once
# Bryn
They've kept you a place. That's the first thing that frightens you. {{crew} won't meet your eye.|There's nobody else on the bench.} Hob has his back turned, and he's washing a pan that's clean.

"It's not about anything," says Bryn. She has the cookie tin on her knees.
# Bryn
"So, I've miscounted," says Bryn. She laughs. It comes out wrong. "I'm such an idiot. I thought that I had two hundred and twelve, and I've got twelve. So I must've-" She turns the tin round. She's got a smudge on her nose. She's been at it all night, looking for the mistake in her adding. "I've been through it nine times. I just thought, you're good at math. I thought that you might see what I did."
? Bryn
She *knows*. You can see it. It's standing right behind her eyes, with its hat in its hands. She's holding the door shut on it with both arms. All that she needs is for you to help her push.
- "You must have miscounted." => tin_count, honesty-9
- "Wim was aboard last week, wasn't he?" => tin_wim, honesty-14, people-5
- "It was me." => tin_me, honesty+10, people+3
# Bryn {if=tin_count}
"Yes," says Bryn. "That's what I thought." She puts the lid back on. It takes her three goes. "That's good, then. That's just me being stupid."

Something has gone out of her face. You'd never noticed that it was there. It had been there every day since the spring.
# Bryn {if=tin_wim}
Nobody in the room moves.

"Wim?" says Bryn. "*Wim* Pell?"

"I'm only saying," you say. "He needs money. I'm not blaming him."

She looks at you for a very long time. And she nods. And you see her decide to believe it, because the other thing's too big to get through the door. There's a whole family in this town that'll never be let into a shop again, and it took you eight words.
# Bryn {if=tin_me}
It's as though somebody had opened a window in there. "Okay," says Bryn. "Okay. Right." Her chin's going. "You could have *asked*. It says on the tin. I'd have given it to you." She wipes her nose on her wrist. "What was it for?"

And you say, "Fuel."

You were so nearly out. You had one foot on the ground.
# Hob Tarn
Hob puts down the pan.

"I'm going to say this once, in front of people," says Hob, "because that's how it was said to me. You're sick. It isn't your back. You've robbed everybody in this room, and they're sat here with the soup getting cold, because they'd still sooner that it was a mistake." He's got a voice like a cart going over a bridge. "I've a bed upstairs. It's been empty for a while. You can have it tonight."
? Hob Tarn
They're all looking at you. They look so *hopeful*. You've never hated anybody so much.
- "I can stop whenever I like." => hob_stop, anger+1
- "Monday. I'm starting on Monday." => hob_monday, honesty-3
- "Look who's talking." => hob_cruel, anger+2, people-3
# Hob Tarn {if=hob_stop}
"Yes," says Hob. "I stopped eleven times."
# Hob Tarn {if=hob_monday}
"It's always a Monday," says Hob. "I never heard of anybody starting on a Wednesday."
# Hob Tarn {if=hob_cruel}
"That's right," says Hob. "That's who's talking."
# Hob Tarn
You've knocked the bench over. You're at the door.

"Thursday," says Bryn. She's followed you. She's holding on to the back of a chair. "It's our night for the watch. The school roof. If you're not- I could do it by myself, Captain. Or we could tell them that we can't."

"I said I'd be there," you say, "and I'll be there."

"Okay," says Bryn. {She looks at you, one more time, as she looked at the whale.|She watches you go.}
! spend(12,"You had {had} credits on you this morning, and some of them were Bryn's.\n\nYou'd stopped at the stall, on your way to the kitchen. You'd told yourself that it was so as to be able to sit still. There are twelve left. It's what you left in the tin."), goal('kelp'), flag('kelp3')
@ last kitchen.hob
# Hob Tarn
"Door's never locked," says Hob. He's stopped mentioning that he's only mentioning it.
@ last kitchen.bryn
# Bryn
She's adding something up, on the back of an envelope. Her lips are moving.
@ last kitchen.chair
# The empty chair
A clean napkin. You think that somebody ought to sell that chair.
@ last kitchen.party
# The long table
They move their bowls in a bit, as you go past.
@ last kitchen.eat1
# A man with a bowl
"You have mine," he says. "I've only had half."

// ------------------------------------------------------------ Kelp Street
@ step town.crowd goal=kelp once
# Kelp Street
It's pitch dark. There are a dozen people outside number nine, with lanterns. They've got their coats on over their nightclothes. Nobody's talking.

"She went on for hours," says a man. He's holding his hat. "You could hear it at the end of the street. She wasn't one to shout, either. She kept saying that she was sorry for the noise."
# Kelp Street
"She'd had her drops," says somebody else. "The boy says. She'd had them, and they never touched it. Like water."

"And there was no light," says the man with the hat. "We couldn't find the stairs. By the time we'd found the stairs..."

They see you, then. They make room for you. Somebody puts a hand on your back. *It's the captain,* they say, *let the captain through.*
# Wim Pell
He's on the step, with the canvas bag on his knees.

"I've looked it up," says Wim. "It was a good bottle. I had it in my own hand." He's gone over it, and over it. You can tell. "You asked her, though? You asked her if it was all right?"
? Wim Pell
There's a lantern on the ground, and it lights him from underneath, as if he were just about to tell you a ghost story.
- "I asked her." => wim_asked
- "She said that it was lovely." => wim_lovely
- Put your hand on his head, and go => wim_go
# Wim Pell
"I must've kept it too warm," says Wim. "In my coat. I must have spoiled it." He nods, slowly. He's found it. He's going to carry it about with him for a long time, and it's bigger than he is.

And he'll tell you that it's all right. He's always got it.
! val('honesty',-6), val('people',-4), flag('mrshall_died'), goal('alley')
> Number nine | Go home. There is a quicker way, by the alley
@ bump town.teo goal=alley once
# Teo Lund
He's sitting on the step by the trash cans, at the end of the alley, where the roof's come in. He's got a candle. He looks like something that's been left out. But he lifts one finger, when he sees you, as though he'd been keeping the table.

"Now, *there's* a face," says Teo. "Have you got any?"

You've got a shelf and a half.
# Teo Lund
It's such a relief. You don't have to do your face for him. You sit there, side by side, in the dirt, and pass it across, and neither of you says a word until it's there.

"I've a confession," says Teo, after a while. "I never went home in the spring."

"It isn't spring," you say.

"Isn't it?" says Teo.
# Teo Lund
He's got something inside his coat. He shows you. It's letters. There are nineteen of them, all stamped, and tied up with string, and they've all got the same name on. *Mirrin Lund, Calder's Row, Venus.* "I write them," he says. "I write them every week. I've never missed. Only then I need the price of the stamp, so I steam it off." He's laughing. There are tears running into his ears. "I've got a whole *book* of jokes here. She must think that I'm dead."
? Teo Lund
The candle's nearly gone. Something comes down from the roof, a small piece, and breaks on the ground between your feet. Neither of you moves.
- "Mail them tomorrow." => teo_post
- "We could stop. You and me. On Monday." => teo_monday
- "What does the man on the rock write?" => teo_joke
# Teo Lund {if=teo_post}
"Tomorrow," says Teo. He puts them back in his coat, next to his skin. "That's what I'll do. That's the very day."
# Teo Lund {if=teo_monday}
"On *Monday*," says Teo. He puts out his hand, very solemnly. You shake on it. You both mean it. You'll never mean anything so much again, and you'll neither of you remember it.
# Teo Lund {if=teo_joke}
"Ah," says Teo. He thinks about it. He thinks for a long time, with his mouth a little open. And you watch him find out that he can't remember.

"It'll come to me," says Teo.
# The alley
You've still got the list. You take it out, to cross things off.

*Lamps. Wim. Bryn's book. The Doctor. The hall. The Pells.* You did them all. You look at it, by the last of the candle. And it's the strangest thing. You'd have sworn that it was six.

It's the same word, every time. It's only written differently. {pic=alley}
! habit(take=True), act('act4')
@ last town.teo
# Teo Lund
"Have you got any?" says Teo Lund.
''')
streets(a,dict(d_flats='flat',d_clinic='clinic',d_office='office',d_kitchen='kitchen',d_hall='hall',d_locks='locks'),closed=dict(d_chapel="You can see one small lamp, through the ice. You don't go in."))
ACT=a
