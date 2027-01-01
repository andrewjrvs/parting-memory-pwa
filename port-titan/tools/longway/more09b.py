from places import *
from more import detour
def add(a):
    detour(a,'home9',(('sea9','It is a week home. Somebody is calling out, back aft'),('night9b','Night two. Ask Ledger what day it is'),('hatch9','There is somebody at the hatch'),('pan9','Get something down them'),('one9','Somebody has got one'),('last9','Sit down. You have not sat down for six days')),to=('town','pat9','glass'))
    f=wren(a,id='pat9',name='The Patience, going home',dark={},outside=dict(sky='wren'));f.n('hold',1,'ada9',who('ada',doing='sit'));f.s_('bunks',0,'ivo9',who('ivo',doing='sit'));f.s_('hold',0,'pair9',body('martian','m',1,'talk',p('uranian','f',1)));f.at('bridge',2,1,'led9',who('ledger','helm'),d=3);f.s_('galley',2,'man9',body('terran','m',4,doing='sit',called='A man in a good bathrobe'));f.at('hold',1,3,'hx',mark());f.at('hold',1,4,'hx')
    a.script(r'''
@ enter pat9 once
# The Patience
There are four bunks. There are eleven of them. By suppertime they've all started.

You'd had Hob. You'd had a bed, with a door to it, and a window. You'd thought that it was the worst thing that had ever happened to one person. You hadn't thought what it'd be like with ten others doing it on top of you.
@ last pat9.out
# The hatch
There's a great deal of nothing on the other side of it.
@ last pat9.pair9
# Two people
They don't know each other. They were on the same row, for a year and a half, and they never met. They've got hold of each other's wrists, and they won't be moved.
@ last pat9.radio
# The radio
There's a clinic on Vesta that would like its property back. They've been asking since Monday.
@ last pat9.man9
# A man in a good bathrobe
"I shall be writing to somebody about this," says the man in the bathrobe. He's being sick into his slipper.
@ last pat9.ivo9
# Old Ivo
He's playing. There's no board. He's doing it on his knees. He's sweating like a faucet, and his lips are blue, and he moves one, and waits, and he moves the other.

"She's taking her *time*," says Old Ivo.
@ bump pat9.ada9 goal=sea9 once
# Ada Pell
She's screaming. It isn't a word. She's got her back arched right up off the boards. The girl who can't do her shoes up is trying to hold on to her feet, and she's getting kicked in the face, and she's saying *sorry*, every time.

You know what to do. You were *there*. You get in behind her, with your back to the wall, and your arms round her. You hold on. You'd no idea that it took so much holding. You'd no idea that you'd been so strong.
# Ada Pell
"You sold us the *rope*," she says. It's somewhere about midnight. She's got her eyes wide open. She doesn't know who you are. She thinks that you're Cor. "You sold us the rope, and I told them, I said, it's good rope, you could hang your *hat* on it. Where's the baby? Who's got the baby?"

"He's asleep," you say.

"He isn't," says Ada. "I can hear him. He's in the wall."

He's thirteen. He's doing both the shifts. You say that you'll go and see to him.
# Ada Pell
It goes on till it's light. She bites right through your sleeve. And then she goes limp, all at once, and she's dripping, and she looks up at you. She's as clear as a glass.

"Oh, it's you," says Ada Pell. "You told me that it was good for the nerves."

"Yes," you say.

"Don't you *dare* let go," says Ada.
! goal('night9b'), val('people',2)
@ last pat9.ada9
# Ada Pell
She's holding on to the leg of the bunk.
@ bump pat9.led9 goal=night9b once
# Ledger
"It's Tuesday," says Ledger. "It's twelve minutes past two." He's at the wheel. He's never steered anything. He says that it's only a column of figures. He's got his back very straight, and he hasn't looked round for two days. "There's something the matter with my hearing," says Ledger. "I can't seem to turn it *down*. I wrote it all in a book, you see. *Withdrawal: some discomfort.* I'd a column for it. It was a quarter of an inch wide."
? Ledger
You can hear the man in the bathrobe. He's calling for somebody named Dora.
- "Come back and hold somebody's hand." => lg_hand, people+4
- "You keep on steering." => lg_steer, people+1
- "Good. Listen to it." => lg_listen, honesty+2, anger+1
# Ledger {if=lg_hand}
"I'm a Holo," says Ledger. "It'd go through." But he comes. He sits down by Old Ivo. He puts his beautiful hand down on the blanket, as near as he can get, and it flickers. And Old Ivo looks at it. And he moves over to make room for it.
# Ledger {if=lg_steer}
"Thank you," says Ledger. He's never meant it before. You can tell, because it came out with a crack in it.
# Ledger {if=lg_listen}
"Yes," says Ledger. "I'd thought that it must be something like that." He doesn't turn it down. He listens to it all the way home.
! goal('hatch9'), sound('alarm')
> The hatch | That is the wheel, turning
@ early pat9.led9 goal=sea9
# Ledger
He's got hold of the wheel with both hands. "Not now," says Ledger. "I'm carrying a four."
@ last pat9.led9
# Ledger
"It's still Tuesday," says Ledger.
@ step pat9.hx goal=hatch9 once
# The hatch
It's the girl who couldn't do her shoes up.

She's got them on. They're tied. She's made two perfect bows. She's in her nightdress, and she's got both hands on the wheel of the hatch, and she's turning it. She's being very quiet about it, so as not to wake anybody. There's forty degrees to go. And there's nothing on the other side.

"It's all right," she says to you. "I'm only going home."
# The hatch
You don't run. You don't shout. You can see the little red lamp above it. It's blinking.

"Where's that?" you ask her.

"It's the gray one," says the girl. "With the step." She gives it another bit of a turn. It hisses. "My mom leaves the door open. I've only to push. It's so *loud* in here. I've thought about it, and I don't want to be any trouble."
? The hatch
She's about nineteen. Thirty degrees.
- Tell her your name, and ask her what hers is => ht_name, people+5, honesty+2
- Sit down on the floor by her feet => ht_sit, people+5
- Grab her => ht_grab, people+1
# The hatch {if=ht_name}
She has to think. You can see her going along, in the dark, feeling for it. They'd had her down as Forty-One. "It's *Posy*," says the girl. She's astonished. "It's Posy Marsh. I'd *forgotten*. I had it on a- I had it on my *lunch box*." And she's let go of the wheel, so that she can show you how big the lunch box was.
# The hatch {if=ht_sit}
You sit down. You lean back on the door. It's so cold that it burns. If it goes, you'll be the first through it. "I'll wait with you," you tell her.

She doesn't know what to do about that. Nobody's ever waited with her. She stands there for a bit, on one leg. Then she slides down, and she's next to you. She's got her head on your arm. "It's *Posy*," she says. "If you want to know."
# The hatch {if=ht_grab}
You've got her round the waist. She fights like a cat. She's got a thumb in your eye. You go over backward, the two of you, and she's screaming, and then she's only crying, and then she's just a girl on a floor. "I'd have been *home* by now," she says. It takes you until breakfast to find out that she's called Posy.
# The hatch
You wind it shut. You do it up so hard that it takes the two of you to open it, on Enceladus.

You take away her laces. You tie her to your own wrist with them. She sleeps for two hours. You don't. You lie there in the dark, and there's a small tug, every time that she breathes. And all at once you know what Hob does, in that chair.
! goal('pan9'), val('people',2)
@ bump pat9.galley goal=pan9 once
# The galley
It's one pan, and you've got to hold it on. Nobody wants any. They're all going to have some.
! game('soup','The long table','Eleven of them, and one pan','n=18, shake=10, lines=She has kept it down|He has thrown it at the wall|He says it wants salt|That is the first one who has said thank you|She has eaten it with her hands|He has asked if there is any more')
# The galley
"It's *terrible*," says Ada Pell. She's got a spoon in her fist, like a baby. She's had three bowls. "Who taught you to do this?"

"Hob Tarn."

"Well, he wants shooting," says Ada.

And you're scraping out the pan. You're nearly pleased. And it goes quiet. It's the wrong sort of quiet. You've got ten people, back there, who've been yelling for four days. They've all stopped at the same time.
! goal('one9')
> The wheelhouse | They are all looking the same way
@ last pat9.galley
# The galley
There's soup on the ceiling.
@ bump pat9.man9 goal=one9 once
# A man in a good bathrobe
He's got one. He'd had it in the hem. He's been holding out on them since Vesta. He's sitting there with it in his palm, and his thumb on the cork, and he's looking round at all of them. He's got tears running down his face. They've come right up the passage after it, on their hands and knees. Nobody's breathing.

"I run a *bank*," says the man in the bathrobe.
# A man in a good bathrobe
And you're looking too.

It's ninety-eight days. You've had a whole week of it, with the noise, and the sick, and the being bitten. You've done so *well*. You could have it out of his hand before any of them had moved. They'd understand. They're the only ten people in the whole sky who'd understand.

"Give it to me," you say.

It isn't what you meant to say. Or you don't know if it is. And he knows that voice. He's got up. He's as big as a door.
! fight('A man who only wants the one','brawler',fists=True,looks=dict(brawler=man('terran','m',4,'A man in a good bathrobe')))
# The Patience
You've got it.

He's on the floor, sobbing. You're standing in the middle of them all, with it in your fist. It's warm. There's ten faces. There's Ada. There's Posy, with a bit of lace round her wrist. They're not looking at the bottle any more. They're looking at you, to find out how it ends.
? The Patience
You'll have to go past every one of them to get to the sink.
- "Somebody come with me." => on_with, people+6, honesty+4
- Put it in Ada's hand => on_ada, people+4
- Break it on the floor => on_floor, people-4
# The Patience {if=on_with}
Nobody can stand up. So they come the way they are. They've got hold of your ankles, and your coat. It's eleven yards, and it takes about ten minutes. There's fourteen hands on that bottle when it goes in the sink. Nobody's ever going to be able to say which one it was that tipped it.
# The Patience {if=on_ada}
She looks at it. She's gone green. "You *pig*," says Ada Pell. "What've you given it to me for?"

"I can't get it as far as the sink," you say. "Can you?"

She can't. She gets it a yard. She gives it to Posy. Posy shuts her eyes. It goes from hand to hand, all the way down the passage, like a bucket going to a fire. It's the man in the bathrobe who's nearest to the sink. He's a long while about it. You hear it go down.
# The Patience {if=on_floor}
You shouldn't have done it. You know it while it's still in the air. They're all down on the boards. They've got their faces on the boards. There's glass. Old Ivo's got it all in his tongue, and he doesn't know that he's bleeding.

It takes you until the morning to pick it out. You'd thought that you were being strong.
! goal('last9')
@ last pat9.glass goal=last9
! LAST9()
@ last pat9.glass
# A seat
You'll sit down in a minute.
''',LAST9=lambda:[S('The window',"It's Saturday. It might be. It's got very quiet, and it's the right sort.\n\nThey're asleep. They're all in the one heap, in the passage, like puppies. They've given up on the bunks. There's an arm, and there's a foot, and you couldn't say whose it was. Somebody's put a blanket over the man who runs a bank.\n\nYou sit down. You find that you can't get up again. You've got a tooth mark on your hand, and it's gone blue."),
   S('Posy',"\"Is it always like this?\" says Posy. She's awake. She's got her chin on your knee.\n\n\"No,\" you say. \"It's generally only the one.\"\n\nShe thinks about that. There's a white spot coming up, in the glass. It's got a light on it. \"What happens after?\" says Posy.\n\n\"You do the dishes,\" you tell her."),
   S('The window',"\"I thought that there'd be more to it,\" says Posy. And she yawns. She's asleep before she's finished. There's the small tug, on your wrist, and it lets go, and there it is again.\n\nYou count them. You've never counted anything so carefully. You count all of them, all eleven, in and out, until you can see the lamps."),
   goal('home9'),heal,habit(more=7),goto('town','d_locks')])
