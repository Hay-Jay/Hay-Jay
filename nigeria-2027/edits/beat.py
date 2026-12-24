"""Original beat for the TikTok edits (made from scratch, no samples, so no copyright claims).
112.5 BPM = exactly 16 video frames per beat at 30fps.   python3 beat.py BEATS DROP OUT.wav"""
import sys, wave
import numpy as np
BEATS, DROP, OUT = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
SR = 48000; B = 16 / 30; N = int(BEATS * B * SR); rng = np.random.default_rng(7)
L = np.zeros(N + SR * 3); R = L.copy()
def add(sig, beat, g=1., pan=0.):
    i = int(beat * B * SR); L[i:i+len(sig)] += sig * g * (1 - max(pan, 0)); R[i:i+len(sig)] += sig * g * (1 + min(pan, 0))
T = lambda d: np.arange(int(d * SR)) / SR
def hp(x, k=1): 
    for _ in range(k): x = np.diff(x, prepend=0)
    return x
def lp(x, a):
    n = max(1, int(a)); return np.convolve(x, np.ones(n) / n, 'same')
t = T(.42); kick = np.tanh(2.6 * np.sin(2*np.pi*(46*t + 120/28*(1-np.exp(-28*t)))) * np.exp(-7.5*t))
t = T(.24); noise = rng.standard_normal(len(t))
clap = lp(hp(noise), 3) * sum(np.where(t >= o, np.exp(-(t-o)*q), 0) for o, q in ((0, 160), (.011, 160), (.023, 24))) * .9
t = T(.06); shaker = hp(rng.standard_normal(len(t)), 2) * np.sin(np.pi*np.minimum(t/.06, 1))**2 * .16
t = T(.2); hat = hp(rng.standard_normal(len(t)), 2) * np.exp(-22*t) * .12
def rim(f=1750): t = T(.07); return (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*1.51*t)) * np.exp(-75*t)
def conga(f): t = T(.22); return np.sin(2*np.pi*(f*t + f*.012*(1-np.exp(-40*t)))) * np.exp(-17*t)
def log(f, d=.5):   # amapiano-style log drum: pitch drop, saturated
    t = T(d); ph = 2*np.pi*(f*t + f*1.1/30*(1-np.exp(-30*t))); return np.tanh(3*np.sin(ph)*np.exp(-3.6*t)) * np.minimum(1, (d-t)/.03) * .8
def stab(notes, d=.34):
    t = T(d); s = sum(sum(np.sin(2*np.pi*440*2**((n-69)/12)*(1+det)*h*t)/h for h in range(1, 9)) for n in notes for det in (-.004, .004))
    return s / len(notes) * np.exp(-6.5*t) * np.minimum(1, t/.004) * .32
def pluck(n): t = T(.5); f = 440*2**((n-69)/12); return (np.sin(2*np.pi*f*t) + .35*np.sin(2*np.pi*f*3.93*t)*np.exp(-30*t)) * np.exp(-8*t)
hz = lambda n: 440*2**((n-69)/12)
roots = [33, 33, 29, 31]; chords = [(57, 60, 64, 67), (57, 60, 64, 67), (53, 57, 60, 64), (55, 59, 62, 67)]
mel = [(0, 76), (.75, 79), (1.5, 76), (2.25, 74), (2.75, 72), (3.5, 74)]
END = BEATS - 4           # last bar: one hit, then ring out
for bar in range(BEATS // 4 + 1):
    b0 = bar * 4; k = bar % 4
    for o, n in mel:
        b = b0 + o
        if b < END: add(pluck(n - (2 if k == 2 and n == 79 else 0)), b, .17 if b < DROP else .12, .35); add(pluck(n), min(b + .75, BEATS - 1), .05, -.5)
    for q in range(4):
        b = b0 + q
        if b >= END: continue
        for s in range(4): add(shaker, b + s/4, (.55 if b < DROP else 1) * (1 if s % 2 else .6), .25 if s % 2 else -.25)
        if b < DROP: 
            if b % 2 == 0: add(kick, b, .5)
            continue
        add(kick, b, .95); add(hat, b + .5, .9, -.2)
        if q in (1, 3): add(clap, b, .75)
    if DROP <= b0 < END:
        for o in (.75, 1.5, 2.75, 3.25): add(rim(), b0 + o, .16, .4)
        for o, f in ((.5, 210), (1.25, 280), (2.25, 210), (2.5, 280), (3.75, 330)): add(conga(f), b0 + o, .3, -.35)
        for o, d in ((0, .55), (.75, .3), (1.5, .5), (2.5, .3), (3, .3), (3.5, .3)): add(log(hz(roots[k] + (12 if o == 3 else 0)), d), b0 + o, .62)
        for o in (0, 1.5, 2.75): add(stab(chords[k]), b0 + o, .3)
# riser + snare roll into the drop
d = min(4, DROP) * B; t = T(d); add(hp(rng.standard_normal(len(t))) * (t/d)**2.4 * .3, DROP - min(4, DROP)); 
add(np.sin(2*np.pi*(180*t + 420*t**2/(2*d))) * (t/d)**2 * .12, DROP - min(4, DROP))
for i in range(8): add(clap, DROP - 1 + i/8, .12 + .05*i)
def boom(): t = T(1.9); return np.tanh(2.2*np.sin(2*np.pi*(34*t + 60/6*(1-np.exp(-6*t))))*np.exp(-2.1*t)) + lp(hp(rng.standard_normal(len(t))), 2)*np.exp(-3.4*t)*.4
add(boom(), 0, .55); add(boom(), DROP, .8); add(boom(), END, .85); add(stab((45, 57, 60, 64, 69), 2.0), END, .5)
i = int((DROP - .25) * B * SR); j = int(DROP * B * SR)
for X in (L, R): X[i:j] *= .12     # breath before the drop
X = np.stack([L[:N], R[:N]], 1); X = np.tanh(X / np.percentile(np.abs(X), 99.7) * 1.05); f = int(.5*SR); X[-f:] *= np.linspace(1, 0, f)[:, None]
X *= .84 / np.abs(X).max()
w = wave.open(OUT, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((X*32767).astype('<i2').tobytes()); w.close()
