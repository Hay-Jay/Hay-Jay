"""Soundtrack for Video 1 "Wild Regina": synthesized music + sound effects, narration ducked on top.
No samples, nothing to license. Usage: python3 audio1.py out.wav"""
import sys, wave
import numpy as np

SR = 44100
DUR = 49.0
N = int(SR * DUR)
rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N)       # music bus
FL = np.zeros(N); FR = np.zeros(N)     # effects bus (not ducked as hard)

def tv(d): return np.arange(int(d * SR)) / SR
def lp(x, fc, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** (2 * order)), len(x))
def hp(x, fc, order=2):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); f[0] = 1e-9
    return np.fft.irfft(X / np.sqrt(1 + (fc / f) ** (2 * order)), len(x))
def bp(x, lo, hi): return hp(lp(x, hi), lo)
def place(sig, t, gain=1.0, pan=0.0, bus='m'):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0: return
    j = min(N, i + len(sig)); s = sig[max(0, -i): j - i] * gain; i = max(0, i)
    a, b = (L, R) if bus == 'm' else (FL, FR)
    a[i:j] += s * (1 - max(0, pan)); b[i:j] += s * (1 + min(0, pan))
def env(d, a=0.01, r=0.1):
    t = tv(d); return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, np.maximum(0, (d - t)) / max(r, 1e-4))
def midi(n): return 440 * 2 ** ((n - 69) / 12)

# ---------- instruments ----------
def pad(freqs, d, bright=1800, gain=0.05):
    t = tv(d); s = np.zeros(len(t))
    for f in freqs:
        for det in (-0.004, 0.0, 0.005):
            ph = rng.random(); s += ((t * f * (1 + det) + ph) % 1 - 0.5)
    s = lp(s, bright); return s * env(d, 0.8, 1.2) * gain
def pluck(f, d=0.6):                      # Karplus-Strong pizzicato (vectorised per period)
    n = max(2, int(SR / f)); m = int(d * SR) // n + 1; out = np.empty(m * n); prev = rng.uniform(-1, 1, n)
    for p in range(m):
        out[p * n:(p + 1) * n] = prev; prev = 0.498 * (prev + np.roll(prev, -1))
    out = out[: int(d * SR)]; return lp(out, 3500) * env(d, 0.002, 0.08) * 0.4
def harp(f, d=1.6):
    t = tv(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) + 0.1 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 3) * env(d, 0.003, 0.2) * 0.12
def bassoon(f, d):
    t = tv(d); vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t)
    ph = np.cumsum(f * vib) / SR; s = np.sign(np.sin(2 * np.pi * ph)) * 0.6 + np.sin(2 * np.pi * ph * 2) * 0.3
    return lp(s, 900) * env(d, 0.04, 0.08) * 0.07
def bell(f, d=1.4):
    t = tv(d); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 3.5) * 0.1
def kick(g=1):
    t = tv(0.35); f = 45 + 110 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * g
def clap():
    t = tv(0.2); n = hp(rng.standard_normal(len(t)), 900)
    return n * (np.exp(-t * 28) + 0.5 * np.exp(-((t - 0.012) * 380) ** 2)) * 0.3
def hat(o=False):
    t = tv(0.12 if o else 0.05); n = hp(rng.standard_normal(len(t)), 6000)
    return n * np.exp(-t * (20 if o else 75)) * 0.16
def bass(f, d=0.45):
    t = tv(d); w = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 6))
    return w * env(d, 0.008, 0.05) * np.exp(-t * 3) * 0.3
def stab(freqs, d=0.25):
    t = tv(d); s = sum(np.sign(np.sin(2 * np.pi * f * t)) * 0.4 + np.sin(2 * np.pi * f * t) for f in freqs)
    return lp(s, 2600) * np.exp(-t * 11) * 0.06
def noise(d): return rng.standard_normal(int(d * SR))
def whoosh(d, rise=True, fc=1500):
    t = tv(d); e = (t / d) ** 2 if rise else np.exp(-t * 4)
    return lp(noise(d), fc) * e * 0.6
def riser(d):
    t = tv(d); f = 200 + 1800 * (t / d) ** 2
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15 + lp(noise(d), 4000) * 0.35
    return s * (t / d) ** 2

# ---------- sound effects ----------
def creak(d=0.5):
    t = tv(d); f = 330 + 160 * np.sin(2 * np.pi * 2.3 * t) + 60 * np.sin(2 * np.pi * 9 * t)
    ph = np.cumsum(f) / SR; s = ((ph % 1) - 0.5) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 38 * t)))
    return bp(s, 250, 2200) * env(d, 0.03, 0.12) * 0.28
def crunch(g=1):
    d = 0.16; t = tv(d); n = noise(d) * (rng.random(len(t)) > 0.55)
    return bp(n, 700, 5000) * np.exp(-t * 22) * 0.25 * g
def scrape(d, pitch=1.0):
    t = tv(d); n = noise(d); s = bp(n, 1500 * pitch, 6000 * pitch) * (0.7 + 0.3 * np.sin(2 * np.pi * 31 * t))
    return s * env(d, 0.03, 0.06) * 0.22
def thump(g=1):
    t = tv(0.3); f = 70 + 60 * np.exp(-t * 30)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) + lp(noise(0.3), 600) * np.exp(-t * 25) * 0.5) * 0.6 * g
def crack():
    t = tv(0.25); s = hp(noise(0.25), 1200) * np.exp(-t * 60) * 1.1 + np.sin(2 * np.pi * 120 * t) * np.exp(-t * 30) * 0.6
    return s * 0.7
def slide_down(d=0.7):
    t = tv(d); f = 1100 * np.exp(-t * 2.4); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.02, 0.15) * 0.14
def rumble(d):
    t = tv(d); n = lp(noise(d), 120) * 3.5; saw = lp(((t * 46) % 1 - 0.5), 300) * 0.8
    return (n + saw) * env(d, 1.0, 0.6) * 0.5
def beep():
    t = tv(0.16); return np.sign(np.sin(2 * np.pi * 1040 * t)) * env(0.16, 0.005, 0.01) * 0.05
def horn(d=0.5):
    t = tv(d); s = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (233, 294)) * 0.5
    return lp(s, 1500) * env(d, 0.02, 0.06) * 0.12

# D major-ish doc palette
Dmaj7 = [midi(n) for n in (50, 57, 61, 66)]; Bm7 = [midi(n) for n in (47, 54, 57, 62)]; Gmaj7 = [midi(n) for n in (43, 50, 54, 59)]; A6 = [midi(n) for n in (45, 52, 57, 61)]
PROG = [Dmaj7, Bm7, Gmaj7, A6]

# 0-9.1: majestic opening, wind, harp arpeggios
w = lp(noise(10.5), 500); place(w * env(10.5, 1.5, 2.0) * 0.32, 0, bus='f')
for k in range(3): place(pad(PROG[k], 3.6, 1400, 0.055), k * 3.0, 0.9)
for k, n in enumerate([62, 66, 69, 73, 74, 73, 69, 66, 62, 66, 69, 71, 74, 78, 81, 78]):
    place(harp(midi(n + 12)), 0.4 + k * 0.5, pan=(-0.35 if k % 2 else 0.35))
# 9.1-24.4: comic pizzicato + bassoon (cheeky nature-doc comedy), D minor-ish
BPM = 104; B = 60 / BPM
pz = [62, 69, 65, 69, 64, 69, 67, 69, 62, 69, 65, 69, 61, 64, 67, 64]
t0 = 9.15
k = 0
while t0 + k * B / 2 < 21.6:
    t = t0 + k * B / 2; n = pz[k % 16]
    if not (19.55 < t < 21.0): place(pluck(midi(n - 12), 0.4), t, 0.9, pan=0.25 if k % 2 else -0.25)
    k += 1
for t, n, d in [(9.2, 50, 0.35), (10.35, 53, 0.35), (11.5, 57, 0.6), (12.4, 55, 0.25), (12.7, 53, 0.25), (13.05, 52, 0.5), (14.2, 49, 0.9),
                (15.2, 50, 0.3), (15.8, 50, 0.3), (16.4, 53, 0.5), (17.6, 52, 0.3), (18.2, 50, 0.6)]:
    place(bassoon(midi(n), d), t, 1.0, pan=-0.1)
place(pad([midi(n) for n in (38, 45, 50)], 10.4, 700, 0.03), 9.1)
# time-lapse: double-speed pizzicato, higher
k = 0
while 21.75 + k * B / 4 < 24.0:
    place(pluck(midi(pz[k % 16]), 0.25), 21.75 + k * B / 4, 0.8, pan=0.3 if k % 2 else -0.3); k += 1
# sfx: door, footsteps, shovel, crack
place(creak(0.55), 11.88, 1.0, bus='f')
for t in (12.3, 12.75, 13.15): place(crunch(0.8), t, 1.0, bus='f')
for c in (15.15, 16.7, 18.25):
    place(scrape(0.5), c, 1.0, bus='f'); place(thump(0.5), c + 0.68 * 1.55 + 0.45, 1.0, bus='f')
place(scrape(0.45), 19.0, 1.0, bus='f')
place(crack(), 19.75, 1.0, bus='f'); place(slide_down(0.8), 19.9, 1.0)
for c in np.arange(21.75, 23.6, 0.5): place(scrape(0.16, 1.4), c, 0.9, bus='f'); place(thump(0.35), c + 0.34 + 0.25, 1.0, bus='f')
place(stab(Dmaj7, 0.4), 23.8, 1.4)   # proud little ta-da
place(bell(midi(86)), 23.85, 0.8); place(bell(midi(90)), 23.95, 0.8)
# 24.4-26.8: the plow
place(rumble(3.4), 24.0, 1.0, bus='f')
for k in range(5): place(beep(), 24.2 + k * 0.42, 1.0, pan=0.4, bus='f')
place(horn(0.45), 24.9, 1.0, bus='f')
place(whoosh(0.9, True, 2500), 24.85, 1.0, bus='f'); place(whoosh(0.9, False, 2500), 25.75, 0.9, bus='f')
place(lp(noise(0.6), 3000) * np.exp(-tv(0.6) * 6) * 0.5, 25.82, 1.0, bus='f')   # snow wave
place(thump(1.1), 26.22, 1.0, bus='f')
place(pad([midi(n) for n in (38, 44, 50)], 2.6, 500, 0.035), 24.3)                 # low tension drone
# 26.8-29.88: a new species. Swell + riser
place(pad([midi(n) for n in (50, 57, 62, 66, 69)], 3.3, 2400, 0.06), 26.75, 1.0)
place(riser(2.9), 26.95, 0.9)
for k, n in enumerate([74, 78, 81, 86]): place(bell(midi(n)), 27.0 + k * 0.7, 0.7)
# 29.88-33.8: the drop (time-lapse)
BB = 0.5; drop = 29.88
for b in range(int((33.8 - drop) / BB)):
    t = drop + b * BB; ch = PROG[(b // 2) % 4]
    place(kick(), t, 0.9)
    if b % 2: place(clap(), t, 1.0)
    place(hat(), t + BB / 2, 1.0, pan=0.3); place(hat(), t, 0.5, pan=-0.3)
    place(bass(ch[0] / 2), t, 1.0); place(bass(ch[0], 0.18), t + BB * 0.75, 0.5)
    place(stab(ch), t + (BB / 2 if b % 2 else 0), 1.0)
for k in range(2): place(pad(PROG[k * 2 % 4], 2.0, 2200, 0.04), drop + k * 2.0, 0.9)
for k in range(32): place(scrape(0.09, 1.6), drop + 0.1 + k * 0.12, 0.35, pan=(0.4 if k % 2 else -0.4), bus='f')
place(whoosh(0.4, True, 3000), 29.45, 0.8)
# 33.8-39.0: warm and dry (mellow, soft beat)
for b in range(int((39.0 - 33.8) / 0.6)):
    t = 33.8 + b * 0.6; place(kick(0.5), t, 0.5); place(hat(), t + 0.3, 0.45)
for k in range(3): place(pad(PROG[(k + 2) % 4], 2.0, 1300, 0.05), 33.8 + k * 1.75, 0.9)
for k, n in enumerate([78, 74, 69, 74, 78, 81, 78, 74]): place(harp(midi(n)), 34.0 + k * 0.62, 0.8, pan=0.3 if k % 2 else -0.3)
place(bell(midi(86)), 37.85, 0.8); place(bell(midi(90)), 37.95, 0.7); place(bell(midi(93)), 38.3, 0.7)
# 39.0-49: end card
place(whoosh(0.5, True, 2500), 38.75, 0.8)
for b in range(int((46.5 - 39.25) / 0.5)):
    t = 39.25 + b * 0.5; ch = PROG[(b // 2) % 4]
    place(kick(0.7), t, 0.7)
    if b % 2: place(clap(), t, 0.6)
    place(hat(), t + 0.25, 0.6, pan=0.3); place(bass(ch[0] / 2), t, 0.8)
for k in range(4): place(pad(PROG[k % 4], 2.0, 1800, 0.045), 39.25 + k * 1.8, 0.9)
for tt in (39.25, 39.45, 40.4, 44.1, 44.9, 45.4): place(bell(midi(86 if tt < 44 else 90)), tt, 0.5)
place(pad([midi(n) for n in (50, 57, 62, 66, 69, 74)], 2.6, 2400, 0.06), 46.5, 1.1)
place(kick(), 46.5, 1.0); place(bell(midi(86), 2.2), 46.5, 0.9); place(bell(midi(90), 2.2), 46.55, 0.8)

# ---------- narration + ducking ----------
import os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
def readwav(p):   # decodes the narration mp3 next to this script
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, p.replace('.wav', '.mp3')), '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<i2').astype(float) / 32768
VO = np.zeros(N)
for i, at in enumerate([0.6, 9.3, 15.2, 21.9, 26.8, 34.0, 39.3]):
    v = readwav(f'vo/L{i + 1}.wav'); v = v / max(1e-6, np.abs(v).max()) * 0.92
    j = min(N, int(at * SR) + len(v)); VO[int(at * SR):j] += v[: j - int(at * SR)]
# envelope follower (block RMS, then smoothed)
blk = 441; rms = np.sqrt(np.convolve(VO ** 2, np.ones(blk) / blk, 'same'))
act = (rms > 0.02).astype(float)
k = int(0.35 * SR); act = np.convolve(act, np.ones(k) / k, 'same'); act = np.clip(act * 2.5, 0, 1)
duck_m = 1 - 0.62 * act; duck_f = 1 - 0.35 * act
mix_l = L * duck_m * 0.9 + FL * duck_f + VO * 1.0
mix_r = R * duck_m * 0.9 + FR * duck_f + VO * 1.0
mix = np.stack([mix_l, mix_r], 1)
fade = np.ones(N); fade[-int(1.2 * SR):] = np.linspace(1, 0, int(1.2 * SR)); fade[: int(0.03 * SR)] = np.linspace(0, 1, int(0.03 * SR))
mix *= fade[:, None]
mix = np.tanh(mix * 1.3) / np.tanh(1.3)
mix /= np.abs(mix).max() / 0.95
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[1])
