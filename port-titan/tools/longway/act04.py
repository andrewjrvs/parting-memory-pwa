from places import *
F3=['hush','metteo','stay1','told_ask','saidready','pickcards','lied_sool','saved_merrow','saved_rill','saved_school','took_job','eulogy_never','sums_tomorrow','slept_promised','cost_nothing','spared_skarn','sool_lie','e_lamps','e_wim','e_tin','e_doc','e_hall','e_pell','tin200','tin_count','got_ear','ear2','hob_monday','mrshall_died','teo_joke','knows_watch','was_nobody']
a=Act('act4','Act Four: The Watch',start=dict(floor='town'),attacks=False,system='sol',bodies=[ENC],begin=dict(flags=F3,values=dict(people=12,honesty=22,anger=1),credits=60,level=6,habit=dict(n=14,day=0)),
  foeLooks=dict(trooper=dict(who='raider',called='Somebody desperate'),enforcer=dict(who='raiderf',called='Somebody desperate'),marksman=dict(who='raiderw',called='Somebody desperate'),drone=dict(called='A Halcyon drill')))
a.goal(('kit','Fetch the horn and the lamp from Merrow, on Lamp Walk'),('fenn','Tell Miss Fenn that the watch is set. She is at the school'),('aboard','It is nine. Go to the locks, and the Wren'),('bryn','Talk to Bryn, at the wheel'),('round1','Walk the shelf. Look at the three stakes'),('back1','Go back to the Wren, and wake nobody'),('round2','Midnight. Walk the shelf again'),
  ('visitors','Somebody is on the ice'),('drills','There is a light, at the far end. There should not be'),('back2','Go back to the Wren'),('two','Two in the morning. Sit down at the wheel'),('find','Find Bryn'),('lift','Get it off her'),('ward','Go down the corridor'),('street','Go home'))
t=town(a,'peg ned ivo merrow wim',queue=4,sign='WHY WAIT TO FEEL BETTER?');t.n('low',9,'hallsdoor',sc('frontdoor','Number nine, Kelp Street',art='green'));t.at('square',12,5,'teo',who('teo',doing='sit'),d=3)
s=school(a);s.at('class',6,2,'fenn',who('fenn'),d=2);s.at('class',4,5,'kids',who('pupil1','talk','pupil2','pupil3'));s.at('class',10,6,'wims',who('wim',doing='sit'),d=3);s.dress('class',sc('bunks','A bed, made out of two desks'),sc('bunks','A bed, made out of a map cabinet'));s.w_('class',3,'crack',sc('crack','A crack, with a date written beside it in chalk. And another date, a bit further along'))
l=locks(a);l.at('quay',6,3,'mae',body('neptunian','f',5,'desk',sign='HARBOR',called='The harbor clerk'));l.at('quay',15,7,'dag',who('dag',doing='carry'))
w=wren(a,'wrend','The Wren, on watch',whales=SEA,outside=dict(sky='abyss',below='#8fb8c8'));w.at('bridge',2,1,'bryn',who('bryn','helm'),d=3);w.s_('bridge',1,'ear',sc('drape','A cloth, hung on the wall'));w.at('bridge',1,0,'chair',sc('chair',"The captain's chair",art='captain',use='Sit down'),d=1);w.at('hold',1,3,'spoons',mark())
def shelf(id,name,**k):
    f=a.floor(id,name,'abyss',44,26,fps=True,height=7,**k);f.room('ship',2,10,6,6).room('near',11,8,9,9,'.').room('north',13,2,10,4).room('mid',23,8,9,10,'.').room('south',12,20,12,4).room('far',35,6,7,13);f.hall(8,12,3,2);f.hall(16,6,2,2);f.hall(15,17,2,3);f.hall(20,11,3,3);f.hall(22,4,2,1);f.hall(24,4,2,4);f.hall(24,18,2,4);f.hall(32,11,3,3);f.start('ship',1,2,1)
    f.at('near',2,2,'r1',sc('icerocks','Ice'));f.at('near',6,6,'r2',sc('icerocks','Ice'));f.at('mid',2,6,'r3',sc('icerocks','Ice'));f.at('mid',6,2,'r4',sc('icerocks','Ice'));f.at('far',2,2,'r5',sc('icerocks','Ice'));return f
i1=shelf('shelf','The shelf, under the school',dark={},whales=[dict(at=[20,34],up=-12,size=1.6,ring=12,speed=.4)])
i1.w_('ship',2,'hatch',sc('hatch','The Wren. Her lamp is on',use='Go aboard'));i1.n('north',5,'s1',sc('stake','The first stake',use='Look at the mark'));i1.s_('south',6,'s2',sc('stake','The second stake',use='Look at the mark'));i1.n('mid',7,'s3',sc('stake','The third stake',use='Look at the mark'));i1.at('near',4,4,'wall',sc('light','A searchlight, pointing up. You can see the bottom of the school'));i1.at('mid',4,5,'v1',mark());i1.at('far',3,8,'drillm',mark());i1.e('far',6,'drill',sc('drill','A drill, as tall as a house. It says HALCYON on it',use='Look'))
i2=shelf('break','The shelf, coming down',quake={},dark={},tough=.7,whales=[dict(at=[30,34],up=-12,size=1.6,ring=12,speed=1.6)])
i2.at('near',4,4,'kids2',who('fenn','talk','pupil1','pupil2','pupil3'));i2.at('mid',5,5,'wim2',who('wim',doing='carry'));i2.at('far',3,8,'bryn3',who('bryn',doing='pinned'));i2.at('far',4,8,'slab',sc('iceslab','A piece of the roof, as big as a bus',use='Lift it'));i2.at('far',5,8,'dag3',who('dag',doing='brace'),d=1);i2.at('south',5,1,'merrow2',who('merrow',doing='point'));i2.w_('ship',2,'hatch',sc('hatch','The Wren. She is leaning'))
c=clinic(a,'ward4','The clinic',dark={});c.at('corridor',6,0,'rows',body('neptunian','f',2,doing='sit'));c.at('corridor',12,1,'crewm',mark());c.n('ward',10,'bryn2',who('bryn2','bunks',doing='sleep'));c.at('ward',9,3,'dagc',who('dag',doing='sit'));c.at('ward',2,5,'sool',who('sool'),d=0);c.shut('store','stored','glass');c.s_('corridor',2,'nailed',sc('boarded','The dispensary door. It has been nailed up'))
t2=town(a,'',id='morning',name='Underlight',queue=0,dark={});t2.at('walk',2,8,'line1',mark());t2.at('walk',3,8,'line1');t2.at('walk',1,8,'line1');t2.at('walk',4,8,'line1');t2.at('walk',5,8,'line1');t2.at('square',13,4,'crowd',body('neptunian','m',2,'talk',p('jovian','f',2),p('terran','m',1),p('uranian','f',5)));t2.at('walk',5,3,'hobm',who('hob'),d=3);t2.n('square',7,'stallm',who('ned','stall',sign='OPEN'))
a.script(r'''
@ start
! card('Thursday.',button='Get up'), goal('kit')
# Thursday
You've worked it out.

You're going to do this one properly. You've cut it down to nine today, on purpose, all by yourself, and you've shaved. Your hands are hardly shaking. You've got five set aside in a twist of paper, for after. They're for when you've *finished*. You won't so much as look at them until six in the morning.

It's a good plan. You feel almost well. It's remarkable how well you feel, when you're about to.

@ last town.peg
# Peg Ottery
"School roof tonight, is it?" says Peg Ottery. "My sister's two are in there." She gives you a pie. She doesn't say anything about money. She holds on to it for a second, when you take it.
@ last town.ned
# Ned, from Halcyon
"Good luck tonight, Captain!" says Ned. He's putting the shutters up. He's the only person in town who wouldn't mind if you didn't turn up, and you find that restful.
@ last town.queue
# The line
They're not letting anybody else in. They've started to number each other, on the backs of their hands.
@ last town.ivo
# Old Ivo and Nan
There's one of them. It's the other one's chair that you notice.

"He's all right," says Nan. "He's ever so comfortable." She has the board set out, and it's his move. It's been his move since Sunday.
@ last town.hallsdoor
# Number nine
Somebody's chalked a small wave on the door. That's what they do here.
@ last town.teo
# Teo Lund
"It's not Monday," says Teo Lund. "I asked." He's sitting on his hands. You've got five in a twist of paper, and you don't mention it, and he knows. He can tell. He could always tell. "Don't," he says. "I'm only saying. Don't look at the clock. That's what does it."
@ last town.wim
# Wim Pell
He's not carrying anything. He's standing at the railing, looking down.

"I sleep at the school now," says Wim. "Mom's not been- It's warmer at the school." He doesn't look round. "Miss Fenn says you're the watch," he says. "So that's all right."
@ bump town.merrow goal=kit once
# Merrow
"Twenty-six," says Merrow. She doesn't look at you. She's got a horn on a strap, and a lamp, and a card with three pencil lines on it.

"Three stakes," she says. "There's a mark on each, where the ice was at noon. You look at them every hour. If it's moved by a finger, you write it down. If it's moved by a hand, you blow that, and you don't stop blowing until your teeth fall out. They need eight minutes to get the school up the stairs. I've timed it. With the little ones it's nine."
? Merrow
She still hasn't let go of the strap.
- "You can trust me." => merrow_trust, honesty-5
- "Nine minutes. Every hour. Three stakes." => merrow_list
- "Maybe somebody else ought to do it." => merrow_else, honesty+5
# Merrow {if=merrow_trust}
"My foot says so," says Merrow. She looks down at it. She gives it a wiggle. "You went in under that roof for it. I've told everybody that." She sounds like somebody reminding herself of an address.
# Merrow {if=merrow_list}
"That's it," says Merrow. "It's only that. Anybody can do it. There's nothing to it except not being anywhere else."
# Merrow {if=merrow_else}
She looks at you then, all right.

"There isn't anybody," says Merrow. "I've been round. There's eleven in this town I'd have asked, a year ago, and every one of them is in that line." She puts the strap over your head, and she settles it on your shoulder, like a mother with a satchel. "You'll do," she says. "You'll have to."
! goal('fenn'), sound('pick')
@ last town.merrow
# Merrow
"Nine minutes," says Merrow.
@ last town.d_kitchen
# Hob's kitchen
You can see him in there, through the steam, putting bowls out. You could go in. It's only a handle.

You'll go in on Monday.

// ------------------------------------------------------------ the school
@ enter school once
# The school
They've pushed the desks against the wall, and made up beds. There are nineteen in here tonight. Half of them only have the one parent who can still get them to bed, and some of them haven't got that.
@ bump school.fenn goal=fenn once
# Miss Fenn
"Captain," says Miss Fenn. She's tired. She's got a child asleep on each shoulder, like a pair of epaulettes. "I've told them that they can take their shoes off. I thought that I'd better ask you first. Can they take their shoes off?"
? Miss Fenn
Nineteen faces come up out of the blankets. It's the same lot. You know most of them by weight.
- "They can take their shoes off." => shoes_off
- "Better keep them on." => shoes_on, honesty+2
# Miss Fenn {if=shoes_off}
There's a great cheer, and thirty-eight shoes hit the floor.
# Miss Fenn {if=shoes_on}
"Oh, *miss*," says everybody. Miss Fenn looks at you over their heads, quite sharply. But she nods.
# The front row
"Will you hold it up again?" says the girl with the braids. "If it comes down?"

"It isn't going to come down," you tell her.

"But if it did."

"Then I'd hold it up," you say. And they all lie down, one after another, like a row of dominoes, because that's settled.
! goal('aboard')
@ last school.fenn
# Miss Fenn
"I've got them in order of size," she whispers. "It's quicker to count."
@ last school.kids
# The front row
"We left a gap," whispers the boy. "There. That's Elke's. In case."
@ last school.wims
# Wim Pell
He's put himself nearest to the door. He's got the bell in his lap. "I'm the monitor," says Wim.
@ last school.crack
# The crack
It starts behind the bookshelf. There's a date in chalk, and a little line. And there's another date, and another. They start off a month apart. The last three are this week's.
@ last school.board
# Drawings of whales
There's one of you. You've got very long arms.

// ------------------------------------------------------------ aboard
@ last locks.mae
# The harbor clerk
"It's been quiet," says the harbor clerk. She doesn't like it.
@ last locks.dag
# Dag
"I've put a saw aboard," says Dag. "And a bar, and forty foot of chain. You never need it if you've got it." She's looking at your hands, and then at your face, and she goes on looking for slightly too long. "Shout," she says. "I'm a light sleeper. It's the leg."
@ bump locks.wren goal=aboard once
# The Wren
You put her down where they've marked it, on a wide white shelf of ice, right under the school. There's an arc lamp pointing straight up. You can see the floorboards, through the blue. You can see a small foot, in a sock.
! goto('wrend'), goal('bryn')
@ last locks.wren
# The Wren
It isn't time yet.
@ last wrend.out if=walks
! goto('shelf','hatch')
@ last wrend.bunks
# The bunks
Hers is made. She's laid out her boots beside it, pointing toward the door, as a fireman would.
@ last wrend.galley
# The galley
Two mugs, and a pan of cocoa. She's drawn a clock on a bit of card, and colored in who does what. You're blue.
@ last wrend.radio
# The radio
It's turned up. Somebody's reading out the tides.
@ last wrend.glass
# The window
You can see the whole shelf, right along to the dark. It looks as if it had been there for ever.
@ last wrend.map
# The chart
EXAM!!!! It's in twelve days.
@ bump wrend.ear not=ear_found
# A cloth
It's one of the good dish towels.
@ bump wrend.bryn goal=bryn once
# Bryn
"So I thought that I'd do nine until two," says Bryn, "and you do two till six, because you don't sleep anyway. Is that all right? I've done a chart. I colored it in."

She's being so careful with you. She's talking as you'd walk past a dog. She reaches up, while she's talking, to give the ice ear its dusting. And her hand stops.
# Bryn
She lifts up the dish towel. There are four small holes, and a clean place.
? Bryn
"Where's the ear?" says Bryn.
- "It's being mended." => ear_mended, honesty-8
- "I sold it." => ear_sold, honesty+8
- "We don't need it. We've got us." => ear_us, honesty-3
# Bryn {if=ear_mended}
"Oh," says Bryn. "Tonight?" She lets the towel down again, and she smooths it. "That's bad luck," she says.
# Bryn {if=ear_sold}
She doesn't say anything. She sits down on the locker. She looks up, through the roof of the Wren, to where there's a sock.

"We have to tell them," says Bryn. "We have to get them all up." And then she looks at the chart, and she looks at you, and you've got your hand on her arm. You're saying that it's only a bell. You're saying that you've two good pairs of eyes. You're *good* at it. You could always talk. And you watch it work.
# Bryn {if=ear_us}
"Yes," says Bryn. "I suppose." She doesn't laugh. You'd meant her to.
# Bryn
"I'll rig something," says Bryn. She gets a ball of string out of her pocket, and the galley spoons. She ties them along the ladder, one by one, with the end of the string run out through the hatch. If the ice shifts, it'll pull. It's not much. It's the kind of thing that you'd do for a dog.

"There," says Bryn. "That's a *bell*." And she flicks the big one, and it goes *ting*.
# Bryn
"You know that first night?" says Bryn. She has her back to you. "I asked you if I was ready."
# Bryn {if=saidready}
"And you said, yes, you're ready. I've thought about that every single day. When I can't sleep, I think about it. I just-" She ties a knot. "You did mean it?"

"Of course I meant it," you say. And you did. You'd have meant anything. You'd been alive then.
# Bryn {if=saidnotyet}
"And you said, not yet. Soon. I didn't mind. I thought, well, they'll tell me when." She ties a knot. "Is it soon?" says Bryn.

"It's very nearly soon," you say.
# Bryn {if=saidnothing}
"And you didn't say anything," says Bryn. "I've never asked you again. I said that I would. I kept thinking that you'd bring it up." She ties a knot. "It doesn't matter," she says.
# Bryn
"You do the first rounds with me," she says. "Then you can sleep till two. Go on. I'll keep the lamp on you."
! flag('ear_found'), flag('walks'), goal('round1'), goto('shelf','hatch')
@ last wrend.bryn
# Bryn
She has the horn in her lap. She's looking straight ahead of her, with her eyes very wide, like a person having their photograph taken.

// ------------------------------------------------------------ the shelf
@ enter shelf once
# The shelf
It's the quietest place that you've ever stood in. The lamp goes out a little way, and then it doesn't. It creaks. It's like being on the stairs of somebody else's house.
@ bump shelf.s1 goal=round1 not=m1
# The first stake
It's just where the pencil says. You write that down. *10. No change.* Your writing's hardly shaking.
! flag('m1'), goal('back1',ifFlag='m23'), flag('m12',ifFlag='m2'), flag('m13',ifFlag='m3')
@ bump shelf.s2 goal=round1 not=m2
# The second stake
No change. You stand there for a bit. There's a whale going by, down through the ice. It's only got half of its lamps.
! flag('m2'), goal('back1',ifFlag='m13'), flag('m12',ifFlag='m1'), flag('m23',ifFlag='m3')
@ bump shelf.s3 goal=round1 not=m3
# The third stake
It's moved by the width of a pencil line. That's nothing. You look at it from the other side, and it hasn't moved at all.

You put, *No change.*
! flag('m3'), goal('back1',ifFlag='m12'), flag('m13',ifFlag='m1'), flag('m23',ifFlag='m2')
@ last shelf.wall
# The searchlight
It points straight up. Somebody's put a hand against the floor of the school, from the other side. It's a very small hand. It waves.
@ bump shelf.hatch goal=back1 once
! goto('wrend','out'), goal('round2')
# Bryn
"Nothing?" says Bryn.

"Nothing," you say. You've got sweat running down inside your collar. It's nine hours since. You'd thought that it would be worse. You'd thought that it would be more *interesting*.
# Your bunk
You lie down. You've got your boots on. You aren't asleep. You're lying there with your eyes shut, and you're looking at a twist of paper.

It's in your left-hand top pocket. It weighs about as much as a button. You can feel every one of the five, through the cloth, and through your shirt, and through the skin.
> Midnight | One more round, before you have to sleep
! goto('shelf','hatch')
@ last shelf.hatch goal=two
! goto('wrend','out')
@ last shelf.hatch goal=back2
! goto('wrend','out'), goal('two')
@ last shelf.hatch
# The Wren
You can see the top of Bryn's head, over the wheel. She waves.
@ bump shelf.s1 goal=round2 once
# The first stake
*12.* It's a finger. It's a *thin* finger. You write it down. You've written it down, so that's done.
! goal('visitors'), sound('alarm'), fight('Somebody is on the ice','trooper','enforcer','trooper','marksman',at='v1')
# Somebody desperate
There were four of them. They'd no shoes. They'd heard that you carried it on you. They came for a twist of paper.

You fought them for it. You'd never fought for anything so well in your life. You've got one of them by the throat, and he's saying, *please*, and you notice that it's the man who was asleep in the chair at the clinic. And then you notice that you haven't let go.
# Somebody desperate
You let go. He crawls away, over the ice, and the others go after him.

You put your hand in your pocket. It's there. It's all right. They're all there.

It isn't until you're standing up again that you think of the school.
! goal('drills'), heal
> A light | At the far end of the shelf. There should not be one
@ bump shelf.s2 goal=round2
# The second stake
No change. That's what you put.
@ bump shelf.s3 goal=round2
# The third stake
You can get your finger into it. You do. It's very cold.
@ last shelf.s1
# The first stake
A finger.
@ last shelf.s2
# The second stake
It's the same as it was.
@ last shelf.s3
# The third stake
Somebody ought to write that down.
@ bump shelf.drill goal=drills once
# A drill
It's Halcyon's. It's as tall as a house, and it's warm. There's a row of holes, going off into the dark, as neat as stitches. Each one has a wire coming out of it. They run back, under the ice, toward the whalers' tanks.

They want the big chamber. It's where the last of the whales go. It's the other side of this.

They've been blasting for it, at night, for a year.
# A drill
You've got the whole of it, for about a second. You've got it all in your two hands: the tunnels, and the Thursday, and a door the size of a field being shut. *It was never the ice.* It was them. And there's a watchman's hut, and a schedule pinned on the door, and it says THURS. 5.30 A.M.
! sound('alarm'), fight('The drills look after themselves','drone','drone','sentry',at='drillm')
# A drill
It's quiet again. Your ears are ringing. You've got the schedule in your hand. Half past five. That's five hours. There's all the time in the world. You'll tell Bryn. You'll get the school up, and you'll go to Auld's front door with this, and you'll nail it there.

You only have to sit down first. Just for a moment. Until your hands stop.
! flag('saw_drills'), goal('back2')
@ last shelf.drill
# A drill
THURS. 5.30 A.M. You've read it. You know what it says.

// ------------------------------------------------------------ two o'clock
@ bump wrend.chair goal=two once
! goto('wrend','chair')
# Bryn
"You were ages," says Bryn. "I heard a bang. Are you all right? You're *soaked*."

It's two o'clock. She can't keep her eyes open. She's swaying on her feet. She puts the horn round your neck herself.

"Tell me that you've got it," says Bryn. "I know that you've got it. Just say."
? Bryn
The schedule's in your right-hand pocket. You had it a minute ago, all of it. It was something about a field. It was something that couldn't wait.
- "I've got it." => gotit1
- "I've got it, Bryn. Go to bed." => gotit2
- "There was something. I had something to tell you." => gotit3, honesty+3
# Bryn {if=gotit3}
"Tell me in the morning," says Bryn. She's asleep already, nearly. She's patting your arm. "You always think of things at night."
# Bryn
"Night, Captain," says Bryn.

You hear her boots go down, one, two, side by side. She's asleep before the second one.
# The wheelhouse
Half past two.

It isn't pain. You keep on looking for a better word. It's all your nerves standing up, to let somebody through. Your teeth hurt, in the roots. You're freezing, and you're running with sweat, and the clock goes *tick*, and it waits, and it waits, and it waits, and it goes *tick*.

And quite near by, behind the wall, she starts on the first verse.
# The wheelhouse
You'd do it properly. You'd have one, so that your hands worked. It's for *them*. You can't hold a horn with hands like this. Anybody would say the same. It'd be irresponsible not to.
? A twist of paper
It's open. You don't remember opening it.
- Take it => take_a
- Take it => take_b
- Take it => take_c
! habit(take=True), habit(take=True), sound('heal')
# The Quiet
Oh, and it's good. You'd forgotten. You've been nine hours without, and it's *good* again, it's as good as it was the first night. It comes up through the floor like the tide. The clock stops. She stops, in the middle of a word.

There's the shelf, and the lamp. There are the stars. There aren't any stars. Isn't that nice, though.

You've only to sit here, now, and look.
! game('watch','The watch','Hold the left or right side to steer between the lamps. Tap when your eyes start to close.','lines=You are only resting them|There is all the time in the world|You said that you would tell somebody something|It was about a field|Ting, goes the spoon|Ting')
! card('Twenty-six minutes to six.',button='Wake up')
! sound('boom'), goal('find'), goto('break','hatch')
@ last wrend.chair
# The captain's chair
It's still got the shape of you in it.

// ------------------------------------------------------------ the ice
@ enter break once
# The shelf
It's the cold that wakes you. There's water round your boots.

There's a noise, and it's been going on for a long time. In your dream it was a streetcar. All the spoons are ringing. Bryn's bunk is empty. The blankets are on the floor, and there's one boot. The horn's gone from round your neck.

She must have taken it off over your head. She'd have had to lift up your chin.
# The shelf
Outside, somebody's blowing it. They're blowing it as if they'd been doing so for a very long time. It goes up, and it cracks, and it starts again.

And then it stops.
> Find Bryn | The horn came from the far end
@ last break.hatch
# The Wren
She's leaning. There's a crack going along under her, from end to end, and there's light coming up through it.
@ bump break.kids2 once
# Miss Fenn
They're coming down a rope, out of the floor of the school, in order of size. Miss Fenn's at the bottom, in a nightgown, with her ruler. She's tapping heads. "Seventeen," says Miss Fenn. "Eighteen." She's not as white as chalk. She's gray.
# Miss Fenn {if=shoes_off}
They're barefoot. They're all of them barefoot, on the ice. They're leaving small red marks.
# Miss Fenn
"She shouted up through the boards," says Miss Fenn. "She'd no time for the stairs, so she cut the floor. Nine minutes, it takes. We had about three." She looks at you. She's looking at your eyes. She was a teacher for thirty years, and nobody has to draw it on the board for her. "Where *were* you?" says Miss Fenn.
! flag('kids_out'), val('people',-2)
@ last break.kids2
# Miss Fenn
"Nineteen," says Miss Fenn. She sits down, all at once, on the ice. "Nineteen. Nineteen. Nineteen."
@ last break.merrow2
# Merrow
"I heard the horn," says Merrow. She's got a lantern in each hand, and she's got no coat on. "I said, there. I *said* so. That's the captain blowing that. I told them all."

You don't tell her.
@ bump break.wim2 once
# Wim Pell
He's got the smallest one on his back. She's fast asleep. "I rang the bell," says Wim. "I'm the monitor. And then I went back for her, because she's deaf on that side." He's pointing, with his chin. "Bryn's over there. She held the door for us. There's a big door of ice, and it was coming down, and she got the bar under it, and she said, *go on, go on, go on.* And we all went. And it- And she's-"

Wim stops. He hitches the little girl further up.

"You've got to lift it from the bottom," he says.
@ last break.wim2
# Wim Pell
"I've got her," says Wim. "I've got her, go *on*."
@ bump break.dag3 goal=find
# Dag
Dag has got her back against it, and her good leg braced. There's blood coming out of her nose. She can't speak. She shakes her head at you. She means, *it won't.*
@ bump break.bryn3 goal=find once
# Bryn
She's sitting quite neatly, with her legs out in front of her, as though she were on a picnic. She's got one boot on. She has the horn in her lap.

Her left arm goes in under the ice, just above the elbow. And that's all you can see of it.
# Bryn
"Hello," says Bryn. Her lips are blue. She isn't crying. She's being very, very sensible. "I got them out. I *think* I got them all out. Miss Fenn's counting." She looks up at you. "I did shout," she says. "I did try to wake you. I thought that you were dead."
! goal('lift')
@ bump break.slab goal=lift once
# A piece of the roof
You know how to do this. You've done it. You're the one that does it. They've got a pie.

You get down, and you put your shoulder in under it. You set your feet. *Nine hundred pounds,* you think. It was more than that. It was the whole sea.

You lift.
# A piece of the roof
Nothing happens.

You lift. There's a noise, and it's coming from you. You can feel where the strength ought to be, as you can feel a tooth that's gone. You've had five drops, and nothing hurts, and that's the horror of it. You could break your own back, and you'd never know. It doesn't hurt at all.

It doesn't move by the width of a pencil line.
# Bryn
"It's all right," says Bryn. "It's all right, Captain. You can stop."
! sound('boom')
# Dag
The whole shelf drops, by about a foot. Everybody screams. Behind you, something enormous begins to slide.

"She's going," says Dag. She's found some breath. "The whole lot's going. We've got a minute. We've got two." She's looking at the chain, and the bar. And then she's looking at the saw. She looks at it as though she'd been looking at it for some time.

"No," you say.

"I've *had* it done," says Dag. "I know where." She's crying. "Hold her," says Dag. "Hold her other hand, and *talk* to her, you useless, you *useless*-"
? Bryn
Bryn has understood. She looks at Dag, and then at you. She's nineteen. Her hand's so cold. It closes round yours with everything that it's got.
- "Look at me." => saw_look
- "I've got you. I've got you." => saw_got
- Say nothing. Hold on => saw_hold
# Bryn
"It's the left one," says Bryn. Her teeth are chattering. "That's the throttle. You do it with the left. Oh, no. Captain? How am I going to do the-"

And then she doesn't say anything, for a while, that you could write down.
# Bryn
You talk to her. You've no idea what you say. You tell her about rain. You're crying, you can see it landing on her collar, where the chalk badge is. And you can't feel it. You keep on looking for it. You know exactly where it is, and you know what size it is. It's on the far side of the glass, hammering with both its fists, and you can't hear a thing.

It's the one thing in your life that you should have felt. You weren't there. {pic=saw}
# Bryn
Once, near the end, she opens her eyes. She isn't looking at you. She's somewhere else, in a tunnel, with a lamp.

"I did hear something," says Bryn, quite clearly. "Captain? I *did* hear somebody. Didn't I?"
! sound('boom')
# The Wren
You carry her. Dag carries the saw. Somebody's got hold of your coat, and is pulling.

You look back, once. The crack's gone all the way across. The Wren's lamp is still on. She's tipping up, very slowly, with her nose in the air, like a ship in a child's drawing. You can see right in through the window of the wheelhouse: the chart, and a postcard of a beach, and a captain's chair. All the spoons are ringing.

And then she goes down through the ice, with her light on. It goes on for a long time. You can see it getting smaller. {pic=wrensinks}
! goto('ward4','out'), goal('ward')
@ last break.bryn3
# Bryn
"Is that everybody?" says Bryn.
@ last break.dag3
# Dag
She can't speak.
@ last break.slab
# A piece of the roof
It's the size of a bus.

// ------------------------------------------------------------ the corridor
@ enter ward4 once
# The clinic
Nobody died.

They keep saying so. They say it to each other, in low voices, all the way along the corridor. *Nobody died. It's a miracle.* You've got somebody's blanket round you. Somebody's given you a cup of tea. They think that you've been hurt.
@ last ward4.out
# The door
You can't. Not yet.
@ last ward4.rows
# The corridor
They're sitting along the wall with their children in their laps. They stop talking when you get near, and they start again when you've gone by.
@ step ward4.crewm not=parted2 once
! part(flag='crewleft',quiet=True), flag('parted2')
# The corridor {not=crewleft}
There's a bench, a bit further along. It's where your crew would be, if you'd ever had one. You always said that you traveled light. Bryn said that it must make the dishes go very quickly.

There's something lying on the bench. It's a twist of blue paper, and somebody has smoothed it out flat. It was on the arm of your chair.
# Your crew {if=crewleft}
They've packed. They've got their bags with them, on the floor. They must have gone back for them, while the ice was still moving. They've been with you for years. They've been on fire with you. {next} gets up.

"We found this," says {next}. It's a twist of blue paper. It's been smoothed out flat. "It was on the arm of the chair."
# Your crew {if=crewleft}
You say that you can explain.

They wait. They really do. They stand there, and give you all the time in the world, and you can see how badly they want it to be good.

It goes on, and on. Someone down the corridor is being sick.
# Your crew {if=crewleft}
"I'd have died for you," says {next}. "I thought that you ought to know that. I'd have done it for a *joke*."

They pick up their bags. {next} gets as far as the door, and comes back, and puts something down on the bench. It's the key to the Wren. Nobody knows what to do with it.

Then you're on your own.
@ last ward4.sool
# Dr. Sool
"She'll live," says Dr. Sool. He's washing his hands. He's been washing them for a while. "Dag did it well. She did it quite properly. She'll-" He turns off the faucet. He won't look at you. He's ashamed, and it takes you a moment to see that it's of himself. "I should have known on the Monday," he says. "You didn't come. I should have come and *got* you."
@ last ward4.dagc
# Dag
"Don't," says Dag.
@ last ward4.nailed
# The dispensary
It's been nailed up. They've used ship's nails, and a good many more than it needed.
@ bump ward4.bryn2 goal=ward once
# Bryn
She's very small, in the bed. They've washed her face. Her good hand is lying on top of the sheet, palm up, and it's got a ring of bruises round it. Those are your fingers.

She's awake. She watches you, all the way from the door.
? Bryn
You've got a great deal to say. You had it all ready.
- "I'm so sorry." => b_sorry
- "I saw the drills, Bryn. It was Halcyon. It wasn't the ice." => b_drills
- "I only closed my eyes." => b_eyes, honesty-5
# Bryn {if=b_sorry}
"I know," says Bryn. "You always are."
# Bryn {if=b_drills}
"When?" says Bryn.

"What?"

"When did you see them?" She's working it out. She was always good at math. "You came in at two. And it was half past five." She shuts her eyes. "Oh," says Bryn. "Oh, you *knew*. You had it in your pocket."
# Bryn {if=b_eyes}
"They were open," says Bryn. "I held up the lamp. They were wide open. You were looking right at me."
# Bryn {if=saidready}
"You said that I was ready," says Bryn. She says it to the ceiling. "I went over it, when it was- when Dag was- I thought, it's all right, because I'm ready. They said so." A tear goes down, sideways, into her ear. "You'd have said anything. Wouldn't you? You were just being *nice*."
# Bryn {if=saidnotyet}
"You said, soon," says Bryn. She says it to the ceiling. "You were right, as it turns out. You need two, for the landing." A tear goes down, sideways, into her ear. "I'd like to have been told, though," says Bryn. "I'd have liked to get it wrong by *myself*."
# Bryn {if=saidnothing}
"You never answered," says Bryn. She says it to the ceiling. "That first night. I asked you if I was ready. I thought that you were thinking about it." A tear goes down, sideways, into her ear. "You were, weren't you? You were thinking how to put it. You could have just *said*. I'd have liked to know, when I still had the-"
# Bryn
"My mom's coming," says Bryn. "On the Friday boat. I want you not to be here."

You say her name.

"You held up the sea," says Bryn. "You *did* do that. I was there. I've been trying to work out where that person went." She turns her face to the wall. "I'd like you to go now, please," she says. She's always had nice manners.
! val('people',-10), flag('bryn_lost'), goal('street'), goto('morning','d_clinic')
@ last ward4.bryn2
# Bryn
She's turned her face to the wall.

// ------------------------------------------------------------ the street
@ enter morning once
# Underlight
It's morning. The lamps ought to be on.

They know. You can tell from the top of the street. It's gone ahead of you, as the smell of snow does.
@ last morning.stallm
# Ned, from Halcyon
"Bad night?" says Ned. He's got one wrapped for you already. It hasn't got a ribbon on. "On the house," says Ned. "The Director says that she's *so* sorry. She says that you're not to blame yourself." He puts it in your hand, and shuts your fingers over it. "You won't be wanting to talk to people about last night," he says. "I mean, who'd listen?"
! habit(take=True,ifNot='tookmorning'), flag('tookmorning')
@ last morning.crowd
# The square
They don't shout. You'd been ready for shouting. One after another they turn round, until you're looking at forty backs.
@ last morning.hobm
# Hob Tarn
He's standing in the road, in his apron, in the cold. He's the only one in the whole street who's facing your way.

He doesn't say anything. He holds the door open. You can feel the heat of it from here.

You go past him with your face turned away. He's still holding it open when you look back.
@ step morning.line1 goal=street once
# Lamp Walk
They've nailed it up over the door of the lodging house, where they'd had the other one. It's the drawing, in green crayon. Somebody has crossed out HOLDING UP. They've thought about what to put instead. They haven't put anything.

Your bag's on the step. It's raining, a little. It's only the roof.
# Lamp Walk
You've still got the schedule in your pocket. THURS. 5.30 A.M. It's gone soft, and the ink's run. You could show it to somebody. You could stand up on the rim of the fountain, and tell them all whose drill it was.

You look at it for quite a while. And you wrap up the last of the blue in it, so that it won't spill.
! flag('burned_proof'), act('act5')
''')
streets(a,dict(d_school='school',d_locks='locks'),closed=dict(d_flats="You've left it tidy. You've left it as if you weren't coming back, and you wonder why you did that."))
streets(a,{},town='morning',closed={d:"It's shut. You can hear somebody on the other side, waiting for you to go away." for d in CLOSED})
ACT=a
