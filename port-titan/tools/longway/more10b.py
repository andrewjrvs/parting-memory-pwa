from places import *
from more import detour
def add(a):
    detour(a,'watch10',(('calm10','There is a light in the water. Go to the rail'),('old10','Captain Marrack has gone to fetch the lance'),('mind10','Halcyon left something behind to look after him. Clear the deck'),('deck10b','It has gone all over the deck. Get a brush'),('hob10b','Hob has stopped'),('bed10b','You had better get below')),to=('ship2','ship5','dag5'))
    d=deck(a,'ship5','The Resolute, in a flat calm',whales=[dict(at=[17,15],up=-4,size=2.2,ring=1,speed=.02,color='#8fb0c8')],dark={})
    d.at('bow',2,1,'gun5',sc('lance','The lance'));d.w_('stern',1,'below',sc('frontdoor',"The captain's cabin",art='iron'));d.at('bow',5,2,'mar5',who('marrack',doing='stand'),d=1);d.at('waist',2,2,'dag5',who('dag',doing='stand'));d.at('waist',10,6,'rill5',who('rill',doing='stand'));d.at('waist',4,7,'hob5',who('hob',doing='work'),d=0);d.at('waist',7,5,'rope5',sc('gantry','The diving frame'));d.at('waist',8,7,'rail5',mark());d.at('waist',9,7,'rail5')
    for n,x,z in(('s5a',3,4),('s5b',6,2),('s5c',10,4)):d.at('waist',x,z,n,sc('pool','A pool of blue. It is about an inch deep',use='Scrub'))
    SCRUB=lambda x:[flag(x),sound('soft'),val('chores',1),goal('hob10b',ifValue={'chores':'three'})]
    a.script(r'''
@ enter ship5 once
# The Resolute
It's two days after that. There's no wind. There's no anything. She's just sitting there on the dark, like a toy on a shelf.

And Rill says, "Somebody's left a lamp on."
@ last ship5.helm
# The wheel
It goes round and round. There's nothing for it to push on.
@ last ship5.below
# The captain's cabin
Not now.
@ last ship5.rope5
# The diving frame
Not here. Not next to him.
@ last ship5.gun5
# The lance
It wants two to lift it.
@ last ship5.dag5
# Dag
"I don't like it," says Dag. "It's not swimming right."
@ last ship5.rill5
# Rill
"He used to come under the harbor," says Rill. "When I was a kid. He had the deep voice. You could feel it in your *teeth*." He's got his cap in his hands. "We called him the Bishop."
@ last ship5.mar5
# Captain Marrack
She's looking over the side. She's got a face like a shut door.
@ last ship5.hob5
# Hob Tarn
He's got the galley bucket. He's forgotten what he came out for.
@ step ship5.rail5 goal=calm10 once
# The rail
He's an old one. He's the biggest that you've ever seen up close. He's lying on his side, just under the keel, and they've moored him. There's a chain round the root of his tail. There's an iron float at the end of it, as big as a cottage, painted blue.

And there's a valve. They've let it into him, just back of the fin, where the lights are. It's brass. It's got a nice little wheel on it. There's a hose runs off, to a tank. It's got HALCYON on the side, and a number. 11.

He's alive. The lamps go along him, one, and one, and one. They're hardly blue at all.
# The rail
"They tap them where they *lie*," says Dag. "They don't even have to kill them. They just come round with the boat, of a Tuesday."

"How long'd he been there?" says Rill.

Nobody answers. There's weed on the chain. It's as long as your arm.

It comes up through the boards. It isn't a song. You've heard the song. It's one note, very low, over and over, and it's got a sort of a catch in it. You know that one. It's the noise that Ada Pell made. You made it yourself.
? The rail
He's got an eye. It's about as big as a dinner plate. He's rolled over a bit, so as to see who it is this time.
- "We've got to cut him loose." => bp_loose, people+2
- "Shut off the valve." => bp_tap, people+2
- Look away => bp_away, honesty-2
# The rail {if=bp_loose}
"He'd sink," says Captain Marrack. She's come up behind you. "There's nothing left in him to hold him up. He'd go down alive. It's two miles. It'd take him an hour or more."
# The rail {if=bp_tap}
"It's all that's keeping him up," says Captain Marrack. She's come up behind you. "It's the pump. Shut that off, and he'll drown. It'd take him about an hour."
# The rail {if=bp_away}
"*Look* at him," says Captain Marrack. She's come up behind you. She's got you by the back of the neck. She's very strong. "You drank him," she says. "I shot them, and you drank them. You can damn well look."
# Captain Marrack
She's taken her coat off. She's rolling up her sleeves. She's killed three hundred and five of them, and you've never seen her look sick before.

"I'll want somebody to hold the lamp," says Captain Marrack.
! goal('old10')
@ bump ship5.gun5 goal=old10 once
! OLD10()
@ bump ship5.mar5 goal=old10 once
! OLD10()
@ last ship5.s5a goal=deck10b not=s5a
# The deck
You get down on your knees. It's over the tops of your boots. It's the real thing. It hasn't been watered, or sugared, or put in a bottle with a ribbon. There's more in that one puddle than you had in the whole of your life. It's *humming*.

You've got a brush. You've tied a rag over your mouth. You push it toward the side, and it comes back.
! SCRUB('s5a')
@ last ship5.s5b goal=deck10b not=s5b
# The deck
"Don't breathe in," says Rill. He's pinned up his nose with a clothespin. He's crying. "Just don't breathe *in*."

It's gone in at the cracks between your fingers. It's so warm. They've been raw for a week, with the cold, and the salt, and they've just stopped hurting. All ten of them. It was that quick. It's only on the *outside*. You wouldn't have to do anything. You'd only have to go on scrubbing, and not put any gloves on.
? The deck
Nobody'd ever know. You're *cleaning*.
- "Dag! Gloves!" => dk_gloves, honesty+6, people+3
- Put your hands over the side, in the ice => dk_ice, honesty+4
- One more minute => dk_minute, honesty-8
# The deck {if=dk_gloves}
She throws them at you. They're hers. They come up to your elbows. She doesn't say anything. She stands there with her brush, and watches you until you've got the both of them on.
# The deck {if=dk_ice}
It's like shoving them in a fire. You hold them there, and you count twenty. And there they are again, all ten of them, every crack. Hello, you think. Hello. I nearly lost you.
# The deck {if=dk_minute}
It's just the one. And it's just one more after that. You've got a *because* for it. You've got a lovely one: *somebody's got to do it.* And then you see your own face, in the puddle, lit up from underneath. It's smiling. You didn't tell it to.

You get the gloves. You don't mention it to anybody. You ought to have mentioned it.
! SCRUB('s5b')
@ last ship5.s5c goal=deck10b not=s5c
# The deck
There's a bit of something in this one. It's about the size of a plate. It's a lamp. It's one of his. It's still going.

You pick it up in both hands. It's lighter than you'd think. It goes blue, and it goes dark. It goes blue. You hold it over the side, and you let it down, as far as you can reach. You watch it all the way.
! SCRUB('s5c')
'''+''.join('''
@ last ship5.%s
# The deck
%s
'''%(k,t) for k,t in(('s5a',"It's wet."),('s5b',"It's wet. It isn't blue."),('s5c',"It'll never come out of the wood, not all of it. She'll glow, a bit, at night, for as long as she floats.")))+r'''
@ bump ship5.hob5 goal=hob10b once
# Hob Tarn
He's on his knees, by the mast. He's done his bit. He's done it beautifully. You could eat off it.

He's taken his bandages off. They'd got wet. He's got his hands held up in front of his face, and he's turning them over. They've stopped shaking. You've never seen that. You've known him for a year and a half, and he's never once filled a cup without spilling it. They're as steady as a table.

"Look at that," says Hob.
# Hob Tarn
"Nineteen years," says Hob. "I thought it was just how I *was*." He's talking very quietly. He doesn't sound like himself. He sounds young. "He had me by the hand, you know. Anders. He'd got hold of me. And I've had it shaking ever since, and I thought, well, that's fair. That's only him, still hanging on." He moves his fingers. "He's let go," says Hob.
? Hob Tarn
There's a bit left, in the seam of the deck, by his knee. It's about as much as you'd get on a spoon.
- Get a bucket of sea, and wash his hands for him => hb_wash, people+6
- "Hob. What day is it?" => hb_day, people+4, honesty+2
- He's Hob. He'll be all right => hb_right, people-2
# Hob Tarn {if=hb_wash}
He lets you. You do it with the soap, and the brush, right up to his elbows, and it's so cold that it makes your bones ache. You do each finger. He watches you as if it was somebody else's hand. And it starts up again. It starts up in the little one, and it goes right across.

"Ah," says Hob. "There he is."

You can't tell from his voice if he's glad.
# Hob Tarn {if=hb_day}
"It's six thousand, nine hundred and something," says Hob. He's not looking at you. "I've lost the something." He gives himself a sort of a shake, like a dog. He puts his foot down on that seam, and he stands on it. "I'd better get the supper on," says Hob.
# Hob Tarn {if=hb_right}
You've thought about it, since. You'd a good long list of things to think about, but you've kept a special place for that one. He was *Hob*. You might as well have worried about the floor.

"I'll just finish off here," says Hob.
# Hob Tarn
He's gone in. You can hear him with the pans. He's filling the cups. You listen for it, and it's a minute or two before you work out what you're listening for.

He isn't spilling any.
! goal('bed10b')
@ bump ship5.below goal=bed10b once
# The deck
It's night. You look back at it, from the cabin stair. There's nobody about. And the whole of the waist is glowing, ever so faintly, along every seam. You can read by it. It's rather lovely. It's the color of a window, when you're a long way from home, and somebody's in.

You go below. You shut the hatch. You get up again, in ten minutes, and you bolt it.
! heal, val('chores',0,how='set'), goal('watch10'), goto('ship2','dag2')
''',SCRUB=SCRUB,OLD10=lambda:[S('The lance',"It's the two of you, on the end of it. You've got the lamp in your teeth.\n\nShe doesn't take it up into the bow. She goes over the side, on a rope, with her boots off. She stands on him. She walks up him in her socks, all along his back, feeling with her toes. She's talking. You can't hear what it is. And she gets down on her knees, by the eye, and she puts her whole hand flat on him, next to it. She leaves it there."),
   S('Captain Marrack',"\"I know,\" says Captain Marrack. \"I know it. It was me that taught them how. I showed them the place.\" She's found it. She's got her thumb on it. \"You sang to him,\" says Captain Marrack. \"My boy. He said it was you. He said, *the big one sings to me, Mam.* I said that he was being soft.\"\n\nShe looks up. \"Hold that lamp still,\" she says.\n\nAnd she leans."),
   S('The Bishop',"It's quick. She's very good at it. It's the only time that you ever saw it done by somebody who was sorry.\n\nThe lamps go out. They don't all go together. They go from the tail, one by one, as if there were someone walking through a house. There's thirty-four of them. You hold the light. You don't look away. The last one's just above the eye. It goes on for a good while after all the others.\n\nAnd there's that note. You'd got so used to it. You only notice when it isn't there."),
   ask('The Bishop','Rill has started it. It is only a hum. It is the one about the eel.',opt('Sing','bp_sing',add=dict(people=4)),opt("You can't. Hold the lamp",'bp_lamp',add=dict(people=1,honesty=2))),
   S('The Resolute',"She's hanging on the rope, halfway up, with her cheek against the side of the ship. She's soaked in it to the elbows. It's the blue. It's on her face.\n\nShe's never touched a drop. She spits. \"Three hundred and six,\" says Captain Marrack.\n\nAnd the float goes *click*."),
   goal('mind10'),sound('alarm'),
   fight('They left something to look after him','drone','sentry','drone','shock'),
   S('The Resolute',"That's the last of them. It went up against the tank. You see the seam go. You see it open, all down the side, just like a mouth.\n\nIt comes over the rail in one piece. It's as high as your waist. It's two years of him. It's blue. It lights up everybody's face from underneath. It knocks Dag's leg out from under her, and it goes right down the deck, and it comes back, and it stops. It's so *quiet*.\n\nIt's the whole ship. You're standing in it."),
   S('The Resolute',"Nobody moves.\n\nThere are nine people on that deck. There's you. There's Hob. There's the cook's boy, who's six weeks clean. There's two of the Tuesday lot, down by the pumps, with their arms held up out of it, like ladies crossing a river.\n\n\"*Brushes*,\" says Dag. She's sitting in it. Her voice has gone right up. \"Brushes! Get it off! Get it over the *side*! Don't anyone lick your damn *lips*!\""),
   val('chores',0,how='set'),goal('deck10b'),heal])
