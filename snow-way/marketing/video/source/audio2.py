"""Soundtrack for Video 2 ("In Regina, everyone… except me"). Reuses the instruments from audio1.py.
Moody minor beat for "everyone…", a record scratch, then a bright groove for "…except me". Usage: python3 audio2.py out.wav"""
import sys, wave
import numpy as np
exec(open(__file__.replace('audio2.py', 'audio1.py')).read().split('# D major-ish doc palette')[0])
DUR = 17.6; N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N); FL = np.zeros(N); FR = np.zeros(N)
B = 0.55; T3 = 18 * B; T5 = 26 * B

def snare():
    t = tv(0.22); n = bp(noise(0.22), 900, 7000)
    return (n * np.exp(-t * 18) * 0.5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.4) * 0.5
def keys(freqs, d):
    t = tv(d); s = sum(np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6) for f in freqs)
    return s * np.exp(-t * 1.6) * env(d, 0.005, 0.2) * 0.07
def sub808(f, d):
    t = tv(d); ff = f * (1 + 0.6 * np.exp(-t * 40)); return np.tanh(np.sin(2 * np.pi * np.cumsum(ff) / SR) * 1.6) * np.exp(-t * 2.2) * env(d, 0.004, 0.06) * 0.38
def scratch(d=0.32):
    t = tv(d); rate = np.sin(2 * np.pi * 3.2 * t / d) * 1.0
    ph = np.cumsum(np.abs(rate) * 900 + 80) / SR; s = bp(noise(d), 400, 3000) * 0.5 + np.sin(2 * np.pi * ph) * 0.4
    return s * env(d, 0.01, 0.05) * 0.6

# "everyone…": A minor, half-time feel
Am = [midi(n) for n in (57, 60, 64)]; F_ = [midi(n) for n in (53, 57, 60)]; Dm = [midi(n) for n in (50, 53, 57)]; E7 = [midi(n) for n in (52, 56, 59, 62)]
CH1 = [Am, F_, Dm, E7]
for bar in range(5):
    t = bar * 4 * B
    if t >= T3 - 0.01: break
    ch = CH1[bar % 4]
    place(keys(ch, 4 * B), t, 1.0); place(keys([f * 2 for f in ch], 2 * B), t + 2 * B, 0.5, pan=0.3)
    place(sub808(ch[0] / 2, 1.6), t, 1.0)
for b in range(18):
    t = b * B
    if b % 4 == 0: place(kick(), t, 0.85)
    if b % 4 == 2: place(snare(), t, 0.9)
    if b % 4 == 3: place(kick(0.6), t + B / 2, 0.7)
    place(hat(), t + B / 2, 0.8, pan=0.25); place(hat(), t, 0.45, pan=-0.25)
for t in (0.0, 6 * B, 12 * B): place(whoosh(0.35, False, 3000), t, 0.5)
# sfx: neighbour 1 shovelling (0-6.6), neighbour 2 chopping the ridge (3.3-6.6), back creak at 6.6
for c0 in np.arange(-0.3, 12 * B, 1.1):
    if c0 >= 0: place(scrape(0.38), c0, 0.8 if c0 < 6 * B else 0.35, bus='f')
for c0 in np.arange(-0.1, 12 * B + 0.5, 0.55):
    th = c0 + 0.55 * 0.62
    if 6 * B <= th < 12 * B: place(thump(0.8), th, 1.0, bus='f'); place(crunch(1.2), th + 0.01, 1.0, bus='f')
place(crack() * 0.5, 12 * B + 0.15, 1.0, bus='f'); place(slide_down(0.6), 12 * B + 0.3, 0.8)
# record scratch into the drop
place(scratch(0.3), T3 - 0.28, 1.0)
# "…except me": bright groove in D major, 4-on-the-floor-ish
Dm7 = [midi(n) for n in (62, 66, 69, 73)]; G7 = [midi(n) for n in (55, 59, 62, 66)]; Bm = [midi(n) for n in (59, 62, 66)]; A7 = [midi(n) for n in (57, 61, 64, 67)]
CH2 = [Dm7, G7, Bm, A7]
for b in range(int((17.0 - T3) / B)):
    t = T3 + b * B; ch = CH2[(b // 2) % 4]
    place(kick(), t, 0.9)
    if b % 2: place(clap(), t, 1.0)
    place(hat(), t + B / 2, 1.0, pan=0.3); place(hat(True), t + B * 0.75, 0.4, pan=-0.3)
    place(bass(ch[0] / 2, 0.4), t, 1.0); place(bass(ch[0] / 2 * 1.5, 0.2), t + B * 0.5, 0.6)
    place(stab(ch, 0.3), t + (B / 2 if b % 2 else 0), 1.1)
for k in range(5): place(pad(CH2[k % 4], 2 * B * 1.05, 2600, 0.045), T3 + k * 2 * B, 0.9)
for k, n in enumerate([78, 81, 85, 86, 85, 81]): place(bell(midi(n)), T3 + 0.05 + k * B * 0.5, 0.6, pan=0.3 if k % 2 else -0.3)
place(riser(1.0), T5 - 1.0, 0.5)
for tt in (T5 + 0.05, T5 + 0.3, T5 + 0.6, T5 + 1.1): place(bell(midi(86)), tt, 0.45)
place(pad([midi(n) for n in (50, 57, 62, 66, 69, 74)], 1.4, 2400, 0.06), 16.2, 1.0); place(kick(), 16.2, 1.0); place(bell(midi(90), 1.4), 16.2, 0.8)

mix = np.stack([L * 0.9 + FL, R * 0.9 + FR], 1)
fade = np.ones(N); fade[-int(0.9 * SR):] = np.linspace(1, 0, int(0.9 * SR)); fade[: int(0.02 * SR)] = np.linspace(0, 1, int(0.02 * SR))
mix *= fade[:, None]; mix = np.tanh(mix * 1.5) / np.tanh(1.5); mix /= np.abs(mix).max() / 0.95
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[1])
