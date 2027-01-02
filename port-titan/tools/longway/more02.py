from places import *
from more import detour
def add(a):
    detour(a,'ragged',(('cons','A whaler is stuck fast, under the shelf. Take the harbor boat'),('hold2','Get through the Constance, to whoever is knocking'),('knock2','Open the hatch'),('ropes2','Get them back to the boat'),('dock2','Somebody is stealing the oil. It is all coming out on to the quay'),('bryn3','Bryn is on the quay, by the clerk')))
    c=a.floor('constance','The Constance, under the shelf','wreck',46,26,fps=True,dark={},height=3.6,tough=.8);c.room('stern',2,10,7,6).room('galley',13,4,8,6).room('hold',13,14,10,8).room('bunks',25,3,9,6).room('engine',27,12,9,8).room('bow',39,9,5,7)
    for r in((9,12,9,2),(16,10,2,4),(21,6,4,2),(23,16,4,2),(30,9,2,3),(36,13,3,2)):c.hall(*r)
    c.start('stern',1,2,1);c.w_('stern',2,'boat',sc('hole','The hole that you came in by',use='Go back to the boat'));c.at('galley',3,2,'tablec',sc('longtable','A table. It has been laid for supper',art='a'));c.n('galley',[1,6],'stovec',sc('stove','The stove. It is full of ice',art='ice'));c.at('hold',4,3,'nest',foes('They have come up through the hull','mole','dog','dog','mole'));c.at('hold',8,6,'barrels',sc('fuel','Oil'));c.sleepers('bunks',[1,2,4,5,7],'five',bed('terran','m',1,'dead'),bed('terran','f',4,'dead'),bed('jovian','m',5,'dead'),bed('neptunian','f',2,'deadcurl'),bed('terran','m',2,'dead'));c.s_('bunks',3,'log',sc('desk',"The first mate's desk",use='Read'));c.at('engine',4,3,'nest2',foes('There are more of them, in the warm','dog','rabbit','mole','dog','rabbit'));c.n('engine',6,'box',crate('The engineer\'s locker',potions=2,credits=60));c.e('bow',3,'hatch',sc('hatch','A hatch. Somebody is knocking on the other side',use='Lift it'));c.s_('hold',1,'med',med())
    l=a.F['locks'];N=dict(only=dict(ifGoal='dock2'));l.at('quay',12,7,'thieves',body('terran','m',2,'talk',p('jovian','m',2),p('neptunian','m',2),called='Dockers',**N));l.at('quay',14,7,'thief4',body('terran','m',1,doing='carry',called='A docker',**N),d=1);l.at('quay',13,9,'loot5',sc('fuel','Oil, off the Resolute. It is half way up a plank',**N))
    l.at('quay',12,8,'pike3',who('pike',only=dict(ifGoal='bryn3')),d=0);l.at('quay',8,4,'bryn3m',who('bryn',doing='stand',only=dict(ifGoal='bryn3')),d=2)
    a.script(r'''
@ bump locks.skiff goal=cons once
# The good winter
It was a good winter. You always say that. If anybody asks you, you say, "Ah, but that was a good winter."

There were five weeks of it. There was a job every day, and sometimes there were two, and you weren't ever tired. You'd wake up before the lamps. You'd have had your one, and your other one, and you'd be down on the quay with your boots done up, whistling, while everyone else was still looking for their socks.

You were *magnificent*. That's the thing that nobody tells you about it. You want to say so to somebody, and there's no one that you can decently say it to.
# The harbor boat
"It's the Constance," says Rill. He's got the oars. "She's been gone for nine days. She's under the shelf, out past the old cut, with her back broke. And Merrow says that there's somebody *knocking*."

It's black as a boot out there. Two boats have been already, and come back. There's things got in. You can feel your own heart. It's going along like a good engine.

"You're *smiling*," says Rill.
! goto('constance','boat'), goal('hold2')
@ enter constance once
# The Constance
She's lying on her side. The floor's a wall. It's so cold that the nails have burst.

*Knock*, it goes, a long way forward. *Knock. Knock.*

You ought to be frightened. You look for it. You feel all round for the place where it's kept, as you'd feel for your keys. And it isn't there. There's only a sort of a clean shelf.
> Get to the knocking | It is at the other end of the boat
@ last constance.boat
# The hole in the hull
Rill's out there, with the lantern. He's singing, to keep his spirits up. It isn't working.
@ last constance.tablec
# A table
There are nine places. Somebody had carved, and somebody else had passed the salt. It's all still there. It's frozen to the plates.
@ last constance.stovec
# The stove
They'd burned the chairs. They had burned the doors, next. And then there's a boot.
@ win constance.nest once
# The hold
They'd been big ones. It didn't take you a minute.

You've got a cut all down your arm, as long as your hand. You only notice because it's getting on your boots. You look at it. You think: *that wants seeing to.* You might have been looking at somebody else's.
@ win constance.nest2 once
# The engine room
You're whistling. You don't know when you'd started. It's something that you heard at the party.
@ last constance.five1
# Somebody in a bunk
Her boots are at the end of the bed, side by side, with the laces tucked in. She'd meant to get up.
@ last constance.five2
# Somebody in a bunk
He's a big man, and he's smiling. They've given him the extra blanket. It hadn't made any difference.
@ last constance.five3
# Somebody in a bunk
She's curled up on her side, with her hands under her chin. You could take her for somebody asleep. You do, for a second. It's the cold coming off her.
@ last constance.five4
# Somebody in a bunk
He's got two coats on, and neither of them's his. Somebody has combed his hair.
@ last constance.five0
# Somebody in a bunk
He's got his blanket up to his chin. He's about the same age as Bryn. He's been dead for a week. He's got frost in his eyelashes.

You wait to mind.
@ bump constance.log once
# The mate's desk
*Day 3. Capt. gone to look at the hull. Day 4. Capt. not back. Took the lamp oil in with our tea to keep warm it is not so bad. Day 5. J. will not wake up. He looks so happy. Day 6. Four of us now. I keep knocking. It is something to do. It is not so bad it is quite* nice*, really. I had forgotten that*

That's where it stops.

There are five of them in here. You've counted. You ought to go and close their eyes. It would only take you a minute. But there's the knocking, and there's such a *lot* of evening left, and you step over a hand, on your way to the door. You do it very neatly. You might have been stepping over a puddle.
! flag('stepped_over')
@ last constance.log
# The mate's desk
*Quite nice, really.*
@ bump constance.hatch goal=hold2 once
! goal('knock2')
# A hatch
It's jammed. There's a ton of ice on it. There's a very small voice on the other side, and it's been saying the same thing for so long that it's lost all its edges. "*Is anyone. Is anyone. Is anyone.*"

"I'm here," you say. "I've got you. Watch your fingers."
! game('arm','The hatch','Tap as fast as you can. It is only a ton.','foe=The hatch, hard=.45, mash=1, art=hatch',at='hatch')
# A hatch
You lift it. You lift it as if it was a saucepan lid. Something goes, low down in your back, on the left, with a noise like a stick. You hear it. You think: *that'll hurt, tomorrow.*

There are two of them. There's an old man, and there's a boy. The boy's been knocking with a spoon. He's worn it down to the handle.
? The boy
He's got hold of your sleeve, and he won't let go. He's looking past you, into the dark. "Where's Jory?" says the boy. "Where's my brother? He only went to get warm."
- "He's dead. I'm sorry. I'll take you to him." => cons_truth, honesty+6, people+2
- "He's asleep." => cons_asleep, honesty-4
- "Come on, now. It's pie." => cons_pie, honesty-5, people-1
# The boy {if=cons_truth}
You do take him. You hold up the lamp for him. He does Jory's top button up. He doesn't make a sound, and you stand there. You know just what your face ought to be doing. You do it. You're rather good at it. Nobody would ever be able to tell.
# The boy {if=cons_asleep}
"Oh," says the boy. He believes you. He goes past the bunks on tiptoe. "He's a *terror* to wake," he whispers.
# The boy {if=cons_pie}
He goes on looking over his shoulder, the whole of the way. You're telling him about the pie. You're very funny about it. The old man's staring at you, as if you had got something on your chin.
! goal('ropes2')
@ last constance.hatch
# A hatch
There's a spoon handle on the floor.
@ bump constance.boat goal=ropes2 once
# The harbor boat
They cheer you in. There's two hundred of them out on the quay, with lanterns. There's Dag, with her hat off. There's a woman who's got the boy by the face, and she's kissing him, and looking over the top of his head, for the other one.

She looks for quite some time. And then she looks at you.

You give her a nice smile. You didn't know what else to do with it.
! goto('locks','skiff'), goal('dock2'), pay(200,'The Constance. Two hands, saved')
@ bump locks.thieves goal=dock2 once
# The quay
It's the next night, or else it's the one after that. They run into each other. They were all such good nights.

There's a truck up on the ramp that hasn't got any lights. There are five men, rolling Halcyon barrels up a plank. They're not raiders. They're only dockers, and they've got scarves over their faces, and one of them's wearing his bedroom slippers.

"Oh, *hell*," says the one in the slippers. "It's the *captain*."
? The quay
He's put his barrel down. He's got his hands halfway up already. He would go home, if you told him to. You know that. You can see it, as clear as day.

And you've got such a lot of evening left.
- "Go home, fellas." => dock_home, people+4
- Say nothing, and roll up your sleeves => dock_fight, people-4, anger+1
! fight('Five dockers','brawler','brawler','breaker','brawler','brawler',fists=True,ifFlag='dock_fight')
# The quay {if=dock_home}
He goes. They all go. They leave the barrels. He turns round, at the top of the ramp. "She's got a bad chest," he says. "My wife. It was only for the one. I was never going to *sell* it." You give him a wave.

And then you stand there, by yourself. You've got your fists shut. You hadn't known that you'd shut them. You feel like someone who's been sent home from a party.
# The quay {if=dock_fight}
It's over very quickly. You hadn't even got warm.

The one in the slippers is sitting against a bollard, holding his mouth. One of his slippers has come off. It's got a darn in the toe. He looks up at you, and he isn't angry. He's *puzzled*. "I'd put me hands up," he says. "Didn't you see? I'd put me *hands* up."

You did see.
# The quay
"That's the stuff," says somebody. He's come out from behind a crane, in a very good coat, with a little book. "Pike," he says. "Halcyon House. Director Auld will be so pleased. That's nine for the week." He counts it out into your hand, and there's a little blue bottle on the top. "With her compliments," says Mr. Pike.
! pay(120,'Halcyon. Vigilance'), goal('bryn3'), val('tries',0,how='set')
> Bryn | She has been standing by the clerk's desk. She saw that
@ last locks.pike3
# Mr. Pike
"Lovely work," says Mr. Pike. He's writing it down. "Really lovely."
@ last locks.thief4
# A docker
He's got a barrel in his arms. He sees you, and he stands quite still, as if that might help.
@ bump locks.bryn3m goal=bryn3 once
# Bryn
She's got a bandage. She's brought it down from the boat. She's holding it in both hands. "You're bleeding," says Bryn. "You've been bleeding since *yesterday*. It's all down the ladder."

"Is it?" You have a look. "So I am."

"Doesn't it *hurt*?"
# Bryn
You think about it. You want to tell her. It's such good news. You want to take her by the shoulders. *It doesn't hurt,* you want to say. *None of it. There was a boy asking for his brother, and I looked for the place, and it was empty. It doesn't hurt, and it doesn't hurt, and I don't think that it's ever going to again.*

"It's only a scratch," you say.

She does it up for you. She's very careful. She ties it off, and she sits there with your arm in her lap, and she's looking at it. She's looking at it the way that she'd looked at the whale.

"You were whistling," says Bryn. "When you came out of that boat. You came up the ladder with him on your back, and you were *whistling*."
? Bryn
She's nineteen. She's waiting for you to tell her that there's a reason.
- "You've got to keep your spirits up." => whistle_lie, honesty-4
- "Was I?" => whistle_was, honesty+2
# Bryn {if=whistle_lie}
"Right," says Bryn. "No, I suppose you do."
# Bryn {if=whistle_was}
"Yes," says Bryn.

You laugh. She doesn't.
! heal, goal('ragged')
> The raiders | Halcyon has found out where they live. There is a boat at the end of the quay
''')
