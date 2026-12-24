"""実写寄りの効果音（全部ここで合成。録音素材は使っていない）。add(名前, 秒, 大きさ) で並べて wav にする"""
import numpy as np, wave
from scipy.signal import butter, sosfilt
SR = 48000; rng = np.random.default_rng(4)
def n(d): return np.arange(int(d * SR)) / SR
def bp(x, a, b, o=2): return sosfilt(butter(o, [a / (SR / 2), min(.99, b / (SR / 2))], 'band', output='sos'), x)
def lp(x, a, o=2): return sosfilt(butter(o, a / (SR / 2), output='sos'), x)
def noise(t): return rng.standard_normal(len(t))
def thud(d=.7, f=62): t = n(d); return np.sin(2 * np.pi * (f * t + 26 * (1 - np.exp(-t * 26)) / 26)) * np.exp(-t * 9) + .45 * lp(noise(t), 420) * np.exp(-t * 26) * 3
def flap(): t = n(rng.uniform(.03, .07)); return bp(noise(t), rng.uniform(500, 1100), rng.uniform(2600, 5200)) * np.exp(-t * rng.uniform(50, 90)) * rng.uniform(.3, 1)
def many(d, k, shape=lambda u: 1):
    o = np.zeros(int((d + .2) * SR))
    for _ in range(k):
        u = rng.random()
        if rng.random() > shape(u): continue
        i = int(u * d * SR); x = flap() + 0; o[i:i + len(x)] += x
        if rng.random() < .35: y = thud(.16, rng.uniform(110, 190)) * .28; o[i:i + len(y)] += y[:len(o) - i]
    return o
def money(): return many(3.0, 620, lambda u: np.exp(-((u - .10) / .30) ** 2)) * .55
def slide(d=2.4): t = n(d); e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** .8; return bp(noise(t), 160, 1500) * e * (.75 + .25 * np.sin(2 * np.pi * 7 * t)) * .8 + lp(noise(t), 140) * e * 1.6
def paper(): t = n(.32); return bp(noise(t), 1400, 7000) * np.exp(-((t - .10) / .07) ** 2) * (.6 + .4 * np.sin(t * 210))
def stamp(): x = thud(.45, 88); t = n(.45); return x * 1.0 + bp(noise(t), 900, 3200) * np.exp(-t * 85) * .9
def click(): t = n(.09); return bp(noise(t), 1800, 6500) * np.exp(-t * 90) + np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 120) * .4
def buzz(): t = n(.5); return np.sign(np.sin(2 * np.pi * 100 * t)) * .12 * (rng.random(len(t)) > .35) * np.exp(-t * 5) + bp(noise(t), 2000, 6000) * np.exp(-t * 14) * .25
def whoosh(d=.9): t = n(d); return bp(noise(t), 220, 1700) * np.exp(-((t - d * .55) / (d * .2)) ** 2)
def wind(d=4.6): t = n(d); return lp(noise(t), 520) * (.6 + .4 * np.sin(2 * np.pi * .23 * t + 1)) * np.clip(t / .5, 0, 1) * np.clip((d - t) / .7, 0, 1) * 1.4
def room(d): t = n(d); return lp(noise(t), 260) * .5 + np.sin(2 * np.pi * 100 * t) * .012
def ticks(d=3.5): return many(d, 91 * 2, lambda u: 1) * .5
def cloth(): t = n(.6); return bp(noise(t), 260, 1700) * np.exp(-((t - .22) / .12) ** 2)
def low(d=1.6): t = n(d); return np.sin(2 * np.pi * 46 * t) * np.exp(-t * 2.4) + .3 * np.sin(2 * np.pi * 69 * t) * np.exp(-t * 3)
def mix(cues, dur, path):
    o = np.zeros(int(dur * SR))
    for name, t, g, *a in cues:
        x = globals()[name](*a) * g; i = int(t * SR); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += x
    o = np.tanh(o * .8); st = np.stack([o, np.roll(o, int(.0007 * SR))], 1); w = wave.open(path, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 30000).astype('<i2').tobytes()); w.close()
