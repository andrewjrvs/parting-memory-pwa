from places import *
from more import detour
def add(a):
    ship=dict(t='shipfight',ship='corvette',title='The Halcyon cutter Lisette',mend=True)
    detour(a,'watch10',(('wind10','There is a storm coming down from the top. Go to the wheel'),('over10','Somebody has gone over the side. Go to the rail'),('grave10','There is a boat on the bottom, with its lamp lit. Go down and look'),('grave2','Somebody is alive in there, or something is'),('grave3','Get back to the Resolute'),('eat10','Talk to Dag. She has gone quiet')),to=('ship2','ship4','dag4'))
    from act10 import W1
    d=deck(a,'ship4','The Resolute, in the storm',whales=[],dark={},quake={});d.at('bow',2,1,'gun4',sc('lance','The lance. She is holding on to it'));d.w_('stern',1,'below',sc('frontdoor',"The captain's cabin",art='iron'));d.at('bow',5,2,'mar4',who('marrack',doing='stand'),d=1);d.at('waist',2,2,'dag4',who('dag',doing='work'));d.at('waist',9,7,'rill4',who('rill',doing='work'));d.at('waist',5,7,'hob4',who('hob',doing='work'),d=0);d.at('waist',7,5,'rope4',sc('gantry','The diving frame',use='Go down'));d.at('waist',10,1,'rail4',mark());d.at('waist',4,4,'b4',mark())
    g=ice(a,'grave10','The Seventh Boat',44,26,dict(land=(2,11,6,6),deck=(11,9,9,9),hold=(11,2,10,5),cabin=(24,3,8,7),mess=(24,13,9,8),stern=(36,8,6,9)),[(8,13,3,2),(15,7,2,2),(21,4,3,2),(20,14,4,2),(33,15,3,2),(32,5,2,1),(33,5,1,5),(33,9,3,1)],('land',1,2,1),view='abyss',height=4,fps=True,dark={},tough=.75);g.w_('land',2,'rope10',sc('rope','The rope',use='Go up'));g.at('hold',4,2,'gr1',foes('They have been living on it','mole','rabbit','mole','dog'));g.at('deck',4,4,'lance10',sc('lance','A lance. It was never fired',use='Look'));g.at('mess',4,3,'gr2',foes('Halcyon left somebody to mind it','drone','sentry','drone','shock'));g.at('mess',2,6,'table10',sc('foodtable','A table, laid for eleven',use='Look'));g.n('cabin',3,'log10',sc('desk',"The captain's desk",use='Read'));g.at('stern',3,4,'cage10',body('jovian','m',5,'bars',art='cage',name='A cage',use='Look'));g.at('stern',2,1,'med10',mark());g.n('stern',4,'med11',med())
    a.script(r'''
@ last ship4.helm goal=wind10
! STORM()
@ last ship4.helm
# The wheel
Dag's tied herself to it.
@ last ship4.below
# The captain's cabin
There's a plate rolling about in there.
@ last ship4.gun4
# The lance
It's got a fur of ice on it.
@ last ship4.mar4
# Captain Marrack
"She's *sent* this," says Captain Marrack. She's wet to the skin. She's smiling. "She knows that it's me."
@ last ship4.hob4
# Hob Tarn
"Don't you let go of anything," says Hob.
@ last ship4.rill4
# Rill
"I've thought of something else for my will," says Rill. His teeth are knocking. "You can have the checkers."
@ last ship4.dag4 goal=wind10
# Dag
"It's the cold, coming down off the roof," says Dag. "It falls, all in one lump. It'll put us on the bottom. Get on that *wheel*, will you? You've got two arms."
@ bump ship4.rail4 goal=over10
# The rail
There's a rope's end.
@ step ship4.rail4 goal=over10 once
# The rail
It's the boy. He's fifteen. He came aboard at the last minute, with his hair wet, to be on the boat with Captain Marrack. He'd told everyone that he was eighteen. He's called Davy. He was only going to fetch the bucket.

You can see him. He's got a lamp on his hat. He's going down past the side, quite slowly, with his arms out. He's looking up at you. He's got his mouth open, and there's a string of silver coming out of it.
? The rail
The rope's in your hand. You've got no suit on. It's two degrees.
- Go over after him => davy_go, people+5
- Throw him the line => davy_line, people+2
- "Somebody take the other end!" And go => davy_hold, people+6, honesty+2
! sound('boom')
# The water {if=davy_go}
It's like being hit by a door. You get him by the hat. You've got the one hand full of boy, and the other one's full of nothing at all, and you look up, and there's the whole black belly of the boat going away from you. And you think, quite clearly: *you idiot. You did it by yourself again.*

And there's a boathook comes down. It gets you by the apron strings.
# The water {if=davy_line}
It opens out, over the top of him. It's a beautiful throw. It comes down just beside his hand. And he looks at it. He's so cold that he can't think what it's for.

"*Take hold!*" you scream. He can't hear you. He's fifteen. He watches it go by. And Dag goes straight past you, leg and all, over the side, like a sack of wrenches.
# The water {if=davy_hold}
You don't look to see who's got it. There'll be somebody. You've never known that before, going off the edge of a thing. It's very nearly nice.

You've got him round the middle. You pull, three times. And it *comes*.
# Davy
He's blue. Hob's got him across his knee, like a drum. He's hitting him between the shoulders. He's saying, "No you don't. No you *don't*, pal. Not on a *rope*," and there's something the matter with his voice. He goes on for a long time after everybody else would have stopped.

And Davy's sick, all over Hob's boots.

"I lost the bucket," says Davy.
# Captain Marrack
She's come down from the bow. She'd let go of the lance to do it. She's standing there, with the water going over her feet. She's looking at that boy. He's got fair hair. It's sticking up, at the back.

She takes off her coat. She drops it on him, as though it was something that she'd been meaning to throw out. And she goes back to where she was.

"There's a *light* down there," says Rill.
! goal('grave10'), val('people',2), heal
> Under the boat | There is a lamp, a long way down. It is going on and off
@ bump ship4.rope4 goal=grave10 once
# The diving frame
"It's the Seventh Boat," says Dag. "It's the Halcyon one. She went down here, in the spring. There were eleven on her." She's doing up your bolts. "Lamps don't last that long," says Dag.
! goto('grave10','rope10'), goal('grave2')
@ last ship4.rope4
# The diving frame
The rope's as stiff as a pole.
@ enter grave10 once
# The Seventh Boat
She's white. She's been opened like a can.

There's three long holes, all down the one side. There's air, still, in the top half. You take off the hat. It smells of cold, and of something sweet.
@ last grave10.rope10 goal=grave3
! UP10()
@ last grave10.rope10
# The rope
There was a light.
@ last grave10.lance10
# A lance
It's still got its cover on. She'd come up underneath them while they were having their dinner. They never even fired at her.
@ win grave10.gr1 once
# The hold
There's forty barrels in here, and they've all been gnawed. They were lying on their backs, those things, with their feet in the air. They'd got gold all round their mouths.
@ last grave10.table10
# A table
Eleven plates. Somebody's been moving them. Somebody's been laying them out again, every day, in a nice straight line. Two of them have been licked.
@ win grave10.gr2 once
# The mess
They'd been told to keep everybody off. They'd never been told to stop.
@ bump grave10.log10 once
# The captain's desk
*Took the calf at noon. It is no. 9. She came up at once & has been round us ever since, she does not touch the boat, she only looks in. The men do not like it. 2 p.m. She has put her eye to the mess window. Cook has hung a cloth up. 4 p.m. It will not stop crying. Miss A. says on the radio that they don't feel it. 6 p.m. Have told them to put it over the side. I do not care what Miss A. says. I have got kids. They are just opening the*

There's a long line, where the pen went.
# The captain's desk
He was going to let it go. He'd got the cage half open.

She'd never have known that. She couldn't see round the other side.
! flag('log10')
@ last grave10.log10
# The captain's desk
*I have got kids.*
@ bump grave10.cage10 goal=grave2 once
# A cage
There's somebody sitting in it.

He's in a cook's apron. He's got a beard down to his belt. He's got a lamp between his knees, and he's putting his hand over it, and he's taking it away. On. Off. On. He looks up at you, and he isn't the least bit surprised. "They go slower than that," says the cook. "I can't get it slow enough. I thought that if I did it like they do it, she'd know I was *sorry*."
# A cage
He's been down here for seven months. There's fourteen barrels of it, and he's had nothing else. He's been living on that, and hardtack. He's got a very sweet smile.

"It was me that held it down," says the cook. "I've got big hands. It kept *looking* at me. I said, there, there. I said, it won't take a minute."
? The cook
He's put out his hand for yours. He wants to show you where it bit him. There isn't any mark.
- "Come up. There's a boat, and there's a man on it who cooks." => cook_up, people+5
- "She never knew that he was letting it go." => cook_log, honesty+3
- "Do you want to go home?" => cook_home, people+2
# The cook
"Oh, no," says the cook. "I couldn't do that. Who'd do the *lamp*?"

You get him by the arm, and he weighs as much as a coat. And he starts to scream. He doesn't hit you, or anything. He only screams, and he holds on to the bars, and he's looking past you at the lamp. It's gone out. So you light it. You sit him down again. You turn the lamp up, and you put it back between his knees, and he stops. He pats your hand.
# The cook
You stand there, and you do the sum. There's the one rope. There's a storm. There's a man who won't come, and he'd take two to carry, and there's fourteen barrels.

You've been him. You would've bitten.

"I'll send somebody down," you tell him. "I'll send them on Sunday. I'll tell them your name. What is it?"

On, goes the lamp. Off. "It's ever so good of you," says the cook.
! goal('grave3'), sound('boom')
@ last grave10.cage10
# A cage
On. Off.
@ bump ship4.dag4 goal=eat10 once
# Dag
It's blown itself out. It's as flat as a plate. They're all just lying about the deck where they dropped. There's eight sets of wet socks hung up along the lance.

"Did you get him?" says Dag.

"He wouldn't come."

"No," says Dag. She's got a mug, and she pushes it at you. She's been very quiet, for Dag. "My mother was one," she says. "It was gin, in those days. I used to go and fetch her. I was nine. I'd stand there in the door of the Jolly Whaler, and she'd see me, and she'd say, *here's my girl*, and she'd be so *pleased*. And she'd have another one, to celebrate."
# Dag
"You don't stop going to the door," says Dag. "That's all I know about it. You can stop going *in*."

She's looking down the deck. There's Hob, asleep, sitting up, with Davy's feet in his lap. There's a gray coat spread out over the pair of them. There's nobody near it. Nobody says whose it is.

They did send somebody, on the Sunday. There were two of them, with a stretcher. He'd died on the Saturday night. The lamp was still going. They'd had to take it out of his hand.
! goal('watch10'), goto('ship2','dag2'), heal
> It is your watch | Go to the wheel
@ last ship4.dag4
# Dag
"Hold *on*," says Dag.
''',STORM=lambda:[S('The wheel',"It's like a hand, coming down. The whole boat drops. Everything that isn't tied on goes up in the air, and stops there, and thinks about it: a kettle, and a hat, and Rill.\n\n\"*Now!*\" yells Dag."),game('arm','The wheel','Tap as fast as you can. Hold her head up.','foe=The storm, hard=.5, mash=1, art=wheel, mate=dag, away=marrack',at='helm'),
   S('The wheel',"She comes up. She comes up groaning, a foot at a time. You've got Dag on the other side of the wheel, with her teeth showing. Your back's gone. You let it go. You yell. It's a wonderful thing, to be let yell."),S('The wheel',"And that's when the light comes on, astern.\n\nIt's a white cutter. She's got her gun ports open. You can see the name. LISETTE. \"*Resolute, Resolute,*\" says the radio. \"*Director Auld's compliments. You are to heave to, and to be* escorted*.*\""),ship,
   S('The wheel',"She sheers off, smoking. \"They'll be back,\" says Dag. \"They only wanted to see which way we were *going*.\"\n\nAnd somebody shouts, from the waist. It's only the one word. It's the one that you never want to hear."),heal,goal('over10'),toast('Somebody has gone over','By the rail, amidships')],
   UP10=lambda:[S('The rope',"Three pulls. And you're going up, with the water running off your window, and you can see it underneath you. You can see it for a long time.\n\nOn. Off. On."),heal,goto('ship4','rope4'),goal('eat10')])
