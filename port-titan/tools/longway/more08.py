from places import *
from more import detour
from act08 import sp,STAR
def add(a):
    for e in a.E+a.late:
        for d in e[3]:
            v=d.get('ifValue') or {}
            if v.get('chores')=='five':d['ifValue']={'chores':'nine'}
            elif isinstance(v.get('chores'),list):d['ifValue']={'chores':['one','two','three','four','five','six','seven','eight']}
            if d.get('t')=='toast' and 'Mars, Venus' in str(d.get('text')):d['text']='She is yours, until she is sent for. There are nine names, and they are all over the sky'
    for g in a.goals:
        if g['id']=='list':g['text']='Nine names: Mercury, Venus, Earth, Mars, Ceres, Juno, Jupiter (Ganymede), Uranus and Neptune. In any order'
        if g['id']=='home8':g['text']='That is all nine. Go home, to Enceladus'
    VISIT=lambda f,n:[flag(f),val('chores',1),goal('home8',ifValue={'chores':'nine'}),goal('list',ifValue={'chores':['one','two','three','four','five','six','seven','eight']}),toast(n,'That is a name off the list')]
    detour(a,'ship8',(('perran8','Perran Hosken. His aunt has a room in the lodging house'),('box8','Go and get the box. It is at the locks, in the net shed')))
    n=a.floor('hosken','A room in the lodging house','council',16,13,height=3.2);n.room('room',2,2,11,8);n.door(7,10,'out',way('The street'));n.start('room',5,6,0);n.at('room',5,2,'perran',body('jovian','m',1,doing='sit',called='Perran'),d=2);n.at('room',9,3,'aunt',body('jovian','f',5,doing='work',called='His aunt'));n.n('room',1,'bedp',sc('bunks','A bed, with the lamp left on'))
    a.F['locks'].e('shed',5,'boxh',sc('exhibit','Lost property. There is a lunch box',use='Look'))
    m=a.floor('sunside','Sunside, Mercury','mercury',34,20,height=6);m.room('street',3,9,22,5,'.').room('yard',14,3,7,4,'.').room('house',26,7,6,7);m.hall(17,7,1,2);m.hall(25,10,1,1);m.door(2,11,'boat',way('The boat'));m.start('street',1,2,1);m.at('yard',3,1,'stone',sc('grave','A plain stone, in a row of plain stones',use='Read it'));m.at('house',3,2,'vane',body('mercurian','f',5,doing='work',called='Mrs. Vane'),d=3);m.at('house',1,5,'bucket',sc('bucket','A bucket, under a drip'));m.at('street',12,2,'kidm',body('mercurian','m',1,doing='stand',called='A boy'));m.dress('street',sc('crates','Ice. It is worth more than gold here'),sc('seat','A bench, in the shade'),sc('plant','A cactus'))
    j=a.floor('cass8','The Glasshouse, Juno','studio',32,20,height=6);j.room('big',3,4,18,11,'.').room('end',24,6,6,7);j.hall(21,9,3,1);j.door(2,9,'boat',way('The boat'));j.start('big',1,5,1);j.at('big',9,4,'dancers',sc('dance','People, dancing. They have been at it since Thursday'));j.at('big',5,2,'folkj',body('venusian','m',2,'cafe',p('uranian','f',2),p('terran','m',2)));j.at('big',14,8,'folkj2',body('terran','f',5,'cafe',p('jovian','m',2)));j.at('end',2,3,'cass',body('terran','f',2,doing='sit',called='Cass Merriday'),d=3);j.at('big',15,4,'gangj',mark());j.n('big',[3,12],'pj',sc('banner','Gold paper'))
    u=a.floor('wash8','The Umbriel laundry, Uranus','umbriel',32,20,height=5);u.room('wash',3,5,18,10).room('dry',24,7,6,7);u.hall(21,9,3,1);u.door(2,10,'boat',way('The boat'));u.start('wash',1,5,1);u.at('wash',10,4,'brandt8',who('brandt',doing='work'),d=3);u.n('wash',[2,4,6],'tubs',sc('vat','A vat. It is boiling'));u.at('wash',6,7,'hand8',body('uranian','f',5,doing='work',called='A laundress'));u.at('dry',2,3,'desk8',sc('foodtable','A table, and a bottle of ink',use='Sit down'))
    w=a.floor('jory8','Net Lofts, Neptune','neptune',32,20,height=6);w.room('quay',3,9,16,6,'.').room('loft',21,5,8,8);w.hall(19,10,2,1);w.door(2,12,'boat',way('The boat'));w.start('quay',1,3,1);w.at('loft',3,3,'mum8',body('neptunian','f',5,doing='work',called="Jory's mother"),d=3);w.at('loft',6,5,'boy8',body('neptunian','m',1,doing='sit',called='The boy with the spoon'));w.n('loft',2,'photo8',sc('board','A photograph, with a black ribbon'));w.dress('quay',sc('crates','Nets'),sc('seat','A bench'),sc('crates','Floats'))
    a.script(''.join(STAR.replace('{f}',f).replace('{w}',x) for f,x in(('sunside','mercury'),('cass8','juno'),('wash8','uranus'),('jory8','neptune'))))
    a.script(r'''
@ bump town.d_flats goal=perran8
! goto('hosken','out')
@ last hosken.out
! goto('town','d_flats')
@ last hosken.bedp
# A bed
There's a moth on the lampshade. Somebody's hung a dish towel over it, so that he won't see.
@ bump hosken.aunt goal=perran8
# His aunt
"He doesn't talk," says the woman. She's got her brother's nice slow voice. "He's not since. You can say what you like to him."
@ bump hosken.perran goal=perran8 once
# Perran Hosken
He's eight. He's got ears like jug handles. He's drawing. It's a tunnel. It's the same tunnel, on every sheet. There are forty or fifty of them, all over the floor.

You get down on the floor. It takes you a while.

"I was with your dad," you say.
# Perran Hosken
The crayon goes on. It's going round and round in the one place.

"He had half the roof on him. I couldn't shift it. He gave me his sandwich. It was cheese." You've got your eyes on the floor. "I'd seen the drills. I saw them two days before, and I knew what time. I had it written down. If I'd told somebody, there'd have been nobody in there. He'd have been in his bed. I didn't tell anyone, because I'd had some Hush, and I wanted to go and have some more."

You shut up. That's the worst part. It's so *quiet*.
# Perran Hosken {if=c4_say}
"I told him so," you say. "I told him, down there. He said, you'd better go and get him, then. He meant you."

The crayon stops.
# Perran Hosken {not=c4_say}
"I didn't tell him," you say. "I ought to have. He thanked me. I let him."

The crayon stops.
# Perran Hosken
He turns over the paper. He thinks, and he draws something on it. He pushes it across to you, with one finger. It's a box. It's got two clips.

"They never gave it back," says his aunt. "We did ask. It'll be down at the harbor, I suppose, with the lost umbrellas. I've not been able to face it." She's holding on to the edge of the sink. "You don't have to think you've *done* something, coming here," she says. "You haven't done anything. But you could do that."
! goal('box8')
@ last hosken.perran
# Perran Hosken
He's drawing.
@ last hosken.aunt
# His aunt
"It's got two clips," she says.
@ bump locks.boxh goal=box8 not=got_box
# Lost property
There are thirty-one umbrellas, and a wooden leg. There's a lunch box. It's been flattened, along the one side.

You don't open it.
! flag('got_box'), sound('pick')
> The lunch box | Take it up to the lodging house
@ last locks.boxh
# Lost property
There's the wooden leg.
@ bump town.d_flats goal=box8
! goto('hosken','out')
@ bump hosken.perran goal=box8 if=got_box once
# Perran Hosken
He puts it on his knees. He sits up very straight. He undoes the one clip, and he undoes the other. He does it in just the way that you'd do it if you'd seen somebody do it every day of your life.

There's a bit of greaseproof paper. It's been folded in four.

He opens it out, and he looks at it. There isn't anything on it. It's only got the creases. He folds it up again, along the same lines. He puts it back in the box.
# Perran Hosken
"He said I'd got to have the *crusts*," says Perran.

It's a croak. It's been five months. There's a plate goes in the sink, behind you, and it breaks.

You don't say one word. You get up, and you get yourself out into the passage, and you get down about half of the stairs. You can hear them through the wall. She's got him in her lap, and they're both of them howling like dogs. And it isn't your doing, and it isn't your business, and it isn't *for* you. You sit there and you hold on to the banister.
! val('people',3), val('honesty',2), flag('peace_perran'), goal('ship8')
> The whalers' hall | You still need a boat
@ bump hosken.perran goal=box8
# Perran Hosken
He's waiting. He taps the drawing, twice.

// ------------------------------------------------------------ Mercury
@ enter sunside once
# Mercury
*Arno Vane,* it says. *Mercury. The medicine.*

You'd had a box. It was in the good winter. It was forty ampules, for a fever ward, on ice. It was a two-day run. You took six. You'd stopped for a sleep on the way.

It's hot. The sky's the color of a knife. They've all got their blinds down.
@ last sunside.kidm
# A boy
"Are you looking for Grandpa?" says the boy. "He's in the *yard*."
@ last sunside.bucket
# A bucket
*Plip*, it goes. It must be the only leak on Mercury.
@ bump sunside.stone goal=list not=saw_stone
# A plain stone
ARNO VANE. HE WAS EXPECTING SOMEBODY.

You read it again. You look at the date. It was the fifth day.

You've come forty million miles. You've got it all ready. You've had it in your mouth since Venus, and you've taken out all the *becauses*. And there's nobody to give it to. There's a lizard. It's sitting on the O.
! flag('saw_stone')
@ last sunside.stone
# A plain stone
HE WAS EXPECTING SOMEBODY.
@ bump sunside.vane goal=list if=saw_stone not=v_sunside
# Mrs. Vane
"You'll be the captain," says the old woman. She's got a pan of beans. She isn't surprised. "He said you'd come. He said so right up to the end. He'd say, they'll have had trouble with the engine, Edie. You don't know what it's like out there. He used to fly the mail himself." She wipes her hands. "He left you a letter," says Mrs. Vane.
# A letter
*Dear Captain,* it says. It's very shaky. *By the time you get here I expect I will have made a fool of myself and died. Please do not take it to heart. I have been on the end of a bad engine myself & I know you will have done all you could. There is a good dinner in the cold box. Thank you for trying. Yrs. A. Vane.*
? Mrs. Vane
She's smiling at you. She's been keeping it on the mantelpiece for a year, so that it'd be there when you came.
- "There wasn't anything wrong with the engine." => vane_truth, honesty+10, people+3
- "Thank you. That's- thank you." => vane_lie, honesty-12
# Mrs. Vane {if=vane_lie}
You get as far as the gate. You've got the letter in your hand. You've got your hand on the latch. There's nothing to stop you. She's so happy. And what would be the *good* of it?

And you can hear how reasonable it sounds. You know that voice. You'd know it anywhere. You turn round, and you go back up the path.
# Mrs. Vane
You say it. You say that you were asleep. You say that it was four days. You put the letter down on the table, because it isn't yours.

She doesn't shout. She sits down, and she looks at the beans. "I see," says Mrs. Vane. She's gone quite small. "I was fond of that engine," she says. "I used to lie there, of a night, and think about that poor engine."
# Mrs. Vane
"I can't forgive you for him," says Mrs. Vane. "I'd not know how. It's not mine to do, and he's gone and done it, the old fool, and he did it for the wrong thing." She gets up. She goes to the cupboard. She's a long time in there. You think that she's gone for the gun.

It's a ladder.

"There's a hole in that roof," says Mrs. Vane. "He was going to see to it, when he was better."
# The roof
It's two hundred degrees up there. It takes you until dark. You hit your thumb four times. You don't know a thing about roofs.

She's put out a plate, when you come down. She's put it on the step. It isn't in the house. But it's beans, and there's a fork. It's the worst job that anybody ever did, that roof. You can see stars through it.

*Plip*, goes the bucket. It waits. It waits for rather a long time. And then it doesn't.
! flag('peace_vane'), val('people',2), VISIT('v_sunside','Arno Vane'), sp('mercury')
@ last sunside.vane
# Mrs. Vane
"He's in the yard," she says. "You'll want to see him first."

// ------------------------------------------------------------ Juno
@ enter cass8 once
# Juno
*Cass Merriday,* it says. And then there's just a line.

She isn't on there for anything that you did to her. It's for what you did *with* her. You'd gone everywhere together, for a month, in the good winter. She was the funniest person that you ever met. She once talked the two of you on to an admiral's yacht, with nothing but a tea tray.

There's music. They've got the whole place done up in gold paper. It's about eleven o'clock in the morning.
@ last cass8.folkj
# Somebody at a table
"*Join* us," says somebody, to the chair on your left.
@ last cass8.folkj2
# Somebody at a table
"I'm leaving on Monday," she says. She's got cobwebs on her hat.
@ last cass8.dancers
# People dancing
One of them's asleep. The other one's holding her up. He's still counting.
@ bump cass8.cass goal=list not=v_cass8
# Cass Merriday
"*Darling!*" shrieks Cass.

She's on a sofa, at the end, by herself, with a fur rug up to her chin. She holds out her arms. You nearly walk past. She's yellow. She's about the size of a child. And then she grins, and it's Cass. "You look like a *nun*," says Cass. "What have they been doing to you? Is that an *apron*? Come here. Come and tell me absolutely everything."
# Cass Merriday
It's so *good* to see her. You hadn't been ready for that. You had got ready for it to be awful. You haven't laughed like it in a year. You tell her about the onions, and she does you an onion. She does Hob, and she's never even met him. She does the tea tray. You've got your feet up on the end of the sofa. It's twenty to twelve, and you've not thought about a single dead person in half an hour.

"There," says Cass. "You see? There you *are*." And she's got one in her hand. She's holding it out, by the neck. She isn't even looking at it. "I saved you the good one," says Cass.
? Cass Merriday
It's only Cass. It's only the two of you. You're the only person left who remembers the yacht.
- "I can't, Cass. I'd never get up again." => cass_cant, honesty+4, people+2
- "Come back with me. There's a chair." => cass_come, people+4
- Take it. Hold it. Just hold it => cass_hold, honesty-2
# Cass Merriday {if=cass_hold}
It's warm, from her hand. You turn it round. It goes round by itself, like a little blue tongue. You sit there with it, and she's talking, and you can't hear her. And she's stopped. She's watching you, and for just one moment she isn't being funny.

"Oh, *don't*," says Cass, very low. "Give it back. I'm a cow. Give it here." She has to take it out of your fingers.
# Cass Merriday {if=cass_come}
"Oh, darling. A *chair*," says Cass. She thinks that's the funniest thing that she ever heard.
# Cass Merriday
"I'm dying, you know," says Cass. "It's my liver, or something. It's so boring. They did give me a leaflet." She straightens out the rug. She's got such thin wrists. "I don't mind. I've had a lovely time. I'd only like somebody to *say* so. They all go off, you see. They go off and get well, and then they come back here with a face on, and they tell me how sorry they are." She's looking at the gold paper. "I wasn't a mistake," says Cass. "Was I? I don't want to be on somebody's *list*."
# Cass Merriday
You get out the list. You look at it. You get the pencil, and you cross her off. You do it properly, so that you can't read what's under it.

"It was the best tea tray that I ever saw in my life," you say.

"It *was*," says Cass. She's crying, and she's laughing at you for crying. "It was, wasn't it? You were an admiral's *niece*."
! sound('alarm'), fight('Three men who have come about the rent','trooper','enforcer','marksman')
# Cass Merriday
"My hero," says Cass. She'd kept her rug on through the whole of it. "They'll be back on Friday. I won't be."

You stayed until it got dark. She went to sleep, in the end, in the middle of a story, with her mouth open. You'd got her feet in your lap. You didn't know whether you ought to have poured them all away. There were a hundred and twelve. You counted. You didn't do it. It wasn't yours.

You got the letter on Ceres, or it may have been the next one. She'd left you the tray.
! flag('peace_cass'), VISIT('v_cass8','Cass Merriday'), sp('juno')

// ------------------------------------------------------------ Uranus
@ enter wash8 once
# Uranus
*Nurse Brandt,* it says. *She had her back to me.*

It was her night on. You'd gone by behind her, in the dark bit, while she was knitting, and you'd had the dispensary. There were eleven glasses short. They had to find that it was somebody. She'd got the keys.

It's a laundry. It does the hospitals, for the whole of Umbriel. You can't see across it, for the steam.
@ last wash8.tubs
# A vat
It's boiling. It's all sheets.
@ last wash8.hand8
# A laundress
"Nineteen hours, we do," says the woman. "She never sits *down*, that one. It's like she's frightened of a chair."
@ bump wash8.brandt8 goal=list not=br_said
# Nurse Brandt
Her hands are red to the elbow. She's got a scarf tied over her hair. "Oh!" says Nurse Brandt. "It's the *captain*." She's pleased. She always did think that you were so nice.

"I took them," you say. "The eleven glasses. I had a hairpin. You didn't do anything. It was me."

She goes on stirring. She does it for some time.
# Nurse Brandt
"I thought that I'd taken them," says Nurse Brandt.

You don't follow.

"I couldn't remember it. But they *asked* me, and asked me. They said, who else was there? They said that people do it, and they don't remember. I was on nights. I'd been so tired. And I thought, well, I must have." She's got a flat, careful voice. "I signed it. I've told everyone. I told my *mother*. I've been going to a Tuesday meeting," says Nurse Brandt. "I stand up, and I say that I'm one. I've been clean for a hundred and sixty days. I've never had a drop of it in my life."
# Nurse Brandt
It's so terrible that you can hear somebody laughing. You think that it might be you. It isn't. It's her. She's had to put down the stick. "I got a *medal*," says Nurse Brandt. She's holding on to the side of the vat. She laughs until she's sick.

And then she wipes her mouth. And she's as cold as ice. "I want it on paper," she says. "I want it signed, to the Board, with your name on. I want to be a *nurse*. They'll have your license. They'll most likely have you up for it. There's ink, in the drying room."
! flag('br_said')
> The drying room | There is a table in there, and ink
@ last wash8.brandt8
# Nurse Brandt
She's stirring.
@ bump wash8.desk8 goal=list if=br_said not=v_wash8
# A table
It's only a page. It's got a line at the bottom.

You've had that license since you were twenty-two. It's the only thing that you've got left with your name on that's any good. There's no *captain*, without it. You'd be a person with a borrowed boat.
? A table
You've got a beautiful signature. You always had.
- Sign it => br_sign, honesty+12, people+3
- "Could I put that I was ill?" => br_ill, honesty-3
# A table {if=br_ill}
"You could," says Nurse Brandt. She's standing behind you. "Were you too ill to hold a *hairpin*?"

You cross it out. You write it again, from the top.
# A table
It goes right across the bottom, with a loop on the end. You blow on it.

She reads it through. She reads it twice, moving her finger. She folds it, and she puts it down the front of her overall, and does up the button. And then she pulls out a chair, and she *sits*. She sits there, with her red hands lying in her lap. She shuts her eyes.

"I didn't do it," says Nurse Brandt. She says it as you'd say the name of someone who's come home. She's asleep before you've got your coat on.

They took the license. It came through about a month later. You'd thought that it would feel like an arm.
! flag('peace_brandt'), flag('no_license'), VISIT('v_wash8','Nurse Brandt'), sp('uranus')
@ last wash8.desk8
# A table
There's ink on it.

// ------------------------------------------------------------ Neptune
@ enter jory8 once
# Neptune
*Jory,* it says. *Off the Constance. His mother.*

It's all nets here. They hang down from the lofts, a hundred feet long, and blow about. Everybody's blue. There's a lot of black ribbon.
@ last jory8.photo8
# A photograph
Two boys, and a fish. The fish is bigger than the one of them. The other one's got his arm round his neck.
@ bump jory8.boy8 goal=list not=boy8d
# The boy with the spoon
He's got taller. He's sat on a heap of nets, with a needle. He sees you, and he gets up, and he comes right across the loft and puts his arms round you. He only comes up to your ribs. "You *lifted* it," he says. "I tell everybody. You lifted it up like a saucepan."
# The boy with the spoon {if=cons_truth}
"You let me do his button," says the boy.

You did do that. You'd forgotten that there was one of them that you did right. And you think of your face, over the top of his head, being so sorry. You think of how you'd *arranged* it.
# The boy with the spoon {if=cons_asleep}
"I waited for him to wake up," says the boy. He isn't mad. "I told Mom that he was asleep. I told her that you said. She kept his supper hot. It was two days till somebody came and told us." He's still got hold of you. "I expect you didn't like to say," says the boy.
# The boy with the spoon {if=cons_pie}
"I asked you where Jory was," says the boy. "You told me about a pie." He isn't mad. He only wants to know. "I thought that I hadn't said it loud enough," he says.
! flag('boy8d')
@ last jory8.boy8
# The boy with the spoon
He's still got the handle. He's put it on a string.
@ bump jory8.mum8 goal=list if=boy8d not=v_jory8
# Jory's mother
She doesn't get up. She's mending. Her hands go on by themselves.

"You smiled at me," says Jory's mother.
# Jory's mother
"On the quay. I had the little one by the face. I was looking for the other. And I looked at you, and you *smiled*." She bites off the thread. "I've thought about that more than I've thought about anything. I've thought, what does it *mean*? I thought that perhaps he'd said something funny, at the end, and you'd tell me. I wrote to you. I wrote three times. I said, I'm sorry to trouble you, but what was it that you were smiling at?"
? Jory's mother
You never got them. You did get them. They were on the floor, in the flat, with the bills.
- "I wasn't feeling anything. I knew that I ought to have a face on. That's the one that came." => jm_face, honesty+10, people+2
- "There were five of them, in there. I stepped over his hand." => jm_hand, honesty+12
# Jory's mother {if=jm_hand}
"Did you?" says Jory's mother. And you see her go in there. She goes right in, along the passage, past the table and the stove. She's been wanting to get in there for a year. Nobody'd tell her. "Which bunk?" she says.

You tell her. You tell her about the blanket, and how he'd got it tucked in up to his chin. You tell her that there was frost in his eyelashes. "He looked about nineteen," you say. "He looked as if he was having a nice dream. He'd been keeping the others warm."
# Jory's mother {if=jm_face}
"Nothing?" says Jory's mother.

"No. I'd had some Hush. It was all a long way off. I looked at him, and I waited to mind. And I didn't. I do now," you say. "I've got him now. He came back with all the others, about the fourth night. He had his blanket up to his chin."
# Jory's mother
She thinks about it. The needle's stopped.

"Well," she says, "I'd sooner know. I'd sooner it was that, than that it was something *funny*." She's holding the net up in front of her face. She holds it there for a good long time. The boy's come over. He leans on her. And out from behind it she says, "I've got him every night, as well. About four. You might tell him, if he comes to you, that his supper's on."

You say that you'll tell him.
! flag('peace_jory'), val('people',2), VISIT('v_jory8','Jory\'s mother'), sp('neptune')
@ last jory8.mum8
# Jory's mother
"Talk to the little one first," she says. "He's been watching for you since the winter."
''',VISIT=VISIT)
