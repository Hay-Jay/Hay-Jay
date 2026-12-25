"""Rebuild only the Studio page (index.html) when the rendered videos aren't on this machine.

    python3 hub/rebuild_page.py <saved live index.html> <out index.html>

Takes the DATA block from a saved copy of the live page, adds each episode's script timings from
build/<account>/<episode>/timeline.json (make_voice.py rebuilds those in seconds, no rendering needed),
and puts it into the current hub/template.html. Publish the result as index.html alone: the videos
and pictures already on the page stay as they are.
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, HERE)
from make_hub import script_of

live, out = sys.argv[1], sys.argv[2]
m = re.search(r'const DATA = (.*?);\nconst BRIGHT', open(live).read(), re.S)
data = json.loads(m.group(1))
n = 0
for a in data['accounts']:
    for e in a['episodes']:
        sc = script_of(os.path.join(HERE, 'build', a['id'], e['id'], 'timeline.json'))
        if sc:   # the voice must match the published video, so the lengths have to agree
            assert abs(sc['dur'] - e['seconds']) < 0.15, (e['id'], sc['dur'], e['seconds'])
            e['script'] = sc; n += 1
blob = json.dumps(data, ensure_ascii=False).replace('</', '<\\/')
open(out, 'w').write(open(os.path.join(HERE, 'hub', 'template.html')).read().replace('/*__DATA__*/null', blob))
print(f'{n} episodes with script timings -> {out}')
