from places import *
from more import detour
def add(a):
    detour(a,'errands',(('pike3','Mr. Pike says that there may be something in it for you. He is at the locks'),('picket3','There are people sitting in front of the drills. He would like them moved'),('move3','Move them'),('drill3','Mr. Pike will see you right. Go back along the cut')))
    l=a.F['locks'];l.at('quay',17,6,'pike3m',who('pike',doing='stand'),d=3)
    f=ice(a,'cut3','The new cut',48,26,dict(land=(2,10,6,6),road=(11,8,12,10),face=(27,7,13,12),shed=(13,2,8,4),rest=(13,20,8,4)),[(8,12,3,2),(16,6,2,2),(16,18,2,2),(23,12,4,3)],('land',1,2,1),view='mine',height=6,fps=True,dark={})
    f.w_('land',2,'out',sc('rowboat','The boat, back to the locks',use='Go back'));f.at('road',5,4,'hounds3',foes('They have been living behind the spoil heap','mole','dog','mole','dog'));f.at('face',10,5,'dr3',sc('drill','A drill, as tall as a house. It says HALCYON on it'));f.at('face',10,2,'dr3b',sc('drill','Another drill'));f.at('face',6,5,'fenn3',who('fenn',doing='sit'),d=3);f.at('face',6,2,'osk3',who('osk',doing='sit'),d=3);f.at('face',6,8,'tam3',body('jovian','m',4,doing='sit',called='Tam Hosken'),d=3);f.at('face',4,10,'merrow3',who('merrow',doing='sit'),d=0);f.n('shed',2,'maps3',sc('desk','A table, with a plan on it',use='Look'));f.at('rest',4,1,'men3',body('terran','m',2,'cafe',p('jovian','m',1),p('neptunian','m',4),called='The drill crew'))
    MV=lambda x:[gone(dict(m3a='fenn3',m3b='osk3',m3c='tam3',m3d='merrow3')[x]),flag(x),val('chores',1),goal('drill3',ifValue={'chores':'four'}),toast('That is one of them','',ifNot='allm'),flag('allm',ifValue={'chores':'four'}),toast('That is all four of them','They are starting up the engines',ifFlag='allm')]
    a.script(r'''
@ bump locks.pike3m goal=pike3 once
# Mr. Pike
"I did think of you," says Mr. Pike. He's got his collar turned up. He's looking anywhere except at your hands. "It's a small matter. It's hardly a *job*. There's some people sitting down, and we'd like them to be sitting down somewhere else."

"How many?" you ask him.

"Four," says Mr. Pike.

You'd meant how many drops. He knows that you did. "Three," he says. "And one now."
! habit(take=True), goal('picket3'), val('chores',0,how='set'), goto('cut3','out')
@ last locks.pike3m
# Mr. Pike
"I should have been a *dentist*," says Mr. Pike.
@ enter cut3 once
# The new cut
It's a road. It's a great wide road, going down through the ice, with lamps along it. It wasn't here in the winter. You wouldn't have thought that they could do it so fast.

It's heading up the slope. It's heading back toward the town. You do notice that. It goes past you, like a face in a streetcar.
! goal('move3')
@ last cut3.out
# The boat
You haven't got your other three.
@ win cut3.hounds3 once
# The spoil heap
They'd had pups. You find them afterward, round the back. You put some sacking over them. You'd have taken them home, once.
@ bump cut3.maps3 once
# A plan
It's the cut. It's drawn in red. There's a dotted line goes on from the end of it, up, and up, and it stops underneath a small square. There's a word in the square. It's upside down from where you're standing.

You could walk round the table.

You've got one under your tongue, and it's just coming on. It's so *warm* in here. You look at the little red line for a bit, and you think what a nice red it is.
! flag('saw_plan')
@ last cut3.maps3
# A plan
You could walk round the table. It's about four steps.
@ last cut3.men3
# The drill crew
"We can't start with them sat *there*," says the big one. He's embarrassed. "That's my old teacher."
@ bump cut3.fenn3 goal=move3 not=m3a
# Miss Fenn
She's brought a cushion. She's sitting bolt upright on it, in front of a drill as tall as a house, with her ruler across her knees. She's marking.

"Captain," says Miss Fenn. She doesn't stop. "Have you come to sit down?"
? Miss Fenn
You've got a good view of the top of her head. It's gone a lot whiter.
- "You've got to go home, Miss Fenn." => fenn_go, people-2
- "They're only *looking*. It's only to have a look." => fenn_lie, honesty-5
- "I'm being paid." => fenn_paid, honesty+4, people-2
# Miss Fenn {if=fenn_paid}
"I see," says Miss Fenn. She puts a small neat tick on something. "In what?" she says.
# Miss Fenn
You have to pick her up. She weighs about as much as her own coat. She doesn't struggle. She goes on sitting, in the air, with her back straight, and her red pencil in her hand. You carry her the whole length of that road like a chair.

"That's nineteen of them that I taught to *read*, in there," says Miss Fenn, over your shoulder. She's talking to the drill crew. "I hope that one of you can spell *sorry*."
! MV('m3a')
@ bump cut3.osk3 goal=move3 not=m3b
# Osk
"I'm no trouble," says Osk. He's got his hands up already. He's a shy little man. He's brought his work with him: he's got a lamp in his lap with no glass in. "It's only that it shakes them off the shelf. I've had eleven go. I did write to somebody." He looks up at you. He's got such thick spectacles. "I *said* that you'd come," says Osk. "I said, they'll listen to the captain."

He thinks that you're on his side. It takes him the whole of the way to the boat to work it out. You can see him doing it. He's too polite to say.
! MV('m3b')
@ bump cut3.tam3 goal=move3 not=m3c
# Tam Hosken
"No," says Tam Hosken.

He's just sitting there. He's got his lunch box. He's like a rock with a cap on.

"I'd sooner not hurt you," you say.

"I'd sooner that you didn't," says Tam. "But I'll tell you what. I'll not lift a hand. I wouldn't, to you. You had my boy out of a cellar." He puts his lunch box down behind him, where it won't get trodden on. "So you'll have to do the whole of it by yourself," says Tam.
? Tam Hosken
There are three in it. There's Mr. Pike, up at the end of the cut, with his little book. Your nose has started to run.
- Hit him => tam_hit, people-8, anger+1
- Get the drill crew to drag him => tam_drag, people-5
- "Please. Please, Tam. I need it." => tam_beg, honesty+6, people-1
# Tam Hosken {if=tam_hit}
It's like hitting a side of beef. He just sits there, and he looks at you. He goes on looking. You do it again. He's got blood in his teeth. You've hit a good many people, and you've never had one *wait* for you before.

And the fourth or the fifth time, you find that there's water coming out of your eyes. You can't think why. And he gets up. He picks up his box. "All right," says Tam Hosken. He isn't even breathing hard. "All right. That'll do. You'll only hurt your hand."
# Tam Hosken {if=tam_drag}
It takes six of them, and a winch. He doesn't say a word. He's watching you, the whole time, going backward up the road with his heels dragging. You look at the ceiling. You find that there's a lot of it.
# Tam Hosken {if=tam_beg}
He looks at you for a long while. He's got a slow sort of face. And it goes all the way through it, and it comes out on the other side, and it's so much worse than if he'd been angry.

"Oh, Captain," says Tam Hosken.

He gets up. He puts his hand on your shoulder, as he goes by. It's as heavy as a beam. "You come and have your tea with us," he says. "Any night. You don't have to say anything. You just *come*."

You never did.
! MV('m3c')
@ bump cut3.merrow3 goal=move3 not=m3d
# Merrow
"I'm not here about the drills," says Merrow. She's on the ground, with her pole laid across her. "I'm here about my *lamps*. There's three gone on the top street. I thought that if I sat in front of something for long enough then somebody would come and ask me."

You know where the oil went. You had it. It was only the three. It was last Tuesday, or it was the one before.

"I expect it's the damp," you say.
# Merrow
"They don't go out with the damp," says Merrow. She gets up by herself, in the end. She's got to do it in stages. She won't take your arm. And then she's standing right in front of you. She puts up her hand, and she takes hold of your chin, as you would with a lamp, and turns it round to the light.

"There's somebody not been *trimming* you," says Merrow.
! MV('m3d')
'''+''.join('''
@ last cut3.%s
# The cut
They've gone. There's a warm place on the ice.
! gone('%s')
'''%(x,x) for x in('fenn3','osk3','tam3','merrow3'))+r'''
@ last cut3.dr3 goal=drill3
! GOT3()
@ last cut3.dr3b goal=drill3
! GOT3()
@ last cut3.dr3
# A drill
It's got a card on it. *Thurs. 5.30 A.M.* It's every Thursday, you suppose.
@ last cut3.dr3b
# A drill
It's still warm.
@ bump cut3.out goal=drill3 once
! GOT3()
''',MV=MV,GOT3=lambda:[sound('boom'),S('Mr. Pike',"They've started up. You can feel it in your back teeth.\n\n\"Very *discreet*,\" says Mr. Pike. He's written it down. He's holding out a twist of blue paper, at the end of his arm, as you'd hold something out to a dog that you weren't sure of. There are three in it. \"She'll be so pleased. It's perfectly safe, you know. I did ask them. I've got two in that school myself.\"\n\nHe's waiting for you to say something. You wonder about it, later on, in the Low Dark. You think that he might have been waiting for *anybody* to say something."),
  S('The harbor boat',"You sit in the stern. You've got three. You had it all worked out. You were going to have one, and save two of them for the morning.\n\nYou can see the town, coming up. All its little lamps are shaking, very slightly, all together. It looks as if they were cold."),habit(take=True),habit(take=True),goto('locks','out'),goal('errands'),val('chores',0,how='set'),flag('moved_them'),toast('There are none left','You will have to find some more. There are six places that you can think of')])
