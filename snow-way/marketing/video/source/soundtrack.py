"""Synthesize an 18 s soundtrack for the Snow Way ad (no samples, no licensing).
0-3 s quiet snowy intro · 3-6 s plow rumble and beeps, riser · 6 s beat drops with the logo · 13 s end card · final chord."""
import sys, wave
import numpy as np

SR = 44100
DUR = 18.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)
BEAT = 0.5  # 120 BPM

def place(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i >= N: return
    s = sig[: j - i] * gain
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))

def tvec(d): return np.arange(int(d * SR)) / SR
def lowpass(x, k):  # simple one-pole
    y = np.empty_like(x); a = k; acc = 0.0
    for n in range(len(x)): acc += a * (x[n] - acc); y[n] = acc
    return y
def hp(x): return np.diff(x, prepend=0.0)

def kick():
    t = tvec(0.35); f = 45 + 110 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
def clap():
    t = tvec(0.18); n = hp(hp(rng.standard_normal(len(t))))
    return n * (np.exp(-t * 30) + 0.4 * np.exp(-((t - 0.012) * 400) ** 2)) * 0.35
def hat(open_=False):
    t = tvec(0.12 if open_ else 0.05); n = hp(hp(hp(rng.standard_normal(len(t)))))
    return n * np.exp(-t * (18 if open_ else 70)) * 0.12
def bass(f, d=0.45):
    t = tvec(d); w = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7))
    return w * np.minimum(1, t / 0.01) * np.exp(-t * 3.2) * 0.33
def pad(freqs, d):
    t = tvec(d); s = sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t) for f in freqs)
    env = np.minimum(1, t / 0.35) * np.minimum(1, (d - t) / 0.4)
    return s * env * 0.06
def bell(f, d=1.2):
    t = tvec(d); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 4) * 0.12
def stab(freqs):
    t = tvec(0.22); s = sum(np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * t) for f in freqs)
    return lowpass(s, 0.18) * np.exp(-t * 12) * 0.07
def whoosh(d=0.9, rise=True):
    t = tvec(d); n = rng.standard_normal(len(t))
    env = (t / d) ** 2 if rise else np.exp(-t * 5)
    return lowpass(n, 0.08) * env * 0.5
def pop():
    t = tvec(0.12); f = 500 + 900 * t / 0.12
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 35) * 0.5
def beep():
    t = tvec(0.16); return np.sign(np.sin(2 * np.pi * 1040 * t)) * np.minimum(1, t / 0.005) * np.minimum(1, (0.16 - t) / 0.01) * 0.06
def rumble(d):
    t = tvec(d); n = lowpass(rng.standard_normal(len(t)), 0.01) * 6
    saw = ((t * 52) % 1 - 0.5) * 0.5
    env = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6)
    return (n + lowpass(saw, 0.05)) * env * 0.35

# chords (A minor feel, bright): Am F C G
CH = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 261.6, 329.6], [196, 246.9, 293.7]]
ROOT = [110, 87.3, 130.8, 98]

# 0-3 s: snowy intro, wind and bells
place(lowpass(rng.standard_normal(int(3.4 * SR)), 0.02) * np.concatenate([np.linspace(0, 1, int(0.8 * SR)), np.ones(int(3.4 * SR) - int(0.8 * SR))]) * 0.5, 0)
place(pad(CH[0], 1.6), 0.1); place(pad(CH[1], 1.6), 1.6)
for k, f in enumerate([1318.5, 1568, 1760, 1568, 1975.5, 1760]):
    place(bell(f), 0.25 + k * 0.45, pan=(-0.4 if k % 2 else 0.4))
# 3-6 s: plow
place(rumble(3.2), 3.0, 1.0)
for k in range(6): place(beep(), 3.7 + k * 0.42, pan=0.2)
place(pad(CH[2], 1.6), 3.0); place(pad(CH[3], 1.4), 4.6)
for k in range(8): place(hat(), 3.0 + k * 0.25, 0.7)
place(whoosh(1.0, True), 5.0, 1.1)
# 6-16 s: the drop
place(pop(), 6.35, 0.9)
for b in range(int((16.0 - 6.0) / BEAT)):
    t = 6.0 + b * BEAT; bar = int(b // 4) % 4
    place(kick(), t, 0.9)
    if b % 2 == 1: place(clap(), t, 1.0)
    place(hat(), t + BEAT / 2, 1.0, pan=0.3); place(hat(), t, 0.6, pan=-0.3)
    place(bass(ROOT[bar]), t, 1.0); place(bass(ROOT[bar] * 2, 0.2), t + BEAT * 0.75, 0.5)
    if b % 4 in (0, 2): place(stab(CH[bar]), t + (BEAT * 0.5 if b % 4 == 2 else 0), 1.0)
for k in range(10): place(pad(CH[k % 4], 2.0), 6.0 + k * 2.0, 0.8)
# end card: whoosh in, pops on each line, final chord and bell
place(whoosh(0.5, True), 12.55, 0.9); place(whoosh(0.7, False), 13.05, 0.6)
for tt in (13.25, 13.6, 14.1): place(pop(), tt, 0.7)
place(pad([220, 277.2, 329.6, 440], 2.0), 16.0, 1.4)
place(kick(), 16.0, 1.0); place(bell(1760, 2.0), 16.0); place(bell(2217.5, 2.0), 16.05)

mix = np.stack([L, R], axis=1)
fade = np.ones(N); fade[-int(0.6 * SR):] = np.linspace(1, 0, int(0.6 * SR)); fade[: int(0.05 * SR)] = np.linspace(0, 1, int(0.05 * SR))
mix *= fade[:, None]
mix = np.tanh(mix * 1.6) / np.tanh(1.6)
mix /= max(1e-9, np.abs(mix).max()) / 0.89
pcm = (mix * 32767).astype("<i2")
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("wrote", sys.argv[1], f"{DUR}s")
