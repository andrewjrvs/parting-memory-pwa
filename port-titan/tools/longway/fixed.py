"""What belongs to a place in every act: its doors, its stairs, its shops. An act that has no use for one of them gets it all the same, shut, with a line of its own,
so that nothing appears in a wall where there was none before. Runs after the acts have been read, so what an act puts there itself comes first and keeps its letter.
What the story builds, breaks or nails up is left to the acts. THIS GIVES A LITTLE OF THE STORY AWAY."""
from kit import *
from places import ship
GATE='An iron gate, and a padlock. Merrow has the key on a string round her neck. Nobody else has ever asked for it.'
LATE='An iron gate, and a padlock.'
def town(a,f,n):
    late=n>8 or f.id!='town'
    one(a,f,'loft',lambda k:f.w_('walk',7,k,sc('steps','The stairs to the lamp loft',art='gate')),LATE if late else GATE)
    one(a,f,'hallsdoor',lambda k:f.n('low',9,k,sc('frontdoor','Number nine, Kelp Street',art='green')),"You knock. It's a good long time before you're sure that nobody's coming." if late else "You knock. There's somebody in there, but it isn't anybody that you know.")
    if not any(k in f.N for k in('ada','pell','cor')) or n==8:one(a,f,'pellshut',lambda k:f.n('low',18,k,sc('shop','Pell. Rope, tin, oddments',sign='CLOSED')),"The shutter's down.")
    if n!=8:one(a,f,'pelldoor',lambda k:f.n('low',19,k,sc('frontdoor',"Pell's side door",art='red')),"It's bolted. You can smell rope, and somebody's supper." if not late else "It's bolted.")
    if 'peg' not in f.N:one(a,f,'pegshut',lambda k:f.n('square',1,k,sc('stall','The eel stall, with a sheet over it',sign='EELS')),"She's taken the eels home with her.")
def kitchen(a,f,n):
    one(a,f,'stairs',lambda k:f.door(1,8,k,way('The stairs')),"There's a room up there, Hob says, with a bed in it. It isn't made up." if n<6 else 'Somebody\'s asleep up there. You leave them be.')
    one(a,f,'yardd',lambda k:f.e('yard',3,k,sc('frontdoor','The yard door',art='wood')),"It's bolted. There's nothing out there but the alley.")
def chapel(a,f,n):
    one(a,f,'rope',lambda k:f.at('nave',9,4,k,sc('rope','The bell rope. It goes up through the roof')),"You'd have the whole town out of bed.")
def deck(a,f,n):
    one(a,f,'below',lambda k:f.w_('stern',1,k,sc('frontdoor',"The captain's cabin",art='iron')),"It's locked. You don't ask.")
def low(a,f,n):
    one(a,f,'pitd',lambda k:f.e('pit',3,k,sc('stepsdown','The pit',art='boards')),"They've put planks over it. Somebody's sitting on the other end of one, in the dark, and he says it's shut.")
def clin(a,f,n):
    one(a,f,'lift',lambda k:f.e('hall',0,k,sc('lift','The staff elevator')),"There isn't a button. There's a small brass keyhole, where the button ought to be.")
def locks(a,f,n):
    one(a,f,'skiff',lambda k:f.moor('quay',18,k,sc('rowboat','The harbor boat')),"She's on a chain, and the chain's got a padlock on it. She belongs to the harbor.")
def one(a,f,key,put,text):
    """Puts it there if this act has not, and lets it say something if nothing else does."""
    if key not in f.N:
        put(key)
        name=f.L[f.N[key]]['name'];a.last(f.id,key,S(name,text))
PLACES=dict(town=town,kitchen=kitchen,chapel=chapel,deck=deck,low=low,clin=clin,locks=locks)
def fix(acts):
    for a in acts:
        for f in list(a.F.values()):
            if f.plan:PLACES[f.plan](a,f,int(a.id[3:]))
