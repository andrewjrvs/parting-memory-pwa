from places import *
from more import detour
def add(a):
    detour(a,'roof',(('dark7','Hob sends bread down, on a Wednesday. Somebody has to carry it. Go to the locks'),('carry7','Take it round. There are four who will not come up'),('tam7','There is a man on your old bunk'),('crate7','There is shouting, by the stairs'),('up7','Go home')))
    f=a.floor('low7','The Low Dark, on a Wednesday','abyss',46,30,fps=True,dark={},height=6);f.plan='low';f.room('bunks',2,12,7,6).room('road',11,11,9,8).room('pump',12,2,8,6).room('yard',12,22,9,6).room('mid',23,10,10,7).room('stairs',36,11,8,8).room('grate',25,2,9,5).room('pit',24,20,10,7)
    for r in((9,14,2,2),(15,8,2,3),(15,19,2,3),(20,13,3,2),(21,24,3,2),(28,17,2,3),(33,13,3,2),(29,7,2,3)):f.hall(*r)
    f.start('stairs',5,3,3);f.e('stairs',4,'up',sc('steps','Ninety-one stairs',use='Go up'));f.at('pump',3,3,'e1',body('uranian','f',5,doing='sit',called='A woman by the pump'));f.at('grate',4,2,'e2',body('terran','m',5,doing='sit',called='The man with the spoon'));f.at('yard',5,3,'e3',body('neptunian','f',1,'talk',p('terran','m',1),called='Two under one blanket'));f.at('pit',6,4,'e4',body('jovian','m',5,doing='sit',called='An old fighter'));f.at('road',4,3,'dogs7',foes('They can smell the bread','dog','dog','dog','mole'));f.w_('bunks',2,'inn7',sc('hole','The way in to the bunks',use='Go in'));f.at('stairs',3,4,'gang7',mark());f.at('mid',4,3,'rocks7',sc('icerocks','Ice'));f.at('mid',7,4,'gang7b',mark())
    b=ice(a,'bunk7','The Low Dark',22,16,dict(room=(2,2,12,7),nook=(16,3,4,5)),[(14,5,2,1)],('room',6,3,2),height=3,fps=True,dark={});b.door(7,9,'out',way('Outside'));b.sleepers('room',[1,2,4,5,8],'bunks',*(bed(r,g,n,'curl') for r,g,n in(('neptunian','f',5),('terran','m',4),('martian','m',1),('venusian','f',2),('uranian','m',2))));b.n('room',10,'mine',sc('bunks','Your bunk'));b.at('room',9,3,'tomas',body('terran','m',2,doing='sit',called='Tomas'),d=2)
    BREAD=lambda x:[flag(x),val('chores',1),goal('tam7',ifValue={'chores':'four'}),toast('That is the last of the loaves but one','There is somebody in the bunks',ifValue={'chores':'four'})]
    a.script(r'''
@ bump town.d_locks goal=dark7 once
# Ninety-one stairs
It's a flour sack, with a strap. There's six loaves in it. It's still warm. It's keeping your back warm, as if there was somebody there.

"You don't have to go down yourself," Hob had said. "You can put it on the top step. I did that, for a year. I couldn't look." He'd done up the strap for you. "You're not to *tell* them anything," said Hob. "They know. You only give them the bread."

You stand there, at the top. It comes up to meet you. It smells of wet wool, and lamps, and you.
! val('chores',0,how='set'), goto('low7','up'), goal('carry7')
@ enter low7 once
# The Low Dark
It's so much smaller.

You'd thought of it as being as big as the sea. It's only a cellar. There's the drain that you slept in. There's the wall that you'd talked to. It's got a mark on it, at about the height of your head, where you used to lean.

Your mouth's gone dry. Your feet know the way. That's what's so horrible. You haven't told them to, and they're *going*.
@ last low7.up goal=up7
! HOME7()
@ last low7.up
# Ninety-one stairs
You could put it down on the step.
@ win low7.dogs7 once
# The low road
You'd have shared it, if they had asked.

One of them's only got one eye. You look, you look quite hard, in case it's the same one. It isn't.
@ bump low7.e1 goal=carry7 not=b7a
# A woman by the pump
"I don't want your bread," says the woman. "You had my *blanket*. In October. You had it off me while I was asleep." She's got a voice like a saw. "You think that I don't know you, with a wash?"

You'd like to tell her that you don't remember. You do, though. It was a gray one.
# A woman by the pump
"I'm sorry," you say. "I did do that." You take off your scarf. It's the one that Hob knitted. It's got a hole in it where he'd dropped the stitch.

She looks at it. She puts it on. She takes the bread as well. "It's not a *blanket*," she says.
! BREAD('b7a')
@ last low7.e1
# A woman by the pump
"Go on," says the woman. "You're letting the cold in."
@ bump low7.e2 goal=carry7 not=b7b
# The man with the spoon
He's got his back against the grate, in the warm. It's your place. He's still whistling. He hasn't any teeth, and he looks at the loaf, and he looks at you.

"I'll soak it," says the man. He makes room. "You got out, then," he says. "I said to them. I said, that one will, that one's got somebody up there." He isn't bitter about it. "I've been down here for eleven years," he says. "Nobody ever asked me what my *name* was."
? The man with the spoon
He waits. He's got quite a shy look on.
- "What's your name?" => spoon_name, people+4
- "I never asked you either." => spoon_sorry, honesty+4, people+2
# The man with the spoon
"It's Bartholomew," says the man with the spoon.
! BREAD('b7b')
@ last low7.e2
# Bartholomew
He's whistling.
@ bump low7.e3 goal=carry7 not=b7c
# Two under one blanket
They're about seventeen. They're on their wedding trip. That's what she says. She laughs, and it goes on for a bit too long. She's got a blue bottle in each hand. NO. 2. "It's *ever* so good," says the girl. "Have some. We've got lots. We've sold the boat."

She's holding it out to you. It's about a foot away. It's got its stopper out.
? Two under one blanket
You've got a loaf of bread in your hand. It's so stupid. It's just a loaf of *bread*.
- "No, thank you. I'm on day sixteen." => wed_day, honesty+3, people+2
- "Put it away. Please. Put it away, put it away." => wed_please, honesty+5, people+1
- Hold your breath, put down the bread, and run => wed_run
# Two under one blanket {if=wed_day}
"Day sixteen of *what*?" says the boy.
# Two under one blanket {if=wed_please}
She does. She's a bit frightened. She puts it behind her back. "Are you all right?" says the girl. You've slid down the wall. You tell her that you will be in a minute.
# Two under one blanket {if=wed_run}
You get as far as the next corner. You hold on to it. You can hear them, laughing.
! BREAD('b7c')
@ last low7.e3
# Two under one blanket
They're asleep. You put the blanket up over their feet.
@ bump low7.e4 goal=carry7 not=b7d
# An old fighter
He's sitting on the edge of the pit. He's enormous. He's got a tattoo of an anchor. He sees you, and he gets his arm up, in front of his face.

"I don't do that any more," you say.

"No," says the man. "Nor me. My eyes have gone." He finds the bread, by the smell. He holds it up against his chest, in both arms. "I'm ever so sorry," he says. "I've been wanting to say. I did keep on *hitting* you."

"So did I," you tell him.
! BREAD('b7d')
@ last low7.e4
# An old fighter
He's eating it very slowly, so that it'll last.
@ last low7.inn7
! goto('bunk7','out')
@ last bunk7.out
! goto('low7','inn7')
@ last bunk7.bunks
# Somebody in a bunk
It isn't anybody that you know. They've all moved along by one.
@ last bunk7.mine
# Your bunk
It's got somebody else's dent in it.
@ bump bunk7.tomas goal=tam7 once
# Tomas
He's on your bunk, with his knees up. He's gone very thin. It's Pip's father.

"How's my girl?" says Tomas.
# Tomas
"She's all right," you say. "She's got the B's backward. She runs the place."

"She'd be good at that." He's smiling. He's got a tooth gone. "I've been going to come up," says Tomas. "I've just got to get myself a bit straight. I don't want her to see me like this. I thought, Monday." He's picking at the blanket. "She used to hold my hand going across the road. I'd say, you're too *big*, Pip, and she'd say, it isn't for me."
? Tomas
You've got one loaf left. You know just exactly how he'd look, going in at that green door. You know how she'd look.
- "Come up now. She won't mind. I didn't mind." => tom_now, people+3
- "She asks about you. Every day." => tom_asks, honesty-2
- "She doesn't ask about you any more." => tom_truth, honesty+6
# Tomas {if=tom_now}
"I will," he says. He's got hold of your arm. "I will. Tell her that I'm coming up. Tell her Monday."
# Tomas {if=tom_asks}
"Does she?" says Tomas. His whole face lights up. It's terrible. And you can see that it's gone in, and it's only made it all right. It's given him something nice to lie there and look at. You ought to have known better. You of all people.
# Tomas {if=tom_truth}
He doesn't say anything. He looks at the wall. He's breathing in and out.

"No," says Tomas. "That's- No. That's good. That's the best thing for her." He's put his hand over his eyes. "Would you tell her that it was all used up on *her*?" he says. "All the good that there was. There was a bit, and she had it."
# Tomas
You leave him the bread. When you look back he's put it on the end of the bunk, with a cloth over, as if he was saving it for someone.

He never did come up. They found him in the spring. You'd told Pip that you'd seen him. You said that he was thin. She asked you what he'd said, and you told her all of it. She wrote it down.
! goal('crate7'), sound('alarm')
@ early bunk7.tomas goal=carry7
# Your bunk
There's somebody asleep on it, with his face to the wall, and his knees up. You've still got bread to hand out.
@ last bunk7.tomas
# Tomas
"Monday," says Tomas.
@ step low7.gang7 goal=crate7 once
! CR7()
@ step low7.gang7b goal=crate7 once
! CR7()
@ last town.d_lockz
# x
x
'''.replace("@ last town.d_lockz\n# x\nx\n",''),BREAD=BREAD,
  CR7=lambda:[S('By the stairs',"There's a crate come down on a rope. It's blue, with ribbons. It's the week's. And there are four big fellows in Halcyon caps, and there's a line already, forty or fifty of them, and somebody's pushed somebody.\n\n\"One each!\" one of the caps is shouting. \"It's one *each*! Who's got the money? No money, no-\" He's got the woman from the pump by the scarf."),
   fight('Four in Halcyon caps','trooper','breaker','trooper','enforcer',looks=dict(trooper=dict(who='guard',called='A Halcyon man'),breaker=dict(who='bigguard',called='A large Halcyon man'),enforcer=dict(who='bigguard',called='A Halcyon man'))),
   S('By the stairs',"They've run. They've left the crate.\n\nIt's just sitting there. It's got its lid off. There's forty-eight. There's nobody between you and it. And there are fifty people, all round you, in the dark, and not one of them's making a sound. They're looking at the crate, and they're looking at you. They want to see what *you'll* do."),
   ask('The crate',"You could tip it down the drain. They'd be on their knees after it. They'd lick the ice. You would have.",
     opt('Walk away. Don\'t touch it. Keep on walking','crate_walk',add=dict(people=2,honesty=2)),opt('Tip it down the drain','crate_tip',add=dict(people=-3,anger=1)),opt('"Somebody hold on to me."','crate_hold',add=dict(people=5,honesty=5))),
   S('The crate',"It's eleven steps. You count them. You don't look round. You hear it start, behind you, before you've got to the bottom stair. It's a sort of sighing noise, and then it isn't.\n\nYou can't get them out of it. Nobody could've got *you*.",ifFlag='crate_walk'),
   S('The crate',"It goes down blue. It lights up the bars. And it's just as you'd known that it would be. They're on top of it before it's all gone. Somebody's crying, \"Why? *Why* would you?\" An old man's got his tongue frozen to the iron.\n\nYou'd felt so good, for about a second. You'd felt just like you used to.",ifFlag='crate_tip'),
   S('The crate',"It's the woman from the pump. She gets hold of your belt. \"I've got you,\" she says. \"You thieving article. I've *got* you.\" There's Bartholomew, on the other side. And they walk you to the stairs, the two of them, one step, and then another. They're shaking worse than you are. They don't look at it, and you don't look at it.\n\nAnd they put you on the bottom stair, like a package. And they go back.",ifFlag='crate_hold'),
   goal('up7')],
  HOME7=lambda:[S('Ninety-one stairs',"You sit down on the top one, in the light, with the empty sack. You shake for a bit.\n\nThere's a loaf gone to each of them. You think about what he'd said. *You only give them the bread.* You had thought that he was being kind to them. He was being kind to you. It's so you won't think that it was going to *work*."),
   S("Hob's kitchen","\"How were they?\" says Hob.\n\n\"One of them's called Bartholomew,\" you say.\n\nHe puts down the knife. \"Nineteen years,\" says Hob. \"I never knew that.\" He goes and finds a bit of chalk, and he writes it up on the wall, by the door, over the hook where the sack goes. And under that, without saying anything, he puts: *Weds. You.*"),
   heal,goto('kitchen','out'),goal('roof'),toast('The week after','They are mending the school')])
    for e in a.E+a.late:
        if any(d.get('t')=='goal' and d['id']=='dark7' for d in e[3]):
            for d in e[3]:
                if d.get('t')=='toast' and 'week' in d['title']:d['title'],d['text']='Wednesday','There is a flour sack by the door, with a strap on it'
