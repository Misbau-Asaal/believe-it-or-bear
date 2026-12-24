"""29 Anglo-Zanzibar War: synthesized music bed + SFX as two stems (music.wav, sfx.wav). mix.py sets the levels.
A heroic sea open; a solemn minor waltz for the sultan's death; a pompous self-coronation march with a bugle fanfare;
a stern naval march with ship horns and a timpani ultimatum; a defiant stab as Khalid refuses; hammers, a ratchet and a
ticking clock building to nine; a thunderous bombardment of booms; a comic galop as he bolts; a lone descending bugle as
the flag comes down; then a cheeky heroic button."""
import numpy as np, wave

SR = 48000
FRAMES = 1421
DUR = FRAMES / 30
N = int(DUR * SR)
rng = np.random.default_rng(1896)
F = lambda f: f / 30
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
def lp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)
def hp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 - 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)
def bp_fast(x, lo, hi): return hp_fast(lp_fast(x, hi), lo)
def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i < N and j > i: buf[i:j] += sig[: j - i] * gain
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def fade_out(buf, a, b, clear_after=True):
    i0, i1 = int(a * SR), min(N, int(b * SR)); buf[i0:i1] *= np.linspace(1, 0, i1 - i0)
    if clear_after: buf[i1:] *= 0
def gate(buf, a, b):
    m = np.zeros(N, np.float32); m[int(a * SR):int(b * SR)] = 1; return buf * m

# ---------------- instruments ----------------
def clar(f, dur, bright=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    vib = 1 + 0.005 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.2)
    ph = 2 * np.pi * f * np.cumsum(vib) / SR
    s = np.sin(ph) + bright * 0.5 * np.sin(3 * ph) + bright * 0.25 * np.sin(5 * ph) + 0.1 * np.sin(2 * ph)
    a = np.minimum(1, t / 0.025) * np.clip((dur - t) / 0.06, 0, 1)
    return lp_fast((s * a).astype(np.float32), 3200)
def brass(fs, dur, cut=1600):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs:
        ph = 2 * np.pi * f * t + 0.003 * np.sin(2 * np.pi * 5 * t)
        s += sum(np.sin((k + 1) * ph) / (k + 1) ** 1.3 for k in range(8))
    a = np.minimum(1, t / 0.06) * np.clip((dur - t) / 0.15, 0, 1)
    return lp_fast((s * a).astype(np.float32), cut) / len(fs)
def pluck(f, dur=0.3, bright=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum((bright ** k) * np.sin(2 * np.pi * f * (k + 1) * t) / (k + 1) for k in range(6))
    return (s * env(n, 0.003, dur * 0.35)).astype(np.float32)
def brush(d=0.1):
    n = int(d * SR); t = np.arange(n) / SR
    return bp_fast((rng.standard_normal(n) * np.exp(-t * 30)).astype(np.float32), 1500, 7000) * 0.6
def snare(d=0.12):
    n = int(d * SR); t = np.arange(n) / SR
    return hp_fast((rng.standard_normal(n) * np.exp(-t * 35) * 0.7 + np.sin(2 * np.pi * 200 * t) * np.exp(-t * 25) * 0.4).astype(np.float32), 400)
def kick():
    n = int(0.35 * SR); t = np.arange(n) / SR; f = 48 + 60 * np.exp(-t * 25)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8)).astype(np.float32)
def woodblock(f0=1200):
    d = 0.08; n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t) * np.exp(-t * 60) + 0.3 * bp_fast(noise(d), 1500, 4000) * np.exp(-t * 80)).astype(np.float32)
def pad(fs, dur, wob=0.0):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs:
        for det in (-0.004, 0.004):
            s += np.sin(2 * np.pi * f * (1 + det) * t + wob * np.sin(2 * np.pi * 6 * t))
    a = np.minimum(1, t / 0.4) * np.clip((dur - t) / 0.4, 0, 1)
    return lp_fast((s * a / (2 * len(fs))).astype(np.float32), 1800)
def trombone(m, d, wob=0.0):
    n = int(d * SR); t = np.arange(n) / SR; w = 1 + wob * np.sin(2 * np.pi * 6 * t)
    ph = 2 * np.pi * midi(m) * np.cumsum(np.ones(n) * w) / SR
    s = sum(np.sin((k + 1) * ph) / (k + 1) ** 1.1 for k in range(10)) * np.minimum(1, t / 0.04) * np.clip((d - t) / 0.12, 0, 1)
    return lp_fast(s.astype(np.float32), 1100)


def harpsi(f, dur=0.5):
    """bright plucked string with a quick decay and a faint second string a hair sharp"""
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum((0.72 ** k) * np.sin(2 * np.pi * f * (k + 1) * (1 + 0.0004 * k * k) * t) for k in range(10))
    s += 0.35 * sum((0.6 ** k) * np.sin(2 * np.pi * f * 1.003 * (k + 1) * t) for k in range(6))
    return hp_fast((s * env(n, 0.002, dur * 0.3)).astype(np.float32) * 0.5, 120)
def organ(fs, dur):
    """barrel organ: a few sine stops with a little tremolo"""
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs: s += np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) + 0.25 * np.sin(6 * np.pi * f * t)
    a = np.minimum(1, t / 0.02) * np.clip((dur - t) / 0.05, 0, 1) * (1 + 0.15 * np.sin(2 * np.pi * 6.5 * t))
    return (s * a / (1.75 * len(fs))).astype(np.float32)
def roll(d, lo=0.2, hi=1.0):
    out = np.zeros(int(d * SR), np.float32); tt = 0.0; k = 0
    while tt < d - 0.07:
        g = lo + (hi - lo) * tt / d; sn = snare(0.07); i = int(tt * SR); out[i:i + len(sn)] += sn[: len(out) - i] * g * (0.8 + 0.2 * (k % 2)); tt += 0.045; k += 1
    return out


music = np.zeros(N, np.float32)

def fife(f, dur, bright=0.8):
    """a bright wooden flute: odd harmonics, breathy attack, light vibrato"""
    n = int(dur * SR); t = np.arange(n) / SR
    vib = 1 + 0.006 * np.sin(2 * np.pi * 6 * t) * np.minimum(1, t / 0.12)
    ph = 2 * np.pi * f * np.cumsum(vib) / SR
    s = np.sin(ph) + bright * 0.3 * np.sin(2 * ph) + bright * 0.18 * np.sin(3 * ph)
    s = s + 0.12 * bp_fast(rng.standard_normal(n).astype(np.float32), f * 0.8, f * 2.5) * np.exp(-t * 20)
    a = np.minimum(1, t / 0.015) * np.clip((dur - t) / 0.04, 0, 1)
    return lp_fast((s * a).astype(np.float32), 5000)
def slide(m0, m1, d, wob=0.012):
    """a trombone glissando from midi m0 to m1 (the deflating wah)"""
    n = int(d * SR); t = np.arange(n) / SR; m = m0 + (m1 - m0) * (t / d) ** 1.4
    f = midi(m) * (1 + wob * np.sin(2 * np.pi * 5.5 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin((k + 1) * ph) / (k + 1) ** 1.1 for k in range(10)) * np.minimum(1, t / 0.04) * np.clip((d - t) / 0.2, 0, 1)
    return lp_fast(s.astype(np.float32), 1200)
def timp(f0=55, d=1.2):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t) * np.exp(-t * 3) + 0.5 * np.sin(2 * np.pi * f0 * 1.5 * t) * np.exp(-t * 5) + lp_fast(noise(d), 300) * np.exp(-t * 18) * 0.5).astype(np.float32)

CH = {60: [64, 67, 72], 55: [62, 67, 71], 53: [65, 69, 72], 57: [64, 69, 72], 50: [65, 69, 74]}
# 1) the march: fife + snare + bass, 2 beats a bar, melody in eighths
def march(t0, t1, bpm=112, gain=1.0, fifes=True, tr=0):
    out = np.zeros(N, np.float32); b = 60 / bpm; k = 0; tt = t0
    roots = [60, 55, 60, 53, 60, 55, 57, 55]
    mel = [72, None, 72, 74, 76, None, 72, None, 79, None, 79, 77, 76, 74, 72, None,
           74, None, 74, 76, 77, None, 74, None, 76, 74, 72, 71, 72, None, 67, None]
    while tt < t1:
        bar, beat = k // 2, k % 2; r = roots[bar % 8] + tr
        if beat == 0: place(out, brass([midi(r - 24)], b * 0.5, 600), tt, 0.55 * gain); place(out, kick(), tt, 0.35 * gain)
        else:
            [place(out, brass([midi(m + tr)], b * 0.3, 1800), tt, 0.16 * gain) for m in CH[r - tr]]
            place(out, snare(0.1), tt, 0.22 * gain)
        place(out, snare(0.05), tt + b / 2, 0.08 * gain)
        if bar % 4 == 3 and beat == 1: [place(out, snare(0.05), tt + b / 2 + i * b / 8, 0.1 * gain) for i in range(4)]
        if fifes:
            for h in range(2):
                m = mel[(k * 2 + h) % len(mel)]
                if m: place(out, fife(midi(m + 12 + tr), b / 2 * 0.9), tt + h * b / 2, 0.2 * gain)
        k += 1; tt += b
    return out
# 2) the galop: fast oom-pah with a running fife line and snare on every beat
def galop(t0, t1, bpm=172, gain=1.0, tr=0):
    out = np.zeros(N, np.float32); b = 60 / bpm; k = 0; tt = t0
    roots = [60, 55, 60, 55, 53, 60, 55, 60]
    mel = [79, 77, 76, 77, 79, None, 72, None, 77, 76, 74, 76, 77, None, 71, None,
           76, 74, 72, 74, 76, 79, 84, 79, 77, 74, 71, 74, 72, None, 72, None]
    while tt < t1:
        bar, beat = k // 2, k % 2; r = roots[bar % 8] + tr
        if beat == 0: place(out, brass([midi(r - 24)], b * 0.45, 700), tt, 0.5 * gain); place(out, kick(), tt, 0.3 * gain)
        else: [place(out, brass([midi(m + tr)], b * 0.25, 2000), tt, 0.14 * gain) for m in CH[r - tr]]
        place(out, snare(0.07), tt, (0.12 if beat == 0 else 0.2) * gain)
        for h in range(2):
            m = mel[(k * 2 + h) % len(mel)]
            if m: place(out, fife(midi(m + 12 + tr), b / 2 * 0.85), tt + h * b / 2, 0.18 * gain)
        k += 1; tt += b
    return out
# 3) bunny pizzicato: bouncy staccato plucks with a woodblock on the offbeat
def pizz(t0, t1, bpm=144, gain=1.0, minor=False):
    out = np.zeros(N, np.float32); b = 60 / bpm; k = 0; tt = t0
    line = ([72, None, 76, None, 79, None, 76, None, 77, None, 81, None, 79, 77, 76, None] if not minor else
            [60, None, 63, None, 67, None, 66, None, 65, None, 63, None, 62, None, 59, None])
    while tt < t1:
        m = line[k % 16]
        if m: place(out, pluck(midi(m), 0.18, 0.55), tt, 0.4 * gain)
        if k % 4 == 0: place(out, pluck(midi((48 if (k // 8) % 2 == 0 else 43) - (12 if minor else 0)), 0.35, 0.3), tt, 0.5 * gain)
        if k % 4 == 2 and not minor: place(out, woodblock(1400 + 300 * ((k // 4) % 2)), tt, 0.12 * gain)
        k += 1; tt += b / 2
    return out
# 4) the court minuet (harpsichord, 3/4)
def minuet(t0, t1, bpm=120, gain=1.0):
    out = np.zeros(N, np.float32); b = 60 / bpm; k = 0; tt = t0
    roots = [55, 50, 55, 48, 55, 50, 52, 50]
    chords = {55: [67, 71, 74], 50: [66, 69, 74], 48: [64, 67, 72], 52: [64, 67, 71]}
    mel = [79, 78, 79, 81, 83, 79, 81, 79, 78, 76, 74, 76, 79, 76, 72, 74, 76, 72, 74, 76, 78, 74, 76, 78, 79, 81, 83, 81, 79, 78, 76, 74, 76, 78, 79, None]
    while tt < t1:
        bar, beat = k // 3, k % 3; r = roots[bar % 8]
        if beat == 0: place(out, harpsi(midi(r - 12), 0.7), tt, 0.55 * gain)
        else: [place(out, harpsi(midi(m), 0.35), tt, 0.16 * gain) for m in chords[r]]
        for h in range(2):
            m = mel[(k * 2 + h) % len(mel)]
            if m: place(out, harpsi(midi(m), 0.3), tt + h * b / 2, 0.3 * gain)
        k += 1; tt += b
    return out

sfx = np.zeros(N, np.float32)
def whoosh(d=0.5):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 1500) * np.sin(np.pi * t / d) ** 2 * 0.6).astype(np.float32)
def thunk(f0=90, d=0.3):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t * (1 + 0.6 * np.exp(-t * 40))) * np.exp(-t * 14) + lp_fast(noise(d), 1200) * np.exp(-t * 30) * 0.5).astype(np.float32)
def ting(f0=2093, d=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(f0, 4), (f0 * 1.5, 6), (f0 * 2, 8)]) * 0.3).astype(np.float32)
def pop(f0=None):
    d = 0.06; n = int(d * SR); t = np.arange(n) / SR; f0 = f0 or 600 + 900 * rng.random()
    return (np.sin(2 * np.pi * f0 * t * (1 - 0.5 * t / d)) * np.exp(-t * 90) + hp_fast(noise(d), 1500) * np.exp(-t * 140) * 0.8).astype(np.float32)
def drip():
    d = 0.14; n = int(d * SR); t = np.arange(n) / SR; f = 900 + 1400 * (t / d)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * 0.6).astype(np.float32)
def gloop(d=0.5):
    n = int(d * SR); t = np.arange(n) / SR; f = 140 + 60 * np.sin(2 * np.pi * 7 * t)
    return (lp_fast((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d)).astype(np.float32) + 0.3 * lp_fast(noise(d), 500), 900) * 0.7).astype(np.float32)
def hiss(d=0.8, lo=3000):
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), lo) * np.sin(np.pi * t / d) * 0.35).astype(np.float32)
def hum(d):
    n = int(d * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * 60 * k * t) / k for k in (1, 2, 3, 5)) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.7 * t)) + 0.15 * bp_fast(noise(d), 2000, 6000)
    return (s * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.2) * 0.4).astype(np.float32)
def clunk():
    a = thunk(70, 0.35); b = np.zeros_like(a); c = thunk(160, 0.2); j = int(0.04 * SR); b[j:j + len(c)] = c[: len(b) - j]; return a + 0.5 * b
def crinkle(d=0.6):
    n = int(d * SR); s = np.zeros(n, np.float32)
    for i in range(int(d * 60)):
        j = int(rng.random() * (n - 2000)); s[j:j + 600] += hp_fast(noise(600 / SR), 2500) * np.exp(-np.arange(600) / 80) * (0.3 + 0.7 * rng.random())
    return s * 0.6
def step(): return thunk(75, 0.12) * 0.6
def rattle(d, rate=14):
    n = int(d * SR); s = np.zeros(n, np.float32); m = int(0.05 * SR); tt = np.arange(m) / SR
    for i in range(int(d * rate)):
        j = int(i / rate * SR); g = (np.sin(2 * np.pi * (900 + 300 * (i % 3)) * tt) * np.exp(-tt * 80)).astype(np.float32)
        s[j:j + m] += g[: n - j] * (0.2 + 0.8 * i / (d * rate))
    return s
def boom():
    d = 1.6; n = int(d * SR); t = np.arange(n) / SR
    crack = hp_fast(noise(d), 1200) * np.exp(-t * 30) * 1.2
    low = lp_fast(noise(d), 220) * np.exp(-t * 4) * 2.2 + np.sin(2 * np.pi * 45 * t) * np.exp(-t * 5) * 0.8
    wet = bp_fast(noise(d), 300, 2500) * np.exp(-((t - 0.05) / 0.08) ** 2) * 1.0
    return (crack + low + wet).astype(np.float32)
def splat(d=0.35):
    n = int(d * SR); t = np.arange(n) / SR
    return (bp_fast(noise(d), 200, 1800) * np.exp(-t * 18) * 0.9).astype(np.float32)
def wub(d=0.5, f0=110):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t + 3 * np.sin(2 * np.pi * 6 * t)) * np.sin(np.pi * t / d) * 0.5).astype(np.float32)
def scrape(d):
    n = int(d * SR); t = np.arange(n) / SR
    grit = (rng.random(n) < 0.08).astype(np.float32) * rng.standard_normal(n).astype(np.float32)
    return (bp_fast(grit + 0.4 * noise(d), 150, 1600) * (0.6 + 0.4 * np.sin(2 * np.pi * 2.3 * t)) * np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.15) * 1.2).astype(np.float32)
def rumble(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 140) * 2.5 * np.exp(-t * 2.5)).astype(np.float32)
def boing(d=1.2, f0=180):
    n = int(d * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.6 * np.exp(-t * 3) * np.sin(2 * np.pi * 9 * t))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.4) * 0.5).astype(np.float32)
def tick(): return (hp_fast(noise(0.03), 3000) * np.exp(-np.arange(int(0.03 * SR)) / SR * 200)).astype(np.float32)
def paper(d=0.4):
    n = int(d * SR); t = np.arange(n) / SR
    return (bp_fast(noise(d), 1500, 6000) * np.sin(np.pi * t / d) * 0.35).astype(np.float32)
def rip(d=0.35):
    n = int(d * SR); t = np.arange(n) / SR
    return (bp_fast(noise(d), 800, 5000) * (0.5 + 0.5 * (rng.random(n) < 0.3)) * np.sin(np.pi * t / d) * 0.6).astype(np.float32)
def cricket(d):
    n = int(d * SR); t = np.arange(n) / SR
    g = ((t * 2.6) % 1 < 0.3).astype(np.float32) * (np.sin(2 * np.pi * 45 * t) > 0).astype(np.float32)
    return (np.sin(2 * np.pi * 4300 * t) * g * 0.25).astype(np.float32)
def tweet():
    d = 0.3; n = int(d * SR); t = np.arange(n) / SR; f = 3200 + 1200 * np.sin(np.pi * t / d * 3)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.4).astype(np.float32)
def kettle_whistle(d):
    n = int(d * SR); t = np.arange(n) / SR; f = 1400 + 1200 * t / d
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * np.minimum(1, t / 0.4) * 0.25 + hp_fast(noise(d), 4000) * 0.05).astype(np.float32)



def yip(f0=900):
    d = 0.16; n = int(d * SR); t = np.arange(n) / SR; f = f0 * (1.3 - 0.5 * t / d)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.5 * 0.7 + bp_fast(noise(d), 800, 3000) * np.exp(-t * 30) * 0.3).astype(np.float32)
def pant(d, rate=4.5):
    n = int(d * SR); t = np.arange(n) / SR
    return (bp_fast(noise(d), 600, 2600) * (0.5 + 0.5 * np.sin(2 * np.pi * rate * t)) ** 3 * 0.5).astype(np.float32)
def clink(f0=None):
    d = 0.12; n = int(d * SR); t = np.arange(n) / SR; f0 = f0 or 2500 + 2000 * rng.random()
    return (sum(np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * (60 + 20 * r)) for r in (1, 1.47, 2.09)) * 0.25).astype(np.float32)
def jingle(d, rate=10):
    out = np.zeros(int(d * SR), np.float32)
    for i in range(int(d * rate)):
        c = clink(); j = int((i + 0.3 * rng.random()) / rate * SR); out[j:j + len(c)] += c[: len(out) - j] * (0.5 + 0.5 * rng.random())
    return out
def bell(f0=1568, d=1.2):
    n = int(d * SR); t = np.arange(n) / SR
    return (sum(np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * k) for r, k in [(1, 3), (2.4, 5), (3.0, 7), (4.2, 9)]) * 0.25).astype(np.float32)
def crowd(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (bp_fast(noise(d), 300, 2200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t) * np.sin(2 * np.pi * 1.9 * t)) * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.3) * 0.35).astype(np.float32)
def scratch(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 3500) * (0.3 + 0.7 * (np.sin(2 * np.pi * 7 * t) > 0)) * 0.3).astype(np.float32)
def munch():
    d = 0.09; n = int(d * SR); t = np.arange(n) / SR
    return (bp_fast(noise(d), 400, 2500) * np.exp(-t * 50) * 0.6).astype(np.float32)
def paw():
    return thunk(60, 0.18) * 0.5
def grunt(f0=110, d=0.35):
    n = int(d * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.25 * np.sin(np.pi * t / d))
    return lp_fast((np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / d) * 0.25).astype(np.float32) + 0.2 * lp_fast(noise(d), 400), 900)


def squeak(f0=None):
    d = 0.09; n = int(d * SR); t = np.arange(n) / SR; f0 = f0 or 2400 + 1200 * rng.random(); f = f0 * (1 + 0.25 * np.sin(np.pi * t / d))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.35).astype(np.float32)
def patter(d, rate=18, lo=0.3, hi=1.0):
    """lots of little paws: soft taps scattered in time"""
    n = int(d * SR); s = np.zeros(n, np.float32); m = int(0.04 * SR); tt = np.arange(m) / SR
    for i in range(int(d * rate)):
        j = int(rng.random() * max(1, n - m)); g = lo + (hi - lo) * j / n
        tap = (lp_fast(noise(0.04), 900 + 600 * rng.random()) * np.exp(-tt * 90)).astype(np.float32)
        s[j:j + m] += tap * g * (0.5 + 0.5 * rng.random())
    return s
def click():
    a = thunk(1800, 0.03) * 0.4; b = thunk(1200, 0.04) * 0.5; out = np.zeros(int(0.12 * SR), np.float32)
    out[:len(a)] += a; j = int(0.06 * SR); out[j:j + len(b)] += b; return out
def crack():
    d = 0.25; n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 2000) * np.exp(-t * 60) * 1.6 + np.sin(2 * np.pi * 3000 * t) * np.exp(-t * 90) * 0.3).astype(np.float32)
def clop(f0=None):
    f0 = f0 or 500 + 200 * rng.random(); w = thunk(110, 0.1) * 0.4; wb = woodblock(f0) * 0.7; w[:len(wb)] += wb; return w
def gallop(d, rate=2.6):
    out = np.zeros(int(d * SR), np.float32)
    for i in range(int(d * rate)):
        for k, off in enumerate((0, 0.07, 0.16, 0.22)):
            c = clop(); j = int((i / rate + off) * SR)
            if j < len(out): out[j:j + len(c)] += c[: len(out) - j] * (0.7 + 0.3 * (k == 0))
    return out
def whinny(d=0.9):
    n = int(d * SR); t = np.arange(n) / SR; f = 700 * (1 - 0.35 * t / d) * (1 + 0.06 * np.sin(2 * np.pi * 14 * t))
    return lp_fast((np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.2 * np.sin(np.pi * t / d) ** 0.6).astype(np.float32), 2500) + bp_fast(noise(d), 1500, 4000) * 0.05
def growl(d=0.7, f0=70):
    n = int(d * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.3 * np.sin(2 * np.pi * 3 * t))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)) + 0.4 * lp_fast(noise(d), 300)
    return lp_fast((s * np.sin(np.pi * t / d)).astype(np.float32), 500)


def coo(d=0.6, f0=320):
    n = int(d * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.12 * np.sin(2 * np.pi * 7 * t)) * (1 - 0.15 * t / d)
    return lp_fast((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.7 * 0.5).astype(np.float32) + 0.05 * lp_fast(noise(d), 600), 900)
def whistle(d=0.7, f0=1800, f1=500):
    n = int(d * SR); t = np.arange(n) / SR; f = f0 + (f1 - f0) * (t / d) ** 1.3
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.15) * 0.3 + hp_fast(noise(d), 3000) * 0.04).astype(np.float32)
def crackle(d, rate=6):
    out = np.zeros(int(d * SR), np.float32)
    for i in range(int(d * rate)):
        j = int(rng.random() * (len(out) - 4000)); c = (hp_fast(noise(0.06), 900) * np.exp(-np.arange(int(0.06 * SR)) / SR * 70)).astype(np.float32); out[j:j + len(c)] += c * (0.3 + 0.7 * rng.random())
    return out
def beep(f0=1760, d=0.09):
    n = int(d * SR); t = np.arange(n) / SR; return (np.sign(np.sin(2 * np.pi * f0 * t)) * 0.12 * np.minimum(1, (d - t) / 0.01)).astype(np.float32)
def flaps(d, rate=9):
    out = np.zeros(int(d * SR), np.float32); m = int(0.07 * SR); tt = np.arange(m) / SR
    for i in range(int(d * rate)):
        j = int(i / rate * SR); s = (bp_fast(noise(0.07), 300, 2500) * np.sin(np.pi * tt / 0.07)).astype(np.float32); out[j:j + m] += s[: len(out) - j] * 0.8
    return out
def wind(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (bp_fast(noise(d), 200, 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * t)) * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.5) * 0.5).astype(np.float32)
def claps(d, rate=40):
    out = np.zeros(int(d * SR), np.float32)
    for i in range(int(d * rate)):
        j = int(rng.random() * (len(out) - 3000)); c = (bp_fast(noise(0.03), 800, 4000) * np.exp(-np.arange(int(0.03 * SR)) / SR * 120)).astype(np.float32); out[j:j + len(c)] += c * (0.4 + 0.6 * rng.random())
    return out * np.minimum(1, np.arange(len(out)) / SR / 0.3) * np.minimum(1, (d - np.arange(len(out)) / SR) / 0.5)
def boomBig():
    d = 1.4; n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 900) * np.exp(-t * 25) * 0.9 + lp_fast(noise(d), 180) * np.exp(-t * 3.5) * 2.6 + np.sin(2 * np.pi * 42 * t) * np.exp(-t * 4) * 0.9).astype(np.float32)

# music box hero theme (pluck + harpsichord), 3/4
def musicbox(t0, t1, bpm=96, gain=1.0):
    out = np.zeros(N, np.float32); b = 60 / bpm; k = 0; tt = t0
    mel = [76, 79, 84, 83, 79, 76, 74, 77, 81, 79, 77, 74, 72, 76, 79, 77, 76, 74, 72, None, None, 79, 77, 76]
    roots = [48, 43, 45, 41, 48, 43, 48, 43]
    while tt < t1:
        m = mel[k % len(mel)]
        if m: place(out, pluck(midi(m + 12), 0.5, 0.35), tt, 0.32 * gain)
        if k % 3 == 0: place(out, harpsi(midi(roots[(k // 3) % 8]), 0.6), tt, 0.3 * gain)
        k += 1; tt += b
    return out
# grim march: snare rhythm + low brass in minor
def grim(t0, t1, bpm=84, gain=1.0):
    out = np.zeros(N, np.float32); b = 60 / bpm; k = 0; tt = t0
    roots = [45, 45, 41, 43, 45, 45, 40, 45]
    while tt < t1:
        bar, beat = k // 4, k % 4; r = roots[bar % 8]
        if beat == 0: place(out, brass([midi(r - 12), midi(r - 5)], b * 1.8, 700), tt, 0.4 * gain); place(out, kick(), tt, 0.3 * gain)
        if beat == 2: place(out, brass([midi(r), midi(r + 3), midi(r + 7)], b * 1.6, 1200), tt, 0.16 * gain)
        place(out, snare(0.08), tt, (0.16 if beat % 2 else 0.08) * gain)
        if beat == 3: [place(out, snare(0.05), tt + i * b / 4, 0.07 * gain) for i in range(1, 4)]
        k += 1; tt += b
    return out
# heroic theme: brass melody over a gallop (major) or minor
def heroic(t0, t1, bpm=150, gain=1.0, minor=False):
    out = np.zeros(N, np.float32); b = 60 / bpm; k = 0; tt = t0
    mel = ([67, None, 72, 74, 76, None, 74, 72, 79, None, 77, 76, 74, None, 72, None] if not minor else [69, None, 72, 74, 76, None, 74, 72, 77, None, 76, 74, 72, None, 69, None])
    roots = [48, 48, 53, 55] if not minor else [45, 45, 41, 40]
    while tt < t1:
        r = roots[(k // 8) % 4]
        if k % 2 == 0: place(out, brass([midi(r - 12)], b * 0.8, 600), tt, 0.4 * gain); place(out, kick(), tt, 0.22 * gain)
        else: place(out, brass([midi(r + (3 if minor else 4)), midi(r + 7)], b * 0.5, 1600), tt, 0.13 * gain)
        place(out, snare(0.05), tt, (0.12 if k % 2 else 0.05) * gain)
        m = mel[k % 16]
        if m: place(out, brass([midi(m)], b * 0.95, 2600), tt, 0.24 * gain); place(out, fife(midi(m + 12), b * 0.9), tt, 0.1 * gain)
        k += 1; tt += b / 1
    return out


def organWaltz(t0, t1, bpm=156, gain=1.0):
    out = np.zeros(N, np.float32); b = 60 / bpm; tt = t0; k = 0
    walz = [76, 79, 84, 79, 77, 81, 84, 81, 76, 79, 84, 79, 74, 77, 79, 74]
    while tt < t1:
        beat = k % 3; r = [48, 43, 48, 43][(k // 3) % 4]
        if beat == 0: place(out, organ([midi(r)], b * 0.8), tt, 0.4 * gain)
        else: place(out, organ([midi(r + 16), midi(r + 19)], b * 0.5), tt, 0.18 * gain)
        place(out, organ([midi(walz[k % 16])], b * 0.9), tt, 0.22 * gain)
        k += 1; tt += b
    return out
def groove(t0, t1, bpm=112, gain=1.0):
    out = np.zeros(N, np.float32); b = 60 / bpm; tt = t0; k = 0
    bass = [48, 48, 55, 53, 48, 48, 51, 53]; arp = [72, 76, 79, 84, 79, 76]
    while tt < t1:
        place(out, kick(), tt, 0.4 * gain)
        if k % 2: place(out, claps(0.08, 200), tt, 0.25 * gain)
        place(out, pluck(midi(bass[k % 8] - 12), b * 0.9, 0.6), tt, 0.5 * gain)
        for h in range(2): place(out, pluck(midi(arp[(k * 2 + h) % 6]), b * 0.4, 0.4), tt + h * b / 2, 0.16 * gain)
        place(out, hiss(0.06, 7000), tt + b / 2, 0.15 * gain)
        k += 1; tt += b
    return out

def accordion(fs, dur, trem=5.5):
    """two slightly detuned reeds per note, bellows tremolo"""
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs:
        for det in (0.997, 1.003):
            ph = 2 * np.pi * f * det * t; s += np.sign(np.sin(ph)) * 0.3 + np.sin(ph) * 0.5 + 0.25 * np.sin(2 * ph)
    a = np.minimum(1, t / 0.03) * np.clip((dur - t) / 0.06, 0, 1) * (1 + 0.12 * np.sin(2 * np.pi * trem * t))
    return lp_fast((s * a / (2 * len(fs))).astype(np.float32), 2600)
def musette(t0, t1, bpm=168, gain=1.0, tr=0):
    """3/4 waltz: bass on 1, accordion chords on 2 and 3, a lilting accordion tune"""
    out = np.zeros(N, np.float32); b = 60 / bpm; tt = t0; k = 0
    roots = [50, 45, 50, 45, 43, 45, 50, 50]
    chords = {50: [62, 65, 69], 45: [61, 64, 67], 43: [62, 67, 70]}
    mel = [69, 74, 77, 76, 74, 73, 74, None, 69, 70, 69, 67, 64, 65, 67, 69, None, None,
           70, 74, 77, 79, 77, 76, 74, 73, 76, 74, None, None]
    while tt < t1:
        bar, beat = k // 3, k % 3; r = roots[bar % 8]
        if beat == 0: place(out, pluck(midi(r - 12 + tr), b * 0.9, 0.5), tt, 0.5 * gain)
        else: place(out, accordion([midi(m + tr) for m in chords[r]], b * 0.6), tt, 0.16 * gain)
        m = mel[k % len(mel)]
        if m: place(out, accordion([midi(m + 12 + tr)], b * 0.95), tt, 0.24 * gain)
        k += 1; tt += b
    return out
def honk():
    d = 0.5; n = int(d * SR); t = np.arange(n) / SR; f = np.where(t < 0.22, 330, 262)
    return lp_fast((np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.25 * np.minimum(1, t / 0.01) * np.clip((d - t) / 0.05, 0, 1)).astype(np.float32), 1800)

def fiddle(f, dur, vib=0.006):
    """a bowed string: a soft sawtooth with vibrato and a scratchy attack"""
    n = int(dur * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * f * np.cumsum(1 + vib * np.sin(2 * np.pi * 5.8 * t) * np.minimum(1, t / 0.15)) / SR
    s = sum(np.sin((k + 1) * ph) / (k + 1) for k in range(9)) + 0.06 * hp_fast(rng.standard_normal(n).astype(np.float32), 3000) * np.exp(-t * 25)
    a = np.minimum(1, t / 0.03) * np.clip((dur - t) / 0.05, 0, 1)
    return lp_fast((s * a * 0.6).astype(np.float32), 3400)
def tabor(d=0.16, f0=140):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t) * np.exp(-t * 22) * 0.8 + bp_fast(noise(d), 300, 3000) * np.exp(-t * 30) * 0.6).astype(np.float32)
def jig(t0, t1, bpm=132, gain=1.0, minor=False, slow=1.0, drums=True, fiddles=True):
    """6/8 folk jig: a pipe tune in quavers, the fiddle doubling an octave down, tabor on 1 and 4, a drone"""
    out = np.zeros(N, np.float32); b = 60 / bpm / 3 * slow; tt = t0; k = 0
    tune = [69, 72, 76, 74, 72, 71, 72, 69, 69, 67, 69, 71, 72, 74, 76, 74, 72, 74, 76, 79, 76, 74, 72, 71, 72, 71, 69, 67, 69, 72, 71, 69, 67, 69, None, None]
    while tt < t1:
        m = tune[k % len(tune)]
        if m:
            mm = m - (1 if minor and m % 12 in (4, 11) else 0)
            place(out, fife(midi(mm + 12), b * 0.92), tt, 0.2 * gain)
            if fiddles: place(out, fiddle(midi(mm), b * 0.95), tt, 0.16 * gain)
        if drums and k % 3 == 0: place(out, tabor(0.16, 140 if k % 6 == 0 else 180), tt, (0.4 if k % 6 == 0 else 0.28) * gain)
        if k % 6 == 0: place(out, fiddle(midi(45 if (k // 12) % 2 == 0 else 43), b * 5.8, 0.002), tt, 0.1 * gain)
        k += 1; tt += b
    return out
def chant(fs, dur):
    """a soft choir: detuned vowels"""
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs:
        for det in (0.996, 1.0, 1.004): ph = 2 * np.pi * f * det * t; s += np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)
    a = np.minimum(1, t / 0.5) * np.clip((dur - t) / 0.6, 0, 1)
    return bp_fast((s * a / (3 * len(fs))).astype(np.float32), 200, 2400)
def tap(f0=None):
    d = 0.07; n = int(d * SR); t = np.arange(n) / SR; f0 = f0 or 300 + 120 * rng.random()
    return (np.sin(2 * np.pi * f0 * t) * np.exp(-t * 70) * 0.5 + bp_fast(noise(d), 800, 4000) * np.exp(-t * 90) * 0.5).astype(np.float32)
def hammer():
    d = 0.2; n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 900 * t) * np.exp(-t * 60) * 0.5 + np.sin(2 * np.pi * 140 * t) * np.exp(-t * 30) * 0.6 + bp_fast(noise(d), 1500, 6000) * np.exp(-t * 80) * 0.5).astype(np.float32)
def piano(f, dur=0.5, bright=0.6):
    """an out-of-tune upright: two strings a little apart, a hammer knock"""
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum((bright ** k) * (np.sin(2 * np.pi * f * (k + 1) * t) + 0.6 * np.sin(2 * np.pi * f * 1.006 * (k + 1) * t)) / (k + 1) for k in range(7))
    return (s * env(n, 0.002, dur * 0.4) * 0.45 + bp_fast(noise(dur), 1500, 5000) * np.exp(-t * 120) * 0.05).astype(np.float32)
def rag(t0, t1, bpm=108, gain=1.0):
    """honky-tonk: stride bass (low note, chord) under a syncopated tune"""
    out = np.zeros(N, np.float32); b = 60 / bpm / 2; tt = t0; k = 0
    roots = [48, 48, 53, 53, 48, 55, 48, 48]; ch = {48: [64, 67, 72], 53: [65, 69, 72], 55: [62, 67, 71]}
    tune = [76, None, 79, 76, None, 74, 72, None, 74, 76, None, 72, 69, None, 72, None, 77, None, 76, 74, None, 72, 74, 76, 79, None, 76, None, 74, None, 72, None]
    while tt < t1:
        r = roots[(k // 4) % 8]
        if k % 2 == 0: place(out, piano(midi(r - 12 if k % 4 == 0 else r - 5), 0.4, 0.5), tt, 0.4 * gain)
        else: [place(out, piano(midi(m), 0.25, 0.5), tt, 0.12 * gain) for m in ch[r]]
        m = tune[k % len(tune)]
        if m: place(out, piano(midi(m + 12), 0.35, 0.7), tt, 0.28 * gain)
        k += 1; tt += b
    return out
def bugle(m, d):
    """a lone bugle: brass with a soft attack and vibrato"""
    n = int(d * SR); t = np.arange(n) / SR; ph = 2 * np.pi * midi(m) * np.cumsum(1 + 0.004 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / 0.3)) / SR
    s = sum(np.sin((k + 1) * ph) / (k + 1) ** 1.4 for k in range(8)) * np.minimum(1, t / 0.08) * np.clip((d - t) / 0.25, 0, 1)
    return lp_fast(s.astype(np.float32), 2200)
def cheers(d):
    return (crowd(d) * 1.4 + claps(d, 30) * 0.8).astype(np.float32)

def bark(f0=None):
    d = 0.18; n = int(d * SR); t = np.arange(n) / SR; f0 = f0 or 420 + 120 * rng.random(); f = f0 * (1.2 - 0.5 * t / d)
    return lp_fast((np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / d) ** 0.4 * 0.3).astype(np.float32) + 0.25 * bp_fast(noise(d), 500, 2500) * np.exp(-t * 20), 2600)
def engine(d, rate=9):
    n = int(d * SR); t = np.arange(n) / SR
    return lp_fast(((np.sin(2 * np.pi * rate * t) > 0.3).astype(np.float32) * (0.6 + 0.4 * np.sin(2 * np.pi * 60 * t)) * 0.4 + 0.15 * lp_fast(noise(d), 400)).astype(np.float32), 700)
def horn():
    d = 0.6; n = int(d * SR); t = np.arange(n) / SR; f = 320 + 80 * np.sin(np.pi * t / d)
    return lp_fast((np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / d) ** 0.5 * 0.25).astype(np.float32) + 0.05 * hp_fast(noise(d), 2000), 1600)
def steps(d, rate=3.0, f0=110):
    out = np.zeros(int(d * SR), np.float32)
    for i in range(int(d * rate)):
        s = thunk(f0 + (i % 2) * 15, 0.1) * 0.5; j = int(i / rate * SR); out[j:j + len(s)] += s[: len(out) - j]
    return out

def groan(d=1.6, f0=55):
    """a big steel tank groaning: a slow, wavering low tone with grit"""
    n = int(d * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.15 * np.sin(2 * np.pi * 0.9 * t) + 0.05 * np.sin(2 * np.pi * 7 * t))
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR) * 0.3
    return lp_fast((s * np.sin(np.pi * t / d) ** 0.7).astype(np.float32) + 0.15 * bp_fast(noise(d), 200, 900), 700)
def gull():
    d = 0.5; n = int(d * SR); t = np.arange(n) / SR; f = 1400 * (1 - 0.35 * t / d) * (1 + 0.04 * np.sin(2 * np.pi * 18 * t))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.6 * 0.25).astype(np.float32)
def roar(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 260) * 2.0 + bp_fast(noise(d), 300, 1400) * 0.5).astype(np.float32) * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.4)
def brushes(d, rate=2.2):
    out = np.zeros(int(d * SR), np.float32)
    for i in range(int(d * rate)):
        s = paper(0.3); j = int(i / rate * SR); out[j:j + len(s)] += s[: len(out) - j]
    return out

def meow(f0=620, d=0.55):
    n = int(d * SR); t = np.arange(n) / SR; f = f0 * (1 + 0.35 * np.sin(np.pi * t / d)) * (1 - 0.15 * t / d)
    s = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in (1, 2, 3)) * np.sin(np.pi * t / d) ** 0.8
    return bp_fast(s.astype(np.float32), 300, 3500) * 0.5
def hissS(d=0.6):
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 2500) * np.minimum(1, t / 0.03) * np.exp(-t * 2.5) * 0.7).astype(np.float32)
def purr(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 260) * (0.5 + 0.5 * np.sin(2 * np.pi * 25 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.45 * t)) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4) * 1.6).astype(np.float32)
def sea(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 500) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.18 * t) ** 2) * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.5) * 0.9).astype(np.float32)
def splashS(d=0.8):
    n = int(d * SR); t = np.arange(n) / SR
    return (bp_fast(noise(d), 400, 6000) * np.exp(-t * 5) * 0.9 + lp_fast(noise(d), 200) * np.exp(-t * 8) * 1.2).astype(np.float32)
def shiphorn(d=1.4, f0=110):
    n = int(d * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f0 * k * t) / k for k in (1, 2, 3, 4)) * np.minimum(1, t / 0.1) * np.clip((d - t) / 0.2, 0, 1)
    return lp_fast(s.astype(np.float32), 900) * 0.5
def guns(d, rate=1.3):
    out = np.zeros(int(d * SR), np.float32)
    for i in range(int(d * rate)):
        b = boomBig() * (0.3 + 0.3 * rng.random()); j = int((i + 0.4 * rng.random()) / rate * SR); out[j:j + len(b)] += b[: len(out) - j]
    return lp_fast(out, 900)

def waltzP(t0, t1, bpm=84, gain=1.0, minor=False):
    """a gentle upright-piano waltz: a low root on 1, soft chords on 2 and 3, a slow singing tune"""
    out = np.zeros(N, np.float32); b = 60 / bpm; tt = t0; k = 0
    roots = [45, 41, 48, 43] if minor else [48, 45, 41, 43]
    ch = {45: [60, 64, 69], 41: [60, 65, 69], 48: [60, 64, 67], 43: [59, 62, 67]}
    tune = ([76, None, 74, 72, None, 71, 72, None, None, 69, None, None, 72, None, 74, 76, None, 79, 77, None, 76, 74, None, None] if not minor
            else [76, None, 74, 72, None, 71, 69, None, None, 64, None, None, 65, None, 67, 69, None, 72, 71, None, 69, 68, None, None])
    while tt < t1:
        bar, beat = k // 3, k % 3; r = roots[bar % 4]
        if beat == 0: place(out, piano(midi(r - 12), b * 2.6, 0.45), tt, 0.4 * gain)
        else: [place(out, piano(midi(m), b * 0.9, 0.4), tt, 0.09 * gain) for m in ch[r]]
        m = tune[k % len(tune)]
        if m: place(out, piano(midi(m + 12), b * 1.8, 0.55), tt, 0.3 * gain)
        k += 1; tt += b
    return out

def sproing(d=0.5, f0=620):
    """a coil let go: a bright metallic twang that wobbles down"""
    n = int(d * SR); t = np.arange(n) / SR
    f = f0 * (1 - 0.45 * t / d) * (1 + 0.22 * np.exp(-t * 4) * np.sin(2 * np.pi * 17 * t))
    s = sum(np.sin((k + 1) * 2 * np.pi * np.cumsum(f) / SR) / (k + 1) ** 1.2 for k in range(5))
    return (s * np.exp(-t * 4.2) * 0.4 + hp_fast(noise(d), 2500) * np.exp(-t * 26) * 0.2).astype(np.float32)
def shuffle(d=0.16):
    """one coil flopping over: a soft metallic slap with a little ring"""
    a = rattle(d, 34) * 0.7; c = clink(1500 + 900 * rng.random()) * 0.5
    out = np.zeros(int((d + 0.14) * SR), np.float32); out[:len(a)] += a; out[:len(c)] += c
    out[:len(a)] += (thunk(150, d) * 0.5)[: len(a)]; return out

def creak(d=1.0, f0=86):
    """rope or chain under a swinging load: a slow wavering tone with grit on it"""
    n = int(d * SR); t = np.arange(n) / SR
    f = f0 * (1 + 0.22 * np.sin(2 * np.pi * 1.4 * t) + 0.07 * np.sin(2 * np.pi * 9 * t))
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.26 + np.sin(2 * np.pi * np.cumsum(f * 2.3) / SR) * 0.2
    return lp_fast((s * np.sin(np.pi * t / d) ** 0.6).astype(np.float32) + 0.18 * bp_fast(noise(d), 300, 1600), 1800)
def ratchet(d=0.9, rate=11):
    """a windlass pawl: hard wooden clicks that slow as the drum turns"""
    out = np.zeros(int(d * SR), np.float32); tt = 0.0; i = 0
    while tt < d - 0.05:
        c = (np.sin(2 * np.pi * (760 + 90 * (i % 3)) * np.arange(int(0.05 * SR)) / SR) * np.exp(-np.arange(int(0.05 * SR)) / SR * 90) * 0.5
             + bp_fast(noise(0.05), 900, 5000) * np.exp(-np.arange(int(0.05 * SR)) / SR * 110) * 0.5).astype(np.float32)
        j = int(tt * SR); out[j:j + len(c)] += c[: len(out) - j]
        tt += 1.0 / rate * (1 + 1.5 * tt / d); i += 1
    return out

def shutter():
    """a camera shutter: a sharp click with a tiny motor whir after"""
    d = 0.12; n = int(d * SR); t = np.arange(n) / SR
    click = (hp_fast(noise(0.02), 3000) * np.exp(-np.arange(int(0.02 * SR)) / SR * 300)).astype(np.float32)
    whir = (bp_fast(noise(d), 1200, 4000) * np.exp(-np.maximum(0, t - 0.02) * 40) * 0.4).astype(np.float32)
    out = np.zeros(n, np.float32); out[:len(click)] += click * 1.2; out += whir; return out
def shutters(d, rate=5):
    out = np.zeros(int(d * SR), np.float32)
    for i in range(int(d * rate)):
        c = shutter(); j = int((i + 0.4 * rng.random()) / rate * SR); out[j:j + len(c)] += c[: len(out) - j] * (0.5 + 0.5 * rng.random())
    return out
def buzzer(d=0.6, f0=140):
    """a wrong-answer buzzer: a harsh low square tone"""
    n = int(d * SR); t = np.arange(n) / SR
    return lp_fast((np.sign(np.sin(2 * np.pi * f0 * t)) * 0.3 * np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.05)).astype(np.float32), 1400)

def zap(d=0.5):
    """a lightning strike: a bright crackle and a deep boom together"""
    n = int(d * SR); t = np.arange(n) / SR
    crack = hp_fast(noise(d), 1800) * np.exp(-t * 22) * 1.3
    snap = (np.sin(2 * np.pi * 60 * t) * np.exp(-t * 60)).astype(np.float32) * 0.6
    boom = (lp_fast(noise(d), 160) * np.exp(-t * 3.5) * 2.4 + np.sin(2 * np.pi * 44 * t) * np.exp(-t * 4) * 0.8).astype(np.float32)
    buzz = (np.sign(np.sin(2 * np.pi * 90 * t)) * np.exp(-t * 30) * 0.3).astype(np.float32)
    return (crack + snap + boom + buzz).astype(np.float32)
def thunder(d=2.0):
    """a long rolling thunder in the distance"""
    n = int(d * SR); t = np.arange(n) / SR
    roll = lp_fast(noise(d), 200) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.8 * t) * np.sin(2 * np.pi * 1.7 * t)) * np.exp(-t * 1.0)
    return (roll * 2.2).astype(np.float32)
def rainbed(d):
    """steady rain hiss"""
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 1800) * (0.6 + 0.2 * np.sin(2 * np.pi * 0.4 * t)) * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6) * 0.5).astype(np.float32)
def sizzle(d=0.8):
    """hair on fire / water hitting hot: a wet crackle hiss"""
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 2500) * (0.4 + 0.6 * (rng.random(n) < 0.25)) * np.exp(-t * 2.5) * 0.7).astype(np.float32)
def pour(d=0.9):
    """water poured from a can"""
    n = int(d * SR); t = np.arange(n) / SR
    return (bp_fast(noise(d), 500, 4000) * (0.5 + 0.5 * np.sin(2 * np.pi * 18 * t)) * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.2) * 0.5).astype(np.float32)

# --- hook: a heroic sea open ---
music += gate(heroic(F(5), F(110), 150, 0.6), F(5), F(110)); fade_out(music, F(100), F(110), False)
place(sfx, sea(3.2), F(5), 0.13); place(sfx, gull(), F(44), 0.12); place(sfx, bugle(67, 1.2), F(22), 0.2)
# --- died: a solemn minor waltz, a tolling bell ---
music += gate(waltzP(F(110), F(186), 80, 0.5, minor=True), F(110), F(186)); fade_out(music, F(176), F(186), False)
place(sfx, bell(880, 1.6), F(114), 0.2); place(sfx, timp(50, 1.2), F(150), 0.2)
# --- enter/declare/problem: a pompous self-coronation march + a bugle fanfare ---
music += gate(march(F(186), F(467), 116, 0.58, tr=0), F(186), F(467)); fade_out(music, F(457), F(467), False)
place(sfx, bugle(72, 0.6), F(258), 0.2); place(sfx, bugle(76, 0.9), F(276), 0.2)
place(sfx, boom(), F(432), 0.24); place(music, brass([midi(46), midi(51)], 1.0, 900), F(432), 0.26)
# --- britain/navy/ultimatum: a stern naval march, ship horns, a timpani ultimatum ---
music += gate(heroic(F(467), F(769), 140, 0.56), F(467), F(769)); fade_out(music, F(759), F(769), False)
place(sfx, gull(), F(520), 0.1); place(sfx, sea(3.0), F(566), 0.12); place(sfx, shiphorn(1.4), F(604), 0.18)
place(sfx, timp(48, 1.0), F(700), 0.2); place(sfx, boom(), F(744), 0.18)
# --- no: a defiant stab, a short grim bed ---
place(sfx, boom(), F(772), 0.26); place(music, brass([midi(50), midi(57)], 1.2, 1000), F(772), 0.3)
music += gate(grim(F(778), F(810), 96, 0.5), F(778), F(810)); fade_out(music, F(804), F(810), False)
# --- barricade/cannon: tense grim build, hammers, a ratchet ---
music += gate(grim(F(810), F(905), 102, 0.54), F(810), F(905)); fade_out(music, F(898), F(905), False)
[place(sfx, hammer(), F(t), 0.16) for t in range(816, 856, 10)]
place(sfx, ratchet(0.8, 10), F(866), 0.16); place(sfx, creak(1.0, 86), F(892), 0.14)
# --- nine: the music thins to a ticking clock, then a deep toll ---
[place(sfx, tick(), F(t), 0.13) for t in range(906, 974, 8)]
place(sfx, bell(640, 1.5), F(948), 0.22)
# --- fire: the bombardment - a big brass hit and a volley of booms ---
music += gate(grim(F(999), F(1145), 112, 0.6), F(999), F(1145)); fade_out(music, F(1136), F(1145), False)
place(sfx, boomBig(), F(1001), 0.32); place(music, brass([midi(43), midi(50), midi(55)], 1.6, 1200), F(1001), 0.32)
place(sfx, guns(3.0, 1.3), F(1008), 0.22)
[place(sfx, boom(), F(t), 0.22) for t in range(1012, 1140, 16)]
# --- hit: rumble and the palace crumbling ---
place(sfx, rumble(2.6), F(1056), 0.2); place(sfx, boomBig(), F(1074), 0.26); place(sfx, crack(), F(1104), 0.2)
# --- flee: a comic galop as he bolts, running steps ---
music += gate(galop(F(1145), F(1244), 180, 0.56, 0), F(1145), F(1244)); fade_out(music, F(1234), F(1244), False)
place(sfx, whoosh(0.5), F(1150), 0.2); [place(sfx, steps(0.5, 5), F(t), 0.12) for t in range(1162, 1232, 18)]
# --- flag: surrender - a soft minor waltz, a lone descending bugle, a bell ---
music += gate(waltzP(F(1244), F(1319), 82, 0.5, minor=True), F(1244), F(1319)); fade_out(music, F(1309), F(1319), False)
place(sfx, bugle(67, 0.7), F(1276), 0.2); place(sfx, bugle(60, 1.0), F(1292), 0.2); place(sfx, bell(784, 1.4), F(1300), 0.14)
# --- stamp: a punchy brass stab ---
place(sfx, boom(), F(1322), 0.24); place(music, brass([midi(55), midi(60)], 1.0, 1200), F(1322), 0.26)
# --- end: a cheeky heroic button, a quick cheer and bell ---
music += gate(heroic(F(1363), F(1421), 150, 0.6), F(1363), F(1421)); fade_out(music, F(1411), F(1421), False)
place(sfx, cheers(1.2), F(1372), 0.16); place(sfx, bell(1047, 1.2), F(1388), 0.16)

for name, buf in (("music", music), ("sfx", sfx)):
    pk = float(np.abs(buf).max()) or 1.0
    with wave.open(f"{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(buf / pk, -1, 1) * 32767).astype(np.int16).tobytes())
print("stems ok", DUR)
