from places import *
from more import detour
def add(a):
    detour(a,'bed4',(('coal6','The range is low. Hob has gone to lie down for ten minutes. Get the coal in'),('men6','There is somebody in the yard'),('hide6','They want what you owe'),('hob6','Somebody had better tell Hob')))
    k=a.F['kitchen'];k.at('yard',2,3,'yard6',mark());k.s_('yard',3,'coal6x',sc('sack','Coal. It is only a small sack',art='coal',use='Lift it'))
    a.script(r'''
@ bump kitchen.coal6x goal=coal6 once
# The coal
It's a small sack. Pip carries them two at a time.

You get your arms round it. You get it about as high as your knees. And you've got to sit down on it. You sit there in the yard, in the snow, in your nightshirt, holding on to a sack of coal, and sweating like a horse. You held up the *sea*.

Pip's come out. She stands there. She doesn't offer. "You can do it a lump at a time," says Pip. "That's what Dad did."
# The coal
So you do. It's fourteen lumps. You carry every one of them in both hands. You go across the yard, and up the step, and along, and you put it on, and you come all the way back. You have to hold on to the wall. You have to be sick, at six, and at nine.

And the last one goes on, and it catches. There's a bit of blue in it, and it goes yellow. It's the first thing that you've made, or done, or mended, since February. You want to fetch somebody.

"That'll do till *supper*," says Pip.
! goal('men6'), sound('door'), val('people',1)
> The yard | The gate has gone. That was the gate
@ last kitchen.coal6x
# The coal
It's only a small sack.
@ step kitchen.yard6 goal=men6 once
# The yard
There are three of them, in the gateway. You know the one in front. He'd got a tattoo of an anchor. He had an uncle sort of face. He's got a pickaxe handle.

"It's nothing personal," he says. "There's a list. It's forty-four credits, and the tray." He hasn't seen you. He's peering. He's looking for something a good deal bigger. "We were told that the captain's in here. We don't want any bother with *Hob*."
# The yard
You're behind the coal sack. You don't remember getting there. You've got your knees up against your chin, and your hands over your mouth. You can see your own feet. They're blue.

"There's nobody here," says Pip.
? The yard
She's ten. She's standing in the middle of the yard, with her arms folded, in front of three grown men. She's got on an apron that goes twice round. She doesn't look at the coal.
- Stand up => yd_up, people+6, honesty+4
- Stay where you are => yd_stay, people-4
# The yard {if=yd_up}
It takes you a while. You've got to do it in stages. And you come out from behind there, in a nightshirt, and somebody else's socks. You're hanging on to the drainpipe. You say, "It's me."

They look at you. There's quite a long silence.

"Oh, *no*," says the one with the anchor. He lets down his stick. "Oh, mate."
# The yard {if=yd_stay}
"Is that right?" says the one with the anchor. He takes hold of her by the shoulder. He isn't rough. He's only moving her to one side. And there's a noise, and it's you. You've got up. You don't know who decided it. You're holding a lump of coal.

You'd have liked it to have been *before* he touched her. You lie there and you think about it, that night, and for a good few more. It was about four seconds. It's a long time, four seconds, when you're ten.
# The yard
"I've got to take *something* back," says the one with the anchor. He's wretched. "You don't know what they're like. They've got my girl's name on a bit of paper."
! fight('Three who have got to take something back','brawler','breaker','brawler',fists=True,looks=dict(brawler=man('martian','m',2,'A man with a pickaxe handle'),breaker=man('jovian','m',2,'The one in front')))
# The yard
You don't know how you did it. You don't think that you did. You'd got hold of his leg, and you just hadn't let go.

He's sitting on the step. Pip's brought him a bowl. He's got it on his knees, and he's looking at it. "I'd got a shop," says the man with the anchor. "I did *umbrellas*." The other two have taken off their caps.

"You can tell them that I'm dead," you say. "It's nearly true."

"They'd only want to see," says the man.
! goal('hob6'), heal
> Hob | He is in the back kitchen door. He has been there for some time
@ bump kitchen.hob goal=hob6 once
# Hob Tarn
Hob's got something in his hand. He's wiped it. He's holding it out to the man with the anchor. It's a watch. It's a big old silver one. It's got *H.T. from his Shipmates* on the back.

"That'll be worth forty-four," says Hob.

"*No*," you say. "Hob. No, you can't. It's mine. It's not for you to-"

"It's only for telling the time," says Hob. "I generally know what it is. It's either breakfast or it isn't."
# Hob Tarn
They went. The one with the anchor said thank you for the soup. He shut the gate after him. He'd brought back the hinge.

You sit on the step. You're crying again. You're so sick of crying. "I'll pay you back," you say. "I'll get it back. I'll pay you back for all of it, I swear to God, on Monday, I'll-"

"Don't you *dare*," says Hob.

You've never heard him use that voice. He's got you by the front of the nightshirt. His hand's shaking so hard that your teeth knock.
# Hob Tarn
"You'll not pay me back," says Hob. "You hear me? You'll not ever be able to. You can't get *straight* with it. I tried it. I'd have drowned myself, to be straight." He lets go. He smooths the front of you down. "You'll owe it. That's all. You'll get up, of a morning, and you'll owe it, and you'll put the kettle on. And there'll be some other poor article comes in at that door, and you'll give it to them." He's picked up the fourteenth lump of coal. It'd rolled off. He puts it back on. "*That's* who you pay," says Hob.
! goal('bed4'), val('people',2), flag('hob_watch')
> The stairs | It is getting dark. He will bring the chair up
''')
