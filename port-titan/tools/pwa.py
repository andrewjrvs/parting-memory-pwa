"""Builds the installable version of Port Titan, for any static web host with https.

    python3 tools/pwa.py OUT_FOLDER        (run in the game's folder)

It copies the game, swaps the scripts and fonts it loads from other sites for the copies in pwa/lib, adds the
manifest, icons and service worker from pwa/, and lists every file with its hash in sw.js. Run it again after any
change to the game: players get an "Update and restart" button on the title screen, and download only what changed.
"""
import hashlib, json, re, shutil, subprocess, sys
from pathlib import Path

if len(sys.argv) != 2 or sys.argv[1].startswith('-'):
    sys.exit(__doc__)
SRC, OUT = Path(__file__).resolve().parent.parent, Path(sys.argv[1]).resolve()
if OUT.exists() and any(OUT.iterdir()) and not (OUT / 'sw.js').exists():
    sys.exit(f'{OUT} holds something else. Name a new folder.')
if OUT == SRC or OUT in SRC.parents:
    sys.exit('Name a folder outside the game.')
shutil.rmtree(OUT, ignore_errors=True)
OUT.mkdir(parents=True)

page = (SRC / 'index.html').read_text(encoding='utf-8')
# The files in game/ become one, and every script is made smaller. That takes esbuild, which npx fetches; without it the game is only larger.
MINIFY = ['npx', '--yes', 'esbuild@0.25.12', '--minify', '--charset=utf8', '--log-level=warning', '--target=es2022']
parts = re.findall(r'<script src="(game/[^"]+)"></script>\n', page)
if not parts or ''.join(f'<script src="{p}"></script>\n' for p in parts) not in page:
    sys.exit('The scripts of game/ in index.html are not together. Update tools/pwa.py.')
game = '(()=>{\n' + '\n'.join((SRC / p).read_text(encoding='utf-8') for p in parts) + '})();\n'
page = page.replace(''.join(f'<script src="{p}"></script>\n' for p in parts), '<script src="game.js"></script>\n')
PAGES = ('editor.html', 'replies.html', 'ask.html')
for name in re.findall(r'<script src="([^":]+)"></script>', page + ''.join((SRC / p).read_text(encoding='utf-8') for p in PAGES)):
    if name != 'game.js':
        shutil.copy(SRC / name, OUT / name)
for p in PAGES:
    shutil.copy(SRC / p, OUT / p)
shutil.copytree(SRC / 'packs', OUT / 'packs')
shutil.copytree(SRC / 'stories', OUT / 'stories')
shutil.copytree(SRC / 'llm', OUT / 'llm')
shutil.copytree(SRC / 'pwa', OUT, dirs_exist_ok=True)


def swap(text, old, new):
    if text.count(old) != 1:
        sys.exit(f'The game has {text.count(old)} of this, expected 1. Update tools/pwa.py:\n{old}')
    return text.replace(old, new)


page, n = re.subn(r'<link rel="preconnect" href="https://fonts\.googleapis\.com">\n<link href="https://fonts\.googleapis\.com/[^"]*" rel="stylesheet">',
                  '''<link rel="stylesheet" href="lib/fonts.css">
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#070a14">
<link rel="icon" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-180.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Port Titan">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">''', page)
if n != 1:
    sys.exit('The font links in index.html changed. Update tools/pwa.py.')
page = re.sub(r'<meta name="claude:search" content="([^"]*)">', r'<meta name="description" content="\1">', page)
page = swap(page, 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'lib/three.min.js')
game = swap(game, 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js', 'lib/GLTFLoader.js')
game = swap(game, 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/SkeletonUtils.js', 'lib/SkeletonUtils.js')
# The service worker keeps the models, so the game's own store would hold a second copy of each.
# has still notes them, since only a model that is in the browser may leave the memory (freeModels). On a full disk the service worker may not have kept it.
game = swap(game, 'const charLoads={};', "if('serviceWorker'in navigator)Object.assign(modelStore,{get:async()=>null,async put(key){const e=navigator.serviceWorker.controller&&navigator.storage&&await navigator.storage.estimate().catch(()=>null);if(e&&e.quota-e.usage>5e7)this.has.add(key);return false;}});\nconst charLoads={};")
# On a slow device the moving title backdrop can hold up the browser's check for a new version, so app.js pauses it.
game = swap(game, "if(state==='title'){crewL", "if(state==='title'&&window.ptQuiet);else if(state==='title'){crewL")
page = swap(page, '</body>', '<script src="app.js"></script>\n</body>')
(OUT / 'index.html').write_text(page, encoding='utf-8')
(OUT / 'game.js').write_text(game, encoding='utf-8')
scripts = sorted(p for p in OUT.glob('*.js') if p.name not in ('sw.js', 'app.js'))
before = sum(p.stat().st_size for p in scripts)
try:
    subprocess.run([*MINIFY, '--allow-overwrite', f'--outdir={OUT}', *map(str, scripts)], check=True, timeout=180)
    print(f'scripts: {before//1000} KB, {sum(p.stat().st_size for p in scripts)//1000} KB once minified')
except (OSError, subprocess.SubprocessError) as e:
    for p in scripts:  # one that it was writing may be cut short
        if p.name != 'game.js':
            shutil.copy(SRC / p.name, p)
    (OUT / 'game.js').write_text(game, encoding='utf-8')
    print('The scripts are not minified:', e)
for f in ('index.html', *PAGES, 'game.js'):
    left = re.findall(r'(?:src=|href=|url\(|["\'])["\']?(https?://[^"\')\s]+)', (OUT / f).read_text(encoding='utf-8'))
    left = [u for u in left if 'www.w3.org' not in u]
    if left:
        sys.exit(f'{f} still loads from other sites, so it would fail offline: {left}')


def at_start(p):  # needed to open the game; the character, foe and ship models come when they are first used, a library story when it is added
    if p.startswith('stories/'):
        return p == 'stories/library.json'
    return not p.startswith('packs/') or p.endswith('/pack.json') or p.startswith(('packs/anims/', 'packs/weapons/', 'packs/props/crate.', 'packs/props/med.', 'packs/props/terminal.'))


files = {}
for f in sorted(OUT.rglob('*')):
    p = f.relative_to(OUT).as_posix()
    if f.is_file() and p != 'sw.js' and not p.endswith('LICENSE.txt'):
        data = f.read_bytes()
        files[p] = [hashlib.sha256(data).hexdigest()[:12], len(data), int(at_start(p))]
listing = json.dumps(files, separators=(',', ':'))
worker = (OUT / 'sw.js').read_text(encoding='utf-8')
worker = swap(worker, '/*FILES*/{}', listing)
worker = swap(worker, '__VERSION__', hashlib.sha256(listing.encode()).hexdigest()[:10])
(OUT / 'sw.js').write_text(worker, encoding='utf-8')
first = sum(v[1] for v in files.values() if v[2])
print(f'{OUT}: {len(files)} files, {sum(v[1] for v in files.values())/1e6:.0f} MB, of which {first/1e6:.1f} MB to start')
