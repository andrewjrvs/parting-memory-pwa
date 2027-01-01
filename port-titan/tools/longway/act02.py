from places import *
a=Act('act2','Act Two: The Good Season',start=dict(floor='flat'),attacks=False,system='sol',bodies=[ENC],begin=dict(flags=['hush','metteo','stay1','told_ask','saidready','pickcards','lied_sool','saved_merrow','saved_rill','saved_school'],values=dict(people=24,honesty=46),credits=150,level=4,habit=dict(n=3,day=0)),
  foeLooks=dict(brawler=man('terran','m',2,'A docker'),breaker=man('jovian','m',2,'A large docker'),trooper=dict(who='raider'),marksman=dict(who='raiderw'),enforcer=dict(who='raiderf'),**{'captain-neptunian':dict(who='skarn')}))
a.goal(('clinic','Dr. Sool wants to look at you. Go to the clinic'),('auld','Director Auld has asked to see you, at Halcyon House'),('hire','The whalers sail at four. Go to the locks'),('deck','Talk to Captain Marrack, in the bow'),('board','Raiders! Clear the deck'),('bow','Go back to the bow'),
  ('bryn','Find Bryn. You said that you would meet her. The harbor clerk may know where'),('escort','Fly the oil up to Saturn. Bryn is on the Wren, at the locks'),('wheel','Go forward to the wheel'),('ragged','Halcyon wants the raiders gone. Take the boat from the locks'),('camp','Clear out the raiders'),('skarn','Find Skarn'),
  ('button','Hob is having some sort of evening. Go to the kitchen'),('speech','They are lighting a lamp for Elke. Go to the chapel'),('home','Go home'))
STREET=dict(d_flats='flat',d_clinic='clinic',d_office='office',d_kitchen='kitchen',d_hall='hall',d_chapel='chapel',d_locks='locks')
fl=flat(a);fl.at('room',5,2,'bottle',sc('bottle','The bottle',use='Look at it'));fl.w_('room',3,'cards',sc('board','Letters, and a drawing of you holding up the sea',art='letters'))
t=town(a,'peg ned ivo merrow ada wim',queue=4,sign='FEEL LIKE YOURSELF AGAIN');t.at('square',12,5,'teo',who('teo','talk',p('jovian','m',1)))
cl=clinic(a);cl.at('office',3,1,'sool',who('sool',only=dict(ifNot='lampnight')),d=2);dispensary(cl,crate('A wooden box, packed with straw',potions=3))
of=office(a);of.at('room',4,1,'auld',who('auld'),d=2);of.at('books',6,2,'ledger',who('ledger',doing='work'),d=2)
k=kitchen(a);k.at('main',4,2,'hob',who('hob',doing='work'),d=0);k.at('main',9,6,'party',body('jovian','f',4,'cafe',p('neptunian','m',2),p('terran','f',2)));k.at('main',5,7,'eat1',body('uranian','m',1,'cafe',p('terran','m',2),p('jovian','m',1)));k.at('main',11,8,'brynk',who('bryn',doing='sit',only=dict(ifGoal='bryn')),d=3)
DO=dict(only=dict(ifGoal=['button','speech','home']));k.at('main',5,2,'jar',sc('bottle','A jam jar, with buttons in it',art='buttons',**DO),d=2);k.at('main',7,2,'cake',sc('cake',"A cake. Dag made it, and nobody has had any",**DO),d=2)
for i,(r,x) in enumerate((('main',6),('main',7),('main',8))):k.n(r,x,'chains%d'%i,sc('paperchain','Paper chains',**DO))
h=hall(a);h.at('main',3,10,'dag',who('dag','longtable','rill'))
ch=chapel(a);ch.at('nave',8,4,'osk',who('osk'),d=3);ch.at('nave',4,8,'crowd',body('neptunian','f',1,'talk',p('terran','m',1),p('jovian','f',2)));ch.at('nave',10,10,'crowd2',body('uranian','f',5,'talk',p('neptunian','m',2)));ch.at('nave',3,5,'soolc',who('sool',only=dict(ifGoal=['speech','home'])),d=1);ch.at('nave',6,4,'lamp',sc('lamp','A lamp, not lit yet. It is very small',art='out',then=dict(ifFlag='elke_lit',art='lit',name='A very small lamp. You lit it')))
l=locks(a);l.at('quay',6,3,'mae',body('neptunian','f',5,'desk',sign='HARBOR',called='The harbor clerk'));l.moor('quay',12,'boat',ship('The Resolute',model='corvette'),2);l.moor('quay',18,'skiff',sc('rowboat','The harbor boat, with a can of fuel on the seat'));l.e('pump',1,'medk',med());l.dress('quay',sc('barrels','Full barrels. They glow a little, round the lids',art='full'),sc('barrels','Full barrels. They glow a little, round the lids',art='full'))
d=deck(a,'whaler','The Resolute');d.at('bow',5,2,'marrack',who('marrack',doing='point'),d=1);d.at('bow',2,1,'gun',sc('lance','The lance. It is longer than you are'));d.at('waist',2,2,'dagw',who('dag'));d.at('waist',9,7,'rillw',who('rill',doing='carry'));d.at('stern',4,2,'brynw',who('bryn',doing='stand'))
d.at('waist',5,4,'b1',mark());d.at('waist',10,2,'b2',mark())
w=wren(a,'wrend','The Wren, going up',whales=SEA[:1],outside=dict(ICE,passing=dict(kind='ice',speed=-2.2)));w.at('bridge',2,1,'bryn',who('bryn','helm'),d=3);w.n('hold',[1,2],'barrels',sc('barrels','Oil. Forty barrels. It is like having the sun in the hold',art='full'));w.s_('hold',0,'barrels')
c=ice(a,'ragged','The Ragged Ice',46,26,dict(mouth=(2,11,6,5),first=(11,9,9,9),store=(12,2,7,5),sick=(23,15,10,8),second=(23,4,10,8),end=(36,7,8,10)),[(8,13,3,1),(15,7,1,2),(20,13,3,1),(21,10,2,1),(21,10,1,4),(27,12,1,3),(33,8,3,1),(33,18,1,1)],('mouth',1,2,1),attacks=False)
c.at('first',5,4,'g1',foes('Raiders at the first fire','trooper','marksman','trooper','enforcer'));c.at('second',6,4,'g2',foes('The ones who can still stand','enforcer','trooper','marksman','trooper'));c.at('first',2,2,'fire',sc('fire','A fire, made of oars'));c.at('end',2,4,'g3',foes('Skarn, and whoever is left','captain-neptunian','trooper','enforcer','marksman',boss=True));c.at('end',5,4,'skarn',who('skarn',doing='sit',only=dict(ifGoal='skarn')),d=3)
c.n('store',[1,2,4],'loot',sc('barrels','Empty barrels. They have been scraped out with spoons'));c.at('store',5,3,'box',crate('A tin box',potions=2,credits=40));c.sleepers('sick',[1,2,8],'bed',*(bed(r,'m',n,'curl',use='Look') for r,n in(('jovian',5),('neptunian',4),('terran',2))));c.at('sick',5,4,'child',body('neptunian','f',1,doing='sit'));c.n('end',6,'wall',sc('board','Names, scratched in the ice, with a line through most of them',art='names'))
count=lambda:None
a.script(r'''
@ start
! card('Five weeks later.',button='Get up'), goal('clinic')
# Your room
You wake up before the bell, and there it is, like a hand on the back of your neck: the morning. You lie and enjoy it.

Nothing hurts. Nothing has hurt for five weeks. {captain}, who held up the sea. They've named a pie after you.

@ bump flat.cards
# The wall
"DEAR CAPTIN," says the one in green crayon. "THANK YOU FOR HOLDING UP THE ROOF. I AM NOT DEAD. YOUR FREIND."

There are nineteen of them. You've turned one corner of the last one down, and then flattened it again, several times.

@ bump flat.bottle
# The bottle
Two in the morning now, and two at night. Nobody said so. It's only that one had started to feel like a sentence with the end missing.

There's enough for nine days. You didn't count them. You just happen to know.

@ bump flat.bed goal=home once
# Your bed
You lie down in your good boots.

Four hundred people stood up for you tonight. You made a man weep on your collar for joy. You were wonderful. Everybody said so.

There's a little noise, somewhere near the window. It's the faucet. It's only the faucet. It gets to the end of the first verse, and it takes a breath.
? The bottle
There's enough for nine days. You do the sum again, and there's enough for four.
- Take three => three1
- Take three, and turn the faucet off => three2
! habit(take=True), sound('heal')
# The Quiet
It takes a little longer than it used to. You lie there and wait for it, like somebody at a station. You catch yourself being angry with it for being late.

Then the light goes across the ceiling, and it comes, and you forget that you were ever anything but this.

*Once the season's over,* you think. It's a good sentence. It's got even more room in it than the last one.
! act('act3')

@ last flat.bed
# Your bed
It's made. You don't remember making it. It's a small thing.

// ------------------------------------------------------------ the town
@ bump town.peg once
# Peg Ottery
"Captain's Pie!" says Peg Ottery. "It's eel, with a roof on. Get it? It's holding up the-" She waves a spoon. "Well, I thought that it was funny. On the house. You've gone thin."
@ last town.peg
# Peg Ottery
"You have gone thin, you know," says Peg. "I'm not being nosy. I sell food to people. It's how I look at them."
@ bump town.ned once
# Ned, from Halcyon
There's a line at the white stall now. It's a cheerful line. They know each other's names.

"Captain!" says Ned. "You don't wait in line. Good heavens." He has one wrapped for you already, in blue paper, with a ribbon. "With the Director's compliments. We've sold four times as much since we put your picture up. People see you, and they think, well, if *that's* what it does."
@ last town.ned
# Ned, from Halcyon
"We do a smaller bottle as well," says Ned to the woman in front. "For children. It's for teething."
@ last town.queue
# The line
"I only get it for my mother," says the man at the front.

"So do I," says the woman behind him. "My mother's dead," she adds, after a bit, "but she did use to like it."
@ last town.ivo
# Old Ivo and Nan
"Did you hear about the Halls, on Kelp Street?" says Nan. She moves a piece. "Sold the stove."

"What do they want to sell a stove for?" says Old Ivo.

They both look over at the white stall. Then they both look at the board.
@ last town.merrow not=hunted
# Merrow
"Thirty-seven," says Merrow.

It was forty-one, in the autumn. You say so.

"It was," says Merrow.
@ last town.merrow if=hunted
# Merrow
"Thirty-six," says Merrow.

It was forty-one, in the autumn. You say so.

"It was," says Merrow.
@ last town.ada
# Ada Pell
"Cor's ever so much better," says Ada Pell. "He slept right through Tuesday." There's less on the shelves than there was. She has a little blue bottle next to the till, behind the string, where you can't see it unless you know what you're looking for. You know what you're looking for. "I have one on a Sunday," she says. "Just to keep him company."
@ last town.wim
# Wim Pell
"I've got my own round now," says Wim. He shows you. It's a list of doors, in careful capitals. "I take it round to the ones who can't get out. Mr. Ned gives me a penny a bottle." He's twelve. He's got a new cap. "I'm saving up for Mom's stove."
@ bump town.teo once
# Teo Lund
"The very person," says Teo. "Lend me fifty. I'm going home, and it's for the ticket."

You've got it in your hand before he's finished. You'd have given him the hand. That's how it is, these days: you love everybody, and it's no trouble at all.

"You're a prince," says Teo. "I've had a letter from Mirrin. She gave the last one a seven." He pats all of his pockets for it, and he can't find it, and something goes across the back of his face and is gone. "Seven!" he says.
! pay(-50,'Lent to Teo Lund, for a ticket home'), flag('lent_teo')
@ bump town.teo goal=button
# Teo Lund
"Hob's thing? No, no. I'm a bit under the weather," says Teo. He isn't looking at you. "He's all right, Hob. He's just got a way of looking at you as if you were a clock."
@ last town.teo
# Teo Lund
"Spring!" says Teo. "I've as good as packed." He hasn't got a coat on. It's nine below. He hasn't noticed, and it's only when you walk away that you notice that you haven't either.

// ------------------------------------------------------------ the clinic
@ bump clinic.sool goal=clinic once
# Dr. Sool
He listens to your back for a long time. He taps it. He has you touch your toes.

"Well, that's that," says Dr. Sool. "You've mended. I'd say that you mended two weeks ago, to be quite honest. I've never seen a better one." He's pleased. He's put on a clean collar for this. He's been looking forward to giving somebody good news. "So we'll start bringing you down. One a day. Then a half. You won't even-"

"It still hurts," you say.
# Dr. Sool
You didn't decide to say it. It was simply there, like a foot put out to stop a door.

"Does it?" says Dr. Sool. He takes his glasses off. "Where?"
? Dr. Sool
He's asking because he wants to know. He'll believe whatever you tell him. That's the awful thing about him.
- "Low down. On the left." => hurts1, honesty-6
- "It comes and goes." => hurts1, honesty-6
- "Only at night." => hurts1, honesty-6
# Dr. Sool
"Of course," he says. "Of course. Two days under the ice. I shouldn't be rushing you." He's already writing it out. He writes *60*, and he looks at it, and he looks at you, and he makes the 6 into an 8.

"I wanted to ask you for something," says Dr. Sool. He caps his pen. He takes the cap off again. "It's Elke's birthday, on the thirtieth. She'd have been seven. They want to put up a lamp. I can't-" He stops. "I'm not any good at speaking. I thought that it might come well from you. You were the last one down there."
? Dr. Sool {not=will_speak}
In his top pocket, folded very small, there's something red.
- "I'd be honored." => will_speak
- "I don't think that I'm the right person." => wont_speak
# Dr. Sool {if=wont_speak}
"You're the only person," says Dr. Sool. He puts a hand on your arm. "Just say what it was like."
> Eighty drops | On the left. Only at night
# Dr. Sool
"And Director Auld was asking for you," he says. "She'd like you to come by. I told her that you weren't to lift anything."
! goal('auld'), give('Dr. Sool',potions=1)
@ last clinic.sool
# Dr. Sool
"Anything new?" says Dr. Sool. "Anything at all. I'd rather be bothered."
@ last clinic.med
# The bandage cart
Bandages, tape, a card with a whale on it. There's a small glass bottle at the back, and you've looked at how full it is before you've thought about looking.
@ last clinic.glass
# The dispensary
Small blue glasses, in rows. They ring very faintly, all together, when somebody walks past.
@ last clinic.brown
# The dispensary
Cough mixture. Iodine. Something for warts. There's dust on all of them, and it's quite thick. Nobody seems to ask for anything else, these days.
@ last clinic.book
# The doctor's notebook
He writes everything down. He's got very small, worried handwriting. There aren't any names, only numbers.

*Number 9. Week one. Two drops, and he sleeps. It is like watching a man put down a piano.*

*Week six. The same two drops, and he tells me that they've worn off by supper. Four.*

*Week ten. Eight. It doesn't make him sleep any more. It only seems to make him as he was before he had any.*
# The doctor's notebook
*Number 14 tried to leave it off, and was ill. A chill, and a running nose. Aching legs. Couldn't sit, couldn't lie down. Very low. On the third day I gave her two drops, and she was perfectly well in ten minutes. She cried, and kissed my hand.*

*So she did still need it.*

He's put a line under that. And then, at some other time, and in a different ink, he's put a question mark.
@ last clinic.slips
# A cabinet of little drawers
Bandages. Corn plasters. And the bottom one's full of slips of paper, in a nurse's round hand.

*Dropped it on the stairs. Given another. Dropped it in the street. Given another. The cat knocked it over. Given another.* There must be sixty of them. You know some of the names.

The last one isn't a slip, it's a note. *Doctor,* it says. *Why does nobody ever bring in any glass?*
@ last clinic.leaflet
# Hush: some questions answered
It's very nicely printed. There's a picture of a woman asleep.

*Will I need more, as time goes on? Everybody is different. Your doctor will be glad to raise the dose.*

*Will I find it hard to stop? Not at all. A few patients feel unwell, two or three days after stopping. This is only the old complaint, coming back. Go on with the drops, and it will pass.*
# Hush: some questions answered
You read that bit again. It's so sensible.

You had a running nose on Tuesday. You'd been late with the morning one. You'd thought that it was a cold.

// ------------------------------------------------------------ Halcyon House
@ enter office once
# Halcyon House
It's warm. It's the only place in Underlight that is. There's a carpet, and it swallows your boots. Nobody in here talks above a murmur, and somewhere, somebody is playing a cello very well.
@ bump office.auld goal=auld once
# Director Auld
"Do sit down, {captain}," says Vesna Auld. There's only the one chair. She stands. "I'm going to be dull, and talk about money."

She writes a number on a card, and turns it round with one finger. You look at it. {{crew} will want to see that.|You'd have to read it twice, if you hadn't already.} It's more than the Wren has made since you bought her.
# Director Auld
"Somebody is robbing my whalers," she says. "You'll have met them. They take the oil, and people who need it go without. I can't bear that. I get letters." She opens a drawer, and it's true. There are hundreds. "There's a miner on Io who slept through the night, for the first time in eleven years. She's put in a pressed flower."

"I'd like you to sail with them. That's all. I'd like you to be standing there."
? Director Auld
"And of course you'd never have to think about your own supply," says Vesna Auld. She says it exactly as she'd say that there was parking.
- "When do they sail?" => took_job
- "What does it do to the whales?" => asked_whales
# Director Auld {if=asked_whales}
"They don't feel it," says Vesna Auld. "They're full of the stuff. I can't think of a kinder way to go."

She waits, politely, to see whether there's anything else. There had been. It's gone.
# Director Auld
"Four o'clock," she says. "Captain Marrack won't be glad to see you. I shouldn't take it to heart. She isn't glad."
! goal('hire'), pay(300,'Halcyon. An advance')
@ last office.auld
# Director Auld
"Is there anything that you need?" says Vesna Auld. She means it. She's always meant it. That's what nobody ever believes, afterward.
@ last office.desk
# The front desk
"You've got a lovely color," says the girl at the desk. "I wish that I had your skin. Is it the drops?"
@ bump office.ledger once
# Ledger
There's a Holo in the back room, at a high desk, writing with a pen that isn't there. He flickers at the edges, like a lamp that somebody ought to see to.

"{captain}," says Ledger, without looking up. "{Taken 128}."
? Ledger
"I keep the accounts," he says. "I don't forget. It's not a talent. It's only how I'm made."
- "{Taken 128} what?" => asked_ledger
- "I don't know what you're talking about." => notasked
# Ledger {if=asked_ledger}
"I'm not supposed to say, unless a person asks," says Ledger. He looks up. He has a nice, worn, clerkish face. "A person's never asked before." He waits. He's so plainly hoping that you'll go on.

You had been about to. But somebody laughs, out in the lobby, and you remember that you're wanted somewhere.
# Ledger {if=notasked}
"No," says Ledger. "They don't." He goes back to his column.
@ last office.ledger
# Ledger
"{Taken 128}," says Ledger. He had it ready before you'd got through the door. It isn't a reproach. He says it the way that you'd tell somebody the time.

// ------------------------------------------------------------ the whale
@ bump locks.mae once
# The harbor clerk
"One night, was it?" says the harbor clerk. She's finished the hat. She's started on a very small jacket.
@ last locks.mae goal=bryn
# The harbor clerk
"If it's your Bryn that you're after, she's at Hob's," says the harbor clerk. She doesn't look up from her knitting. "She's got a lot of papers with her. She's been there since ten."
@ last locks.mae
# The harbor clerk
"The *Resolute*'s the one with the teeth on it," she says. "You'll smell her."
@ bump locks.boat goal=hire once
# The Resolute
She's seventy feet of black iron, and somebody has nailed a row of teeth along the rail. Captain Marrack is standing at the top of the plank in her long coat.

"Halcyon's sent me a mascot," says Captain Marrack.

She looks into your eyes. She isn't being friendly; she's looking at how wide they are. Whatever she was going to say next, she doesn't. She spits over the side.

"Bryn can come," she says. "You stand where I can see you."
! goal('deck'), goto('whaler')
@ last locks.boat
# The Resolute
They're hosing her down. What's going over the side is still glowing.
@ bump whaler.brynw goal=deck
# Bryn
"I've never been this far down," says Bryn. She's holding on to the rail. Her nose is running with the cold, and she looks completely happy. "Rill says that if you're lucky you can hear them breathe. And Captain, I did the math for the landing! For the exam! You said that you'd look at them tonight. You will, won't you? You said."

You did say. You've got no idea when.
@ last whaler.brynw
# Bryn
She's put her hood up. She's looking at the deck, and she doesn't say anything.
@ last whaler.dagw
# Dag
"Keep off the line," says Dag. "When it runs, it runs. That's what had my leg. I said cheerio to it, and it was over the side before I'd got to the *o*."
@ last whaler.rillw
# Rill
"I don't like the ones who've got a little one with them," says Rill. "You're not supposed to take those. It's the law. Was. They changed it in the spring."
@ last whaler.helm
# The wheel
It's iron, and worn to silver where two hands go. Somebody's cut a name in it, low down, with a penknife: ANDERS, AGED 7.
@ last whaler.gun
# The lance
"It's quick," Dag told you. She didn't say what it was quicker than.
@ bump whaler.marrack goal=deck once
# Captain Marrack
"There," says Captain Marrack.

It takes you a while to see that it isn't the sea floor. It's coming up. It comes up like a street at night seen from the air, one lamp after the other, gold, all the way along. It rolls a little. An eye as big as a plate goes by, and looks at each one of you, in turn.

"She's only curious," says Bryn. "Oh, look at her. She's only come to see who we are."

"Yes," says Captain Marrack. "That's how you get them." And she puts her hand up.
! sound('alarm')
# Dag
And something hits the side, hard, from behind.

"Raiders!" shouts Dag. "They've let us do the finding for them, the clever beggars!"
> Hush | It is there, if you want it. You want it
! goal('board'), spawn('b1','Raiders over the rail','trooper','enforcer','trooper','marksman',allies=['dag']), spawn('b2','Two more, and their big friend','trooper','marksman','enforcer',allies=['rill'])
@ win whaler.b1 not=deckb once
! flag('decka')
> That was easy | There are still some by the bow
@ win whaler.b2 not=decka once
! flag('deckb')
> That was easy | There are still some amidships
@ win whaler.b1 if=deckb once
! sound('win'), goal('bow')
> The deck is yours | You are not even out of breath
@ win whaler.b2 if=decka once
! sound('win'), goal('bow')
> The deck is yours | You are not even out of breath
@ bump whaler.marrack goal=bow once
# Captain Marrack
The line has already gone out. You missed it, while you were dancing. Captain Marrack has one boot on the rail, and she's leaning back on the rope with her whole weight, and she's counting under her breath.

It's not quick.
# The bow
What you remember, afterward, is that she doesn't fight. You'd expected a fight. She turns on her side, and looks for who did it. And then her lamps start to go out.

They don't go all together. They go one at a time, from the tail, like somebody walking through a house and turning off the lights. Each time that one goes there's a sound. It's the note that you heard the first night, through the floor of the Wren. It gets shorter.

There are fourteen lamps to a side. It takes an hour. {pic=lastlamp}
# Bryn
Bryn has her hands over her ears. She's crying without making any noise, with her mouth open, like a small child. "Make them stop," she says to you. "You can make them stop. You're *you*."
? Bryn
You look at the whale. You look for the feeling. You know exactly where it should be, and what size. It's like putting your hand into your pocket for your keys.
- "It doesn't feel anything, Bryn." => whale1, honesty-3
- Put your arm round her => whale2
- "It's nearly over." => whale3
# Bryn {if=whale1}
"*You* don't," says Bryn.

She's sorry at once. She says that she's sorry. She says it all the way home.
# Bryn {if=whale2}
She lets you. Then she goes stiff, and she leans back, and she looks up at you. "Your heart's going so slowly," says Bryn.
# Bryn {if=whale3}
"You're *smiling*," says Bryn.

You put your hand up to your face, and she's right.
# Captain Marrack
"That's a hundred and ten barrels," says Captain Marrack. She wipes her hands. She's looking over the side, at the dark where there used to be a street. You'd say that she hated it, if you were feeling anything. "I've done that three hundred and six times," she says. "And I have done it every single time without a drop of that muck in me. I want you to think about that, mascot. I want you to think about which one of us is the monster."
! val('people',-2), goto('locks'), pay(400,'Halcyon. Escort, one voyage'), flag('hunted'), goal('bryn')
# The locks
You were going to meet Bryn somewhere. After. She'd said where. You stand on the quay, for a while, with four hundred credits in your pocket, and wait to remember.
@ last whaler.marrack
# Captain Marrack
"Stand where I can see you," says Captain Marrack.

// ------------------------------------------------------------ Bryn waits
@ last locks.wren
# The Wren
There's a whale painted on her side, now, properly, in yellow. Under it, it says HOME OF THE CAPTAIN WHO HELD UP THE SEA. You wonder who did it. Then you remember that you stood here and watched them.
@ bump kitchen.brynk goal=bryn once
# Bryn
She's at the end of the long table, with a cold bowl, and eleven sheets of paper squared up in front of her. The candle's burned down to the saucer. Hob is stacking the benches round her, very quietly.

"It's fine," says Bryn. "It's only ten past one. I had some soup."
# Bryn
You sit. You take the first sheet. It's good. She's drawn a small Wren in the margin, coming in to land, with a smile on it. You read it from the top, and you get as far as the third line, and then you read the third line, and then you read the third line.
? Bryn
"Is it all right?" says Bryn. "You've gone quiet. Is it the burn? I wasn't sure about the burn."
- "It's perfect. I've checked it all." => sums_lied, honesty-6
- "I'm tired. Tomorrow. I promise." => sums_tomorrow, honesty-2
- "I can't read it, Bryn. I can't make it stay still." => sums_true, honesty+6, people+2
# Bryn {if=sums_lied}
"All of it?" says Bryn. She looks at the sheets. There are ten of them that you haven't turned over. She looks at them for quite a long time.

"Great," says Bryn. "Thanks. That's great."
# Bryn {if=sums_tomorrow}
"Tomorrow," says Bryn. She squares up the papers again, though they were square. "You said that yesterday," she says. She isn't mad. She's just checking, in case it was her who'd got it wrong.
# Bryn {if=sums_true}
Bryn doesn't know what to do with that. She's nineteen. She looks at you as though you had taken off your hat, and there'd been no top to your head.

"You should sleep," she says at last. "I'll read them to you. In the morning. I don't mind."
# Hob Tarn
Hob has stopped, with a bench under each arm. He doesn't say anything. He looks at you, as he looked at you over the onion. Then he puts the benches down, and turns out the lamp at the far end, and then the next.

Two lamps, and you have to go outside and stand in the street for a bit.
! goal('escort')
> The next day | The oil goes up to Saturn. Bryn is on the Wren, at the locks

// ------------------------------------------------------------ the escort
@ bump locks.wren goal=escort once
# The Wren
Forty barrels for the Halcyon store on Saturn, and no cruiser to spare for it. Bryn has the engine warm already. She's had it warm since six. It's nine.

"There you are!" says Bryn.
! goto('wrend'), goal('wheel')
# The hold
It comes up through the deck, all that light. It makes everybody look well. You sit down on the top step for a moment, just to take the weight off.
@ last wrend.barrels
# The cargo
You put your palm flat on a lid. It's warm. If you keep still you can feel it hum. There's enough in here for everybody on Saturn to have one good night.

There are forty barrels, and who'd ever count.
@ last wrend.glass
# The window
Ice, going past the other way.
@ last wrend.radio
# The radio
"...to the left, love. No. Oh, that's very good," says the radio. "Is that the young lady? That's very good indeed."
@ bump wrend.bryn goal=wheel once
# Bryn
"So you're going to do the climb," says Bryn, "and then I'm going to do the landing, and you're going to sit there, and not say a word, unless I'm about to kill us. That's what we said. I've been up since four."
# Bryn
You take the wheel.

It's a nice, slow, dark climb. There's nothing to look at. The hum comes up through the soles of your feet...
# Bryn
"CAPTAIN," says Bryn.

There are stars. There weren't any stars. There's Saturn, enormous, and the wrong way up. There's a voice on the radio, saying the same thing, over and over. And there's a ragged black boat across your bow, near enough to read the rust.

Your hands are on the wheel. They've been on it the whole time.
! sound('alarm'), dict(t='shipfight',ship='raider-neptunian',title='The Hungry Gull',mend=True)
# Bryn
"You were asleep," says Bryn.
? Bryn
"Your eyes were open," she says. She's gone the color of candle wax. "I kept talking to you. You said *mm*. I thought that you were mad at me. I thought that I'd done something. And then we were *out*, and nobody was-" She stops.
- "I was thinking." => slept_lied, honesty-6
- "It's been a long week. It won't happen again." => slept_promised
- "Don't tell the others." => slept_secret, honesty-4
# Bryn {if=slept_lied}
"Right," says Bryn. "What about?"

You haven't got anything. You look at each other. She looks away first, to be kind.
# Bryn {if=slept_promised}
"Okay," says Bryn. She nods, hard. She wants so much for that to be the end of it. "Okay. No, it has. It's been a really long week."
# Bryn {if=slept_secret}
"I won't," says Bryn. She says it straight away. It's only afterward that you see her work out what she's promised.
# Bryn
She does the landing by herself. It's a beautiful landing. It's the best that you've ever seen anybody do, at nineteen, with her hands shaking.

You tell her so, a few days later. She says, "You were asleep for that one, too."
! val('people',-3), goto('locks'), pay(350,'Halcyon. Forty barrels to Saturn, less one'), goal('ragged')
> The Constance | She is stuck under the shelf, and somebody in her is knocking

// ------------------------------------------------------------ the raiders
@ bump locks.skiff goal=ragged once
# The harbor boat
"They're in the Ragged Ice," says Rill. He's rowing. "It's all old workings, out there. Nobody lives there. Nobody *could*."

He rows for a while.

"I was at school with Skarn," says Rill. "She was hall monitor."
! goto('ragged'), goal('camp')
@ last locks.skiff
# The harbor boat
It's tied up with a very sad knot. That'll be Rill.
@ enter ragged once
# The Ragged Ice
It's as if somebody had chewed it. The roof's so low that you have to duck, and there's a smell of wet wool and lamp oil, and under that, something else.

You know what the something else is. You noticed it before you noticed the cold.
> Hush | You had two, in the boat. It was a long way
@ last ragged.fire
# The fire
They're burning their oars. You don't do that if you're planning to go anywhere.
@ last ragged.loot
# Empty barrels
Somebody has been at the insides with a spoon. When there was nothing left for the spoon, somebody used their nails.
@ last ragged.wall
# The wall
Names. Forty or so, in rows, like a class register. There are lines through most of them. At the bottom it says *TOMAS. 9 DAYS!!* in big proud letters, and there's a line through that, too.
@ win ragged.g1 once
# The first fire
It's like hitting washing. They're so light. You step over one of them, and he's got his coat on over his bare skin, and he's sweating. It's nine below. He looks straight up past you, and his teeth are going like a sewing machine.

"Have you got any?" he says. "I don't mind. You can hit me again. Have you got any on you?"
@ bump ragged.child once
# A girl with a bucket
She's about ten. She's holding a bucket for a man in a bunk, and she's very matter-of-fact about it.

"They're not raiders," she tells you. "They're just sick. They worked on the boats, and they had the drops for their hands. And then the drops got expensive." She rinses the cloth. "They only go out when it gets to the screaming," she says. "You get used to it. I do my math."
? A girl with a bucket
"Are you sick?" says the girl. She's looking at your hands.
- "No." => girl_no, honesty-3
- "I hurt my back." => girl_back
- Put your hands in your pockets => girl_hide
# A girl with a bucket
"Mm," says the girl. She's a professional. She goes back to her math.
@ last ragged.child
# A girl with a bucket
"Seven eights," says the girl.
@ last ragged.bed
# A bunk
There's a whaler in it, as big as Dag, curled up as small as a cat. Someone's tied his wrists to the frame with a scarf. It's a soft scarf. They've put a sock under it, so that it won't rub.
@ win ragged.g2 once
# The second fire
One of them is still trying to get up. She's got a boathook, and she's holding it by the wrong end.

You're humming. It's the one about the eel. You've no idea how long you've been doing it.
@ win ragged.g3 once
! goal('skarn')
> Skarn | She has sat down. She is waiting for you
@ bump ragged.skarn goal=skarn once
# Skarn
She's sitting against the wall with her legs straight out in front of her, like somebody on a beach. You've broken something in her side. She's holding it in with one hand, and with the other she's feeling about in the front of her coat.

"Peace," says Skarn. "Don't get excited. It's only breakfast."
# Skarn
It's a little blue glass. There's about a third of a drop in it. She looks at it, and she looks at you, and then she holds it out.

"Go on," says Skarn. "You've been looking at it since you came in."
? Skarn
There are nineteen people lying on the ice behind you. And what you're thinking about is a third of a drop.
- Take it => took_third, people-2
- "I've got my own." => own_third
- "I don't need it." => need_third, honesty-5
# Skarn {if=took_third}
She laughs until her side stops her. "*There* it is," says Skarn. "Oh, that's made my day, that has. Captain."
# Skarn {if=own_third}
"'Course you have," says Skarn. She tips it back herself, and she shuts her eyes, and for a moment you can see the hall monitor. "They gave me mine in ribbon, too," she says. "First year's always ribbon."
# Skarn {if=need_third}
"No," says Skarn. "I never did either." She tips it back herself, and licks the glass.
# Skarn
"I was mate on the *Gull*," says Skarn. "Fourteen years. I had a house. I'd a *piano*." She's getting slower. "I did my shoulder, so they gave me something for my shoulder. Just till it mended. I used to lie there thinking, I hope that it never does."

She opens one eye. "How's the back?" says Skarn.
? Skarn
Halcyon wants them brought in. There's a cell, and a ship to the mines on Io. Nobody would be unkind about it. Nobody ever is.
- "Take your people, and go. I never found you." => spared_skarn, people+4
- "You're coming with me." => sold_skarn, people-5
# Skarn {if=spared_skarn}
"Go where?" says Skarn. But she gets up, along the wall, an inch at a time.

At the turn of the tunnel, she looks back. "I'll keep you a bunk," she says.
# Skarn {if=sold_skarn}
"Good," says Skarn. "There's a doctor on the ship." She lets you tie her hands. She doesn't seem to mind it. "I'll keep you a bunk," she says.

The girl walks at the end of the line, with her bucket. She doesn't look at you once.
! pay(500,'Halcyon. The Ragged Ice, cleared'), goto('locks'), goal('button')
# The locks
Nobody in town asks what it was like. They clap. You've started to notice that they always clap at the same place.

Dag catches you on the quay. "Hob's having a party," she says. "Well. A Hob sort of do. He's been sober nineteen years tonight. He said that I wasn't to make a fuss, so I've baked."

// ------------------------------------------------------------ nineteen buttons
@ bump kitchen.hob goal=button once
# Hob Tarn
It isn't much of a do. There are paper chains. There's a cake, and Dag baked it, so nobody's had any. There are forty people or so, trying not to look as if it mattered, which is how he asked them to look.

Hob has a jam jar on the counter. It's got buttons in it.
# Hob Tarn
"One a year," says Hob, when somebody shouts for a speech. He's gone red to the ears. "I haven't got a speech. There's nineteen in there, with tonight's. They're all off the same coat." He turns the jar round. "It was a good coat," he says. "I sold everything else. I sold the man's *boots*. I don't know why I never sold the coat."

It's very quiet.

"It wasn't my coat," says Hob.
# Hob Tarn
He drops the last one in. It goes *tink*. And the whole room breathes out, and somebody starts to clap, and people are laughing and wiping their noses, and you're laughing, too. You're so happy for him. You had three before you came, so as to be at your best.

He goes round the whole room, shaking hands. He gets to you.

He doesn't shake it. He turns it over, and he looks at the palm, like a man reading a gas meter.
? Hob Tarn
"What did it cost," says Hob. He says it so low that nobody else could hear. "This week?"
- "Nothing. They give it to me." => cost_nothing
- "I don't know what you mean." => cost_deny, honesty-5
- "More than last week." => cost_more, honesty+6, people+3
# Hob Tarn {if=cost_nothing}
"Ah," says Hob. "I'd be frightened of that, if I was you."
# Hob Tarn {if=cost_deny}
"No," says Hob. "I know you don't." He folds your fingers shut over the palm, one after another, as if he were putting something away in there.
# Hob Tarn {if=cost_more}
Something in his face comes undone, and is done up again. "That's the truest thing that anybody's said in here tonight," says Hob. "And that's counting mine." He closes your fingers. "Door's never locked," he says.
# Hob Tarn
"Have some cake," says Hob. "Go on. Be the first."
! flag('lampnight'), goal('speech')
> The thirtieth | They are lighting a lamp for Elke, in the chapel
@ last kitchen.hob
# Hob Tarn
"Soup?" says Hob. You say that you've eaten. He looks at the bowl, and he looks at you, and he puts it in front of the next one along.
@ last kitchen.chair
# The empty chair
There's a clean napkin on it. He does that every morning. You've seen him.
@ last kitchen.party
# The long table
"My cousin was on it," says a whaler. "You'd never have known. Not till she'd sold the door."
@ last kitchen.eat1 not=lampnight
# The long table
"Is it always this?" says the man from Halcyon House, looking into his bowl.

"It's always this," says everybody.
@ last kitchen.eat1 if=lampnight
# The long table
"What's he counting, then?" says the man from Halcyon House, looking at the jar. "Is it a raffle?"
@ last hall.dag not=hunted
# Dag and Rill
"Thirty-seven whales," says Rill. "We've had four since you came. That's a good season." He doesn't say it as though it were good.

"You eat the season you've got," says Dag.
@ last hall.dag if=hunted
# Dag and Rill
"Thirty-six whales," says Rill. "We've had five since you came. That's a good season." He doesn't say it as though it were good.

"You eat the season you've got," says Dag.
@ last hall.fire
# The fire
They say that it's been lit since the town was. There's a good deal of driftwood in it, and one or two chairs that lost.

// ------------------------------------------------------------ the lamp
@ bump chapel.osk goal=speech once
# The chapel
They've come in their best. They're all the way out of the door, and down the steps. The children are at the front, in two rows. There's a gap in the second one, where nobody has liked to stand.

You had two at home. You had one on the steps. It's for the nerves. Anybody would.
# Dr. Sool
He's in the first pew, in a black coat that used to fit him. He's wearing it: one red mitten, on his left hand, as far as it will go. He nods to you. *Go on,* he's saying. *Just say what it was like.*

And Brother Osk gives you a lit taper, and stands back, and four hundred people look up.
? The chapel
You open your mouth. It's remarkable. You thought that you wouldn't know what to say, and it's all there. It comes out like silk.
- Tell them that she was brave => eulogy_brave
- Tell them that she was singing => eulogy_song
- Tell them that you never heard her => eulogy_never, honesty-4
# The chapel {if=eulogy_brave}
"She wasn't afraid," you tell them. Your voice carries all the way to the street. "I want you to know that. I think that she was the bravest person down there."

There's a sound all over the chapel like a wave going out.
# The chapel {if=eulogy_song}
"She was singing," you tell them. And you stop. That was the true one. It got out while you weren't looking. Dr. Sool's head comes up.

"I like to *think* that she was singing," you say. And it closes over it, without a mark. You see him put his head down again.
# The chapel {if=eulogy_never}
"I'd give anything to have heard her," you tell them. "I've asked myself. If there had been one sound. If there'd been one word." And your voice breaks, in just the right place. You didn't do that. It did it by itself.

It's the worst thing that you have ever done. You notice that. You notice how interesting it is.
# The chapel
You touch the taper to the lamp. It's no bigger than an egg. It catches, and the children start to sing.

Of course they do. It's her favorite. It's the one about the eel. {pic=elkelamp}
# Dr. Sool
He can't speak. He gets both his arms round your neck, and he hangs on, and you can feel the mitten against the back of your head.

Over his shoulder, you can see Bryn.

She's at the end of the pew, in her one good dress. She isn't crying. She's looking at you very steadily, with a small line between her eyes. She's remembering a tunnel. *I thought that I heard something,* she's thinking. *I told you that I heard something. And you said that it was an echo.*
! val('honesty',-4), flag('elke_lit'), goal('home')
@ last chapel.osk not=hunted
# Brother Osk
"Down to thirty-seven," says Brother Osk. "You can hear the gaps. There used to be a tune."
@ last chapel.osk if=hunted
# Brother Osk
"Down to thirty-six," says Brother Osk. "You can hear the gaps. There used to be a tune."
@ last chapel.soolc not=elke_lit
# Dr. Sool
"Brother Osk has the taper," says Dr. Sool. He's holding on to the end of the pew. "Whenever you're ready. There isn't any hurry."
@ last chapel.soolc if=elke_lit
# Dr. Sool
"She used to hold that up to the window, for them to see," says Dr. Sool. He means the mitten. "She'd lost the other one. She thought that one of them might have it."
@ last chapel.lamp
# A very small lamp
ELKE SOOL, it says on the bracket. SIX AND THREE QUARTERS. You read it twice. You'd thought that it might say something else.
@ last chapel.crowd not=elke_lit goal=speech
# Mourners
They've all turned round. Somebody starts to clap, and somebody else stops him.
@ last chapel.crowd not=elke_lit
# Mourners
"Have you come to sing?" says a woman. "We only do the low part. Somebody's got to, now."
@ last chapel.crowd if=elke_lit
# Mourners
"Lovely words," says a woman, and she squeezes your hand. "You've such a gift."
@ last chapel.crowd2 not=elke_lit
# Miss Fenn
Miss Fenn has brought the register with her. "I read it out, in here," she says. "All twenty. Nobody minds."
@ last chapel.crowd2 if=elke_lit
# Miss Fenn
Miss Fenn has chalk on her good black sleeve. "I tapped her on the head, going in," she says to nobody. "I did count. I counted going in."
@ last chapel.whale
# The whale in the ice
You put your hand where everybody puts theirs. You can't feel it. It's very cold, and you can see that your hand is on it, and you can't feel it at all.
@ last hall.bones
# The jaw
There's a space on the wall beside it, scrubbed clean, two hundred feet too small. That's for the other one.
''')
streets(a,STREET)
ACT=a
