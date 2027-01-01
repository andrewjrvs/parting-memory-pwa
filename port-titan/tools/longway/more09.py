from places import *
from more import detour
def add(a):
    for e in a.E+a.late:            # the three patients now lead to a second day, and the second day to the night
        for d in e[3]:
            if d.get('t')=='toast' and d.get('title')=='That is three of them':d['title'],d['text']='That is three of them','It is the bell for games. Everybody has to play'
    detour(a,'bed9',(('games9','It is the bell for games. Go to the sun room door'),('play9','Play. They are watching to see who minds'),('vey9','Dr. Vey would like a little chat. She is in the office'),('wash9','Get to the linen store, before tea'),('shaft9','Go up the laundry shaft, and see what is over the ceiling'),('roof9','Get past whatever lives up here'),('down9','Get back before they count')))
    g=a.floor('games9','Brightwater, the games room','salon',28,18,height=5);g.room('room',3,4,15,10).room('office',20,5,6,7);g.hall(18,8,2,1);g.door(2,8,'out',way('The sun room'));g.start('room',1,4,1);g.at('room',5,4,'chess9',body('terran','m',5,'cafe',p('uranian','f',2)));g.at('room',10,3,'sing9',body('neptunian','f',2,'dance',p('venusian','m',2)));g.at('room',10,8,'bell9',body('terran','m',5,doing='stand',called='Number one-seventy-one'),d=3);g.at('room',5,8,'girl9',body('martian','f',1,doing='sit',called='Number two hundred and eight'));g.at('room',13,2,'ord9',who('bigguard',called='An orderly'));g.at('office',3,2,'vey9',who('vey','desk'),d=2);g.n('room',[2,3],'wall9',sc('board','Drawings. They are all of a tree',art='drawings'));g.e('office',2,'cake9',sc('cake','A cake, under a glass cover'))
    r=ice(a,'roof9','Over the ceiling',44,24,dict(top=(2,9,5,6),walk=(10,8,9,5),sun=(10,16,10,6),birds=(22,3,8,7),glass=(22,13,9,8),end=(34,8,7,8)),[(7,10,3,2),(13,13,2,3),(19,9,3,1),(21,7,1,3),(20,18,2,2),(30,6,4,1),(33,6,1,5),(31,14,3,1)],('top',1,2,1),outside=dict(sky='wreck',below='#6c7076'),adrift=dict(model='raider-neptunian',at=[55,8],up=.6,size=3.2,turn=70,roll=0),view='mine',height=3.5,fps=True,dark={},tough=.8)
    r.w_('top',2,'down',sc('hole','The laundry shaft',use='Slide down'));r.at('walk',4,2,'g91',foes('They look after the weather','drone','sentry','drone','drone'));r.at('sun',4,3,'sun9',sc('engine','The sun. It is on a little railway',use='Look'));r.n('birds',4,'bird9',sc('reels','A cabinet, full of reels',use='Look'));r.at('glass',5,3,'g92',foes('Two who sit up with the sky','marksman','enforcer','sentry'));r.n('glass',3,'med9',med());r.e('end',3,'win9',sc('pane','A real window',use='Look out'));r.at('end',2,5,'boots9',sc('heap','Boots. Shoes. Hats. Two hundred pairs of everything',art='boots',use='Look'))
    a.script(r'''
@ bump day9.table goal=games9 once
# The sun room
There's a little handbell. It goes *ting, ting, ting.* They all get up. They all go in the same direction, with their arms linked, talking about the weather. It's the third day running that it's been the same weather.

Somebody's got hold of your arm. "It's *games*," she says.
! goto('games9','out'), goal('play9')
@ last games9.out goal=wash9
! goto('day9','table')
@ last games9.out
# The sun room
"We haven't finished," says the orderly. He's so nice about it.
@ last games9.ord9
# An orderly
"Joining in?" says the orderly.
@ last games9.wall9
# Drawings
It's a cherry tree. There's forty of them. It's the same tree. And then there's one that isn't. It's down in the corner, half underneath another one. Somebody's drawn a door. They've done it over and over, until the crayon's gone right through the paper.
@ last games9.sing9
# Two people, singing
It's a nice, bright little song. It hasn't got an end. They go round and round and round.
@ last games9.cake9
# A cake
WELL DONE, it says, in pink. It's got a hole in the middle, for a name.
@ bump games9.chess9 goal=play9 not=p9a
# A board game
It's ludo. There's an old soldier, and a tall Uranian. They've each got three home.

"It's your go," says the soldier. He shakes, and he gets a six. He moves one. He picks up all of his men, and he puts them back at the beginning. "I'm *winning*," he tells you.
# A board game
"Where were you, before?" you ask him. You say it low. You say it with a smile on. "Before this?"

"There was a war, or something," says the soldier. He's got a nice open face. He shakes the dice. "There was something that I'd got to tell somebody. It was ever so important. I'd run all the way." He gets a six. "It's gone *off*," says the soldier happily.
! flag('p9a'), val('chores',1), goal('vey9',ifValue={'chores':'six'})
@ last games9.chess9
# A board game
He's winning.
@ bump games9.girl9 goal=play9 not=p9b
# Number two hundred and eight
She came in the day before you. She's sixteen. She's sitting on her hands. She's still got her own shoes on, and nobody's noticed, or they've noticed and written it down.

"Don't *look* at me," she says. She's got a big bright smile on. "I've been putting it in my socks. I can't feel my feet. I've got a little boy. My mom said, go in there and get well, and I'll mind him, it's only ninety days. I've been looking at all of the files on the desk, when she's not there. There's someone here with the same surname as my *grandma*."
? Number two hundred and eight
She's digging her nails in. There's blood on the chair.
- "It's tomorrow night. When the sun comes on, run." => g9_run, people+4
- "I've got a friend. We'll get you out." => g9_friend, people+3
- "Keep smiling. You're doing so well." => g9_smile, people+2
! flag('p9b'), val('chores',1), goal('vey9',ifValue={'chores':'six'})
@ last games9.girl9
# Number two hundred and eight
She's smiling.
@ bump games9.bell9 goal=play9 not=p9c
# Number one-seventy-one
He's standing by himself, over by the wall. He's an old man, and he's got his arms up over his head. He's got his hands shut, one on top of the other. He brings them down, slowly, right down to his belt. He lets them go up.

"What's that?" you ask him. "What are you doing?"

"I don't know," he says. He's got tears running down into his collar. He's still smiling. "I don't *know*. My arms keep doing it."
# Number one-seventy-one
You watch. Down, and wait. Up, and wait. He leans back into it. And you've got it. You had a school, with a chapel next to it. "It's a bell," you say. "You're ringing a *bell*."

He stops, with both of his arms in the air.

It goes across his face. It's like watching somebody hear their own name, in a crowd. And there's an orderly there, with a very small cup, and a hand on his back. "There we are," says the orderly. "That's better. We were getting ourselves in a *state*."
! flag('p9c'), val('chores',1), goal('vey9',ifValue={'chores':'six'})
@ last games9.bell9
# Number one-seventy-one
He's got his hands in his lap. He's looking at them.
@ last games9.vey9 goal=play9
# Dr. Vey
"You go and have some *fun*," says Dr. Vey.
@ bump games9.vey9 goal=vey9 once
# Dr. Vey
"I've been hearing that we're not sleeping," says Dr. Vey.

She's got a file open. It's a blue one. It's got your picture on. She's given you the good chair. And she's such a *nice* woman. That's what you can't get over. She's got a run in her stocking. She's got three people's birthdays written up on the back of her hand.
# Dr. Vey
"I had a brother," says Dr. Vey. "He did it the other way. He went to one of those church halls. He was very brave. They clapped. He'd nine months, and then he was found in a *lavatory*." She straightens your file. "I said, never again. I said, there's got to be somewhere that doesn't *hurt*. People talk as if the hurting was good for you. I've never seen it do anybody any good at all. Have you?"
? Dr. Vey
You think about it. You want to be fair to her. You think about Hob's lip, and the sock on the end of a needle.
- "I've seen it tell somebody where they were broken." => vey_broken, honesty+3
- "He had nine months." => vey_nine, people+2, honesty+2
- "How many have gone home, Doctor?" => vey_home, honesty+2
# Dr. Vey {if=vey_broken}
"We know where they're broken," says Dr. Vey. "I don't see that they have to."
# Dr. Vey {if=vey_nine}
She doesn't say anything. She looks at her hand, where the birthdays are. "He did, yes," says Dr. Vey. "He had a cat."
# Dr. Vey {if=vey_home}
"Oh, *lots*," says Dr. Vey. "I do them each a cake." And then she stops. There's a very small line comes between her eyebrows. "They never write," says Dr. Vey. "I did think that one of them might *write*."
# Dr. Vey
She shuts the file. "I'd like to put you up a little," she says. "Only until you're settled." And she gets up to find her pen. It's the top drawer, and then it's the next one. You can see the cabinet behind her. It's all the blue ones. There's a gap, along the bottom, where there ought to be as many again. There's an arrow, in pencil. *Records. B2.*

And somebody's put a sock on your foot, under the desk. It's a hand. It's got a note in it. LINNEN, it says. QUICK.
! goal('wash9'), toast('The linen store','It is across the hall from the lobby. There was a boot in there')
@ last games9.vey9
# Dr. Vey
"Now, where did I put it?" says Dr. Vey.
@ bump day9.linen goal=wash9 once
# The linen store
"*There* you are," says the boot. It's {next}'s voice, or it's very like it. There's nobody in it. It's a speaking tube. Somebody's pushed it through the wall from the laundry. "We can't get any further in. It's all locked, down here. But there's a shaft goes up. It goes right up over the ceiling. Voss says that you've got to see what's *outside*. She says, or nobody'll believe us."

You look up. It's about as wide as you are. It's all greasy, with soap.
! goal('shaft9'), goto('roof9','down')
@ enter roof9 once
# Over the ceiling
It's dark, and it's cold, and there's a wind. It's a *real* one. It stinks of oil. You could kiss it.

You're standing on the back of the sky. It's only plywood. You can see the nails. There are holes drilled in it, for the stars, and there's light coming up through them, and if you put your eye down to one you can see them all, a long way below you, going round and round on the grass.
! goal('roof9')
@ win roof9.g91 once
# They look after the weather
One of them's still going. It's got a little watering can. "*Light showers,*" it's saying. "*Clearing. Light showers.*"
@ last roof9.sun9
# The sun
It's a lamp on a cart. It's got a handle, and a card. *Up 7.00. Down 9.00. DO NOT STOP IT IN THE MIDDLE, THEY GET UPSET.* There's a big red switch on the side of it, with a keyhole. FULL. Someone's written underneath, *NEVER.*
@ last roof9.bird9
# A cabinet
It's the birds. THRUSH, it says, on the reel. BLACKBIRD (SAD). BLACKBIRD. There's one at the end that hasn't got a proper label. You hold it up to the light. CHILDREN, PLAYING (DISTANT).
@ win roof9.g92 once
# Two who sit up with the sky
They'd got a little stove up here, and a pack of cards. They weren't asleep. They were the only two people in the whole of Brightwater who were properly awake. "We did used to talk about it," says the one that can still talk. "We used to say, somebody should *say* something."
@ last roof9.boots9
# Boots
It's everything that they came in. It's all got labels on, tied with string. There's a soldier's greatcoat. There's a pair of dancing shoes. There's a bell-ringer's gloves. There's one of Ada Pell's hairpins, all by itself, with its own ticket.

And there are the very small ones. You hadn't thought of that. Somebody must have brought their baby.
@ bump roof9.win9 goal=roof9 once
# A real window
You rub it with your sleeve.

There's Vesta, and it's all gray. There's a landing field. There's a boat on it, with HALCYON down the side. They're loading. It's blue crates, hundreds of them, and there's a chain of people in white pajamas, handing them along, from one to the next. They've each got a paper hat on. They look so *contented*.

There's a sign. You have to read it backward. THE SPRING, BRIGHTWATER. *Bottled at the source.*
# A real window
You'd thought that they only kept them.

It's *made* here. It's the patients that make it. They come in to get well, and they're given their tea, and on the ninetieth day there's a cake, and they go down in the elevator. And they pack it up in ribbons, and it gets sent out to Kelp Street. And somebody on Kelp Street has it, until they've nothing left. And they sell the stove, and somebody tells them that there's a place, with a garden.

It goes round and round. It's ever such a nice bright little tune. It hasn't got an end.
! val('anger',1), goal('down9'), toast('The sun is going down','They count them at nine')
@ last roof9.win9
# A real window
They're still loading.
@ last roof9.down goal=down9
! goto('day9','linen'), goal('bed9'), heal, toast('Your room','Go to bed. Wait until the lamps go round')
@ last roof9.down
# The laundry shaft
You haven't seen what you came up for.
''')
    a.goals[:]=a.goals
