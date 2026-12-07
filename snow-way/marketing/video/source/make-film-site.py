"""Builds site-film.html: a copy of the website with a small hook so the film scripts can direct the 3D street.
The live website is not changed."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '../../../website/index.html')).read()
head = '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0}[hidden]{display:none!important}</style></head><body>'
html = head + src + '</body></html>'
reps = [
    ('if(mode==="story") story(pS,dt,now); else builder(dt,now);', 'if(window.__film) window.__film(API,dt,now); else if(mode==="story") story(pS,dt,now); else builder(dt,now);'),
    ('const beatEls=[...scrolly', 'const API={T,R,scene,cam,crew,pose,mat,M,C,box,add,lumpGeo,glow,plow,spray,flakes,ground,wantPos,wantTgt,camPos,camTgt,Zt,softTex,glowTex,sidingOf,get L(){return L},get lot(){return lot},get strips(){return strips},get roadSnow(){return roadSnow},get ridge(){return ridge},get SC(){return SC},setH(v,snap){hTarget=v; if(snap) hCur=v;},setRidge(v){ridgeForm=v},refresh(){pending=true}};\n  const beatEls=[...scrolly'),
    ('const heavy=mode==="story"?', 'const heavy=window.__heavy!=null?window.__heavy:mode==="story"?'),
    ('const ease=Math.min(1,dt*(mode==="story"?6:3.5));', 'const ease=window.__film?1:Math.min(1,dt*(mode==="story"?6:3.5));'),
]
for a, b in reps:
    assert html.count(a) == 1, 'website changed, update the hook: ' + a[:50]
    html = html.replace(a, b)
open(os.path.join(HERE, 'site-film.html'), 'w').write(html)
print('wrote site-film.html')
