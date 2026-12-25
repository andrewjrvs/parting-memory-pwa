"""Puts stories in the game's story library, or takes them out.

    python3 tools/library.py add STORY.zip      adds the story, or replaces the version that is there
    python3 tools/library.py remove ID          takes it out
    python3 tools/library.py stamp ID           after changing its story.json, models or pictures here: gives it a new version
    python3 tools/library.py list               shows what is there

It writes stories/library.json, which the game reads, and stories/<id>/ with the story, its models and its pictures.
"""
import base64, hashlib, json, re, shutil, sys, zipfile
from pathlib import Path

SHELF = Path(__file__).resolve().parent.parent / 'stories'
LIST = SHELF / 'library.json'
MAX_FILE = 32 * 1024 * 1024  # the most claude.ai takes for one file


def key(data):  # the same as keyOf() in stories.js
    return hashlib.sha256(data).hexdigest()[:40]


def read_zip(path):
    """The story, the bytes of its story.json, and {file: bytes} for the models, pictures and mini-games it names. Paths work as in readZip() in stories.js."""
    with zipfile.ZipFile(path) as z:
        names = [n for n in z.namelist() if not n.endswith('/') and not re.search(r'(^|/)(__MACOSX|\.[^/]*)(/|$)', n)]
        found = sorted((n for n in names if n.lower().rsplit('/', 1)[-1] == 'story.json'), key=lambda n: n.count('/'))
        if not found:
            sys.exit('There is no story.json in that zip.')
        text, folder, models = z.read(found[0]), found[0][:-len('story.json')], {}
        story = json.loads(text.decode('utf-8-sig'))
        for m in (story.get('models') or []) + (story.get('pictures') or []) + (story.get('minigames') or []):
            f = m['file']
            if not re.fullmatch(r'[\w-]+(\.[\w-]+)*(/[\w-]+(\.[\w-]+)*)*', f, re.A):
                sys.exit(f'Rename {f}: use only letters, digits, hyphens, underscores and dots.')
            if folder + f not in names:
                sys.exit(f'The story names {f}, which is not at that path in the zip.')
            models[f] = z.read(folder + f)
    return story, text, models


def add(path, stories):
    story, text, models = read_zip(path)
    sid = str(story.get('id') or '')
    if story.get('kind') != 'story' or not re.fullmatch(r'[A-Za-z0-9-]{1,40}', sid):
        sys.exit('The story needs "kind": "story" and an id of letters, digits and hyphens, up to 40.')
    files, entries = {'story.json': text}, []
    for f, data in models.items():
        files[f + '.json'] = json.dumps({'format': 'port-titan-glb', 'glb': base64.b64encode(data).decode()}).encode()
        entries.append({'file': f, 'key': key(data), 'bytes': len(files[f + '.json'])})
        if len(files[f + '.json']) > MAX_FILE:
            sys.exit(f'{f} is too big for the library. A model can be up to 24 MB.')
    version = key(','.join([key(text)] + sorted({m['key'] for m in entries})).encode())
    shutil.rmtree(SHELF / sid, ignore_errors=True)
    for name, data in files.items():
        (SHELF / sid / name).parent.mkdir(parents=True, exist_ok=True)
        (SHELF / sid / name).write_bytes(data)
    entry = {'id': sid, 'title': story.get('title') or 'Untitled story', 'blurb': story.get('blurb') or '', 'folder': sid, 'version': version,
             'bytes': len(text), 'models': entries}
    at = next((i for i, s in enumerate(stories) if s['id'] == sid), len(stories))
    stories[at:at + 1] = [entry]
    print(f'{entry["title"]}: {len(entries)} models and pictures, {sum(map(len, files.values())) / 1e6:.1f} MB to download')


def stamp(sid, stories):
    entry = next((s for s in stories if s['id'] == sid), None)
    if not entry:
        sys.exit(f'The library has no story with the id {sid}.')
    text = (SHELF / sid / 'story.json').read_bytes()
    story = json.loads(text.decode('utf-8-sig'))
    entry['models'] = []
    for m in (story.get('models') or []) + (story.get('pictures') or []) + (story.get('minigames') or []):
        file = SHELF / sid / (m['file'] + '.json')
        if not file.exists():
            sys.exit(f'The story names {m["file"]}, but {file.name} is not in its folder.')
        data = file.read_bytes()
        entry['models'].append({'file': m['file'], 'key': key(base64.b64decode(json.loads(data)['glb'])), 'bytes': len(data)})
    entry.update(title=story.get('title') or 'Untitled story', blurb=story.get('blurb') or '', bytes=len(text),
                 version=key(','.join([key(text)] + sorted({m['key'] for m in entry['models']})).encode()))
    print(f'{entry["title"]}: version {entry["version"][:8]}')


def main():
    stories = json.loads(LIST.read_text(encoding='utf-8'))['stories'] if LIST.exists() else []
    args = sys.argv[1:]
    if len(args) == 2 and args[0] == 'add':
        add(args[1], stories)
    elif len(args) == 2 and args[0] == 'remove':
        if not any(s['id'] == args[1] for s in stories):
            sys.exit(f'The library has no story with the id {args[1]}.')
        stories = [s for s in stories if s['id'] != args[1]]
        shutil.rmtree(SHELF / args[1], ignore_errors=True)
    elif len(args) == 2 and args[0] == 'stamp':
        stamp(args[1], stories)
    elif args == ['list']:
        for s in stories:
            print(s['id'], '-', s['title'])
        return
    else:
        sys.exit(__doc__)
    SHELF.mkdir(exist_ok=True)
    LIST.write_text(json.dumps({'format': 'port-titan-library', 'stories': stories}, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')


main()
