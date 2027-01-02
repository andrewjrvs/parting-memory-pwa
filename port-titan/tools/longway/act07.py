from places import *
from act06 import F5
F6=F5+['said_help','n1','w_toast','s2a','s2b','s2c','s2_dont','d3a','d3b','d3c','d3d','w4_dontknow','e_no','heard_song','t6_mirrin','promised_teo','n7','b_yes','clean','seven']
a=Act('act7','Act Seven: Day One, Again',start=dict(floor='kitchen'),attacks=False,broke=True,system='sol',bodies=[ENC],begin=dict(flags=F6,values=dict(people=20,honesty=58,anger=2),credits=0,level=6,habit=dict(n=23,day=7),alone=True),
  foeLooks=dict(trooper=dict(who='raider',called='Somebody with a crowbar'),marksman=dict(who='guard',called='A Halcyon man'),enforcer=dict(who='bigguard',called='A Halcyon man')))
a.goal(('bowls','There are dishes. There are always dishes. Talk to Hob'),('crates','Fetch three crates of onions, from the locks'),('home7','Take the onions back to the kitchen'),('door7','There is somebody at the yard door'),('meet','It is Tuesday. Sit down at the long table, by Hob'),('roof','They are mending the school. They are short of a pair of hands'),('beam','Help with the beam'),
  ('ticket','Teo is at the table. He has his hat on'),('see','Walk with Teo as far as the fountain'),('bench','There is somebody on the bench, by the fountain'),('coat7','Go up to the room over the kitchen'),('tell','Go down to the kitchen'),('lamp','They are lighting a lamp for Teo'),('stepup','There is somebody on the step'),('list','Sit down, and write it'))
k=kitchen(a,upstairs=True);k.at('main',4,2,'hob',who('hob',doing='work'),d=0);k.at('main',10,6,'pip',who('pip',doing='sit'),d=3);k.at('main',6,6,'teok',who('teo',doing='sit'),d=0);k.at('main',9,8,'eat1',body('neptunian','m',4,'cafe',p('terran','f',2),p('jovian','m',1)));k.at('main',1,8,'paper',sc('desk','A sheet of paper, and a pencil'));k.e('yard',3,'yardd',sc('frontdoor','The yard door',art='wood',use='Open it'));k.at('yard',1,2,'y1',mark())
r=a.floor('room','The room over the kitchen','council',14,13,height=3.2,outside=dict(sky='underlight',below='#cfe8f0',town=True));r.room('room',2,2,9,8);r.door(6,10,'out',way('The stairs'));r.start('room',4,6,0);r.n('room',1,'bed',sc('bunks','Your bed'));r.n('room',7,'bedt',sc('bunks',"Teo's bed"));r.e('room',5,'win',sc('pane','A window. You can see the square'));r.e('room',2,'bag',sc('bag',"Teo's bag. It has been packed since Sunday",use='Open it'))
t=town(a,'peg ned merrow wim',queue=4,sign='NEW! NO. 2. TWICE AS QUICK');t.at('square',2,6,'nan',who('nan','cafe'));t.at('square',11,5,'bench7',sc('seat','A bench, by the fountain',then=[dict(ifGoal='see',who='teo',doing='sit',name='Teo Lund, on the bench by the fountain'),dict(ifGoal='bench',who='teo',doing='frozen',art='snowbag',name='The bench, by the fountain')]));t.n('low',9,'hallsdoor',sc('frontdoor','Number nine, Kelp Street',art='green'));t.n('low',18,'ada',who('cor','shop',sign='CLOSED DUE TO ILLNESS'));t.w_('alley',3,'bins',sc('bins','The trash cans'))
l=locks(a,ships=False);l.at('quay',6,3,'mae',body('neptunian','f',5,'desk',sign='HARBOR',called='The harbor clerk'));l.at('quay',15,7,'rill',who('rill',doing='carry'));l.s_('shed',3,'onions',sc('crates','Onions. Three crates',use='Lift one'));l.at('quay',7,12,'berth',sc('cones','An empty berth'))
g=ice(a,'roof','Under the school',26,18,dict(shelf=(2,4,21,10)),[],('shelf',2,6,1),view='underlight',height=6);g.n('shelf',[3,4],'ladder',sc('crates','Timber'));g.at('shelf',9,4,'beam',sc('post','A new beam. It is as thick as a tree'));g.at('shelf',12,3,'dag',who('dag'));g.at('shelf',6,7,'rillr',who('rill',doing='carry'));g.at('shelf',15,6,'men',body('neptunian','m',4,'talk',p('terran','m',2),p('jovian','m',1)));g.at('shelf',17,3,'osk',who('osk',doing='work'));g.door(1,8,'out',way('The ladder up to the town'));g.at('shelf',13,7,'hole',sc('pool','A hole in the ice. It has frozen over, but thinly. It goes down for ever'))
ch=chapel(a);ch.at('nave',8,4,'osk',who('osk'),d=3);ch.at('nave',4,8,'crowd',body('neptunian','f',1,'talk',p('terran','m',1),p('jovian','f',2)));ch.at('nave',6,4,'lamp',sc('lamp','A lamp'));ch.at('nave',3,5,'hobc',who('hob'),d=1);ch.at('nave',10,8,'pipc',who('pip'),d=3)
# for a game that was saved before the money was taken, a few acts ago. Nobody is paid in this act, so anything in the purse is from then
for fl in a.F:a.late.append((None,'enter',fl,[flag('broke7'),spend(0,"You turn out your pockets. You'd had {had} credits, before. There's some string in there. There's a spoon.\n\nIt went on Hush, every bit of it. It went weeks ago. You'd only gone on counting it.")],dict(ifNot='broke7')))
a.script(r'''
@ start
! card('Day eight.',button='Get up'), goal('bowls')
# Day eight
Everybody tells you about the worst week. They talk about it for years. Nobody tells you about the week after.

Nothing happens. That's what's the matter with it. You get up. Your back hurts. It's raining, off the roof. You've got every one of your feelings back, all on the same day, like a family of nine turning up with their luggage. And it's twenty past six in the morning, and there isn't anything to put on top of it until you go to bed.
@ last kitchen.out
! goto('town','d_kitchen')
@ last kitchen.stairs
! goto('room','out')
@ last room.out
! goto('kitchen','stairs')
@ last kitchen.chair
# The chair
It's yours at breakfast. The rest of the time it's just a chair, and people put their hats on it. Hob watches them do it. He hasn't made up his mind about the hats.
@ last kitchen.sink
# The sink
It's got a window over it. You've learned every crack in the wall opposite.
@ last kitchen.eat1
# The long table
"Pass the salt," says somebody. You've passed it before you think about it. It's astonishing how much of it is that.
@ last kitchen.yardd
# The yard door
The trash cans are out there. There's a clean patch on the step, where somebody sits.
@ last kitchen.stove
# The range
You lit it, this morning. He let you. It took you nine matches.

// ------------------------------------------------------------ bowls
@ bump kitchen.hob goal=bowls once
# Hob Tarn
"It goes: wash, rinse, rack," says Hob. "Then it goes: wash." He gives you a dish towel. It's the one that he wears on his shoulder. He's got another, but you hadn't known that. "There's a rush at seven. Don't try and be good at it. They've only got the one thing each that they want. You've just to look and see what it is."
! game('soup','The long table','','n=14, shake=12, lines=That is the one whose boy was in the school|She says thank you. You drop the ladle|Nobody has thrown anything|He has been back three times. He has nowhere to be',at='table')
# Hob Tarn
"You've soup in your eyebrows," says Hob.

There are forty bowls in the sink. You do them. It takes an hour and a half. And there's a moment, somewhere in the twenties, with your hands in the hot water, when you notice that you haven't thought about it since the last one. It's only the length of a bowl. You hold on to it. You're so surprised that you let it go.
? Hob Tarn
"What do you do?" you ask him. "When it comes."

"What, now?" says Hob. "I do the onions."
- "After nineteen years?" => still_comes, honesty+2
- "That's all?" => that_all
- Do the onions => do_onions, people+2
# Hob Tarn {if=still_comes}
He looks at you as though you'd asked him whether it still got dark. "It was worse yesterday than it was in March," says Hob.
# Hob Tarn {if=that_all}
"It's a lot of onions," says Hob.
# Hob Tarn {if=do_onions}
He shoves up. He gives you the small knife. You both stand there, crying like babies, and neither of you has to say what about.
# Hob Tarn
"There's three crates to come up from the locks," he says. "You could go and get them." He's very casual about it. He's got his back to you. It's through the town. It's past the white stall. It's right along the whole of the top street, in broad daylight, with your face on. "Or Pip could go," says Hob.

"I'll go," you say.
! goal('crates'), val('people',1)
@ last kitchen.hob
# Hob Tarn
"Wash," says Hob. "Rinse. Rack."
@ last kitchen.pip
# Pip
"I'm not stopping," says Pip. She's got an apron. She's got her own hook. She's found the spoon, and she won't tell anybody where it was. "I'm only here till I've done the nines."
@ bump kitchen.teok goal=bowls
# Teo Lund
"I've *peeled* a thing," says Teo. He holds it up. He's filled out. He's shaved, and he's cut himself four times doing it, and he's stuck a bit of paper on each. "I want it framed. I'm going to send it to Mirrin. *Dear Mirrin. Please find enclosed a turnip.*"
@ bump kitchen.teok goal=crates
# Teo Lund
"Do you want company?" says Teo. You want it so much that you say no.
@ last kitchen.teok
# Teo Lund
He's writing. He's got his tongue between his teeth. "How do you spell *hilarious*?" says Teo.

// ------------------------------------------------------------ the town
@ enter town once
# Underlight
You'd been ready for somebody to shout.

Nobody does anything. A woman takes her little girl by the shoulder, and moves her over to her other side. That's all. She does it very gently, without breaking off what she's saying, as you'd step round a wet patch. It goes through you like a harpoon. And you've nothing to put on top of it. You just have to walk along the street with it sticking out.
@ last town.peg
# Peg Ottery
She sees you. She puts both her hands flat on top of the money box. Then she looks at her hands, and goes red. She doesn't take them away.

"Morning," says Peg.
@ last town.ned
# Ned, from Halcyon
"*Captain!*" says Ned. He's the first person who's been pleased to see you in a month. It's like stepping into a warm bath. "You look *well*! We've a new one. It's called Number Two. It's twice as quick." He's already got one in his hand. "It's for people who've been away."
? Ned, from Halcyon
It's about a foot and a half from your fingers.
- "No." => ned_no, people+1
- "Do you know what it does, Ned?" => ned_do
- Walk. Don't talk. Walk => ned_walk, people+1
# Ned, from Halcyon {if=ned_no}
It's a tiny word. It's taken all the strength that you had for the day. You have to go and hold on to the fountain.

"Another time!" says Ned.
# Ned, from Halcyon {if=ned_do}
He stops smiling. It's only for a second. He's got a gray look, under the eyes, when he's not smiling. "I'm on commission," says Ned. And he puts it back on.
# Ned, from Halcyon {if=ned_walk}
You get as far as the corner. You find that you've been holding your breath. You find that you've got your fist in your mouth.
@ last town.queue
# The line
There are sixty of them. They look at you as if you'd come back from the dead, and hadn't had the decency to bring anything.
@ last town.nan
# Nan
She's got the board out. She's sitting in front of it, with her bag on her knees.

"They've taken him to Brightwater," says Nan. "On Vesta. It's ever so good. It's got *gardens*. They came and asked for him. They said, he's just the kind of person." She straightens up one of the pieces. "You can't write, the first ninety days," she says. "It unsettles them."
@ last town.merrow
# Merrow
"Fifteen," says Merrow. She doesn't give you a lamp to carry. But she shifts along a bit, at the railing, to make room. You stand there. You both of you look down.

"I told them it was you that blew that horn," says Merrow. "I told everyone." You wait. "I'd sooner have been told," she says.
@ last town.ada
# Pell's
There's a card in the window: CLOSED DUE TO ILLNESS. Cor's in the doorway, on his stool. He has his eyes open.

"She's gone to Brightwater," says Cor Pell. He isn't saying it to you. "They came and asked."
@ last town.wim
# Wim Pell
He sees you coming. He's got his arms full. He doesn't say that it's all right. He crosses the road.
@ last town.hallsdoor
# Number nine
There's an old man on the step, with a whaler's hat in his hands. It's the one from the picture, forty years on. He was at sea when it happened. He nods to you. He thinks that you're just somebody going by.
@ last town.bins
# The trash cans
You know which ones.
@ last town.bench7 not=teo_dead
# A bench
It's got a good view of the white stall. Somebody's scratched on it: HERE SAT TEO LUND, WIT.
@ last town.bench7
# A bench
HERE SAT TEO LUND, WIT. Somebody's put a turnip on it.

// ------------------------------------------------------------ onions
@ last locks.mae
# The harbor clerk
"You still owe four weeks," says the harbor clerk. She turns the heel. "I've put it under *sundries*," she says.
@ last locks.berth
# The berth
There's nobody's crossed her name off the board. WREN, it says. It's got a little whale next to it, in yellow.
@ last locks.rill
# Rill
"I was the one who said that you'd come back," says Rill. "I said, they'll be back. Dag threw a boot at me." He shifts his rope to the other shoulder. He can't look at you, and he's trying to. "I just wanted you to know that there was the one," says Rill.
@ bump locks.onions goal=crates not=on1
# Onions
Forty pounds. You used to do them one under each arm, and sing. You get your fingers in under the slats. You have to put it down twice, before you've got to the top of the ramp.

There's two more.
! flag('on1')
@ bump locks.onions goal=crates not=on2
# Onions
You've got a stitch. There's a fat man asleep on a bollard, and a couple of guys playing pitch-and-toss, and they've all stopped to watch. Somebody starts clapping, slowly. They've all stopped clapping at the same place. You remember that.

You go back for the other one.
! flag('on2')
@ bump locks.onions goal=crates
# Onions
You drop it. They go everywhere. They go bouncing down the ramp, and into the moon pool, one after another, *plop*.

You get down on your hands and knees. And there's somebody down there next to you, all of a sudden, picking them up. It's Rill. He doesn't say anything at all. He puts them back in one at a time.
! val('people',2), goal('home7')
@ bump kitchen.hob goal=home7 once
# Hob Tarn
He looks in the top one. He takes out an onion, and there's a bit of weed on it.

"You took your time," says Hob. He's been standing at that window for two hours and ten minutes. The soup's caught. He's never let it catch in nineteen years.
! goal('door7'), sound('alarm')
# Hob Tarn
There's a noise, out at the back. It's wood, and then it's glass.

"That'll be for the flour money," says Hob. He sighs. He takes off his apron, and he folds it. "It's the first of the month. Halcyon sends some guys round. It's so as I'll remember who owns the street." He's rolling up his sleeves. He stops. "You don't have to," says Hob. "I'd like to have that understood."

// ------------------------------------------------------------ the first fight
@ bump kitchen.yardd goal=door7 once
# The yard
There are four of them. They've got crowbars, and one of them's got a gun, and he's embarrassed about it. Your mouth's gone dry. There's nothing in your hands but a soup ladle and whatever you came with. And you can feel it, right there, just where it always used to be, at the edge of your eye. It's a little blue light. It's very helpful. It never went anywhere.

*I can do this,* it says. *You can't. I can.*
> The button is still there | It always will be. If it glows, you can hold on instead
! fight('First of the month','trooper','enforcer','trooper','marksman',allies=['hob']), heal
# The yard {if=slipped}
It's over. You're standing there. It was *easy*. You'd forgotten how easy it was.

There was one on the ground, where somebody had dropped it. It took about a second. You didn't decide. And now you've the whole of the afternoon to go, and Hob's wiping his knuckles, and smiling at you. He's so proud.
? The yard {if=slipped}
He hasn't seen. Nobody has.
- "Hob. I took one." => told_slip, honesty+10, people+4
- Say nothing => hid_slip, honesty-10
# Hob Tarn {if=told_slip}
He stops smiling. He puts his hand on the back of your neck. He isn't angry. He looks as he'd look if you had told him that you'd cut your hand.

"Right," says Hob. "That's day one, then. I've had a good few of those. Come in, the soup's burning."
# The yard {if=hid_slip}
"You were grand," says Hob. And he goes in, whistling. You stand there by the trash cans. Nothing's changed. There's nothing to see. That's the first stone, and there's a whole wall of them waiting to go on top.
# The yard {not=slipped}
It's over. You're bent double, with your hands on your knees. That was *hard*. It was harder than it looked. One of them had you on the ground, and there wasn't any air in the world. You ache all over, and there's blood on your sleeve, and it's yours.

You remember this. You'd forgotten that you did. You were on a quay, and you were laughing.
# Hob Tarn {not=slipped}
"You fight like somebody's aunt," says Hob. He's got a split lip, and he's beaming.
! goal('meet'), habit(more=4), val('people',2)
> Tuesday | They push the tables together, after the shutters are up
@ last town.d_clinic
# The clinic
There's a new brass plate. It isn't his. There's a window round the side with a board over it.

// ------------------------------------------------------------ Tuesday
@ bump kitchen.hob goal=meet once
# Tuesday
There are nine of them. They come in the back way, with their collars up. There's the whaler who pushed you the bread. There's a girl from the front desk at Halcyon House. There's the woman in the sweater, and she doesn't look at anyone. There's somebody you hit once, in a loft.

Hob puts a teapot in the middle. "I'm Hob," he says. "I'd a friend once, and I was asleep."

"Hello, Hob," say all the rest of them.
# Tuesday
That's the whole of it. They go round. Some of them say a lot, and some only say their names. Nobody tells anybody what to do. Somebody's had a good week, and somebody has sold her mother's teeth. There's a great deal of tea.

"I'm Teo," says Teo, "and I've *nothing* to add, except that I can hear colors, and that the Tuesday cookies are a disgrace." He waits for the laugh. He gets it. And then he looks down at his hands. "I've a little girl," says Teo. "She's ten in the spring. I didn't know that. I had to count it on my fingers."
# Tuesday
And it's come round to you.

You'd got something prepared. It was quite funny. It had the sea in it.
? Tuesday
They're not looking at you. They're all looking at the teapot. They're giving you as much room as they can.
- "My friend stopped breathing. I took off my shoe." => say_shoe, honesty+10, people+4
- "I was on watch." => say_watch, honesty+8, people+4
- "I'm only here to do the dishes." => say_pass, people+1
# Tuesday {if=say_shoe}
You tell it. You tell them about holding on to him with the one hand. You don't put anything in to make it better. Your voice is quite flat. When you get to the end you wait for somebody to get up and leave.

Teo's staring at you. He hadn't known. "Was it any *good*?" says Teo.

And there's a shocked kind of silence. And then the man from the loft starts to shake, and he's laughing, he's got tears going down into his beard, they all are, you've never heard anything so terrible, and Teo's reached over, and got hold of your hand.
# Tuesday {if=say_watch}
There's a man at the end who had a boy in that school. You hadn't seen him. He gets up.

He goes over to the urn. He stands there for a while, with his back to you. He fills a cup, and puts two sugars in, and he comes all the way back round the table, and he sets it down in front of you, hard enough to spill. And he goes back to his place. He never says a word to you, that night, or ever.
# Tuesday {if=say_pass}
"That's all right," says Hob. "So was I, for about a year."
# Tuesday
"Who's on the cookies?" says Hob.
! goal('roof'), habit(more=7)
> A week later | They are mending the school

// ------------------------------------------------------------ the roof
@ last town.d_school
! goto('roof')
@ last roof.out
! goto('town','d_school')
@ enter roof once
# Under the school
They've been at it since the autumn. There's scaffolding, and a brazier, and two dozen whalers up ladders. It goes quiet, a hammer at a time.

"We're full up," says somebody.
@ last roof.hole
# A hole in the ice
You make yourself look. It's black. It's got a skin on it. Somebody's put a rope round, and there's a small jar on the edge with a candle in. It's for the Wren, you think. And then you see that it's eighteen candles, and they're only for the children to see where not to walk.

There was a lamp still burning in her, when she went. You wonder how long it lasted.
@ last roof.osk
# Brother Osk
"You learn a good deal about a roof from underneath," says Brother Osk. He's got nails in his mouth. "I've been praying to this one for a week. I think that it's coming round."
@ last roof.rillr
# Rill
"Left a bit," says Rill to everybody.
@ last roof.men
# Whalers
They turn their backs. They don't make anything of it. They're only getting on.
@ bump roof.dag goal=roof once
# Dag
She comes down the ladder. She comes down it one rung at a time, *tock*, *tock*. She's gray. She's got old, over the winter. She walks right up to you, until her chin's about level with your eyebrows.

"Do you know what it sounds like?" says Dag.
# Dag
"I do," she says. "I hear it every night. It's just about like green wood. She never yelled. I'd have liked it if she'd yelled." She's poking you, in the chest, with one finger. It's like being poked with a table. "I did *that*. Me. I've got that. And you were sat next to her, telling her about the weather, with your eyes like damn *saucers*-"
? Dag
Two dozen people are holding hammers.
- "Yes." => dag_yes, honesty+6, people+2
- "I'm sorry, Dag." => dag_sorry, people+1
- "You saved her life." => dag_saved, people+2
# Dag {if=dag_yes}
"Don't you *agree* with me!" shouts Dag.
# Dag {if=dag_sorry}
"I don't *want* it!" shouts Dag. "What'd I do with it? Where would I *put* it?"
# Dag {if=dag_saved}
"I *know* I did!" shouts Dag. "I know that! It's no *help*!"
# Dag
She's run out. She stands there, breathing. She wipes her nose on her cuff. She looks up at where the beam's got to go, and she looks you up and down.

"You take the bottom," says Dag. "If you drop it on my foot I'll not notice. If you drop it on the other one I'll kill you."
! goal('beam')
@ early roof.dag before=roof
# Dag
She's got her back to you, and a pencil behind her ear. She's looking up at where the roof isn't. She heard you come up. She doesn't turn round.
@ last roof.dag
# Dag
"Bend your *knees*," says Dag.
@ bump roof.beam goal=beam once
# The beam
It's a new one. It's as thick as a tree. There are eight of you on it.

You get your shoulder in under. You know how it goes. You set your feet. And then you're off, you're on your own, you've got the whole of the sea, you're going to *show* them-

"Oi," says Dag. "There's *eight* of us."
# The beam
It goes up like a feather. It's the queerest thing. You're pushing, and there's Rill, pushing, next to your ear, with his tongue out. There's the man who turned his back on you. It goes up, and it goes home, *tock*, and Brother Osk puts a nail in.

It's only ordinary. It isn't anything to put in a song. You hadn't known that it *weighed* so little, with eight.
# The beam
Nobody claps. Somebody hands you a hammer. "You've done that one crooked," he says, twenty minutes afterward. You have, too. {pic=roof}
! val('people',5), heal, goal('ticket'), goto('town','d_school')

// ------------------------------------------------------------ the ticket
@ bump kitchen.teok goal=ticket once
# Teo Lund
He's got his hat on. He's got a clean collar. He's sitting at the long table with his hands folded, trying not to look like anything, and the whole kitchen's in on it. Pip's got both her hands over her mouth.

"Ask me what I'm doing tomorrow," says Teo.
# Teo Lund
He puts it on the table. It's a bit of green card. UNDERLIGHT TO VENUS. SINGLE. They passed the hat around. There's whalers' money in that, and there's spoons money. The harbor clerk put in four weeks' *sundries*.

"Nine o'clock boat," says Teo. "I mailed them. I mailed *all* of them. I went down to the office with a wheelbarrow. She'll have got them by now. She'll be marking." He can't keep his face still. He keeps on having to put it back. "Thirty days," says Teo Lund. "Thirty. I've not had thirty of anything."
? Teo Lund
He looks marvelous. He looks like the picture on a tin.
- "I'll come with you." => tk_come
- "Are you ready?" => tk_ready
- "What does he write? The man on the rock?" => tk_joke
# Teo Lund {if=tk_come}
"You will not," says Teo. "I'm going to walk up that path by *myself*. I've been practicing. I've got a walk." He shows you. It's a very good walk. "You come in the summer," he says. "She'll make you do the whistle."
# Teo Lund {if=tk_ready}
"No," says Teo. He thinks about it. "No, I'm frightened to death. Isn't it *grand*? I can feel the whole thing."
# Teo Lund {if=tk_joke}
"I've *got* it," says Teo. "It came back. I was doing the turnips." He looks at you, and his eyes are dancing. "I'm not telling you," he says. "I'm telling her. She's been waiting for two years. You can hear it in the summer, like everybody else."
# Teo Lund
"Come and have a walk round," says Teo. "I want to look at it all. I don't think I ever had my eyes open."
! goal('see'), gone('teok',floor='kitchen')
@ bump town.bench7 goal=see once
# The bench
You sit there, the pair of you, with your collars up. They're lighting the lamps. It's a fine, cold evening. There's a whale, down under the railing, a long way off.

"I'm writing a book, you know," says Teo. "I did tell you. It's going to be the great book about the flea. They all say that it can't be done. They say, pick something *big*. But I thought, no: you take one flea. He's only little. He's nobody. He's got hold of something a thousand times his own size, and he can't let go, and he thinks that *he's* driving." He grins. "I'd read that," says Teo.
# The bench
He gives your knee a slap, and he gets up.

"I'm going to go and say goodbye to one or two people," says Teo. "I'll be an hour. Tell him to keep me some dessert."
? Teo Lund
He's got his hands in his pockets. He's rocking on his heels. He's so happy. You look at him, all over, from his hat down to his boots. You know everything that there is to know about it. You'd see it. If there was anything to see, you'd see it.
- "I'll walk with you." => go_walk, people+2
- "Come home, Teo. Say goodbye in the morning." => go_home, people+1
- "Don't be late." => go_late
# Teo Lund {if=go_walk}
And you do. You go round with him to every one of them: Nan, and Peg, and Cor Pell. He makes them all laugh. You bring him home. You eat dessert. He goes up at ten. You listen to him snore.

You do everything right. You're to remember that. People will keep on telling you, and it's true. He got up again at four.
# Teo Lund {if=go_home}
"Yes, *Mother*," says Teo. And he comes. He comes like a lamb. He has two desserts. He goes up at ten, and you listen to him snore.

You did everything right. You're to remember that. People will keep on telling you, and it's true. He got up again at four.
# Teo Lund {if=go_late}
"When was I ever?" says Teo.

He wasn't, either. He was back inside the hour. He had dessert. He went up at ten, and you listened to him snore. He got up again at four. There wasn't anything to see. People will keep on telling you that, and it's true.
! card('In the morning you went to fetch the bread.',button='Go out'), goal('bench'), flag('teo_dead'), gone('teok',floor='kitchen'), goto('town','d_kitchen')
# Underlight
It's ten to six. His bed's empty. He's made it. He'll have gone down early, to look at his boat.

It's snowing a little.
@ bump town.bench7 goal=bench once
# The bench
He's got his hat on. He's got his bag between his feet, and his ticket in his top pocket, with the corner sticking out, so that he could find it. His collar's clean. There's snow all along his shoulders, and on his eyelashes.

He's smiling. It isn't the one that he did for people.

"You'll miss your boat," you tell him.
# The bench
It's in his hand. It's a little one. You have to open his fingers. It isn't the same blue. NO. 2, it says. TWICE AS QUICK. And there's a line on the bottom, so small that you've got to hold it up to the lamp. *Brightwater Clinic, Vesta.*

It'd only have been the one. It'd have been the same that he always had. Just one more, for the road, for old times' sake. Nobody'd told him that it was twice as quick.
# The bench
You sit down next to him. You brush the snow off his shoulder. You do up his scarf.

You ought to shout for somebody. You will, in a minute. It's only that it's so quiet. He never could stand it, when it was quiet. You tell him the one about the eel. {pic=teobench}
! sound('lose')
# The bench
They come, in the end. It's Peg Ottery, with her shutters half up. She doesn't say anything. She takes off her apron, and puts it over his knees.

Hob carries him. He carries him in through the front.
! goal('coat7')

// ------------------------------------------------------------ the bag
@ last room.win
# The window
You can see the square from here. You could see the bench the whole time.
@ last room.bed
# Your bed
It's the other one that you can't stop looking at.
@ last room.bedt not=teo_dead
# Teo's bed
He's hung his hat on the post.
@ last room.bedt
# Teo's bed
He made it. He'd never made it once. You had a word with him about it.
@ bump room.bag goal=coat7 once
# His bag
Three shirts. A book, tied up with string, with THE FLEA on the front, in capitals. There's a doll that's too young for her.

There's a letter. It's just come. It's got a Venus stamp on it, and the writing goes uphill.
# His bag
*Dear Dad. I have got 19 letters today!!!! Mam had to sit down. I have marked them all in order. The one about the turnip is best, 9. I have never given a 9. You did not put the end of the DIVER!! You said you would. I have got a new tooth. We are going to come to the boat. I can whistle the whole of it now. Mirrin.*

*P.S. What does he WRITE?*
# His bag
You read it, sitting on the floor, with your back to the bed.

And your hand's in the lining of the bag. It went there by itself. It knows where people put things. There's another one. He'd bought two. It's cold, and about as heavy as a button. The seal isn't broken.
? His bag
There's nobody here. They're all downstairs. You've got a hole in you that's the size of the sea, and this is the exact size of the hole.
- Take it => took_teos, people-2
- Break it on the edge of the bed => broke_teos, people+2
- Shout for Hob => shout_hob, people+5, honesty+4
! habit(take=True,ifFlag='took_teos'), flag('slipped',ifFlag='took_teos')
# The Quiet {if=took_teos}
Twice as quick.

It's good. That's what nobody will ever say, and it's what you think, as it comes up over your head. *Oh, Teo, it's good.* You lie there, on his floor, and look at the crack in the ceiling. And nothing hurts. He's dead, and you've got his daughter's letter on your chest, and it goes up, and down, and nothing hurts at all.

It's gone in twenty minutes. He's still dead. And it's day one.
# His bag {if=broke_teos}
It takes you three goes. You cut your hand. It runs down the bedpost, and goes into the floorboards, singing. You have to hold on to the bed with both arms until it stops.
# His bag {if=shout_hob}
You don't know that it's you that's shouting. You've got it in your fist, and you can't open your fist. You can't let go, and you can't not. And then there are boots on the stairs, and the door's come off one of its hinges.

Hob doesn't try to take it. He gets down on the floor, and he puts his big hand round the outside of yours. "I've got you," he says. "I've got hold of it, too. It's both of us. Now then. On three."
! goal('tell')
@ bump kitchen.hob goal=tell once
# The kitchen
He's on the long table, with a cloth over him. It's the good cloth. Hob's sitting next to him with his hands hanging down. He's got his sleeves rolled up. He's washed his face, and he's combed his hair, and he's put the hat back on.
? Hob Tarn {if=took_teos}
He looks up at you. He looks at your eyes.
- "I took the other one." => told_slip, honesty+10, people+4
- "I'm all right." => hid_slip, honesty-10
# Hob Tarn {if=told_slip}
"I know," says Hob. "I know you did, love." He moves up on the bench. He puts his arm round you. He smells of onions. "So that's day one," he says. "He'd say that it was a hell of a day to pick."
# Hob Tarn {if=hid_slip}
"Are you?" says Hob. He goes on looking at you. He's waiting. He'd wait all day. And you say yes, and something in the room moves a little further off.
# Hob Tarn
"Thirty days," says Hob. "That's when. It's always about then. You've mended just enough to go back to what you were having, and there's nobody in there who can take it any more." He's very quiet about it. "I *know* that. I've buried eleven of them. I've *got* a bit of paper that I read them out. And I gave him dessert."

You've never seen him cry. It doesn't make any noise. It just comes down.
? Hob Tarn
There's nothing that anybody could say.
- "Is there anything that we could have done?" => h_done
- "Somebody made this. Somebody wrote TWICE AS QUICK." => h_made, anger+2
- Sit there with him => h_sit, people+3
# Hob Tarn {if=h_done}
"No," says Hob. "And you'll ask it every day until you die. So'll I. I've never found a way to stop it. You just get so as you can ask it, and do the bowls."
# Hob Tarn {if=h_made}
"Yes," says Hob. And there's something in his voice that you've not heard there before. He puts it away again. "Not today," he says. "Today he's got to have his lamp."
# Hob Tarn {if=h_sit}
You sit there. Pip comes, after a while, and gets in between the two of you. She's brought the other spoon. She puts it in his pocket, next to the ticket. "It was him that had it," says Pip.
! goal('lamp'), habit(more=1)

// ------------------------------------------------------------ the lamp
@ bump chapel.lamp goal=lamp once
# The chapel
It isn't many. It's the ones from Tuesday, and some from the line. Lorne's at the back. Ned's there. Nobody asked him, and nobody's asked him to go. He's holding his paper hat.

"Somebody should say something," says Brother Osk. And everyone looks at you, and you see them remember the last time.
? The chapel
You spoke so well, the last time. Your voice carried to the street. You get up there now, with your hands hanging down, and there's nothing in your mouth at all. It's as dry as a boot.
- "He owed me fifty credits." => eu_fifty, people+3, honesty+4
- "He was scared. And he went up all those stairs." => eu_stairs, people+3, honesty+4
- "I don't know what to say." => eu_dont, honesty+6, people+2
# The chapel {if=eu_fifty}
There's an awful pause. And a voice at the back says, "He owed me *eighty*."

"Two hundred," says Lorne.

"He had my good pants," says Brother Osk.

It goes all round the chapel. There's nobody that he didn't owe. They're howling. They're holding each other up. He'd have given his right arm to have been there.
# The chapel {if=eu_stairs}
"All ninety-one," you say. "He was sitting down. But he went up them."

"*Backward*," says Pip. "I had him by the wrists." And there's one person who laughs, and it's like the first drop of rain.
# The chapel {if=eu_dont}
"No," says Hob, from the front pew. "That's about right." And they all just sit there together, for a good long while, not knowing. It's better than the other one was. It's a great deal better.
# The chapel
Pip does the taper. She has to be lifted up. TEO LUND, it says on the bracket. WIT.

Under the floor there's a light, going by. It's pale. It's white all over. It stops, right underneath, and you can feel it in the soles of your feet, going up, as if it were asking.
! goal('stepup'), goto('kitchen','out')
@ last chapel.osk
# Brother Osk
"He came in once to ask me what God thought was funny," says Brother Osk. "I said I'd look it up."
@ last chapel.hobc
# Hob Tarn
He's holding Teo's hat.
@ last chapel.pipc
# Pip
"I'm not stopping," says Pip. She has hold of Hob's sleeve.
@ last chapel.crowd
# Mourners
Nobody squeezes your hand. Nobody tells you that it's a gift.
@ last chapel.lamp
# The lamps
There are two of them, side by side. One's about the size of an egg.

// ------------------------------------------------------------ the step
@ bump kitchen.out goal=stepup once
# The step {if=crewleft}
Somebody's sitting out there, in the cold, with their back to the door and their bag on their knees. You know that back. You've followed it through about forty doors.

"I'm not coming in," says {next}.
# The step {if=crewleft}
You sit down on the other end.

"I heard about Teo," says {next}. "I was on Titan. I'd got a berth on a freighter. It was a good berth." There's a long silence. "I got as far as the gangplank, and I thought, they'll be on their own."
? The step {if=crewleft}
Your breath's going up, and so's theirs. It's snowing on both of you.
- "I don't deserve it." => st_deserve
- "I'm on day one." => st_dayone, honesty+4
- "There's soup." => st_soup, people+2
# The step {if=st_deserve}
"No," says {next}. "I didn't ask you, though, did I?"
# The step {if=st_dayone}
"Aren't we all?" says {next}.
# The step {if=st_soup}
"What sort?" says {next}, after a while.
# The step {if=crewleft}
"I've not forgiven you," says {next}. "I want to get that straight. I'm just here. I'm going to be *here*, and I'm going to be angry, and I'd like some soup."
! back(ifFlag='crewleft'), val('people',5,ifFlag='crewleft')
# The step {not=crewleft}
It's Dag. She's sitting out there, in the cold, with her back to the door, and she's got her leg off. She's knocking the snow out of it.

"I'm not coming in," says Dag. "I just thought. You'd be by yourself."
# The step {not=crewleft}
You sit down on the other end. It's snowing on both of you.

"He did an impression of me," says Dag. "With a table leg. I never laughed so much in my life." She screws it back on. "I've not forgiven you," she says. "I'll have some soup, though."
! val('people',5,ifNot='crewleft'), goal('list')
@ bump kitchen.paper goal=list once
# A sheet of paper
Hob's put the lamp by it. He's sharpened the pencil.

"That's the next bit," he says. "It's a list. You did one before. I found it in your pocket, when I burned your pants." He sits down opposite, with a bowl of peas. "Write them down. Everybody you did it to. It's not so as you can feel bad. You can do that without a pencil. It's so that you know where to *go*."
# A sheet of paper
*Wim,* you put. *Ada. Cor.*

*Mr. Hall, Kelp Street.*

*Bryn.* And under that, *Ruth Ashby, her mother.* You press so hard that you have to get another sheet.
# A sheet of paper
It goes on for a long time. You'd have said that it was seven or eight. They keep coming. There's a doctor on Ganymede, whose stores you went through on the way out, when you carried for the relief. That was in the summer. There was Tamsin Roe, and the call that you turned down because you were busy. And there's one that you can't even place: *Ostrander. Ceres. ???* You know that you did it. You can't think what it was.

*Mirrin Lund. Calder's Row.*

Hob reads it upside down. He's doing the peas.
? A sheet of paper
There's an inch left, at the bottom.
- Write it => wrote_elke, honesty+8
- "There's one more." And don't write it => owed_elke, honesty+2
# A sheet of paper {if=wrote_elke}
*Dr. Sool,* you put. And then you write down what for. It only takes up one line. You'd thought that the paper would catch fire.
# A sheet of paper {if=owed_elke}
"There would be," says Hob. He splits a pod with his thumb. "Leave the inch."
# Hob Tarn
"How do you do it?" you ask him. "What do you say?"

"You say what you did," says Hob. "You say it without the *because*. And then you shut up. That's all that there is to it. You've not gone to get anything. They might throw you down the stairs." He tips the peas into the pan, and it sounds like rain. "I got thrown down a good few," he says.

"Did you do all of yours?" you ask.

The peas stop.

"Nearly," says Hob. {pic=list}
! habit(more=6), flag('hasbook'), act('act8')
''')
streets(a,dict(d_kitchen='kitchen',d_chapel='chapel',d_locks='locks'),closed=dict(d_hall="They've got a new rule, on a card. It's got your name on it.",d_office="The glass doors know who you are. They stay shut.",d_flats="There's somebody else's washing in your window."))
ACT=a
