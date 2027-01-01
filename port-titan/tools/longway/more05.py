from places import *
from more import detour
def add(a):
    detour(a,'sign',(('champ','Lorne says that they are asking for you, at the pit'),('round5','Get up. There is another one'),('tin5','Get back to the bunk'),('tin5b','Pip is asleep'),('drain5','There is a pipe, behind the scraping yard. It runs warm'),('deep5','Follow the pipe'),('back5','Get out of there')))
    r=a.floor('pit5','The pit, on a Saturday','arcade',18,16,height=5);r.room('ring',3,3,11,9);r.door(8,12,'out',way('The ladder'));r.start('ring',5,6,0);r.n('ring',[2,3,7,8],'crowd',body('neptunian','m',4,'stands',p('jovian','f',4),p('terran','m',2),p('uranian','f',2)));r.at('ring',5,4,'mid',mark());r.at('ring',1,7,'corner',body('terran','m',5,doing='sit',called='A man with a sponge'))
    d=ice(a,'drain','The warm pipe',44,24,dict(mouth=(2,9,5,5),bend=(10,7,7,8),sump=(20,3,8,6),wide=(20,14,9,7),grille=(33,8,8,7)),[(7,11,3,2),(17,8,3,1),(17,13,3,2),(28,5,2,5),(30,9,3,2),(29,16,2,2),(30,11,1,7)],('mouth',1,2,1),view='mine',height=2.8,fps=True,dark={})
    d.w_('mouth',2,'out',sc('hole','The way that you crawled in',use='Crawl out'));d.at('bend',3,3,'rats',foes('They live on what comes down the pipe','dog','dog','rabbit','dog'));d.at('sump',3,2,'pj',sc('crates','White pajamas. There are a great many. They have all been folded') if False else sc('heap','White pajamas. A great heap of them, all wet through',art='white',use='Look'));d.at('sump',6,3,'band',sc('exhibit','Something white, on a string',use='Look'));d.at('wide',4,3,'guard5',foes('Somebody else has found the pipe','raider','raider') if False else foes('Somebody else has found the pipe','brawler','breaker','brawler'));d.e('grille',3,'gr5',sc('grate','A grating. There is light on the other side, and music',use='Look through'))
    a.script(r'''
@ bump low.lorne goal=champ once
# Lorne
"They liked you," says Lorne. He doesn't look very happy about it. "They've been asking. It's a Saturday. They don't get a *captain*, as a rule." He rubs his nose. "You get a drop for every one that you put down. You get half for every one that you don't. It's the same as with a dog."

You're already walking.
! goto('pit5','out'), goal('round5')
@ enter pit5 once
# The pit
There's two hundred of them. They've paid. They've brought their sandwiches.

"The Captain!" bellows a man with a megaphone. "The Hero of Underlight! *He held up the sea! She held up the sea!* Ladies and gentlemen, what can't they hold up *now*?"

Somebody throws a pie. It's a Captain's Pie. It's got the roof on.
# The pit
And it's odd. You stand there, with gravy running down inside your collar. You're looking for the shame. You know that it ought to be somewhere about. And all you can find is somebody doing math. *There's five of them. That's five. That's enough to get to Tuesday.*
@ last pit5.out
# The ladder
They've taken it up. They'll put it back when they're done.
@ last pit5.corner
# A man with a sponge
"Don't get up so *fast*," says the man. "They like it when you take your time."
@ step pit5.mid goal=round5 once
! fight('The first, and the second','brawler','brawler',fists=True)
# The pit
That's two.

You put your hand out for it, through the ropes, before they've even got him off the floor. The man with the sponge has to open up your fingers, to put it in. You have it there and then. They love that. They *roar*. Somebody shouts, "Look at it go *down*!"
! habit(take=True), heal, fight('The third. He is somebody\'s uncle','brawler','brawler',fists=True)
# The pit
That's three, and that's four.

The last one was crying. He'd a tattoo of an anchor. He said, "I've got to, I'm ever so sorry, I've *got* to," the whole way through, and you'd said, "I know, I know," and the two of you went on hitting each other.

"And *now*," bellows the man with the megaphone.
# The pit
It's a dog.

It's a great gray thing, all ribs. It's got one eye. It's wagging its tail. It thinks that somebody's come to take it home.
? The pit
They've all gone quiet. They want to see. There's a drop in it.
- Sit down on the floor, and put out your hand => dog_sit, people+5
- Do it => dog_do, people-6, anger+2
# The pit {if=dog_sit}
It comes over. It's shaking. It puts the whole of its head in your lap, and it breathes out.

They boo. They throw things. The man with the sponge is shouting at you, you can see his mouth going. You don't get your drop. And you sit there in the pie, with your hand on its ears, and for just about as long as it takes them to let down the ladder, there are two of you.

Somebody came and took it, after. You never saw it again.
# The pit {if=dog_do}
It doesn't take long. It never stopped wagging.

They cheered. There was a woman in the front row who got up, and put on her coat, and took her two boys out. She didn't say anything. She'd got her hand over the little one's eyes. She'd got it there too late.

You have dreams about it. It comes over and it puts its head in your lap.
! goto('low','pitd'), heal, goal('tin5')
> Saturday night | You had four. They are gone already
@ bump low.inn goal=tin5
! goto('bunk','out'), goal('tin5b')
@ bump bunk.pip goal=tin5b once
# Pip
She's asleep. She's got her hand under her cheek.

There's a tin, by her feet. It's a cocoa tin. You know what it is. She showed you, the second night that you were here. She was so proud of it. It's *the ticket.* It's for her, and for her father, for two seats on the Friday boat. She gets it from holding people's places in the line. She'd got it up to eleven credits and a button.

Her father's on the next bunk along, with his mouth open. He told her that he'd pay it all back.
# Pip
You only want to look at it. You take the lid off, to see.

It's empty.

It's got a bit of paper in it. It's in capitals. *DAD. I NO IT WAS YOU. ITS OK.*
? Pip
And you stand there, with the lid in your hand. You find that you're *angry*. You're shaking with it. You want to wake him up, and hit him. And you know very well what it is you're so angry about.

He'd got there first.
- Put the lid back on => tin_back
- Put your last half a drop's worth in there. A credit, and a bit of string => tin_give, people+5
- Turn over her blanket, and look for the button => tin_button, people-6
# Pip {if=tin_give}
It makes a noise when it lands. She doesn't wake. It's the only thing that you've got in the whole world. You lie there, and you can hear it, in that tin, as plain as if it was ticking.

In the morning it's gone. And so's he, till dinnertime. But you'd *put* it there.
# Pip {if=tin_button}
It's in her shoe. It's brass. It's got an anchor on.

Lorne wouldn't take it. "I've got buttons," said Lorne. You put it back. You did put it back. It's just that she'd woken up, by then, and she was sitting there, with the one shoe off, watching you do it.
! goal('drain5'), card('There was a man who said that there was a pipe.',button='Go on'), goto('low','inn')
@ last bunk.pip goal=tin5b
# Pip
She's asleep.
@ bump low.yardd goal=drain5 once
# The warm pipe
It comes out at the back of the scraping yard, behind the bottles. It's as high as your waist. There's steam coming out of it. And there's a smell.

It's hardly there at all. It's been through a mile of pipe, and a good deal of soap. But you'd know it anywhere. You're down on your hands and your knees before you've thought.
! goto('drain','out'), goal('deep5')
@ last drain.out goal=back5
! DROVE()
@ last drain.out
# The way out
It's getting stronger. It's further in.
@ win drain.rats once
# The pipe
They're fat. They've got lovely coats. They didn't want to fight. They only wanted to lie there, in the warm, with their mouths open.
@ bump drain.pj once
# White pajamas
They come down with the laundry water. They must get sucked in. There's dozens, all gray and slimy, wrapped round each other like weed. You pick up a sleeve. There's a name tape in the collar, sewn in very small stitches, as if it was for school.

It isn't a name. It's a number. It's *one hundred and sixty-two*.

You suck the cuff. You've done it before you know. You stand there in the dark, sucking on a dead stranger's sleeve, and it's *there*, it's just there, it's no more than the ghost of it.
@ last drain.pj
# White pajamas
There's nothing left in them.
@ bump drain.band once
# A wrist band
It's a bit of white ribbon, with a clasp. It's been bitten through.
@ win drain.guard5 once
# The pipe
They'd been living there for a month. There were three of them, and they'd got it all nice. They'd got a picture up. And you came round the corner, in the steam, with your eyes all black, and your coat in ribbons, and the big one said, "Oh, God, what *is* that?"

They thought that you were a thing that lived down the pipe.
@ bump drain.gr5 goal=deep5 once
# A grating
You can see a strip of carpet. You can see people's slippers, going by.

There's a piano. It's very warm in there, and there's such a lovely light. There's somebody pouring tea. You can see the cup. It's got a little gold rim. "Is it ninety yet?" says somebody, and everybody laughs.

It's the other side of the bars. It's just about as far away as your arm is long, and another inch.
# A grating
You've no idea how long you were there. You had your arm through, up to the shoulder. You had your face pressed so hard to the iron that you'd got the pattern of it for a week.

You don't know what that place is. You never thought to ask. You didn't think, *why would there be Hush in the tea?* You only thought, *those lucky, lucky people.* You thought, *what would I have to do, to get in there?*

And there's a pair of white shoes stops in front of you. They wait. And a voice says, quite kindly, "There's another one got its arm in the drain." And somebody turns on the hot water.
! goal('back5'), sound('door')
@ last drain.gr5
# A grating
They've put a board over it.
''',DROVE=lambda:[S('The low road','It\'s blistered, all the way up to the elbow. You hold it in the snow. It ought to hurt so much more than it does. It will. You\'ve only got to wait.'),heal,card('Another day. It might be the next one.',button='Get up'),goal('sign'),goto('low','inn'),toast('By the stairs','There is a man with a clipboard')])
    for e in a.E+a.late:     # the card that was here before now comes after the pipe
        if any(d.get('t')=='goal' and d['id']=='champ' for d in e[3]):
            for d in e[3]:
                if d.get('t')=='toast' and 'stairs' in d['title']:d['title'],d['text']='Lorne','He is down by the pit. He is counting something'
