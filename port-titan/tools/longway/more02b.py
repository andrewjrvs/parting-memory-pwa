from places import *
from more import detour
def add(a):
    detour(a,'button',(('card2','Mr. Pike would like you at the school. There is to be a little opening'),('open2','Shake hands. Everybody wants to meet you'),('talk2','Get up on the box, and say a few words'),('home2b','Miss Fenn wants a word with you')))
    s=school(a,'school2','The school, with bunting up');s.at('class',6,2,'box2',sc('foodtable','A box to stand on, and a microphone',use='Get up'));s.at('class',2,2,'pike2',who('pike'),d=2);s.at('class',10,2,'fenn2',who('fenn'),d=3);s.at('class',3,5,'kids2b',who('pupil1','talk','pupil2','pupil3'));s.at('class',9,5,'gant2b',body('jovian','m',4,doing='stand',called='Mr. Gant'),d=3);s.at('class',12,5,'hosk2',body('jovian','m',4,doing='stand',called='Tam Hosken'),d=3);s.e('coats',2,'stall2',sc('crates','A very small blue cart, with a striped top'))
    a.script(r'''
@ bump locks.mae goal=card2 once
# The harbor clerk
"There's a gentleman been," says the harbor clerk. She's holding it by the corner. "He left you this." It's a card. It's got a gold edge. *The Captain's Corner. A Comfort for Every Classroom. Your presence would mean so much. V. Auld.* There's one of the blue ones tied to it, on a ribbon.

"It says *classroom*," says the harbor clerk. She's stopped knitting.

You've already got the ribbon off.
! goto('school2','out'), goal('open2'), val('tries',0,how='set')
@ last school2.out
# The street
They've got a man on the door, with a bunch of balloons.
@ last school2.board
# Drawings of whales
There's a new one. It's you. Everybody in the front row's done one. You're holding up the sea. In one of them you're holding up the sea, and a cat.
@ last school2.stall2
# A very small cart
It's just the right height, if you're six. The bottles have got faces on. They're smiling. *One drop, for tummies. One drop, for tears.*
@ last school2.pike2
# Mr. Pike
"It's only teething strength," says Mr. Pike. He's watching two little girls, by the coats. They've got his nose. "I did ask them if it was quite- They showed me a chart."
@ bump school2.kids2b goal=open2 not=o2a
# The front row
"Can it hear you being sad?" says the smallest. She's looking at the cart. "My cousin Elke said that the whales can. Can *that*?"

You're ready for a good many things. You weren't ready for that one. You wait, for it to hurt. And there's only a sort of a soft place, like a tooth that's gone.

"It doesn't need to," you tell her. "It makes you not be."

She thinks it over. "But then how would they *know*?" she says.
! flag('o2a'), OP()
@ last school2.kids2b
# The front row
"I did you with a *cape*," says the boy.
@ bump school2.gant2b goal=open2 not=o2b
# Mr. Gant
"Would you sign this?" says Mr. Gant. It's your picture, off the front page. He's rolled it up inside his coat, so that it wouldn't bend. "It's for the baby. It's for when he's older." He shifts about. He's got his hand in the small of his back. He sees you looking. "It's the coal," he says. "It's only when I lift. I can't be off, not with the little one. I've not liked to *ask* anybody."
? Mr. Gant
You've got three on you. You're feeling so fond of everyone.
- "Here. Have one of mine. Just until it's mended." => gant_gave, people+2
- "You want to see Dr. Sool about that." => gant_sool, people+1
# Mr. Gant {if=gant_gave}
"Oh, I couldn't," says Mr. Gant. And then he does. He's so grateful. He puts it in his top pocket, and he buttons it up. He pats it. You'd forgotten all about it, by teatime.
# Mr. Gant {if=gant_sool}
"I did go," says Mr. Gant. "He said to rest it." He laughs. Mr. Pike has drifted over. He's got a little sample in his hand, on a card with your face on. "With the Captain's compliments," says Mr. Pike. And Mr. Gant looks at the card, and he looks at you, and he's so pleased.

You could have said something. You smiled. It's what you were there for.
! flag('o2b'), OP()
@ last school2.gant2b
# Mr. Gant
He's got it rolled up, inside his coat.
@ bump school2.hosk2 goal=open2 not=o2c
# Tam Hosken
"I don't hold with it," says Tam Hosken. He says it quite gently. "I'm not saying anything against you. You had my lad out of that cellar. But I've been down a hole for twenty years, and if a thing hurts, it's generally because there's something *on* it." He's looking up at the ceiling. There's a crack. There's a date been written next to it, in chalk. "That's moved, as well," says Tam. "Since Tuesday."
# Tam Hosken
"They're not *drilling* under here, are they?" says Tam Hosken.

"They wouldn't drill under a school," you tell him.

"No," says Tam. "No, I don't suppose that they would."
! flag('o2c'), OP()
@ last school2.hosk2
# Tam Hosken
He's got his hand flat on the wall. He's listening to it.
@ last school2.box2 goal=open2
# A box
"Just a *few* more hands," whispers Mr. Pike.
@ bump school2.box2 goal=talk2 once
# The box
There's a hundred and fifty people in there, and there's a man with a camera. They've all gone quiet. They've got their faces tipped up. You've never had anything look at you like that in your life. You could tell them to jump out of the window.

"I've got some words here," Mr. Pike had said. It's on a card. *I was in pain. Now I'm not. It's as simple as that.*
? The box
You've had your one, and you've had your other one. There's a light coming off everybody.
- Read what is on the card => sp2_card, people+3, honesty-4
- "I was frightened for my whole life. And now I'm not." => sp2_own, people+4, honesty-2
- "I think that it ought to be for grown-ups." => sp2_grown, honesty+6, people-1
# The box {if=sp2_card}
It's very good. It's short. They *clap*. You look down, and there's a woman in the second row, with a baby on her shoulder, and she's crying. She's nodding. She's been up with that baby for nine nights.
# The box {if=sp2_own}
And it's *true*. That's what's so terrible. You mean every single word of it. There's a hush, and then it's like a wave coming in. They're standing on the chairs. There's an old man holding up his stick. You'd never told anyone that. You told it to a hundred and fifty people, and a camera, and a cart.
# The box {if=sp2_grown}
It goes a bit quiet. Mr. Pike's looking at his shoes. "What the Captain *means*," says somebody smoothly, from beside the door, and it's Vesna Auld, in her gray coat, "is that we must all be very sensible. One drop. And only when there are tears." They laugh. They clap. She's smiling at you. There are only two of them on your breakfast tray, next day, and you didn't ever say it again.
# The box
They cut the ribbon. It was Pip's sort of age, the one who did it. She had the first one. They gave her a sticker.

It's in the paper. You've got your hand on her head.
! goal('home2b')
@ last school2.box2
# The box
It's only a box.
@ bump school2.fenn2 goal=home2b once
# Miss Fenn
She's waited until they'd all gone. She's picking up bits of ribbon. She's got her ruler stuck in her belt.

"I've had thirty years of them," says Miss Fenn. "They fall over, and they come in with their knees open, and they *roar*. And do you know what you do? You don't do anything. You sit there. You say, *yes, I can see that it does.* And after a bit, it goes off. And they look up at you, as if you'd done it." She winds the ribbon round her hand. "They only ever need to find it out the once," says Miss Fenn. "That it goes off. If you don't let them find that out, Captain, I don't know what they'll do when they're *forty*."
? Miss Fenn
You're smiling at her. You can feel it. You can't seem to get it off.
- "It's one drop, Miss Fenn." => fenn_one, honesty-2
- "You counted them. I remember that." => fenn_count, people+2
# Miss Fenn {if=fenn_one}
"Yes," says Miss Fenn. "How many do *you* have?"
# Miss Fenn {if=fenn_count}
"I count them every morning," says Miss Fenn. "There's one peg that I can't seem to take down."
# Miss Fenn
She put that cart out in the yard, the same night. She did it by herself, with a coal shovel. They fined her a month's wages. You heard about it from Ned. He thought that it was ever such a shame.
! goto('locks','out'), goal('button'), val('tries',0,how='set')
@ last school2.fenn2
# Miss Fenn
"Good *afternoon*, Captain," says Miss Fenn.
''',OP=lambda:[val('tries',1),goal('talk2',ifValue={'tries':'many'}),toast('They are all ready for you','Mr. Pike has found you a box to stand on',ifValue={'tries':'many'})])
