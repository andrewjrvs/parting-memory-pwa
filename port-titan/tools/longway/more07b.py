from places import *
from more import detour
def add(a):
    detour(a,'ticket',(('wake19','It is the nineteenth night. Somebody is moving about, down in the kitchen'),('walk19','Walk with Teo. Keep him going. He is by the fountain'),('lads19','There are two men at the corner of the low road'),('pool19','Get him to the locks, and the moon pool'),('throw19','It is only a matter of letting go of it')))
    t=town(a,{},id='town19',name='Underlight, ten past three in the morning',queue=0,dark={});t.at('square',6,6,'teo19',who('teo',doing='stand'),d=0);t.n('square',7,'ned19',sc('stall','The white stall. The shutter is down. They leave a light on, inside'));t.at('square',8,1,'warm19',body('terran','m',5,'mat',doing='curl',art='bedroll',name='A man, asleep against the shutter'));t.at('low',26,1,'lads',mark());t.at('low',27,1,'lads');t.at('walk',1,4,'mer19',who('merrow',doing='stand'))
    l=locks(a,id='locks19',name='The locks, at night',ships=False,dark={});l.at('quay',5,7,'teo19l',who('teo',doing='stand'),d=3);l.at('quay',12,10,'fat',body('jovian','m',1,doing='sit',called='A fat man, asleep on a bollard'))
    a.script(r'''
@ last town.d_kitchen goal=wake19
! goto('kitchen','out')
@ bump kitchen.hob goal=wake19
# Hob Tarn
He's asleep in the chair, with his mouth open. He's got a dish towel on his chest. He told you once that he'd never again be asleep when somebody needed him. He'd have to be told that he was. You haven't the heart.
@ bump kitchen.teok goal=wake19 once
# Teo Lund
He's at the long table, in his coat and no pants. He hasn't lit the lamp. He's got something in front of him, under a teacup. He's turned the cup upside down on it, and he's got both hands on top of the cup.

"There's a spider," says Teo.

You sit down.
# Teo Lund
"It was in the *lining*," says Teo. "I'd a hole in the pocket. I've been carrying it about for nineteen days. I've been sitting on it. I was sewing on a button, for Mirrin, so as to have a button, and I felt this little-" He's gone a dreadful color. There's water running down his face, and he hasn't noticed. "I've been down here since one," he says. "I've told it all my jokes."

You can see the blue, in the crack, where the cup doesn't quite sit flat. You can't look at anything else. There's one of it, and there are two of you, and it's ten past three. You see him see you do that sum.
? Teo Lund
Neither of you says anything for quite a long time. You can hear Hob snoring.
- "Halves," you say => n19_halves, honesty+5, people-2
- "Put your pants on. We're going for a walk." => n19_walk, people+4
- "I can't be in here with it, Teo." => n19_cant, honesty+6, people+2
# Teo Lund {if=n19_halves}
It just comes out. It comes out in your ordinary voice. You'd have said it in church.

Teo looks at you. And he starts to shake, and you think that he's crying. "*Halves*," says Teo. "Oh, God. *Halves*. We'd have to get a tiny little *knife*." He's got his sleeve stuffed in his mouth, so as not to wake Hob. You've got your head down on the table. It isn't funny. It's the least funny thing that either of you ever heard.

"Pants," says Teo, when he can.
# Teo Lund {if=n19_walk}
"I don't know where they *are*," says Teo. He's holding on to that cup like a man holding a lid on the sea. So you go and find them. You have to put them on him, a leg at a time. He won't let go with both hands at once.
# Teo Lund {if=n19_cant}
"No," says Teo. "No. Nor me." You hadn't thought that you could say that to a person. It hadn't crossed your mind that the person would just say, *nor me.* You both look at the cup. It seems to have got a bit smaller. "Shall we take it out and drown it?" says Teo.
# Teo Lund
He won't put it in a pocket. He says that he knows his pockets. He carries it in front of him, in the cup, with a saucer on top. You'd think that it was somebody's breakfast.
! goal('walk19'), goto('town19','d_kitchen')
@ enter town19 once
# Underlight
It's half a mile to the locks. There's nobody about. Merrow's lamps are all burning.

You've fought your way across decks with a shorter walk than that.
@ last town19.d_kitchen
# Hob's kitchen
If you go back in there with it, you'll have it. You both know that.
@ last town19.ned19
# The white stall
They leave a light on, inside. You can see it round the edges of the shutter. It's so that you'll know that it's there.

There's a man asleep next to it, where it's warm.
@ last town19.warm19
# A man, asleep
He's as close as he can get to the shutter, where it's warm. He's got his boots for a pillow, so that nobody can have them.
@ last town19.mer19
# Merrow
She's on her round. She's got her pole. She looks at the two of you, out in the middle of the road at half past three in the morning, with a teacup.

She doesn't ask. "It's downhill from here," says Merrow.
@ bump town19.teo19 goal=walk19 once
# Teo Lund
"Talk," says Teo. His teeth are going. "You've got to talk. If there's a gap I'll get in it."

So you talk. You tell him how to splice a rope. You tell him the name of every boat that you ever sailed in. You tell him about your mother's hats. You've got him by the elbow. It's like walking a horse past a fire.
# Teo Lund
"She had a cough," says Teo. It's out of nowhere. "Mirrin. She was seven. She'd a cough, and it was the middle of the night, and she'd come and stood by the bed. She didn't wake me up. She just stood there. She'd been there for *ages*. And I had my eyes open. I could see her. I thought what a lovely picture it made." The saucer's rattling. "I gave her some," says Teo.
# Teo Lund
"It was only a drop," says Teo. "On a spoon. It stopped the cough. She went off like an angel. I was so *pleased* with myself. And Sabe came in, in the morning, and she couldn't wake her up."

He's stopped walking.

"She was all right," says Teo. "It was about nine o'clock. She sat up and asked for an egg. But it was from five until nine. I don't tell that one," he says. "I tell the one about the whistle."
? Teo Lund
He's looking at you. He's waiting to see if you'll let go of his arm.
- Don't let go => n19_hold, people+5
- "I'd have done it too." => n19_too, honesty+5, people+3
- "You've got to tell Mirrin that." => n19_tell, honesty+3, people+1
# Teo Lund {if=n19_hold}
You don't say anything. You take hold a bit tighter. After a while he starts walking again.
# Teo Lund {if=n19_too}
"I know," says Teo. "That's what's so damn *awful* about you. You're no comfort at all." But he's leaning on you, and he's walking.
# Teo Lund {if=n19_tell}
"She knows," says Teo. "She asked me for it again, the next night. She thought that it was *nice*." He wipes his nose on your sleeve. "I'll tell her the rest, when she's ten," he says. "I've got it written down."
! goal('lads19')
> The low road | There are two men at the corner, under the lamp
@ last town19.teo19
# Teo Lund
"Keep on *talking*," says Teo.
@ step town19.lads goal=lads19 once
# The corner of the low road
They're in Halcyon caps. They've got a handcart, and a lantern. They're doing the deliveries.

"You two are up late," says the one with the lantern. He's ever so friendly. He lifts it, and he has a look at the pair of you. He's seen a good many people walking about at that time. He knows just what he's looking at. "Can't sleep?" he says. "Here. It's on the house. It's one *each*."
# The corner of the low road
He's holding them out. It's one in each hand. Now there are three.

There's a noise. It's Teo's teeth. You look round at him, and his face has gone as smooth as a plate. He's put his hand out. He's watching it go. He looks so *interested*.

"Teo," you say. "Teo. What did the diver write?"

"How are you doing this," says Teo, very slowly, "without a-"

And he hits the man with the teacup.
! fight('Two on the night round','trooper','enforcer',allies=['teo'],fists=True,looks=dict(trooper=dict(who='guard',called='The one with the lantern'),enforcer=dict(who='bigguard',called='The one with the cart'))), heal
# The corner of the low road
He'd kept hold of it. He'd hit a man in the face with a teacup, and the cup's in four pieces, and there's blood all down his cuff. And he's standing there, and he's got his fist shut, and it's in there. He can't open his hand. He's frightened to.

"Run," says Teo. So you do. You run all the way down the ramp, two grown people, at a quarter to four in the morning. And one of you's giggling.
! goal('pool19')
> The locks | It is the door at the bottom of the sea walk
@ last town19.d_locks goal=pool19
! goal('throw19'), goto('locks19','out')
@ last town19.d_locks
# The locks
You'll have to get him moving first.
@ last locks19.out
# The way up
You haven't done it yet.
@ last locks19.fat
# A fat man, asleep on a bollard
He lives there, as far as you know.
@ last locks19.pool goal=throw19 not=n19_done
# The moon pool
It's very black. It goes down for ever. You can see the two of you in it, upside down.
@ bump locks19.teo19l goal=throw19 once
# Teo Lund
He's at the very edge. He's got his arm straight out in front of him, with his fist on the end. He's been there for some time.

"I've told it to open," says Teo. "It won't."

It's only five fingers. You've seen him play the spoons with them.
# Teo Lund
"It's been ever so good to me," says Teo. He's talking to the fist. "That's what nobody'll tell you. They say that it's a poison. It's never a *poison*. It sat up with me. There were nights when it was the only one who did." He's crying, quite quietly. It's running off the end of his chin, and into the pool. "You'd not do this to a *dog*," says Teo.
? Teo Lund
It's black down there, and it's blue in there. It's about four feet between the one and the other.
- Put your hand round his, and help him open it => n19_help, people+5
- Hold your own hand out, over the water, next to his => n19_next, people+4
- "On three." => n19_three, people+3
# Teo Lund {if=n19_help}
You do it a finger at a time. You start at the little one. He lets you. You feel every one of them let go, and it's like something being born.

It was in your hand, for about a second. It was warm. It *knew* you. You've never told that to anyone.
# Teo Lund {if=n19_next}
There's nothing in yours. You hold it out there, all the same, in a fist. He looks at it, and he looks at his own. "What've you got?" says Teo.

"The same," you say. And you open it.

It takes him a while. But he never could bear to be left out of anything.
# Teo Lund {if=n19_three}
"On three," says Teo. "One," he says. "Two. Two and a half. Two and three quarters. It's a *fine* big number, three, isn't it, you could build a *house* on-" And it's gone. He'd done it on the three quarters. He'd taken himself by surprise.
# The moon pool
*Plip.*

It doesn't sink. Neither of you had thought of that. It's got a cork in. It bobs about there, in the middle, winking at you. It's about six feet out. You could reach it with a boathook. There *is* a boathook.

You both look at the boathook.

"Oh, *no*," says Teo Lund.
# The moon pool
So you've got to sit there, and watch it. You sit on the edge, with your legs hanging down. He's got hold of your belt, and you've got hold of his. It goes round, and round. It takes the tide until twenty past six to carry it out under the lip of the ice. It went out backward, like somebody leaving a party.

You tell each other jokes. You don't either of you let go, not once. And there's a change in the lamps, and a smell of bread. He puts his head down on your shoulder.

"I *did* that," says Teo. "You saw me. You're a witness. I want that put down." He's so tired that he can't keep his eyes open. He's smiling. He looks about twelve. "I'll tell you what," says Teo. "I don't think it's going to get me."
! flag('n19_done'), habit(more=12), val('people',2), card('You told Hob that you had broken a cup.',button='Go on'), heal, goal('ticket'), goto('town','d_locks')
> Day by day | It is nearly a month
@ last locks19.teo19l
# Teo Lund
He's holding on to your belt.
''')
