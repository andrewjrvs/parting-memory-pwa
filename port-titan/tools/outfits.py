"""Makes the swimsuits and yoga outfits of all looks from one body for each origin, gender and outfit.

    python3 tools/outfits.py <folder with the bodies> <scratch folder> [filter ...] [-jobs 4]

The bodies are <origin>-<swim|yoga>-<m|f>.b.glb, upright and facing +Z. A filter is a part of a name such as martian-yoga-colonist.
Generic, engineer and scientist get the head of their own look. The soldiers wear helmets, except on Terra and Mercury, so a soldier has
the head the swim body came with, and the ninja the one the yoga body came with, unmasked. The ninjas
themselves are <origin>-ninja-<m|f>.b.glb, and become ninja-<gender>.gltf.json. simplify.mjs needs @gltf-transform and
meshoptimizer: set NODE_DIR to a folder that has them in node_modules. The results are packs/<origin>s/<outfit>-<look>-<gender>.gltf.json.
"""
import os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
PACKS = os.path.join(HERE, '..', 'packs')
LOOKS = ('colonist', 'engineer', 'scientist', 'ninja', 'soldier')
ORIGINS = ('terran', 'martian', 'mercurian', 'venusian', 'jovian', 'saturnian', 'uranian', 'neptunian', 'holo')

# How far the underside of the chin is below the head bone, in heights of the model, x 1000: read off the profile of each model.
BODY = {'terran': (42, 37, 34, 39), 'martian': (36, 34, 32, 33), 'venusian': (29, 32, 29, 35), 'jovian': (48, 42, 40, 35),
        'saturnian': (30, 37, 39, 34), 'uranian': (30, 45, 33, 26), 'neptunian': (34, 37, 26, 37)}  # swim m, f, yoga m, f
HEAD = {'terran': (34, 34, 34, 27, 29, 24, 40, 32), 'martian': (28, 41, 48, 36, 37, 34), 'mercurian': (18, 17, 45, 21, 23, 22, 14, 34),
        'venusian': (34, 25, 21, 29, 12, 14), 'jovian': (34, 57, 88, 34, 60, 45), 'saturnian': (21, 26, 36, 29, 31, 27),
        'uranian': (32, 37, 36, 29, 32, 37), 'neptunian': (52, 39, 55, 16, 38, 35), 'holo': (29, 22, 29, 23, 16, 23)}  # colonist m, f, engineer ...
# The skin of soldiers and ninjas, whose heads came with the bodies.
SKIN = {'terran': ('', ''), 'martian': ('98,118,56', '112,122,66'), 'venusian': ('190,82,92', '205,155,70'), 'jovian': ('214,142,100', '224,160,118'),
        'saturnian': ('214,196,214', '176,152,196'), 'uranian': ('132,186,208', '158,206,226'), 'neptunian': ('44,74,128', '34,66,130')}  # soldier, ninja
# Mercurians are the Terran bodies rebuilt out of cubes: skin for each look, man and woman, and the colours of cubes.py -paint.
CUBE = {'colonist': ('152,180,208', '160,186,226'), 'engineer': ('130,145,171', '113,152,210'), 'scientist': ('149,182,218', '50,160,220'),
        'soldier': ('138,148,172', '138,148,172'), 'ninja': ('158,182,232', '158,182,232')}
PAINT = {'swimm': '70,72,80>92,44,160;30,30,36>92,44,160;225,220,215>246,176,46', 'swimf': '30,30,140>92,44,160;18,18,90>92,44,160',
         'yogam': '140,165,155>30,146,150;95,120,110>30,146,150;55,60,55>24,118,124', 'yogaf': '30,190,185>30,146,150;20,120,120>30,146,150;55,60,55>24,118,124;107,98,93>24,118,124',
         'legs': '75,75,75>50,48,72;35,35,35>50,48,72;70,165,160>50,48,72'}
# The ninjas themselves: what is done to each body as it came from the generator.
TONE = {'martian-m': '112,122,66 -hue 80,130 -sat .4 -light 40', 'saturnian-f': '176,152,196 -hue 5,40 -sat .3 -light 70',
        'neptunian-m': '34,66,130 -hue 5,40 -sat .4 -light 70', 'neptunian-f': '34,66,130 -hue -40,45 -sat .1 -light 36 -above .8'}
MASK = {'m': '.945,-.005,58,62,150', 'f': '.935,-.005,58,62,150'}  # hair above and behind this: the cloth over the face is as dark as the hair
NINJA_EYES = {g: ';'.join(f'{x},{y},8,.0085,24,26,40' for x in (-.0165, .0165)) + f';0,{y + .03},8,.0105,246,176,46' for g, y in (('m', .917), ('f', .897))}
EYES = ';'.join(f'{x},.893,8,.0085,24,26,40' for x in ('-.0145', '.0175')) + ';.0015,.927,8,.0105,246,176,46'  # and the jewel on the forehead
HUE = {'colonist': '235,35,30', 'engineer': '95,215,35', 'scientist': '50,95,225', 'ninja': '255,120,30', 'soldier': '235,195,20'}
# These looks have soft, young features, so outfits this light have an older woman's head from the same origin.
OTHER = {('neptunian', 'engineer', 'f'): ('noble', 41), ('neptunian', 'scientist', 'f'): ('clerk', 29), ('venusian', 'colonist', 'f'): ('noble', 38)}
MORE = {
    'terran-colonist-f': '-hair grow -reach 11 -low .7 -front -.01', 'terran-scientist-m': '-hair grow -reach 12 -low .82 -front 0',
    'terran-scientist-f': '-hair grow -reach 12 -low .81', 'martian-colonist-f': '-hair grow -reach 11 -low .6', 'martian-engineer-f': '-hair grow -reach 14 -low .5 -front .2',
    'venusian-colonist-m': '-hair grow -reach 16 -low .7 -front -.02 -bodytone 112,120,80', 
    'venusian-engineer-f': '-hair grow -reach 16 -low .7 -front -.02', 'uranian-engineer-m': '-bodytone 122,176,206',
    'jovian-colonist-m': '-drop 80,80,82,26', 'jovian-engineer-m': '-bodytone 226,165,125 -drop 60,110,115,22;30,50,55,18;100,155,165,22;35,40,42,12 -up -.022 -loose', 'jovian-scientist-m': '-bodytone 222,152,114 -drop 35,38,55,16', 'jovian-scientist-f': '-bodytone 222,158,122 -drop 30,32,50,16',
    'jovian-ninja-m': '-crown', 'jovian-ninja-f': '-crown', 'jovian-soldier-m': '-skinreach 14', 'jovian-soldier-f': '-crown', 'neptunian-soldier-m': '-skinreach 75',
    'venusian-soldier-f': '-skinreach 40 -crown', 'martian-ninja-m': '-skinreach 85 -crown', 'martian-soldier-m': '-skinreach 72 -crown',
    'venusian-scientist-f': '-hair grow -reach 9 -low .8', 'saturnian-colonist-m': '-hair grow -reach 12 -low .8', 'saturnian-colonist-f': '-hair grow -reach 10 -low .5',
    'saturnian-engineer-f': '-hair grow -reach 16 -low .5', 'uranian-colonist-f': '-hair grow -reach 10 -low .75 -front -.02',
    'holo-colonist-f': '-hair grow -reach 9 -low .8 -front -.01', 'holo-scientist-f': '-hair grow -reach 7 -low .6 -front -.02', 'mercurian-engineer-f': '-hair bones', 'mercurian-colonist-m': '-up .014', 'mercurian-engineer-m': '-up .01', 'mercurian-scientist-m': '-up .014', 'mercurian-soldier-f': '-up -.004',
}


def run(*a, **k):
    r = subprocess.run([str(x) for x in a], capture_output=True, text=True, **k)
    if r.returncode:
        raise RuntimeError(' '.join(map(str, a)) + '\n' + r.stderr[-1500:])
    return r.stdout.strip().splitlines()[-1] if r.stdout.strip() else ''


def cubes(src, tmp, kind, look, g):
    name = f'mercurian-{kind}-{look}-{g}'
    body, whole, blocks, out = f'{src}/terran-{kind}-{g}.b.glb', f'{tmp}/{name}.1.glb', f'{tmp}/{name}.2.glb', f'{tmp}/{name}.3.glb'
    k, man, skin = (kind == 'yoga') * 2 + (g == 'f'), ['-man'] * (g == 'm'), CUBE[look][g == 'f']
    # a plain skin tone first, so that the colours are easy to tell apart
    head = f'{src}/terran-yoga-{g}.b.glb' if look == 'ninja' else body
    run(sys.executable, f'{HERE}/headswap.py', body, head, whole, '-kind', kind, '-bodychin', -BODY['terran'][k] / 1000,
        '-chin', -BODY['terran'][k if head == body else 2 + (g == 'f')] / 1000, '-tone', '214,160,130', '-one', *man)
    flesh = f'214,160,130>{skin};150,108,86>{skin};250,200,170>{skin}'
    face = '38,28,24>58,62,150' if look == 'ninja' else ''
    run(sys.executable, f'{HERE}/cubes.py', whole, blocks, '-paint', PAINT[kind + g] + ';' + flesh, *(['-legs', '.462;' + PAINT['legs'] + ';' + flesh] if kind == 'yoga' else []), '-skin', ';'.join(filter(None, (flesh, face))),
        *(['-dab', EYES, '-grow', 1.35, '-neck', .838] if look == 'ninja' else []))
    note = 'own head'
    if look != 'ninja':
        chin = HEAD['mercurian'][LOOKS.index(look) * 2 + (g == 'f') if look != 'soldier' else 6 + (g == 'f')]
        note = run(sys.executable, f'{HERE}/headswap.py', blocks, f'{PACKS}/mercurians/{look}-{g}.gltf.json', out, '-kind', 'plain',
                   '-bodychin', -BODY['terran'][k] / 1000, '-chin', -chin / 1000, *MORE.get(f'mercurian-{look}-{g}', '').split())
        note += ' ' + run('node', f'{os.environ.get("NODE_DIR", HERE)}/simplify.mjs', out, out, 99999, 9000)
    end = f'{PACKS}/mercurians/{kind}-{look}-{g}.gltf.json'
    run(sys.executable, f'{HERE}/glbpack.py', out if look != 'ninja' else blocks, end)
    return f'{name}: {note}, {os.path.getsize(end) / 1e6:.2f} MB'


def ninja(src, tmp, origin, g):
    name, end = f'{origin}-ninja-{g}', f'{PACKS}/{origin}s/ninja-{g}.gltf.json'
    body, out, note = f"{src}/{'terran' if origin == 'mercurian' else origin}-ninja-{g}.b.glb", f'{tmp}/{origin}-ninja-{g}.glb', ''
    if origin == 'mercurian':
        skin, cloth = CUBE['ninja'][0], '46,40,92'
        flesh = f'236,188,161>{skin};219,161,131>{skin};175,110,80>{skin}'
        run(sys.executable, f'{HERE}/cubes.py', body, out, '-paint', f'52,47,45>{cloth};35,30,27>{cloth};77,76,75>66,60,124;112,110,107>66,60,124;150,147,143>66,60,124;150,92,86>246,176,46;14,12,11>30,26,62;97,48,46>246,176,46;66,28,33>246,176,46;{flesh}',
            '-skin', f'47,42,42>{cloth};25,20,18>{cloth};{flesh}', '-hair', MASK[g], '-dab', NINJA_EYES[g], '-grow', 1.35)
    else:
        shutil.copy(body, out)
        if origin == 'holo':
            note = run(sys.executable, f'{HERE}/onehue.py', out, out, *HUE['ninja'].split(','))
        elif f'{origin}-{g}' in TONE:
            note = run(sys.executable, f'{HERE}/skintone.py', out, out, *TONE[f'{origin}-{g}'].split())
        note += ' ' + run('node', f'{os.environ.get("NODE_DIR", HERE)}/simplify.mjs', out, out, 20000)
    run(sys.executable, f'{HERE}/glbpack.py', out, end)
    if origin == 'saturnian':
        run(sys.executable, f'{HERE}/ring.py', end, '-up', .078)
    os.remove(out)
    return f'{name}: {note}, {os.path.getsize(end) / 1e6:.2f} MB'


def make(src, tmp, origin, kind, look, g):
    if kind == 'ninja':
        return ninja(src, tmp, origin, g)
    if origin == 'mercurian':
        return cubes(src, tmp, kind, look, g)
    base = 'terran' if origin == 'holo' else origin
    name, body = f'{origin}-{kind}-{look}-{g}', f'{src}/{base}-{kind}-{g}.b.glb'
    out, k = f'{tmp}/{name}.glb', (kind == 'yoga') * 2 + (g == 'f')
    own = look == 'ninja' or look == 'soldier' and origin != 'terran'
    a = ['-kind', kind, '-bodychin', -BODY[base][k] / 1000] + ['-man'] * (g == 'm')
    if own:
        head = {'ninja': 'yoga', 'soldier': 'swim'}[look]
        donor = f'{src}/{base}-{head}-{g}.b.glb'
        if (base, look, g) == ('neptunian', 'ninja', 'f'):
            donor = f'{src}/neptunian-head-f.b.glb'
        a += ['-chin', -BODY[base][(head == 'yoga') * 2 + (g == 'f')] / 1000]
        tone = SKIN[base][look == 'ninja']
        a += ['-tone', tone] if tone else []
    else:
        donor = f'{PACKS}/{origin}s/{look}-{g}.gltf.json'
        if (origin, look, g) in OTHER:
            other, chin = OTHER[origin, look, g]
            donor = f'{PACKS}/{origin}s/{other}-{g}.gltf.json'
        else:
            chin = HEAD[origin][LOOKS.index(look) * 2 + (g == 'f') if look != 'soldier' else 6 + (g == 'f')]
        a += ['-chin', -chin / 1000]
    a += MORE.get(f'{origin}-{look}-{g}', '').split()
    if origin == 'holo':
        a += ['-hue', HUE[look]]
    note = run(sys.executable, f'{HERE}/headswap.py', body, donor, out, *a)
    small = f'{tmp}/{name}.small.glb'
    note += ' ' + run('node', f'{os.environ.get("NODE_DIR", HERE)}/simplify.mjs', out, small, 13000, 9000)
    end = f'{PACKS}/{origin}s/{kind}-{look}-{g}.gltf.json'
    run(sys.executable, f'{HERE}/glbpack.py', small, end)
    if origin == 'saturnian' and look != 'scientist':  # the scientists' heads bring their own
        run(sys.executable, f'{HERE}/ring.py', end)
    os.remove(out)
    return f'{name}: {note}, {os.path.getsize(end) / 1e6:.2f} MB'


if __name__ == '__main__':
    a = sys.argv[1:]
    jobs = int(a.pop(a.index('-jobs') + 1)) if '-jobs' in a else 4
    a = [x for x in a if x != '-jobs']
    src, tmp, want = a[0], a[1], a[2:]
    os.makedirs(tmp, exist_ok=True)
    if 'NODE_DIR' in os.environ:
        for f in ('simplify.mjs', 'besides.mjs'):
            shutil.copy(f'{HERE}/{f}', os.environ['NODE_DIR'])
    todo = [(o, k, l, g) for o in ORIGINS for k in ('swim', 'yoga') for l in LOOKS for g in 'mf'
            if not want or any(w in f'{o}-{k}-{l}-{g}' for w in want)]
    todo += [(o, 'ninja', '', g) for o in ORIGINS for g in 'mf' if not want or any(w in f'{o}-ninja-{g}' for w in want)]
    bad = 0
    with ThreadPoolExecutor(jobs) as pool:
        for t, f in [(t, pool.submit(make, src, tmp, *t)) for t in todo]:
            try:
                print(f.result(), flush=True)
            except Exception as e:
                bad += 1
                print('-'.join(t), 'FAILED', e, flush=True)
    sys.exit(bad > 0)
