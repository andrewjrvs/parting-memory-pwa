"""The beach's own animations, in the format of moves.js: lying in the sun, and playing volleyball.
x is to the character's left, y is up and z the way they face. The volleyball moves meet the ball at the moments that MOVES in beach/volleyball.js names,
and the players leave the ground by the game's own rules, so nothing here jumps except the cheer."""


def mirror(v):
    if isinstance(v, dict):
        o = dict(v)
        for k in ('to', 'pole'):
            if k in o: o[k] = mirror(o[k])
        if o.get('of', '') in ('lk', 'lf', 'lh', 'ls'): o['of'] = 'r' + o['of'][1]
        return o
    if isinstance(v, list) and v and isinstance(v[0], (list, type(None))): return [mirror(x) for x in v]
    if isinstance(v, list) and len(v) == 3: return [-v[0], v[1], v[2]]
    if isinstance(v, list): return [-v[0], v[1]]
    return -v if isinstance(v, (int, float)) else v


def both(**p):
    for l, r in (('ll', 'rl'), ('la', 'ra'), ('lf', 'rf'), ('lh', 'rh')):
        if l in p and r not in p: p[r] = mirror(p[l])
    return p


def pose(id, name, **p): return {'id': id, 'name': name, **p}


UP, DOWN, IN = [None, [0, 1, 0]], [None, [0, -1, 0]], [None, [-1, 0, 0]]
BACK = both(pelvis=[-90, 0, 0], ll=[[.12, 0, 1], [.08, 0, 1]], lf=[[.5, .8, .3], [.1, -.3, 1]], la=[[.42, -.04, .9], [.3, -.02, .95]], lh=DOWN)
FRONT = both(pelvis=[90, 0, 0], ll=[[.08, 0, -1], [.03, 0, -1]], lf='point', la=[[.78, -.02, .5], [-.72, -.05, .66]], lh=DOWN)
KNEE = {'ll': [[.06, .74, .68], [0, -.88, .47]], 'lf': 0}
BEHIND = {'la': {'to': [.09, .1, -.13], 'of': 'head', 'pole': [1, 0, 0]}}
ELBOWS = both(pelvis=[88, 0, 0], spine=[-40, 0, 0], head=[8, 0, 0], ll=[[.06, 0, -1], [.02, 0, -1]], lf='point', la=[[.05, -1, .1], [-.12, 0, 1]], still=['la', 'ra'], lh='flat', level=['elbows', 'knees'])
CROUCH = dict(hips=[0, .8, 0], ll={'to': [.2, 0, .04], 'of': 'floor', 'pole': [.35, 0, 1]}, lf=12)

poses = [
    pose('sun-back-rest', 'On the back', **BACK),
    pose('sun-back-turned', 'On the back, looking aside', **{**BACK, 'head': [0, 0, 32]}),
    pose('sun-back-behind', 'On the back, hands behind the head', **{**BACK, **both(**BEHIND), 'lh': None, 'rh': None, 'head': [16, 0, 0]}),
    pose('sun-back-bent', 'On the back, one knee up', **{**BACK, **KNEE}),
    pose('sun-back-bent-2', 'On the back, the other knee up', like='sun-back-bent', flip=True),
    pose('sun-front-rest', 'On the front', **{**FRONT, 'head': [-4, 0, 58]}),
    pose('sun-front-turned', 'On the front, looking the other way', **{**FRONT, 'head': [-4, 0, -58]}),
    pose('sun-front-elbows', 'On the front, up on the elbows', **ELBOWS),
    pose('sun-front-foot', 'Up on the elbows, one foot in the air', **{**ELBOWS, 'll': [[.06, 0, -1], [0, .94, -.34]]}),
    pose('sun-front-foot-2', 'Up on the elbows, the other foot', like='sun-front-foot', flip=True),

    pose('volley-stance', 'Volleyball: ready', **both(**CROUCH, pelvis=[26, 0, 0], spine=[8, 0, 0], head=[-26, 0, 0], la=[[.3, -.8, .5], [-.12, .05, 1]], lh=IN)),
    pose('volley-stance-2', 'Volleyball: ready, leaning', like='volley-stance', hips=[.06, .77, 0]),
    pose('volley-low', 'Volleyball: down for a pass', **both(**{**CROUCH, 'hips': [0, .66, -.05]}, pelvis=[34, 0, 0], spine=[12, 0, 0], head=[-30, 0, 0], la=[[-.1, -.72, .7], [-.16, -.72, .7]], lh=[[-.05, -.72, .7], [-.3, .7, .7]])),
    pose('volley-pass', 'Volleyball: pass', **both(**{**CROUCH, 'hips': [0, .84, .05]}, pelvis=[18, 0, 0], spine=[6, 0, 0], head=[-24, 0, 0], la=[[-.1, -.26, 1], [-.16, -.26, 1]], lh=[[-.05, -.3, 1], [-.3, 1, .3]])),
    pose('volley-under', 'Volleyball: under the ball', **both(**{**CROUCH, 'hips': [0, .82, 0]}, pelvis=[6, 0, 0], spine=[-4, 0, 0], head=[-34, 0, 0], la=[[.62, .5, .6], [-.34, .9, .1]], lh=[[-.2, .9, -.2], [-.2, .3, 1]])),
    pose('volley-push', 'Volleyball: set', **both(hips=[0, .98, .02], ll={'to': [.14, 0, 0], 'of': 'floor', 'pole': [.3, 0, 1]}, lf=[8, 10], pelvis=[0, 0, 0], spine=[-6, 0, 0], head=[-36, 0, 0], la=[[.22, 1, .3], [.02, 1, .2]], lh=[[-.15, 1, 0], [-.1, .2, 1]])),
    pose('volley-draw', 'Volleyball: arm drawn back', pelvis=[-6, 0, -24], spine=[-14, 0, -24], head=[-4, 0, 40], ll=[[.1, -1, .05], [.04, -.95, -.3]], rl=[[-.12, -1, -.1], [-.04, -.8, -.6]], lf='point', rf='point',
         la=[[.15, .85, .6], [.05, .9, .5]], ra=[[-.85, .5, -.35], [.25, .85, -.3]], rh=[None, [0, .3, 1]]),
    pose('volley-smash', 'Volleyball: spike', pelvis=[8, 0, 10], spine=[14, 0, 14], head=[-14, 0, -20], ll=[[.1, -1, .2], [.04, -1, -.2]], rl=[[-.12, -1, .16], [-.04, -.95, -.3]], lf='point', rf='point',
         la=[[.35, -.8, .3], [-.05, -.3, .9]], ra=[[-.12, 1, .32], [-.02, .95, .45]], rh=[[0, .5, .9], [0, -.8, .6]]),
    pose('volley-through', 'Volleyball: arm swung through', pelvis=[22, 0, 14], spine=[20, 0, 16], head=[-24, 0, -20], ll=[[.1, -1, .3], [.04, -1, -.24]], rl=[[-.12, -1, .2], [-.04, -.95, -.3]], lf='point', rf='point',
         la=[[.4, -.8, -.2], [.05, -.7, .6]], ra=[[.05, -.6, .85], [.2, -.9, .3]]),
    pose('volley-hold', 'Volleyball: about to serve', hips=[0, .95, 0], ll={'to': [.1, 0, .16], 'of': 'floor', 'pole': [.2, 0, 1]}, rl={'to': [-.12, 0, -.16], 'of': 'floor', 'pole': [-.4, 0, 1]}, lf=0, rf=-30, spine=[4, 0, -8], head=[4, 0, 8],
         la=[[.05, -.5, .9], [-.15, .1, 1]], lh=UP, ra=[[-.3, -.9, .1], [.1, .1, 1]]),
    pose('volley-toss', 'Volleyball: the ball is up', hips=[0, .95, -.03], ll={'to': [.1, 0, .16], 'of': 'floor', 'pole': [.2, 0, 1]}, rl={'to': [-.12, 0, -.16], 'of': 'floor', 'pole': [-.4, 0, 1]}, lf=0, rf=-30, pelvis=[-4, 0, -18], spine=[-12, 0, -22], head=[-22, 0, 36],
         la=[[.06, .95, .5], [0, 1, .3]], lh=UP, ra=[[-.85, .4, -.35], [.25, .85, -.3]], rh=[None, [0, .3, 1]]),
    pose('volley-strike', 'Volleyball: serve', hips=[0, .97, .1], ll={'to': [.1, 0, .16], 'of': 'floor', 'pole': [.2, 0, 1]}, rl={'to': [-.12, 0, -.16], 'of': 'floor', 'pole': [-.4, 0, 1]}, lf=0, rf=[-16, 34], pelvis=[8, 0, 8], spine=[8, 0, 12], head=[-14, 0, -18],
         la=[[.4, -.7, .3], [-.05, -.2, .9]], ra=[[-.1, 1, .25], [-.02, 1, .35]], rh=[[0, .7, .7], [0, -.6, .8]]),
    pose('volley-dig', 'Volleyball: dive', **both(pelvis=[82, 0, 0], spine=[-22, 0, 0], head=[-26, 0, 0], ll=[[.1, .06, -1], [.04, .16, -1]], lf='point', la=[[-.02, -.1, 1], [-.1, -.04, 1]], lh=[[0, 0, 1], [-.2, 1, 0]])),
    pose('volley-kneel', 'Volleyball: getting up', hips=None, pelvis=[30, 0, 0], spine=[14, 0, 0], head=[-26, 0, 0], ll=[[.12, -.1, 1], [0, -1, -.12]], lf=0, rl=[[-.08, -1, -.1], [0, 0, -1]], still=['rl'], rf='point', la=[[.2, -.7, .6], [0, -.3, 1]], ra=[[-.2, -.8, .4], [0, -.9, .4]], level=['lfoot', 'rknee']),
    pose('volley-wall', 'Volleyball: block', **both(pelvis=[2, 0, 0], spine=[2, 0, 0], head=[-14, 0, 0], ll=[[.08, -1, .04], [.03, -1, -.14]], lf='point', la=[[.14, 1, .22], [-.02, 1, .16]], lh=[[0, 1, .15], [0, -.1, 1]])),
    pose('volley-joy', 'Volleyball: arms in the air', **both(ll=[[.14, -1, .05], [.04, -1, -.1]], spine=[-8, 0, 0], head=[-12, 0, 0], la=[[.42, 1, .1], [.16, 1, .05]], lh=IN)),
]
for p in poses:
    for k in [k for k, v in p.items() if v is None]: del p[k]


def anim(id, name, keys, loop=False, **more): return {'id': id, 'name': name, 'loop': loop, 'keys': [list(k) for k in keys], **more}


R = 'volley-stance'
animations = [
    anim('sun-back', 'Sunbathing on the back', [(0, 'sun-back-rest', 14), (16, 'sun-back-turned', 9), (27, 'sun-back-rest')], True),
    anim('sun-back-arms', 'Sunbathing, hands behind the head', [(0, 'sun-back-behind', 18), (19.5, 'sun-back-behind', 1)], True),
    anim('sun-back-knee', 'Sunbathing, one knee up', [(0, 'sun-back-bent', 12), (13.6, 'sun-back-rest', 3), (18.2, 'sun-back-bent-2', 12), (31.8, 'sun-back-rest', 3), (36.4, 'sun-back-bent')], True),
    anim('sun-front', 'Sunbathing on the front', [(0, 'sun-front-rest', 16), (17.8, 'sun-front-turned', 14), (33.6, 'sun-front-rest')], True),
    anim('sun-front-read', 'On the front, up on the elbows', [(0, 'sun-front-elbows', 5), (6.2, 'sun-front-foot', 1.6), (9, 'sun-front-foot-2', 1.6), (11.8, 'sun-front-foot', 1.2), (14.2, 'sun-front-elbows')], True),
    anim('volley-ready', 'Volleyball: ready', [(0, R), (.7, 'volley-stance-2'), (1.4, R)], True),
    anim('volley-bump', 'Volleyball: pass', [(0, R), (.16, 'volley-low'), (.3, 'volley-pass', .12), (.85, R)]),
    anim('volley-set', 'Volleyball: set', [(0, R), (.17, 'volley-under'), (.3, 'volley-push', .14), (.9, R)]),
    anim('volley-spike', 'Volleyball: spike', [(0, R), (.26, 'volley-draw'), (.42, 'volley-smash'), (.58, 'volley-through'), (1.05, R)]),
    anim('volley-serve', 'Volleyball: serve', [(0, 'volley-hold'), (.45, 'volley-toss', .1), (.75, 'volley-strike'), (.95, 'volley-through'), (1.5, R)]),
    anim('volley-dive', 'Volleyball: dive', [(0, R), (.18, 'volley-low'), (.4, 'volley-dig', .3), (1.05, 'volley-kneel'), (1.4, R)]),
    anim('volley-block', 'Volleyball: block', [(0, R), (.15, 'volley-under'), (.35, 'volley-wall', .2), (1, R)]),
    anim('volley-cheer', 'Volleyball: cheer', [(0, R), (.3, {'like': 'volley-joy', 'up': .22}), (.55, 'volley-joy'), (.85, {'like': 'volley-joy', 'up': .22}), (1.1, 'volley-joy', .4), (1.9, R)]),
]
