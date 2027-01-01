from places import *
from more import detour
def add(a):
    detour(a,'marrack',(('lamps1','Merrow is out of breath. Take the pole, and light the five lamps that she cannot get to'),('cellar1','There is somebody shouting, under the lodging house'),('mine1','Get them out of the cellars'),('pole1','Take Merrow her pole back')))
    t=a.F['town']
    spots=(('top',9,1,'lamp1a'),('top',29,1,'lamp1b'),('low',12,1,'lamp1c'),('low',24,1,'lamp1d'),('walk',5,12,'lamp1e'))
    for r,x,z,n in spots:
        t.at(r,x,z,n,sc('lamppost','A lamp, on a post. It is out',art='out',use='Light it',then=dict(ifFlag=n+'_on',art='lit',name='A lamp, on a post. You lit it',use='Look at it')))
    c=ice(a,'cellar1','The cellars, under the low street',40,24,dict(land=(2,9,5,6),coal=(10,8,9,7),wash=(10,18,8,4),long=(22,4,9,7),back=(22,14,8,7),end=(33,8,5,9)),[(7,11,3,2),(13,15,2,3),(19,9,3,2),(19,13,3,2),(25,11,2,3),(30,16,3,1),(31,7,2,2),(32,8,1,2)],('land',1,2,1),view='mine',height=3.4,fps=True,dark={})
    c.w_('land',2,'up',sc('steps','The cellar steps',use='Go up'));c.at('coal',4,3,'g1',foes('Something has come up through the floor','mole','mole','rabbit'));c.at('wash',4,2,'joan',body('terran','f',5,doing='stand',called='Battling Joan'));c.at('long',4,3,'g2',foes('And it has brought its family','mole','dog','mole','rabbit'));c.at('back',4,3,'tam',body('jovian','m',4,doing='carry',called='Tam Hosken'));c.at('end',2,4,'kid',body('jovian','m',1,doing='sit',called='A boy, with ears'));c.n('wash',2,'tubs1',sc('vat','A big copper tub, for boiling the sheets'));c.e('end',1,'box1',crate('Somebody\'s savings, in a boot',credits=45,potions=1));c.at('coal',7,5,'heap',sc('rocks','A heap of coal'))
    PEOPLE=(('lamp1a',"The top street","There's a man sitting under this one, with a handbell between his knees. He's polishing it. He's got two children, and they're each holding a rag.\n\n\"Oake,\" says the man. \"I do the chapel. I'm off to Vesta on the Friday boat, for my nerves. They say it's a marvel. They've got a *garden*.\" He holds the bell up, so that it catches the light. \"I'll only be ninety days,\" he tells the children."),
      ('lamp1d',"Kelp Street","It's stuck. You have to bang it.\n\nAnd a window goes up. \"*Thank* you,\" says somebody very old. She's got her hand out over the sill, and she's moving it about in the light, as if it was warm. \"I don't sleep, you see,\" she says. \"I like to be able to see where I am.\" There's a grumpy old voice, from behind her, and it says to come in, she'll catch her death. \"That's Mr. Hall,\" she says fondly."),
      ('lamp1c',"Kelp Street","You trim it, and you hold up the flame. And it takes. It's gold, and it goes right along the wall. There's a great big man on the step, rocking a stroller with his foot. He'd been sitting there in the dark. He hadn't liked to ask.\n\n\"There,\" says the big man, to the stroller. \"Look at *that*.\" He says that his name's Gant. He asks you for yours. He says it over, to see what it'd sound like, shouted down a street."),
      ('lamp1b',"The top street","There's a crew going by, with their bags on their shoulders. They're off down to the locks. CONSTANCE, it says on their jerseys. There are nine of them. The two at the back are brothers, and the little one's got hold of the big one's sleeve.\n\n\"Give us a light, then!\" shouts the big one. He's about nineteen. He holds up his lantern, and you light it for him. \"Thanks,\" he says. \"Jory. I owe you one.\" They go off, singing. You can hear them for a long time."),
      ('lamp1e',"The sea walk","It's the very last one. There's nothing after it, only the rail, and then the sea.\n\nA young man in a white coat's having his sandwiches under it. It's the one off the blue stall. He's got somebody minding it for him. \"I like it out here,\" says Ned. \"You can hear yourself think.\" He's got half an egg sandwich, and he offers it to you. \"It's only till I've got a bit put by,\" says Ned. \"The stall. I'd like to have been a *teacher*.\""))
    LIT=lambda f:[flag(f),sound('heal'),val('tries',1),val('chores',1),goal('cellar1',ifValue={'chores':'five'}),sound('alarm',ifValue={'chores':'five'}),toast('That is all five','Somebody is shouting. It is coming up through the sidewalk, by the lodging house',ifValue={'chores':'five'})]
    a.script(r'''
@ bump town.merrow goal=lamps1 once
# Merrow
"It's my chest," says Merrow. She's leaning on the railing, and she's holding on to the pole with both hands. "It's only that there's five left. I can do all the others. They're the ones that are furthest off."

She looks at you, sideways. She's got a great many lines round her eyes, and every one of them's from looking at something bright.

"You've got a good long arm," says Merrow.
# Merrow
It's taller than you are. There's a hook at the end, and a little brass snuffer, and a place for the flame. She shows you. You lift the glass with the one side, and you nip the wick, with your finger and your thumb, and *then* you light it.

"You've got to trim it," says Merrow. "People don't. They think that it'll burn without. And it does, for a bit. It just smokes up the glass, and it gets a bit dimmer, and it's so *slow*, you see, that nobody ever notices. And then there's the one night they look up, and they can't think how long it's been dark."
! flag('has_pole'), val('chores',0,how='set'), val('tries',0,how='set'), sound('pick')
> Five lamps | Two on the top street, two on Kelp Street, and one at the end of the sea walk
@ last town.merrow goal=lamps1
# Merrow
"Finger and thumb," says Merrow.
'''+''.join('''
@ bump town.%s goal=lamps1 if=has_pole not=%s_on
# %s
%s
! LIT('%s_on')
@ last town.%s not=%s_on
# A lamp
It's out. You can't reach it, without a pole.
@ last town.%s if=%s_on
# A lamp
It's one of the ones that they light every night. There's a slow gold shadow goes across it, from underneath.
'''%(k,k,n,x,k,k,k,k,k) for k,n,x in PEOPLE)+r'''
@ bump town.d_flats goal=cellar1 once
# The lodging house
There's a hole in the sidewalk. There wasn't one this morning. There's an old woman's voice coming up out of it. "Come *on*, then!" she's shouting. "Come on! I've had bigger than you for *breakfast*!"

"It's the drilling," says a man on the step. "It upsets them. They come up in the washing."
! goto('cellar1','up'), goal('mine1')
@ last cellar1.up goal=pole1
! goto('town','d_flats')
@ last cellar1.up
# The cellar steps
There are people down here still.
@ last cellar1.tubs1
# A copper
It's got somebody's whole washing in it, and a mole.
@ last cellar1.heap
# Coal
It's moving, a little.
@ win cellar1.g1 once
# The coal cellar
"On your *left*!" somebody had yelled. And you'd ducked. You're still holding Merrow's pole. It turns out that it's good for a number of things.
@ bump cellar1.joan once
# Battling Joan
She's seventy, if she's a day. She's got a broken nose, and a cardigan, and she's standing on top of the washtub with her fists up. There are two of them laid out on the floor.

"You're quick," says the old woman. She gives you a long look, up and down, as you'd look over a horse. "You lead with your heart, though. You want to watch that. Somebody'll have it off you." She gets down. She spits on her hand, and holds it out. "Thirty-one fights," she says. "Joan."
@ last cellar1.joan
# Battling Joan
"Keep your guard up," says Joan.
@ win cellar1.g2 once
# The long cellar
That was the last of them. You lean against the wall, and get your breath. You're frightened. You notice it, going off, like a tide. It's left your knees weak.

It's all right, that. It's only what it costs. You never thought about it. You never thought that there could be any other *price*.
@ bump cellar1.tam once
# Tam Hosken
He's a big Jovian with a slow, nice voice. He's got a beam across his shoulders, and the whole of the floor of the lodging house on top of that. He's been holding it up for twenty minutes, so as not to bother anyone.

"Would you mind getting my boy?" says Tam Hosken. "He's in the end one. He won't come past the moths."
@ last cellar1.tam
# Tam Hosken
"Take your time," says Tam.
@ bump cellar1.kid goal=mine1 once
# A boy, with ears
He's about seven. He's got his eyes shut. "Is there one on me?" says the boy.

"There was," you say. "He's gone. He said to say sorry. He thought that you were a lamp."

The boy opens one eye. He thinks about it. He's got a lunch box, and he puts his hand in, and he gives you a crust. "I don't eat those bits," says the boy.

He holds on to your sleeve the whole of the way.
# Tam Hosken
"There we are, then," says Tam Hosken. He puts down the lodging house. He does it gently, on top of a pile of bricks. "I'm obliged to you, Captain. You want to come down to the net tunnels, one of these days, and I'll show you my prop. It's a good one. It's as thick as a tree." He takes the boy up on his shoulder. "You're not staying, I suppose?" says Tam.

"Only the one night," you tell him.
! goal('pole1'), val('people',2), val('tries',0,how='set'), pay(25,'The lodging house passed the hat around'), heal
> Merrow | She will be wanting her pole
@ last cellar1.kid
# A boy, with ears
"I'm not *scared* of them," he says. "I just don't like their faces."
@ bump town.merrow goal=pole1 once
# Merrow
She's where you left her. She's looking along the street, with her chin up. It's all lit, from the one end right to the other. It looks like something that you'd put on a cake.

"Two hundred and six," says Merrow. "I've not seen all of them going since I was a girl." She doesn't say anything for a while. "You'd get so that you didn't notice it," says Merrow. "If it was like that every night."
# Merrow
She takes the pole. You find that you don't altogether want to give it back. She sees. She's got very sharp eyes. She taps the place on the wood where the varnish has worn off. It's just about the size of a hand.

"It'll be here," says Merrow.
! goal('marrack'), val('chores',0,how='set')
> Captain Marrack | The jawbone is at the west end of the top street
''',LIT=LIT)
    for e in a.E+a.late:
        for d in e[3]:
            if d.get('t')=='toast' and d.get('title')=='That was the last of them':d['text']='Merrow is calling you, from Lamp Walk'
