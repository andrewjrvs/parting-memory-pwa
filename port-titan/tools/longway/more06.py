from places import *
from more import detour
def add(a):
    detour(a,'teo6',(('bed6','Go back up. It is only the sixth night'),('town6','It is the Night of the Lamps. Somebody is waving'),('two6','Get past them'),('last6','There is one more'),('wake6','Wake up')))
    a.goals[:]=[g for g in a.goals]
    f=town(a,'',id='night6',name='The Night of the Lamps',lamps='It is out, for tonight',queue=0,whales=[dict(at=[22,34],up=-9,size=3,ring=7,speed=.5,color='#ffe0a0'),dict(at=[46,14],up=-6,size=2.4,ring=6,speed=.6)],tough=.8)
    f.at('square',4,6,'pegd',who('peg',doing='dance'));f.at('square',11,5,'wimd',who('wim',doing='dance'));f.at('square',2,3,'rilld',who('rill',doing='dance'));f.at('square',12,2,'hobd',who('hob',doing='dance'));f.at('walk',3,11,'wave',mark());f.at('square',8,7,'you1',mark());f.at('low',14,1,'you2',mark());f.at('west',2,5,'you3',mark());f.n('square',7,'stalld',sc('stall','FREE. FREE. FREE. FREE'))
    g=a.floor('pool6','The bottom of the street','ward',20,18,height=5,dark={});g.room('in',3,3,13,11);g.start('in',6,9,0);g.at('in',6,3,'me',mark());g.n('in',6,'bed',sc('bunks','Your bed, with somebody in it',art='hump',use='Look'))
    a.script(r'''
@ bump kitchen.stairs goal=bed6
! goto('room','out')
@ bump room.out goal=bed6
# The stairs
You've only just got up them.
@ bump room.bed goal=bed6 once
# The sixth night
You feel all *right*.

You lie there, and you look for it. You go over yourself, from the top to the bottom, like somebody checking a boat. Your legs have stopped. Your teeth have. You can feel the sheet, and it's only a sheet. There's a light going over the ceiling.

"It's the sixth one that tricks you," Hob had said. He'd got his knitting. "I'll be just here."

You shut your eyes. It's the first time that you've *wanted* to, for a week.
! goto('night6','d_clinic'), goal('town6'), heal
@ enter night6 once
# The Night of the Lamps
It's all lit up.

You'd forgotten. You had honestly forgotten that it had ever been like this. There's the whole street made of light, and the whales going over and under, as gold as butter, all forty-one of them. There's a piano. There's people dancing. It smells of oranges. And nothing hurts. There isn't one single thing in the whole of you that hurts.

"There you are!" says somebody. "We've been *waiting*!"
@ last night6.pegd
# Peg Ottery
She hasn't got a face. She's got a very nice smile, and then there isn't anything round it. "On the house," says Peg.
@ last night6.wimd
# Wim Pell
"Mom says it was *lovely*," says Wim. There's water coming out of his sleeves. "She says thank you for the warm coat."
@ last night6.rilld
# Rill
He's dancing by himself. He's holding out his arms, round about the height of somebody. "Put your hand in," says Rill. "Go on. Put your hand in where the face goes."
@ last night6.hobd
# Hob Tarn
It's Hob, and he's young. He's got black hair. He's laughing his head off. He's got a rope round his fist, and it goes off down the street behind him, and it goes tight, and it goes slack, and it goes tight. He hasn't noticed.
@ last night6.stalld
# A stall
It's all free. It's all lit up. And they're not bottles. You bend down. They're eyes.
@ step night6.wave goal=town6 once
# The sea walk
Teo's at the end of the walk. He's got his hat on. He's waving.

"Quick!" shouts Teo. "You'll miss it! I've *remembered* it! I've remembered how it ends!" He's leaning right out, over the edge, to see. And he tips his hat to you, and he steps off.

You run. There's only the water. It's very bright. It's closing up.

"Aren't you going after him?" says a voice, just behind you. "You generally do, you know. About a minute late."
# The sea walk
You turn round.

It's you. It's you at the party. It's got the good coat on, and it's got a garland, and it's so *well*. It's got its hand out. "You look dreadful," it says. "Come on. There's three of us. We've kept you a place."
! goal('two6')
> Somebody in your coat | They are between you and the clinic
@ step night6.you1 goal=two6 once
! fight('The one from the party','enforcer','trooper','enforcer',looks={k:dict(me=True,called='Somebody in your coat') for k in('brawler','breaker','trooper','enforcer','marksman')}), heal
# The one from the party
It doesn't bleed. It only goes on smiling. "You'll be sorry," it says. "They *loved* me. Nobody in this whole town's ever going to look at you like that again. Do you know what they see, when they look at you? They see somebody that they've got to be careful with." It coughs. It sounds just like you. "You'll be so *dull*," it says.

You don't say anything. It's quite right.
! goal('last6')
> The low street | There is another one, in the gutter
@ step night6.you2 goal=last6 not=y2
! fight('The one from the pit','brawler','breaker','brawler','brawler',looks={k:dict(me=True,called='Somebody in your coat') for k in('brawler','breaker','trooper','enforcer','marksman')}), heal
# The one from the pit
This one's got no shoes on. It fights like a rat. It bites. It's crying the whole time, and it never lets go of what it's got in its left hand. When you get the hand open, it's a mitten.

"You can't just *leave* me here," it says. It's got your voice, with all of the skin off. "You can't go up there, and have soup, and leave me down here in the dark. I'm the one that did it all. I did it all for you. I was *cold*."
? The one from the pit
It's got hold of your leg. It weighs nothing.
- Get down in the gutter, and put your coat round it => pit_coat, people+4, honesty+2
- "I don't know you." => pit_deny, honesty-4
# The one from the pit {if=pit_coat}
It looks up at you. It's got such awful eyes. You do up the top button. It was the only way that you could think of to get past.

"Is there *soup*?" it says.
# The one from the pit {if=pit_deny}
"No," it says. It lets go. "You wouldn't. But I'll be here."
! flag('y2'), goal('wake6')
> West, by the clinic | There is a door that wasn't there before
@ step night6.you3 goal=wake6 once
! goto('pool6')
# The bottom of the street
It's very clean in here. It's very quiet.

There's a bed, with the sheet pulled up. And there's one of you beside it, on a kitchen chair, with its back to you. It isn't smiling. It's not in rags. It's wearing what you're wearing. It's just tired.

"I'm not going to fight you," it says. "I'm only going to *wait*. I'm very good at it. I can do ten years. I can do nineteen."
@ step pool6.me goal=wake6 once
! fight('The one on the chair','enforcer','marksman','breaker','enforcer',looks={k:dict(me=True,called='Somebody in your coat') for k in('brawler','breaker','trooper','enforcer','marksman')})
# The one on the chair
You put it down, and it gets up. You put it down. It straightens the chair, and it sits. It hasn't got a mark on it.

"Every night?" you say. You can hardly stand.

"Most," it says. "It gets to be more of a chat." And it nods at the bed. "You'd better have a look. You always want to. It won't be who you think."
! flag('sat6'), toast('Your bed','Look who is in it')
@ last pool6.bed goal=wake6 not=sat6
# Your bed
There's somebody on the chair, in the way.
@ last pool6.bed goal=wake6 if=sat6
! WAKE()
@ last night6.d_clinic
# The clinic
There isn't a handle on this side.
''',WAKE=lambda:[S('Your bed',"You pull back the sheet.\n\nIt's you. It's only you, and you're about six. You've got a bandage on your knee. You've had a bad dream. You're looking up at the big person by the bed, to see what sort of a face it's going to have on."),
  ask('Your bed','Nobody ever told you that there was somebody in here.',opt('"It\'s all right. I\'m here."','six_here',add=dict(people=3)),opt('"Budge up."','six_budge',add=dict(people=3))),
  S('The room over the kitchen',"\"There,\" says Hob. \"*There.* That's it. You're back.\"\n\nHe's got you by both the wrists. There's a lamp on the floor, on its side. You're standing at the top of the stairs, in your nightshirt, with your boots on the wrong feet. You've got one hand on the latch. You've got the other one in the cocoa tin with the housekeeping in.\n\n\"You said that you were just stepping out,\" says Hob. He's got a cut lip. He's being very careful not to touch it. \"You said that you'd never felt better.\""),
  S('The room over the kitchen',"\"Did I do that?\"\n\n\"It's only a lip,\" says Hob. He rights the lamp. His hand isn't steady either. \"Six,\" he says. \"I did tell you. You want to have seen *mine*.\" And he looks past you, into the room, at the other bed. He goes on looking. \"Where's Teo?\" says Hob."),
  heal,flag('hit_hob'),goto('room','out'),goal('teo6')])
    # the breakfast that comes before no longer knows about Teo
    for e in a.E+a.late:
        if any(d.get('t')=='goal' and d['id']=='bed6' for d in e[3]):
            for d in e[3]:
                if d.get('t')=='toast' and d['title']=='Teo':d['title'],d['text']='The sixth night','Go back up. He will bring the chair'
