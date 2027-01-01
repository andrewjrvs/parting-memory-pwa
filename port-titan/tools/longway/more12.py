from places import *
from more import detour
def add(a):
    detour(a,'bell12',(('works12','There is a fence, and a lot of small lights. Go and look'),('pens12','Go through the works. Halcyon\'s bell is on the other side'),('air12','Three wheels. They let the men up. Turn them all'),('foreman12','Somebody is coming down the line'),('gate12','Open the gate, and go on to the bell')))
    f=ice(a,'works12','The works, at the bottom',54,32,dict(gate=(2,12,6,7),yard=(12,10,11,11),pens=(12,2,13,5),lamps=(12,25,11,5),line=(28,9,10,12),huts=(28,2,9,4),pump=(28,25,10,5),end=(43,12,7,8)),[(8,14,4,3),(17,7,2,3),(17,21,2,4),(23,14,5,3),(32,6,2,3),(32,21,2,4),(38,14,5,3)],('gate',1,3,1),view='abyss',height=9,fps=True,dark={},tough=.8)
    f.w_('gate',3,'back12',sc('hatch',"The Wren's light, behind you",use='Go back'));f.at('yard',3,3,'gk1',foes('The fence has its own dogs','dog','dog','dog'));f.at('yard',8,7,'hook12',sc('gantry','A hoist. There are fourteen hooks on it',art='hooks'));f.n('pens',[2,5,8,11],'pen',sc('bars','A pen. It is the size of a rowing boat'));f.s_('pens',2,'board12',sc('slate','A slate, with a pencil on a string',use='Read'));f.n('lamps',2,'drawer',sc('drawers','A tall cabinet, with a great many little drawers',use='Open one',then=dict(ifFlag='lamp_all',art='lit',name='A tall cabinet, full of little lights',use='Look at it')));f.at('lamps',8,2,'v1',sc('valve','A wheel. HUT 1',use='Turn it'));f.at('pump',5,2,'v2',sc('valve','A wheel. HUT 2',use='Turn it'));f.at('huts',7,2,'v3',sc('valve','A wheel. HUT 3',use='Turn it'));f.at('huts',2,1,'men12',body('terran','m',2,'talk',p('jovian','m',2),p('neptunian','f',2),called='Divers, in a row'));f.at('line',4,5,'gk2',foes('The night shift','trooper','marksman','trooper','enforcer'));f.at('line',7,9,'post12',mark());f.at('pump',2,2,'gk3',foes('The pumps look after themselves','drone','sentry','shock','drone'));f.at('line',8,3,'fore',mark());f.at('end',4,3,'gate12',sc('bars','A gate. It is bolted on this side',use='Draw the bolt'));f.s_('pump',7,'medp',med());f.at('end',1,6,'blue12',sc('bundle','Something blue, folded up on a rock',use='Look'))
    V=lambda x:[flag(x),sound('door'),val('chores',1),goal('foreman12',ifValue={'chores':'three'}),toast('That is one hut','They are going up',ifNot='allv'),flag('allv',ifValue={'chores':'three'}),toast('That is all three','There is a lamp coming down the line. It is not in a hurry',ifFlag='allv')]
    a.script(r'''
@ bump bottom.bell goal=works12 once
# A fence
It's as tall as a house. It goes off into the dark on both sides. There's a notice on it. HALCYON. THE DEEP STATION. *Men working.*

You'd thought that it was only the one bell. You'd thought that she'd got it down here on a string. There are lights, all along behind there, in rows. There's an engine going. It's a whole *town*.

They've been down here for nineteen years.
! goal('pens12'), goto('works12','back12'), val('chores',0,how='set')
@ last works12.back12
# The Wren's light
It's still there. It's good to have something to walk away from.
@ last works12.gk1
# The yard
They've gone.
@ win works12.gk1 once
# The yard
They'd got collars on, with little brass hats, the same as yours. Somebody'd made those. Somebody had measured a dog for a diving helmet, and had thought about its ears.
@ last works12.hook12
# A hoist
They've been hosed down. You count them, without wanting to. It's the same as the number of lamps down one side.
@ last works12.pen
# A pen
It's got a bit of old net in the corner, scratched up into a round. Something's made itself a bed. The bars have been rubbed bright, on the one side, all the way along. It's the side that faces up.
@ bump works12.board12 once
# A slate
*No. 1. Lost (A. MARRACK).*
*No. 2. 9 days. No. 3. 11 days. No. 4. 9 days. No. 5. 14 days, a good one.*

It goes right down to the bottom. There's a neat line through each of them. And by every one, in the margin, the same hand's put the same thing. It gets smaller and smaller, as though whoever it was had been told to stop.

*Cried. Cried. Cried. Cried.*
@ last works12.board12
# A slate
*No. 12,* it says. There isn't a line through it yet.
@ bump works12.drawer once
# A glass case
It's all little drawers. They've each got a number.

You pull one out. There's cotton. There's a row of lamps in it, fourteen of them, no bigger than your thumbnail. They're quite dark. They're packed in like eggs. There's a label: *NURSERY LIGHTS. For presentation.*

And you go to shut it, and your sleeve touches one. It lights up.

It's only for a second. It was only the warm. It goes on, and it looks at you, and it goes off.
? A glass case
There are eleven drawers. There's a hundred and fifty-four of them. There's nobody you could give them back to.
- Put your hands in, and light them all => lamp_all, people+3
- Take one drawer. She'd want to know them => lamp_take, people+2
- Shut it => lamp_shut
# A glass case {if=lamp_all}
You take your gloves off. You go along the whole of the case, one drawer after another. You hold them, till they've each had a turn. There are some that take a good while. And outside, over the top of the fence, there's something huge and white stops dead in the water, and turns round.

She only looks. She counts them. You can feel her counting.
# A glass case {if=lamp_take}
It says No. 2 on it. You put it inside your sweater. It goes on and off, against your ribs, all the way to the end.
# A glass case {if=lamp_shut}
It slides to. It's got such a nice action. Somebody must have been proud of it.
@ last works12.drawer
# A glass case
It's all dark.
@ bump works12.men12 once
# Divers, in a row
They're sitting on a bench, in their suits, with their hats on their knees. There's a pipe goes in at the back of each of them. It's gold. It's dripping. They look up, all together.

"Is it six?" says the one on the end.

"How long have you been down here?" you ask him.

"It's only the one shift," says the man. His beard's gone white, and it's grown in, all round the brass. "They put it in the *air*," he says. "It's ever so good of them. You don't feel the cold."
# Divers, in a row
There's an air pipe, and there's a chain. It's round his boot. It's round every one of their boots. They've never noticed. It's got a tag on it. HUTS 1, 2, 3: *to raise, turn wheel. Do not raise without written order.*

There's thirty-one of them, in the three huts. You count them twice. It's getting to be a habit, that number. Well, you think, you can have these ones *back*.
! goal('air12')
@ last works12.men12
# Divers, in a row
"Mind how you go," says the man on the end. They're going up. He's got his hand up, to wave.
'''+''.join(r'''
@ bump works12.v%d goal=air12 not=vv%d
# A wheel
%s
! V('vv%d')
@ bump works12.v%d goal=pens12
# A wheel
It raises something. You don't know what, yet. You'd better find out who's on the end of it. There's somebody in the huts.
@ last works12.v%d
# A wheel
It's gone as far as it goes.
'''%(i,i,x,i,i,i) for i,x in((1,"It's stiff with salt. It goes round, a tooth at a time. And there's a hiss, and there's a clank. And somewhere over your head there's ten of them going up through the dark, on their bench, in a row, like men on a fairground ride. One of them's got his hat on his knee. One of them's just started to scream."),(2,"*Clank.* You feel it in your teeth. They'll be met. There's Bryn up there, and her chalk. Four minutes at six hundred. Somebody's going to have to tell each of them what year it is."),(3,"You put your back into it. Your back's got something to say about that. You tell it that it can wait its turn.\n\nAnd they go. The one on the end's looking down at you, getting smaller, between his boots. \"*Is it six?*\" you can see him saying.")))+r'''
@ last works12.gk2
# The line
It's stopped.
@ win works12.gk2 once
# The night shift
You'd told them that there was soup. They always look at you like that.
@ step works12.fore goal=foreman12 once
! FORE()
@ step works12.post12 goal=foreman12 once
! FORE()
@ last works12.blue12
# Something blue
It's a sweater. It's been folded, with the sleeves in. It's got a good many holes, and one darn, in the elbow. There's a stone on the top, to keep it from floating off. There are a few more small stones, all round it, in a ring. They're very round, and they're white. Nobody down here would have had the time to do that. Nobody down here's got *hands*.

They've been put there one at a time. She'll have carried them in her mouth.

You go by. You said that you would. You take your hat off, as well as you can.
! flag('saw_anders')
@ bump works12.gate12 goal=gate12 once
# A gate
It's a big bolt. It's got ice in it. You put your shoulder under.

And behind you, all the way back, the lights are going out. It's one row, and then the next one. The engine's coughing. It stops. You'd got so used to it that you'd thought that it was your own head. And it's *quiet*. It's the first time that it's been quiet down here in nineteen years.

There's only the one light left, in front of you. It's as big as a church.
! goal('bell12'), goto('bottom','ribs')
> Halcyon's bell | There is somebody in there, by themselves
@ last works12.gate12
# A gate
There are people on the other side of this fence who can't get out. You can't just walk through.
''',V=V,FORE=lambda:[S('The foreman',"He's a big, slow man, with a lamp on a stick. He isn't wearing a pipe. He's the only one. He's got a clipboard.\n\n\"Who's been at my wheels?\" says the foreman. He holds the lamp up, and looks at you: at the apron, and the clothesline. He's got a tired, reasonable sort of face. \"I never touched it,\" he says. \"I'd like you to know that. I've seen what it does. I've got a house on Titan, and it's paid for. I only ever did the *rota*.\""),
   ask('The foreman',"You've met the ones who took it, and you've met the ones who sold it. You think about the slate, and all the little words down the margin.",opt('"Was it you who wrote \'Cried\'?"','fore_cried',add=dict(people=2,honesty=2)),opt('"Get out of the way."','fore_way',add=dict(anger=1))),
   S('The foreman',"He looks at the clipboard.\n\n\"They said to leave off,\" says the foreman. \"They said that it wasn't a *proper heading*. I thought that there ought to be somewhere where it said.\" He looks as if he's going to step to one side. He really does. And there's a bell rings, in his pocket, and his face shuts. \"I've got eleven months to my pension,\" he says.",ifFlag='fore_cried'),
   S('The foreman',"\"I can't do that,\" says the foreman. He isn't angry. \"I've got eleven months to my pension.\"",ifFlag='fore_way'),
   fight('The foreman, and what is left of the shift','enforcer','trooper','marksman','enforcer','shock'),
   S('The foreman',"He's sitting in the snow, with his back to the hoist. He's crying, behind the glass. He hasn't made any noise about it. He holds up the clipboard for you to take.\n\n\"It's all in there,\" he says. \"It's got the dates.\" And then, as you turn round, \"I used to hum to them,\" says the foreman. \"Nobody knew. I'd got one that they liked.\""),
   heal,flag('has_rota'),goal('gate12'),val('chores',0,how='set')])
