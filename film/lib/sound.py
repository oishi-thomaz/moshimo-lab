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
def gong(d=8.0):
    t = n(d); o = np.zeros(len(t))                    # 梵鐘：低い基音とうなり、はじめだけ高い部分音
    for f, a_, k in ((47, .55, .10), (94, .9, .16), (94.9, .55, .16), (166, .62, .34), (167.4, .35, .34), (242, .42, .6), (331, .30, .9), (437, .22, 1.5), (560, .16, 2.4), (742, .10, 3.6), (1010, .07, 6)): o += a_ * np.sin(2 * np.pi * f * t + f) * np.exp(-k * t)
    return (o * .42 + thud(.5, 70)[:1].sum() * 0 + np.concatenate([lp(noise(n(.12)), 900) * np.exp(-n(.12) * 40) * 1.6, np.zeros(max(0, len(t) - len(n(.12))))])[:len(t)]) * np.clip((d - t) / min(1.2, d * .4), 0, 1)
def hushg(d=4.0): t = n(d); return (np.sin(2 * np.pi * 94 * t) + .6 * np.sin(2 * np.pi * 94.9 * t)) * .22 * env(t, d, .4, 1.5)
def tremble(d): t = n(d); return (np.sin(2 * np.pi * 47 * t) * .55 + np.sin(2 * np.pi * 94 * t) * .35 + lp(noise(t), 130) * .8) * (.7 + .3 * np.sin(2 * np.pi * 9 * t)) * env(t, d, .05, .3)
def creak(d=1.0): t = n(d); f = 190 + 70 * np.sin(2 * np.pi * 1.1 * t); return bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (rng.random(len(t)) > .3), 300, 1600) * np.exp(-((t - .45) / .25) ** 2) * .5
def birds(d):
    t = n(d); o = lp(noise(t), 700) * .10
    for _ in range(int(d * 2.2)):
        u = n(.11); f = rng.uniform(2600, 4200); x = np.sin(2 * np.pi * (f * u + rng.uniform(-9000, 9000) * u * u)) * np.sin(np.pi * u / .11) * rng.uniform(.05, .16); i = int(rng.uniform(0, d - .2) * SR); o[i:i + len(x)] += x
    return o * env(t, d, .1, .3)
def steps(d):
    o = np.zeros(int((d + .3) * SR))
    for i in range(int(d / .30)): x = thud(.14, 120) * .5 + np.pad(bp(noise(n(.05)), 900, 3800) * np.exp(-n(.05) * 70) * .5, (0, int(.14 * SR) - int(.05 * SR)))[:len(thud(.14, 120))]; k = int(i * .30 * SR); o[k:k + len(x)] += x
    return o
def splash(d=1.0): t = n(d); return bp(noise(t), 300, 7000) * np.clip(t / .02, 0, 1) * np.exp(-t * 3.2) * 1.0
def water(d): t = n(d); return (bp(noise(t), 200, 6500) * .9 + lp(noise(t), 200) * 1.2) * env(t, d, .25, .3)
def brush(d): t = n(d); return bp(noise(t), 500, 5200) * (.55 + .45 * np.abs(np.sin(2 * np.pi * 6.5 * t))) * env(t, d, .2, .2) + np.sin(2 * np.pi * 110 * t) * .05 * env(t, d)
def dryer(d): t = n(d); return (bp(noise(t), 300, 3000) * 1.2 + np.sin(2 * np.pi * 340 * t) * .10 + np.sin(2 * np.pi * 683 * t) * .05) * env(t, d, .5, .2)
def foam(d=1.2): t = n(d); return bp(noise(t), 2500, 9000) * np.exp(-((t - d * .4) / (d * .3)) ** 2) * .5
def siren(d): t = n(d); f = 330 + 190 * np.sin(np.pi * np.clip(t / d, 0, 1)) ; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .35 + np.sin(4 * np.pi * np.cumsum(f) / SR) * .12) * env(t, d, .3, .6)
def fuse(d): t = n(d); return bp(noise(t), 2800, 11000) * (.4 + .6 * rng.random(len(t))) * env(t, d, .05, .05) * .7
def launch(): t = n(1.4); return thud(1.4, 48) * 1.6 + lp(noise(t), 700) * np.exp(-t * 7) * 2.2
def whistle(d): t = n(d); f = 950 - 380 * (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR + 2 * np.sin(2 * np.pi * 8 * t)) * .20 * env(t, d, .2, .4) + bp(noise(t), 300, 3500) * .7 * env(t, d, .05, .5)
def burst(): t = n(3.0); return thud(3.0, 40) * 2.0 + lp(noise(t), 480) * np.exp(-t * 3.2) * 2.4 + bp(noise(t), 2500, 9000) * (rng.random(len(t)) > .985) * np.clip((t - .5) * 2, 0, 1) * np.exp(-((t - 1.5) / .8) ** 2) * 2.2
def claps(d):
    o = np.zeros(int((d + .2) * SR))
    for _ in range(int(d * 170)): u = n(.03); x = bp(noise(u), 800, 4200) * np.exp(-u * 130) * rng.uniform(.06, .22); i = int(rng.uniform(0, d) * SR); o[i:i + len(x)] += x
    return o * np.pad(env(n(d), d, .3, .5), (0, len(o) - len(n(d))))
def mix(cues, dur, path):
    o = np.zeros(int(dur * SR))
    for name, t, g, *a in cues:
        x = globals()[name](*a) * g; i = int(t * SR); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += x
    o = np.tanh(o * .8); st = np.stack([o, np.roll(o, int(.0007 * SR))], 1); w = wave.open(path, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 30000).astype('<i2').tobytes()); w.close()
