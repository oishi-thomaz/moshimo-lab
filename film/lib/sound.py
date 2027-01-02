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
def env(t, d, a=.15, b=.25): return np.clip(t / a, 0, 1) * np.clip((d - t) / b, 0, 1)
def belt(d): t = n(d); return (lp(noise(t), 180) * 1.5 + bp(noise(t), 300, 900) * .25 * (1 + .6 * np.sign(np.sin(2 * np.pi * 5.2 * t)))) * env(t, d) + np.sin(2 * np.pi * 98 * t) * .03
def rub(d=1.1): t = n(d); return bp(noise(t), 240, 1300) * np.exp(-((t - .35) / .24) ** 2) * (.6 + .4 * np.sin(2 * np.pi * 13 * t))
def beep(): t = n(.34); return np.sin(2 * np.pi * 1320 * t) * .30 * ((t < .10) | ((t > .17) & (t < .29)))
def alarm(d): t = n(d); return (np.sign(np.sin(2 * np.pi * np.where((t * 2.2) % 1 < .5, 740, 590) * t)) * .10 + np.sin(2 * np.pi * np.where((t * 2.2) % 1 < .5, 740, 590) * t) * .22) * env(t, d, .02, .2)
def hum(d): t = n(d); return (np.sin(2 * np.pi * 120 * t) * .5 + np.sin(2 * np.pi * 240 * t) * .2 + lp(noise(t), 400) * .3) * env(t, d)
def rise(d): t = n(d); f = 60 + 220 * (t / d) ** 2; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .30 + bp(noise(t), 200, 2200) * (t / d) ** 1.6 * 1.1) * env(t, d, .1, .05)
def speed(d): t = n(d); w = .75 + .25 * np.abs(np.sin(2 * np.pi * 1.1 * t)) ** 6; return (bp(noise(t), 160, 2600) * .9 * w + lp(noise(t), 120) * 1.3) * env(t, d, .05, .2)
def flut(d=.62): t = n(d); return bp(noise(t), 700, 5200) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 27 * t))) * np.sin(np.pi * t / d)
def bump(): t = n(.3); return thud(.3, rng.uniform(75, 130)) * .8 + bp(noise(t), 500, 2400) * np.exp(-t * 40) * .5
def cabin(d): t = n(d); return (lp(noise(t), 240, 3) * 2.2 + np.sin(2 * np.pi * 82 * t) * .14 + np.sin(2 * np.pi * 84.5 * t) * .12) * env(t, d, .3, .3)
def chime():
    o = np.zeros(int(1.6 * SR))
    for i, f in enumerate((659, 831, 988, 1319)): t = n(1.0); i0 = int(i * .17 * SR); o[i0:i0 + len(t)] += (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 4.5) * .30
    return o
def mix(cues, dur, path):
    o = np.zeros(int(dur * SR))
    for name, t, g, *a in cues:
        x = globals()[name](*a) * g; i = int(t * SR); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += x
    o = np.tanh(o * .8); st = np.stack([o, np.roll(o, int(.0007 * SR))], 1); w = wave.open(path, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 30000).astype('<i2').tobytes()); w.close()
