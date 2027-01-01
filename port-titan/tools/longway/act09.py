from places import *
from act08 import F7
F8=F7+['wim_told','peace_wim','hall_stay','peace_hall','mk_either','tam_kes','peace_tamsin','v_yard','sabe_yes','mir_flea','peace_mirrin','gave_flea','v_row','voss_need','met_boy','boy_door','box_june','peace_voss','voss_proof','v_hospital','ruth_said','told_bryn','peace_bryn','v_lane','ost_kitchen','peace_ost','v_bar','sang_it','peace_sool','told_sool']
a=Act('act9','Act Nine: Brightwater',start=dict(floor='kitchen'),attacks=False,system='sol',bodies=[ENC],begin=dict(flags=F8,values=dict(people=110,honesty=120,anger=1),credits=200,level=8,habit=dict(n=23,day=96)),
  foeLooks=dict(trooper=dict(who='guard',called='An orderly'),marksman=dict(who='guardf',called='An orderly'),enforcer=dict(who='bigguard',called='A large orderly'),**{'captain-martian':dict(who='pike',called='Mr. Pike')}))
a.goal(('plan','Talk to Hob, about Brightwater'),('sail','The Patience is at the locks. Go to Vesta'),('desk9','Go up to the front desk. Look ill'),('tea','Sit down in the sun room. It is time for tea'),('find9','Find Ada Pell, Old Ivo, and anybody else who is awake'),('bed9','Go to your room. Wait until the lamps go round'),
  ('cellar','Get along the corridor to the elevator. Watch out for the lamps'),('ledger9','There is somebody counting, in the records room'),('line','Go down one more floor'),('lis','Lis has followed you'),('up9','Get back up to the sun room'),('open','Open the front doors, and tell them'),('auld9','Director Auld is in the garden'),('boat9','Get them to the boat'),('home9','Take them home. Go up to the square'))
k=kitchen(a);k.at('main',4,2,'hob',who('hob',doing='work'),d=0);k.at('main',10,6,'pip',who('pip',doing='sit'),d=3);k.at('main',9,8,'eat1',body('neptunian','m',4,'cafe',p('terran','f',2),p('jovian','m',1)))
l=locks(a,ships=False);l.at('quay',6,3,'mae',body('neptunian','f',5,'desk',sign='HARBOR',called='The harbor clerk'));l.moor('quay',7,'boat',ship('The Patience',model='raider-neptunian',use='Go aboard'),2)
g=a.floor('garden','Brightwater, Vesta','garden',34,24,height=7);g.room('drive',14,14,7,8,'.').room('lawn',4,5,27,9,'.');g.door(17,22,'boat',way('The landing'));g.start('drive',3,6,0);g.door(17,4,'front',way('The front doors'));g.at('lawn',4,4,'fount',sc('fountain','A fountain. It is warm'));g.at('lawn',20,3,'pair',body('uranian','f',2,'cafe',p('terran','m',7)));g.at('lawn',9,5,'roses',sc('roses','White roses'));g.at('lawn',23,6,'gard',body('jovian','m',1,doing='work'));g.at('lawn',13,6,'auld',mark());g.dress('lawn',sc('tree','A cherry tree, in flower. It is always in flower'),sc('tree','A cherry tree, in flower'),sc('seat','A bench'))
def clin(id,name,**k):
    f=a.floor(id,name,'ward',40,22,height=4.5,**k);f.plan='clin';f.room('lobby',16,15,8,5).room('sun',13,3,14,8).room('hall',2,12,36,2).room('wa',2,3,9,7).room('wb',29,3,9,7).room('room',4,15,6,5).room('store',29,15,8,5)
    f.hall(19,14,2,1);f.hall(19,11,2,1);f.door(6,10,'wad',door('The east wing'));f.hall(6,11,1,1);f.door(33,10,'wbd',door('The west wing'));f.hall(33,11,1,1);f.door(7,14,'roomd',door('Your room'));f.door(32,14,'stored',door('Linen'));f.door(20,20,'out',way('The front doors'));f.start('lobby',4,3,0);return f
c=clin('day9','Brightwater')
c.at('lobby',4,1,'desk',who('vey','desk',sign='WELCOME HOME'),d=2);c.at('sun',6,3,'table',body('terran','f',1,'cafe',p('neptunian','m',2),p('venusian','f',2)));c.n('sun',[2,11],'win',sc('painted','A window. It is painted on'));c.at('sun',10,5,'trolley',sc('foodtable','The tea cart',use='Take your cup'));c.at('sun',3,5,'ada',who('ada',doing='sit'));c.at('sun',12,2,'lis',who('lis',doing='stand'),d=3);c.at('wa',5,3,'ivo',who('ivo',doing='sit'));c.sleepers('wa',[1,3,7],'beds',*(bed(r,'f',n,name='Somebody in bed',use='Look') for r,n in(('terran',2),('venusian',1),('neptunian',5))));c.sleepers('wb',[1,3,7],'bedz',*(bed(r,'f',n,name='Somebody in bed',use='Look') for r,n in(('uranian',2),('terran',4),('jovian',1))));c.at('wb',5,3,'skarn',who('skarn',doing='sit'));c.n('room',1,'bed',sc('bunks','Your bed'));c.w_('room',3,'card',sc('board','THE RULES'));c.s_('store',2,'linen',sc('heap','Sheets',art='white'))
n=clin('night9','Brightwater, at night',dark={});n.n('room',1,'bed',sc('bunks','Your bed'));n.e('hall',0,'lift',sc('lift','The staff elevator',use='Go down'));n.at('sun',6,3,'sleep',body('terran','f',1,doing='sit'));[n.sleepers(w,[1,3,7],k,*(bed(r,'f',i,d,name='Somebody in bed',use='Look') for r,i,d in l)) for w,k,l in(('wa','beds',(('terran',2,'sleep'),('venusian',1,'sleep'),('neptunian',5,'curl'))),('wb','bedz',(('uranian',2,'sleep'),('terran',4,'curl'),('jovian',1,'sleep'))))];n.s_('store',2,'linen',sc('heap','Sheets',art='white'))
for i,(x,b) in enumerate(((12,[4,0,1]),(16,[4,1,2]),(22,[4,2,3]),(27,[4,0,1]))):
    for z in(0,1):n.at('hall',x-2,z,'light%d'%i,dict(kind='mark',look='scenery',place='light',beat=b,name="An orderly's lamp"))
r=ice(a,'records','Records',34,20,dict(land=(2,8,4,5),stack=(8,4,10,12),desk=(21,5,9,8)),[(6,10,2,1),(18,9,3,1),(25,13,1,4),(25,16,4,1)],('land',1,2,1),view='archive',height=4,dark={});r.w_('land',2,'up',sc('lift','The elevator',use='Go up'));r.at('desk',4,3,'ledger',who('ledger',doing='work'),d=2);r.door(29,16,'down',way('A stair, going down'));r.n('stack',[1,2,6,7],'sh',sc('shelves','Files. Blue ones'));r.at('stack',4,6,'g1',foes('Two who watch the files','trooper','marksman','enforcer'));r.n('desk',[1,7],'sh2',sc('shelves','Files. These ones are gray'))
b=ice(a,'line9','The floor under that',44,22,dict(land=(2,9,5,5),hall=(9,4,18,14),cold=(31,6,9,9)),[(7,11,2,1),(27,10,4,1)],('land',1,2,1),view='mine',height=7);b.w_('land',2,'up',sc('steps','The stairs',use='Go up'));b.at('hall',4,4,'w1',body('terran','m',2,doing='work'));b.at('hall',7,4,'w2',body('jovian','f',2,doing='work'));b.at('hall',10,4,'w3',body('neptunian','m',2,doing='work'));b.at('hall',13,4,'w4',body('martian','f',1,doing='work'));b.at('hall',5,10,'belt',sc('drive','The bottling line'));b.at('hall',12,10,'belt2',sc('engine','The press'));b.at('cold',4,3,'tank',sc('tank','A glass tank, as long as a streetcar',use='Look'));b.at('cold',2,6,'lism',who('lis'),d=1);b.n('cold',7,'papers',sc('desk','A desk, with a lamp on it',use='Read'));b.at('hall',9,8,'g2',mark())
q=a.floor('dock9','The landing','garden',30,18,fps=True,height=7,tough=.8);q.room('dock',3,4,23,10,'.');q.start('dock',11,7,0);boat(q,11,4,'boatg','The Patience','raider-neptunian');q.at('dock',2,1,'e1',mark());q.at('dock',20,1,'e1');q.at('dock',5,4,'c1',sc('rocks','A rockery'));q.at('dock',17,4,'c2',sc('rocks','A rockery'))
t=town(a,'peg merrow',queue=4,sign='NO. 2. NO. 2. NO. 2');t.at('square',2,6,'nan',who('nan','cafe'));t.n('low',18,'pell',who('cor','shop',sign='OPEN'));t.at('low',16,1,'wim',who('wim'),d=1);t.at('square',11,5,'ivo2',who('ivo'),d=3);t.at('square',12,2,'skarn2',who('skarn',doing='sit'))
FOUND=lambda:[val('chores',1),goal('bed9',ifValue={'chores':'three'}),toast('That is three of them','Go to your room, and wait for dark',ifValue={'chores':'three'})]
a.script(r'''
@ start
! goal('plan')
# Hob's kitchen
It's two in the morning. There's a map of Vesta on the long table, held down by the salt.

"They only take you if you're bad," you say. "So I'll be bad. I know how it goes. I could do it in my sleep."

Nobody laughs. You hadn't thought that they would.
@ last kitchen.out
! goto('locks','out')
@ last locks.out
! goto('kitchen','out')
@ last kitchen.pip
# Pip
"Don't drink anything," says Pip. "I mean it. Dad used to say he'd only had *tea*."
@ last kitchen.eat1
# The long table
"My brother went," says the whaler. "He wrote before he went in. He said that there was a *cherry tree*."
@ last kitchen.chair
# The chair
It's got your sweater on the back of it. You hadn't noticed when that had started.
@ bump kitchen.hob goal=plan once
# Hob Tarn
"I'm not coming," says Hob. He says it to the sink.

It's the first time that he's ever said no to you. He's got his back turned. He's scrubbing the big pan, and it's clean.

"I'd like you to think that it was because of the soup," says Hob.
? Hob Tarn
His left hand's shaking. He's put the scrubber down, so that you won't hear it.
- "Is it bad, just now?" => hob_bad, honesty+4, people+2
- "Somebody's got to do breakfast." => hob_bfast
- "What is it about that place?" => hob_place
# Hob Tarn {if=hob_bad}
"It's autumn," says Hob. "It's always bad in the autumn." He dries his hands. "It goes off," he says. You'd like to remember, later on, that you asked him. You asked, and he said it, and you were looking at a map.
# Hob Tarn {if=hob_bfast}
"That's it," says Hob. He's grateful. He's so grateful that you ought to have stopped, and looked at him.
# Hob Tarn {if=hob_place}
"It's *nice*," says Hob. "That's what it is. If it was horrible I'd come with you like a shot."
# Hob Tarn
He makes you up a packet. It's bread, and an onion. "You eat that," says Hob. "And you don't eat anything else. You've to be sat here by Sunday."
! goal('sail')
@ last kitchen.hob
# Hob Tarn
"Sunday," says Hob.
@ last locks.mae
# The harbor clerk
"It's got a lovely brochure," says the harbor clerk. She's knitted you a pair of socks. They've got a pocket in. "For your *bits*," she says.
@ bump locks.boat goal=sail once
# Vesta
{{crew} will go in through the laundry. You'll go in by the front.|There's only you. You'll go in by the front.} You haven't slept for two days, to get the eyes right. You've put soap in them. You've got your old shirt on, out of the bottom of the bag. And you'd been so afraid that you wouldn't be able to do it.

It's like putting on a slipper.
! goto('garden','boat'), goal('desk9')
@ last locks.boat
# The Patience
She leaks a bit less.

// ------------------------------------------------------------ the garden
@ enter garden once
# Brightwater
It's a garden.

There's a glass sky over it, painted blue, with a little warm wind. There's birdsong. There are people on the lawn, in white pajamas, walking about with their arms linked, and they all look up, and smile at you. They're *pleased*. It smells of cut grass. And something in the middle of your chest lies down, and puts its head on its paws.

Nobody told you that you'd want to stay.
@ last garden.fount
# A fountain
A dozen gold fish are going round in it. You watch them. They don't ever come up to the edge.
@ last garden.pair
# Two patients
"It's my eighty-eighth day," says the old man.

"He's always on his eighty-eighth day," says the woman fondly.
@ last garden.roses
# Roses
You look at the stems. Somebody's taken all the thorns off.
@ last garden.gard
# A gardener
He's raking the gravel. He rakes it up to the wall, and he turns, and he rakes it back.
@ bump garden.boat goal=desk9
# The landing
You've only just come.
@ last garden.boat
# The landing
Not by yourself.
@ last garden.front goal=desk9
! goto('day9','out')
@ last garden.front
! goto('day9','out')
@ last day9.out
# The front doors
"It's a bit fresh out there, for the first week," says somebody, and there's a hand on your elbow.
@ bump day9.desk goal=desk9 once
# Dr. Vey
She's young, and she's got a beautiful voice. She's already come round the desk. She's got both of your hands. "There you are," says Dr. Vey, as though you'd been expected for years. "You've had *such* a long way to come. You don't have to do anything else, now. You can put it all down."
? Dr. Vey
You start to shake. You'd been going to do that. You'd practiced. This isn't the one that you practiced.
- "I can't do it any more." => vey_cant
- "I've got a friend in here. Ada Pell." => vey_ada
- "What do you do to people?" => vey_what
# Dr. Vey {if=vey_cant}
"No," says Dr. Vey. "Nobody can." And for a moment you're not acting at all. You're so tired. You could just lie down on that floor.
# Dr. Vey {if=vey_ada}
"Oh, we don't use those, here," says Dr. Vey. "People find that it's such a relief."
# Dr. Vey {if=vey_what}
"We don't *do* anything to anybody," says Dr. Vey. "It's all quite voluntary. I'm a great believer in an open door."
# Dr. Vey
They take your boots, and your shirt. They take the onion. They write something on a white band, and they fasten it round your wrist. It's a number. It's two hundred and nine.

"You're just in time for tea," says Dr. Vey.
! goal('tea'), flag('inside')
@ last day9.desk
# Dr. Vey
"Are we settling in, Two-oh-nine?" says Dr. Vey.

// ------------------------------------------------------------ tea
@ last day9.win
# A window
It's painted on. There's a real crack, in the painted glass.
@ last day9.card
# The rules
THERE ARE NO RULES AT BRIGHTWATER. And underneath, in smaller letters, there's a list.
@ last day9.bed
# Your bed
It's been turned down. There's a flower on the pillow.
@ last day9.linen
# Linen
Sheets. There's a boot sticking out. It waggles at you.
@ last day9.table goal=tea
# Three patients
They move up, to make a place. "It's *lovely* today," says one of them. "It's Darjeeling."
@ last day9.table
# Three patients
"Ninety days!" says the girl. "And then you can go home. I can't wait." You ask her when she came. She thinks. She has to count it in winters.
@ bump day9.trolley goal=tea once
# Tea
It's a very thin cup, with a gold rim. Everybody's got the one. There's an orderly standing by the cart, with his hands behind his back. He's only watching the way that you'd watch a kettle.

You lift it up. And the hair stands up, all along your arms. It's faint. It's under the bergamot. You could be a mile off, and blind, and you'd know it.

It's singing.
# Tea
*They take ninety days to get you off it.*

They've got two hundred people in here, drinking it out of bone china.

It's only the one cup. It's weak. You'd have to, wouldn't you? Or else he'd know. Nobody could say that it was your *fault*. That's what's so wonderful about it. It's been made so easy. Nobody in the world could ever blame you.
? Tea
He's still watching. He's got a small polite frown.
- Drink it => drank_tea
- Knock it over => spilt_tea, people+1
- Hold it in your mouth, and go and be sick in the roses => held_tea, honesty+2
! habit(take=True,ifFlag='drank_tea'), flag('slipped',ifFlag='drank_tea')
# Tea {if=drank_tea}
It goes down like a hand stroking a cat.

You've got ninety-six days, and then you've got one. And you sit there, in the painted sunshine, with your legs out. You think, *that's a shame,* and it floats off. It's a good ten minutes before you can remember what you came for. That's what frightens you. You'd remembered that you had come for something, and you *didn't mind.*
# Tea {if=spilt_tea}
"*Whoopsie*," says the orderly. And everybody laughs, very kindly. He goes to get a cloth. By the time he's back, there's another cup in front of you, and it's empty, and the fern next to you has got a remarkable smile on its face.
# Tea {if=held_tea}
You count to forty, with it lying there on your tongue. It's talking to you the entire time. You get to the roses at a walk. You have to hold on to the wall afterward. You wipe your tongue with a leaf, and then with your sleeve, and then with the dirt.
! goal('find9'), flag('had_tea'), val('chores',0,how='set')
> They cannot all be asleep | Look in on the two wings
@ last day9.trolley
# The tea cart
"Seconds?" says the orderly.

// ------------------------------------------------------------ who is here
@ bump day9.ada goal=find9 not=f_ada
# Ada Pell
She's put on weight. Her hair's been done. She's sewing beads on to something, and she gives you a great big beautiful smile. "Hello!" says Ada. "I know you! You did the stove!"

She says it as if you'd been the one who mended it.
# Ada Pell
"Wim sends his love," you say. "He's thirteen."

"Oh, *bless* him," says Ada Pell. She threads another bead. You wait. She's frowning a little. "Is he the one with the cap?" says Ada.
# Ada Pell
And then something comes up, from a long way down. You can see it. It's like a face at the bottom of a well. She's got hold of your sleeve. "I can't find the *end*," says Ada Pell. Her lips hardly move. "I keep looking for the end of it, and there's always another-"

"Everything all right, One-eighty?" says the orderly.

"It's beads!" says Ada.
! flag('f_ada'), FOUND()
@ early day9.ada goal=desk9|tea
# A woman, sewing
She's got her head down. She's sewing beads on to something, and humming. There's an orderly at your elbow already. "All in good time," says the orderly.
@ last day9.ada
# Ada Pell
"Is he the one with the cap?" says Ada.
@ bump day9.ivo goal=find9 not=f_ivo
# Old Ivo
He's in a chair by the bed, with a rug on. Somebody's brushed his beard. He's moving his hand, in the air, above his knees. He picks something up. He puts it down two squares along.

"Nan says that it's your move," you tell him.

"Who?" says Old Ivo.
# Old Ivo
He isn't smiling, like the others. He's worried. He's looking at the place where the board isn't. "I had him," says Old Ivo. "I had him in four. There was somebody across from me. Is he coming back? I'd not like him to think that I'd gone."
! flag('f_ivo'), FOUND()
@ early day9.ivo goal=desk9|tea
# An old man, in a chair
He's got a rug over his knees. He's moving one hand about, in the air, above it. He doesn't look up.
@ last day9.ivo
# Old Ivo
"In four," says Old Ivo.
@ bump day9.skarn goal=find9 not=f_skarn
# Skarn
There's one in the west wing who's tied. It's with a very soft scarf. They've put a sock under it.

She's got a tooth gone. She's half the size. She looks at you out of one eye, and there's somebody at home in there. There's somebody at home with a poker in her hand.

"How's the *back*?" says Skarn.
# Skarn {if=spared_skarn}
"They came down for the bad ones," says Skarn. "They had a cart. They said, it's all free. I thought, well, she let me go the once. I thought, I'll use it." She spits. "I've been spitting that out since March. In the plants, and in my bed. I bit one of them." She shuts her eyes. "I've never had so long off it in my *life*," says Skarn. "I've got so many *teeth* hurting."
# Skarn {if=sold_skarn}
"They had me off that mine ship in a week," says Skarn. "They said, here's a bad one, let's have her for the brochure." She spits. "I've been spitting that out since March. In the plants, and in my bed. I bit one of them." She shuts her eyes. "I've never had so long off it in my *life*," says Skarn. "I ought to send you flowers."
# Skarn
"You want to go down," she says. "Everybody goes up to the desk, on the ninetieth day, and has a cake. And then they go down in the elevator. It's the end of the corridor. I've been counting. It's a hundred and sixty, since March." She opens the eye. "It never comes back up with anybody in it," says Skarn.
! flag('f_skarn'), FOUND()
@ early day9.skarn goal=desk9|tea
# The west wing
There's somebody in there, with her face to the wall. "We don't disturb *that* one," says the orderly. He turns you round by the shoulders, ever so gently.
@ last day9.skarn
# Skarn
"Don't undo it," says Skarn. "They check. You come back for me. You *come back* for me, you hear?"
@ last day9.lis
# Lis
She's a nurse, or else she's a patient. She's got a nurse's watch, and a white band. She's about twenty-four, and she's Saturnian, with a long pale face. She's been watching you the whole time.

"You didn't swallow," says Lis.

You don't say anything.

"I won't tell them," she says. She seems to be surprised at herself. "I used to do that. When I was fifteen. I used to put it in the *piano*."
@ last day9.beds
# Somebody in bed
She's smiling. You say good morning. She smiles. You take hold of her hand, and it's quite warm, and it doesn't take hold of yours.
@ last day9.bedz
# Somebody in bed
She's smiling. You say good morning. She smiles. You take hold of her hand, and it's quite warm, and it doesn't take hold of yours.
@ bump day9.bed goal=bed9 once
# Night
They come round at nine, and put the sun out.

There's a cup by the bed. It's got a little saucer on the top, to keep it warm. You pour it in your shoe, and you lie down on your face, and smile. That's what they look for, with the flashlight. They look to see if you're smiling.
! goto('night9','bed'), goal('cellar')
@ last night9.bed
# Your bed
You could just lie down. It's been turned down for you.
@ last night9.beds
# Somebody in bed
She's asleep, and she's still smiling. They've folded her hands for her.
@ last night9.bedz
# Somebody in bed
She's asleep, and she's still smiling. They've folded her hands for her.
@ last night9.out
# The front doors
You try the handle, only to see. It turns. It isn't locked. There's a whole night out there. There are two hundred people in here, and it's never once been locked.
@ last night9.sleep
# A girl in a chair
"Is it ninety?" she says, in her sleep.
'''+''.join(r'''
@ step night9.light%d
# An orderly
"Two-oh-*nine*," says the orderly. He isn't mad. They're never mad. "Did we have a bad dream?" He walks you back to your room, with an arm round you. He tucks you in. He waits, until you've finished your milk.

You're sick in the sink for some time.
! goto('night9','bed')'''%i for i in range(4))+r'''
@ bump night9.lift goal=cellar once
! goto('records','up'), goal('ledger9')
# The elevator
It smells of cake.
@ last night9.lift
! goto('records','up')

// ------------------------------------------------------------ Ledger
@ last records.up
# The elevator
You aren't done.
@ last records.sh
# Blue files
They go by number. Each one's got a photograph, pinned on the front. They're all smiling. You look for the last page, in a few of them. It always says the same: *Discharged. Well.*
@ last records.sh2
# Gray files
They're the same numbers. It's the same faces. They go on for a good deal longer.
@ win records.g1 once
# Two who watch the files
You lay them out in a row, and put a blanket on them. One of them has a white band round his wrist, under the cuff. He's number thirty-one.
@ bump records.ledger goal=ledger9 once
# Ledger
He's at a high desk, in the dark, writing with a pen that isn't there. He's got much fainter. You can see the shelves through him.

"Two hundred and nine," says Ledger. And then he puts down the pen. "{captain}," says Ledger. "Ninety-six days. I am *so* glad."
# Ledger
"They put me down here in the spring," he says. "I'd started to say it out loud. I would be in the middle of a meeting, and it would come out. *Mrs. Hall, Kelp Street, forty-one doses, died.* I couldn't help it. It made people uncomfortable." He folds his hands. They go through each other. "Nobody's ever asked me," says Ledger. "I've got the whole of it. I've got every drop, and who sold it, and who to. I'm not able to offer. It's how I'm made. Somebody's got to *ask*."
? Ledger
He's holding on to the edge of the desk. He's been waiting for nineteen years.
- "What do you count, Ledger?" => asked9
- "Tell me all of it." => asked9
# Ledger
"Thank you," says Ledger. He's got no breath, and he lets it out.

"Nine hundred and four thousand, two hundred and sixty doses," says Ledger. "Eleven thousand, one hundred and nineteen people. Three hundred and eleven of them are dead. I have all of their names. I say them over, in the evenings, so that somebody has." He looks at you. "Teo Lund, two thousand and six. And one," says Ledger. "You are {taken 475}, Captain. I was with you for every one of them. I didn't like to say."
# Ledger
"It's all one company," he says. "Brightwater. Halcyon. It's the same bank. It's the same *teapot*. She sells it to them up there, and when they can't pay any more, they come here to be cured. And we give them their tea." He turns over a page that isn't there. "Two thousand, one hundred and forty admitted. I'm often asked for the number who got well. I've got it here. I've looked at it, and looked at it. I thought there must be a smudge."

"What is it?" you ask him.

"It's none," says Ledger. {pic=ledger}
# Ledger
"They don't *know*," says Ledger. "Dr. Vey believes in it. She thinks they go home. She bakes the cake." He's got up. He comes round the desk. It's the first time that you've seen him without one. He's got no feet to speak of. "I signed every line of that," says Ledger. "I've such a beautiful hand. I'd like to come with you, if I may. I'd like to say it to somebody who can write it down."
! flag('has_ledger'), val('people',3), goal('line')
@ last records.ledger
# Ledger
"Down the stair," says Ledger. "I've never been. I only ever did the figures."
@ bump records.down goal=line
! goto('line9','up')
@ last records.down
# A stair
You can hear something. It's a sort of clinking.

// ------------------------------------------------------------ the line
@ enter line9 once
# The floor under that
It's a factory.

They're standing at a long belt, in their white pajamas, filling bottles. There are about a hundred and fifty of them. They've got paper hats on. NO. 2, it says on the crates. There's no guard. There isn't a lock on the door. At the end of the shift a girl comes round, with a tray, and they each put out their tongue.

*Discharged. Well.*
'''+''.join('''
@ last line9.w%d
# %s
%s'''%(i,a_,b_) for i,a_,b_ in((1,'Number sixty-two','"I\'m just finishing this box," says the man. "Then I\'m off home." He\'s got gray in his beard. You look at the floor where he\'s standing. His feet have worn two places in it.'),(2,'Number fourteen','"The door\'s *open*," you tell her. You\'re whispering. "You could just go."\n\n"I know," says the woman. She\'s being patient with you. "It\'s only that I\'ve got to be here at six."'),(3,'Number one-oh-five','It\'s the whaler\'s brother. He\'s got the same ears. "There\'s a cherry tree," he says.'),(4,'Number thirty','She doesn\'t look up. She puts in the cork. She puts in the cork.')))+r'''
@ last line9.belt
# The belt
It never stops. It goes at the speed of somebody walking who doesn't want to get there.
@ last line9.belt2
# The press
It's been washed down. There's gold in the drain.
@ last line9.up
! goto('records','down')
@ bump line9.tank goal=line once
# A glass tank
It's in a cold room, by itself. It's as long as a streetcar. You think that it's empty.

And you put your lamp up to the glass.
# A glass tank
It's a calf.

It can't have been more than a week old. It's the size of a rowing boat. Its eyes are shut. It's got fourteen little lamps down each side, and they've been taken out. It's been done very neatly. There's a card, on a string, round its tail. *No. 11.*

There are ten more cards on the hook.
# A desk
There's a page on the desk, in a fine slanting hand.

*The mother makes it for the newborn, and for no other reason. It's very rich for the first nine days. She gives a little less each day, and by the ninetieth day none at all, and the calf does not appear to suffer. We have not understood how. N.B. The others stay close throughout.*

And at the bottom, underlined: *The adult oil is only what is left over. We have been selling the dregs.*
# A desk
You read it twice. You read the one line again.

*A little less each day. The others stay close.*

It isn't for you. It was never for anybody like you. It's for somebody who's just been born, at the bottom of the sea, and who's afraid of the dark. {pic=calf}
! goal('lis')
@ last line9.tank
# A glass tank
You put your hand on the glass. It's the same size as its eye.
@ last line9.papers
# A desk
*We have been selling the dregs.*
@ last line9.lism goal=line
# Lis
She's standing in the door of the cold room. She's in her nightgown. She's got her arms wrapped round herself.

"I've never been down here," says Lis.
@ bump line9.lism goal=lis once
# Lis
"She told me that they went *home*," says Lis. "I do the cards. I write, *Well done, from all of us.* I do a little drawing." She's looking back at the long room, and all the paper hats. She's gone a terrible color. "I've done nineteen hundred."
# Lis
"She built it for me," says Lis. "I was fifteen. I'd hurt my knee. I was going to be a dancer. She owned a *shipping* company. And I couldn't come off it, and I couldn't, and she took me to everyone. And then she said, well, if nobody can cure it then I will. She's spent nine years. She's spent everything. And it cost such a lot of money, you see, and there was only the one thing that she had to sell."

She laughs. It's a dreadful little noise. "I'm number one," says Lis. She shows you her wrist.
? Lis
"She comes every Sunday," says Lis. "She holds my hand. She says, we're nearly there."
- "You could come with us." => lis_come, people+4
- "Does she know that you know?" => lis_know
- "Lis. How much do you have?" => lis_much, honesty+3
# Lis {if=lis_come}
"And do what?" says Lis.

"Breakfast," you say.
# Lis {if=lis_know}
"I think that she's the last one who doesn't," says Lis.
# Lis {if=lis_much}
"Less," says Lis. She drops her voice, as if it were a swear word. "I've been doing it by myself. I pour a bit out. I've been doing it since I was twenty. I'm down to a thimble. I never told her. I thought that it would hurt her feelings."
# Lis
She takes a key from round her neck. It's a big one. It's for the sun. "If you put them *all* on," says Lis, "it's very bright. It wakes people up. She doesn't let us use it." She puts it in your hand. "I'll get Dr. Vey," she says. "I want her to see the hats."
! flag('lis_ally'), goal('up9'), sound('alarm'), fight('The night shift','trooper','marksman','trooper','enforcer','marksman',at='g2',allies=['ledger'])
# The line
The belt's stopped. It's Ledger. He's put his arm into the works, right up to the shoulder, and he's looking at it in mild surprise. And a hundred and fifty people are standing there, each of them with a cork in their hand, and for the first time in years they've nothing to do with it.

"Mrs. Agnes Pry," says Ledger. He's reading it off the air. "Number fourteen. From Callisto. You've two sons. Mr. Daniel Oake. You were a *bell-ringer*."

You leave him to it. He's got all of them by heart.
> Go up | You have the key to the sun
@ last line9.lism
# Lis
She's holding Dr. Vey up. Dr. Vey has seen the hats.
@ bump line9.up goal=up9
! goto('records','down')
@ bump records.up goal=up9
! goto('day9','desk'), goal('open')
# The lobby
It's ten to five in the morning. You find the box behind the desk. You put in the key, and you turn it, all the way round.
> The sun comes up | All of it, at once

// ------------------------------------------------------------ open doors
@ bump day9.out goal=open once
# The front doors
They've come out of the wings, in their nightclothes. They've got their hands up over their eyes. There's no birdsong. Somebody's turned it off. It's got a hum, and you can hear the pipes.

You open both the doors, and you put a chair against each one. And you get up on the desk.
? The front doors
You spoke very well, in your day. There are two hundred people looking up at you.
- "I'm a drunk in a nightshirt, and that tea's got Hush in it." => sp_tea, honesty+4
- "Nobody here ever got well. It isn't your fault." => sp_none, honesty+4
- "It's going to hurt. I can't make it not. There's soup." => sp_soup, people+3
# The front doors
Nobody moves.

You can hear it go across the room. It's as though you'd told them it was raining. And then a man in the front puts up his hand.

"What time's breakfast?" says the man. He means here.
# The front doors
You'd thought that they'd all come.

You had got it all worked out. You'd open the doors, and there'd be the light, and they'd see it. And they look at the doors. And they look at the cold, coming in over the mat. And one after another they turn round, quite politely, and they go and sit down in the sun room, and they wait for the cart.
# Old Ivo
Eleven.

There's Ada Pell, holding on to the wall, with a string of beads round her neck that's as long as a street. There's the bell-ringer, and the whaler's brother. There's a girl of twenty, who's shaking so much that she can't do up her shoes. Skarn has somebody over each shoulder. And there's Old Ivo, in his slippers, last of all. "I've left a game on," says Old Ivo.

There are two hundred and nine, and eleven of them come. You count. You count again.

"That's a lot," says Skarn. She isn't joking. "That's a hell of a lot. I've never seen *one*."
! goal('auld9'), flag('got_eleven'), val('people',3), goto('garden','front')
@ last day9.out goal=auld9
! goto('garden','front')
@ step garden.auld goal=auld9 once
# Director Auld
She's on the lawn, in her gray coat. She's come straight from the boat. She's got a small package under her arm, with a ribbon on. It's Sunday.

Mr. Pike's behind her, and about a dozen in white. He's holding his hat.

"Good morning, Captain," says Vesna Auld. "You're looking well."
# Director Auld
"I've read the gray files," you say.

"Yes," says Vesna Auld. "I wrote them." She's looking over your shoulder, at the doors. "I don't believe you've understood what it is you're taking those people out to. They'll scream for a week. A third of them will be dead by the spring. In there, they were warm. They'd got a tree. They never harmed anybody. I've never buried *one* of them, Captain. I've let them sleep." She isn't angry. She's asking you. "What have you got that's so much better?"
? Director Auld
It's a fair question. You think about it. It's raining, in Underlight, and your back hurts, and Teo's dead.
- "It hurts. And it's mine." => au_mine, honesty+3
- "Onions." => au_onions, people+2
- "Ask your daughter." => au_lis
# Director Auld {if=au_mine}
"How very *sad*," says Vesna Auld. She means it.
# Director Auld {if=au_onions}
For the first time since you've known her, she doesn't know what to say.
# Director Auld {if=au_lis}
Something goes across her face, very fast, like a bird going across a window.
# Lis
"Mother," says Lis.

She's come out on the step, with no shoes on. She has somebody's paper hat in her hand.

They look at each other. It's a long lawn. Vesna Auld's still holding the package. And you see her understand it. It doesn't take her very long. She was always quick with figures. She's doing them all over again, from the top, right back to a girl with a hurt knee. You see her get to the bottom, and look at what it comes to.
# Director Auld
And she puts it away.

You've seen that before. You've done it. You've stood in front of the thing, with the whole of it in your hands, and folded it up small, and put it in your pocket. "You're over-tired, darling," says Vesna Auld. "We're nearly there. There's a new one. There's one more, and it's *pure*. She had it nine days ago, the white one. I only need nine days."

"You'll have it by Friday," she says. "I promise." And she nods to Mr. Pike.
! heal, fight('Mr. Pike, and a dozen in white','captain-martian','trooper','trooper','marksman','enforcer',allies=['ledger']), heal
# Mr. Pike
"I don't think that I'll get up," says Mr. Pike. He's lying on his back, in the white roses. He's feeling his ribs. "I've been thinking that I might hand in my notice." He looks at the glass sky. "Two of mine were in that school," says Mr. Pike. "I did tell you that. I've kept telling people. I think I was hoping that somebody would *hit* me."
! goal('boat9'), flag('pike_quits')
> The landing | They are coming round by the wall. Get to the boat
@ bump garden.boat goal=boat9 once
! goto('dock9'), dict(t='defend',floor='dock9',title='Hold the landing',text='It takes eleven people a long time to get into a small boat. Some of them have never done it awake.',guard='boatg',**{'from':'e1'},waves=[['trooper','trooper'],['trooper','marksman','trooper'],['enforcer','marksman','trooper']],health=160,flag='held_dock')
# The Patience
She wasn't made for it. There's eleven, and there's you{, and {crew},|,} and a Holo who keeps on apologizing for taking up space. She's so low in the water that you've got to sit on your hands. Ada Pell has started to shake.

"Is it far?" says the girl who couldn't do her shoes up.

"It's about a week," you tell her.
# Lis
Lis hasn't got in. She's on the landing, with her arms round herself.

"I've got to stay," says Lis. "There's a hundred and ninety-eight of them. Somebody's got to do the pouring out." She's so frightened that her teeth are knocking. "A little less each day," says Lis. "And the others stay close. I can do *that*. I've got lovely handwriting. I'll make a chart."
! val('people',2), goto('town','d_locks'), goal('home9')

// ------------------------------------------------------------ home
@ enter town once
# Underlight
You bring them up the ramp, holding hands, like a school. They've all got blankets on. People have come out on their steps. It's very quiet. You can hear beads.
@ last town.d_locks
# The locks
You've only just come from there.
@ last town.peg
# Peg Ottery
She doesn't say anything. She's come out from behind the counter. She's going down the line, putting a hot pie into every single pair of hands.
@ last town.merrow
# Merrow
"Seven," says Merrow. "There's a thing, though. The white one's stopped singing. I've not heard that in nineteen years. I think that she's got something to be quiet *about*."
@ last town.skarn2
# Skarn
"Where's this *kitchen*?" says Skarn.
@ bump town.nan goal=home9 once
# Nan
She's got the board out. She's had it out every day. She sees him, over the heads, in his slippers, and she gets up. She smooths down the front of her dress.

He looks at her. He's very polite. "Good morning," says Old Ivo. He doesn't know who she is.
# Nan
You see it go in. She's a tiny thing. She sways.

And she sits back down. She folds her hands. "It's your move," says Nan.

He looks at the board. He looks at it for a long time. His hand comes up, and it's shaking, and it stops over one piece, and it goes along to another. He picks it up. He puts it down two squares along.

"In four," says Old Ivo. He looks up at her, and he frowns. "You've moved my *bishop*," he says. "It's checkers, woman. We haven't *got* a bishop."

"No," says Nan. She's crying so much that she can't see. "I wanted to see if you'd notice." {pic=draughts}
! flag('ivo_home'), flag('two_home',ifFlag='ada_home')
@ last town.nan
# Nan and Old Ivo
"In *three*," says Nan.
@ last town.ivo2
# Old Ivo
He's holding his slippers in his hand.
@ bump town.wim goal=home9 once
# Wim Pell
He's on the step of the shop. He's got his arms full. He sees her, and he doesn't put anything down. He's thirteen. He's not going to run.

"Is he the one with the cap?" says Ada Pell, in your ear. She's holding on to you with both hands. She's gray, and she's pouring with sweat.

"That's him," you tell her.
# Ada Pell
She walks over by herself. It's about forty feet. She's got the beads dragging after her. She gets right up in front of him, and she looks at him, and she puts out one finger. She does up his top button. It wasn't undone.

"You've *grown*," says Ada. "Who said that you could do that?"

And there's cans everywhere. There's cans rolling all the way down the street.
# Cor Pell
Cor's come out. He's shaved. He's standing in the door with a potato in his hand, and his mouth's working.

He looks at you across the two of them. He thinks about it. He's a slow man, Cor. And he nods. It's just the once.
! flag('ada_home'), val('people',4)
@ last town.wim
# Wim Pell
"She's got to have *breakfast*," says Wim. "That's how you do it. I've read it up."
@ last town.pell
# Cor Pell
"She'll have that window cleaned," says Cor Pell.
@ bump town.d_kitchen goal=home9 if=ada_home
# Hob's kitchen
It's Sunday, and it's ten past nine. Hob's in the door, with a towel over his shoulder. He counts them, over your head. You see his lips going.

"Eleven," says Hob. His voice has cracked down the middle. "You brought me eleven? I've only got eight *chairs*."
# Hob Tarn
He gets them in. He gets them all sat down. He's pouring tea, and it's only tea. And you're just going to sit down yourself, when there's a shadow in the door, in a long coat.

"The ice is out," says Captain Marrack. "She's come up to the Deep Ledge. She's got something with her. She isn't moving." Her face is like a lamp that's been turned up too high. "You gave me your word," says Captain Marrack.
# Hob Tarn
There's a cup on its side. It's Hob's. The tea's going all across the table. He hasn't noticed. He's looking at her, and she's looking at him, and there's nineteen years of something between them, and neither of them says a word.

"When?" you ask her.

"Now," says Captain Marrack.
! act('act10')
@ last town.d_kitchen
# Hob's kitchen
You can see him in there, putting bowls out. There are some people to see home first. There's a boy on the low street.
''')
streets(a,{},town='town')
ACT=a
