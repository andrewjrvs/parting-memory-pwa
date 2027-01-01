from places import *
from act04 import F3
F4=F3+['merrow_list','shoes_off','ear_mended','ear_found','walks','saw_drills','gotit1','kids_out','saw_got','crewleft','parted2','b_sorry','bryn_lost','burned_proof']
a=Act('act5','Act Five: The Bottom',start=dict(floor='bunk'),attacks=False,system='sol',bodies=[ENC],begin=dict(flags=F4,values=dict(people=2,honesty=18,anger=2),credits=0,level=6,habit=dict(n=18,day=0),alone=True),broke=True,
  foeLooks=dict(trooper=dict(who='guard',called='One of his friends'),brawler=man('martian','m',2,'Somebody from the low road'),breaker=man('jovian','m',2,'Somebody large, from the low road'),enforcer=dict(who='raiderf',called='A man with his coat off')))
a.goal(('out','Find some'),('scrape','There is work, at the scraping yard. Take the low road'),('tank','Get into the tank'),('home1','Go back to the bunk'),('pit','Lorne has a job for you, at the pit'),('floor','Get up. That is what they pay for'),('sool','Somebody is asking for you, at the pump'),('coat','Go and see Lorne, by the pit'),
  ('sign','A Halcyon man is waiting, by the stairs'),('grate','It is warm by the grate'),('teo','Teo has not moved for a while'),('up','Go up'),('step','There is a light, at the corner'))
W=[dict(at=[30,40],up=-16,size=1,ring=10,speed=.3)]
b=ice(a,'bunk','The Low Dark',22,16,dict(room=(2,2,12,7),nook=(16,3,4,5)),[(14,5,2,1)],('room',6,3,2),height=3,fps=True,dark={});b.door(7,9,'out',way('Outside'))
b.sleepers('room',[1,2,4,5,8],'bunks',*(bed(r,g,n,'curl') for r,g,n in(('terran','f',2),('neptunian','m',4),('uranian','f',5),('jovian','m',2),('venusian','f',1))));b.n('room',10,'mine',sc('bunks','Your bunk',use='Lie down'));b.at('room',2,4,'pip',who('pip',doing='sit'));b.at('nook',1,2,'teo',who('teo',doing='sit'));b.s_('room',1,'bucket',sc('bucket','A bucket'));b.w_('room',3,'wall',sc('board','The names on the wall',art='names'))
d=a.floor('low','The Low Dark','abyss',46,30,fps=True,dark={},height=6,whales=W);d.plan='low'
d.room('bunks',2,12,7,6).room('road',11,11,9,8).room('pump',12,2,8,6).room('yard',12,22,9,6).room('pit',24,20,10,7).room('stairs',36,11,8,8).room('mid',23,10,10,7).room('grate',25,2,9,5)
for r in((9,14,2,2),(15,8,2,3),(15,19,2,3),(20,13,3,2),(21,24,3,2),(28,17,2,3),(33,13,3,2),(29,7,2,3)):d.hall(*r)
d.start('bunks',2,2,1);d.w_('bunks',2,'inn',sc('hole','The way in to the bunks',use='Go in'));d.s_('yard',4,'yardd',sc('tank','The scraping yard. There is a tank with a hole in the side',use='Climb in'));d.n('pump',4,'pumpx',sc('pump','A pump. It is the only water down here'));d.at('pump',3,2,'sool',who('sool',only=dict(ifGoal='sool')),d=2);d.e('pit',3,'pitd',sc('stepsdown','The pit',art='ladder',use='Go down'));d.at('pit',4,1,'lorne',body('neptunian','m',4,'desk',sign='ANYTHING',called='Lorne'));d.at('stairs',4,3,'pike',who('pike','writing',only=dict(ifGoal='sign')),d=3);d.e('stairs',4,'up',sc('steps','The stairs up to the town',use='Go up'));d.n('grate',4,'gr',sc('grate','A grate, in the wall. There is warm air coming out',use='Sit under it'))
d.at('mid',5,3,'folk',body('neptunian','m',4,'talk',p('terran','f',1),p('jovian','m',1)));d.at('road',2,2,'r1',sc('icerocks','Ice'));d.at('road',6,5,'r2',sc('icerocks','Ice'));d.at('mid',2,5,'r3',sc('icerocks','Ice'));d.at('road',5,2,'man',body('uranian','m',7,doing='sit'));d.at('stairs',2,6,'skarnm',body('neptunian','f',4,doing='sit')) if False else None
t=ice(a,'tank','Inside the tank',24,12,dict(a=(2,3,5,5),b=(9,2,6,8),c=(17,3,5,5)),[(7,5,2,1),(15,5,2,1)],('a',1,2,1),view='deep',height=3,fps=True,dark={});t.w_('a',2,'out',sc('hole','The hole that you came in by',use='Climb out'));t.n('b',1,'s1',sc('crystals','A seam. It is still wet',use='Scrape it'));t.s_('b',4,'s2',sc('crystals','A seam. It is still wet',use='Scrape it'));t.n('c',3,'s3',sc('crystals','A seam. It is still wet',use='Scrape it'));t.at('b',4,1,'scraper',body('terran','m',1,doing='work'))
r=a.floor('pitx','The pit','arcade',18,16,height=5);r.room('ring',3,3,11,9);r.door(8,12,'out',way('The ladder'));r.start('ring',5,6,0);r.n('ring',[2,3,7,8],'crowd',body('neptunian','m',4,'stands',p('jovian','f',4),p('terran','m',2),p('uranian','m',1)));r.at('ring',5,2,'man',body('jovian','m',4,doing='spar') if False else who('dag') if False else body('jovian','m',4,called='The caller'),d=2)
u=town(a,'',id='top',name='Underlight, late',queue=0,dark={});u.at('square',5,2,'lump',body('terran','m',1,doing='sit'));u.n('square',7,'stallm',sc('stall','OPEN AGAIN AT SIX'));u.at('walk',1,4,'merrow',who('merrow'));u.at('alley',1,4,'mk',mark())
kd=ice(a,'kstep',"Hob's kitchen, the step",14,12,dict(st=(2,3,9,6)),[],('st',4,4,0),view='underlight',height=5);kd.door(6,2,'door',way("A green door, with a light under it"));kd.w_('st',2,'bins',sc('bins','The trash cans'));kd.e('st',3,'bench',sc('doorstep','A step'));kd.n('st',1,'pail',sc('bucket','Onion skins, in a bucket',art='onion'))
a.script(r'''
@ start
! card('Nine weeks later.',button='Wake up'), goal('out'), flag('broke5')
# The Low Dark
There's a part of Underlight that isn't on the map in the harbor. It's underneath, and round the back. They dug it out for the first pumps, and then they got better pumps. The whales' light doesn't come this far. It comes up under everybody else.

You've been here since the morning after. You've got a bunk, and half of a blanket.
# The Low Dark {if=spared_skarn}
Skarn kept it for you. She'd said that she would. She didn't crow about it. She moved her feet.
# The Low Dark {if=sold_skarn}
"She said that I was to keep you one," said the girl with the bucket, when you came down the steps. "When they put her on the ship. She made me promise." She looked at you, for a while, with nothing in her face at all. "It's that one," she said. "By the drip."
# The Low Dark
You're awake. That's how you know that it's gone.

It isn't even for the quiet, now. You can't remember when you last had any quiet. It's just so as to be able to stand up.
! spend(0,"You had {had} credits, when you came down the steps. It all went on Hush. It lasted for eleven days, and after that it was your boots.\n\nThere's some string in there. There's a spoon.")
@ last bunk.bunks
# A bunk
Somebody's lying with their face to the wall. They're awake. Everybody's awake.
@ last bunk.mine
# Your bunk
It's wet. It's by the drip.
@ last bunk.wall
# The wall
Names, and days. TOMAS. 9 DAYS!! Somebody's drawn round that one, as if it were a saint.

You know where you'd go. You look for a clean bit, and there isn't one.
@ last bunk.bucket
# The bucket
It's been rinsed. She rinses it every hour.
@ bump bunk.pip goal=out once
# Pip
She's ten, and she's called Pip. She never had it herself. She was born down here, and her father was called Tomas. She goes round with the bucket, and a cloth, and she doesn't like anybody, and she's never missed a bunk.

"You were shouting," says Pip. "You said, *nineteen*. You said it all night."
? Pip
She wipes your chin. She does it hard, as you'd do a table.
- "Have you got any?" => pip_any
- "Thank you." => pip_thanks, honesty+2
- "What day is it?" => pip_day
# Pip {if=pip_any}
"No," says Pip. "And if I had I'd put it down the hole."
# Pip {if=pip_thanks}
She stops. She has to think what you say to that. "It's only so as you don't choke," says Pip.
# Pip {if=pip_day}
"It's the same one," says Pip.
# Pip
"There's scraping," she says. "At the yard. They've got a tank in off the *Resolute*. They want people who'll fit."
! goal('scrape')
@ last bunk.pip
# Pip
"Nine nines," says Pip, to nobody.
@ last bunk.teo goal=out
# Teo Lund
"Morning!" says Teo Lund. He hasn't any idea whether it is. He's got so thin that his grin looks too big for him, like a borrowed coat. He came down a week after you did. He said that he'd heard the rooms were good. "I've thought of a new ending," says Teo. "For the diver. No, it's gone. It was there when I had my hat on."
@ last bunk.teo
# Teo Lund
"Have you got any?" says Teo. And then he sees your face, and he says, "No. No, well. Nor me. Budge up."
@ last bunk.out
! goto('low','inn')
@ last low.inn
! goto('bunk','out')
@ enter low once
# The low road
You keep a hand on the wall. Nobody's got a lamp, except for the one or two who've still got something to steal. You go by the sound: there's the pump, and the drip. Somewhere up over your head, through about forty feet of ice, there's a dance on.
@ last low.pumpx
# The pump
It takes both hands. You drink, and your stomach thinks about it, and gives it back.
@ last low.folk
# Three people
They're standing round something, with their hands out to it, as you'd stand round a fire. You go up close, and there's nothing there.

"We had one here on Tuesday," explains one of them.
@ last low.man
# An old man
It's Old Ivo. It takes you some time. He's got his slippers on.

"Is it my move?" says Old Ivo.
@ last low.gr not=bread
# The grate
It's the one from the kitchen. You can smell onions. You can hear somebody putting out bowls, one after another. You could count them, if you wanted to. There's always one more than there are people.
@ last low.up
# The stairs
There are ninety-one. You haven't got ninety-one.

// ------------------------------------------------------------ the scraping yard
@ last low.yardd
# The scraping yard
"Full up," says somebody.
@ bump low.yardd goal=scrape once
# The scraping yard
It's a whale-oil tank, off a whaler, twenty feet high and empty. They cut a hole in it, as big as a dinner plate, and send people in with a spoon. What's in the seams belongs to Halcyon. What's under your fingernails is yours.

"In you go, Your Honor," says the foreman. He doesn't know who you are. He says it to everybody.
! goto('tank'), goal('tank')
@ enter tank once
# Inside the tank
It closes over you. The fumes come up, and your eyes run, and your lips go numb. It's pitch black, and it *glows*. All of the seams are lit, very faintly, like the cracks round a door.
@ last tank.out
# The hole
You haven't got enough to get out with.
@ last tank.scraper
# A man with a spoon
"Don't talk," says the man. "You breathe more when you talk." He's been whistling between his teeth. He's got no teeth. "You're doing it too neat," he tells you. "You want to get your *tongue* in."
'''+''.join(r'''
@ bump tank.s%d not=sc%d once
# A seam
%s
! flag('sc%d'), sound('pick'), val('tries',1), flag('scraped',ifValue={'tries':'many'}), goal('home1',ifFlag='scraped'), toast('That is all of it','Climb out',ifFlag='scraped')'''%(i,i,x,i) for i,x in((1,"You scrape. You get it on the edge of the spoon, and you look at it, and there's a bell ringing, a long way off. That'll be for the lunch."),(2,"There's a mark on the metal, here, on the inside. It's a tally, scratched with a nail. It goes up to fourteen. Somebody was in here for a long time, or else they came back."),(3,"You've cut your hand. You only know because it's wet. You hold it up to the light from the seam, and watch it run down your wrist, and what you think is, *don't let it get in the oil.*")))+r'''
@ bump tank.out goal=home1
# The hole
You don't fit.

You did fit. You've been in there for eleven hours, and you've come over all stiff, and you can't get your shoulder round. You don't shout. You hang there, half in and half out, like washing. The foreman's gone home. After a while, somebody takes hold of your collar, and pulls.

It's Teo. He's brought the blanket.
! goto('low','yardd')
@ bump bunk.mine goal=home1
# Your bunk
You share it with him. It comes to about a quarter of a drop. You lick it off the back of your own hand, and there's blood in it.

"Your very good health," says Teo.

It doesn't do a thing. You lie there, back to back, and shake, like two people on a streetcar.
! habit(take=True), card('Later. You have stopped counting days. It is always the same one.',button='Wake up'), goal('pit')
# Pip
"There's a man wants you," says Pip. "He's got a *hat*. He said, is this where they keep the captain?"
> Lorne | By the pit. He has a job for you

// ------------------------------------------------------------ the pit
@ last low.lorne
# Lorne
"Boots," says Lorne to somebody behind him.
@ last low.pitd
# The pit
You can hear them down there. It sounds like the sea.
@ bump low.lorne goal=pit once
# Lorne
"You look terrible," says Lorne. He's being kind. He's moved his table down here. It's where the trade is. "I've had an idea," he says. "You won't like it. It's two drops."

"I'll do it," you say.

"I haven't told you what it is."
# Lorne
"There's people up there who feel strongly about you," says Lorne. "There's a good few who had a kid in that school. They come down here of a Friday night, and they drink, and they say what they'd do if they'd got you in a room." He squares up his cards. He isn't looking at you. "So I thought, why don't we let them? A credit a go. Fists. Nobody wants you dead. You only have to keep getting up."
? Lorne
It's a good idea. That's what's so terrible about it. You can't see anything the matter with it at all.
- "Three drops." => pit3
- "All right." => pit2
- "They've got the right." => pit_right, honesty+3
! goal('floor')
> The pit | It is down the ladder
@ bump low.pitd goal=floor
! goto('pitx')
@ last pitx.out
# The ladder
"Oh no you don't," says somebody.
@ last pitx.crowd
# The crowd
You know them. There's one who bought you a drink. There's one who cried on your neck, the night of the lamps. They're looking at you as you'd look at a hole that you were thinking of throwing something in.
@ bump pitx.man goal=floor once
# The caller
"THE ONE WHO HELD UP THE SEA!" shouts the man in the middle. They roar. "A CREDIT A GO! AND ALL FOR CHARITY!"

The first one's got his sleeves rolled up. He's abig, slow kid with a red beard. You don't know him. But he's got a little shoe hanging round his neck, on a string. It's a very small one. He's brought it to show you.
! fight('A man with something to say','brawler',fists=True,allies=[],looks=dict(brawler=man('terran','m',2,'A kid with a red beard')))
# The pit
"Get up," they're saying. Your ears are full of bees. "Get up. Get up." And somebody's laughing, and then all at once he isn't.

The next one's got his coat off already.
! heal, fight('One who knew her','enforcer',fists=True,allies=[])
# The pit
It's gone quiet. You've got up. You're swaying there, with your hands down by your sides, and your face is all over your shirt. You're waiting for the next one.

The next one's a woman. It's the one with the braids' mother. She's paid her credit. She's got her fist up, by her ear, like somebody who's never hit anything. She looks at you.
# The pit
"Oh, for God's sake," she says. She's crying. "There's nobody *in* there."

She puts her arm down. She takes her coat off the rail. They all go home, after that, in ones and twos. They don't look at each other. Nobody asks for their money back. {pic=pit}
! heal, toast('Two drops','Lorne counts them out into your hand'), habit(take=True), goto('low','pitd'), goal('sool')
# The low road
You had them on the ladder. You didn't wait to get to the top.

"There's someone at the pump," says Pip. She's been sent to find you. She's holding her nose closed, because of how you smell. "He's going round asking everybody. He's got *spectacles*. I told him that I'd never heard of you, but he said that he'd just sit."

// ------------------------------------------------------------ the coat
@ bump low.sool goal=sool once
# Dr. Sool
He's sitting on the edge of the pump, in his good black overcoat, with his knees together, like a man waiting for a train. He's brought a flask. He's been down here every night for two weeks.

He gets a shock, when you come into the light. He puts it away quickly. He's had a great deal of practice.
# Dr. Sool
"I won't stay," says Dr. Sool. "I only wanted to see that you were- Well." He unscrews the flask. His hands aren't very steady. "I've stopped prescribing it," he says. "I wrote to the Director. She wrote back. She said, how brave." He pours you some tea. "They've got a new man. He's very quick."
# Dr. Sool
"I wanted to ask you something," he says. "I'm sorry. I know that I've asked you before." He's looking into the cup. "It's just that I've been doing the arithmetic. It was Thursday, at three. We dug until the Saturday. And there was air. There'd have been air, you see, until- I've been trying to work out if she could have been *calling*."
? Dr. Sool
He's wearing it. His glove's in his pocket, and he's wearing that.
- "I never heard anything." => sool2_lie, honesty-6
- Drink the tea => sool2_tea
- "Go home, Doctor." => sool2_home
# Dr. Sool
"No," says Dr. Sool. "No. Of course. You'd have said."

And he gets up, and he sees that you're shaking. It's only the usual. But he takes off his overcoat. He puts it round you, and he does up the top button under your chin, as you'd do it for a child. "I've another one at home," says Dr. Sool. He hasn't.
# Dr. Sool
You listen to him going up the ninety-one stairs in his shirtsleeves. He stops, at about sixty. Then he goes on.

It's a very good coat. It's still warm. You put your hands in the pockets.

There's something in the left one. It's small, and it's knitted. He must have pulled it off with his glove.
! gone('sool'), goal('coat')
@ bump low.pumpx goal=coat
# The pump
He's left the flask. He's left the cup turned over on top, to keep the dirt out.
@ bump low.lorne goal=coat once
# Lorne
"That's a good bit of cloth," says Lorne. He rubs the lapel, between his finger and thumb. "That's Mercury wool. That's four drops, that is."

And he says, "What's in the pocket?"
? Lorne
You could run after him. You could be at the top of the stairs in five minutes, if you went on your hands and knees.
- "Nothing. Four drops." Take it out, and keep it => mitten_kept, people+2
- "It goes with the coat." => mitten_sold, honesty-4, people-3
- "How much for it by itself?" => mitten_sold2, people-4
# Lorne {if=mitten_kept}
He sees you do it. He sees what it is. Lorne's got two girls of his own. He counts out four, and then, without saying a word, he counts out another one.

You put it inside your shirt. It itches. You'll have it out in the night, to look at, and you'll think: *that's one. That's one thing that I didn't.*
# Lorne {if=mitten_sold}
Lorne puts his hand in, and he takes it out, and looks at it. He goes on looking at it.

"No," says Lorne. "No, I don't think so." But you're already holding out your hand. And so he puts four drops in it, and he drops the other thing into a cigar box, by itself, and shuts the lid. He won't sell it. He doesn't ever sell it. You don't find that out until a long time later.
# Lorne {if=mitten_sold2}
He takes a long time to answer.

"I've had wedding rings across this table," says Lorne. "I've had a man's *teeth*. I had a fellow try and sell me his dog, and the dog was sitting there." He holds out his hand, and you put it in. He shuts it up in a cigar box. "Half a drop," says Lorne. "Get out of my sight."
! habit(take=True), flag('mitten_gone',ifNot='mitten_kept'), card('Another day. It might be the next one.',button='Get up'), goal('sign')
> By the stairs | There is a man with a clipboard

// ------------------------------------------------------------ the paper
@ bump low.pike goal=sign once
# Mr. Pike
"I did knock," says Mr. Pike. He's holding a handkerchief over his nose. He's brought a folding table, and a lamp, and a pen. "I won't keep you. It's merely a formality. There's to be a little inquiry, about the school. They've found a *hole*."

He lays out the paper, and he smooths it flat. It's very short.

*On the night in question I saw no drills, lamps, wires or persons on the shelf. I was asleep.*
# Mr. Pike
"The second part is true," says Mr. Pike, "which I always think is such a help."

He puts a box down next to it. He opens the lid. It's blue, all the way along. It's a month.
? Mr. Pike
Somewhere behind you, Pip's got the bucket. You can hear the handle squeak. She's stopped to listen.
- Sign it => signed, honesty-12, people-3
- "I saw them. I saw the schedule." => unsigned, honesty+8, people+2
- "How many children have you got, Mr. Pike?" => unsigned2, honesty+4, anger+1
# Mr. Pike {if=signed}
You've got a beautiful signature. You always had. It's the only thing about you that hasn't changed. It goes right across the bottom, with a loop on the end, like a flag.

"There," says Mr. Pike. He blows on it.
# Mr. Pike {if=unsigned}
"Did you?" says Mr. Pike, with interest. "And where's that now?"

You've got it. It's in your- You had it. You'd wrapped something up in it. You turn out every one of your pockets, on his little table, and he watches, and he holds the lamp for you. There's string. There's a spoon.

"You see, that's what they'd ask," says Mr. Pike.
# Mr. Pike {if=unsigned2}
"Three," says Mr. Pike. "Two of them were in that school." He straightens the edge of the paper. Nothing moves in his face, and it goes on not moving for quite a while. "We all have to work, Captain," says Mr. Pike.
# Mr. Pike {not=signed}
He folds the table. He folds the lamp. He's halfway up the first flight when he turns round, and comes back down, and puts the box on the ground at your feet.

"She said that you were to have it either way," says Mr. Pike. "She says that it's all the same to her."

And you find out that it's all the same to you. You're on your knees. You didn't even wait until he'd gone.
! habit(take=True), habit(take=True), card('There was a month in the box. It lasted for eight days. There were two of you.',button='Go on'), goal('grate')
@ bump low.gr goal=grate once
# The grate
You've found out that if you put your back against the wall, and your feet in the drain, you can get most of yourself into the warm.

There's Hob, up there. You know his step. There's someone drying.

"-gone home to her mother," says Hob's voice. "On the Friday boat. She'd not let anybody carry her bag."

"And the other one?" says somebody.

It goes quiet. A spoon goes round and round a pan.

"I put a bowl out," says Hob.
# The grate
Something lands beside you. It's come down through the bars. It's a heel of bread, tied up in a cloth, with a string on it, so that it won't break.

He can't see you. He can't possibly know that there's anybody here.

There's another one, the next night. You work out, in the end, that he's been doing it for nineteen years. {pic=grate}
! flag('bread'), goal('teo')
@ last low.gr
# The grate
Warm air, and onions.

// ------------------------------------------------------------ Teo
@ bump bunk.teo goal=teo once
# Teo Lund
Teo hasn't moved since the morning. He's sitting up. He's got his hat on. You say his name, and then you say it again, and then you've got him by the coat, and you're shouting.
# Teo Lund
He isn't breathing.

And then he is. It's one breath. It goes in like a saw. You count. You get to eleven before there's another.

You've got your fingers on his neck, and his heart's going like somebody walking away. And this is what you'll have to tell people. It's the thing that you'll say, in the end, out loud, in a room. You had half a drop left, in your shoe. And you held on to him with one hand, and with the other you took off your shoe.
! habit(take=True)
# Pip
Pip's pushed you out of the way. She's ten. She's up on the bunk with her knee on his chest, and she's hitting him in the face with a wet cloth, left, right, left. "Say something!" shouts Pip. "Tell me a *joke*! What did the eel say to the- Tell me a JOKE!"

He coughs. He coughs up something black, and he lies there, and he looks at the ceiling as though he'd never seen such a thing.

"*Ow*," says Teo.
# Pip
She sits down on the floor. She's breathing hard. She wrings her cloth out, and folds it, over the edge of the bucket, in three. And then her whole face crumples up, and she's ten.

"That's what Dad did," says Pip. "Only I was *asleep*."
? Pip
It's very quiet, in there. They're all awake. They're all lying with their faces to the wall.
- "You can't stay here, Pip." => pip_stay, people+2
- "I was asleep, too." => pip_asleep, honesty+8
- Hold out your hand => pip_hand, people+2
# Pip {if=pip_stay}
"Who'd do the bucket?" says Pip.
# Pip {if=pip_asleep}
She looks at you, over her knees. It's a long look. It's the first time that she's seen you, and not what was wrong with you.

"Then you know," says Pip.
# Pip {if=pip_hand}
She looks at it. It's a horrible thing to hold out to anybody. She takes one finger. She holds on to it for about as long as you'd hold your breath, and then she gives it back.
# Teo Lund
"I saw him," says Teo. His voice has gone. You have to put your ear right down. "The fellow on the rock. I got right up close. He'd got the chalk." His eyes are running. "He's not *sitting* on it," says Teo. "I had it wrong. I've been telling it wrong. He's stuck."
# Teo Lund
"Get me up those stairs," says Teo Lund. "I don't care if it's a Monday."
! goal('up'), flag('teo_up')
@ bump bunk.teo goal=up
# Teo Lund
"Go on," says Teo. "I'll be right behind you. I'm just getting my face on." He's holding on to the bunk with both hands. "Go on and see if he's in. It'd be a shame to have dressed."
@ bump bunk.pip goal=up
# Pip
"I'll get him to the stairs," says Pip. "I've done bigger." She's put her coat on. She's rinsed out the bucket, and left it upside down. "Are you going to *knock*?" she says. "You've got to knock. Dad got as far as the door."
@ bump low.up goal=up once
# The stairs
There are ninety-one.

You do eleven. You sit down. You do four. Somebody steps over you. You do six, and you go back three, and that's the worst one, because you find that you don't mind. You lie there, on your face, and it's quite comfortable. There's a light going by, above you, a long way off.

A small voice has got to the last verse. You've never let her get that far.

*And he never got his legs, O,* sings Elke Sool, *but he went there all the same.*
# The stairs
You do the rest on your hands.
! goto('top','d_locks'), goal('step')
@ enter top once
# Underlight
It's snowing. It does that here, when it's very cold: it's only everybody's breath, coming down off the roof.

There's nobody about. You'd forgotten how much *room* there was.
@ last top.lump
# Somebody on the ground
He's asleep on the rim of the fountain. There's snow on him. He's smiling. You brush it off his face, and you go on, and then you come back, and turn him on his side.
@ last top.merrow
# Merrow
She's lighting the last one on Lamp Walk. She sees you. She stays where she is, up on the ladder, with the flame in her hand.

"Seventeen," says Merrow, in the end. She isn't being cruel. She'd thought that you'd want to know.
@ last top.stallm
# The white stall
OPEN AGAIN AT SIX. You look at the card. You read it all the way through, and you read it again. It's ten to five.
? The white stall
You could just wait. It's only an hour. You wouldn't have to have anything. You could just stand here, and be first.
- Stand here for a minute => stood_there, honesty+1
- Go on => went_on, people+1
# The white stall {if=stood_there}
You stand there. You stand there for twenty minutes, with the snow coming down on you. You've got your hand on the shutter. You don't ever find out what makes you take it off. You've asked yourself. It might just have been that it was cold.
@ bump top.d_kitchen goal=step once
! goto('kstep')
# The corner
There's a light under it.

It's a green door. It wants painting. There's a step, and it's been swept. You can hear a pan. It's not five in the morning, and there's somebody in there, chopping something.
@ last kstep.bins
# The trash cans
You've eaten out of these. You find that you're nodding to them.
@ last kstep.pail
# Onion skins
Every one's in one long piece.
@ last kstep.bench
# The step
You sit down. You could sit here. That'd count. He'd come out, by and by, to take out the trash, and he'd find you, and it would be him that had done it, and not you.

You think about Tomas. He got as far as the door.
@ bump kstep.door goal=step once
# The door
You've got your hand up.

It's the heaviest thing that you've ever lifted. You held a beam, once. You had the whole sea on your back. It was nothing. There'd been people watching.

They'll be warm in there. They'll all look round. You've got sick on your shirt. You robbed them. You've got no shoes on, and you've no idea when that happened. He'll ask you what you want, and you'll have to *say* it.
? The door
It's only a handle. It's never been locked. He did mention it.
- Knock => knocked, people+4, honesty+4
- Go back down => nearly
# The door {if=nearly}
You turn round. There are your footprints, coming along the street in the snow. They wander about a good deal. There's blood in the left ones. They're the only ones there are.

You've never in your life seen anything so lonely. You look at them for a while. And you turn back to the door, because there isn't a single other place that they go.
# The door
You knock.

It hardly makes a noise. A cat would've made more. The chopping stops. {pic=knock}
! card('"Door\'s never locked," said Hob. "I did mention it."',button='Go in'), act('act6')
''')
streets(a,{},town='top',closed={d:"It's dark. They're all asleep in there. They're asleep the way that other people are." for d in CLOSED})
ACT=a
