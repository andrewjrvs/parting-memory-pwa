from places import *
from act05 import F4
F5=F4+['pip_asleep','pit_right','sool2_tea','mitten_kept','unsigned','bread','teo_up','went_on','knocked']
a=Act('act6','Act Six: The Worst Week',start=dict(floor='kitchen'),attacks=False,broke=True,system='sol',bodies=[ENC],begin=dict(flags=F5,values=dict(people=8,honesty=34,anger=2),credits=0,level=6,habit=dict(n=23,day=0),alone=True))
a.goal(('hob','Say it'),('bed1','Go up. There are two beds'),('night1','Get through the night'),('day2','Go down to the kitchen'),('bed2','Go back up'),('down2','Get down the stairs'),('day3','It is light. Go down'),('bed3','Go back up'),('doors3','Find the way out'),('day4','Go down. Hold on to the rail'),('bed4','Go back up'),('wren4','Go forward, to the wheel'),
  ('day5','Go down'),('bed5','Go back up'),('tunnel5','Somebody is singing'),('day6','Go down'),('teo6','Teo is not in the kitchen'),('bed7','Go to bed'),('chair','Breakfast'))
k=kitchen(a,upstairs=True);k.at('main',4,2,'hob',who('hob',doing='work'),d=0);k.at('main',10,6,'pip',who('pip',doing='sit'),d=3);k.at('main',6,6,'teok',who('teo',doing='sit'),d=0);k.at('main',9,8,'eat1',body('neptunian','m',4,'cafe',p('terran','f',2),p('jovian','m',1)))
r=a.floor('room','The room over the kitchen','council',14,13,height=3.2,outside=dict(sky='underlight',below='#cfe8f0',town=True));r.room('room',2,2,9,8);r.door(6,10,'out',way('The stairs'));r.start('room',4,6,0);r.n('room',1,'bed',sc('bunks','Your bed',use='Lie down'));r.n('room',7,'bedt',sc('bunks',"Teo's bed"));r.at('room',6,2,'teo',who('teo',doing='sit'),d=3);r.w_('room',5,'pail',sc('basin','A basin, and a cloth over the side'));r.e('room',5,'win',sc('pane','A window. You can see the square'));r.at('room',3,2,'seat',sc('chair','A kitchen chair. He brings it up himself'))
# the house at night
s2=a.floor('night2','The stairs','council',16,26,fps=True,dark={},height=3);s2.room('a',5,2,5,4).room('b',5,8,5,5).room('c',5,15,5,4).room('d',5,21,5,3);s2.hall(7,6,1,2);s2.hall(7,13,1,2);s2.hall(7,19,1,2);s2.start('a',2,1,2);s2.door(7,24,'down',way('The bottom of the stairs'));s2.w_('b',2,'clock',sc('clock','A clock'));s2.e('b',3,'coat',sc('coats','The coats, on their hooks'));s2.w_('c',1,'mir',sc('mirror','A mirror'));s2.at('d',1,1,'stair',mark())
s3=a.floor('night3','The landing','council',34,16,fps=True,dark={},height=3);s3.room('land',2,6,29,3)
for i,(x,z) in enumerate(((4,2),(12,2),(20,2),(27,2),(8,10),(23,10))):s3.room('r%d'%i,x,z,4,3);s3.hall(x+1,5 if z<6 else 9,1,1)
s3.start('land',1,1,1);s3.at('r0',2,0,'hall3',body('neptunian','f',7,doing='sit',called='Mrs. Hall'));s3.at('r1',2,1,'wim3',who('wim',doing='carry'));s3.at('r2',2,0,'ada3',who('cor',doing='sit'));s3.at('r3',2,1,'sool3',who('sool',doing='sit'));s3.at('r4',2,2,'crew3',body('terran','f',2,doing='stand'));s3.at('r5',2,2,'nurse3',body('uranian','f',5,called='Miss Fenn'));s3.door(31,7,'out3',way('A door at the end'))
s4=a.floor('night4','The Wren, a long way down','wreck',30,13,fps=True,height=3.5,dark={},outside=SNOW,whales=[dict(at=[15,-6],up=-1,size=1.4,ring=8,speed=.3,color='#ffffff'),dict(at=[40,6],up=0,size=2,ring=7,speed=.25,color='#ffffff')]);s4.room('aft',2,4,7,5).room('bridge',20,3,7,7);s4.hall(9,6,11,2);s4.start('aft',1,2,1);s4.n('aft',[1,2],'bunks4',sc('bunks','Her bunk'));s4.e('aft',0,'cocoa4',sc('stove','The stove. There are two mugs on it, and a pan'));s4.at('bridge',6,3,'bryn4',who('bryn','helm'),d=3);s4.e('bridge',[1,2,4,5],'bow4',sc('bow','The bow window'));s4.hall(14,5,1,1);s4.put(14,5,'glass4',sc('glass','A window'),2);s4.hall(17,8,1,1);s4.put(17,8,'glass4',None,0)
s5=ice(a,'night5','The net tunnels',40,20,dict(mouth=(2,8,6,5),fork=(11,7,7,7),low=(21,4,7,5),deep=(21,12,6,5),end=(32,7,5,5)),[(8,10,3,1),(18,8,1,1),(18,6,3,1),(18,7,1,1),(18,12,3,1),(27,14,2,1),(28,9,1,6),(28,9,4,1)],('mouth',1,2,1),fps=True,dark={},height=3.2)
s5.at('fork',3,2,'rub',sc('icerocks','The ice'));s5.at('low',3,2,'desk5',sc('foodtable','A small table, with a book about deserts on it'));s5.at('deep',3,2,'beam5',sc('post','The prop. It is as thick as a tree'));s5.at('end',3,2,'elke',body('mercurian','f',1,size=.56,doing='sit',called='Elke Sool'),d=3)
a.script(r'''
@ start
! goal('hob'), spend(0,"You had {had} credits, before. It all went on Hush. There's some string in there. There's a spoon.",ifNot='broke5')
# Hob Tarn
He's got a lamp on, and a mountain of onions. It smells of bread. Your eyes are streaming, and it isn't the onions.

He looks at your feet first. He puts down the knife. He gets a basin, and he fills it from the kettle, and he tests it with his elbow, as you'd do for a baby. He puts it on the floor in front of you. He hasn't asked you anything.
@ bump kitchen.hob goal=hob once
# Hob Tarn
"Go on, then," says Hob. He's on his knees. He's got your left foot in his hand, and he's getting the ice out from between the toes. "I can't do it for you. I know what you've come for. But you've to say it. It's like a cork."
? Hob Tarn
It's three words. You've said everything else.
- "I need help." => said_help, honesty+10, people+4
- "I can't stop." => said_cant, honesty+10, people+4
- "I've got nowhere else." => said_nowhere, honesty+6, people+3
# Hob Tarn
"There," says Hob. He dries between your toes, one after another. "That's the only clever thing that you'll have to do all week."
! sound('talk')
# Hob Tarn
The door goes again. It's Pip, walking backward. She's got Teo by both wrists, and he's sitting down. She's brought him ninety-one stairs like that, and the length of Lamp Walk.

"I got him as far as the step," says Pip. "He says he's shy."

"I'm *shy*," says Teo.
# Hob Tarn
Hob picks him up. He just picks him up, hat and all, like the washing. And over Teo's shoulder he looks at Pip, and at how she's holding on to the edge of the table.

"There's a bed by the stove," says Hob to Pip. "It's for whoever does the spoons. I've not had anybody to do the spoons."

"I'm not *stopping*," says Pip.

"No," says Hob.
# Hob Tarn
"Now, here's how it goes," says Hob. "It's seven nights. I'm not going to lie to you: you'll think that you're dying. You'll not be. It'll tell you that you are. It's got your voice, so you'll believe it."

"You don't have to be good," he says. "You don't have to be brave. Don't make me any promises. I can't *stand* a promise. You've one job. You've to be sat at that table for breakfast. That's all that there is. Anybody can do a breakfast."
# Hob Tarn
"The door's not locked," says Hob. "It's never been locked. I'm telling you that now, because round about Tuesday you're going to think that I locked it."
! goal('bed1')
@ last kitchen.hob
# Hob Tarn
"Sip it," says Hob. "Don't *drink* it. Sip it."
@ last kitchen.stove
# The range
You stand as close as you can get. It's burning your shins. You're freezing.
@ last kitchen.chair goal=chair
# The empty chair
He nodded at it. He did. You saw him.
@ last kitchen.chair
# The empty chair
It's got its clean napkin. Nobody's told you to move away from it. You move away from it.
@ last kitchen.out
# The street door
It isn't locked. You put your hand on it. It turns, as easily as anything, and there's the street, and there's the square, and there's a light on behind the white shutters.

You shut it again. You've got to lean on it, to do that.
@ last kitchen.eat1
# The long table
"Day what?" says the whaler, out of the side of his mouth. You tell him. He nods. He pushes the bread along. He's not looked at you once. It's the best manners that you ever met with.
@ last kitchen.stairs goal=bed1
! goto('room','out')
@ last kitchen.stairs
! goto('room','out')
@ last room.out
! goto('kitchen','stairs')
@ last room.seat
# The chair
He sits in it from ten until four. He darns.
@ last room.pail
# The basin
It's been rinsed. She does it every hour.
@ last room.win
# The window
You can see the white stall from here. You can see the whole of the line. He must know that. It's the only other room he's got.
@ last room.bedt
# Teo's bed
He's hung his hat on the post.

// ------------------------------------------------------------ the first night
@ bump room.teo goal=bed1
# Teo Lund
"I asked for a sea view," says Teo. His teeth are going so hard that he has to say it in bits. "We've *got* a sea view. We've got an entire damn *sea*."
@ last room.teo
# Teo Lund
He's got his eyes shut. He puts one thumb up, over the edge of the blanket.
@ bump room.bed goal=bed1 once
# The first night
You lie down. It's a clean sheet. It feels like being sanded.

It begins at about eleven. You know this part. You've had this before, on a good many mornings, and each time there's been something at the other end of it. You'd only ever been as far as the front garden. You'd never seen the *house*.
# Hob Tarn
"In," says Hob's voice. He's in the chair. He's got a sock on one hand, and a needle in the other. "Go on. It's only breathing. You've been doing it for years. In, when it gets big. And then let it go. You'll want to hang on to it. Don't. There's another one coming."
! goal('night1'), game('breathe','The first night','','breaths=5, shake=14, bed=1, lines=That is one|You are dying. No, you are not|There is another one coming|He has dropped a stitch. He is swearing at it|That is the clock. It is only the clock')
# The first night
"That's an hour," says Hob. He licks the end of his thread. "There's only seven more like it. Then there's the other sort."
! card('Night one.',button='Breakfast'), goal('day2'), flag('n1')
@ bump kitchen.hob goal=day2 once
# Breakfast
You're sat at the table.

You've got a blanket on, and somebody else's socks. You're looking at a piece of toast. You've never in your life seen such a thing. It's got *corners*.

"That's one," says Hob. He takes the plate away again. "You didn't have to eat it," he says. "You only had to be sat there."
! goal('bed2')
@ bump kitchen.pip goal=day2
# Pip
"He snores," says Pip. She means the stove. She's done all the spoons. She's done them in order of size.
@ bump kitchen.teok goal=day2
# Teo Lund
"Don't make me laugh," says Teo. He's got his forehead on the table. "Whatever you do. It's all going to come out."
@ last kitchen.teok
# Teo Lund
"I'd kill you for half a drop," says Teo pleasantly. "You know that, don't you?"

You say that you'd kill him for a quarter.
@ last kitchen.pip
# Pip
"Forty-one," says Pip. "There's a spoon missing. There's always one missing. He *knows* who's got it, and he won't say."

// ------------------------------------------------------------ the second night
@ bump room.bed goal=bed2 once
# The second night
You lie there until the chair creaks, and Hob's head goes down on his chest.

It's all been a mistake. You can see that, now. You're very calm. You did it too *fast*, that's all. It's dangerous, going at it like this. Any doctor would tell you so. You only need to go down the stairs, and out of the door. It's thirteen steps. You counted them coming up. And then tomorrow you'll start again, and do it properly.
! goal('down2'), goto('night2')
@ enter night2 once
# The stairs
Thirteen. They go down, and they turn. It's very dark. There's a line of light along the bottom.
@ last night2.clock
# A clock
It says ten to five. It's been saying that for a good long while.
@ last night2.coat
# Coats
You go through the pockets. You don't even think about it. Your hands just go and do it. They've all got the same thing in them. It's knitted. It's very small.
@ last night2.mir
# A mirror
It's the lodging house, the night of the lamps. You can see yourself, touching your toes.

*Oh, look,* you think, *there's the one that it's for.* You bang on the glass. They don't look round.
@ bump night2.down if=s2c once
# The bottom of the stairs
Twenty-six. Thirty-nine. You've come down fifty-two stairs, and you're standing at the top.

You sit down.

There's somebody sitting next to you. They've got their elbows on their knees, and a needle in their hand. They've been there for quite a while.
# Hob Tarn
"I got as far as the fish stall, one time," says Hob. "In my nightshirt." He bites the thread. "It's not locked. I told you. It's just the stairs are longer than they look."
? Hob Tarn
"You can go," he says. "I'll not stop you. I'd find you your boots."
- "I want to go." => s2_go, honesty+4
- "Don't let me." => s2_dont, honesty+3
- "Where's the bottom?" => s2_bottom
# Hob Tarn {if=s2_go}
"I know you do," says Hob. He doesn't move. Nor do you. You both of you sit there, wanting it, until it gets light.
# Hob Tarn {if=s2_dont}
"I can't do that," says Hob. "I can sit here, though. I'm a good size. You'd have to climb over."
# Hob Tarn {if=s2_bottom}
"You've *been* there," says Hob. "You came up it on your hands and knees. It's a terrible waste to go back and check."
! card('Night two.',button='Breakfast'), goal('day3'), goto('room','bed')
@ bump night2.down if=s2b
! flag('s2c'), sound('boom'), goto('night2','clock')
# The stairs
Thirty-nine. You had hold of the handle. You *had* it.
@ bump night2.down if=s2a
! flag('s2b'), goto('night2','coat')
# The stairs
Twenty-six.

There's a clock. There's a row of coats. You put out your hand for the door.
@ bump night2.down
! flag('s2a'), goto('night2','clock')
# The stairs
You got to the bottom, and you opened the door. And it's the landing. There's a clock on the wall, and a row of coats, and thirteen stairs, going down.
@ bump kitchen.hob goal=day3 once
# Breakfast
It's oatmeal. It looks up at you. You look at it. You last for almost a minute.

"That's two," says Hob, when you come back in from the yard. There's a fresh bowl there. He's put a spoon of jam in the middle. "I tried it eleven times, you know," he says. "There's people will tell you that it's the once. I never met one of them."
! goal('bed3')
@ bump kitchen.teok goal=day3
# Teo Lund
"I had a lovely night," says Teo. "I was eaten by my mother." He's wearing all of his clothes, and some of yours. He's brought the letters down. He's got them in front of him, in their string, next to the jam. "I thought that I'd just have them by," he says.

// ------------------------------------------------------------ the third night
@ bump room.bed goal=bed3 once
# The third night
"It's the third one that's got the company in it," Hob told you. "I'd rather have the stairs."

You lie, and you look at the ceiling. There's a crack in it. It goes along to the wall, and then it goes along the wall. There never used to be a door there.
! goal('doors3'), goto('night3')
@ enter night3 once
# The landing
It's a longer house than it looks from outside. There's a row of doors, all standing open a little. There's somebody in each of them. They've heard you.

It'd be rude just to walk past.
@ bump night3.hall3 not=d3a
# Mrs. Hall
"Is that Wim?" says Mrs. Hall. "No. That's a big step."

She's doing something about her hair. There's water running down out of her sleeve, and across the floor. It's up to your ankles. "It's only a bit slow tonight," she says. "You go on, dear."

"I took it," you say to her. "Mrs. Hall? It was water. I took it."

"It's *lovely*," says Mrs. Hall. She pats your hand. She can't hear you. She can't see you. She'll never be able to hear you. You say it again. You go on saying it.
! flag('d3a'), val('honesty',2)
@ bump night3.wim3 not=d3b
# Wim Pell
He's carrying something. It's too big for him. It keeps on slipping, and he keeps on getting his knee underneath, and hoisting it. "It's all right," says Wim. "I've got it."

It's you. He's got you by the armpits. Your boots are dragging on the floor.

"You've got to lift it from the bottom," says Wim.
! flag('d3b'), val('honesty',2)
@ bump night3.ada3 not=d3c
# Cor Pell
He gets up. You didn't touch him. He gets up, and he falls down, and he gets up. He's got a ribbon round his neck, with a card on it that says MOM.

"Six," counts somebody, behind the door. "Seven. Eight."
! flag('d3c'), val('honesty',2)
@ bump night3.sool3 not=d3d
# Dr. Sool
He's listening to the wall, with one of those wooden trumpets. "I can't make it out," says Dr. Sool. He's apologizing. "There *is* something. But I've got an echo. I've been told that it's an echo." He holds out the trumpet to you. He's so polite. "Would you?" says Dr. Sool. "You've got such good ears."

You put it to your ear. It's you. It's your own voice, as warm as anything. *She wouldn't have known. She wouldn't have known. She wouldn't have known.*
! flag('d3d'), val('honesty',2)
@ last night3.crew3
# Bryn
She's sitting at the end of a long table, with a cold bowl. She has her back to you. "It's fine," says Bryn. She's using her left hand to hold the spoon. You look at the hand, and you can't think what's the matter with it.
@ last night3.nurse3
# Miss Fenn
"Nineteen," says Miss Fenn. She taps you on the head.
@ last night3.hall3
# Mrs. Hall
"It'll come," says Mrs. Hall. "It'll come in a minute."
@ last night3.wim3
# Wim Pell
"I've got it," says Wim.
@ last night3.ada3
# Cor Pell
"Eleven," says somebody. "Twelve."
@ last night3.sool3
# Dr. Sool
"Ask kindly," says Dr. Sool to himself.
'''+''.join(r'''
@ bump night3.out3 not=d3%s
# The door at the end
It's locked. It's the only one that is. There's somebody back there that you haven't been in to see.'''%x for x in 'abcd')+r'''
@ bump night3.out3 goal=doors3 once
# The door at the end
It's open, now. It's only the room. There's the basin. There's the chair.

"You were talking," says Hob. He's holding your head up, with one enormous hand. He's got a cup in the other. "You've been at it for hours. You were telling somebody that you were sorry."

"They can't hear me," you say.

"No," says Hob. "Not that lot. They live in there." He tips up the cup. "It's good practice, though. There'll be some who can."
! card('Night three.',button='Breakfast'), goal('day4'), goto('room','bed')
@ bump kitchen.hob goal=day4 once
# Breakfast
"Three," says Hob.

You had two spoonfuls. They've stayed where you put them. All of you are looking at each other as if you'd laid an egg.

"You don't look so good yourself," you say to him. It's true. He's gray. He's had three nights in a kitchen chair, and he's not a young man. His left hand's got a tremble in it. He sees you see it, and he puts it in his apron.

"I like the company," says Hob.
! goal('bed4')
@ bump kitchen.pip goal=day4
# Pip
"It gets worse now," says Pip. "And then it gets a bit better, and that's the worst." She slides something along to you, under the edge of the table. It's a lump of sugar. It's got fluff on it. "Dad got to nine," says Pip.
@ bump kitchen.teok goal=day4
# Teo Lund
Teo isn't making jokes. He's holding on to the table with both hands, as though it were moving. "Tell me something," he says. "It doesn't matter what. Just don't stop."

You tell him about rain. It's all you've got. He shuts his eyes. "And who turns it off?" says Teo.

// ------------------------------------------------------------ the fourth night
@ bump room.bed goal=bed4 once
# The fourth night
You can hear water.

It's under the bed. It's coming in round the edges of things. It's quite warm. You put your feet down in it, and it's over your knees, and there's a light swinging, a long way ahead of you, along a passage that you know as well as your own hand.
! goal('wren4'), goto('night4')
@ enter night4 once
# The Wren
She's sitting upright, on the bottom. All the lamps are on. Somebody's tidied up.

There's something outside. It's white. It goes by all the portholes, one after the other, and it takes a full minute about it.
@ last night4.bunks4
# Her bunk
There's one boot beside it. It's pointing toward the door.
@ last night4.cocoa4
# The galley
Two mugs. Hers has been drunk. Yours has got a saucer on it, to keep it warm.
@ last night4.glass4
# The window
It's an eye. It's as big as a plate. It isn't angry. It's only looking for something, in every window, one after another. You don't know why that should make you want to howl.
@ bump night4.bryn4 goal=wren4 once
# Bryn
She's at the wheel, with both hands on it, at ten and two, like the picture in the book. Her hair's floating.

"There are supposed to be lights," says Bryn. "The book says lights. I've been doing it. I've been doing the whole thing. But I can't find where it stops going *down*."
? Bryn
"Am I ready?" says Bryn.
- "I don't know." => w4_dontknow, honesty+6
- "Yes." => w4_yes
- Take the wheel => w4_wheel, people+2
# Bryn {if=w4_dontknow}
She looks round, at that. She smiles. It's the old one. It's the one you haven't seen since the tin.

"*There* you are," says Bryn.
# Bryn {if=w4_yes}
"You'd say anything," says Bryn. She isn't mad. All the little lights on the board are going out, from left to right.
# Bryn {if=w4_wheel}
You get your hands over hers, and you pull, and it won't come. "It's not the *wheel*," says Bryn patiently. "You've got to let go of it. You're standing on the ladder."
# The Wren
*Ting,* goes the big spoon.

It's the cup. You've knocked it over. You're on the floor beside the bed, soaking wet, and you've got your arms round one leg of Hob's chair. It took him and Teo together to get you off it.
! card('Night four.',button='Breakfast'), goal('day5'), goto('room','bed')
@ bump kitchen.hob goal=day5 once
# Breakfast
"Four," says Hob.

There's a woman on the bench opposite, in a whaler's sweater. She's got a cold, or she's been crying. She's got a little blue bottle in front of her, and she's turning it round, and round. She's seen you through the window, for four mornings. She's been counting, too.

"Is it very bad?" she asks you.
? A woman in a sweater
Everybody's stopped chewing.
- "It's the worst thing that's ever happened to me." => w_bad, honesty+6
- "I had toast." => w_toast, people+3
- "Ask me on Sunday." => w_sunday, honesty+2
# A woman in a sweater
She thinks about that. She doesn't come in, that day. But she leaves the bottle, on the table, when she goes. She'd only had half.

It's quite a small table. It's about two feet from your hand.
# Hob Tarn
Nobody breathes. Teo's gone the color of lard. You can hear it. You can hear it singing in the glass.

It's Pip that gets up. She picks it up, with two fingers, as you'd pick up a dead mouse. She walks across the kitchen, and out to the yard, and there's a small crash.

She comes back. She wipes her fingers on her frock. "Seven sixes," says Pip.
! val('people',2), goal('bed5')
@ bump kitchen.teok goal=day5
# Teo Lund
"She was a pretty thing," says Teo. It's a while before you realize that he means the bottle.

// ------------------------------------------------------------ the fifth night
@ bump room.bed goal=bed5 once
# The fifth night
You know which one it's going to be. You've known since Monday. You've been lying here every night with your hands over your ears, and she's been waiting. She's been very good about it.

You've never once let her get to the end.
# The fifth night
It's always started up, and you've always had something to put on top of it. A shelf and a half. A whole street. Cor Pell's stove. You've poured everything you ever had down that hole, and everything that anybody else had, and there she still is, clearing her throat.

"All right," you say.
! goal('tunnel5'), goto('night5')
@ enter night5 once
# The net tunnels
It hasn't fallen yet. It's all just as it was. There's somebody singing, down there, to keep her spirits up. She's a bit flat.

*An eel once wished that he had legs, O, legs, O...*
@ last night5.rub
# Ice
As big as a sofa. It hasn't moved for a year.
@ last night5.desk5
# A small table
A book about deserts. Somebody's done a whale in the margin. It looks thirsty.
@ last night5.beam5
# The prop
You know that one. You put your hand on it. It's nine hundred pounds, or it's the sea. You did do that. It doesn't seem to have been very difficult, compared with everything that came after.
@ bump night5.elke goal=tunnel5 once
# Elke Sool
She's sitting on a box with her knees together. She's got ink on her chin. She has one red mitten, on a string. She's holding the other end of the string, as you'd hold on to a balloon.

She stops singing.

"You were *ages*," says Elke Sool.
# Elke Sool
"I heard you," you tell her.

It's the first time that you've ever said it. It doesn't sound like anything. It's three words. You thought that the roof would come in.

"I know," says Elke. "I heard you as well. You said that I was an echo." She thinks about that. "I did it back to you," she says. "I did *echo*. I thought that it was a game."
# Elke Sool
"I could've come back," you say. "I had the beam. I thought, if I let go of it- And then I thought, if I say that there's somebody there, then she'll go back for you. Bryn will. She'd have gone back. And there'd be both of you." You can't see her very well. "So I said that there was nobody."

"That's math," says Elke Sool. She's six and three quarters. "That's not very *nice* math."

"No," you say.
? Elke Sool
"Was it quick?" she asks. She's interested. "You said to Uncle that it was."
- "I don't know." => e_dont, honesty+6
- "No. I don't think so." => e_no, honesty+8
- "Were you frightened?" => e_fright, honesty+4
# Elke Sool {if=e_dont}
"You ought to say that, then," says Elke. "If you don't know. Miss Fenn says it's *all right* not to know. It's only not all right to make it up."
# Elke Sool {if=e_no}
"No," says Elke. "There was a lot of the song." She holds up her fingers, and she shows you. All ten, and all ten, and seven. "I did it that many times."
# Elke Sool {if=e_fright}
"At first," says Elke. "And then the big white one came, and looked in. She's got a light *inside*." She nods. "I showed her my mitten."
# Elke Sool
"You've got to tell him," says Elke Sool. "He goes round and round."

"He'll hate me," you tell her.

She considers it. She swings her feet. "Well, yes," says Elke. "But he'd be able to *sit down*." {pic=elke}
# Elke Sool
"Do you want to hear the end?" she asks. "You never stay for the end."

So you sit there, on the ice, and she does the whole thing, with all the verses. There are seven. He never does get legs. He goes to the party anyway, and everybody's very kind to him about it.

It's a terrible song. You cry until there's nothing left in you at all.
! card('Night five.',button='Breakfast'), flag('heard_song'), val('honesty',4), goal('day6'), goto('room','bed')
@ last night5.elke
# Elke Sool
She's gone back to the first verse.
@ bump kitchen.hob goal=day6 once
# Breakfast
"Five," says Hob.

You ask him for some more. It's a second or two before either of you hears what you said.

He turns round to the stove. He's a long time getting it. He's got his back to you, and he wipes his face with the dish towel, and then he finds that it's the one with the pepper on.
# Breakfast
"There was somebody that I heard," you say. "Behind the ice. I've never told-"

"No," says Hob. He puts the bowl down. He puts his hand on top of your head for a moment, and it weighs about the same as a cat. "Don't give it to me. I'd only take it. It's not mine." He picks up the ladle. "You'll know who it belongs to," says Hob.
! goal('teo6')
> Teo | He isn't at the table

// ------------------------------------------------------------ the sixth night
@ bump kitchen.pip goal=teo6
# Pip
"He was up all night sat on the edge," says Pip. "He wasn't being funny." She's holding his hat. "He's not been funny since *Tuesday*."
@ bump room.teo goal=teo6 once
# Teo Lund
He's sitting on the side of the bed, with his boots on. He's got his coat on, too, and he's put the letters in it. He's very polite.

"I'm just stepping out," says Teo.
# Teo Lund
"It isn't for *that*," he says. "It's only for some air. I'll come straight back. You have my word. I've never felt better, I'm cured, I'm only going to *look* at it, for God's sake, get out of the *way*-"

You haven't moved. You're standing in front of the door. You don't remember getting up. You've about as much strength as a wet paper bag, and he could push you over with one finger.
? Teo Lund
The door isn't locked. You both know that. It's never been locked.
- "I'll get you your scarf." => t6_scarf, people+2
- "Sit down. Tell me about Mirrin." => t6_mirrin, people+3
- "I want to go as well. I want to so much." => t6_same, honesty+6, people+2
# Teo Lund {if=t6_scarf}
You find it. You put it round his neck. You do it up. And he stands there, like a little boy who's being sent to school, with his chin up, and all of a sudden he can't stand up any more.
# Teo Lund {if=t6_mirrin}
"She's got a gap," says Teo. "Here. In the front." He puts a finger to his own teeth. "She can whistle through it. She could whistle before she could-" And he sits down on the floor with his coat on.
# Teo Lund {if=t6_same}
"Do you?" says Teo. He stares at you. "Do you, *really*? I thought that it was only me. You look so damn *serene*." And he starts to laugh, and it goes wrong halfway, and he sits down on the floor.
# Teo Lund
So that's the sixth night. It isn't yours. You'd been so afraid of it, and it wasn't even your turn.

You get down there next to him, with your back to the door. You hold on to his hand. It's like holding a live fish. He screams, a bit, at about two. He says things to you that he'll never know that he said. At one point he's trying to break your fingers.
! game('breathe','The sixth night','He can\'t do it by himself. Do it with him.','breaths=6, shake=8, warm=1, lines=In, you tell him. It is only breathing|He says that he hates you|There is another one coming|Who turns it off, says Teo|She gave the last one a seven|It is getting light')
# Teo Lund
"She's ten in the spring," says Teo. It's nearly light. He's got his head on your shoulder. He's as wet as a dog. "I said that she was eight. I said that she was nine. I keep on getting them wrong. I've been telling people that I'm going home for two *years*." His voice is a thread. "I want to go home," says Teo. "I don't want to tell it. I just want to *go*."

"Then we'll go," you say. "I'll take you."

"You haven't got a ship," says Teo.

"No," you say. And it's that, for some reason, that finishes the two of you. You laugh until Pip bangs on the ceiling with a broom. {pic=teo6}
! card('Night six.',button='Go on'), flag('promised_teo'), goal('bed7')
@ bump kitchen.hob goal=bed7
# Hob Tarn
"Six," says Hob. "The pair of you." He's looking at your hand. You've got four blue marks along the back of it, where the fingers were. "You'll do," says Hob.
@ bump kitchen.teok goal=bed7
# Teo Lund
He's eating. He's eating as though somebody had told him how. "Is this what it *tastes* of?" says Teo. "This is *awful*. He's been giving this to people for nineteen *years*."
@ bump room.teo goal=bed7
# Teo Lund
He's asleep. He's really asleep. He has his mouth open. You stand there and watch his chest go up, and down. You count eleven, out of habit. It doesn't get to two.

// ------------------------------------------------------------ the seventh night
@ bump room.bed goal=bed7 once
# The seventh night
You lie down. You get ready. You've got a hand on either side of the mattress. You've thought of everybody that it could be. There's still a good many who haven't had a turn.

There's a clock. There's Teo, snoring. Somebody goes along the street, whistling, with a bucket. A long way down there's a whale, and she's calling, and calling. And you think, *why, she's looking for somebody.* You'd never noticed that it was a question.

Nothing happens.
# The seventh night
Nothing goes on happening.

It's the most tremendous thing. You lie there with your eyes open, and you listen to it. It isn't Quiet. It's got a faucet in it. It's only quiet.
! card('You slept for four hours.',button='Breakfast'), goal('chair'), flag('n7')
@ bump kitchen.hob goal=chair once
# Breakfast
The place is full. It's a Sunday. They've all got their elbows in, and the windows are steamed up, and somebody's telling somebody else that they're a liar. Nobody looks round. You stand there, at the bottom of the stairs, in another man's socks.

There's nowhere to sit. They're packed in like spoons. Teo's squashed in between two whalers, and he shrugs at you.

"There's a chair," says Hob.
# Hob Tarn
It goes quiet, a bit at a time, from the wall outward.

He's put the bowl down in front of it. He's taken the napkin off. He's got his back to everybody. "It's a chair," says Hob. "It's for sitting in. I've been putting a cloth on it, like a lot of old women. Sit *down*, will you, it's getting cold."
# The chair
You sit down.

It creaks. It's got one short leg. It's lower than you thought that it'd be: it was for somebody who hadn't finished growing.

"He'd have been thirty-nine," says Hob. He's saying it to the pan. "I was supposed to be looking after him." And he doesn't say any more, and nobody asks him to. He stands there, and he stirs something that doesn't need it.
# Breakfast
It's oatmeal. It's got too much salt in it. It's hot all the way down. You can feel the spoon. It's a cold spoon, with a dent in it. You can feel the whole weight of it in your hand. Your back hurts, low down, on the left. It hasn't said a word for a year, and now it hurts like billy-o, and it's *yours*.

"Does it hurt?" says Pip. She's watching you.
? Breakfast
Everybody's talking again.
- "Yes." => b_yes, honesty+4
- "It's only my back." => b_back, honesty+4
- "Pass the salt." => b_salt, people+2
# Breakfast
"*Good*," says Pip, and gives you her crust.
! flag('clean'), flag('seven'), habit(day=7), val('people',4), heal, sound('win')
> Day 7 | It is written down now, beside your name
! card('"That\'s seven," said Hob. "Now there\'s the rest of it."',button='Go on'), act('act7')
''')
ACT=a
