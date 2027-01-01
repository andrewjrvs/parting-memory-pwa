from places import *
from more import detour
def add(a):
    detour(a,'grate',(('sell5','There is a man with a Halcyon badge. He has a tray'),('tray5','Sell five, and you may keep one. Try the top of the stairs'),('count5','Go back. He will want to count it'),('caps5','He has brought some friends')))
    t=a.floor('stair5','The top of the stairs','underlight',34,16,height=5,dark={},whales=[]);t.room('street',3,5,28,6);t.start('street',2,4,1);t.w_('street',2,'down',sc('stepsdown','Ninety-one stairs, going down',use='Go down'));t.at('street',8,2,'c1',body('neptunian','m',4,doing='stand',called='A whaler with a bad hand'));t.at('street',13,4,'c2',body('terran','f',2,doing='carry',called='A woman with a package'));t.at('street',18,1,'c3',body('terran','m',1,doing='stand',called='A boy with a crowbar'));t.at('street',23,3,'c4',body('uranian','m',5,doing='sit',called='Somebody that you know'));t.n('street',[4,14,24],'posters',sc('banner','Your own face. It has been out in the rain'));t.dress('street',sc('shelves','Bottles'),sc('seat','A bench'))
    a.F['low'].at('stairs',4,5,'cap5',body('saturnian','m',6,doing='stand',name='A man with a badge',only=dict(ifGoal=['sell5','tray5','count5','caps5'])),d=3)
    # for a game that was saved before the money was taken at the start of the act
    for f in a.F:a.late.append((None,'enter',f,[flag('broke5'),spend(0,"You put your hand in your pocket. You'd had {had} credits. You've been carrying the number about in your head, like a tune.\n\nThere's some string in there. There's a spoon. It went on Hush. It went weeks ago. You'd only gone on counting it.")],dict(ifNot='broke5')))
    SOLD=lambda x:[gone(dict(t5a='c1',t5b='c2',t5c='c3',t5d='c4')[x]),flag(x),val('chores',1),sound('pick'),goal('count5',ifValue={'chores':'four'}),toast('That is one','',ifNot='allt'),flag('allt',ifValue={'chores':'four'}),toast('That is four','There is one left on the tray, and there is you',ifFlag='allt')]
    a.script(r'''
@ bump low.cap5 goal=sell5 once
# A man with a badge
It isn't Mr. Pike. It's the same badge. He's younger, and he's got a better pair of boots.

"You used to be somebody," he says. "Didn't you? It's all right. I don't want your autograph." He's got a tray, with a strap to it. There's five on it. "We've got a gap. It's the top of the stairs. They don't like to come all the way down, the new ones, and they don't like to be seen at the stall. They want somebody that they can trust." He's looking at your feet. "You've got a trustworthy sort of a face," says the man with the badge. "Under all that."
# A man with a badge
"Five of them, at six credits. You bring me down the thirty, and you keep the next one."

You've got the strap over your neck already. It's the first thing that you've carried in a month. They're clinking. They're *right there*. They're about four inches from your chin.

"I can count," says the man with the badge.
! goal('tray5'), val('chores',0,how='set'), goto('stair5','down')
@ enter stair5 once
# The top of the stairs
It's so *bright*. It's only the back end of Kelp Street, at night. You have to put up your hand.

You're up there on the wall. They've got you in threes. HE HELD UP THE SEA. They've gone gray, and there's a corner hanging off. Somebody's drawn you a mustache. And there's people go by, with shopping, and they look at the wall, and they look at you, and not one of them so much as slows down.
@ last stair5.down goal=count5
! goto('low','cap5')
@ last stair5.down
# Ninety-one stairs
He can count.
@ last stair5.posters
# Your own face
You used to have such a lot of *teeth*.
@ bump stair5.c1 goal=tray5 not=t5a
# A whaler with a bad hand
"Is it you that's got them?" says the whaler. He's looking up and down the street. He's holding the one hand inside the other. It's been a rope that did it. "It's only till I can get back to work. I don't *hold* with it. My brother went." He's got his six credits ready. They're in a knot, in the corner of a handkerchief. He can't undo it, with the one hand.

You undo it for him.

"What's it like?" says the whaler.
? A whaler with a bad hand
He's really asking you. He's got four kids, he says. He's a great one for reading the label.
- "It's the best thing in the world." => ws_best, honesty+2, people-3
- "It works." => ws_works, people-2
- "Look at me. Take a good look." => ws_look, honesty+8, people+4
# A whaler with a bad hand {if=ws_look}
He does. He holds his lantern up. He looks at your hands, and your neck, and he looks at what you've got on your feet. He takes his time. You can see him thinking of his brother.

"No," says the whaler. "I'm not like that." And he holds out the six credits.

You said it. It's the one time, in that whole year, that you did. You *said* it. It didn't make a scrap of difference.
# A whaler with a bad hand {not=ws_look}
He's so relieved. He shakes your hand.
! SOLD('t5a')
@ bump stair5.c2 goal=tray5 not=t5b
# A woman with a package
It isn't a package. She's got it wrapped up so tightly that you can't see its face. It's making a noise like a hinge.

"It's for the teething," says the woman. She's asleep on her feet. She's got two different shoes on. "I saw you. At the school. I was in the second row. I said to my husband, *she wouldn't say so, if it wasn't. He wouldn't say so. They've got such a nice face.*" She doesn't know who you are. She's talking about the poster.
? A woman with a package
It's got a hand out. It's about as big as your thumb.
- Sell it to her => wp_sell, people-10
- "Rub its back. Walk up and down. It goes off, by itself." => wp_no, people+8, honesty+4
# A woman with a package {if=wp_sell}
She counts it out. It's all in pennies. She kisses your hand. She says, "God bless you," and she's gone. You can hear it, going away down the street, like a little gate. And then you can't hear it.

You'll write that one down first. You won't have a name to put. You'll have to put *the woman with the package.* You never do find her.
# A woman with a package {if=wp_no}
"*Does* it?" says the woman. She doesn't believe you. Nobody would. But you've got your arms out. You don't know why. You've got lice. And she's so tired that she gives it to you.

You walk up and down. You do it for about an hour, under your own picture, with a tray of Hush round your neck. You haven't got a song. You only know the one. It's about an eel. And it roars, and it roars, and it goes off. It looks up at you, as if you'd done it.

You had to pay for that one yourself. It cost you your own. You've never in your life wanted anything as much as you wanted it back.
! SOLD('t5b')
@ bump stair5.c3 goal=tray5 not=t5c
# A boy with a crowbar
"Are you the *captain*?" says the boy.

He's about seventeen. He's the first one who's known you. He's got a stupid great crowbar down the leg of his pants, and he's walking as if he'd been shot. "I've got your picture," says the boy. "I've got it up in my room. I've just had this idea. I thought, if I had a bit of what *you* had."
? A boy with a crowbar
You remember that one. You'll remember it all at once, in the stores on Ganymede, with the lamp behind you. He won't be able to see your face.
- "It wasn't this. I was before this." => bc_before, honesty+6, people+2
- "Six credits." => bc_six, people-5
# A boy with a crowbar {if=bc_before}
"Yeah," says the boy. He isn't listening. He's looking at the blue. They all look at it in the same way. It's as if they'd seen somebody that they knew, on the other side of a street. He puts the money down on the tray, and he takes it. You didn't stop him. You only *said*.
# A boy with a crowbar {if=bc_six}
He drops it. He's so excited that he drops it, and he catches it. "*Thanks*," says the boy. He's got a lovely grin. It's a bit crooked. He goes off up the street, clanking.
! SOLD('t5c')
@ bump stair5.c4 goal=tray5 not=t5d
# Somebody that you know
He's in the doorway of the chapel. He's got his hat pulled down. You've got the tray out in front of you, and you're saying it, you've got a sort of a *patter*, and he looks up.

It's Osk. It's the lamp-maker. He's got his glasses tied on with string.

"Oh," says Osk. "Oh, dear." He's gone scarlet. He's trying to get up. "I was only- I've not been *sleeping*, Captain. Since the roof. I keep on hearing a drill."
# Somebody that you know
Neither of you knows where to look. He's got his money in his hand. He's got it all counted out. He's looking at the tray, and at your feet, and back at the tray.

"I made you a lamp," says Osk. "Do you know, I'd just finished it. They told me that you'd gone under the ice, after that girl. I got it all ready for the chapel. And then you came up again." He laughs. It's only a breath. "I've still got it. I didn't know what you *do* with one, when they're not-"

He puts the coins on the tray. He's very careful not to touch your fingers. He takes one. He lifts his hat to you.
! SOLD('t5d')
'''+''.join('''
@ last stair5.c%d
# The top of the stairs
There's nobody there now.
! gone('c%d')
'''%(i,i) for i in(1,2,3,4))+r'''
@ bump low.cap5 goal=count5 once
# A man with a badge
"That's four," says the man with the badge. He runs his thumb along the tray. "I gave you five."

You'd got as far as the sixtieth stair. You'd held out as far as that. You'd had it in your hand, and you'd thought, *I'll only carry it.*

"I've only had the one," you say. "You *said* that I could have the one. It's just that I had it first."
# A man with a badge
"Oh, dear, oh dear," says the man with the badge. He isn't mad. He looks at his watch. He whistles, through his fingers.
! goal('caps5')
> He has brought some friends | They are coming down the stairs
@ bump low.cap5 goal=caps5 once
! fight('Two friends of his, and a boot','trooper','trooper',fists=True)
# The low road
It doesn't matter if you win, or you don't. There are always two more, up at the top, having a smoke.

They take your shirt. They don't want it. It's so that you'll know. And the man with the badge crouches down, with his coat held up out of the wet, and he says into your ear, "You could have been such an *advertisement*." And he puts one down on the ice, just by your nose. It's a full one. "That's for your trouble," he says. "Same time tomorrow?"

You lie there. You hear them go up. You count all ninety-one.
# The low road
You did it for eleven nights. You got quite good at it. You never brought back the five.

You don't know how many that makes. You've tried to work it out. Ledger'd know. You sold it to a man with a handkerchief, and a boy, and a lamp-maker. And every one of them's got somebody at home. You've got it all written down, the ones that you had a name for. And at the bottom, you've left a space.
! heal, habit(take=True), goal('grate'), val('chores',0,how='set'), card('It got colder.',button='Go on')
> It is cold | There is a grate, round the back of the kitchen, where the warm comes out
''',SOLD=SOLD)
