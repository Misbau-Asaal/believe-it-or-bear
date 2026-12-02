"""09 The Man Who Sold the Eiffel Tower: synthesized music bed + SFX as two stems (music.wav, sfx.wav). mix.py sets the levels.
Music: a Paris accordion musette waltz under the tower, a sneaky minor pizzicato for the con man's schemes, a posh harpsichord minuet
at the grand hotel, a fanfare hit on "scrap", a sweet accordion waltz for Poisson's dream, a galloping chase as Lustig vanishes,
a sad trombone at the police station, and the waltz again at sunset with a last sting on "all over again"."""
import numpy as np, wave

SR = 48000
FRAMES = 1449
DUR = FRAMES / 30
N = int(DUR * SR)
rng = np.random.default_rng(91)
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

# hook: a bright musette under the tower; a hush on "never told a soul", then a sneaky pizzicato
music += gate(musette(0.0, F(84), 168, 0.9), 0, F(84)); fade_out(music, F(78), F(84), False)
place(music, brass([midi(62), midi(66), midi(69), midi(74)], 0.6, 3000), F(46), 0.3)
place(music, pad([midi(50), midi(57)], F(155) - F(86), 0.0), F(86), 0.25)
music += gate(pizz(F(92), F(155), 120, 0.7, minor=True), F(92), F(155)); fade_out(music, F(148), F(155), False)
# Paris 1925 and the rusting tower: the full waltz; a deflating trombone on "costly"
music += gate(musette(F(157), F(363), 168, 1.0), F(157), F(363)); fade_out(music, F(300), F(306), False)
place(music, slide(62, 50, 0.9, 0.03), F(306), 0.35)
music += gate(musette(F(318), F(363), 168, 0.55, -2), F(318), F(363)); fade_out(music, F(356), F(363), False)
# the paper, the idea, the forged letters: a sneaky minor pizzicato; a sparkle and a ta-da on the idea
music += gate(pizz(F(365), F(470), 132, 0.85, minor=True), F(365), F(470)); fade_out(music, F(464), F(470), False)
for i, m in enumerate([74, 78, 81, 86, 90]): place(music, harpsi(midi(m), 0.6), F(474) + i * 0.05, 0.25)
place(music, brass([midi(62), midi(66), midi(69), midi(74)], 0.8, 3000), F(476), 0.4)
music += gate(pizz(F(500), F(573), 144, 0.8, minor=True), F(500), F(573)); fade_out(music, F(566), F(573), False)
# the grand hotel and the meeting: a posh harpsichord minuet; a fanfare hit on "scrap"; a hush on "top secret"
music += gate(minuet(F(575), F(764), 120, 0.85), F(575), F(764)); fade_out(music, F(758), F(764), False)
place(music, brass([midi(48), midi(55), midi(60), midi(64), midi(67)], 0.9, 2600), F(766), 0.45); place(music, timp(49, 1.0), F(766), 0.5)
place(music, pad([midi(45), midi(52), midi(57)], F(818) - F(790), 0.0), F(790), 0.25)
place(music, pad([midi(44), midi(51)], F(861) - F(818), 0.01), F(818), 0.3)
# Poisson's dream: a sweet, slow accordion waltz
music += gate(musette(F(862), F(958), 132, 0.75, 5), F(862), F(958)); fade_out(music, F(952), F(958), False)
# the payment and the bribe: the sneaky pizzicato again
music += gate(pizz(F(960), F(1066), 132, 0.85, minor=True), F(960), F(1066)); fade_out(music, F(1060), F(1066), False)
place(music, brass([midi(57), midi(60), midi(64)], 0.5, 2400), F(1020), 0.25)
# vanished: a galloping chase
music += gate(galop(F(1068), F(1170), 184, 0.85), F(1068), F(1170)); fade_out(music, F(1160), F(1170), False)
# the police station: a sad trombone and a slow minor pizzicato
place(music, slide(55, 50, 0.6, 0.03), F(1178), 0.35); place(music, slide(53, 46, 0.6, 0.03), F(1200), 0.35)
music += gate(pizz(F(1214), F(1278), 96, 0.6, minor=True), F(1214), F(1278))
place(music, slide(52, 40, 1.0, 0.03), F(1246), 0.35)
# sunset: the waltz returns; a final sting on "all over again"
music += gate(musette(F(1282), F(1426), 168, 0.85), F(1282), F(1426)); fade_out(music, F(1418), F(1426), False)
place(music, brass([midi(50), midi(57), midi(62), midi(66), midi(74)], 1.2, 2800), F(1428), 0.45); place(music, timp(49, 1.2), F(1428), 0.45)
for i, m in enumerate([74, 78, 81, 86]): place(music, harpsi(midi(m), 0.7), F(1420) + i * 0.05, 0.22)

# hook: Paris murmur, the tag drops in, a nervous gulp, "shh"
place(sfx, crowd(F(155)), 0, 0.25); place(sfx, pop(700), F(48), 0.5); place(sfx, boing(0.6, 300), F(52), 0.25)
place(sfx, boing(0.4, 520), F(98), 0.25); place(sfx, hiss(0.6, 2500), F(120), 0.6)
# Paris: birds, the murmur, footsteps
place(sfx, crowd(F(262) - F(156)), F(156), 0.3)
for at in (170, 198, 230): place(sfx, tweet(), F(at), 0.25)
# the rusting tower: wind up high, brush strokes, a jingle of coins on "costly"
place(sfx, wind(F(363) - F(263)), F(263), 0.4)
for at in range(268, 304, 8): place(sfx, scratch(0.15), F(at), 0.3)
place(sfx, jingle(0.8, 14), F(308), 0.45); place(sfx, boing(0.5, 260), F(307), 0.2)
# the cafe: paper rustles, cups, the idea "ding"
place(sfx, paper(0.4), F(366), 0.5); place(sfx, clink(2600), F(420), 0.2); place(sfx, paper(0.35), F(470), 0.5); place(sfx, ting(2637, 0.8), F(476), 0.35)
# the stamp and the letters flying off
place(sfx, whoosh(0.2), F(538), 0.3); place(sfx, thunk(120, 0.3), F(545), 0.9); place(sfx, flaps(0.6, 14), F(556), 0.35); place(sfx, whoosh(0.5), F(558), 0.35)
# the hotel: footsteps on cobbles, a motor horn
for at in range(578, 680, 9): place(sfx, step(), F(at), 0.3)
place(sfx, honk(), F(604), 0.25); place(sfx, crowd(F(683) - F(574)), F(574), 0.2)
# the meeting: murmurs, the SCRAP stamp, the TOP SECRET stamp
place(sfx, crowd(F(764) - F(684)), F(684), 0.18); place(sfx, thunk(120, 0.3), F(766), 0.8); place(sfx, thunk(110, 0.3), F(818), 0.8)
# Poisson's dream
for at in (892, 912, 932): place(sfx, ting(3136, 0.5), F(at), 0.18)
# payment and bribe
place(sfx, paper(0.4), F(962), 0.5); place(sfx, paper(0.3), F(986), 0.4); place(sfx, paper(0.3), F(998), 0.35); place(sfx, paper(0.25), F(1030), 0.35); place(sfx, ting(3136, 0.6), F(1020), 0.3)
# vanished: the door, running feet, a whoosh, banknotes fluttering
place(sfx, clunk(), F(1068), 0.5)
for at in range(1070, 1110, 4): place(sfx, step(), F(at), 0.35)
place(sfx, whoosh(0.5), F(1102), 0.45); place(sfx, flaps(F(1174) - F(1090), 6), F(1090), 0.2)
# the police station: footsteps, a gulp, footsteps away
for at in range(1178, 1212, 7): place(sfx, step(), F(at), 0.3)
place(sfx, boing(0.5, 420), F(1218), 0.25)
for at in range(1250, 1280, 7): place(sfx, step(), F(at), 0.3)
# sunset: footsteps, the FOR SALE tag drops, the hat tip, a twinkle
place(sfx, crowd(F(1448) - F(1281)), F(1281), 0.2)
for at in range(1302, 1348, 8): place(sfx, step(), F(at), 0.3)
place(sfx, pop(640), F(1380), 0.5); place(sfx, boing(0.6, 300), F(1384), 0.25); place(sfx, whoosh(0.25), F(1386), 0.25); place(sfx, ting(3136, 0.6), F(1420), 0.3)

for name, buf in (("music", music), ("sfx", sfx)):
    pk = float(np.abs(buf).max()) or 1.0
    with wave.open(f"{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(buf / pk, -1, 1) * 32767).astype(np.int16).tobytes())
print("stems ok", DUR)
