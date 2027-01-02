from places import *
from act10 import F9
F10=F9+['mk_after','hb_chair','cm_bowls','cm_after','saw_hook','saw_wreck','w_hum','w_hands','w_still','saw_calf','hob_told','mk_look','mk_pin','mk_fight','h10_rope','h10_eat','h10_got']
a=Act('act11','Act Eleven: The Bell',start=dict(floor='town'),attacks=False,system='sol',bodies=[ENC],begin=dict(flags=F10,values=dict(people=168,honesty=138,anger=1,chores=0),credits=200,level=10,habit=dict(n=22,day=112)),
  foeLooks=dict(trooper=dict(who='guard',called='A Halcyon guard'),marksman=dict(who='guardf',called='A Halcyon guard'),enforcer=dict(who='bigguard',called='A Halcyon guard'),brawler=dict(who='dag',called='Somebody you know'),breaker=dict(who='cor',called='Somebody you know')))
a.goal(('dark','Get up to the kitchen'),('list11','Pip has a list'),('gather','Coal, blankets, a doctor, and the whalers'),('tram','There is a streetcar in the square. They are getting on it'),('crate','Mr. Pike has left something in the yard'),('serve','Serve the soup'),('door11','There are people at the door. Hold it'),
  ('key','It is four in the morning. Go and check the pantry'),('ned11','Ned is not in his bed. Go out and find him'),('radio11','Somebody is talking, in the kitchen'),('where','Hob has been gone for five days. Decide'),('auld11','Get down to the locks, before she goes'),('look11','Look for Hob. You know where he would go'),('pit11','Somebody is sitting at the top of the ladder'),('hobp','Go down to him'),
  ('stay11','Stay, and hold the kitchen. See to the long table'),('wait11','Somebody is at the door'),('sit11','Sit with Hob'),('bell','Go to the chapel. It is six o\'clock'),('end11','Merrow is out on the walk. She wants you'))
t=town(a,'peg',lamps='Nobody has lit it',queue=0,dark={},whales=[dict(at=[50,15],up=-9,size=3,ring=3,speed=.1,color='#8aa0a8')]);t.at('walk',1,4,'merrow',who('merrow',doing='sit'));t.n('square',7,'stallm',sc('stall','Empty. Somebody has licked the shelf'));t.at('square',11,5,'tram',mark());t.n('low',18,'cor',who('cor','shop','wim',sign='TAKE WHAT YOU NEED'));t.at('low',14,1,'s1',body('terran','m',2,doing='sit'));t.at('top',12,1,'s2',body('jovian','f',2,doing='sit'));t.at('top',26,1,'s3',body('neptunian','m',5,doing='sit'));t.at('west',2,5,'s4',body('venusian','f',1,doing='sit'))
t2=town(a,'',id='town2',name='Underlight, the fourth night',lamps='Nobody has lit it',queue=0,dark={},whales=[]);t2.at('walk',3,6,'ned',mark());t2.at('low',14,1,'s1',body('terran','m',2,doing='sit'))
def beds(f):
    for i,(x,z,b) in enumerate(((1,6,body('neptunian','m',4,'mat',doing='curl',art='bedroll',name='Somebody on the floor')),(5,6,body('terran','f',1,'mat',doing='curl',art='bedroll',name='Somebody on the floor')),(9,7,body('jovian','m',2,'mat',doing='curl',art='bedroll',name='Somebody on the floor')),(11,2,body('uranian','f',2,'mat',doing='curl',art='bedroll',name='Somebody on the floor')))):f.at('main',x,z,'bed%d'%i,b)
k=kitchen(a,dark={});k.at('main',6,2,'pip',who('pip',doing='work'),d=2);k.at('scullery',2,2,'skarn',who('skarn',doing='work'),d=0);k.at('yard',2,3,'crate',mark());beds(k);k.L[k.N['chair']].update(body('terran','f',1,'chair'),name='The chair')
n=kitchen(a,id='kitchen2',name="Hob's kitchen, the fourth night",dark={});n.at('main',6,2,'pip',who('pip',doing='sit'),d=2);n.at('scullery',2,2,'sool',who('sool',doing='sit'),d=3);n.n('scullery',3,'pantry',sc('locker','The pantry. It is locked. The key is around your neck',art='plain'));n.e('main',5,'radio',sc('station','The radio'));beds(n)
m=kitchen(a,id='kitchen3',name="Hob's kitchen, the sixth day");m.at('main',6,2,'pip',who('pip',doing='work'),d=2);m.at('scullery',2,2,'skarn',who('skarn',doing='work'),d=0);m.at('main',11,2,'voss',who('voss',doing='sit'),d=3);m.at('main',5,6,'ada',who('ada',doing='carry'));m.at('main',9,7,'whal',body('neptunian','m',4,'cafe',p('jovian','f',4),p('terran','m',1)))
h=hall(a);h.at('main',10,8,'dag',who('dag',doing='point'),d=2);h.at('main',11,8,'rill',who('rill',doing='stand'))
ch=chapel(a);ch.at('nave',7,4,'oake',body('terran','m',5,doing='work',called='Mr. Oake'));ch.w_('nave',11,'blank',sc('heap','Blankets. Vestments. An altar cloth',art='blankets'));ch.at('nave',9,4,'rope',sc('rope','The bell rope. It goes up through the roof'))
cl=clinic(a);cl.at('office',2,4,'sool',who('sool',doing='sit'),d=0);dispensary(cl,crate('A wooden box, packed with straw',potions=2))
l=locks(a,id='locks11',name='The locks',ships=False);l.moor('quay',7,'cut',ship('The white cutter',model='gunboat'),2);
st=ice(a,'street11','The step, the third night',30,18,dict(st=(3,5,23,9)),[],('st',11,2,2),view='underlight',height=5,fps=True,dark={});st.door(14,4,'door',way('A green door'));st.n('st',9,'step',sc('doorstep','The step'));st.at('st',0,6,'e1',mark());st.at('st',22,6,'e1b',mark());st.at('st',5,3,'b1',sc('icerocks','Ice'));st.at('st',17,3,'b2',sc('icerocks','Ice'))
d=ice(a,'low11','The far end of the Low Dark',42,24,dict(stair=(2,9,6,6),road=(11,7,10,9),bunks=(12,2,8,3),yard=(12,18,8,4),pit=(25,8,13,9)),[(8,11,3,2),(15,5,2,2),(15,16,2,2),(21,11,4,2)],('stair',1,3,1),view='abyss',height=5,fps=True,dark={});d.w_('stair',2,'up',sc('steps','Ninety-one stairs',use='Go up'));d.at('road',5,4,'gang',mark());d.n('bunks',[1,3,5],'bunk',sc('bunks','An empty bunk'));d.s_('yard',3,'tank',sc('tank','The scraping yard. There is nothing left to scrape'));d.at('pit',6,3,'marrack',who('marrack',doing='sit'),d=3);d.at('pit',9,4,'ladder',sc('stepsdown','The ladder to the pit',art='ladder',use='Climb down'));d.at('road',2,2,'r1',sc('icerocks','Ice'));d.at('road',8,7,'r2',sc('icerocks','Ice'))
r=a.floor('pit11','The pit','arcade',18,16,height=5,dark={});r.room('ring',3,3,11,9);r.door(8,12,'out',way('The ladder'));r.start('ring',5,7,0);r.at('ring',5,2,'hob',who('hob',doing='sit'),d=2)
def did(flag_):return [flag(flag_),val('chores',1),goal('tram',ifValue={'chores':'four'}),toast('That is everything on the list','There is a light in the square',ifValue={'chores':'four'})]
a.script(r'''
@ start
! goal('dark'), sound('door')
# Underlight
You've never seen it without lamps.

It isn't quiet. You'd thought that the dark would be quiet. It's breathing. They're on their steps, and in the gutters, and holding on to the rails, all the way up the ramp, and they're sick, and they're saying people's names. Somebody's hitting their head on a door. It's very regular. *Tock. Tock.* Nobody's stopping them.

There's a smell. You know it. It's you. It's what you smelled like.
# Underlight
"She stopped it," says a boy. He's holding on to your leg. "The stalls were shut. They were all shut. They said, there's none. There's none for *anybody*. They said that it's all gone to make the new one. Have you got any? I'll give you my shoes. Have you got any? Have you got-"

There's a whole town of you.
> Look round for Hob | He was behind you, on the ramp
# The ramp
There's Rill. There's Dag, with somebody's child under each arm. There's Captain Marrack, a long way back, walking like a woman on the bottom of the sea.

There's an oilskin, folded up, on a bollard. It's been folded very neatly.

There isn't any Hob.
'''+''.join(r'''
@ last town.s%d
# Somebody on a step
%s'''%(i,x) for i,x in((1,"He's counting his fingers. He keeps on getting a different number."),(2,"She's got a pillow over her face. She's screaming into it. She's trying not to wake the baby."),(3,"He's eighty. He used to run the school. He looks up at you with his lips blue, and he says, \"I don't know how to *do* this.\""),(4,"\"Is it always like this?\" says the girl. \"I thought that I'd just be a bit *sad*.\"")))+r'''
@ last town.stallm
# Ned's stall
COMFORT FOR WORKING PEOPLE. There's blood on the shutter, at about the height of a fist.
@ last town.peg
# Peg Ottery
"I can't get them to *eat*," says Peg.
@ last town.merrow
# Merrow
She's wrapped up in a shawl. She's got it bad. "I only had a drop at night," says Merrow. "For my knees. I didn't think that I was *one*."
@ last town.d_office
# Halcyon House
They've all gone. They've left the door open. There's a card in the window: CLOSED FOR IMPROVEMENTS.
@ last town.d_locks
# The locks
Nobody's going anywhere.
@ last town.d_flats
# The lodging house
You can hear them from here.
@ last town.d_school
# The school
They've put the children in the one half that's got a roof. There's somebody singing to them. She's stopping every few words to be sick.
@ bump town.d_kitchen goal=dark
! goto('kitchen','out'), goal('list11')
# Hob's kitchen
It's got eight chairs, and there are sixty people in it.

The range is out.

You stand there, in the door. You'd not have thought that a thing like that could frighten you so much. It's been going for nineteen years, and it's out.
@ last town.d_kitchen
! goto('kitchen','out')
@ last kitchen.out
! goto('town','d_kitchen')
@ last kitchen.stove
# The range
It's cold. You put your hand flat on it anyway. You'd thought that there might be a bit left.
@ last kitchen.chair
# The chair
Somebody's sitting in it. It's a girl of about nineteen. She's got no idea whose it is. You leave her there.
'''+''.join(r'''
@ last kitchen.bed%d
# Somebody on the floor
%s'''%(i,x) for i,x in((0,'"It\'s in my *teeth*," he says.'),(1,'She\'s got hold of the table leg. She\'s got it in both arms, like a mast.'),(2,'"My wife\'s at home with it," says the man. "I left her. I got up and I left her there. I was going to get her some off Ned." He starts to cry. "It wasn\'t for her," he says.'),(3,'She\'s talking to somebody. It\'s not anybody that you can see. She\'s saying, *I\'m nearly ready, I\'m only looking for my hat.*')))+r'''
@ bump kitchen.pip goal=list11 once
# Pip
She's standing on a box at the long table. She's ten. She's got an apron on that goes twice round her, and a pencil behind her ear. She's been doing it for nine hours by herself.

"Where's Hob?" says Pip.
? Pip
She's looking past you. She's already looking at the place behind your shoulder where he'd be.
- "He's gone. I don't know where." => pip_truth, honesty+4, people+2
- "He's having a rest." => pip_lie, honesty-5
# Pip {if=pip_truth}
Her chin goes. She stops it. You watch her do it. "Right," says Pip.
# Pip {if=pip_lie}
"Dad used to have a *rest*," says Pip. She looks at you, and then she looks down at her list. She's never going to ask you that one again.
# Pip
"I did a list," she says. "It says what he'd do." It's in capitals. The B's are all backward.

COAL. BLANKITS. DOCTER. STOP WHALERS FIGHTING. And then, at the bottom, it's been rubbed out, and it's been written in again. ONYONS.
# Pip
There's an apron, on the hook, by the range. It's his. It's been washed so many times that you can see through it. Nobody's touched it. They're all looking at it, and then they're looking at you.

You think, *I'm a hundred and twelve days old.*

It goes round you once and a half. You do it up at the front.
! goal('gather'), flag('apron'), val('people',3)
> Four things | Coal, blankets, a doctor, and the whalers
@ last kitchen.pip
# Pip
"I've done onions," says Pip. "You do the *people*."
@ last kitchen.skarn
# Skarn
She's got a potato in the one hand, and a cleaver in the other. "I've done two sacks," says Skarn. "I've not hit anybody. Write that down."

// ------------------------------------------------------------ gather
@ bump town.cor goal=gather not=g_coal
# Cor Pell
The shop's open. He's put everything out on the street. TAKE WHAT YOU NEED, it says, and Wim's done the lettering. Ada's upstairs. You can hear her. She's on her ninth day.

"Coal," you say.

"Out the back," says Cor. "I've got eleven ton." He's rolling up his sleeves. "I was saving it. I was going to sell it, when it got cold." He looks up at the black roof. "I was going to do very well."
# Cor Pell
He carries it himself. He takes two hundredweight at a go, on his back, all the way along the low street. He does it until four in the morning. Somewhere about the fortieth sack, you're going down as he's coming up, and he stops. He's black from head to foot.

"You had my *stove*," says Cor Pell.

"Yes."

"Is that it lit, now? In there?"

You hadn't known. You'd sold it on to a man, who'd sold it on to a man. You look through the door. It's in the corner behind the range. It's got a pot on.

"Huh," says Cor.
! G11('g_coal')
@ last town.cor
# Cor Pell
"Watch your back," says Cor Pell.
@ last town.d_chapel
! goto('chapel','out')
@ last chapel.out
! goto('town','d_chapel')
@ bump chapel.oake goal=gather not=g_blank
# Mr. Oake
It's the bell-ringer. He came out of Brightwater with you, with one shoe on. He's got his hand on the rope. He isn't pulling it. He's just feeling the weight.

"It's a tenor," says Mr. Oake. "D flat. She's a bit stiff. Nobody's had her up in years." He's shaking so much that the rope's shaking too. "I don't remember my children's names," he says. "I've been stood here. And I remember *how to do this*."
# Mr. Oake
"You want to give them something to get to," says Mr. Oake. "That's what it's for. You can't tell a man to do a week. Nobody can do a week. You say, you've only got to get to the *bell*." He wipes his nose. "I'll ring her at six. Every morning. I'll do one for the first day, and two for the second. If you can hear it, you're still here."

"How many's the most?" you ask him.

"Seven," says Mr. Oake. "After seven, it's only weather."
# The chapel
He helps you with the blankets. There are a hundred and twelve. There are the curtains, and there's the altar cloth. He takes the cloth down off the whale, and he folds it. "He won't mind," says Mr. Oake.
! G11('g_blank')
@ early chapel.oake goal=dark|list11
# A man with one shoe
He's standing under the bell rope, with his head back. He's looking up to where it goes in through the roof. He doesn't hear you.
@ last chapel.oake
# Mr. Oake
"Six o'clock," says Mr. Oake.
@ last chapel.rope
# The bell rope
You'd better not.
@ last chapel.blank
# Blankets
They smell of mothballs, and of other people's funerals.
@ last town.d_clinic
! goto('clinic','out')
@ last clinic.out
! goto('town','d_clinic')
@ last clinic.beds
# The ward
There are three to a bed.
@ bump clinic.sool goal=gather not=g_doc
# Dr. Sool {if=peace_sool}
"I told you that I should like to be left alone," says Dr. Sool.

He's standing in the middle of his office, in the dark, with his coat on. His bag's packed. It's on the desk. He's just been looking at it. "I've been trying to go out of that door for two hours," he says.
# Dr. Sool {not=peace_sool}
"Get out," says Dr. Sool. But he doesn't say it as if he means it. He's standing in the middle of his office, in the dark, with his coat on. His bag's packed. "I've been trying to go out of that door for two hours," he says.
# Dr. Sool
"They'll die," says Dr. Sool. "Not all of them. The old ones will, and the ones with hearts. I have got nothing to give them. I sat with four thousand people's *tongues*, for ten years, and I wrote it down, and I sent it to Director Auld on a card. She used to send me a hamper." He looks at his hands. "I can't watch it. I'm sorry. I did it once. I had to listen to it from the other side of the ice."
? Dr. Sool
You know what he means. You were there.
- "Then don't watch. Hold the bucket." => sool_bucket, people+3
- "I can't do it without you." => sool_need, honesty+3, people+2
# Dr. Sool {if=sool_bucket}
He makes a sound. It might be a laugh, if you had left it out in the rain for a year. "I've got two doctorates," says Dr. Sool.
# Dr. Sool {if=sool_need}
"No," he says. "I don't suppose that you can." It seems to settle something.
# Dr. Sool
He picks up the bag. He stops in the door, with his back to you. His hands aren't shaking. He's the only man in the whole of Underlight whose hands aren't. "I've never had a drop of it in my life," says Dr. Sool. "I always wondered what it was that she heard."
! G11('g_doc')
@ last clinic.glass
# The dispensary
Small blue glasses, in rows. They're all dry. Somebody's been round them with a finger.
@ last clinic.brown
# The dispensary
The iodine's gone, and so has the cough mixture. There's only the one for warts.
@ last clinic.book
# The doctor's notebook
He's stopped using the numbers. He's gone back to the beginning, and he's written in everybody's name.
@ last clinic.slips
# A cabinet of little drawers
Every drawer's been pulled out, and turned over, and looked at underneath.
@ last clinic.leaflet
# Hush: some questions answered
He's been through it with a red pencil. There isn't a great deal left. Next to *Not at all*, he's only written, *Yes.*
@ early clinic.sool goal=dark|list11
# Dr. Sool
He's in there, in the dark, with his coat on. You say his name. He doesn't say anything.
@ last clinic.sool
# Dr. Sool
He's packing dressings.
@ last town.d_hall
! goto('hall','out')
@ last hall.out
! goto('town','d_hall')
@ last hall.rill
# Rill
"I'm *helping*," says Rill. He's under a table.
@ last hall.fire
# The fire
They've been burning the chairs.
@ bump hall.dag goal=gather not=g_hall
# The whalers' hall
There's two hundred of them in there, and they've found a barrel. It's only lamp oil. Somebody's got the lid off. Somebody else has got him by the hair.

"That's enough!" says Dag. She's been saying it for some time. Her hat's gone. "*That's enough!* You'll go blind, you stupid-"

They've all turned round. You know every one of them. They've got eyes like holes burned in a sheet.

"It's the *captain*," says somebody. "The captain'll have some."
! fight('People you know','brawler','breaker','brawler','brawler','breaker',fists=True,allies=['dag']), heal
# The whalers' hall
You get up on the barrel. You've got a split lip, and an apron on.

"I can't give you any," you say. "I haven't got it. If I had it, I'd have had it *myself*."

Somebody laughs. It's horrible, but it's a laugh.
# The whalers' hall
"It's seven days," you say. "I'm not going to tell you that it isn't bad. On the third day you'll want to die. You'll think that it's your own idea. It isn't. It's only the third day." Nobody's moving. "And you can't do it in here by yourselves, with the door shut. I did that. I did it eleven times. Everyone who's big enough to lift somebody, come with me. Everybody who isn't, go and get lifted."

It's a long time. There's only the fire. And then there's a scrape, and it's the big fellow at the back. It's him that had got hold of the hair. He bends down, and he picks the other man up off the floor in his arms, like a bride.

"Where's this *kitchen*, then?" he says.
! G11('g_hall'), val('people',3)
@ early hall.dag goal=dark|list11
# Dag
She's standing in the middle of them, with her arms out. "Not now," says Dag over her shoulder. She's lost her hat. "I've *got* them. You go and see to the kitchen."
@ last hall.dag
# Dag
"We've never gone in through that green door," says Dag. "We used to say that it was for *those* people."

// ------------------------------------------------------------ tram
@ step town.tram goal=tram once
# The square
It's the first light that you've seen in two days. It's all lit up, like a birthday cake. It's a streetcar. It's a long white streetcar, with curtains. BRIGHTWATER, it says on the front.

"*There's a bed for everyone*," says the speaker, over the door. It's that low, pleasant voice. "*It's warm, and it's free. There's a garden. You don't have to bring anything. You don't have to feel like this for one more minute.*"

There are four hundred people in the line. There are mothers with babies. There isn't any pushing. They're helping each other up the step.
# The square
You get up on the fountain.

"They don't come back!" you shout. It's gone hoarse. "I've been in there! There's Hush in the *tea*! They don't ever come back!"

And there's a click. "*Captain,*" says the speaker. She doesn't sound angry. "*You're quite right to be worried. But I think they ought to know who's asking them.*" There's a rustle of paper.
# The square {if=signed}
"*I've a statement here,*" says Vesna Auld. "*It's about the school. 'I was in the tunnel, and I can say that Halcyon had no part in it. I saw nobody's drills.' It's signed. It's a beautiful signature. I believe you were given a small box.*" It's gone absolutely quiet. There are people in that line who'd had children on those benches. "*Was that true, Captain?*" says the voice kindly. "*Or are you telling the truth today?*"
# The square {not=signed}
"*You knew about the school,*" says Vesna Auld. "*You'd seen the drills. You had it in writing, with the hour, for two days. And you went to sleep.*" It's gone absolutely quiet. There are people in that line who'd had children on those benches. "*Have you told them that?*" says the voice kindly. "*I do think that they'd want to know who's asking.*"
? The square
They're all looking up at you. You can feel it coming up your neck. And it's an odd thing. You've been so afraid of exactly this. You've been afraid of it for a year.
- "Yes. I did that. That's what it does to you." => tr_yes, honesty+8, people+4
- "It's true. Ask anyone who got me here. Ask Bryn." => tr_ask, honesty+6, people+3
- "She's only saying it to get you on that streetcar." => tr_dodge, honesty-6, people-4
# The square {if=tr_yes}
"I saw the drills," you say, "and I told nobody, because I was going to have a little nap first. Nineteen children were under there. That's what it *does*. It isn't that you get wicked. You just always think that there's going to be a better time." You've got tears running down into your mouth. "I was wide awake when I lied to you. That's the only difference between me and all of you. I know what it's going to say next."
# The square {if=tr_ask}
"It's all true," you say. "There's a list. There's forty-one names on it. I've been round to every one. There are a good few of you on it. You can come and read it. It's on the wall in the kitchen, over the sink."
# The square {if=tr_dodge}
You see it land. You see a woman, with a baby on her hip, turn round to her husband, and shrug. You sounded just like somebody who'd had some. They go up the step. That's three. You'll remember the baby's hat.
# Ada Pell
There's somebody pushing through. She's got her nightgown on, and a man's coat. She's wringing wet. She's hanging on to Wim's shoulder, and she's got a string of beads, as long as a street, wound round and round her fist.

"I made this," says Ada Pell. Her teeth are knocking. "I was there for five months. It was lovely. I made eleven *miles* of it. And this one came to see me, and I said-" She's got her hand on Wim's head. She's holding on to it as if it were the top of a post. "I said, is he the one with the *cap*?"
# Ada Pell
She pulls the string. She breaks it. And they go bouncing down all over the stones, hundreds and hundreds of them, red, and blue, and green, with a noise like hail. They roll in under the streetcar.

Nobody says anything at all.

And a great tall Uranian in the front of the line looks at the lovely warm step. He's gray. He's in agony. He takes his foot back down off it. "What sort of *soup*?" he says. {pic=tram}
# The square
Not all of them. There's sixty, or seventy, who won't look at you, and who get on. You stand there, and you let them see you seeing them. You say, "It's a green door. It'll still be there." And the streetcar goes off, all lit up, and it's darker than it was before.

But there are more than three hundred people going down the low street, holding each other up.
! goal('crate'), val('people',3)
> A man at the corner | He is holding a hat. He points at the yard, and goes
@ last town.tram goal=gather
# The square
It's black.

// ------------------------------------------------------------ the crate
@ step kitchen.crate goal=crate once
# A crate
It's by the trash cans. There's a note on it, in very small, tidy writing. *It's the last of the old sort. I was told to pour it away. I have three children. I didn't know who to ask. P. Pike.*

You lift up the corner.

There's sixty bottles. They all look up at you.
# A crate
You shut it. You're sitting on the lid. You don't remember sitting down. You've called out, and it can't have been very loud, because you have to do it again. "*Somebody!*" you shout. "Somebody come out here! Somebody come out here *now*!"

And the door bangs, and it's Skarn, with the cleaver. And it's Sool behind her. They look at you, and they look at what you're sitting on.

"Oh, *hell*," says Skarn.
# Dr. Sool
"There are forty people in there who won't live through it," says Dr. Sool. He says it slowly. "They're too old. Or it's their hearts. It isn't the stuff that kills them. It's stopping. It's falling off the edge. If there was some way to-"

*A little less each day,* you say. You can see it. It's in a slanting hand, by a lamp. *The others stay close.*

"She turns her head away," you tell him. "She *wants* to. And she turns her head."
# Dr. Sool
He sees it. He's a clever man. He's got his pencil out. "Sixteen drops," says Sool, "and fourteen. And twelve. Not one of them's to pour their own. It'd all have to be locked up. And there'd have to be somebody with the key." He stops writing.

The three of you look at each other. Skarn puts both her hands behind her back.

"Well, it can't be *me*," says Skarn.
? Who keeps the key?
It's a small one. It's off a tea caddy.
- "I will. Count it every night. Count it in front of me." => key_me, honesty+3
- "You do it, Doctor. You've never touched it." => key_sool, people+1
- "Pip. She's the only one who can add." => key_pip, people+2
# The key {if=key_me}
You put it on a string. You hang it round your neck. It weighs about as much as a house.
# The key {if=key_sool}
"Quite," says Dr. Sool. He takes it. He puts it in his vest. He pats it. It's so sensible. You're so relieved that you never think to look at him. He's been awake for two days, and he has a dead daughter. You'll think about that, too, by and by.
# The key {if=key_pip}
"It's sixty," says Pip. "It'll be sixty tomorrow, and if it isn't, I'm going to *scream*." And then she goes and gives you the key. "You've got to wear it," says Pip. "I'm too little. They'd just pick me up. But it's *mine*."
! goal('serve')
@ last kitchen.crate
# The yard
There are the trash cans.
@ last kitchen.sink goal=serve
# The sink
There are three hundred bowls. It'll be you.
@ last kitchen.table2 goal=serve
! SERVE()
@ bump kitchen.table goal=serve once
! SERVE()
@ last kitchen.table
# A long table
There isn't an inch of it that hasn't got an elbow on.

// ------------------------------------------------------------ the third night
@ win street11.door once
! goal('key')
@ last street11.door
# A green door
It's behind you. It's shut. They've put the table up against it.
@ last street11.step
# The step
You slept here once. It's got a dip in it.

// ------------------------------------------------------------ the fourth night
@ last kitchen2.pip goal=key
# Pip
She's asleep, sitting up. She's got the pencil in her hand.
@ last kitchen2.pip
# Pip
"Go *on*," says Pip.
@ last kitchen2.sool
# Dr. Sool
He's got a drop on the end of his thumb. He's measured out forty, and there's the one that ran down the side. He's looking at it, against the lamp. He's only looking at it. You see it, and he sees you see it. He wipes it off on his handkerchief.

"I was thinking about the refraction," says Dr. Sool.
'''+''.join(r'''
@ last kitchen2.bed%d
# Somebody on the floor
%s'''%(i,x) for i,x in((0,'"It\'s only the third day," he\'s telling himself. "It\'s only the *third day*."'),(1,'She\'s died. You\'d thought that she was asleep. You\'re kneeling there, with the cup in your hand. You\'d got as far as, *I\'ve brought you some.* You pull the blanket up. You go on to the next.'),(2,'He went home, and he got his wife. He carried her here. They\'re holding hands, with a bucket in between.'),(3,'"I\'ve found my hat," she says. She\'s looking straight at you. She can see you. "What time is it? I\'m *starving*."')))+r'''
@ last kitchen2.out goal=ned11
! goto('town2','d_kitchen')
@ last kitchen2.out
# The door
It's shut. There's somebody's back against it.
@ bump kitchen2.pantry goal=key once
# The pantry
Four in the morning. You've come to get Sool's bottle for the five o'clock round. That's all you've come for.

There's forty-four left. It's a very small room. You've shut the door behind you, and you don't know why you did that.

It isn't singing. It's only talking, in quite an ordinary voice. *You've been up for four nights,* it says. *You've been so good. You're no use to anyone like this. You've just dropped a tray. It's sixteen drops. You could write it down. You could write it down against somebody who's died.*
# The pantry
That's very clever. You hadn't thought of that one.

You could. There's nineteen of them. There's Mrs. Abney. She'd had sixteen, at five o'clock, and then she didn't need the next one.
! game('breathe','The pantry','Breathe with the light. It is only four in the morning.','breaths=6, shake=10, lines=Forty-four|It knows your name. It always knew your name|Hob would have been in the chair|In and hold it|There is somebody coughing, on the other side of the door|Forty-four')
? The pantry
You've got one in your hand. You didn't pick it up. You only noticed.
- Open the door, and say it out loud => pan_say, honesty+6, people+3
- Put it back, and count => pan_count, honesty+2
- Sixteen drops => pan_take, honesty-6
! habit(take=True,ifFlag='pan_take'), flag('slipped',ifFlag='pan_take')
# The pantry {if=pan_say}
"I've got a bottle in my hand," you say, to the whole of the kitchen, "and I'd like somebody to come and get it."

There's a silence. And a voice comes up off the floor. It's the old schoolmaster. He can't even lift his head. "Bring it here, then," he says. "We'll all have a *look* at the bugger."

And sixty people, who'd cut their own hands off for it, pass it along from one to the next, over their heads, as careful as an egg. It goes right down the whole length of that room to Dr. Sool. Nobody takes out the cork. You see each of them want to. You've never seen anything like it in your life. {pic=passing}
# The pantry {if=pan_count}
Forty-four. You do it again, with your finger on each one. You come out backward. You're wet through. Pip's sitting up. She's been looking at the door the whole time. She doesn't say anything. She puts a little tick on her list.
# The pantry {if=pan_take}
It goes down like a door closing.

It's perfectly easy. You write it in the book. *Mrs. Abney, 5 a.m., sixteen.* And you come out, and you're so *kind*. You're full of energy. You do the whole row. And at the end of it there's Pip, with the pencil. She's been to sit by Mrs. Abney.

"She's cold," says Pip. "She's been cold since three."

She looks at the book, and then she looks up at you. Your eyes'll be like saucers. She's the only person in the world who's ever believed that you were going to do it.
# Pip {if=pan_take}
"That's one," you say. It's the hardest thing that you've ever had to get out of your mouth. "That's- I had it. It was me. I wrote her name. Pip. It's day one."

She's shaking all over. She's *furious*. She takes the pencil, and she crosses out Mrs. Abney, and she writes in your name instead. She presses so hard that it goes through to the next day. "There," says Pip. "Now give me that *key*."
! val('people',2,ifFlag='pan_take')
# Dr. Sool
"Ned's gone," says Dr. Sool.

He's in the back kitchen door. "The young man off the stall. He was in that corner. He's been sitting there for three days, with that smile on. He's taken Merrow's pole. I turned my back to do a dressing. He's twenty-six," says Dr. Sool, "and he's got nothing on his feet."
! goal('ned11')
@ last kitchen2.pantry
# The pantry
You don't go in there by yourself any more. It's a new rule. You made it.
@ last town2.s1
# Somebody on a step
"He went that way," says the man. "He was doing the *lamps*."
@ last town2.d_kitchen
# Hob's kitchen
You haven't found him.
@ step town2.ned goal=ned11 once
# The sea walk
You can follow where he's been. There's a little smear on the ice, every few feet. He'd gone down Kelp Street, and round by the square. He'd stopped at every post.

He's at the end of the sea walk, at the very last one. He's got his pole up. He's trying to get the wick to catch. There hasn't been a drop of oil in it for five days.

"She won't take," says Ned.
# Ned
He's got his paper hat on. He's got his nice white coat. He was always so clean. He'd sold it on that corner for two years, and he'd called everybody *madam*, and he'd had the one himself, every night, since about the second month, with the curtains drawn. He was on commission.

"Mrs. Hall was on my round," says Ned. "I used to come by here at night. I saw that they were out. I thought, well, it isn't my *department*. I can't leave it dark," says Ned. His lips are black. "There's people out. They'll not find the way home." You've got your coat round him. There's nothing of him at all. He's as light as a kite. "I shouldn't have sold it," says Ned. "Should I? I used to think, if I don't, then somebody will. I did think about it."

"I know you did," you say.
? Ned
You've sat down, with your back against the post, and him in your lap. He's stopped shivering. You know what that means.
- "You've lit it, Ned. Look." => ned_lit, honesty-1, people+3
- "I'll do them. I'll do them tomorrow." => ned_do, people+3
- Just hold him => ned_hold, people+2
# Ned {if=ned_lit}
He looks up. There's nothing there. It's as black as your hat.

"Oh, that's *bonny*," says Ned.
# Ned {if=ned_do}
"You've got to trim the wicks," says Ned. "She showed me. The old lady." He shows you, with his finger and thumb. He shows you twice. "People don't," he says.
# Ned {if=ned_hold}
He's holding on to your sleeve, with two fingers, like a child holding on to a coat in a shop.
# The sea walk
And it's while you're sitting there. You don't know how long it's been. There's a light.

It's a long way off down the sea walk. It's only the one. It's the white one, out there, under the ice, with her burned side and her blind eye. She's lying right up against the edge of the town. She's got four of her lamps going. And it lies all along the walk, quite softly, past one post and then another, right up to your boots. You can see his face.

You can see that he's gone.
# The sea walk
You take him home. You carry the pole as well.

Then you go back out. It takes you until six. There isn't any oil. But you do the wicks, all the way down Kelp Street, two hundred and six of them, with your finger and your thumb. So that they'd be ready.

And it rings. It comes over the roofs, and it's cracked, and it's flat. *One.* You stop, and you hold on to the post. *Two. Three. Four.* {pic=ned}
! goal('radio11'), val('people',3), flag('ned_dead'), goto('kitchen2','out'), heal
> Somebody is talking | It is coming from the kitchen
@ last kitchen2.radio goal=key
# The radio
It hisses. You've left it on. You said that you would.
@ last kitchen2.radio goal=ned11
# The radio
It hisses.
@ bump kitchen2.radio goal=radio11 once
# The radio
"*-llo?*" says the radio. "*Hello, Enceladus? Is this thing- is it the red one? Hello?*"
# The radio {if=peace_mirrin}
"*It's Mirrin Lund,*" it says. "*From Mars. I heard about it on the streetcar. I don't know what it is you do. But I thought that somebody might like a story. I've got a book here. It's about a* flea*.*" You sit down on the floor. "*Chapter One,*" says Mirrin.
# The radio {if=peace_tamsin}
"*This is the Kestrel,*" says another one. She's crackling. It's the middle of the night there. "*I'm on watch. I thought I'd do mine with yours. I'll just read you out the clock. It's nineteen minutes past. It's twenty past.*" She doesn't sound very friendly. She stays on until morning.
# The radio {if=peace_hall}
"*I never learned to do anything useful,*" says a very old, grumpy man, who can only be Mr. Hall. "*I can do you the tides.*" And he does. He does you every tide for a year.
# The radio
It goes on all night. It goes from one to the next. There's a woman on Ganymede who reads out the back of a seed packet. There's a class of eight-year-olds, in the Martian morning, doing their seven times table. Somebody's only breathing. Somebody's playing a mouth organ, badly. You don't know who the half of them are. They'd heard that there was a town that couldn't sleep.

There are a hundred and sixty people, on a kitchen floor, in the dark. They're listening to the times table as if it were the word of God. Seven sevens. {pic=radio}
# The radio {if=peace_bryn}
And at five, there's one that isn't like the rest. It's got an engine behind it. "*Enceladus, this is a yellow plane,*" says the radio. "*I've got nine hundredweight of flour, and I can't see a damned thing. You've got no* lamps *on. Will somebody please tell me where the ground is?*"

And you run. You all run. There's three hundred people out on the ice, in their blankets, two of them to a candle, standing in a line.
# Bryn {if=peace_bryn}
She bounces it once.

She gets down, with her goggles up. She looks at the candles. She looks at you, in the apron. She's got flour in her hair.

"I did the math," says Bryn. "You were going to run out on Thursday." And that's all. She goes straight past you, and in at the green door, and you hear her say, "Who's in *charge*?" and you hear Pip say, "Me."
! val('people',3), goto('kitchen3','out'), goal('where')
> The sixth day | The range is lit. It has been lit for four days

// ------------------------------------------------------------ where
@ last kitchen3.pip goal=where
# Pip
She's drawn it up. It's all in columns. She's got one that says BETER, and it's nearly as long as the other ones. She's got a column with DAD at the top. There are thirty-one in that. At the bottom of the page there's an H, by itself, and a question mark.
@ last kitchen3.pip
# Pip
"Sit *down*," says Pip. "You're in the way."
@ last kitchen3.skarn
# Skarn
"Nine sacks," says Skarn. She's got a bandage on every finger. "I've hit *one* person. He asked me to."
@ last kitchen3.ada
# Ada Pell
"They need a *hand*," says Ada. She's as weak as a kitten. She's going round with the cups. She knows every single one of their names. She asks them, and then she says it back, and she doesn't let go until she's sure that she's got it.
@ last kitchen3.whal
# Three whalers
"We're on bowls," says one of them.
@ last kitchen3.chair
# The chair
It's empty. They've started to leave it empty. Nobody's told them to.
@ last kitchen3.stove
# The range
It's going like a train.
@ bump kitchen3.out goal=wait11 once
# The green door
It isn't a knock. It's more of a kick.

It's Captain Marrack. She's got no hat on, and she's soaked to the chest. She's bent double. She's got Hob Tarn over her back, like a sack of coal. He's two hundred and twenty pounds. She's seventy. She has come up ninety-one stairs with him.

"I went down there to kill him," says Captain Marrack. "He was *singing*." She's got no breath at all. "He's not any good to me like this. Where do I put him?"
! flag('hob_here'), val('people',2), goal('sit11'), PUT()
@ last kitchen3.out goal=look11
! goto('low11','up')
@ last kitchen3.out goal=auld11
! goto('locks11','out')
@ last kitchen3.out
# The door
There's somebody bringing in the milk.
@ bump kitchen3.voss goal=where once
# Dr. Voss
She came in on the yellow plane, or else she came on the mail boat. She's been up to her elbows since Tuesday. She's got no right to look as well as she does.

"I've just come from the locks," says Dr. Voss, very low. "The white cutter's there. *She's* there. Auld. She's come for the rest of her papers. She's got four guards, and a package, and she'll be gone by nine. The calf isn't aboard. I looked. But she'd know where it is." She wipes her hands. "If you wanted her, {captain}, that's where she is. I don't suppose that there'll be another time."
# Pip
"It's been five days," says Pip.

She's got down off her box. She's standing there, with the list. She isn't talking to Voss. "You said that nobody does it by themselves," says Pip. "You *said*. And nobody's gone to look for him. I asked Dag, and she said, he'll come back when he's ready." Her face is all pulled out of shape. "My dad never came back when he was *ready*."
# Hob's kitchen
You look round. There's the big pot, and it's just coming to the boil. There are a hundred and sixty people, and it's the sixth night, and nobody's told them yet that it's the sixth night that tricks you.

There's only the one of you. Somebody's got to have it. And whichever way you go, you'll have left the other two.
? Where do you go?
You take off the apron, and you hold it. It's still warm.
- To the locks. End it => chose_auld, anger+1
- To look for Hob => chose_hob, people+3
- Nowhere. He'd say to do breakfast => chose_stay, people+2
! goal('auld11',ifFlag='chose_auld'), goal('look11',ifFlag='chose_hob'), goal('stay11',ifFlag='chose_stay')
> The locks | She will be gone by nine {if=chose_auld}
> The Low Dark | You know where he would go. You went there yourself {if=chose_hob}
> The kitchen | They are waiting, all down the long table {if=chose_stay}
@ last kitchen3.voss
# Dr. Voss
"I'll be here," says Dr. Voss.

// ------- Auld
@ enter locks11 once
# The locks
There she is. She's on the gangway, in the gray coat. She's all by herself up there, looking at the town. She's got a small box of papers. She doesn't look like anything much.
@ bump locks11.cut goal=auld11 once
! fight('Four guards, and they have seen you','trooper','marksman','enforcer','marksman'), heal
# Director Auld
"I did wonder if you'd come," says Vesna Auld.

You've got her by the front of the coat. You've got your fist back. You've thought about it for a year. You've thought about it in such a lot of detail.

She's crying. She doesn't seem to have noticed. It's just running down. "She won't see me," says Vesna Auld. "I went on Sunday. She sent down a *chart*."
# Director Auld
You could do it. There's nobody on the whole quay. She wouldn't even put up her hands.

And it would be just like the other thing. It would be warm, and then it would be over, and you'd look up, and it'd be a quarter past nine.

You let go of her coat.
# Director Auld
"It's at the bottom," says Vesna Auld. "The little one. It sickens if you bring it up. I've got a bell down there, a big one, where we had the first. I go down in the morning." She's smoothing down her lapel. "I only need two more days. I can't stop *now*. You of all people. You must see that. If I stop now, then it was all for-" And she doesn't finish. She goes up the gangway, quite slowly. And you let her, and there's nothing in your hands.

It's ten past nine. You go back. You run.
! goto('kitchen3','out'), goal('wait11'), sound('door'), toast('There is something at the door','It is not quite a knock')
@ last locks11.out
# The way up
You came here to do something.

// ------- stay
@ bump kitchen3.table goal=stay11 once
! STAY()
@ last kitchen3.table2 goal=stay11
! STAY()
@ last kitchen3.table
# A long table
Somebody's carved a seven in it. They've done it a day early.

// ------- look
@ enter low11 once
# The Low Dark
You'd said that you'd never come back down here.

There isn't a sound. They've all gone up. There's only the drip, and your own feet, and ninety-one stairs behind you.
! spawn('gang','Three who did not go up. They think that you have some','brawler','brawler','breaker',allies=[])
@ win low11.gang once
# Three who did not go up
You sit them down, against the wall. You give them your coat, and your scarf, and your gloves. "It's a green door," you tell them. "Say that Pip sent you."
@ last low11.bunk
# A bunk
It's yours. It's still got the dent in it.
@ last low11.tank
# The scraping yard
It's bone dry. There are marks on the rim. They're from a big man's hands, and he'd got bandages on.
@ last low11.up
# Ninety-one stairs
Not without him.
@ bump low11.marrack once
# Captain Marrack
She's sitting on the ground, at the top of the ladder. She's got the lance across her knees. She's got no lamp. She might have been there for a week.

"I came down to kill him," says Captain Marrack.

You don't move.

"I've been here since Thursday," she says. "I got as far as this, and I looked over. And somebody had done it already." She's looking at the hole. "I don't know how to go down there," says Captain Marrack. "And I can't go *home*."
? Captain Marrack
She's seventy years old. She hasn't slept either.
- "Come down with me." => m11_come, people+3
- "Stay there. I might need you to pull." => m11_pull, people+2
# Captain Marrack {if=m11_come}
"No," says Captain Marrack. But she gets up. She puts the lance down. She props it against the wall, very carefully, as though it was somebody else's.
# Captain Marrack {if=m11_pull}
She looks at you. And she nods. She winds the end of the rope round her fist. She does it properly. She's had a good deal of time to think about ropes.
! goal('hobp')
@ last low11.marrack
# Captain Marrack
"Well, go *on*," says Captain Marrack.
@ bump low11.ladder goal=look11
# The ladder
You'll have to get past her first.
@ last low11.ladder
! goto('pit11','out')
@ last pit11.out
# The ladder
You haven't come all this way for that.
@ bump pit11.hob once
# Hob Tarn
He's sitting in the middle of the ring, with his back against a barrel, and his legs straight out. He's got one of his bandages off. There's a bottle. There are five or six. It's not the blue sort. It's the scrapings, and lamp oil, and God knows what.

He's smiling. You've never seen him smile like that. It's as if somebody had ironed him.

"Hello, love," says Hob Tarn. "Is it breakfast?"
# Hob Tarn
Nineteen years, and three months, and eleven days. You know it to the day, because he told you. He'd never told anyone else.

You get down there with him, in the wet. You get hold of his face. It's hot. His eyes are all black. They slide off you, and they come back.

"I couldn't hear them shouting," says Hob. "For once. It's ever so quiet." And it goes. You see it go. It runs out of his face like water out of a sink. And what's left there underneath is just an old man who knows exactly what he's done. "Oh, don't *look* at me," says Hob. "Don't look. Don't tell Pip. Oh, God. Don't tell Pip."
? Hob Tarn
You've been him. You've sat exactly there. What was it that you had wanted somebody to say?
- "What day is it, Hob?" => hob_day, honesty+2, people+4
- "Shove up." Sit down beside him => hob_shove, people+4
- "I don't think I'd have had the sense to fold my coat." => hob_coat, people+4
# Hob Tarn {if=hob_day}
He looks at you. He's asked four hundred people that. He's asked it with a ladle in his hand, in that same flat voice, so that it'd be easy to answer. He's got to have three goes at it.

"One," says Hob.

"That's a good one," you tell him. "That's where I started."
# Hob Tarn {if=hob_shove}
He shoves up. You sit there, the two of you, with your backs against the barrel. It's wet, and it's freezing. You don't say anything for about an hour. He'd done that for you. He had done it for seven nights, and you'd thought that he was only tired.

"It's day one," says Hob, in the end. He's trying it out.
# Hob Tarn {if=hob_coat}
He makes a noise. It starts off as a laugh, and it doesn't stay one. "I didn't want to get it *dirty*," says Hob. "It's a good coat. I thought that somebody could have it."

You hold on to him. He's a very big man. It's like holding on to a house while it's coming down. "It's day one," he says, into your neck.
# Hob Tarn
"She said that she used to send people to me," says Hob.

"I know. I was there."

"I can't get up, {captain}. I'm not being- I just can't *do* it. I did it the once. I haven't got another one in me."

"No," you say. "I don't think anybody has." And you put your shoulder in under his arm. "That's why it's got to be two."
# Captain Marrack
He's two hundred and twenty pounds. You get him as far as the ladder. You get him up three rungs, and your bad arm goes, and you're hanging there, with the whole of him on top of you, and you think, *that's it, then.* And a hand comes down. It's as thin as a bird's foot. It gets him by the collar.

"*Lift*, damn you," says Captain Marrack.
# Captain Marrack
It's ninety-one stairs. She has the one side, and you've got the other. She doesn't speak to him. She never once looks at him. She stops on every landing, because he's got to, and she stands there staring at the wall with his arm round her neck.

On the eightieth, Hob says, "He used to talk about you all the time." He's got his eyes shut. "He said that you could whistle through your fingers."

She doesn't say anything. She shifts her grip. She gets her shoulder further in. {pic=stairs}
! flag('hob_here'), flag('looked_hob'), val('people',4), goto('kitchen3','out'), goal('sit11'), PUT()
@ last pit11.hob
# Hob Tarn
He's heavy. He always was.

// ------- everyone
@ bump kitchen3.chair goal=sit11 once
# Hob, in the chair
You've got a bucket, and a cloth, and the alarm clock out of Pip's bed.

"You haven't got to," says Hob. He's gray. His teeth have started. "I've sat with four hundred. I know how it goes. I could do it by-" And he hears it. He shuts his mouth.

You sit down on the floor, and put your back against his shins.
# Hob, in the chair {if=looked_hob}
"You came down all those stairs," says Hob. He can't get over it. He says it again, about two o'clock, when he doesn't know that he's talking.
# Hob, in the chair {not=looked_hob}
"I heard that Auld was on the quay," says Hob. He isn't complaining. "You'd got the breakfast to do. I'd have said the same. I'd have told you, *don't you come down here.*" He gets that far. "I kept on looking at the ladder, though," says Hob.

There's nothing that you can say to it. You could say that there'd only been the one of you. It'd be true. It's got a *because* in it. "I'm sorry," you tell him. "I ought to have asked somebody else to hold the spoon."
# Pip
There's someone standing there, in an apron that goes twice round. She's got her list.

"Don't," says Hob. He's trying to turn his face into the wall. "Don't let her see."

Pip looks at him. She takes her time about it. She looks at his feet, and his poor hands, and the sick down his front. She's ten. She's seen all of this before. She'd sat there, in the dark, with a tin of water, next to someone who'd told her that it was the last time.
? Pip
She looks up at you. It's the same as that first night. She wants to know which it is.
- "He had some. It's day one." => pip_told, honesty+6, people+4
- "He's not very well." => pip_notwell, honesty-6
# Pip {if=pip_notwell}
"He's had some," says Pip. She's quite calm. "You can *say* it. I'm not a baby."
# Pip
She gets her pencil. She finds the H, at the bottom of the page. She rubs out the question mark with her thumb, and she writes a 1. She does it very neatly. Then she climbs up into the chair, over the top of him, bucket and all. She puts her feet under his arm. She's asleep in about a minute.

Hob doesn't move. He sits there bolt upright, all night long, shaking like a streetcar, trying not to wake her. {pic=dayone}
# Captain Marrack
She hasn't gone. She's over by the range. She's standing there dripping. She's looking at the back of that chair.

"That was for my boy," says Captain Marrack. "I used to see it, through the window. I used to wonder who you'd put it out for." She picks up a spoon. She looks at it. She puts it down a quarter of an inch to the left. "I don't forgive him," says Captain Marrack. "I want that understood."

"Yes, Captain."

"Is there anything needs *peeling*?" says Captain Marrack.
! goal('bell'), val('people',3), sound('win')
> Ten to six | You can hear them going past the window, up the hill
@ bump kitchen3.chair goal=bell
# Hob Tarn
"Go *on*," whispers Hob. "I want to hear it."

// ------------------------------------------------------------ the bell
@ bump kitchen3.out goal=bell
! goto('chapel','out')
@ bump chapel.rope goal=bell once
# The chapel
You'd thought that there'd be you, and Mr. Oake.

They've come up the hill in the dark. They've come in their blankets, and they're standing all the way back to the door, and out of it. There's the big fellow from the hall, and the one he carried. There's Merrow, and the man whose wife was sick, and the wife. There's the schoolmaster. There's three thousand people out there, on the ice, and nobody's saying anything.

"I can't," says Mr. Oake. He's got his hand on the rope. He's crying. "I've just remembered them," he says. "*Alice, and Joe.* I've just this minute- You'll have to do it. I can't see."
# The bell
It's heavier than you'd think. It comes down, and nothing happens, and then it takes you clean off your feet.

*One.* That's for the ones who can't stop shaking.

*Two.* It's in your teeth.

*Three.* You'll think that it's your own idea.

*Four.* That's Ned. There are thirty-one of them. They're under the altar cloth, in two rows. You've washed every one.

*Five.*

*Six.* That's the one that tricks you.
# The bell
You hang there. Your arms have gone. There's a hand comes in over yours, on the rope, and there's another one over that, and then you can't see whose they are. It's all just hands.

*Seven.*

It goes right out across the town, and it goes down through the ice. It doesn't stop for a long time. And when it does, there's nobody cheering. It's only that you can hear three thousand people breathe out.

"Well," says somebody, somewhere. "What's for *breakfast*?" {pic=bell}
! goal('end11'), val('people',5), sound('win')
@ bump town.merrow goal=end11 once
# Merrow
She's out at the very end of the walk, in her shawl. She's as thin as a rail. Her eyes are clear. You don't think you've ever seen what color they were before. "I can hear such a *lot*," says Merrow.

"There's her," she says. She points. There's a long white shape, lying right in against the town, with the others packed in all round her. "She's been calling it for a week. I thought that there was nobody answering." She takes you by the sleeve. "Listen. No. Under that. Listen *down*."
# Merrow
You get down on your knees. You put your ear against the ice.

It's very faint. It's the same note, a good deal higher up. It does it, and then it has to have a rest. It's getting slower.

"It's at the bottom," says Merrow. "It's right down in the Deep. She's got a bell down there, Halcyon has. One of those diving ones, the size of a church. It's nine hundred fathoms. Nobody's been that far. There isn't a boat that could take it." She's holding on to your sleeve. "It'll have to be somebody on a *rope*," says Merrow.
# The sea walk
You've known for a while. You think that you've known since you first went under the ice, and somebody was singing.

You've got to go down there by yourself. There'll be a whole calf's worth of it. It's the purest there ever was. There'll be nobody watching.

And you turn round, to go and tell them. And they've followed you out. They're just standing there, all along the walk, in the whale's light. Somebody's brought the rope.
! act('act12')
@ bump town.merrow goal=end11
# Merrow
"Listen," says Merrow.
''',G11=did,
SERVE=lambda:[game('soup','The long table','Give each of them what they are holding out for. Your hands are shaking.','n=14, shake=8, lines=Three hundred bowls|He cannot hold the spoon. You hold it|She says that it is the best thing she ever ate. It is turnip|Next',at='table'),
 S("Hob's kitchen","Mostly they can't keep it down. You give it to them again.\n\nThere's a sort of way to do it. You'd seen him do it a thousand times. You had never once noticed that it was *work*. You put the spoon in their hand, and your hand round that. You look at their face, and not at the bowl. You say, \"That's it.\" It doesn't matter what you say. You say it three hundred times."),
 S('The third day',"*One,* goes the bell. And it's the next day, and it goes *one, two.* You don't sit down. And on the third day, just as he'd told you, they start wanting to die.\n\nAnd at nine o'clock that night Skarn puts her head in from the yard. \"Lot of people out there,\" says Skarn. \"They've got torches. They've heard that there's a *crate*.\""),
 goal('door11'),goto('street11','door'),
 dict(t='defend',floor='street11',title='Hold the door',text="You know them. That's the worst of it. Use your hands. Don't hurt them any more than you've got to.",guard='step',**{'from':'e1'},waves=[['brawler','brawler'],['brawler','breaker','brawler'],['breaker','brawler','brawler','breaker']],health=200,flag='held_door'),
 S('The step',"They're sitting in the road, holding their heads. One of them's still got a flashlight.\n\n\"I've got a little girl,\" says one. He's just finding out what he's been doing. \"I left her by *herself*.\"\n\nYou put down your hands. They're skinned. You sit down next to him, on the curb. \"Go and get her,\" you say. \"Bring her here. It's pancakes, at seven.\" It isn't. You've got no eggs. You'll think of something."),
 S('The step',"They come in, in the end. They come in by ones and twos, looking at their feet. Skarn holds the door for them. She makes each of them wipe his boots."),
 val('people',3),heal,goal('key'),goto('kitchen2','out'),toast('The fourth night','It is four in the morning')],
STAY=lambda:[game('soup','The sixth night','Keep the bowls moving. Your hands are almost steady now.','n=16, shake=2, lines=That is the one who used to run the school|Seconds|Somebody has made a joke. It is a terrible joke|Seconds',at='table'),
 S("Hob's kitchen","It's the sixth night, and it's just as he'd said. They all feel *fine*. There's color in them. And about half past ten, one after another, they start looking for their boots.\n\n\"I'll only be a minute,\" says the big whaler. \"I'm just going to stretch my legs.\"\n\n\"No you aren't,\" you say. \"Sit down. That's it talking.\" You go and stand in front of the door. You stand there until four. There's a hundred and sixty of them, and not one gets by. You're so tired that you can see through your own hands.\n\nAnd all that while, there's Pip, drying bowls. She's got her back to you. She doesn't say a word."),
 goal('wait11'),sound('door'),toast('There is something at the door','It is not quite a knock')],
PUT=lambda:[S('Hob\'s kitchen',"They all make way. It goes dead quiet, right to the back. There's a hundred and sixty people in there, and he's fed every one of them, and they're looking at him with his mouth open, and his bandages hanging off.\n\nNobody says a word. And the old schoolmaster gets up. He's been flat on his back since Monday. He gets up, and he pulls out a chair. It's the one that nobody ever sits in.\n\n\"There you are, Hob,\" says the schoolmaster. \"We've kept it warm.\""),toast('Hob is in the chair','Sit with him')])
ACT=a
