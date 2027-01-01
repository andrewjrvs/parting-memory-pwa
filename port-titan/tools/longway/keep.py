"""Puts pictures that stage.js took into the story: python3 tools/longway/keep.py DIR. Then run tools/longway.py again."""
import sys
from pathlib import Path
from extra import put,ALT
for f in sorted(Path(sys.argv[1]).glob('*.jpg')):
    if f.stem in ALT:put('pictures/%s.jpg'%f.stem,f.read_bytes())
    else:print(f.stem,'has no words in pictures.json')
