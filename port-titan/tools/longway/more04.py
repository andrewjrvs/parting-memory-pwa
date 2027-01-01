from places import *
from more import detour
def add(a):
    detour(a,'find',(('crush','The hatch has gone. Get out through the old net tunnels'),('crush2','There is a lamp, up ahead'),('crush3','Get up to the shelf')),to=('break','crush4','hole'))
    f=ice(a,'crush4','The net tunnels, coming down',48,28,dict(hole=(2,12,6,5),first=(11,10,8,8),store=(12,3,7,4),cross=(23,11,8,7),pump=(22,3,8,5),deep=(22,21,9,5),last=(35,11,9,8)),[(8,13,3,2),(14,7,2,3),(19,13,4,2),(25,8,2,3),(25,18,2,3),(31,14,4,2)],('hole',1,2,1),view='mine',height=3.2,fps=True,dark={},quake={},tough=.75)
    f.w_('hole',2,'hole',sc('hole',"The Wren's side. She has a hole in it"));f.at('first',3,3,'m1',foes('The blasting has driven them mad','mole','mole','dog'));f.at('store',3,2,'osk',who('osk',doing='sit'));f.at('store',1,1,'rk',sc('icerocks','The roof'));f.at('pump',4,2,'twins',body('neptunian','f',1,'talk',p('neptunian','m',1),called='Two from the lamp room'));f.at('deep',4,2,'m2',foes('They are running from something','rabbit','dog','mole','rabbit','dog'));f.at('deep',7,3,'man4',body('jovian','m',4,doing='sit',called='A man with a lunch box',then=dict(ifFlag='c4c',place='icefall',art='box',name='The ice',use='Look at it')));f.at('cross',4,3,'x',mark());f.at('last',4,2,'m3',foes('Halcyon\'s drills, with nobody driving them','drone','sentry','drone','drone'));f.e('last',4,'up',sc('elevator','A shaft, and a ladder',use='Climb'));f.n('cross',5,'med',med())
    a.script(r'''
@ enter crush4 once
# The Wren
You're on the floor. You're on the *wall*. She's gone over.

There's water round your boots, and there's a hole in her side that you could drive a streetcar through, and there's ice on the other side of it, and it's *moving*. The hatch has gone. Somebody was blowing a horn. You know whose horn that is.

You were only resting them.
# The old net tunnels
It was the drills. THURS., it had said. 5.30 A.M. You'd had it in your pocket. You've still got it in your pocket.

There's people down here. There's the night shift from the lamp room, and the caretakers. You can hear them. You can hear the roof, too. It sounds like an old man trying to get up out of a chair.
> Get through | There will be people in the side tunnels. There isn't very long
@ last crush4.hole
# The Wren
You can't go back that way.
@ last crush4.rk
# The roof
It's come down right across the shelves. It's got somebody's supper under it.
@ win crush4.m1 once
! goal('crush2')
# The net tunnels
You're quick. You're still so quick. You had three, at the wheel. It's holding you up, like a hand in the small of your back. And you think, and you'll remember that you thought it: *well, it's a good job that I did.*
@ bump crush4.osk not=c4a
# Osk
It's the lamp-maker. He's sitting with his back to the wall, under the last of the lamp room roof. His glasses have gone. "Is it the captain?" says Osk. "Oh, thank God. Is that the captain? I said that you'd come."

There's a beam across his foot. You lift it off him. It's nothing.

"I was doing the one for Saturday," says Osk. He's feeling about on the floor for it. "I'd only got the glass to do. I thought that I heard a *drill*. I said, they wouldn't drill. Somebody would have told us."
? Osk
He's got hold of your hand. He can't see your face.
- "Somebody should have." => c4_should, honesty+3
- "Come on. This way." => c4_come
! flag('c4a'), val('people',1)
@ last crush4.osk
# Osk
"I'll follow the wall," says Osk.
@ bump crush4.twins not=c4b
# Two from the lamp room
They're about sixteen. They fill the lamps, on the night shift. She's got her arms round him, and he's got his round her, and they've both got their eyes shut tight.

"We didn't know which way was *up*," says the girl.

"Blow on your hand," you tell her. "It's wherever's cold." You've no idea where you got that from. It sounds marvelous. You give them your lamp. They go off down the passage, holding it between them, and you can hear him say it: "That was the *captain*."

It goes into you like a fork.
! flag('c4b'), val('people',1), gone('twins')
@ last crush4.twins
# The pump room
They've gone.
! gone('twins')
@ win crush4.m2 once
# The deep cut
They weren't after you. They were only trying to get past. You didn't find that out until you'd done it.
@ bump crush4.man4 not=c4c
# A man with a lunch box
He's sitting very upright, with the box on his knees. He's done all of the clips up. "I can't feel my legs," he says. He's quite matter-of-fact about it. "So I thought that I'd have my sandwich."

There's half of the tunnel on him. You get your hands under. You *heave*. You've never failed at it yet.

It doesn't even creak.
# A man with a lunch box
"You want to get along," says the man. He's got a nice, slow voice. "There's some kids up there, aren't there? I can hear them. My boy's one of them. He's the one with the ears." He opens up the box. He looks inside it. "It's cheese," he says. And he holds the other half out to you. "You have it. You'll want something in you."
? A man with a lunch box
There's a noise, in the roof. It's all along, from one end to the other.
- Take it. Stay a minute => c4_stay, people+3
- Take it, and run => c4_run
- "I saw the drills. Two days ago. I didn't say." => c4_say, honesty+12
# A man with a lunch box {if=c4_stay}
You sit down. You eat half of a cheese sandwich. He tells you the boy's name. It's Perran. He tells you that he's frightened of moths. And then he says, "Well, go *on*," as if you were the one who'd been keeping him.
# A man with a lunch box {if=c4_run}
"That's it," says the man. "That's the way."
# A man with a lunch box {if=c4_say}
He stops chewing.

He looks at you, for as long as it takes. You've never told it to anyone, and you never will again, not for months and months. You don't know why it was him.

"Well," says the man. He folds up his bit of paper. He puts it back in the box, and he does up all of the clips. "You'd better go and get him, then," he says. "Hadn't you?"
# A man with a lunch box
And he looks up, past you, at the roof.

He puts one big hand flat in the middle of your chest. He's quite gentle about it. He *shoves*.
! cavein('man4','c4c'), flag('tam_hosken')
# The deep cut
There isn't any shout. There's only ice, from the floor right up to the roof.

He was called Tam Hosken. He'd been there for twenty years. They only ever found the box.
@ last crush4.man4
# The deep cut
There's only ice.
@ win crush4.m3 once
! goal('crush3')
# The last of the drills
They're still going. Nobody's driving them. They've got the clock set, and they're just doing what it says.
@ last crush4.up goal=crush
! UPX()
@ last crush4.up goal=crush2
! UPX()
@ bump crush4.up goal=crush3 once
# A shaft
It's sixty rungs. There's snow coming down it. There's no horn, now.

It's the first time that it crosses your mind that you might be too late. You've never been too late. You didn't know that it was a thing that you could *be*.
! goal('find'), goto('break','hatch')
''',UPX=lambda:S('A shaft','There are three of those drills, going round and round at the bottom of it.'))
