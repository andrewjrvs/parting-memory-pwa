from places import *
from more import detour
def add(a):
    detour(a,'kelp',(('col3','You have none left. Lorne has work. He is at the whalers\' hall'),('doors3','Three doors, in the lodging house. Get what they owe'),('pay3','Go back down to Lorne')))
    f=a.floor('lodge','The lodging house','council',40,20,height=3.2,dark={});f.room('hall',2,9,35,3);f.room('r1',4,3,7,5).room('r2',16,3,7,5).room('r3',28,3,7,5).room('yard',17,13,9,5);f.door(7,8,'d1',door('Number four'));f.door(19,8,'d2',door('Number seven'));f.door(31,8,'d3',door('Number nine, and a half'));f.hall(21,12,1,1);f.start('hall',1,1,1);f.w_('hall',1,'out',sc('stepsdown','The way down',use='Go down'))
    f.at('r1',3,1,'miner',body('jovian','m',4,doing='sit',called='Mr. Gant'));f.n('r1',5,'bed1',sc('bunks','A bed, and a very small bed'));f.at('r2',3,1,'boxer',body('terran','f',5,doing='stand',called='Battling Joan'));f.n('r2',[1,5],'cups',sc('shelves','Cups. They are all for the same year'));f.at('r3',3,1,'girl',body('venusian','f',2,doing='sit',called='Somebody under a blanket'));f.n('r3',5,'bed3',sc('bunks','A mattress'));f.at('yard',4,2,'dogs',mark())
    DID=lambda x:[flag(x),val('tries',1),goal('pay3',ifValue={'tries':'many'}),toast('That is a name out of the book','',ifValue={'tries':'few'}),toast('That is all three','Lorne is on the stairs',ifValue={'tries':'many'})]
    a.script(r'''
@ bump hall.lorne goal=col3 once
# Lorne
"You look dreadful," says Lorne. He moves a chair out with his foot.

You've got none. You've turned out all your pockets, twice, on the steps. You can't go to Sool, and you've been to Ned, and Ned said that he was ever so sorry. It's twenty minutes past nine. It's started to come up through the soles of your feet.

"I don't sell it," says Lorne. "I've told you. I just know people who owe me." He takes a little black book out of his coat. It's got a rubber band on. "I've got three that won't answer the door to *me*," he says. "They'd answer it to you. They've all got your picture up."
# Lorne
"How much?" you say. You hear yourself say it. You'd meant to ask him what for.

"Two," says Lorne. "For each one. There's no need for anything nasty." He's snapping the band, on and off, with his thumb. "You were a *hero*, this time last month," says Lorne. "I had a drink on you. I want you to know that I don't enjoy this." And you can see that it's true. He pushes the book across to you anyway.
! val('tries',0,how='set'), goal('doors3'), goto('lodge','out')
@ enter lodge once
# The lodging house
It's the cheap end. They've taken out half of the lamps, to sell the oil. It smells of cabbage.

There's your own face. They've got it up on the landing, off the front page, with a bit of ribbon on. HE HELD UP THE SEA. Somebody's crossed out the HE, and put THEY, and then somebody else has crossed out that. They'd had a *discussion* about it.
@ last lodge.out goal=pay3
! goto('hall','lorne')
@ last lodge.out
# The way down
You haven't done all three.
@ last lodge.bed1
# A very small bed
There's a rabbit in it, tucked in. It's got a bandage on its ear.
@ last lodge.cups
# Cups
TITAN OPEN. WINNER. There's a good deal of dust on them.
@ last lodge.bed3
# A mattress
There's a row of blue bottles along the wall. She's put a flower in each of them.
@ bump lodge.miner goal=doors3 not=col_a
# Mr. Gant
He's a great slab of a man. He's got a baby asleep on his shoulder. He goes pink when he sees who it is. "It's the *captain*," whispers Mr. Gant. "Come in, come in. Watch the- I'll put the kettle on. She'll never believe it. She's at the school, she's on the cleaning. We called him after you!"

He shows you. The baby's got a fist like a walnut.
# Mr. Gant
You open up the book. "It's forty credits," you say.

He doesn't follow. He's still smiling. And you see it get there. It's horrible, how slowly it gets there. "*You're* from Lorne?" says Mr. Gant.
? Mr. Gant
Your hands have started. You put them behind you.
- "I'm sorry. It's only business." => gant_biz, honesty-2, people-3
- "I need it. I need it tonight." => gant_need, honesty+3, people-2
- Look at the baby. Look at the rabbit. Hold out your hand => gant_hand, people-4
# Mr. Gant {if=gant_need}
He looks at you, then, properly. He's had a brother go that way. He doesn't say so. You only see it go across him, like a light going past a window.
# Mr. Gant
He's got thirty-one. It's in a cocoa tin. It's got CRIB on the lid. He counts it out, one-handed, on top of the drawers, without waking him. "I'll have the rest of it on Friday," he says. He's very polite. He holds the door for you. And as you're going down the passage, you hear him take the picture down.
! DID('col_a')
@ last lodge.miner
# Mr. Gant
He's shut the door.
@ bump lodge.boxer goal=doors3 not=col_b
# Battling Joan
"I know what you are," says the old woman. She must be seventy. She's got a broken nose, and a cardigan on, and she's standing with her weight on her back foot. "I knew it at the party. Everybody was looking at you, and I was looking at your *eyes*. I had thirty-one fights," says Battling Joan, "and I had something before every one of them. So come on."

"I don't want to fight you," you say.

"No," says Joan. "But you're going to."
! fight('Battling Joan, and her two nephews','brawler','brawler','breaker',fists=True,looks=dict(brawler=man('martian','m',2,'One of her nephews'),breaker=man('terran','f',5,'Battling Joan')))
# Battling Joan
She went the distance. You're on your knees. She's sitting on the floor against the bed, with her legs stuck out in front of her, spitting in a cup.

"There," says Joan. "That's the first honest thing that you've done in a month." She feels about under the mattress. She throws it at you. It's a roll of notes, with a hair band on. "I had a friend with me, the last night," she says. "When I stopped. She sat on my *chest*. Have you got somebody who'd sit on your chest?"

You think about Bryn. You think about Hob. "No," you say.

"Liar," says Battling Joan.
! DID('col_b')
@ last lodge.boxer
# Battling Joan
"Go on," says Joan. "You've got another door."
@ bump lodge.girl goal=doors3 not=col_c
# Number nine, and a half
It isn't locked. There's nothing in there. There's a mattress, and a blanket, and it's got somebody under it.

"I haven't got anything," says the blanket. "You can look. He's had the lamp." She puts her head out. She's about twenty. She's got no color in her, and her lips are cracked. You know her. You can't think from where. "Oh," she says. "It's *you*. You gave me yours. At the party. I'd got toothache."
# Number nine, and a half
You don't remember. You've got no idea. You gave a good few people yours, that night. You were being *nice*.

"It was lovely," says the girl. "I've been trying to get back to it." She holds out her hand. She's holding out a flower. It's in a blue bottle. "He can have that one," she says. "That's the best one."
? Number nine, and a half
It's made of paper. She's made it out of a sweet wrapper. Your teeth are going.
- Take it. Put her down as paid => col_paid, people+3, honesty+1
- "He'll want money." => col_money, people-5
- "Is there any left in the bottle?" => col_bottle, people-6, honesty+1
# Number nine, and a half {if=col_paid}
You write PAID in the book. It'll come out of yours. It's the best thing that you do, that whole month. You'll go over it and over it, later, on the steps, and in the pit, trying to get it to weigh as much as the others.
# Number nine, and a half {if=col_money}
She thinks about it. She starts to take off her shoes.
# Number nine, and a half {if=col_bottle}
She looks at you. And she *smiles*. It's the kindest smile. It's how you'd smile at somebody from home. She takes the flower out, and she tips it up, and she lets you have the drop that runs down the side.
# Number nine, and a half
You see to it that the blanket's round her. You shut the door quietly. You get nearly to the end of the passage, before it comes to you that that's how you'd shut the door on a room with somebody dead in it.
! DID('col_c')
@ last lodge.girl
# Somebody under a blanket
She's asleep.
@ bump hall.lorne goal=pay3 once
# Lorne
He counts it. He counts out six. He puts them in a twist of paper, and he doesn't let go of it straight away.

"I'll tell you what I've noticed," says Lorne. "There's some that come and do a job like that, and they're sick after. They're sick in that bucket. I've seen it a dozen times." He's looking at you. "You weren't sick," says Lorne.

You've already got one of them open.
! habit(take=True), goal('kelp')
> You feel much better | You had better go and see to Kelp Street
''',DID=DID)
