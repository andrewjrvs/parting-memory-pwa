"""Writes the story "A Day at Halcyon Beach": python3 tools/beach.py OUT.zip
Five beaches, one for each look, with all 90 swimsuit figures (figures 16 to 20 of nine origins, women and men), and a volleyball court on each.
The poses and the volleyball moves are in beach_moves.py beside this file, and the match itself is the mini-game beach/volleyball.js."""
import json, sys, zipfile
from pathlib import Path

import beach_moves

GAME = 'minigames/volleyball.js'  # its place in the zip
ORIGINS = ['mercurian', 'venusian', 'terran', 'martian', 'jovian', 'saturnian', 'uranian', 'neptunian', 'holo']
BEACHES = [
    ('driftwood', 'Driftwood Cove', 16, 1, 'The first cove of Halcyon Beach. Nobody is in a hurry.'),
    ('riggers', "Riggers' Reach", 17, 1, 'The engineers have the straightest net on the coast. They measured it.'),
    ('tidepool', 'Tidepool Bay', 18, 2, 'The scientists came to study the tide. That was four hours ago.'),
    ('quiet', 'Quiet Cove', 19, 2, 'You did not hear anybody here until you came round the dune.'),
    ('leave', 'Shore Leave Sands', 20, 3, 'The Army has the day off, and it is taking the day off seriously.')]
GRID = ['~~~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~~~', '#.....y...........#', '#..a..b.ccccc..g..#', 'W.......ccVcc.....E', '#..d..e.ccccc...y.#', '#.................#', '#.p.y..t....u..y..#', '###################']
# Partner, two opponents and the one who sits out, for each beach
TEAMS = [['Cass', 'Brakka', 'Rusk', 'Naia'], ['Marlowe', 'Hilda', 'Tarn', 'Mira'], ['Rhea', 'Oriel', 'Puck', 'Lumen'], ['Sable', 'Vesta', 'Janus', 'Coral'], ['Oskar', 'Dara', 'Triton', 'Ember']]
SUN = [('sun-back', 'sun-front'), ('sun-front-read', 'sun-back-arms'), ('sun-back-knee', 'sun-front'), ('sun-front', 'sun-back')]
LINES = {
    'a': [['"Earth has one sun, and it is the right distance away. You people have no idea how rare that is."'],
          ['"Wake me if the tide gets to the toolbox."', 'There is a toolbox. It has its own towel.'],
          ['"We are measuring how warm sand gets. So far: very."'],
          ['One eye opens. It has seen you, and it was not impressed by your footsteps.'],
          ['"This is an order from my commanding officer: lie down until further notice."']],
    'b': [['"Turn over every half hour. My grandmother lived to a hundred and six on Mercury with that rule."'],
          ['"I fixed the parasol. It opens in four tenths of a second now. Stand back if you try it."'],
          ['"Shh. Chapter nine. The detective is about to be wrong again."'],
          ['"The trick to lying still is to have practised."'],
          ['"Six months on patrol, and do you know what I missed? Weather."']],
    'd': [['"If you are going in the water, it is cold for exactly one minute."'],
          ['"Listen. No engines. I keep waking up to check."'],
          ['"Did you know there are more grains of sand here than stars you can see? I started counting. I stopped."'],
          ['"You may use the towel next to mine when they leave. They will not leave."'],
          ['"Sun cream is armor. Put it on before the fight."']],
    'e': [['"We came for an hour. That was on Tuesday."'],
          ['"Somebody asked me to look at a noise in their ship. I said it was the sea."'],
          ['"On Neptune the beach is at the bottom."'],
          ['"I win at this too."'],
          ['"Permission to do nothing? Granted."']],
    'p': [['"There is juice in the box. It was cold this morning, and it is juice all the same."'],
          ['"These chairs fold up into nothing. We have lost two."'],
          ['"Shade is just a very small night. We find that restful."'],
          ['"Sit in the shade and watch the light. You learn who is coming."'],
          ['"Best posting I ever had, and they gave me a chair."']],
    't': [['"So I said, that is not a pool, that is a tank, and it is somebody\'s lunch."', 'They both laugh. You had to be there.'],
          ['"Forty meters of beach, and you want to talk about valves."', '"They are interesting valves."'],
          ['"The waves come in sevens."', '"They do not, and I have the numbers."'],
          ['They stop talking when you come near, and then decide that you look all right.'],
          ['"Loser carries the cooler back."', '"You said that last time."', '"And who carried it?"']],
    'u': [['"The boards are for anybody. Bring them back with the same number of fins."'],
          ['"I put a small motor on the yellow one. Do not tell the lifeguard."'],
          ['"Surfing is falling with a plan."'],
          ['"Stand in the middle and look where you want to go. That is all of it."'],
          ['"First one to fall in buys the ices."']]}


def person(origin, gender, figure, **more):
    return {'race': origin, 'gender': gender, 'figure': figure, **more}


def floor(i):
    fid, name, fig, level, desc = BEACHES[i]
    # everybody who has this swimsuit look, turned round a little on each beach so that other people play and rest
    all18 = [(o, g) for g in 'fm' for o in ORIGINS]
    all18 = [all18[(k * 7 + i * 5) % 18] for k in range(18)]
    it = iter(all18)
    nxt = lambda **m: person(*next(it), fig, **m)
    team = [nxt(name=n) for n in TEAMS[i]]
    lg = {'V': {'kind': 'prop', 'look': 'person', 'place': 'beachvolley', 'dir': 1, **team[0], 'anim': 'volley-ready', 'with': [dict(t, anim='volley-ready') for t in team[1:]]},
          'c': {'kind': 'prop', 'look': 'scenery', 'place': 'courtside', 'dir': 0, 'name': 'The volleyball court'},
          'W': {'kind': 'mark', 'place': 'arch', 'dir': 1, 'sign': BEACHES[(i - 1) % 5][1]}, 'E': {'kind': 'mark', 'place': 'arch', 'dir': 1, 'sign': BEACHES[(i + 1) % 5][1]},
          'g': {'kind': 'prop', 'look': 'scenery', 'place': 'lifeguard', 'dir': 0, 'name': 'The lifeguard is out swimming'}, 'y': {'kind': 'prop', 'look': 'scenery', 'place': 'palm', 'dir': i % 4, 'name': 'A palm tree'}}
    for k, c in enumerate('abde'):
        one, two = SUN[(k + i) % 4]
        lg[c] = {'kind': 'prop', 'look': 'person', 'place': 'towel', 'dir': 0, 'name': 'Sunbathers', **nxt(anim=one, **{'raise': .05}), 'with': [nxt(anim=two, **{'raise': .05})]}
    lg['p'] = {'kind': 'prop', 'look': 'person', 'place': 'parasol', 'dir': 0, 'name': 'In the shade', **nxt(), 'with': [nxt()]}
    lg['t'] = {'kind': 'prop', 'look': 'person', 'place': 'talk', 'dir': 0, 'name': 'Two friends', **nxt(), 'with': [nxt()]}
    lg['u'] = {'kind': 'prop', 'look': 'person', 'place': 'surfboards', 'dir': 0, 'name': 'Surfers', **nxt(), 'with': [nxt()]}
    assert next(it, None) is None
    grid = list(GRID)
    if i == 0:
        lg['S'] = {'kind': 'start', 'dir': 1}
        grid[4] = grid[4][:1] + 'S' + grid[4][2:]
    return {'id': fid, 'name': name, 'desc': desc, 'view': 'beach', 'on': 'earth', 'locked': True, 'traffic': False, 'grid': grid, 'legend': lg}


def events(i):
    fid, name, fig, level, _ = BEACHES[i]
    a, b, c, d = TEAMS[i]
    won = 'won-' + fid
    join = lambda text: [{'t': 'choice', 'title': name + ' volleyball', 'text': text, 'options': [{'label': 'Join the game', 'flag': 'join'}, {'label': 'Keep watching', 'flag': 'watch'}]},
                         {'t': 'flag', 'name': 'watch', 'value': False},
                         {'t': 'minigame', 'game': 'volleyball', 'ifFlag': 'join', 'at': 'V', 'title': name + ' volleyball', 'settings': f'points=7, level={level}', 'reward': 20 * level + 10, 'flag': won,
                          'text': 'First to seven, two points clear. ' + a + ' is your partner, against ' + b + ' and ' + c + '.'},
                         {'t': 'flag', 'name': 'join', 'value': False}]
    text = d + ' waves {you all|you} over. "I need a rest. Somebody take my place!"\n\n' + ['They play for fun here.', 'They play for fun here, and they keep a table of the results.', 'They play well, and they talk about angles.', 'They play well, and nobody calls for the ball.', 'They play to win.'][i]
    out = [{'when': 'bump', 'key': k, 'floor': fid, 'do': join(text)} for k in 'Vc']
    out += [{'when': 'bump', 'key': k, 'floor': fid, 'do': [{'t': 'say', 'title': {'a': 'On the towels', 'b': 'On the towels', 'd': 'On the towels', 'e': 'On the towels', 'p': 'In the shade', 't': 'Two friends', 'u': 'By the surfboards'}[k], 'text': '\n\n'.join(LINES[k][i])}]} for k in LINES]
    out += [{'when': 'step', 'key': 'W', 'floor': fid, 'do': [{'t': 'goto', 'floor': BEACHES[(i - 1) % 5][0], 'at': 'E'}]}, {'when': 'step', 'key': 'E', 'floor': fid, 'do': [{'t': 'goto', 'floor': BEACHES[(i + 1) % 5][0], 'at': 'W'}]}]
    return out


def story():
    moves = {'poses': beach_moves.poses, 'animations': beach_moves.animations}
    ev = [{'when': 'start', 'once': True, 'do': [{'t': 'say', 'title': 'Halcyon Beach', 'button': 'Take your shoes off',
          'text': 'No cargo, no contracts and no one shooting. The ship is parked behind the dunes, and Halcyon Beach has five coves in a row, with a volleyball net on every one.\n\nWalk through the wooden gateways to get from cove to cove. Walk up to a court to join the game.'}]}]
    for i in range(5):
        ev += events(i)
    return {'kind': 'story', 'id': 'halcyon-beach', 'title': 'A Day at Halcyon Beach', 'blurb': 'A day off on Earth: five coves, 90 people in their swimsuits, and a volleyball court on every beach where you can play in first person.', **moves,
            'minigames': [{'id': 'volleyball', 'name': 'Beach volleyball', 'file': GAME}],
            'chapters': [{'id': 'beach', 'title': 'A day off', 'start': {'floor': 'driftwood'}, 'goals': [{'id': 'play', 'text': 'Enjoy the day. Join a volleyball game on any beach'}], 'goal': 'play', 'bodies': [], 'floors': [floor(i) for i in range(5)], 'events': ev}]}


if __name__ == '__main__':
    s = story()
    ppl = [(p['race'], p['gender'], p['figure']) for f in s['chapters'][0]['floors'] for l in f['legend'].values() if l.get('look') == 'person' for p in [l] + l['with']]
    assert len(ppl) == len(set(ppl)) == 90, len(set(ppl))
    with zipfile.ZipFile(sys.argv[1], 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('story.json', json.dumps(s, ensure_ascii=False, indent=1))
        z.write(Path(__file__).parent / 'beach' / 'volleyball.js', GAME)
    print('90 people on five beaches,', Path(sys.argv[1]).stat().st_size, 'bytes')
